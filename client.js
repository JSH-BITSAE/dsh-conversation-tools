window.__ModuleLoader__.load({
  id: '@JSH-BITSAE/dsh-conversation-tools',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const ID = '@JSH-BITSAE/dsh-conversation-tools'
    const NS = 'conversationTools'
    const VIEW_ID = 'conversation-tools'
    const PANEL_ID = 'conversation-tools'
    const SEARCH_ROUTE = 'api/conversation-tools.searchSession'
    const GLOBAL_ROUTE = 'api/conversation-tools.searchGlobal'

    /** Default row height; the view shrinks it to fit ten rows per screen. */
    const ROW_HEIGHT = 52
    const ROW_HEIGHT_MIN = 38
    const TURNS_PER_SCREEN = 10
    const ROW_GAP = 6

    const ZH = {
      'view.title': '轮次',
      'view.count': '{n} 轮',
      'view.newestFirst': '倒序',
      'view.oldestFirst': '正序',
      'view.empty': '这个会话还没有轮次。',
      'view.loading': '读取轮次…',
      'view.placeholder': '在本会话中查找…',
      'view.clear': '清除搜索',
      'view.searching': '搜索中…',
      'view.indexing': '正在读取本会话…',
      'view.noResults': '没有找到匹配内容。',
      'view.results': '共 {n} 条',
      'view.capped': '仅显示前 {n} 条，继续输入可以缩小范围。',
      'view.searchFailed': '搜索失败：{msg}',
      'view.here': '所在',
      'view.jumping': '正在跳到第 {n} 轮…',
      'view.noPrompt': '（无输入）',
      'role.user': '你',
      'role.assistant': '回复',
      'result.meta': '第 {n} 轮 · {time}',
      'global.panel': '对话搜索',
      'global.title': '搜索会话内容',
      'global.scope': '所有工作区 · 已排除归档',
      'global.placeholder': '在所有会话的对话内容中查找…',
      'global.hint': '输入关键词，搜索所有工作区的会话内容（只含输入与回复）。',
      'global.indexing': '正在建立索引…',
      'global.ready': '已索引 {n} 个会话 · {m} 条消息',
      'global.busy': '搜索中…',
      'global.noResults': '没有找到匹配内容。',
      'global.results': '共 {n} 条',
      'global.capped': '仅显示最新 {n} 条，继续输入可以缩小范围。',
      'global.failed': '搜索失败：{msg}',
      'global.openFailed': '没能切换到该会话，请在左侧手动打开。',
      'turn': '第 {n} 轮',
      'jumpFailed': '没找到这一轮（会话太长时可以先手动往上翻几屏）。',
    }
    const EN = {
      'view.title': 'Turns',
      'view.count': '{n} turns',
      'view.newestFirst': 'Newest first',
      'view.oldestFirst': 'Oldest first',
      'view.empty': 'This session has no turns yet.',
      'view.loading': 'Reading turns…',
      'view.placeholder': 'Find in this session…',
      'view.clear': 'Clear search',
      'view.searching': 'Searching…',
      'view.indexing': 'Reading this session…',
      'view.noResults': 'No matches.',
      'view.results': '{n} matches',
      'view.capped': 'Showing the first {n}; keep typing to narrow it down.',
      'view.searchFailed': 'Search failed: {msg}',
      'view.here': 'Here',
      'view.jumping': 'Jumping to turn {n}…',
      'view.noPrompt': '(no input)',
      'role.user': 'You',
      'role.assistant': 'Reply',
      'result.meta': 'Turn {n} · {time}',
      'global.panel': 'Chat search',
      'global.title': 'Search conversation content',
      'global.scope': 'All workspaces · archived excluded',
      'global.placeholder': 'Find in every session’s conversation…',
      'global.hint': 'Type a phrase to search user input and replies across all workspaces.',
      'global.indexing': 'Building the index…',
      'global.ready': '{n} sessions · {m} messages indexed',
      'global.busy': 'Searching…',
      'global.noResults': 'No matches.',
      'global.results': '{n} matches',
      'global.capped': 'Showing the newest {n}; keep typing to narrow it down.',
      'global.failed': 'Search failed: {msg}',
      'global.openFailed': 'Could not switch to that session; open it from the sidebar.',
      'turn': 'Turn {n}',
      'jumpFailed': 'That turn was not found (scroll up a little first for very long sessions).',
    }

    const CSS = `
      .ct-view{display:flex;flex-direction:column;height:100%;max-height:100%;min-height:0;
        overflow:hidden;box-sizing:border-box;padding:14px 18px 124px;gap:10px;font-family:inherit;
        color:var(--dsw-alias-label-primary,#1f2328)}
      .ct-head{display:flex;align-items:center;gap:12px;flex:none;flex-wrap:wrap}
      .ct-title{font-size:15px;font-weight:650;letter-spacing:.01em}
      .ct-count{font-size:12px;color:var(--dsw-alias-label-tertiary,#8c959f)}
      .ct-spacer{flex:1 1 auto}
      .ct-toggle{display:flex;border:1px solid var(--dsw-alias-border-l2,#d0d7de);border-radius:8px;overflow:hidden}
      .ct-toggle button{font:inherit;font-size:12px;line-height:1;padding:6px 10px;background:transparent;
        border:0;color:var(--dsw-alias-label-secondary,#57606a);cursor:pointer}
      .ct-toggle button[data-on]{background:var(--dsw-alias-label-primary,#1f2328);
        color:var(--dsw-alias-bg-base,#fff);font-weight:600}
      .ct-list{flex:1 1 auto;min-height:0;overflow:auto;display:flex;flex-direction:column;gap:${ROW_GAP}px;
        padding-right:4px}
      .ct-round{display:flex;align-items:center;gap:10px;flex:0 0 var(--ct-row-h,${ROW_HEIGHT}px);
        height:var(--ct-row-h,${ROW_HEIGHT}px);box-sizing:border-box;padding:var(--ct-row-pad,6px) 12px;
        border-radius:10px;cursor:pointer;text-align:left;font:inherit;color:inherit;
        background:var(--dsw-alias-bg-subtle,rgba(0,0,0,.025));border:1px solid transparent;width:100%;
        overflow:hidden}
      .ct-round:hover{background:var(--dsw-alias-bg-subtle-hover,rgba(0,0,0,.05));
        border-color:var(--dsw-alias-border-l3,#d8dee4)}
      .ct-round:focus-visible{outline:2px solid var(--dsw-alias-link,#0969da);outline-offset:1px}
      .ct-round[data-current]{background:rgba(9,105,218,.06);
        border-color:rgba(9,105,218,.28)}
      .ct-round[data-current] .ct-bar{background:var(--dsw-alias-link,#0969da)}
      .ct-bar{flex:none;width:3px;height:28px;border-radius:2px;background:var(--dsw-alias-label-primary,#1f2328)}
      .ct-num{flex:none;width:24px;text-align:right;font-size:12px;font-variant-numeric:tabular-nums;
        color:var(--dsw-alias-label-tertiary,#8c959f)}
      .ct-body{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1 1 auto}
      .ct-prompt{font-size:var(--ct-prompt-size,15px);line-height:1.25;font-weight:500;white-space:nowrap;
        overflow:hidden;text-overflow:ellipsis}
      .ct-prompt.ct-muted{font-weight:400;font-style:italic;
        color:var(--dsw-alias-label-tertiary,#8c959f)}
      .ct-reply{font-size:var(--ct-reply-size,12.5px);line-height:1.2;
        color:var(--dsw-alias-label-secondary,#57606a);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
        padding-left:12px;margin-top:-1px}
      .ct-here{flex:none;font-size:10.5px;line-height:1;padding:3px 5px;border-radius:4px;
        font-weight:600;background:rgba(9,105,218,.12);color:#0969da}
      .ct-arrow{flex:none;font-size:16px;line-height:1;color:var(--dsw-alias-label-tertiary,#8c959f);
        opacity:0;transition:opacity .12s ease}
      .ct-round:hover .ct-arrow,.ct-round:focus-visible .ct-arrow{opacity:.8}
      .ct-toast{position:fixed;left:50%;top:76px;transform:translateX(-50%);z-index:10000;
        padding:7px 14px;border-radius:999px;background:rgba(30,34,40,.92);color:#fff;
        font-size:13px;line-height:1.2;box-shadow:0 4px 16px rgba(0,0,0,.25);pointer-events:none}
      .ct-state{font-size:13px;color:var(--dsw-alias-label-tertiary,#8c959f);padding:16px 4px}
      .ct-search{display:flex;align-items:center;gap:4px;flex:0 1 250px;min-width:150px;
        border:1px solid var(--dsw-alias-border-l2,#d0d7de);border-radius:8px;padding:0 4px 0 9px;
        background:var(--dsw-alias-bg-base,#fff)}
      .ct-search:focus-within{border-color:var(--dsw-alias-link,#0969da);
        box-shadow:0 0 0 2px rgba(9,105,218,.15)}
      .ct-search input{flex:1 1 auto;min-width:0;border:0;outline:0;background:transparent;
        font:inherit;font-size:13px;line-height:1.4;padding:6px 0;color:inherit}
      .ct-search input::placeholder{color:var(--dsw-alias-label-tertiary,#8c959f)}
      .ct-search-clear{flex:none;width:22px;height:22px;border:0;border-radius:6px;cursor:pointer;
        background:transparent;color:var(--dsw-alias-label-tertiary,#8c959f);font-size:15px;line-height:1}
      .ct-search-clear:hover{background:var(--dsw-alias-bg-subtle-hover,rgba(0,0,0,.06));color:inherit}
      .ct-status{font-size:12px;color:var(--dsw-alias-label-tertiary,#8c959f);flex:none;padding:0 2px}
      .ct-results{flex:1 1 auto;min-height:0;overflow:auto;display:flex;flex-direction:column;gap:4px;
        padding-right:4px}
      .ct-result{display:flex;align-items:flex-start;gap:10px;width:100%;box-sizing:border-box;
        flex:0 0 auto;padding:7px 10px;border-radius:8px;border:1px solid transparent;background:transparent;
        cursor:pointer;text-align:left;font:inherit;color:inherit;overflow:hidden}
      .ct-result:hover{background:var(--dsw-alias-bg-subtle-hover,rgba(0,0,0,.05));
        border-color:var(--dsw-alias-border-l3,#d8dee4)}
      .ct-result:focus-visible{outline:2px solid var(--dsw-alias-link,#0969da);outline-offset:1px}
      .ct-badge{flex:none;margin-top:1px;font-size:11px;line-height:18px;padding:0 6px;border-radius:5px;
        font-weight:600;background:rgba(9,105,218,.12);color:#0969da}
      .ct-result[data-role="assistant"] .ct-badge{background:rgba(87,96,106,.12);color:#57606a}
      .ct-result-body{display:flex;flex-direction:column;gap:1px;min-width:0;flex:1 1 auto}
      .ct-snippet{font-size:13px;line-height:1.45;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .ct-snippet mark{background:rgba(255,213,0,.45);color:inherit;border-radius:2px;padding:0 1px}
      .ct-result-meta{font-size:11.5px;line-height:1.4;color:var(--dsw-alias-label-tertiary,#8c959f);
        white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .ct-find{display:flex;align-items:center;gap:6px;flex:none;border:1px solid var(--dsw-alias-border-l2,#d0d7de);
        border-radius:9px;padding:0 6px 0 11px;background:var(--dsw-alias-bg-base,#fff)}
      .ct-find:focus-within{border-color:var(--dsw-alias-link,#0969da);
        box-shadow:0 0 0 2px rgba(9,105,218,.15)}
      .ct-find input{flex:1 1 auto;min-width:0;border:0;outline:0;background:transparent;
        font:inherit;font-size:14px;line-height:1.4;padding:9px 0;color:inherit}
      .ct-find input::placeholder{color:var(--dsw-alias-label-tertiary,#8c959f)}
      .ct-hits{flex:1 1 auto;min-height:0;overflow:auto;display:flex;flex-direction:column;gap:2px;padding-right:4px}
      .ct-flash{animation:ct-flash 1.5s ease-out}
      @keyframes ct-flash{0%{box-shadow:0 0 0 3px rgba(9,105,218,.35)}100%{box-shadow:0 0 0 3px rgba(9,105,218,0)}}
    `

    const EMPTY = Object.freeze([])
    const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
    const noopSubscribe = () => () => {}

    /** Poll `read` until it returns something truthy, then stop. */
    async function waitFor(read, timeoutMs, stepMs) {
      const deadline = Date.now() + timeoutMs
      for (;;) {
        let value = null
        try {
          value = read()
        } catch {
          value = null
        }
        if (value !== null && value !== undefined && value !== false) return value
        if (Date.now() >= deadline) return null
        await sleep(stepMs)
      }
    }

    /** Same as `waitFor`, but polls once per animation frame. */
    async function waitFrames(read, timeoutMs) {
      const deadline = performance.now() + timeoutMs
      return await new Promise(resolve => {
        const tick = () => {
          let value = null
          try {
            value = read()
          } catch {
            value = null
          }
          if (value !== null && value !== undefined && value !== false) return resolve(value)
          if (performance.now() >= deadline) return resolve(null)
          if (typeof requestAnimationFrame !== 'function') return resolve(null)
          requestAnimationFrame(tick)
        }
        tick()
      })
    }

    /** Flatten model Markdown into one readable line, bounded by `max`. */
    function plain(text, max) {
      if (typeof text !== 'string') return ''
      let out = text
        .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
        .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
        .replace(/`{1,3}([^`]*)`{1,3}/g, '$1')
        .replace(/\*\*([^*]+)\*\*/g, '$1')
        .replace(/^\s*#{1,6}\s+/gm, '')
        .replace(/^\s*[-*+]\s+/gm, '')
        .replace(/\s+/g, ' ')
        .trim()
      if (out.length > max) out = `${out.slice(0, max)}…`
      return out
    }

    /** Same Ctrl+F pattern the Host compiles: literal, case-insensitive, whitespace-flexible. */
    function queryPattern(query, global) {
      const trimmed = String(query ?? '').trim()
      if (trimmed === '') return null
      const pattern = trimmed
        .split(/\s+/u)
        .map(part => part.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&'))
        .join('\\s+')
      return new RegExp(pattern, global ? 'giu' : 'iu')
    }

    /** Snippet text split into plain strings and highlighted matches. */
    function highlightParts(text, query) {
      if (typeof text !== 'string' || text === '') return []
      const pattern = queryPattern(query, true)
      if (pattern === null) return [text]
      const parts = []
      let last = 0
      let index = 0
      for (const match of text.matchAll(pattern)) {
        if (match.index > last) parts.push(text.slice(last, match.index))
        parts.push(h('mark', { key: `hit-${index}` }, match[0]))
        index += 1
        last = match.index + match[0].length
      }
      if (last < text.length) parts.push(text.slice(last))
      return parts.length === 0 ? [text] : parts
    }

    function formatTime(time) {
      if (typeof time !== 'number' || Number.isFinite(time) !== true) return ''
      try {
        return new Date(time).toLocaleString(undefined, {
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        })
      } catch {
        return ''
      }
    }

    function searchUrl(sessionId, query) {
      const params = new URLSearchParams({ sessionId })
      if (query !== '') params.set('q', query)
      return `${SEARCH_ROUTE}?${params.toString()}`
    }

    // ------------------------------------------------------------------ jump

    /** The conversation view's own scroll container. */
    function chatScroller() {
      return document.querySelector('[data-conversation-scroll]')
    }

    function turnRow(turn) {
      return document.querySelector(`[data-chat-turn="${turn}"]`)
    }

    /** Make sure the Chat view tab is the active conversation view. */
    async function ensureChatView() {
      const tablist = document.querySelector('[data-conversation-tabs]')
      if (tablist !== null) {
        const tabs = Array.from(tablist.querySelectorAll('button[role="tab"]'))
        const chat = tabs[0] // The Chat view registers with order 0, so it leads the row.
        if (chat !== undefined && chat.getAttribute('aria-selected') !== 'true') chat.click()
      }
      return (await waitFor(() => chatScroller(), 5000, 60)) !== null
    }

    /** Words that mark a rail tick's label as "turn navigation", across locales. */
    const RAIL_WORDS = /(轮|turn|ターン|턴|turno|tour|runde|回合)/i

    /**
     * The chat's own turn rail ticks.
     *
     * Each tick is a button ("load and jump to turn N") that runs the chat's
     * private ChatNavigation: it pages history in through the turn's
     * `turn/start` seq, so turns far outside the loaded window are reachable
     * in one click. Class names carry a build hash, so the label is the
     * primary signal and the `_mark` class only narrows the candidate set.
     */
    function railMarks() {
      // Label-only on purpose: the CSS-module class carries a build hash and
      // also matches unrelated buttons, which made a "rail is ready" check go
      // true before the real ticks mounted.
      return Array.from(document.querySelectorAll('button[aria-label]'))
        .filter(button => RAIL_WORDS.test(button.getAttribute('aria-label') || ''))
    }

    function markFor(turn) {
      for (const mark of railMarks()) {
        const label = mark.getAttribute('aria-label') || mark.textContent || ''
        const numbers = label.match(/\d+/g)
        if (numbers === null) continue
        if (Number(numbers[numbers.length - 1]) === turn) return mark
      }
      return null
    }

    /** Nudge the reader state so the chat stops following the tail. */
    function markReaderIntent(scroller) {
      try {
        scroller.dispatchEvent(new WheelEvent('wheel', { deltaY: -2, bubbles: true, cancelable: true }))
      } catch {
        /* older engines: the jump still lands, following may re-snap */
      }
    }

    function alignRow(row, scroller) {
      const rowBox = row.getBoundingClientRect()
      const scrollerBox = scroller.getBoundingClientRect()
      scroller.scrollTop = Math.max(0, scroller.scrollTop + (rowBox.top - scrollerBox.top) - 24)
    }

    function flash(row) {
      if (row === null) return
      row.classList.remove('ct-flash')
      void row.offsetWidth
      row.classList.add('ct-flash')
      setTimeout(() => row.classList.remove('ct-flash'), 1600)
    }

    /** True when the row sits in the upper part of the conversation viewport. */
    function rowNearTop(turn) {
      const row = turnRow(turn)
      const scroller = chatScroller()
      if (row === null || scroller === null) return null
      const delta = row.getBoundingClientRect().top - scroller.getBoundingClientRect().top
      return delta >= -40 && delta <= 220 ? row : null
    }

    /**
     * Load older history through the chat's own "load earlier" control until
     * the turn is rendered. Only used when the rail is unavailable (it hides
     * on narrow layouts).
     */
    async function loadUntilRendered(turn, scroller) {
      await waitFor(() => (document.querySelector('[data-chat-turn]') === null ? null : true), 5000, 60)
      let row = turnRow(turn)
      if (row !== null) return row
      for (let attempt = 0; attempt < 80; attempt += 1) {
        if (scroller.isConnected !== true) return turnRow(turn)
        const edge = document.querySelector('[data-chat-history]')
        const state = edge === null ? 'start' : edge.getAttribute('data-chat-history')
        const button = edge === null ? null : edge.querySelector('button')
        if (button === null) return turnRow(turn)
        if (button.disabled === true) {
          if (state === 'start' || edge === null) return turnRow(turn)
          await sleep(220)
          continue
        }
        button.click()
        await sleep(220)
        row = turnRow(turn)
        if (row !== null) return row
      }
      return turnRow(turn)
    }

    /** Remembered view state per session: order, list offset and last jump. */
    const viewMemory = new Map()
    /** The turn at the top of the chat, tracked while the chat scrolls. */
    let visibleTurn = null

    let toastNode = null
    let toastTimer = 0

    function hideToast() {
      clearTimeout(toastTimer)
      if (toastNode !== null) {
        toastNode.remove()
        toastNode = null
      }
    }

    function showToast(text) {
      if (typeof document === 'undefined' || typeof text !== 'string' || text === '') return
      if (toastNode === null || toastNode.isConnected !== true) {
        toastNode = document.createElement('div')
        toastNode.className = 'ct-toast'
        toastNode.setAttribute('role', 'status')
        document.body.appendChild(toastNode)
      }
      toastNode.textContent = text
      clearTimeout(toastTimer)
      toastTimer = setTimeout(hideToast, 8000)
    }

    /** Jump to one turn: rail tick first, history paging as the fallback. */
    async function jumpToTurn(turn, notice) {
      if (typeof notice === 'string' && notice !== '') showToast(notice)
      const started = performance.now()
      const finish = found => {
        hideToast()
        if (found) visibleTurn = turn
        return found
      }
      const ok = await ensureChatView()
      if (!ok) return finish(false)
      const scroller = chatScroller()
      if (scroller === null) return finish(false)

      // The rail is rendered by the chat body, so it appears a frame or two
      // after the tab switch. Wait for THIS turn's tick: an early "some marks
      // exist" check is satisfied by unrelated buttons and used to fall
      // through to the slow history-paging path.
      const mark = await waitFrames(() => markFor(turn), 5000)
      if (mark !== null) {
        const clickedAt = performance.now()
        mark.click()
        const landed = await waitFrames(() => rowNearTop(turn), 15000)
        if (landed !== null) {
          flash(landed)
          if (window.__CT !== undefined) {
            window.__CT.lastJump = {
              mode: 'rail',
              switchMs: Math.round(clickedAt - started),
              landMs: Math.round(performance.now() - clickedAt),
            }
          }
          return finish(true)
        }
      }

      const fallbackAt = performance.now()
      const row = await loadUntilRendered(turn, scroller)
      if (row === null) return finish(false)
      markReaderIntent(scroller)
      alignRow(row, scroller)
      await sleep(160)
      if (row.isConnected) alignRow(row, scroller)
      await sleep(260)
      if (row.isConnected && row.getBoundingClientRect().top > scroller.getBoundingClientRect().top + 160) {
        alignRow(row, scroller)
      }
      flash(row)
      if (window.__CT !== undefined) {
        window.__CT.lastJump = {
          mode: 'fallback',
          switchMs: Math.round(fallbackAt - started),
          landMs: Math.round(performance.now() - fallbackAt),
        }
      }
      return finish(true)
    }

    // ------------------------------------------------------------------ view

    function useOutlineFace(getFace, sessionId) {
      const [face, setFace] = React.useState(() => {
        try {
          return getFace() ?? null
        } catch {
          return null
        }
      })
      React.useEffect(() => {
        try {
          const next = getFace() ?? null
          if (next !== face) setFace(next)
        } catch {
          /* binding not ready yet */
        }
        if (face !== null) return undefined
        let cancelled = false
        const timer = setInterval(() => {
          if (cancelled) return
          let next = null
          try {
            next = getFace() ?? null
          } catch {
            next = null
          }
          if (next !== null) {
            setFace(next)
            clearInterval(timer)
          }
        }, 300)
        return () => {
          cancelled = true
          clearInterval(timer)
        }
      }, [face, getFace, sessionId])
      const outline = React.useSyncExternalStore(
        face === null ? noopSubscribe : face.subscribe,
        () => {
          if (face === null) return EMPTY
          try {
            const value = face.getSnapshot()
            return Array.isArray(value) ? value : EMPTY
          } catch {
            return EMPTY
          }
        },
        () => EMPTY,
      )
      return outline
    }

    function RoundRow({ entry, order, t, onJump, current }) {
      const prompt = plain(entry.prompt, 240)
      const reply = plain(entry.response, 180)
      const label = String(t('turn')).replace('{n}', String(entry.turn))
      const summary = prompt === '' ? label : `${label} · ${prompt}`
      return h('button', {
        type: 'button',
        className: 'ct-round',
        'data-round': entry.turn,
        'data-current': current ? '' : undefined,
        'aria-label': summary,
        title: summary,
        onClick: () => onJump(entry.turn),
      }, [
        h('span', { key: 'bar', className: 'ct-bar' }),
        h('span', { key: 'num', className: 'ct-num' }, String(order)),
        h('span', { key: 'body', className: 'ct-body' }, [
          prompt === ''
            ? h('span', { key: 'prompt', className: 'ct-prompt ct-muted' }, t('view.noPrompt'))
            : h('span', { key: 'prompt', className: 'ct-prompt' }, prompt),
          reply === '' ? null : h('span', { key: 'reply', className: 'ct-reply' }, reply),
        ]),
        current ? h('span', { key: 'here', className: 'ct-here' }, t('view.here')) : null,
        h('span', { key: 'arrow', className: 'ct-arrow', 'aria-hidden': 'true' }, '›'),
      ])
    }

    function ResultRow({ hit, t, onJump }) {
      const role = hit.role === 'user' ? 'user' : 'assistant'
      const snippet = plain(hit.snippet, 320)
      const meta = String(t('result.meta'))
        .replace('{n}', String(hit.turn ?? '?'))
        .replace('{time}', formatTime(hit.time))
      return h('button', {
        type: 'button',
        className: 'ct-result',
        'data-role': role,
        title: snippet,
        onClick: () => onJump(hit.turn),
      }, [
        h('span', { key: 'badge', className: 'ct-badge' }, role === 'user' ? t('role.user') : t('role.assistant')),
        h('span', { key: 'body', className: 'ct-result-body' }, [
          h('span', { key: 'snippet', className: 'ct-snippet' }, highlightParts(snippet, hit.query)),
          h('span', { key: 'meta', className: 'ct-result-meta' }, meta),
        ]),
      ])
    }

    function RoundsView(props) {
      const t = React.useMemo(() => {
        if (typeof props.ctTranslate === 'function') return props.ctTranslate
        return key => ZH[key] ?? key
      }, [props])
      const outline = useOutlineFace(props.ctOutlineFace, props.sessionId)
      const memoryRef = React.useRef(null)
      if (memoryRef.current === null) {
        const sessionKey = typeof props.sessionId === 'string' ? props.sessionId : ''
        const remembered = viewMemory.get(sessionKey)
        memoryRef.current = remembered ?? { newestFirst: true, lastTurn: null }
        viewMemory.set(sessionKey, memoryRef.current)
      }
      const memory = memoryRef.current
      const [newestFirst, setNewestFirst] = React.useState(memory.newestFirst)
      const [hereTurn, setHereTurn] = React.useState(() => visibleTurn ?? memory.lastTurn ?? null)
      const [notice, setNotice] = React.useState('')

      const [query, setQuery] = React.useState('')
      const [hits, setHits] = React.useState(EMPTY)
      const [total, setTotal] = React.useState(0)
      const [status, setStatus] = React.useState('idle') // idle | loading | ready | error
      const [error, setError] = React.useState('')
      const requestRef = React.useRef(0)
      const abortRef = React.useRef(null)

      // The view shares the conversation's scroll container with the chat, so
      // the chat's leftover offset would otherwise leave this view scrolled to
      // the bottom. Every visit starts at the top by design.
      React.useLayoutEffect(() => {
        const scroller = document.querySelector('[data-conversation-scroll]')
        if (scroller === null) return undefined
        if (scroller.scrollTop !== 0) scroller.scrollTop = 0
        return undefined
      }, [props.sessionId])

      // Warm the Host's per-session text index as soon as the view mounts, so
      // the first keystroke does not pay for reading the whole log.
      React.useEffect(() => {
        if (typeof props.sessionId !== 'string' || props.sessionId === '') return undefined
        const controller = new AbortController()
        void fetch(searchUrl(props.sessionId, ''), {
          headers: { accept: 'application/json' },
          signal: controller.signal,
        }).catch(() => {})
        return () => controller.abort()
      }, [props.sessionId])

      const runSearch = React.useCallback(async (value, ticket, controller) => {
        try {
          const response = await fetch(searchUrl(props.sessionId, value), {
            headers: { accept: 'application/json' },
            signal: controller.signal,
          })
          const payload = await response.json().catch(() => ({}))
          if (ticket !== requestRef.current) return
          if (payload.error !== undefined) {
            setStatus('error')
            setError(String(payload.error))
            setHits(EMPTY)
            setTotal(0)
            return
          }
          const items = Array.isArray(payload.items) ? payload.items : []
          setHits(items.map(item => ({ ...item, query: value })))
          setTotal(typeof payload.total === 'number' ? payload.total : items.length)
          setStatus('ready')
          setError('')
        } catch (failure) {
          if (ticket !== requestRef.current || controller.signal.aborted) return
          setStatus('error')
          setError(String(failure?.message ?? failure))
          setHits(EMPTY)
          setTotal(0)
        }
      }, [props.sessionId])

      React.useEffect(() => {
        const trimmed = query.trim()
        if (abortRef.current !== null) abortRef.current.abort()
        abortRef.current = null
        if (trimmed === '') {
          requestRef.current += 1
          setStatus('idle')
          setError('')
          setHits(EMPTY)
          setTotal(0)
          return undefined
        }
        const ticket = requestRef.current + 1
        requestRef.current = ticket
        const controller = new AbortController()
        abortRef.current = controller
        setStatus('loading')
        const timer = setTimeout(() => { void runSearch(trimmed, ticket, controller) }, 260)
        return () => {
          clearTimeout(timer)
          controller.abort()
        }
      }, [query, runSearch])

      const ordered = React.useMemo(() => {
        const rows = outline.map((entry, index) => ({ entry, index: index + 1 }))
        return newestFirst ? rows.reverse() : rows
      }, [outline, newestFirst])

      const searching = query.trim() !== ''

      const listRef = React.useRef(null)
      const visibleRowsRef = React.useRef(TURNS_PER_SCREEN)
      visibleRowsRef.current = Math.max(1, Math.min(TURNS_PER_SCREEN, ordered.length))
      const [rowHeight, setRowHeight] = React.useState(ROW_HEIGHT)

      const attachList = React.useCallback(node => {
        listRef.current = node
      }, [])

      // Fit ten rows into the visible list, keeping a fixed height per screen
      // for every turn count; the font sizes follow the row height. The box may
      // extend under the floating composer, so the viewport — not clientHeight —
      // decides what is really visible.
      React.useLayoutEffect(() => {
        const node = listRef.current
        if (node === null) return undefined
        const measure = () => {
          const box = node.getBoundingClientRect()
          if (box.height <= 0) return
          const bottom = Math.min(box.bottom, (typeof window === 'undefined' ? box.bottom : window.innerHeight) - 124)
          const available = Math.max(0, bottom - box.top)
          if (available <= 0) return
          const visible = visibleRowsRef.current
          const target = Math.floor((available - ROW_GAP * (visible - 1)) / visible)
          setRowHeight(Math.max(ROW_HEIGHT_MIN, Math.min(ROW_HEIGHT, target)))
        }
        measure()
        if (typeof ResizeObserver === 'function') {
          const observer = new ResizeObserver(measure)
          observer.observe(node)
          window.addEventListener('resize', measure)
          return () => {
            observer.disconnect()
            window.removeEventListener('resize', measure)
          }
        }
        window.addEventListener('resize', measure)
        return () => window.removeEventListener('resize', measure)
      }, [ordered.length, searching])

      // Arrow keys move between rows; Enter/Space jump (native button behavior).
      const handleListKeyDown = React.useCallback(event => {
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp' && event.key !== 'Home' && event.key !== 'End') return
        const node = listRef.current
        if (node === null) return
        const rows = Array.from(node.querySelectorAll('.ct-round'))
        if (rows.length === 0) return
        const index = rows.indexOf(document.activeElement)
        let next = index
        if (event.key === 'ArrowDown') next = index < 0 ? 0 : Math.min(rows.length - 1, index + 1)
        else if (event.key === 'ArrowUp') next = index < 0 ? rows.length - 1 : Math.max(0, index - 1)
        else if (event.key === 'Home') next = 0
        else next = rows.length - 1
        event.preventDefault()
        rows[next].focus()
      }, [])

      const setOrder = React.useCallback(value => {
        memory.newestFirst = value
        setNewestFirst(value)
        const scroller = document.querySelector('[data-conversation-scroll]')
        if (scroller !== null) scroller.scrollTop = 0
      }, [memory])

      const rowStyle = React.useMemo(() => {
        const compact = rowHeight < 46
        return {
          '--ct-row-h': `${rowHeight}px`,
          '--ct-row-pad': compact ? '3px' : '6px',
          '--ct-prompt-size': `${Math.max(14, Math.min(15, rowHeight * 0.29)).toFixed(1)}px`,
          '--ct-reply-size': `${Math.max(11.5, Math.min(12.5, rowHeight * 0.24)).toFixed(1)}px`,
        }
      }, [rowHeight])

      const jump = React.useCallback(async turn => {
        setNotice('')
        if (typeof turn !== 'number') return
        memory.lastTurn = turn
        setHereTurn(turn)
        const notice = String(t('view.jumping')).replace('{n}', String(turn))
        const found = await jumpToTurn(turn, notice)
        if (!found) setNotice(t('jumpFailed'))
      }, [t, memory])

      const header = h('div', { className: 'ct-head' }, [
        h('span', { key: 'title', className: 'ct-title' }, t('view.title')),
        h('span', { key: 'count', className: 'ct-count' }, String(t('view.count')).replace('{n}', String(outline.length))),
        h('span', { key: 'spacer', className: 'ct-spacer' }),
        h('div', { key: 'order', className: 'ct-toggle' }, [
          h('button', {
            key: 'desc',
            type: 'button',
            'data-on': newestFirst ? '' : undefined,
            onClick: () => setOrder(true),
          }, t('view.newestFirst')),
          h('button', {
            key: 'asc',
            type: 'button',
            'data-on': newestFirst ? undefined : '',
            onClick: () => setOrder(false),
          }, t('view.oldestFirst')),
        ]),
        h('div', { key: 'search', className: 'ct-search' }, [
          h('input', {
            key: 'input',
            type: 'text',
            value: query,
            placeholder: t('view.placeholder'),
            'aria-label': t('view.placeholder'),
            spellCheck: false,
            autoComplete: 'off',
            onChange: event => setQuery(event.target.value),
            onKeyDown: event => {
              if (event.key === 'Escape') setQuery('')
            },
          }),
          query === '' ? null : h('button', {
            key: 'clear',
            type: 'button',
            className: 'ct-search-clear',
            title: t('view.clear'),
            'aria-label': t('view.clear'),
            onClick: () => setQuery(''),
          }, '×'),
        ]),
      ])

      const roundsBody = ordered.length === 0
        ? h('div', { className: 'ct-state' }, t('view.empty'))
        : h('div', {
          className: 'ct-list',
          ref: attachList,
          onKeyDown: handleListKeyDown,
          style: rowStyle,
        }, ordered.map(row => h(RoundRow, {
          key: row.entry.turn,
          entry: row.entry,
          order: row.index,
          t,
          current: hereTurn !== null && row.entry.turn === hereTurn,
          onJump: turn => void jump(turn),
        })))

      let resultsBody = null
      if (searching) {
        const rows = hits.map((hit, index) => h(ResultRow, {
          key: `${hit.seq}-${index}`,
          hit,
          t,
          onJump: turn => void jump(turn),
        }))
        let statusLine = null
        if (status === 'loading') statusLine = t('view.searching')
        else if (status === 'error') statusLine = String(t('view.searchFailed')).replace('{msg}', error)
        else if (status === 'ready' && total === 0) statusLine = t('view.noResults')
        else if (status === 'ready') {
          const capped = total > hits.length
          statusLine = capped
            ? String(t('view.capped')).replace('{n}', String(hits.length))
            : String(t('view.results')).replace('{n}', String(total))
        }
        resultsBody = h('div', { key: 'results', style: { display: 'flex', flexDirection: 'column', flex: '1 1 auto', minHeight: 0 } }, [
          statusLine === null ? null : h('div', { key: 'status', className: 'ct-status' }, statusLine),
          rows.length === 0
            ? null
            : h('div', { key: 'list', className: 'ct-results' }, rows),
        ])
      }

      return h('div', { className: 'ct-view' }, [
        header,
        notice === '' ? null : h('div', { key: 'notice', className: 'ct-state' }, notice),
        h('div', { key: 'body', style: { display: 'flex', flex: '1 1 auto', minHeight: 0 } }, searching ? resultsBody : roundsBody),
      ])
    }

    // ------------------------------------------------------------ cross-session

    function globalUrl(query) {
      const params = new URLSearchParams()
      if (query !== '') params.set('q', query)
      const text = params.toString()
      return text === '' ? GLOBAL_ROUTE : `${GLOBAL_ROUTE}?${text}`
    }

    /** The session the conversation currently shows, per the chat's own root. */
    function sessionShown(sessionId) {
      const holder = document.querySelector('[data-conversation-session]')
      return holder !== null && holder.getAttribute('data-conversation-session') === sessionId
    }

    /** Map one event seq onto its turn through the target session's outline. */
    function turnForSeq(ctx, sessionId, seq) {
      try {
        const binding = ctx.sessions.binding(sessionId)
        const face = binding?.session?.projections?.faceOf('turnOutline')
        const turns = face?.getSnapshot() ?? []
        let turn = null
        for (const entry of turns) {
          if (entry.seq <= seq) turn = entry.turn
          else break
        }
        return turn
      } catch {
        return null
      }
    }

    /** Held main-view retention: kept until the next cross-session jump. */
    let heldSession = null

    /**
     * Bring one session into the main view.
     *
     * The official client service `uiWorkspace.openSession` runs the app's own
     * open flow. A sidebar row click and a main-view retention remain as
     * fallbacks for sessions whose row is not rendered (collapsed workspace).
     */
    async function openSession(ctx, sessionId) {
      if (typeof sessionId !== 'string' || sessionId === '') return false
      // Leave any main panel (this plugin's own included) for the conversation.
      try {
        ctx.layout.selectPanel(null)
      } catch {
        /* layout not ready */
      }
      if (sessionShown(sessionId)) return true

      try {
        ctx.uiWorkspace?.openSession?.(sessionId)
      } catch {
        /* service unavailable: fall through to the DOM paths */
      }
      if (await waitFor(() => (sessionShown(sessionId) ? true : null), 6000, 120) !== null) return true

      const row = document.querySelector(`[data-row-key="session:${CSS.escape(sessionId)}"]`)
        ?? document.querySelector(`[data-row-key="${CSS.escape(sessionId)}"]`)
      if (row !== null) {
        try {
          row.click()
        } catch {
          /* stale row */
        }
        if (await waitFor(() => (sessionShown(sessionId) ? true : null), 5000, 120) !== null) return true
      }

      let reference = null
      try {
        reference = ctx.sessions.retain(sessionId, { source: 'mainView' })
        if (reference !== null && typeof reference.ready?.then === 'function') {
          await Promise.race([reference.ready, sleep(6000)])
        }
      } catch {
        reference = null
      }
      if (await waitFor(() => (sessionShown(sessionId) ? true : null), 4000, 120) !== null) {
        if (heldSession !== null) {
          try {
            heldSession.release()
          } catch {
            /* already released */
          }
        }
        heldSession = reference
        return true
      }
      try {
        reference?.release()
      } catch {
        /* ignore */
      }
      return sessionShown(sessionId)
    }

    // ------------------------------------------------------------- global page

    function GlobalHitRow({ hit, t, busy, onOpen }) {
      const role = hit.role === 'user' ? 'user' : 'assistant'
      const snippet = plain(hit.snippet, 320)
      const where = [hit.workspace, hit.title || (typeof hit.sessionId === 'string' ? hit.sessionId.slice(0, 14) : '')]
        .filter(part => typeof part === 'string' && part !== '')
        .join(' › ')
      const turnLabel = typeof hit.turn === 'number' ? String(t('turn')).replace('{n}', String(hit.turn)) : ''
      const timeLabel = formatTime(hit.time)
      const meta = [where, turnLabel, timeLabel].filter(part => part !== '').join(' · ')
      return h('button', {
        type: 'button',
        className: 'ct-result',
        'data-role': role,
        'data-session': hit.sessionId,
        disabled: busy,
        title: snippet,
        onClick: () => onOpen(hit),
      }, [
        h('span', { key: 'badge', className: 'ct-badge' }, role === 'user' ? t('role.user') : t('role.assistant')),
        h('span', { key: 'body', className: 'ct-result-body' }, [
          h('span', { key: 'snippet', className: 'ct-snippet' }, highlightParts(snippet, hit.query)),
          h('span', { key: 'meta', className: 'ct-result-meta' }, meta),
        ]),
      ])
    }

    function GlobalSearchPage(props) {
      const t = React.useMemo(() => {
        if (typeof props.ctTranslate === 'function') return props.ctTranslate
        return key => ZH[key] ?? key
      }, [props])
      const ctxRef = React.useRef(props.ctCtx)
      ctxRef.current = props.ctCtx

      const [query, setQuery] = React.useState('')
      const [items, setItems] = React.useState(EMPTY)
      const [total, setTotal] = React.useState(0)
      const [status, setStatus] = React.useState('idle') // idle | loading | ready | error
      const [error, setError] = React.useState('')
      const [note, setNote] = React.useState('')
      const [elapsed, setElapsed] = React.useState(0)
      const [stats, setStats] = React.useState(null)
      const [warming, setWarming] = React.useState(true)
      const requestRef = React.useRef(0)
      const abortRef = React.useRef(null)

      // Warm the corpus index on mount so the first query does not pay for it.
      React.useEffect(() => {
        const controller = new AbortController()
        void (async () => {
          try {
            const response = await fetch(globalUrl(''), {
              headers: { accept: 'application/json' },
              signal: controller.signal,
            })
            const payload = await response.json().catch(() => ({}))
            if (controller.signal.aborted) return
            if (payload.error === undefined && typeof payload.sessions === 'number') {
              setStats({ sessions: payload.sessions, documents: payload.documents })
            }
          } catch {
            /* the warm request is best effort */
          } finally {
            if (controller.signal.aborted === false) setWarming(false)
          }
        })()
        return () => controller.abort()
      }, [])

      const runSearch = React.useCallback(async (value, ticket, controller) => {
        const started = performance.now()
        try {
          const response = await fetch(globalUrl(value), {
            headers: { accept: 'application/json' },
            signal: controller.signal,
          })
          const payload = await response.json().catch(() => ({}))
          if (ticket !== requestRef.current) return
          if (payload.error !== undefined) {
            setStatus('error')
            setError(String(payload.error))
            setItems(EMPTY)
            setTotal(0)
            return
          }
          const rows = Array.isArray(payload.items) ? payload.items.map(item => ({ ...item, query: value })) : EMPTY
          setItems(rows)
          setTotal(typeof payload.total === 'number' ? payload.total : rows.length)
          setStatus('ready')
          setError('')
          setElapsed(Math.round(performance.now() - started))
          if (typeof payload.sessions === 'number') setStats({ sessions: payload.sessions, documents: payload.documents })
        } catch (failure) {
          if (ticket !== requestRef.current || controller.signal.aborted) return
          setStatus('error')
          setError(String(failure?.message ?? failure))
          setItems(EMPTY)
          setTotal(0)
        }
      }, [])

      React.useEffect(() => {
        const trimmed = query.trim()
        if (abortRef.current !== null) abortRef.current.abort()
        abortRef.current = null
        if (trimmed === '') {
          requestRef.current += 1
          setStatus('idle')
          setError('')
          setItems(EMPTY)
          setTotal(0)
          return undefined
        }
        const ticket = requestRef.current + 1
        requestRef.current = ticket
        const controller = new AbortController()
        abortRef.current = controller
        setStatus('loading')
        const timer = setTimeout(() => { void runSearch(trimmed, ticket, controller) }, 320)
        return () => {
          clearTimeout(timer)
          controller.abort()
        }
      }, [query, runSearch])

      const open = React.useCallback(async hit => {
        setNote('')
        try {
          const ok = await openSession(ctxRef.current, hit.sessionId)
          if (!ok) {
            setNote(t('global.openFailed'))
            return
          }
          let turn = typeof hit.turn === 'number' ? hit.turn : null
          if (turn === null) turn = await waitFor(() => turnForSeq(ctxRef.current, hit.sessionId, hit.seq), 3000, 120)
          if (typeof turn !== 'number') {
            setNote(t('jumpFailed'))
            return
          }
          const jumped = await jumpToTurn(turn, String(t('view.jumping')).replace('{n}', String(turn)))
          if (!jumped) setNote(t('jumpFailed'))
        } finally {
          /* nothing held: the app owns the session reference after opening */
        }
      }, [t])

      const searching = query.trim() !== ''

      const header = h('div', { className: 'ct-head' }, [
        h('span', { key: 'title', className: 'ct-title' }, t('global.title')),
        h('span', { key: 'scope', className: 'ct-count' }, t('global.scope')),
        h('span', { key: 'spacer', className: 'ct-spacer' }),
        warming
          ? h('span', { key: 'warming', className: 'ct-count' }, t('global.indexing'))
          : stats === null
            ? null
            : h('span', { key: 'stats', className: 'ct-count' }, String(t('global.ready'))
              .replace('{n}', String(stats.sessions ?? 0))
              .replace('{m}', String(stats.documents ?? 0))),
        status === 'loading' ? h('span', { key: 'busy', className: 'ct-count' }, t('global.busy')) : null,
      ])

      const search = h('div', { className: 'ct-find' }, [
        h('input', {
          key: 'input',
          type: 'text',
          value: query,
          placeholder: t('global.placeholder'),
          'aria-label': t('global.placeholder'),
          spellCheck: false,
          autoComplete: 'off',
          autoFocus: true,
          onChange: event => setQuery(event.target.value),
          onKeyDown: event => {
            if (event.key === 'Escape') setQuery('')
          },
        }),
        query === '' ? null : h('button', {
          key: 'clear',
          type: 'button',
          className: 'ct-search-clear',
          title: t('view.clear'),
          'aria-label': t('view.clear'),
          onClick: () => setQuery(''),
        }, '×'),
      ])

      let statusLine = null
      if (status === 'error') statusLine = String(t('global.failed')).replace('{msg}', error)
      else if (status === 'loading') statusLine = t('global.busy')
      else if (searching && status === 'ready') {
        if (total === 0) statusLine = t('global.noResults')
        else {
          const capped = total > items.length
          statusLine = capped
            ? String(t('global.capped')).replace('{n}', String(items.length))
            : String(t('global.results')).replace('{n}', String(total))
          if (elapsed > 0) statusLine = `${statusLine} · ${elapsed} ms`
        }
      } else if (searching === false) statusLine = t('global.hint')

      let body
      if (items.length > 0) {
        body = h('div', { className: 'ct-hits' }, items.map((hit, index) => h(GlobalHitRow, {
          key: `${hit.sessionId}-${hit.seq}-${index}`,
          hit,
          t,
          busy: false,
          onOpen: value => void open(value),
        })))
      } else {
        body = h('div', { className: 'ct-state' }, statusLine ?? '')
      }

      return h('div', { className: 'ct-view' }, [
        header,
        search,
        note === '' ? null : h('div', { key: 'note', className: 'ct-state' }, note),
        statusLine !== null && items.length > 0
          ? h('div', { key: 'status', className: 'ct-status' }, statusLine)
          : null,
        h('div', { key: 'body', style: { display: 'flex', flex: '1 1 auto', minHeight: 0 } }, body),
      ])
    }

    /** Sidebar seat icon: a magnifier, matching the shell's 18px line style. */
    function SearchIcon() {
      return h('svg', {
        width: 18,
        height: 18,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.8,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': 'true',
      }, [
        h('circle', { key: 'lens', cx: 10.6, cy: 10.6, r: 6.4 }),
        h('path', { key: 'handle', d: 'M15.4 15.4 20.2 20.2' }),
      ])
    }

    // ------------------------------------------------------------------ apply

    function apply(ctx) {
      const t = ctx.locale.bind(NS)

      ctx.effect(() => ctx.locale.register(NS, {
        zh: ZH,
        en: EN,
        ja: EN,
        es: EN,
        fr: EN,
        de: EN,
        pt: EN,
        ru: EN,
      }), 'conversation-tools: dictionaries')

      ctx.effect(() => {
        if (typeof document === 'undefined') return () => {}
        const tag = document.createElement('style')
        tag.dataset.plugin = ID
        tag.textContent = CSS
        document.head.appendChild(tag)
        return () => tag.remove()
      }, 'conversation-tools: styles')

      // Track which turn sits at the top of the chat, so the rounds view can
      // mark "where you are". Scroll does not bubble, so listen in the capture
      // phase and accept events from the conversation scroller only.
      ctx.effect(() => {
        if (typeof document === 'undefined') return () => {}
        const onScroll = event => {
          const target = event.target
          if (!(target instanceof Element) || typeof target.matches !== 'function') return
          if (target.matches('[data-conversation-scroll]') !== true) return
          const box = target.getBoundingClientRect()
          for (const row of target.querySelectorAll('[data-chat-turn]')) {
            if (row.getBoundingClientRect().top >= box.top - 4) {
              const turn = Number(row.getAttribute('data-chat-turn'))
              if (Number.isFinite(turn)) visibleTurn = turn
              break
            }
          }
        }
        document.addEventListener('scroll', onScroll, true)
        return () => document.removeEventListener('scroll', onScroll, true)
      }, 'conversation-tools: visible turn watcher')

      ctx.effect(() => ctx.slots.inject('conversation.view', () => ctx.slots.register({
        name: 'conversation.view',
        id: VIEW_ID,
        order: 45,
        locale: NS,
        label: () => t('view.title'),
        inject: sessionId => ({
          ctTranslate: t,
          ctOutlineFace: () => {
            try {
              const binding = ctx.sessions.binding(sessionId)
              if (binding === undefined || binding === null) return null
              return binding.session.projections.faceOf('turnOutline') ?? null
            } catch {
              return null
            }
          },
        }),
      }, RoundsView)), 'conversation-tools: view tab')

      // Left-sidebar entry + its full-page global search panel.
      ctx.effect(() => {
        const disposers = []
        disposers.push(ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 30,
          label: () => t('global.panel'),
          locale: NS,
        }, SearchIcon)))
        disposers.push(ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
          locale: NS,
          inject: () => ({ ctTranslate: t, ctCtx: ctx }),
          children: {},
        }, GlobalSearchPage)))
        return () => {
          for (const dispose of disposers.splice(0)) {
            try {
              dispose()
            } catch {
              /* the shell seat may already be gone */
            }
          }
        }
      }, 'conversation-tools: panel seats')

      // Diagnostics for manual verification from the browser console.
      window.__CT = {
        jumpToTurn,
        ensureChatView,
        turnRow,
        chatScroller,
        searchRoute: SEARCH_ROUTE,
        globalRoute: GLOBAL_ROUTE,
        openSession: sessionId => openSession(ctx, sessionId),
        searchSession: async (sessionId, query) => {
          const response = await fetch(searchUrl(sessionId, query), { headers: { accept: 'application/json' } })
          return await response.json()
        },
        searchGlobal: async query => {
          const response = await fetch(globalUrl(query), { headers: { accept: 'application/json' } })
          return await response.json()
        },
        marks: () => railMarks().map(mark => mark.getAttribute('aria-label')),
        visibleTurn: () => visibleTurn,
        outline: () => {
          const tabs = document.querySelector('[data-conversation-tabs]')
          return tabs === null ? null : Array.from(tabs.querySelectorAll('button[role="tab"]')).map(tab => ({
            label: tab.textContent,
            selected: tab.getAttribute('aria-selected'),
          }))
        },
      }
    }

    return {
      inject: ['slots', 'locale', 'sessions', 'layout', 'uiWorkspace'],
      apply,
    }
  },
})
