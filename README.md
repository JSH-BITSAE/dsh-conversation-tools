# 对话内容工具（dsh-conversation-tools）

> 非官方社区插件，由 JSH-BITSAE 独立开发维护，与 DeepSeek 官方无关。

会话页签里的一个「轮次」视图：**一屏纵览本会话的所有轮次，点任意一轮直接跳到对话里那一段**；外加两级「Ctrl+F」搜索——**本会话内**（轮次视图右上角）和**跨工作区全局**（左栏「对话搜索」）。

## 安装

要求：DSH 0.3.0 或更新（Web profile）。。

**在 DSH Web 里装**：**Plugins** → 安装插件，填入 `github:JSH-BITSAE/dsh-conversation-tools`，安装后启用本 bundle，再刷新页面（Ctrl+Shift+R）。

**命令行**：

```bash
dsh plugin --profile web add "github:JSH-BITSAE/dsh-conversation-tools"
```

装完在 Plugins 页确认已启用。（客户端 bundle 需要刷新一次页面，才会出现「轮次」页签与左栏「对话搜索」。）

> 请在 Plugins 页把本包作为 **bundle** 启用。不要手工往 profile 的 `cordis.patch.yml` 里插 `insert` 行加载它：那样官方插件页的开关会和实际加载状态不一致（插件显示「关闭」但仍在运行），DSH 0.3.0 起尤其明显。

**本地开发**：克隆本仓库后安装本地目录：

```bash
dsh plugin --profile web add "link:<本仓库路径>"
```

再在 `$DSH_HOME/profiles/web/cordis.patch.yml` 追加：

```yaml
- insert:
    - id: conversation-tools
      name: '@JSH-BITSAE/dsh-conversation-tools'
      config:
        rev: 1
```

`rev` 没有业务含义，改大即可让 loader 重新加载 Host 半；Client 半改动刷新页面即可。

**卸载**：`dsh plugin --profile web remove "@JSH-BITSAE/dsh-conversation-tools"`，再删掉 patch 里对应的 `insert` 段。

## 功能

- 与「对话 / 轨迹 / 上下文 / 画廊 / 编队 / 交付件」并列的会话视图。
- 每个轮次一个横向卡片。行高按**视口高度自适应**（38–52px），目标是**一屏正好 10 行**；轮次少时封顶 52px，不拉伸、不放大；多了在列表里滚动。字号随行高微调（标题 14–15px，回复 11.5–12.5px）。
- 卡片内容：左侧轮次号 + 主行**用户输入**（单行、加粗）+ 下方**回复开头**（缩进 12px、弱化色、小一号字，无箭头符号）。主次分明、字数宁少勿多；没有文字输入的轮次（如纯子任务轮）显示「（无输入）」。
- 右上角 **倒序 / 正序** 切换，默认倒序（最新在最上）。
- **单击任意轮次 → 切回「对话」并跳到该轮**（顶部对齐 + 1.5s 高亮）。远的轮次会先让官方分页把历史加载进来；跳转期间对话上方有「正在跳到第 N 轮…」提示。
- **键盘操作**：`Tab` 进入列表后，`↑` / `↓` 在轮次间移动焦点，`Home` / `End` 到最上/最下，`Enter` / 空格跳转；行 hover/聚焦时右侧出现 `›` 提示可点。
- **「所在」标记**：列表里标出对话当前停在哪一轮（蓝色左边条 + `所在` 徽标），跳转回来或从对话切回时自动更新。
- **从顶部开始**：每次进入「轮次」都显示列表最上面（倒序时即最新一轮），不会停在对话的滚动位置；**倒序 / 正序**的选择会被记住。
- 右上角**搜索框**：输入即搜（260 ms 防抖），`Esc` 或 `×` 清空回到轮次列表。
- 左栏**「对话搜索」**入口：全页面板，搜所有工作区（已归档除外），结果点击即跨会话、跨工作区跳到目标轮次。

## 搜索语义（会话内 / 全局共用）

**字面、不区分大小写、空白灵活的子串匹配**（查询里的 `.*` 等字符都按字面处理），不是 FTS 的 token 召回——后者在中文里几乎不可用：`unicode61` 分词器不匹配子串，`搜索` 这种词常常一条都搜不到（官方 README 也明确建议「要字面子串扫描就用 `filterEvents()` 的 text 子句」）。

范围与排除：

| 进入索引 | 说明 |
|---|---|
| `user/message` 且 `source.kind === 'user'` | 真人输入 |
| `assistant/message` 的 **text 块** | 回复正文 |
| 排除 | `source.kind !== 'user'` 的注入指令（AGENTS.md、system-reminder 等） |
| 排除 | 思考（reasoning）、工具调用/结果、todo、轮次边界 |
| 排除 | 已归档会话（`workspaceRegistry.archivedSessionIds`） |
| 排除 | 子智能体会话（`header.origin === 'subagent'`；它们不是侧栏里可独立打开的会话） |

### 会话内搜索

轮次视图右上角，只搜本会话。结果行：`你 / 回复` 徽标 + 命中片段（黄色高亮）+ `第 N 轮 · 时间`；点击整行 → 切回「对话」并跳到该轮。结果上限 200 条。

### 全局搜索

左栏「对话搜索」→ 全页面板。顶部显示索引规模（`已索引 N 个会话 · M 条消息`）与每次查询耗时；结果按时间从新到旧，每条一行：`你 / 回复` + 高亮片段 + `工作区 › 会话标题 · 第 N 轮 · 时间`。点击整行 → 打开目标会话（`uiWorkspace.openSession`，侧栏行点击兜底）→ 切回对话并跳到该轮。默认显示最新 100 条（Host 上限 300）。

### 数据从哪来（为什么不用 FTS）

Host 半（`index.js`）给**每个会话**维护一份派生文本缓存：只存 `seq / turn / role / time / text`，内存里 LRU 400 个会话；不写盘、不建索引文件、不依赖任何搜索 provider。会话内搜索与全局搜索**共用这份缓存**：轮次视图里建过的会话，全局搜索不会重复读取。

- **读取**走官方 `sessionPersistence`：`list()` 一次拿全部会话的 `revision` / `eventCount`；`stat(sessionId)` 用于单会话路由；`open(sessionId, 'read').read(offset)` 全量读或从上次读到的 seq 位置**增量读**（会话日志 append-only，seq 连续）。
- **查询**是纯内存扫描：一个 43 会话 / 4079 条消息的样本、约 2 MB 正文，单次全局查询 130–230 ms（含网络与渲染），Host 侧扫描约 10–20 ms；首次建立全局索引约 4–6 s（打开面板时后台预热），之后每次查询只按 `revision` 增量更新。
- 只保留消息正文，不保留 reasoning/工具，因此排除逻辑在**建索引时**完成，搜索时不会扫到脏文本。

## 跳转怎么做的（关键）

优先**借用对话自带的轮次轨道**——就是对话右侧那一列横线刻度。每根刻度都是一个按钮，语义是「加载并跳转到第 N 轮」，点它会走对话内部的 `ChatNavigation`：通过该轮 `turn/start` 的 seq 把历史**按需翻页**进来再滚动。

所以：

- 目标轮次**已经加载**：立即滚动到位；
- 目标轮次**在很远的早期、尚未加载**（例如已加载 16–20 轮，点第 1 轮）：轨道刻度会触发官方分页，把需要的页直接加载进来，再落位。

轨道的刻度用 `aria-label` 里的轮次号匹配（跨语言：`第 N 轮` / `turn N` / …），class 只是用来收窄候选集（它带构建哈希，不能写死）。

**兜底**：轨道在窗口较窄时会隐藏（正文可用宽度 ≤900px）。这时退回旧路径——反复点对话自己的「加载更早」按钮翻页，直到目标轮出现，再滚动 + 高亮。

## 数据

| 用途 | 来源 |
|---|---|
| 轮次号 / 输入摘要 / 回复摘要 | 官方投影 `turnOutline`（客户端读当前会话的投影 face，实时更新） |
| 搜索正文 | `sessionPersistence.list/stat/open/read` + 插件内派生文本缓存（内存，共享） |
| 全局结果的标题 / 工作区名 | 会话日志里的 `session/title` 事件 + `workspaceRegistry.list()` 的 `sessionIds → title` |
| 跳转 | `uiWorkspace.openSession`（首选）/ 侧栏行点击（兜底）+ 对话 DOM 契约：轮次轨道刻度、`[data-chat-turn="N"]`、`[data-conversation-scroll]`、`[data-chat-history]`（兜底翻页） |

## 已知限制

- 行高由视口和轮次数共同决定（10 行目标、38–52px），所以不同窗口高度下卡片高度会不同；轮次很多且窗口很矮时字号到下限（标题 14px、回复 11.5px）。
- 搜索依赖会话日志已落盘；live 会话通常是实时 flush 的，极端情况下最新一条可能晚一拍。
- 被编辑/重写（surface replace）的消息：增量索引里会保留旧文案，直到下一次全量重建（重建发生在日志缩短或位置对不上时）。普通使用中不影响。
- 全局搜索**不包含子智能体会话**（`origin: subagent`）；它们不是侧栏里可独立打开的会话，纳入会污染结果。
- 会话内结果上限 200 条、全局默认 100 条（Host 上限 300）；命中过多时请继续输入缩小范围。
- 首次打开全局面板要建立全库索引（43 个会话约 4–6 s），期间面板显示「正在建立索引…」；之后每次查询按 `revision` 增量更新，约 130–230 ms。
- 依赖官方服务契约（`sessionPersistence` / `workspaceRegistry` / `uiWorkspace`）与对话 DOM 契约，官方改版后可能需要跟进；失效时提示、不会崩。
- 窗口很窄（正文 ≤900px）时轨道不渲染，只能走兜底翻页，超长会话可能翻不到最早期。

## 卸载

`dsh plugin --profile web remove "@JSH-BITSAE/dsh-conversation-tools"`，再删掉 `cordis.patch.yml` 里 `conversation-tools` 那一行。

搜索不落地任何文件（没有索引目录需要清理）。

## 开发

- `client.js` 是浏览器模块（`window.__ModuleLoader__.load`），`index.js` 是 Host 半（认证 JSON 路由）。
- `node --check index.js client.js` 做语法检查。
- patch 里的 `rev` 没有业务含义，改它可让 loader 热重载。
- 控制台诊断：`__CT.jumpToTurn(n)`、`__CT.marks()`、`__CT.outline()`、`__CT.lastJump`、`__CT.searchSession(sessionId, q)`、`__CT.searchGlobal(q)`、`__CT.openSession(id)`。

## 许可

MIT，见 [LICENSE](LICENSE)。
