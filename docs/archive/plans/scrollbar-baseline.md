# Scrollbar 官方基线：tdesign-vue-next 1.21.1

> 2026-12-25 定稿（调研日期）。状态：**已发布（0.5.0，2026-12-27 记录）** —— `TScrollbar` 与随同的 `TSplit` / `TSplitPanel`、vendor 同步、`UPSTREAM_VERSION` 1.21.1 已落地；结果：75 个组件、已对齐 1275/1656（77.0%）、单测 205。三包 0.5.0 已发布（`latest=0.5.0`）、tag `v0.5.0` → `bd609f7`（npm `gitHead` 一致）、`pnpm run verify:published` 12 项通过；本文归档到 `docs/archive/plans/`。剩余 1.21.1 delta 见 §6。
> 事实来源：npm `tdesign-vue-next@1.21.1` 发布包里的 `es/scrollbar/{type,props,index}.d.ts` 与 `scrollbar.mjs`；
> `tdesign-vue-next@1.21.1` 的 `CHANGELOG.md`；`tdesign-common@develop` 的 `style/web/components/scrollbar/{_index,_var}.less`。
> 本仓库全局上游基线：`1.21.1`（`scripts/align-check.mjs` 的 `UPSTREAM_VERSION`；本次由 1.20.11 升级）。

## 1. 结论（先看这个）

- **基线上游版本：`tdesign-vue-next@1.21.1`**（2026-12-08 发布的 latest；2026-12-25 查 `npm view`：`latest=1.21.1`）。
  - `Scrollbar` 在 **1.21.0**（2026-12-03）新增（PR [#7084](https://github.com/Tencent/tdesign-vue-next/pull/7084)）；1.21.1 只有
    Dropdown / Menu 的鼠标斜向移动优化，没有动 Scrollbar。**用 1.21.1 而不是 1.21.0**：多拿 1.21.1 的两个修复，Scrollbar API 与 1.21.0 完全相同。
  - 1.20.11 的 `es/scrollbar/` 不存在（404）；本仓库 `scripts/align-check.config/TScrollbar.mjs` 目前是
    `upstream: null`（「TDesign 没有 scrollbar 组件…P1 移除」），需要替换成真实配置。
- **新基线覆盖范围（本轮）**：只做 **`TScrollbar` 一个组件**对齐 1.21.1 的完整公开契约（10 个输入 + `onScroll` 事件 +
  3 个实例方法 + 导出类型 + 上游样式 + 文档页/demo + 单测）。其它组件不因本轮改目标。
- **全局 `UPSTREAM_VERSION` 随本轮从 `1.20.11` 升到 `1.21.1`**：已验证 1.20.11 → 1.21.1 的 `type.d.ts` 对已配置的 71 个组件
  **属性名无增删**（唯一类型级改动是 Table `validateTrigger` 联合类型多一个 `'blur'`，见 §4）。所以在文档进度上数字只增不减：
  新组件 +10 个输入属性、`aligned` +10、组件数 73 → 74、零债务 74/74，其余组件数字不变。
- **样式**：`tdesign-common` 快照（`packages/styles/vendor/tdesign-common`，2026-11-10 同步，72 个组件）里**没有**
  `style/web/components/scrollbar/`（`mixins/_scrollbar.less` 已有）；实现时需 `pnpm vendor:styles`（`--ref develop`）同步，
  把 scrollbar 的 `_index.less` / `_var.less` 纳入，再核对同步带来的其它样式差异（见 §5 风险）。
- **后续（不是本轮）**：1.21.0 还新增了 **Split**（分割面板）组件；Table `validateTrigger` 新增 `'blur'`；Table 固定列阴影调整；
  Checkbox 图标改 SVG；Dropdown/Menu 悬停体验；等。全部记在 §6 的 backlog，按官方 1.21.1 逐项补。

## 2. 上游 Scrollbar 公开契约（1.21.1）

`es/scrollbar/type.d.ts`：

```ts
export interface TdScrollbarProps {
  autoExpand?: boolean;                 // 默认 true
  autoresize?: boolean;                 // 默认 true
  container?: {
    height?: string | number; maxHeight?: string | number;
    width?: string | number;  maxWidth?: string | number;
  };
  disabled?: boolean;                   // 默认 false
  step?: { x?: number; y?: number };
  tabindex?: string | number;
  thumbMinSize?: number;                // 默认 20
  viewClassName?: string;               // 默认 ''
  visibility?: 'always' | 'hover' | 'hide';   // 默认 'hover'
  wrapClassName?: string;               // 默认 ''
  onScroll?: ({ scrollTop, scrollLeft }) => void;   // 事件
}
export interface ScrollbarInstanceFunctions {
  getValues: () => PositionValues;
  scrollTo: ScrollToFn;                 // (x, y) 或 ({ top?, left?, behavior? })
  scrollToEdge: (position: PositionEdge) => void;   // 'left' | 'right' | 'top' | 'bottom'
}
export interface PositionValues {
  left: number; top: number; scrollLeft: number; scrollTop: number;
  scrollWidth: number; scrollHeight: number; clientWidth: number; clientHeight: number;
}
export type PositionEdge = 'left' | 'right' | 'top' | 'bottom';
```

默认值取自 `es/scrollbar/props.mjs`（1.21.1）：`autoExpand: true`、`autoresize: true`、`thumbMinSize: 20`、
`visibility: 'hover'`、`viewClassName: ''`、`wrapClassName: ''`；`container` / `step` / `tabindex` / `disabled` 未给默认（undefined / false）。
`type.d.ts` 只有 `TdScrollbarProps`（无 `TdScrollbarOptions` 之类）；**没有** options 态配置、没有 `size` 之类属性。

### 2.1 渲染结构（`scrollbar.mjs` 的 render）

```
div.t-scrollbar (+ --auto-expand / --bars-visible / --disabled / --dragging …由状态加)
├─ div.t-scrollbar__wrap [wrapClassName] tabindex=tabindex
│  └─ div.t-scrollbar__view [viewClassName]
│     └─ <default slot>                       ← Angular: <ng-content>
├─ div.t-scrollbar__bar.t-scrollbar__bar--vertical   （仅有溢出、可见、非 disabled、visibility!=='hide' 时渲染）
│  └─ div.t-scrollbar__thumb.t-scrollbar__thumb--vertical  style.height + translateY
└─ div.t-scrollbar__bar.t-scrollbar__bar--horizontal
   └─ div.t-scrollbar__thumb.t-scrollbar__thumb--horizontal style.width + translateX
```

### 2.2 行为（逐条对应源码，基线验收要对照）

- **尺寸**：thumb 尺寸 = `min(clientSize, max(thumbMinSize, clientSize*clientSize/scrollSize))`，offset 按滚动比例。
- **滚动事件**：wrap 的 native scroll → 发 `onScroll({ scrollTop, scrollLeft })` 并更新 thumb。
- **自动隐藏/显示**：`visibility: 'always' | 'hover' | 'hide'`；`hover` 时鼠标 enter/leave 控制 bars-visible；`hide` 时完全不渲染 bar；
  `disabled` 时根加 `--disabled`（vendor 让 wrap `overflow: hidden`）且不渲染/不响应。
- **autoExpand（默认 true）**：根带 `--auto-expand`，hover 轨道/拖拽时轨道变粗（vendor：8px → 12px）；拖拽中根带 `--dragging`。
- **拖拽 thumb**：mousedown thumb → 监听 document mousemove 按比例改 scrollTop/scrollLeft；mouseup 解绑（`_unbindDrag`）；
  bar 轨道 mousedown → 向点击位置翻页（距离 = ±clientSize）；拖拽期间 `user-select: none`。
- **wheel 覆盖**：只有传了 `step` 且对应轴是 number 才拦截，`e.ctrlKey` 不拦截；`deltaMode` 1→16px、2→clientSize；
  number step 按 `Math.sign(distance) * step`，否则用原始距离。
- **键盘**：只有 `step` 且相应轴是 number 时，ArrowLeft/Right 增减 `step.x`、ArrowUp/Down 增减 `step.y`（`preventDefault` + `scrollBy`）。
  焦点来自 wrap 的 `tabindex`（默认 undefined → 不可聚焦）。
- **autoResize（默认 true）**：ResizeObserver 观察 wrap 与 view；`container` 在 autoresize 下的 height 语义
  （`height ?? (maxHeight != null ? (autoresize ? 'auto' : maxHeight) : undefined)` 之类）按源码实现。
- **container 样式**：数字 → px；height/width/maxHeight/maxWidth 映射到根 inline style；高度缺省逻辑按源码。
- **实例方法**：`getValues()` 返回 8 个数值；`scrollTo(x, y)` 或 `scrollTo({ top, left, behavior })`；
  `scrollToEdge('left'|'right'|'top'|'bottom')` → 对应 `{ left:0 }` / `{ left:scrollWidth }` / `{ top:0 }` / `{ top:scrollHeight }`（带 behavior smooth 之类以源码为准）。

> 源码位置：`.local-cache/upstream-scrollbar/scrollbar.mjs`（临时目录，可重新从 unpkg/npm tarball 取；tarball 已下载到
> `.local-cache/upstream-scrollbar/tdesign-vue-next-1.21.1.tgz`）。

## 3. 样式基线

- 需要的 vendor 文件（`tdesign-common@develop`）：
  - `style/web/components/scrollbar/_index.less`：`.t-scrollbar` / `__wrap`（`overflow:auto` + `.hideScrollbar()` 隐藏原生滚动条）/
    `__bar`（absolute、opacity 0 → `--bars-visible` 时 1）/ `__thumb`（圆角、颜色、hover 变深、cursor pointer）/
    `--auto-expand`、`--dragging`、`--disabled`。
  - `style/web/components/scrollbar/_var.less`：`@scrollbar-cls`、轨道 8px→12px、thumb 4px、radius 4px、颜色 `@scrollbar-color`。
  - `style/web/mixins/_scrollbar.less` 已有（`.hideScrollbar()`）。
- 本仓库快照里没有 `components/scrollbar/`，所以 **必须先 `pnpm vendor:styles`**（默认 `develop`）再 `pnpm build:styles`；
  不要手写 `t-scrollbar*` CSS（违反「样式零自研」）。同步后记录 `packages/styles/vendor/tdesign-common/VERSION.json` 的 `syncedAt`/组件数。
- 新增内联描边 svg（若做箭头等）要注意 vendor `.t-icon { fill: currentcolor }` 坑（见 AGENTS.md §4.1）。

## 4. 1.20.11 → 1.21.1 的官方差异（全局基线抬升的代价，已核对）

`type.d.ts` 逐文件 diff（本地 unpkg tarball 对比）：**只有 3 个文件变化**

| 组件 | 变化 | 处理 |
| --- | --- | --- |
| `scrollbar` | 新增（48 行 type：见 §2） | **本轮做** |
| `split` | 新增 `TdSplitProps`（direction / draggerIcon / lazy / panelSize / splitClassName / splitSize / splitStyle / onResize / onResizeEnd / onResizeStart）、`SplitInstanceFunctions`（getSizes / reset / setSizes）、`TdSplitPanelProps`（defaultSize / max / min / resizable） | 本轮不做，记 backlog（§6） |
| `table` | `validateTrigger?: 'exit' | 'change'` → 加 `'blur'` | 本轮只改基线常量，类型联合变更记 backlog（TTable 现在的 validateTrigger 仍是 `'exit' | 'change'`，对齐到 1.21.1 需补 `blur`） |

其它已配置组件：属性名 0 增删（`align-check` 不受影响）。

1.21.0 / 1.21.1 changelog 里不属于 `type.d.ts` 的变更（backlog）：Checkbox 内部图标改 SVG（我们的 Checkbox 已是内联 SVG，待核对）；
Table 固定列阴影（common#2804）；Dropdown/Menu 多级弹出悬停斜向移动体验（1.21.1）；韩语翻译修正、Button 小圆按钮样式等。

## 5. 本轮（基线实现）交付清单与验收

| 项 | 内容 | 验收 |
| --- | --- | --- |
| `scripts/align-check.mjs` | `UPSTREAM_VERSION: '1.20.11' → '1.21.1'`（缓存键跟着变，重新抓上游类型） | 71 个老组件仍 `missing 0 / extra 0`，已对齐数字不变 |
| `scripts/align-check.config/TScrollbar.mjs` | 去掉 `upstream: null`，改成 `upstream: 'scrollbar'`；`ignoreUpstream.onScroll` 写 Angular 输出映射（建议 `onScroll` → `(scroll)`，payload `{ scrollTop, scrollLeft }`，与 Transfer 的 `(scroll)` 一致；如占名再改 `(scrollChange)`） | `TScrollbar` 已对齐 **10/10** 输入属性、`missing 0 / extra 0`、`[D1]` 0；总上游属性 **1631 → 1641**，已对齐 **1254 → 1264**（76.9% → ~77.2%），组件数 **73 → 74**，零债务 **74/74** |
| 组件 `packages/ng-components/src/components/scrollbar/` | `TScrollbar`（`t-scrollbar`），10 个输入含默认值 + TSDoc（`@zh/@en/@defaultValue/@values`）；`(scroll)` 输出；`getValues()` / `scrollTo()` / `scrollToEdge()` 作为组件类的 public 方法（模板引用变量可调用）；导出 `PositionValues` / `ScrollToFn` / `PositionEdge` / `TdScrollbarProps`（Angular 侧命名自定）等类型；`index.ts` 导出；`bridge.less` 仅在有需要时加（写清原因） | `pnpm verify:session -- TScrollbar` 全绿；`ngc` strictTemplates 通过 |
| 样式 | `pnpm vendor:styles` 同步 tdesign-common（含 scrollbar）；`pnpm build:styles` + `build:components-assets`；若同步拉来其它样式差异，逐项核对并记录（优先保留上游最新，除非破坏现有页面） | 构建通过；样式类来自 vendor，无自造 `.t-scrollbar*` CSS |
| 单测 | 把尺寸/偏移计算、scrollTo 参数归一、scrollToEdge 目标、container 样式归一 等纯逻辑抽进 `scrollbar-utils.ts` 并写 spec（至少覆盖 thumb 最小尺寸、滚动比例、4 个方向） | `pnpm test` 通过（167 → 新增用例） |
| 文档站 | 新增 `/scrollbar` 页（`packages/docs/src/app/docs/scrollbar/`）：lead + 若干 demo（基础滚动容器、visibility always/hover/hide、autoExpand、step 滚轮 + tabindex 键盘、disabled、container 尺寸 / autoresize、实例方法 scrollTo/scrollToEdge/getValues）+ API 表 + PageNav；`nav.ts` 按官方分组位置插入 + `app.routes.ts` 懒加载 | 新路由 1440 / 1024 / 390 无横向溢出；`qa-a11y /scrollbar` 只允许 token 级 `color-contrast`；`build:docs` 通过（首屏仍 ~721 kB，scrollbar 页应进懒加载 chunk） |
| 实拍 | CDP：滚动时 bar/thumb 出现且按比例；拖 thumb 改 scrollTop；点轨道翻页；wheel/keydown 按 step；切换 visibility/autoExpand/disabled；`scrollToEdge('bottom')` 后 getValues 的 scrollTop 到 max；`(scroll)` 回调收到 `{scrollTop, scrollLeft}` | 记录截图 + 交互探针输出到 `.local-cache/`（不入库） |
| 收尾 | `CHANGELOG.md`（下一个 `[Unreleased]` 或 0.5.0 草稿添加 Scrollbar 条目）、README 数字（74、1641 等）、HANDOFF 顶部、`docs/progress` 重新生成、`docs/plans/scrollbar-baseline.md` 状态改「已实现」 | 提交 push dev，CI 绿 |

**不在本轮**：Split、Table `validateTrigger: 'blur'`、Table 阴影、Checkbox 图标改 SVG 的核对、Dropdown/Menu hover、1.21.x 其它 bugfix —— 等基线完成后按官方逐项补（见 §6）。

## 6. 按官方 1.21.1 的后续补齐 backlog（基线完成后）

1. **Split**（1.21.0 新增）：`TdSplitProps` 10 项（direction / draggerIcon / lazy / panelSize / splitClassName / splitSize / splitStyle /
   onResize / onResizeEnd / onResizeStart）+ `TdSplitPanelProps` 4 项（defaultSize / max / min / resizable）+ 实例方法 getSizes/reset/setSizes；
   需要 tdesign-common 的 split 样式（vendor 同步后应有）。组件数 74 → 75。
2. **Table `validateTrigger` 加 `'blur'`**（类型联合 + 行为：失焦触发校验），并核对可编辑表格相关 demo。
3. **Table 固定列阴影**（common#2804 样式变化，vendor 同步后确认）。
4. **Checkbox 图标改 SVG**（核对我们的内联 SVG 是否与 1.21 一致）。
5. **Dropdown / Menu 多级悬停斜向移动优化**（1.21.1，行为级）。
6. 其余 1.21.x changelog 小项（韩语翻译、Button 小圆样式等）逐条核对。
7. 再往后的候选（与 1.21 无关）：SSR/水合、组件级 TestBed、i18n 剩余语言、首屏预算、统一弹层栈 —— 见 AGENTS.md §9。

## 7. 风险 / 待确认

- **vendor 同步面**：当前快照是 2026-11-10；同步 develop 会带来 11 月 10 日之后所有 common 变更（不止 scrollbar）。实现时要先 `git diff` 看
  `packages/styles/vendor` 变化范围，并跑文档站 QA；如果改动太大，考虑只纳入 scrollbar 两个 less 文件或选更接近 2026-12-03 的 ref（记录 ref/sha）。
- **`(scroll)` 输出名**：若与宿主原生 `scroll` 冲突（scroll 不冒泡，理论上不会），按 TList/TTable 先例改 `(scrollChange)` 并在配置里写映射。
- **实例方法在 Angular 的暴露**：类 public 方法 + 模板引用（`#sb` → `sb.scrollToEdge('bottom')`）最直接；若要像 `viewChild` 信号式访问也可，但不要伪造 `ScrollbarInstanceFunctions` 类型。
- **`container` 的宽高语义**（autoresize 下 `height:auto` 等）与 wrap/view 两层 overflow 需要按源码逐条复制，不要凭直觉简化。
- `onScroll` 在 type 里是可选函数 prop（Vue 把它当事件）；Angular 按约定用 output，不提供同名输入（`ignoreUpstream.onScroll` 写映射理由）。
