/**
 * 对话内容工具 — Host half（会话内搜索 + 全局搜索）。
 *
 * 认证 JSON 路由：
 *
 *   - `conversation-tools.ping`          — 存活探针，证明 loader 行已挂载。
 *   - `conversation-tools.searchSession` — 本会话内的对话正文搜索。
 *   - `conversation-tools.searchGlobal`  — 所有工作区（排除归档）的对话正文搜索。
 *
 * 搜索语义刻意做成「文档里的 Ctrl+F」：字面、不区分大小写、空白灵活的子串
 * 匹配，而不是 FTS 的 token 召回（中文没有空格，token 召回会漏掉绝大多数
 * 查询）。数据源是官方 `sessionPersistence` 的只读句柄：
 *
 *   - `list()` 一次拿到全部会话的 header / revision / eventCount；
 *   - `stat(sessionId)` 用于单会话路由判断缓存是否过期；
 *   - `open(sessionId, 'read')` + `read(offset)` 读完整日志，读过的 seq 之后
 *     只做增量读取。
 *
 * 只索引「用户输入」与「回复正文」两类事件：
 *   - user/message 里 source.kind === 'user' 的才算真实输入（AGENTS.md 之类的
 *     注入指令 source.kind 不是 user，会被排除）；
 *   - assistant/message 只取 text 块，思考（reasoning）不进入索引；
 *   - 工具调用/结果、todo、turn 边界一律不索引。
 *
 * 索引是插件私有的派生缓存（每个会话一份，内存里 LRU），不写盘、不动全局
 * 配置、不依赖 FTS provider。全局搜索复用同一份会话缓存：in-session 里已经
 * 建过的会话，全局搜索不会重复读取。
 */

const PING_ROUTE = '/api/conversation-tools.ping'
const SESSION_ROUTE = '/api/conversation-tools.searchSession'
const GLOBAL_ROUTE = '/api/conversation-tools.searchGlobal'

const NO_STORE = Object.freeze({ 'cache-control': 'no-store' })

const DEFAULTS = Object.freeze({
  maxQueryChars: 200,
  sessionLimit: 100,
  sessionLimitMax: 200,
  globalLimit: 100,
  globalLimitMax: 300,
  sessionCacheSize: 400,
  readConcurrency: 6,
  timeoutMs: 60000,
})

// ------------------------------------------------------------------ helpers

function normalizeQuery(value) {
  if (typeof value !== 'string') return ''
  return value.trim().slice(0, DEFAULTS.maxQueryChars)
}

function normalizeLimit(value, fallback, max) {
  const parsed = Number(value)
  if (!Number.isFinite(parsed) || parsed <= 0) return fallback
  return Math.min(Math.floor(parsed), max)
}

/** Run `worker` over `items` with a bounded number of parallel calls. */
async function mapLimit(items, limit, worker) {
  const output = new Array(items.length).fill(null)
  let next = 0
  const width = Math.max(1, Math.min(limit, items.length === 0 ? 1 : items.length))
  const runners = Array.from({ length: width }, async () => {
    for (;;) {
      const index = next
      next += 1
      if (index >= items.length) return
      try {
        output[index] = await worker(items[index], index)
      } catch (error) {
        output[index] = { error }
      }
    }
  })
  await Promise.all(runners)
  return output
}

/** Text of a message's text blocks, joined; reasoning and tool blocks are skipped. */
function textOfBlocks(content) {
  if (!Array.isArray(content)) return ''
  const parts = []
  for (const block of content) {
    if (block !== null && typeof block === 'object' && block.type === 'text' && typeof block.text === 'string' && block.text !== '') {
      parts.push(block.text)
    }
  }
  return parts.join('\n')
}

/**
 * Compile the Ctrl+F pattern: literal, case-insensitive, whitespace-flexible.
 * Every regex metacharacter in the query stays literal data.
 */
function compileQueryPattern(query, global = false) {
  const trimmed = query.trim()
  if (trimmed === '') return null
  const pattern = trimmed
    .split(/\s+/u)
    .map(part => part.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&'))
    .join('\\s+')
  return new RegExp(pattern, global ? 'giu' : 'iu')
}

/** A short single-line excerpt centred on the first match. */
function excerpt(text, pattern) {
  pattern.lastIndex = 0
  const match = pattern.exec(text)
  if (match === null) return ''
  const start = Math.max(0, match.index - 56)
  const end = Math.min(text.length, match.index + match[0].length + 110)
  let out = text.slice(start, end).replace(/\s+/gu, ' ').trim()
  if (start > 0) out = `…${out}`
  if (end < text.length) out = `${out}…`
  return out
}

/**
 * Fold one batch of events into message documents.
 * @param events - raw session events, ascending seq.
 * @param documents - target list the message documents are appended to.
 * @param lastTurn - the turn number in effect before this batch.
 * @param title - the session title in effect before this batch.
 * @returns the highest seq seen, the turn number and title after the batch.
 */
function absorbEvents(events, documents, lastTurn, title) {
  let turn = lastTurn
  let nextTitle = title
  let maxSeq = -1
  for (const event of events) {
    if (typeof event.seq === 'number' && event.seq > maxSeq) maxSeq = event.seq
    if (event.type === 'session/title') {
      const value = event.data?.title
      if (typeof value === 'string' && value.trim() !== '') nextTitle = value.trim()
      continue
    }
    if (event.type === 'turn/start') {
      const next = event.data?.turn
      if (typeof next === 'number') turn = next
      continue
    }
    if (event.type === 'user/message') {
      // Injected instructions (AGENTS.md, system reminders) are user/message too,
      // but their source is not a human: only source.kind === 'user' is searchable.
      if (event.data?.source?.kind !== 'user') continue
      const text = textOfBlocks(event.data?.content)
      if (text.trim() === '') continue
      documents.push({ seq: event.seq, turn, role: 'user', time: event.time, text })
      continue
    }
    if (event.type === 'assistant/message') {
      const text = textOfBlocks(event.data?.message?.content)
      if (text.trim() === '') continue
      documents.push({ seq: event.seq, turn, role: 'assistant', time: event.time, text })
    }
  }
  return { maxSeq, turn, title: nextTitle }
}

// ------------------------------------------------------------------ index

/**
 * Per-session derived text cache shared by the in-session and global routes.
 *
 * One entry holds every searchable message of one session plus the seq position
 * the log was read up to, so appended history only costs an incremental read.
 */
class SessionTextIndex {
  constructor(getPersistence, getRegistry) {
    this.getPersistence = getPersistence
    this.getRegistry = getRegistry
    this.entries = new Map()
    this.pending = new Map()
    this.corpusPending = null
  }

  service() {
    const persistence = this.getPersistence()
    if (persistence === undefined || persistence === null) throw new Error('session-persistence-unavailable')
    return persistence
  }

  async snapshot(sessionId, signal) {
    const snapshot = await this.service().stat(sessionId, { signal })
    if (snapshot === undefined) throw new Error('session-not-found')
    return snapshot
  }

  async readEvents(sessionId, offset, signal) {
    const handle = await this.service().open(sessionId, 'read', { signal })
    try {
      const result = await handle.read(offset, undefined, { signal })
      return Array.isArray(result?.events) ? result.events : []
    } finally {
      try {
        await handle.close()
      } catch {
        /* a read handle that fails to close has nothing durable to lose */
      }
    }
  }

  /** Reuse, extend, or rebuild one session's index; deduped per session. */
  async ensure(sessionId, signal) {
    const snapshot = await this.snapshot(sessionId, signal)
    return await this.ensureWith(sessionId, snapshot, signal)
  }

  /** Same as `ensure`, with a snapshot the caller already observed. */
  async ensureWith(sessionId, snapshot, signal) {
    const inflight = this.pending.get(sessionId)
    if (inflight !== undefined) return await inflight
    const work = this.ensureOnce(sessionId, snapshot, signal).finally(() => this.pending.delete(sessionId))
    this.pending.set(sessionId, work)
    return await work
  }

  async ensureOnce(sessionId, snapshot, signal) {
    const cached = this.entries.get(sessionId)

    if (cached !== undefined) {
      const complete = snapshot.eventCount === undefined || cached.nextSeq === snapshot.eventCount
      if (cached.revision === snapshot.revision && complete) {
        this.touch(sessionId, cached)
        return { entry: cached, mode: 'cached' }
      }
      if (typeof snapshot.eventCount !== 'number' || snapshot.eventCount >= cached.nextSeq) {
        try {
          const added = await this.extend(sessionId, cached, snapshot, signal)
          this.touch(sessionId, cached)
          return { entry: cached, mode: added > 0 ? 'incremental' : 'refresh' }
        } catch {
          this.entries.delete(sessionId)
        }
      } else {
        // The log shrank or was rewritten: a stale prefix cannot be extended.
        this.entries.delete(sessionId)
      }
    }

    const entry = await this.build(sessionId, snapshot, signal)
    this.entries.set(sessionId, entry)
    this.trim()
    return { entry, mode: 'full' }
  }

  /** Read only the appended tail; falls back to a rebuild when it cannot line up. */
  async extend(sessionId, entry, snapshot, signal) {
    const started = Date.now()
    const events = await this.readEvents(sessionId, entry.nextSeq, signal)
    if (events.length === 0) {
      if (typeof snapshot.eventCount === 'number' && snapshot.eventCount !== entry.nextSeq) {
        throw new Error('index-position-mismatch')
      }
      entry.revision = snapshot.revision
      entry.indexMs = Date.now() - started
      return 0
    }
    const folded = absorbEvents(events, entry.documents, entry.lastTurn, entry.title)
    entry.nextSeq = Math.max(entry.nextSeq, folded.maxSeq + 1)
    entry.lastTurn = folded.turn
    entry.title = folded.title
    entry.revision = snapshot.revision
    entry.indexMs = Date.now() - started
    return events.length
  }

  async build(sessionId, snapshot, signal) {
    const started = Date.now()
    const events = await this.readEvents(sessionId, 0, signal)
    const documents = []
    const folded = absorbEvents(events, documents, 0, '')
    const header = snapshot.header ?? {}
    const entry = {
      revision: snapshot.revision,
      eventCount: snapshot.eventCount,
      cwd: typeof header.cwd === 'string' ? header.cwd : '',
      title: folded.title,
      documents,
      lastTurn: folded.turn,
      nextSeq: folded.maxSeq + 1,
      indexMs: Date.now() - started,
      builtAt: Date.now(),
    }
    if (typeof snapshot.eventCount === 'number' && snapshot.eventCount !== entry.nextSeq) {
      // eventCount counts every event including structural ones; nextSeq must
      // line up with it for incremental reads to stay correct.
      entry.nextSeq = snapshot.eventCount
    }
    return entry
  }

  touch(sessionId, entry) {
    this.entries.delete(sessionId)
    this.entries.set(sessionId, entry)
  }

  trim() {
    while (this.entries.size > DEFAULTS.sessionCacheSize) {
      const oldest = this.entries.keys().next().value
      if (oldest === undefined) return
      this.entries.delete(oldest)
    }
  }

  /** Literal substring scan over one session's message documents. */
  search(entry, query, limit) {
    const pattern = compileQueryPattern(query)
    if (pattern === null) return { items: [], total: 0 }
    const items = []
    let total = 0
    for (const document of entry.documents) {
      pattern.lastIndex = 0
      if (pattern.test(document.text) === false) continue
      total += 1
      if (items.length >= limit) continue
      items.push({
        seq: document.seq,
        turn: document.turn,
        role: document.role,
        time: document.time,
        snippet: excerpt(document.text, pattern),
      })
    }
    return { items, total }
  }

  /**
   * Build/refresh every searchable session in the corpus.
   *
   * Archived sessions and subagent-initiated sessions are excluded; workspace
   * titles come from the durable registry, with the session's cwd segment as a
   * fallback for sessions no workspace owns.
   */
  async corpus(signal) {
    if (this.corpusPending !== null) return await this.corpusPending
    const work = this.buildCorpus(signal).finally(() => { this.corpusPending = null })
    this.corpusPending = work
    return await work
  }

  async buildCorpus(signal) {
    const started = Date.now()
    const registry = typeof this.getRegistry === 'function' ? this.getRegistry() : undefined
    const archived = new Set()
    const workspaceOf = new Map()
    try {
      const ids = registry?.archivedSessionIds
      if (Array.isArray(ids)) for (const id of ids) archived.add(id)
      const workspaces = typeof registry?.list === 'function' ? registry.list() : []
      for (const workspace of workspaces) {
        if (workspace === null || typeof workspace !== 'object') continue
        const title = typeof workspace.title === 'string' ? workspace.title : ''
        if (title === '' || Array.isArray(workspace.sessionIds) !== true) continue
        for (const sessionId of workspace.sessionIds) {
          if (typeof sessionId === 'string' && workspaceOf.has(sessionId) === false) workspaceOf.set(sessionId, title)
        }
      }
    } catch {
      /* registry not ready: search still works without workspace titles */
    }

    const snapshots = await this.service().list({ signal })
    const targets = []
    for (const snapshot of snapshots) {
      const header = snapshot?.header
      const sessionId = typeof header?.id === 'string' ? header.id : ''
      if (sessionId === '') continue
      if (archived.has(sessionId)) continue
      if (header.origin === 'subagent') continue
      targets.push(snapshot)
    }

    let indexMs = 0
    let failed = 0
    const results = await mapLimit(targets, DEFAULTS.readConcurrency, async snapshot => {
      const result = await this.ensureWith(snapshot.header.id, snapshot, signal)
      indexMs = Math.max(indexMs, result.entry.indexMs)
      return result.mode
    })
    for (const result of results) {
      if (result !== null && typeof result === 'object' && result.error !== undefined) failed += 1
    }

    // Drop entries for sessions that are gone, archived, or no longer listed.
    const alive = new Set(targets.map(snapshot => snapshot.header.id))
    for (const sessionId of [...this.entries.keys()]) {
      if (alive.has(sessionId) === false) this.entries.delete(sessionId)
    }

    let documents = 0
    for (const entry of this.entries.values()) documents += entry.documents.length
    return {
      sessions: targets.length,
      failed,
      documents,
      workspaceOf,
      indexMs,
      ms: Date.now() - started,
    }
  }

  /** Literal substring scan over the whole corpus, newest match first. */
  searchAll(query, limit, workspaceOf) {
    const pattern = compileQueryPattern(query)
    if (pattern === null) return { items: [], total: 0 }
    const matches = []
    for (const [sessionId, entry] of this.entries) {
      for (const document of entry.documents) {
        pattern.lastIndex = 0
        if (pattern.test(document.text) === false) continue
        matches.push({ sessionId, entry, document })
      }
    }
    matches.sort((left, right) => right.document.time - left.document.time)
    const items = matches.slice(0, limit).map(({ sessionId, entry, document }) => ({
      sessionId,
      title: entry.title,
      workspace: workspaceOf?.get(sessionId) ?? '',
      cwd: entry.cwd,
      seq: document.seq,
      turn: document.turn,
      role: document.role,
      time: document.time,
      snippet: excerpt(document.text, pattern),
    }))
    return { items, total: matches.length }
  }
}

// ------------------------------------------------------------------ apply

export function apply(ctx) {
  const lifetime = new AbortController()
  ctx.effect(() => () => lifetime.abort())

  const index = new SessionTextIndex(
    () => ctx.get('sessionPersistence'),
    () => ctx.get('workspaceRegistry'),
  )

  ctx.effect(() => ctx.connection.fetch.register({
    path: PING_ROUTE,
    methods: ['GET'],
    requestBody: 'buffered',
    fetch: async () => Response.json({ ok: true, version: '0.3.0' }, { headers: NO_STORE }),
  }), 'conversation-tools: ping route')

  ctx.effect(() => ctx.connection.fetch.register({
    path: SESSION_ROUTE,
    methods: ['GET'],
    requestBody: 'buffered',
    fetch: async request => {
      const url = new URL(request.url, 'http://localhost')
      const sessionId = url.searchParams.get('sessionId') ?? ''
      const query = normalizeQuery(url.searchParams.get('q'))
      const limit = normalizeLimit(url.searchParams.get('limit'), DEFAULTS.sessionLimit, DEFAULTS.sessionLimitMax)
      if (sessionId === '') {
        return Response.json({ error: 'sessionId-required', items: [] }, { status: 400, headers: NO_STORE })
      }
      const signal = AbortSignal.any([request.signal, lifetime.signal, AbortSignal.timeout(DEFAULTS.timeoutMs)])
      const started = Date.now()
      try {
        const { entry, mode } = await index.ensure(sessionId, signal)
        const { items, total } = query === '' ? { items: [], total: 0 } : index.search(entry, query, limit)
        return Response.json({
          items,
          total,
          query,
          mode,
          documents: entry.documents.length,
          indexMs: entry.indexMs,
          ms: Date.now() - started,
        }, { headers: NO_STORE })
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error)
        const status = message === 'session-not-found' ? 404 : message === 'session-persistence-unavailable' ? 503 : 500
        return Response.json({ error: message, items: [] }, { status, headers: NO_STORE })
      }
    },
  }), 'conversation-tools: session search route')

  ctx.effect(() => ctx.connection.fetch.register({
    path: GLOBAL_ROUTE,
    methods: ['GET'],
    requestBody: 'buffered',
    fetch: async request => {
      const url = new URL(request.url, 'http://localhost')
      const query = normalizeQuery(url.searchParams.get('q'))
      const limit = normalizeLimit(url.searchParams.get('limit'), DEFAULTS.globalLimit, DEFAULTS.globalLimitMax)
      const signal = AbortSignal.any([request.signal, lifetime.signal, AbortSignal.timeout(DEFAULTS.timeoutMs)])
      const started = Date.now()
      try {
        const corpus = await index.corpus(signal)
        const { items, total } = query === ''
          ? { items: [], total: 0 }
          : index.searchAll(query, limit, corpus.workspaceOf)
        return Response.json({
          items,
          total,
          query,
          sessions: corpus.sessions,
          failed: corpus.failed,
          documents: corpus.documents,
          indexMs: corpus.indexMs,
          corpusMs: corpus.ms,
          ms: Date.now() - started,
        }, { headers: NO_STORE })
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error)
        const status = message === 'session-persistence-unavailable' ? 503 : 500
        return Response.json({ error: message, items: [] }, { status, headers: NO_STORE })
      }
    },
  }), 'conversation-tools: global search route')
}

/** Services this plugin consumes on the Host. */
export const inject = ['connection', 'sessionPersistence', 'workspaceRegistry']
