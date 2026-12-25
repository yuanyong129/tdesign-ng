# 交接历史存档（2026-11 ～ 2026-12）

> **存档说明**：这是 `HANDOFF.md` 在 2026-12-25 文档整理前的全文，保留第 1～9 轮的工作记录以及早期（已过时）的环境、约定与缺口说明，仅供回溯。
> 其中很多数字与结论已经过时（例如 1001/1576、债务 298、docs/plans/... 的旧路径），**不要作为当前依据**；
> 当前状态与接手步骤请看仓库根的 [AGENTS.md](../../AGENTS.md) 与 [HANDOFF.md](../../HANDOFF.md)，计划原文见本目录的 plans/。

---

# 交接文档 · TDesign Angular（历史全文）

> 2026-12-25 0.4.0 发布准备：CHANGELOG 定稿为 `## [0.4.0] - 2026-12-25`（含概述、Upgrade notes、`[0.4.0]` 链接），三包 bump 到 **0.4.0**（components 的 styles peer `^0.4.0`，lockfile 同步），`release:preflight` 通过、`pnpm test` **167/167**、`verify` 通过、`release:check` 通过（components tarball 1.6 MB / 367 文件）、`build:docs` 首屏 721.43 kB（文档站显示 v0.4.0）、consumer-smoke 全矩阵（19 / 19+router / 20 / 21 / 21+router）通过。`docs/plans/release-plan-0.4.0.md` 已标记「待发布」。**npm 凭据仍是 401（`npm whoami` E401）**，所以尚未发布、未打 `v0.4.0` tag、未推 `main`；发布方式沿用 0.3.0：用户手动发布或更新 token 后 `pnpm run release`，发布成功后 `git tag -a v0.4.0 -m "0.4.0" && git push origin v0.4.0`，再用 `pnpm run verify:published` 核对。本轮只做了 release 准备（未派 docs 线）。

> 2026-12-24 第九轮（Table 拖拽排序 + 可编辑单元格收尾，**深度债清零**；Upload/Transfer a11y）。结果：已对齐 **1254/1631（76.9%）**，真实深度债 **0 项**（73/73 零债务），单测 **167**（13 文件），示例 420，首屏 721.43 kB，路由 80。**Table 拖拽排序（A10）**：`dragSort`（`row` / `row-handler` / `col` / `row-handler-col`，原生 HTML5 拖拽，不依赖 SortableJS）、`dragSortOptions`（`chosenClass` / `dragClass` / `ghostClass` / `animation` 子集）、`sortOnRowDraggable`、`beforeDragSort`（返回 false 取消）、`(dragSort)`（`{ data, currentIndex, current, targetIndex, target, newData, currentData, e, sort }`，只发 `newData` 不改 `data`）、`(abnormalDragSort)`（有生效排序时拒绝落位）。树形模式与多级表头叶子列不参与拖拽；`dragSort` 输入与 `(dragSort)` 输出同名，输出类成员 `dragSortOutput`。**Table 可编辑（A10）**：`editableCellState`、`editableRowKeys`（行编辑模式，工作副本，移除 key 丢弃）、`(rowEdit)` / `(rowValidate)` / `(validate)`；列 `edit` 配置 `component: 'input' | 'number' | 'select' | 'textarea' | TemplateRef`、`props`（对象/函数）、`rules`（复用 FormRule）、`defaultEditable` / `keepEditMode` / `showEditIcon` / `validateTrigger` / `onEdited`。未实现 `edit.on`、`abortEditOnEvent`、`validateTableData` 等实例方法（不在 props 口径）；`(validate)` 在每次单元格校验后发出。实拍：拖拽 1→3 顺序变 2,3,1,4 且 hint 同步；点姓名格出现输入框、改「李四改」后 `(rowEdit)` 1 次、数据摘要更新。**对齐口径**：本轮 11 项中 6 个输入计入已对齐、5 个事件进映射 → TTable **85/117**（85 已对齐 + 32 映射 = 117），`[D1]` **0**。**Upload/Transfer a11y（B10）**：Upload 触发区去掉覆盖可见文字的 aria-label、flow 模式外层不再 role=button/tabindex（交给内部真实按钮，只有自定义 trigger 才设外层 role）；Transfer 操作按钮用 `TButton.ariaLabel`、复选框补「全选源列表」/「选择 {label}」等名字、列表从 `listbox/option` 改为 `group` + 带名复选框（去掉项 tabindex，上下键在复选框间移动、Space/Enter 切换）；axe `/upload` `/transfer` 只剩 token 级 `color-contrast`。本轮 docs/release 两条线未派活。下一批：0.4.0 发布准备（CHANGELOG 定稿、版本、rehearsal），以及 SSR/组件级测试/i18n 剩余 6 语言等候选。

> 2026-12-24 第八轮（Table 列控制器 + i18n ARIA 收口 + 最佳实践页）。结果：已对齐 **1248/1631（76.5%）**，真实深度债 **11**（全部在 `TTable`），零债务组件 72/73，单测 **164**（12 文件），示例 418，首屏 721.39 kB，路由 80。**Table 列控制器（A9，17 → 11）**：`columnController`（`TableColumnController`：`placement` / `hideTriggerButton` / `displayType` / `fields` / `groupColumns` / `buttonProps` / `checkboxProps` / `dialogProps` / top-bottom 自定义内容）、`columnControllerVisible` / `defaultColumnControllerVisible`、`(columnControllerVisibleChange)`（`{visible, trigger:'open'|'confirm'|'cancel'}`）、`(columnChange)`（`{columns, currentColumn, type:'check'|'uncheck', e}`）、`(displayColumnsChange)`（确认时发出，受控写回由调用方负责）；弹层用 `t-dialog`（就地渲染、非 portal，可 `dialogProps.attach`），草稿与已确认显示列分离，确认才写 `innerDisplayColumns`，取消/关闭/遮罩/Esc 丢弃；`TTable` 79/117。触发器齿轮是描边内联 svg，被 vendor `.t-icon { fill: currentcolor }` 填实，已补 bridge `.t-table__column-controller-trigger .t-icon { fill: none }`（与树形方块同一坑）。剩余 11 项：拖拽排序 6（`dragSort` `dragSortOptions` `sortOnRowDraggable` `beforeDragSort` `onDragSort` `onAbnormalDragSort`）、可编辑 5（`editableCellState` `editableRowKeys` `onRowEdit` `onRowValidate` `onValidate`）。**i18n（B9）**：pagination / upload / transfer / cascader / treeSelect / rate / switch / loading / textarea 的 ARIA 与错误/状态文案接入 `TConfigService`，新增 zh_CN / en_US key（`packages/ng-components/src/locale/locale.spec.ts` 7 个用例），其余 6 个语言包缺省回退 zhCN。**文档站（C8）**：新增 `/best-practices` 最佳实践页（样式接入 / 图标 / 主题深色 / 语言包 / 表单 / SSR 边界），插在「开始」组快速开始之后。**发版（D8）**：新增 `scripts/verify-published.mjs`（`pnpm run verify:published`，只读核对 npm 三包 version / latest / peers / `gitHead` vs tag；exit 0/1/2），RELEASING 改为用它；根 package.json 已加 script。下一批：Table 拖拽排序 6 或可编辑 5（二选一或同批，注意同文件冲突需串行），然后 SSR/i18n 收尾 → 0.4.0。

> 2026-12-17 第七轮（0.3.0 已发布后的增强表与无障碍收口）。结果：已对齐 **1245/1631（76.3%）**，真实深度债 **17**（全部在 `TTable`），零债务组件 72/73，单测 157，示例 417，首屏约 721.18 kB。**Table（A8，24 → 17）**：`filterRow` 按上游做成「筛选结果状态行」（默认已选条件 + 清空，可替换/`null` 隐藏；不是每列内联控件）、`filterIcon`、`sortIcon`（升/降两方向渲染）、`hideSortTips`（tooltip 默认开）、`showSortColumnBgColor`（默认关闭，排序表头不再常显底色）、`asyncLoading`（`'loading' | 'load-more'` 表尾加载区）+ `(asyncLoadingClick)`；滚动容器在可滚动时加 `tabindex="0"`，行选择/全选复选框补 `ariaLabel`。剩余 17 项：列控制器 4 + `onColumnChange`/`onDisplayColumnsChange`（只来源于列控制器，需整块落地）、行拖拽 6、可编辑 5。**无障碍（B8）**：`TCheckbox`/`TCheckboxGroup`/`TRadioGroup` 新增 `ariaLabel`/`ariaLabelledby`（angularOnly）；`TPagination` 分页器 `ul role="none"`；`TList` 宿主 `role="listitem"`、内部 `li role="none"`、虚拟滚动容器 `tabindex="0"`；axe `/table` 只剩 token 级 `color-contrast`，`/list` 只剩 1 条 contrast，`/theme`、`/dark-mode`、`/pagination` serious 0。**文档站（C7）**：新增 `/theme` 自定义主题（样式入口差异、CSS 变量覆盖、less 变量构建期覆盖、边界说明）与 `/dark-mode` 深色模式（vendor 只认根节点 `theme-mode="dark"`，不支持任意容器局部；与文档站主题开关的区别），按官方顺序放进「全局配置」组（全局特性配置 / 自定义主题 / 深色模式）。**发版（D7）**：CHANGELOG 加 `[Unreleased]` 骨架、新增 `docs/plans/release-plan-0.4.0.md` 草稿、`release-plan-0.3.0.md` 顶部补 0.3.0 已发布记录、`RELEASING.md` 记 Angular 21 consumer-smoke 模板适配。0.3.0 已由用户手动发布（三包 0.3.0，npm `gitHead=834a97d`），tag `v0.3.0` 已推。下一批建议：列控制器（4+2）→ 行拖拽（6）→ 可编辑（5），或先做 SSR/i18n。

> 2026-12-10 第六轮（图标包完善）。结果：`@tdesign-ng/icons` 补完——主入口 curated **65 → 71**（`add-rectangle` / `minus-rectangle` / `caret-down` / `caret-right` / `city` / `text`），新增次级入口 **`@tdesign-ng/icons/full`**（上游 `tdesign-icons-svg@0.4.8` 全量 **2358** 个，FESM 1.42 MB，按需 import），新增运行时注册表 `registerTDesignIcons` / `resolveTDesignIcon` / `hasTDesignIcon` / `getRegisteredIconNames` / `registerAllTDesignIcons`；`packages/icons/src/icon-registry.spec.ts` 10 个单测（全库 **157**）。顺带修了 `TIcon` 强制 `fill=currentColor` 导致描边图标被填黑的真 bug（上游根节点是 `fill="none"`）；Table 树形展开图标改用上游 `minus-rectangle`/`add-rectangle` 图形并补 `aria-label`（展开/收起）。文档站新增 **`/icon` 图标页**：3 个 demo + 2358 个图标画廊（13 个分类、搜索、复制名称、默认渲染 200 + 加载更多、1440/1024/390 自适应），initial 仍 **720.76 kB**，`/icon` 懒加载 chunk 1.44 MB（gzip 271 kB）；77 路由桌面/390 巡检 **0 bad**。`pnpm build:lib` / `build:icons`（含次级入口）/ `build:docs` / `gen-icons --check` / `verify` 全绿。**注意**：Table 组件没有反向依赖图标包（树形图标按上游 path 内联），`@tdesign-ng/icons` 仍是独立可选包。**下一批 a11y 遗留**（axe 实测，均在 Table/Pagination/List 组件层）：`/table` 的复选框无可访问名（21）、分页 `ul` 直接子节点不是 `li`（3）、可滚动容器不可聚焦（6）；`/list` 的 `ul > t-list-item` 破坏了 list/listitem 语义（7/20）、虚拟滚动容器不可聚焦（1）。建议下一轮集中修这三个组件的语义与焦点。

> 2026-12-07 第五轮（Table 树形 + List 虚拟滚动）。结果：已对齐 **1239/1631（76.0%）**，真实深度债 **24**（全部是 `TTable` 的增强表能力，口径见下），单测 **147 用例全绿**，`verify` / `build:docs` 全绿，76 路由桌面 + 390 移动端巡检 **0 bad**，首屏仍 **720.58 kB**。**关键口径变化**：`align-check` 的 `upstreamInterface` 支持数组，`TTable` 从只比 `TdBaseTableProps` 改为比 `TdBaseTableProps + TdPrimaryTableProps + TdEnhancedTableProps`（上游 62 → 117 个属性）。树形已实现：`tree`（childrenKey/indent/checkStrictly/defaultExpandAll/expandTreeNodeOnClick/treeNodeColumnIndex）、`expandedTreeNodes` / `defaultExpandedTreeNodes`、`treeExpandAndFoldIcon`、`(expandedTreeNodesChange)` / `(treeExpandChange)`；扁平化后的可见行参与分页、虚拟滚动与行选择级联，`expandedRow` 详情互不干扰，`/table` 新增两个示例（展开/折叠、树形+行选择）。其余 24 项增强表能力（列控制器 4、行拖拽排序 6、可编辑单元格 5、异步加载 2、筛选行/排序图标 5、列宽与显示列事件 2）全部按 `[D1]` 登记，**债务 1 → 24 是把以前看不见的缺口显性化，不是功能倒退**。`TList.scroll` 用「数据 + 模板」模式落地：`items` + `[tListItem]` + `scroll: { type:'virtual', rowHeight, bufferSize }` + `height`/`maxHeight`，窗口化数学抽成 `list-virtual.ts` 并有 12 个单测；投影用法零变化，`/list` 新增 1000 条示例（实测初始 18 行、滚到底 983–1000）。`TTable` 的树形扁平化抽成 `table-tree.ts` + 4 个单测。另外：`consumer-smoke` 由 lead 在 full-access 会话实跑通过 **Angular 19 与 19+router**（tarball 343KB/21KB/1479KB，产物断言含 `t-button`、组件样式与 bridge 宿主规则；router peer 19.2.25 安装与主版本断言通过），并新增「打包前校验发布产物完整性」的守卫。下一批建议：Table 增强表 24 项（先列控制器或行拖拽），或直接进 0.3.0 发布（`docs/plans/release-plan-0.3.0.md` §10.1，只剩日期与 npm 凭据）。

> 2026-12-04 第四轮并行（同编制：日期 / 树与数据 / 文档站 / 发版 + lead 集成）。结果：已对齐 **1215/1576（77.1%）**、深度债仍 **1**（`TList.scroll`），单测 **131 用例全绿**，`verify` / `build:docs` 全绿，76 路由桌面 1400 / 移动端 390 巡检 **0 bad**，首屏 **771.64 → 720.58 kB**（gzip 约 132 kB）。本轮三条横切：**① 无障碍**——axe-core 接入（`scripts/qa-a11y.mjs`），Form/Textarea/TagInput/RangeInput/SelectInput 补可访问名与 `aria-describedby`、InputNumber 改 `role=spinbutton`、Switch/Slider/Rate 补名字与键盘、Dialog/Drawer 恒 `aria-modal`、Message/Notification 的 error 用 `role=alert`、Loading 兜底 `aria-label`、Menu 用 `aria-current` 替非法 `aria-selected`、Tabs 关闭图标移出嵌套交互、Button 新增 `ariaLabel`/`ariaLabelledby` 透传、Rate/Tabs 补焦点环；`label`/`aria-*`/`nested-interactive` 类违规全部归零，只剩上游设计 token 的 `color-contrast`（danger 4.32 / warning 3.11 / success 3.15 / ghost 2.37），已按「视觉 100% 来自 tdesign-common」原则接受并记录，不在 docs 静默改配色。**② i18n**——导出 8 种语言包（`locale/index.ts` + 包入口），DatePicker/DateRangePicker/Calendar/Table/Pagination/Upload/Transfer/Cascader/TreeSelect/TimePicker 接入 `TConfigService`，中文默认逐字不变，新增「英文语言包」demo；分页/上传/穿梭/级联/树选择的 aria 文案在上游 locale 里没有对应 key，已列清单待拍板是否扩展语言包。**③ 文档站**——73 个内容页全量启用「示例/API」分段 tab（外壳级、零页面改动），外壳对比度修到 AA，再拆 5 页独占 CSS 并把 `anyComponentStyle` 预算调到 warning 48k/error 64k（swiper vendor CSS 40.4k，已写注释）。下一批建议：`TList.scroll` 的数据驱动模式（唯一债）或直接进 0.3.0 发布（`docs/plans/release-plan-0.3.0.md` §10.1）。

> 2026-12-04 第三轮并行（同编制：日期 / 树与数据 / 文档站 / 发版 + lead 集成）。结果：已对齐 **1215/1576（77.1%）**，真实深度债 **4 → 1**，零债务组件 **70 → 72/73**，示例 **400 → 405**；`pnpm test` **126 用例全绿**（Vitest 已接入），`verify`、`build:docs` 全绿，文档站 76 路由桌面 1400 / 移动端 390 巡检 **0 bad**，首屏 806.57 → **771.64 kB**（gzip 约 135 kB）。本批：`TCheckbox.lazyLoad`（IntersectionObserver 揭示，空壳 `aria-hidden` 不可聚焦）与 `TCheckboxGroup.lazyLoad`（options 模式下发，投影模式按上游语义不支持）清零；`TAutoComplete.textareaProps` 核实上游未消费、按映射登记；`TList.scroll` 保留 `[D3]`（Angular 投影无法窗口化调用方 `<t-list-item>`，需新增数据+模板模式）；文档站配置面板铺到 Form/Cascader/Tree/Upload（共九页）、tab 推广到 Input、再拆 5 页独占 CSS；新增 CI 工作流（dev/main push + PR 跑 verify + test + build:lib）。**顺手修了一个真 bug**：`TreeIndex.nodes` 是后序，导致展开后子节点渲染在父节点上方、键盘/虚拟滚动顺序错位、过滤多级 `--locked` 只锁一级——改为先序，单测从 `it.fails` 翻正。剩余唯一债 `TList.scroll`，其余横切（SSR/水合、i18n 收口、统一弹层栈、组件级 TestBed）仍待做。发布：0.3.0 只差日期 + bump + 四道门禁，清单见 `docs/plans/release-plan-0.3.0.md` §10.1。

> 2026-12-03 第二轮并行（同一编制：日期 / 树与数据 / 文档站 / 发版 + lead 集成）。结果：已对齐 **1213/1576（77.0%）**，真实深度债 **29 → 4**，零债务组件 **62 → 70/73**，示例 **390 → 400**；`verify`（gen api/progress + check demos/align + build:lib）全绿，`build:docs` 通过（首屏 834.66 → **806.57 kB**，预算告警保留），文档站 76 路由桌面 1400 / 移动端 390 巡检 **0 bad**。本批清零：`TTransfer`（左右独立分页、`keys`、`checkboxProps`、`targetDraggable`、`tree` 树形穿梭，内部复用 `t-tree`/`t-pagination`，10 项）、`TDatePicker`（`disableTime`、`timePickerProps`、`(pick)`/`(confirm)`/`(clear)`/`(presetClick)`，6 项）、`TTable`（`attach` 筛选弹层挂载、`lazyLoad` 整表可视区渲染，2 项）；另把 RangeInput / Col / Row / CheckTag / TagInput / BreadcrumbItem 的 7 条「本来就是 Angular 形态」的登记按事实改成映射（`scripts/lib/debt.mjs` 只认「Angular 用…」前缀）。文档站：配置面板推广到 Input/Select/DatePicker/Table（共 5 页）、Button 页「示例/API」分段 tab 试点（`docs-page-tabs.ts`，深链与 TOC 已验证）、menu/color-picker/timeline 三页独占 CSS 拆出。发版：0.3.0 CHANGELOG 定稿（只等日期）、`consumer-smoke --router` 补 `@angular/router` 安装与主版本断言、plan §10 写了网络恢复后的执行顺序。**剩余 4 项**：`TCheckbox` / `TCheckboxGroup` 的 `lazyLoad`（Vue 端首帧节流，Angular 侧需 IntersectionObserver）、`TAutoComplete` 的 `textareaProps`（上游 1.20.11 声明但未消费）、`TList` 的 `scroll`（虚拟列表）。下一批建议：这 4 项收尾 → 横切（Vitest 单测、SSR/水合、i18n、统一弹层栈）→ 0.3.0 发布。分支：开发在 `dev`（推送不触发 Pages），`main` 推送才部署；注意本轮结束时 GitHub 网络不通，`dev` 最新提交尚未推送。

> 2026-12-02 四线并行（日期 / 树与数据 / 文档站 / 发版）+ lead 集成，分工与协议见 [`docs/plans/team-plan-2026-12.md`](./plans/team-plan-2026-12.md)。结果：已对齐 1204/1576（76.4%），真实深度债 128 → **29**，零债务组件 56 → **62/73**；`verify`（gen api/progress + check demos/align + build:lib）全绿，`build:docs` 通过（首包 834.66 kB 预算告警、qrcode CommonJS 告警保留），文档站 76 路由桌面 1400 与移动端 390 巡检 0 bad。本批新增：Menu/BreadcrumbItem 路由能力（`to`/`replace`/`routerLink`，新增 `@angular/router` peer，`router` 实例位用 DI 映射）、DatePicker A1/A2/A3（外观/透传/年月事件/prefixIcon）、DateRangePicker 18 项清零、TreeSelect 组合 SelectInput 后 16 项清零、Tree 过滤/拖拽/操作区/虚拟滚动 19 项清零、Upload 图片主题与批量取消 10 项清零、TimePicker 17 项清零；文档站按官方 `tdesign.tencent.com/vue-next` 对齐导航分组与顺序、中英外壳、移动端抽屉、搜索、组件概览页与示例「配置」面板（Button 试点）；发布链新增 `--preflight`、`scripts/bump-version.mjs`、`scripts/consumer-smoke.mjs`，修掉 styles peer 在 0.x 误判、dist 清单漂移、tag 已存在仍「成功」等 5 个会发错包的问题。剩余 29 项：`TTransfer` 10、`TDatePicker` 6（disableTime/timePickerProps/4 个事件映射）、`TTable` 2（lazyLoad/attach）、`TCheckbox` 2、`TGrid` 2、`TRangeInput` 2，其余 `TAutoComplete`/`TTagInput`/`TCheckTag`/`TList`/`TBreadcrumb` 各 1。下一批建议：Transfer 清零 → Table lazyLoad/attach → 横切（单测 / SSR / i18n / 统一弹层栈）→ `0.3.0` 发布（先 `bump-version --write` + CHANGELOG 定稿）。

> main合并验收：verify、完整build、最终verify:session、ConfigProvider服务契约/浏览器集成、新SelectInput/Select/Cascader专项和全量交互回归全部通过；ConfigProvider/Select/Cascader/SelectInput页面issues/badResources为空，progress与diff检查通过。集成回归发现main的Popup动画曾直接覆盖CDK pane的transform导致offset失效，改为只在展开时动画内容层，关闭/销毁取消自有动画，update/迁移不重播；保留全局expand开关。旧Dialog默认文案断言改为核对globalLocale，SelectInput定位检查等待自身动画完成。保留Browserslist、qrcode CommonJS和811.67kB首包预算告警。

> 2026-11-29 按用户要求将 codex/select-input-completion 的63475d3/4e30275/45f5525三项提交合入main。主工作区C:/Users/yuany/Documents/GitHub/tdesign-ng保留7bd7f74全局配置功能：Select/Cascader采用新选择实现，同时接回动态empty/loadingText/placeholder和Select.clearIcon，清空图标通过SelectInput内部模板投影消费，不增加公开输入。API/demo/progress由合并后的源码重新生成，全站示例372（包含main新增的10个ConfigProvider示例），1141/1576（72.4%）、债128、零债56/73。qa-config-provider.mjs新增选择器集成验证：继承英文文案、动态配置、局部占位覆盖、自定义清空图标与清空选择；配置服务契约测试通过。后续开发优先从main主工作区继续，旧独立分支保留历史，本批不推送远端。

> Cascader 最终验收：verify、完整build、最终verify:session、新Cascader专项、Select/SelectInput专项、既有全量交互与共享初始渲染路由往返全部通过；原生CDP键盘切层/选择、真实Checkbox点击/渲染、面板TInput Escape和焦点恢复通过。Cascader/Select/SelectInput/Form/TreeSelect页面issues/badResources为空，截图已检查，progress生成校验及diff检查通过，missing0/extra0。保留既有Browserslist、qrcode CommonJS和811.67kB首包预算告警。构建中途HMR导航打断的一次全量已在稳定后完整重跑通过；新懒加载交互epoch保证关闭重开不消费上一轮自动选择。

> 2026-11-29 Cascader 按用户要求整批完成：原25项登记债清零，47/53输入加6项Angular事件/双向绑定映射。编辑区/标签/Popup/焦点边界复用SelectInput，接入受控value/popupVisible、defaultValue一次初始化、CVA与Form readonly；新增valueType=full完整路径（单选路径、多选路径列表）、输入/标签/Checkbox/Popup白名单配置、状态/图标/标签/提示、折叠与富内容回显、面板上下/列头尾/选项模板、列内字符串或函数过滤、hover展开和完整键盘导航。过滤支持Promise并隔离旧结果；lazy按原始选项身份/数据版本去重和失效，失败可重试、分支不抢回、空叶子点击选择但hover/方向键不误选、父项勾选加载后遵守max和禁用，关闭/禁用/销毁不补选。修复默认值清空回填、禁用父子联动及单值0/空串/bigint，保留旧投影与回调选项字段，节点提供data/option/getPath/getChildren等本库子集。新增内部TButton/TInput/TCheckbox综合示例和 `PORT=4317 CDP_PORT=9487 node scripts/qa-cascader-completion.mjs`；SelectInput/Checkbox源码未改。生成统计1141/1576（72.4%）、登记债128、零债56/73、示例362。接续第5轮Tree基础过滤/勾选→TreeSelect；完整SSR/水合、国际化及全库弹层统一栈仍为横切任务。仍在独立codex/select-input-completion工作区，保留原工作区其它开发编辑。

> Select 整批验收：pnpm verify、完整 build、最终 verify:session、Select/SelectInput 专项、既有全量组件回归、输入路由样式与共享初始渲染往返检查全部通过，missing0/extra0。新增专项含原生 CDP 键盘选择/鼠标点击选项/焦点保留/面板内 TInput Escape；5000项窗口、实测高度、End/重开定位、懒追加及过滤恢复通过。Select/SelectInput/Calendar/Pagination/Form 页面 issues/badResources 为空；截图已检查，progress校验与diff检查通过。保留既有 Browserslist、qrcode CommonJS 和首包810.87kB预算告警。

> 2026-11-29 Select 余项按用户要求整批完成：复用 SelectInput 编辑区/Popup/焦点边界，新增 defaultValue 与受控 value/inputValue/popupVisible、默认输入/显隐、异步 filter、keys 字段/函数、valueType=object、reserveKeyword、autoWidth、折叠/回显/面板模板和类型化 input/selectInput/tag/popup 配置；同步原始 option/selectedOptions、remove/enter/input/显隐上下文。新增本地 lazy 与固定/实测行高 virtual，5000 项窗口、键盘 Home/End/方向键和已选项重开滚入视口；修复原受控选择内部抢写、分组后平铺项混组、复选框挤掉文字。checkAll/半选/max/禁用、多类型 key、创建选项自定义字段、IME 与异步竞争/销毁保护均纳入专项。SelectInput 仅新增内部 overlayElement 查询，Calendar 对扩大后的 SelectValue 收窄 string/number 解析。新增内部控件综合与滚动示例，专项 `PORT=4317 CDP_PORT=9487 node scripts/qa-select-completion.mjs`；既有 Form readonly 回归改查共享 Popup 实际显隐。Select 42/55 加 13 项 Angular 映射，22 项登记债归零；总计1116/1576（70.8%）、登记债153、零债55/73、示例361。progress 通过生成器同步。继续第5轮 Cascader → Tree → TreeSelect；Select 的 scroll 已提前完成，不再列为第8轮待办。实测行高未访问行仍用估值，lazy 只递增本地渲染；透传严格使用已实现白名单。SSR/水合、国际化与全库统一弹层栈仍为横切任务。

> SelectInput补充：面板内TInput的Escape因停止冒泡需共享捕获后任务监听，当前已覆盖原生CDP关闭并回编辑区，子输入preventDefault可保留面板，销毁取消待处理任务。SelectInput/Popup/Select/AutoComplete页面issues/badResources为空；完整全库弹层优先级仍为独立横切任务。

> SelectInput整批验收：独立工作区verify、最终verify:session、完整build、新综合专项、输入/数字输入路由样式及既有全量回归通过，missing0/extra0。原生CDP验证点击/编辑区重复点击/上下键/Escape/面板Tab/离开区域一次blur；专项覆盖popup配置与挂载/样式/定位/回调、受控/关键字/标签索引和模板、宽度/IME/销毁，既有CVA updateOn blur/reset/touched和Form readonly/Popup组合回归通过，截图已检查，progress生成/校验及diff检查通过。保留既有Browserslist、qrcode CommonJS及约810.17kB首包预算告警。开发服务使用4317 --prebundle=false，CDP9487；生成/构建稳定后再跑UI以免HMR导航中断。

> 2026-11-29 用户要求 SelectInput 余项合并完成：本批补 popupProps 已实现 Popup 的挂载/根与内容样式/定位白名单/延时/销毁/类名/zIndex/disabled/排除外部点击及显隐/点击/滚动回调；内容/显隐/触发节点仍归 SelectInput，不接收任意完整 InputProps/TagInputProps/Popper 配置。新增 popupVisibleChangeContext 保留原布尔双向绑定，update() 刷新同引用挂载/外部替换和样式；默认面板最小宽匹配外框，ResizeObserver 同步外框变化。修复无面板编辑、allowInput 重复点击关闭、Escape/方向键与 IME/重复/已处理保护、外部输入变化取消旧草稿；clear/默认标签支持键盘，空输入 Backspace 移除末标签，Enter不自动建选择。标签显示映射原数组索引，缺 label/重复/折叠删除不误删，非法下标/折叠数量安全处理，字符串 tag 实际回显，size 传标签，valueDisplay 空串覆盖/编辑隐藏且保留 label；autoWidth 离屏测文本/占位/字号。输入与自身面板共享焦点边界，面板内部切换不 touched，真正离开通知一次；destroyOnClose 销毁自有模板、默认保留草稿，销毁后方法/回调防护。Popup 共享小修：Escape 尊重默认阻止/IME/重复，attach resolver 异常及非法排除选择器安全回退。新增内部控件综合示例和 `PORT=4317 CDP_PORT=9487 node scripts/qa-select-input-completion.mjs`，总示例359，整体1094/1576（69.4%）、债175、零债54/73不变。原工作区有另一批全局配置/国际化修改，已把本次改动完整移到独立工作区 `C:/Users/yuany/.codex/worktrees/select-input-completion/tdesign-ng`、分支 `codex/select-input-completion`，原工作区其他编辑保留。使用独立端口4317、CDP9487，dev命令加 --prebundle=false（本机默认预打包缓存拒绝写入）。接续第5轮 Select；SSR/水合、国际化及统一全库弹层栈不在本批宣称完成。

> ImageViewer 余项验收：verify、最终 verify:session、完整 build、新completion/原生命周期/挂载专项、Dialog/Drawer 挂载及既有全量组件回归通过，missing0/extra0。新增真实HTTP慢主图+缩略图、切图加载竞争和解码失败重试；下载测试模拟sink/请求验证接管、blob/File资源释放、HTTP/CORS失败与关闭/换源/销毁取消，未尝试绕过浏览器下载许可。原生CDP鼠标/笔/单指/捏合取消通过，截图已检查，progress生成/校验与diff检查通过；保留既有Browserslist、qrcode CommonJS及约809.63kB首包预算告警。下一项按计划进入第5轮 SelectInput 回归→Select。

> 2026-11-29 用户要求 ImageViewer 余项一起完成：本批集中补 viewerScale / ImageViewerScale（modeless minWidth/minHeight，90vw/80vh 约束与面板最高90vh；上游1.20.11仅声明未消费，已在文档说明本库行为）、imageScale 非法/极端/反向范围归一、十进制累积、动态配置、两模式图片滚轮锚定/导航、镜像旋转后坐标与主指针鼠标/笔/单指拖动、取消/丢捕获/滚动/尺寸清理。加载按独立请求id隔离，缩略图不抢先标记主图成功，旧回调不能覆盖新源，失败 TButton 重试，空源不发请求；File 主图/缩略图/栏共用缓存 URL，移除销毁释放。isSvg 用浏览器 img 渲染，保留 SVG 缩放/拖动/referrerpolicy，不注入远端文本，不提供上游 shadow DOM 内联节点访问。下载 EventEmitter.observed 检测订阅：订阅只通知并接管默认动作，未订阅默认同源/data/blob/File/CORS 下载；内部 ImageViewerDownload 持有取消、30秒超时、临时 URL，换源/关闭/再次下载/销毁清理，HTTP/CORS/网络错误不跳转或未处理拒绝，文件名清理，临时 URL 1秒后释放。生成器补 EventEmitter 泛型载荷读取；工具示例换 TCheckbox，现有示例补配置控制，示例仍358。新增 `PORT=4307 CDP_PORT=9477 node scripts/qa-image-viewer-completion.mjs`，含真实网络延迟/加载竞争/重试、下载模拟及原生鼠标/笔/触摸。整体1094/1576（69.4%）、债175、零登记债54/73；ImageViewer19/23+4项映射、登记债清零，本轮计划余项已完成。接续第5轮 SelectInput 回归→Select；完整SSR/水合、国际化、服务API和Popup/原生弹层统一栈按全库横切任务继续，不计作本批已验收。

> ImageViewer attach 验收：verify、最终 verify:session、完整 build/最终文档构建、新挂载与原生命周期专项、Dialog/Drawer 挂载专项及既有全量回归通过。原生 CDP 验证迁移后两模式 Tab/Shift+Tab、方向键与 Escape 单次关闭；两模式的目标外部替换/update()、无效回退、节点/草稿/变换/焦点保留及容器/手势清理通过。截图已检查，progress 生成与校验通过；保留既有 Browserslist、qrcode CommonJS、首包预算告警。

> 2026-11-29 ImageViewer attach 批次：新增 ImageViewerAttachNode / attach / update()，全屏复用 OverlayAttachment（独立 data-t-image-viewer-attachment），modeless 转接内部 Dialog；Dialog 新增 @internal overlayElement getter，ImageViewer 的顶层/交互根不再依赖宿主后代查找，挂载后键盘/焦点/层级正常。节点/选择器/函数、无效目标回退和 html→body 与既有弹层一致，触发器始终在原位；同模式迁移保留根/图片/标题模板/输入草稿/变换/事件，不重放显隐通知。全屏重建 CDK 兄弟焦点锚点，modeless 沿用 Dialog 迁移规则；attach 变化和 update() 清理图片手势/过渡，外部目标替换/移除通过 update() 或重开恢复。退场保留自有容器至 200ms 动画结束，随后释放；销毁保留目标业务节点和原样式。两模式仍按视口布局，正向轴缩放/平移可补偿，不能突破 overflow/层叠上下文，整页建议 body；切换模式重建显示视图但保留预览状态，跨模式不承诺输入节点保留。现有内部控件示例增加双目标及迁移控制，新增 `PORT=4307 CDP_PORT=9477 node scripts/qa-image-viewer-attachment.mjs`。生成进度 1093/1576（69.4%）、登记债 176、零登记债目录 53/73、示例 358；ImageViewer 对齐 18/23 加 4 项映射、剩 viewerScale 一项债务。下一批图片变换/缩放配置、加载竞争与下载资源清理，核实 viewerScale；完整 SSR/水合、服务 API 和 Popup/原生弹层统一栈仍未完成。

> ImageViewer 首批验收：verify、最终 verify:session、完整 build、新专项、相关 Drawer/Dialog 专项与既有全量组件回归通过；原生 CDP 验证 Tab/Shift+Tab 环绕、图标 Enter、编辑区方向键、Escape 单层归属及焦点恢复。动态 modeless 开启遮罩时收拢外部焦点已补充并重新通过构建/会话/专项；截图已检查，ImageViewer/Dialog/Drawer 页面 issues / badResources 为空，progress 生成/校验通过。保留既有 Browserslist、qrcode CommonJS 和首包预算告警（约 809.08 kB）。

> 2026-11-29 ImageViewer 状态与交互生命周期首批：visible/index 复用共享受控状态，显式绑定的用户操作与 open(index)/hide() 只发提案，拒绝不改实际显示/图片/变换；默认值只初始化一次，程序同步和相同序号/首尾边界不重复通知。序号按有限整数和图片列表范围归一化，源/实际序号变化复位加载与变换。全屏 ImageViewer 接入 Dialog/Drawer 共享栈及显示遮罩时的共享锁，默认聚焦、Tab 环绕、关闭恢复焦点且后台不抢焦点；modeless 复用内部 Dialog 单条栈记录，转接 zIndex=3000、标题模板、关闭/遮罩/Escape 配置，默认无锁/陷阱，显式遮罩由内部模态 Dialog 管理。关闭只输出一次提案，拒绝后可继续请求。共享 Escape 尊重子控件阻止默认动作；工具/触发器/缩略图补键盘与语义，编辑区/IME/重复/组合键和 modeless 区域外方向键不接管。捏合只响应当前区域；关闭/换图/模式/层级/失焦/销毁清理拖动、捏合、过渡及计时器，退出保留 200ms 显示但根立即 inert/aria-hidden 并释放交互/陷阱/自有锁。新增内部控件示例与 `PORT=4307 CDP_PORT=9477 node scripts/qa-image-viewer-lifecycle.mjs`。进度仍 1092/1576（69.3%）、登记债 177、零登记债目录 53/73，示例 358。ImageViewer 登记债仍为 attach/viewerScale 两项；attach 原因已纠正为挂载迁移待实现。下一批 attach → 图片变换/缩放配置、加载竞争与下载资源清理，核实 viewerScale 实际消费；本批未宣称这些能力、完整 SSR/水合、服务 API 或 Popup/原生弹层统一栈已完成。

> push 批次验收：verify、最终 verify:session、完整 build、新增 push 与既有 Drawer/相关 Dialog 专项、全量组件交互回归通过。外部改写保护增强后再次通过 push 及全部 Drawer 专项，100% 尺寸不会反馈膨胀且其他轴贡献保留；原生 CDP 验证响应式百分比与鼠标拖动推移。截图已检查，Drawer/Dialog 页面 issues / badResources 为空，progress 生成/校验与 diff 检查通过。保留既有 Browserslist、qrcode CommonJS 和首包预算告警。

> 2026-11-29 Drawer push 批次：mode=push 已实际推移有效 attach 业务节点，原位/无效目标使用宿主父节点，不推库内私有挂载容器。内部 DrawerPush 按目标共享贡献，四方向按实际面板矩形/目标父级正向轴缩放换算像素；支持百分比、命名尺寸、size 动态更新和尺寸拖动，面板/父级尺寸变化由 ResizeObserver 同步。margin-left/top 加偏移、right/bottom 反向补偿以保留流式宽度并避免局部百分比反馈收缩；保留原值/important/其他样式/业务节点，多个实例相加/抵消，关闭/迁移/overlay/替换后 update()/销毁仅释放自身份额。外部改写 margin 后释放该轴并恢复仍自有的对边 margin，防止百分比反馈；其他轴继续维护，最后释放后新开可重新获取。局部挂载时整个区域随目标移动，页面级面板仍按视口定位；目标应为希望整体移动的业务容器。推移立即更新，不主动改 transition；退出动画、服务 API、完整 SSR/水合及 Popup/原生弹层统一栈仍未完成。新增内部控件双目标示例与 `PORT=4307 CDP_PORT=9477 node scripts/qa-drawer-push.mjs`。进度仍 1092/1576（69.3%）、登记债 177、零登记债目录 53/73，示例 357；本批只补 mode 行为，不虚增对齐数。下一批 ImageViewer，先审查显隐、图片变换、挂载和键盘/焦点契约。

> 2026-11-29 Drawer 尺寸拖拽批次：新增 sizeDraggable（布尔或 DrawerSizeDragLimit）、sizeDragEnd / DrawerSizeDragContext。按锁定上游在移动中持续通知，不在释放时重复输出；可聚焦 separator 另支持方向键、Shift、Home/End，键盘通知携带 KeyboardEvent。默认 8px 至实际显示区域，对象 min/max 按 CSS 像素并限制到区域，非法/反向范围安全收敛。四方向、百分比初始尺寸转像素、页面/局部及正向轴缩放坐标已实现；关闭重开保留，size/placement 变化复位，补命名尺寸及数值字符串。独立内侧边缘支持鼠标/笔/单指，正文输入与按钮不误触；指针捕获配合 document 回退，关闭/禁用/层级/配置/挂载变化、update()、失焦、取消/丢捕获、滚动/尺寸变化与销毁清理。新增内部控件示例及 `PORT=4307 CDP_PORT=9477 node scripts/qa-drawer-resize.mjs`。生成进度 1092/1576（69.3%）、登记债 177、零登记债目录 53/73、示例 356；Drawer 对齐 21/31 加 10 项 Angular 映射，登记债清零。push 复核确认仍只有样式类，实际业务目标推移为下一批，随后 ImageViewer；零登记债不代表此行为、服务 API、退出动画、完整 SSR/水合或 Popup/原生弹层统一栈完成。progress 仍只通过生成命令维护。

> 尺寸批次验收：verify、verify:session、完整 build、尺寸专项及既有 Drawer/相关 Dialog/全量组件交互回归通过；鼠标、笔、单指、触摸取消、键盘及 aria 尺寸使用原生 CDP 验证。截图已检查，Drawer/Dialog 页面正常渲染且 issues / badResources 为空，progress 生成与校验通过；保留既有 Browserslist、qrcode CommonJS、首包预算告警。页面探针本机使用 PAGE_BASE=http://localhost:4307（127.0.0.1 本次探针未渲染页面）。

> 2026-11-29 Drawer 挂载/局部显示批次：新增 DrawerAttachNode / attach / showInAttachedElement / update()，同文档节点/选择器/函数及无效目标回退规则与 Dialog 一致。抽出 `_utils/overlay-attachment.ts` 共享迁移、定位租约、滚动/尺寸监听与坐标补偿，原 DialogAttachment 保留兼容导出；两类局部实例共用目标时直到最后一个关闭/迁移/销毁才恢复 position。迁移保留正文/投影节点、草稿、绑定及焦点；CDK 兄弟焦点锚点在重设父级后重建。局部 Drawer 使用 vendor --attach，四方向百分比尺寸以目标可视内区计算，随滚动/尺寸/正向轴缩放对齐，不锁整页、不声明整页 aria-modal。按区域共享 Dialog/Drawer 层级，局部 Escape 仅响应最近的 Drawer/Dialog 上下文，含 Dialog 内嵌局部 Drawer；页面级层优先键盘与焦点。Escape 捕获后延迟一个任务，覆盖 Input 停止冒泡同时尊重子控件 preventDefault，其他键仍按原冒泡规则，清理会取消待处理任务。就绪门控避免局部打开短暂误加全局锁，update() 可恢复外部替换/移除的目标；容器仅清理自有节点，保留目标内容及外部样式。视口补偿不能突破 overflow 裁剪，旋转/倾斜/透视不支持。新增内部控件示例及 `PORT=4307 CDP_PORT=9477 node scripts/qa-drawer-attachment.mjs`。进度 1091/1576（69.2%）、登记债 179、零登记债目录 52/73、示例 355；Drawer 对齐 20/31，剩两项登记债 sizeDraggable/onSizeDragEnd。接续尺寸拖拽与 push 实际推移复核 → ImageViewer；push 本批仍只有已有样式类，服务 API、退出动画、完整 SSR/水合及 Popup/原生弹层统一栈未宣称完成。

> 2026-11-29 Drawer 富内容/按钮配置批次：header / closeBtn / footer 现支持文本与 TemplateRef，header=false 独立保留关闭入口；footer=true 用投影/默认按钮，显式内容覆盖并隐藏保留投影，false/空串隐藏。关闭模板不套重复 role/button，内部 TButton 原生 Enter 只激活一次；正文及其余模板提供 confirm/cancel/close 上下文，正文仍保留 lazy/destroyOnClose 所有权。新增 DrawerContent / DrawerActionButton / DrawerButtonOptions，确认/取消支持文本、TButton 白名单和整按钮替换模板；白名单 content/theme/variant/shape/size/block/ghost/disabled/loading/loadingProps/onClick，不宣称完整上游 ButtonProps。onClick 接管默认动作，禁用/加载/null 同时保护点击与模板上下文，调用方对象不被改写；替换模板自行绑定视觉状态。bridge 修复 vendor first-child 被 Angular 宿主隔开导致的 Drawer 底部间距，未改 vendor。新增 TButton/TInput 富内容示例与 `PORT=4307 CDP_PORT=9477 node scripts/qa-drawer-content.mjs`；原生命周期专项同步使用语义类选择按钮。进度仍 1089/1576（69.1%）、登记债 181、零登记债目录 52/73，示例 353 → 354。本批扩已有输入类型/行为，未新增对齐属性；接续 Drawer 挂载/局部显示 → 尺寸拖拽与 push 复核 → ImageViewer，服务 API/退出动画/完整 SSR 水合仍待后续。

> 2026-11-29 第 4 轮 Drawer 显隐/生命周期首批：visible 未设时由实例管理，显式绑定只发提案，程序同步不输出 visibleChange，重复同值不通知；修正受控拒绝关闭仍在内部隐藏的问题。新增 beforeOpen / beforeClose 通知、独立 closeBtnClick / escKeydown（按锁定上游仅启用 Esc 关闭时通知）。body 支持文本/模板，显式空串覆盖投影；lazy 管首次创建、destroyOnClose 实际销毁自有视图，外部投影仍属于调用方。关闭隐藏根避免留下可聚焦区域，标题隐藏独立保留关闭入口，补 dialog 语义/标题关联、Enter/空格关闭和动态焦点陷阱。Drawer 与 Dialog 复用现有栈和 CDK 滚动锁，按 zIndex/同层打开顺序分配键盘/焦点，动态锁配置/关闭/销毁仅释放自身租约；已验证跨两者的 Esc 单层归属、Tab 环绕、焦点恢复和外部锁保留。移除 Drawer unused footer slot 告警。新增库内 TInput/TTextarea/TButton 示例和 `PORT=4307 CDP_PORT=9477 node scripts/qa-drawer-lifecycle.mjs`。生成进度仍 1089/1576（69.1%），登记债 185 → 181、零登记债目录 52/73、示例 352 → 353；Drawer 登记债 8 → 4（attach / showInAttachedElement / sizeDraggable / onSizeDragEnd）。本批未补完整标题/关闭/底部/按钮联合类型、push 实际推移、服务 API、退出动画或完整 SSR/水合；Popup/原生弹层仍未接入统一栈。接续 Drawer 富内容/按钮配置 → 挂载/局部显示 → 尺寸与 push 复核 → ImageViewer，继续分批验收。

> 2026-11-29 第 4 轮 Dialog 拖动批次：新增 draggable，仅 modal / modeless 生效，从非交互标题与外边留白启动；正文/底部、整个输入外壳、按钮/关闭/链接/可编辑与键盘控件均保护。主指针捕获配合文档监听，按视口或局部可视区交集约束位移，正向轴缩放下换算指针坐标，实际面板大于区域时不启动。独立 translate 与既有 transform 组合，复位仅恢复仍由实例拥有的样式与优先级，直接外部改写取消当前手势。关闭/布局与配置变化/update()/坐标区域滚动或尺寸变化复位；正文自身滚动保留偏移，受控拒绝关闭保持位置。较高层、丢失捕获、取消与失焦停止当前手势；销毁清理捕获、选择/指针监听、尺寸观察及释放点击保护。支持鼠标、笔与标题单指，normal / full-screen 不拖；开始拖动结束自身尚未完成的入场缩放，避免尺寸变化影响边界。新增库内控件示例与 `PORT=4307 CDP_PORT=9477 node scripts/qa-dialog-draggable.mjs`。进度 1089/1576（69.1%），深度债 185，零登记债目录 52/73，示例 352；Dialog 对齐 26/37，加 11 项 Angular 映射，登记债为 0，不代表服务 API、跨组件统一栈、退出动画及完整 SSR/水合已完成。下一批 Drawer → ImageViewer。

> 2026-11-29 第 4 轮 Dialog 挂载/局部显示批次：新增 attach（同文档节点/选择器/函数）与 showInAttachedElement。缺省/无效目标保留原位，显式目标使用实例自己的容器，迁移保留正文/投影节点、草稿与绑定；update() 可重新解析未变引用的目标。modal 局部显示覆盖目标可视内区，跟随滚动/尺寸，静态定位按目标共享租约，仅恢复自有 position；局部不锁整页、不声明整页 aria-modal。不同局部区域独立，同区域按 zIndex，页面级 Dialog 优先键盘/焦点，局部 Esc 只响应自身上下文。full-screen / modeless 仍按视口，normal 修正为普通文档流；祖先平移/正向轴缩放可补偿坐标，但不能突破 overflow 裁剪，整页遮罩应挂 body；旋转/倾斜/透视不支持。CDK 焦点锚点随挂载迁移重新建立，opened 在挂载/作用域及最终布局类就绪后发出，局部打开不会先误锁页面；真实遮罩点击与从面板拖到遮罩的保护已回归。目标外部移除/替换后调用 update() 或重开恢复，不自动销毁业务实例。新增库内 TButton/TInput 示例和 `PORT=4307 CDP_PORT=9477 node scripts/qa-dialog-attachment.mjs`。生成进度 1088/1576（69.0%）、深度债 186、零登记债目录 51/73、示例 351；Dialog 对齐 25/37、剩余登记债仅 draggable。下一批 Dialog 拖动 → Drawer → ImageViewer；跨组件统一弹层栈、退出动画、服务 API、完整 SSR/水合仍不在本批完成范围。

> 2026-11-28 统一样式时序修复：上一批静态 `.t-input` 只覆盖默认输入外观，首次绑定禁用/校验/选中/尺寸仍可能从中间样式触发过渡。现新增共享 `InitialRender` host directive，27 个组件类接入（输入/选择/日期时间、Radio/Checkbox/Switch，以及巡检发现同类现象的 Link、Tag/CheckTag、Menu、Layout/Aside、BreadcrumbItem、Slider、BackTop）。创建阶段附加 `data-t-initial-render`，bridge 只在该标记作用域内暂缓 transition（含伪元素），Angular 首次渲染后 earlyRead 确认布局、write 同步移除标记，后续交互正常过渡，关键帧动画不受影响；不修改 vendor。Radio 填充背景首次测量直接定位，后续选择继续滑动。指令通过内部别名 `ɵInitialRender` 导出以满足 ng-packagr 的 host directive 可达性要求，不新增组件输入 API。专项 `PORT=4307 CDP_PORT=9477 node scripts/qa-initial-render.mjs` 覆盖 26 路由的两轮 SPA 切换、全部示例/状态、标记释放及真实交互动画；原 Input 专项仍保留。完整构建、会话契约校验与全量交互回归通过，progress 已重新生成并校验，统计不变。后续新增带 transition 的录入/展示组件时复用此指令，异步布局指示器需单独确认首次定位；不要以禁用全局动画处理。

> 2026-11-28 Bug 优先修复：Input / InputNumber 文档站第二次进入的样式延迟已修复。编辑容器原先仅通过动态 class 绑定添加 `.t-input`，路由重建的创建阶段缺少基础类，随后触发约 200ms 的背景/边框过渡（边框从默认 3px 到 1px）。现静态声明基础类，保留动态尺寸/状态/inputClass 与正常聚焦动画。新增 `PORT=4307 CDP_PORT=9477 node scripts/qa-input-route-styles.mjs`，真实点击 RouterLink，覆盖首次进入、直接往返和经 Button 返回，采样插入后与逐帧样式；修复前可复现失败。此批不增加 API、示例或债务，原 Dialog 挂载任务仍为下一项。

> 2026-11-28 执行补充：按 [由易到难完善计划](plans/component-completion-plan.md) 推进，第 1～2 轮达到 M1，第 3 轮顺序任务已走完，第 4 轮 Popup / Loading、反馈服务、Card 复核及 Dialog 生命周期、富内容/按钮配置与全屏布局批次已完成。当前生成进度：已对齐 1086/1576（68.9%），真实深度债 188，零债务目录 51/73，示例 350 个；下文旧统计保留为历史记录，现状以 `docs/progress/README.md` 和计划第 7 节为准。接续 Dialog 挂载/局部显示 → 拖动 → Drawer → ImageViewer。Dialog 头部/正文/关闭/底部支持模板；confirmBtn / cancelBtn 支持文本、DialogButtonOptions 白名单及完整替换模板，onClick 接管默认动作，模板提供 confirm/cancel/close 上下文，默认禁用/加载保护不替调用方模板改视觉。full-screen 使用 vendor 区块类和局部弹性布局，主体滚动，忽略普通 width，dialogStyle 可显式覆盖；返回普通模式清理布局默认值。Dialog 受控只发显隐提案，beforeOpen / beforeClose 为通知，opened / closed 表示渲染完成；lazy / destroyOnClose 管理自有视图，投影子组件归调用方。Dialog 按层级管理键盘/模态陷阱并共享滚动锁；跨 Drawer / Popup / 原生弹层统一栈、动画和服务 API 尚未验收。Dialog 登记债务仍为 attach / showInAttachedElement / draggable 三项，按钮配置不代表完整 Vue ButtonProps，未接入导航/表单提交/图标等字段。CardLoadingOptions 的 indicator 和显式 loading 规则不变，Button 保持原白名单。反馈服务容器独立释放，Notification.offset 为距对应边缘的距离，目标移除不自动销毁实例；运行时 config()、Promise 返回值和退出动画仍未实现。Popup.popperOptions 仅有 placement / offset / flip / preventOverflow 子集，不提供 getPopper()，旋转/倾斜/透视挂载不支持，未扩散到复合组件 PopupOptions。Breadcrumb 路由、AutoComplete.textareaProps、Checkbox.lazyLoad、SSR / 水合等跨轮任务保留，M2 尚未达成。交互回归：`PORT=4307 CDP_PORT=9477 node scripts/qa-component-completion.mjs`（先启动独立开发服务与 Edge）；生成文件和 HMR 稳定后运行，页面探针会复用已有 CDP 页面，必须在回归后串行运行。
>
> 用户明确要求（2026-11-27）：后续每批验证完成后可自动 commit，不必询问；及时同步计划与交接文档，尤其 `docs/progress/`。progress 必须通过 `pnpm gen:progress` 生成，并用 `pnpm check:progress` 校验，不手改生成物。

> 用户明确要求（2026-11-28）：文档演示和交互测试优先使用库内组件，尤其按钮使用 TButton，输入使用 TInput；不要为便于回归写成浏览器默认按钮。当前 demos 下原生 button 已统一替换，焦点/坐标测试操作 TButton 内部的真实按钮。文档站搜索和示例框自身已有专门样式的原生控制不属于组件示例。

> 面向「下一个接手这个仓库的会话」。读完这份文档，应该能直接继续开发，而不需要重新调研环境。
> 更新日期：2026-11-23，对应路线：**广度已完成（B0~B4 100%）→ 深度阶段 D0 横切工程**（见 §7）。

## 1. 这个项目是什么

把 `yuanyong129/tdesign-ng`（原 Arco Design Angular 移植）改造成 **TDesign 的 Angular 版本**。

- **API 唯一真源**：`tdesign-vue-next@1.20.11`（`https://unpkg.com/tdesign-vue-next@1.20.11/es/<component>/type.d.ts`）。
- **视觉唯一真源**：仓库内 `packages/styles/vendor/tdesign-common/style/web`（上游 less 快照，`pnpm vendor:styles` 更新）。
- 不兼容原 Arco 的任何属性，不做兼容层；TDesign 没有的组件（ButtonGroup / Scrollbar）已删除。
- 用户已经明确：**组件功能/API/演示文档优先**（文档站的样式与布局已按官网对齐，见 §8）；**提交不需要问，直接 commit**。

## 2. 当前进度

| 阶段 | 状态 | 说明 |
| --- | --- | --- |
| P0 工程基建 | ✅ | pnpm workspace、`@tdesign-ng/{components,icons,styles,docs}`、GitHub Pages 部署 |
| P1 打样 | ✅ | Button / Link / Divider / Space / Icon |
| P2 基础表单 | ✅ | Input / Textarea / Switch / Checkbox / Radio / Select / Form（含 TDesign rules 校验引擎） |
| P3 弹层与反馈 | ✅ | Popup / Tooltip / Dialog / Drawer / Message / Notification / Loading |
| P4 数据展示 | ✅ | Tag / Badge / Avatar(+Group) / Pagination / Table / Tabs / Collapse / Empty / Progress / List 全部落地，余项见 §8 |
| P5 复杂录入 | ✅ | Slider、Rate、Cascader（两层）、TreeSelect（两层）、DatePicker（八层）、DateRangePicker（四层）、TimePicker（两层）已完成；Upload / Transfer / ColorPicker 转入广度路线 |
| **广度阶段** | ✅ | 2026-11-23 完成：上游 71 个组件目录 100% 覆盖（B1 15 + B2 8 + B3 12 + B4 4），当前 73 个组件目录；进入深度阶段。计划见 `docs/plans/breadth-first-roadmap.md` |

**两个数字要分清**：

- `pnpm gen:api` 统计的是**本仓库现有 API**：99 个组件、1052 个输入属性、301 个示例。
- `node scripts/align-check.mjs` 统计的是**对齐契约**：94 个组件、上游 1576 个属性、已对齐 1001（63.5%），合计 `missing 0 / extra 0`（未实现项都登记在 `ignoreUpstream`）。

组件清单（`packages/ng-components/src/index.ts`，73 条导出）：affix、alert、anchor、auto-complete、avatar、back-top、badge、breadcrumb、button、calendar、card、cascader、checkbox、check-tag、collapse、color-picker、comment、config-provider、date-picker、date-range-picker、descriptions、dialog、divider、drawer、dropdown、empty、form、grid、guide、image、image-viewer、input、input-adornment、input-number、layout、link、list、loading、menu、message、notification、pagination、popconfirm、popup、progress、qrcode、radio、range-input、rate、select、select-input、skeleton、slider、space、statistic、steps、sticky-tool、switch、swiper、table、tabs、tag、tag-input、textarea、time-picker、timeline、tooltip、transfer、tree、tree-select、typography、upload、watermark（含 DateRangePicker 独立实现）。

## 3. 目录与环境

```
packages/ng-components   # 组件库（standalone + module 双出口）
packages/styles          # 上游 less 的单组件入口（脚本生成）+ vendor 快照，随包发布
packages/icons           # TIcon + 内置图标表（脚本生成）
packages/docs            # 文档站（端口 4280）
scripts/                 # gen-api-docs / gen-demo-sources / align-check / gen-icons
packages/styles/vendor/tdesign-common  # 上游样式快照（打进 styles 包，不在仓库根）
docs/plans/breadth-first-roadmap.md  # 当前执行计划：广度优先波次、L1/L2 定义  ← 先读这个
docs/plans/milestones.md             # 里程碑记录（里程碑不打 tag，发布 tag 只对应 npm 版本）
docs/plans/tdesign-angular-plan.md   # 历史分期与实现记录（§14~§22）
docs/progress/README.md              # 组件进度总表（生成物，`pnpm gen:progress`）
docs/progress/<dir>.md               # 每个组件的进度明细（已实现输入/事件、深度债、示例）
```

- Node 22 / pnpm 12 / Angular 19.2 / ng-packagr 19.2，zone CD + `provideZoneChangeDetection({ eventCoalescing: true })`。
- 线上：`https://yuanyong129.github.io/tdesign-ng/`（`base-href=/tdesign-ng/`），push 到 `main` 自动部署；深链接返回 404 状态但能渲染（靠 `404.html`）。

## 4. 常用命令

```bash
pnpm build            # icons → components → docs（改完必跑）
pnpm build:lib        # 只构建组件库（含 ng-packagr 严格检查）
pnpm start            # 文档站 dev server :4280（`pnpm start --port 4301` 可换端口）
pnpm gen:api          # 由 TSDoc 生成 packages/docs/.../api.generated.json
pnpm gen:demos        # 由 demo 源码生成 demo-sources.generated.json
node scripts/align-check.mjs            # 全部组件对齐检查
node scripts/align-check.mjs --component TTable
node scripts/align-check.mjs --json     # 结构化报告（depth-report 的数据源）
node scripts/depth-report.mjs           # D 阶段工作单（按 D1/D2/D3 统计债务）
pnpm gen:progress                       # 生成 docs/progress/（总表 + 每组件进度文档）
pnpm check:progress                     # 校验 docs/progress/ 是否最新（verify 会跑）

# 并行开发（多会话）专用
pnpm verify:session                     # gen → .local-cache/api.session.json + tsc + ngc + align-check
pnpm verify:session -- TTable           # 只校验一个组件
pnpm verify                             # integrator 专用：重新 gen 入库生成物 + demos + align + build:lib
node scripts/headless-edge.mjs start    # 起专用 headless Edge（CDP_PORT=9411 换端口）
node scripts/cdp-page.mjs /table        # 页面探针（PORT / CDP_PORT / PROBES / SHOT 环境变量）
node scripts/wire-component.mjs <dir> <ClassStem> "<label>" <group> <afterPath>
pnpm clean:cache                        # 收工清理：陈旧 Edge profile + 一次性测试工程 + 构建缓存
node scripts/clean-cache.mjs --dry-run  # 先看会删什么（--hours / --all / --logs 调阈值）
```

## 5. 必须遵守的约定

1. **输入属性必须有 `@zh` / `@en` 注释**，否则 `gen-api-docs --check` 会挂；枚举值写 `@values`，默认值写 `@defaultValue`。
2. **不要给组件加 `click` 输出**：`(click)` 会与原生事件重复触发两次（已踩过）。禁用态在内部 `preventDefault + stopPropagation` 拦掉即可。
3. **样式 100% 来自 `vendor/tdesign-common`**，`packages/ng-components/src/bridge.less` 只放两类东西：宿主元素桥接（如 `t-button { display: contents; }`、`t-table { display: block; }`）和上游选择器在 Angular 下失效时的等价规则（每条都要写清原因）。
4. **`align-check` 的哲学**：上游每个未实现的属性都必须在 `ignoreUpstream` 里写一句原因；总量必须保持 `missing 0 / extra 0`。上游没有、我们新增的属性放进 `angularOnly` 并注明理由。
5. **demo 约定**：`packages/docs/src/app/docs/<name>/demos/<name>-xxx.ts`，selector 为 `demo-<name>-<id>`，每个 demo 包在 `<docs-demo id="..." title description>` 里；页面末尾是 `<api-table component="TXxx" />` + `<docs-page-nav current="/xxx" />`。
6. **新增组件要同步**：`index.ts` 导出、`nav.ts` 导航、`app.routes.ts` 懒加载路由、`packages/docs/src/styles.less` 引入组件 less、`scripts/align-check.config/<TXxx>.mjs` 配置、README 组件表（新增组件用 `node scripts/wire-component.mjs` 一次接好前四项）。
7. **未实现的上游属性必须标深度债**：`ignoreUpstream` 的 reason 以 `[D1]`（表格与选择线）/ `[D2]`（录入与反馈线）/ `[D3]`（其余）开头，后接一句"缺什么、为什么"。这既是文档，也是 `scripts/depth-report.mjs` 的输入。
8. **广度期每个组件按 L1 六条交付**（roadmap §2.1）：主干可交互、通用维度齐全、契约完整、文档闭环、`build:lib` + CDP 通过、明确写清允许的欠账。不要用"先占位、以后再补"跳过 demo 与 align-check。
9. **内容入参统一用 `Content`**（`packages/ng-components/src/_utils/content.ts`）：`export type Content = string | TemplateRef<unknown> | undefined;`。组件可以保留自己的别名（`export type CardContent = Content;`）以便 API 文档显示专有名，但**不要**再各写一份 `string | TemplateRef<unknown> | undefined`。判空用 `isContentEmpty()`，判模板用 `isTemplateContent()`（鸭子类型，避免多份 Angular 运行时 `instanceof` 误判），降级文案用 `contentText()`。
10. **弹层组件的 `popupProps` 统一走 `PopupOptions`**（`packages/ng-components/src/components/popup/popup.types.ts`）：组件内用 `mergePopupOptions(passthrough)` 展开，**自己暴露的显式属性（`placement`/`showArrow`/`destroyOnClose` 等）优先级最高**，其次才是 `popupProps` 里的同名键；合并类名用 `mergePopupClassNames('t-xxx', passthrough.overlayClassName)`，绑定到 `TPopup` 时记得 `?? null`（`overlayClassName` 的输入类型不含 `undefined`，strictTemplates 会报 TS2322）。`PopupOptions` 刻意不含 `attach`/`overlayStyle`/`popperOptions`/`triggerElement`，不要偷偷收下无法生效的键。

## 6. 环境坑（都踩过）

- `pnpm` / `ng` 需要完整权限；本会话审批被禁用，不要传 `sandbox_permissions`。
- **不要用 PowerShell 的 `Get-Content | Out-File` 改源码**：会按 ANSI 解码导致中文变乱码。用编辑工具，或 Python `io.open(..., encoding='utf-8', newline='\n')`。
- **编辑 `bridge.less` 后 dev server 热更新会报** `absoluteFrom(../ng-components/src/bridge.less): path is not absolute`，重启 dev server 即恢复（Angular 19 dev-server 对全局样式依赖的已知问题）。改 less 后优先重启。
- 新增懒加载路由后 dev server 不认，必须重启 `pnpm --filter @tdesign-ng/docs run start`。
- push 到 GitHub 经常失败：用 15 次重试、每次 sleep 12~20s 的循环（历史上重启到第 15 次才成功）。
- CDP 验证：headless Edge 在 **9341**（用户自己的 Edge 也开 9340，别用）。启动参数必须带 `--disable-background-timer-throttling --disable-renderer-backgrounding --disable-backgrounding-occluded-windows`，脚本里要先 `Page.bringToFront()`，否则后台页 rAF 被节流、Angular 的 coalesced 变更检测不跑，交互看起来「没反应」。
- **在组件元素上绑定与原生同名的输出会触发两次**：给 `<t-checkbox (change)="...">` 绑定时，Angular 既挂了 `OutputEmitterRef`，又给宿主挂了一个原生 `change` 的 DOM 监听，一次点击回调执行两遍（用 `console.log(new Error().stack)` 能同时看到两条路径）。Cascader 多选因此改成手写复选框 DOM（`label.t-checkbox` + `input.t-checkbox__former`），勾选完全由 `value` 驱动，并在 click 上 `preventDefault + stopPropagation`。
- 组件输出名与原生事件重名时（`change` / `click`）优先用「原生事件 + 指令」而不是输出，或像上一条一样手写 DOM；这是避免双触发的通用做法。
- 临时脚本、截图、上游缓存都放 `.local-cache/`（已 gitignore）。
- 清理 headless Edge 只杀自己的实例：`Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" | Where-Object { $_.CommandLine -match 'local-cache[\\/]+edge-' } | ForEach-Object { taskkill /PID $_.ProcessId /T /F }`。**不要用 `Get-Process msedge | Stop-Process`**，会把用户自己的浏览器一起杀掉；正则要同时匹配 `/` 和 `\`（用 Node `spawn` 拼路径时是正斜杠，只写 `\\` 会漏杀）。

## 7. 当前进行中的工作：深度阶段 D0（广度已完成）

2026-11-23 起路线为**广度优先**（先把上游 71 个组件目录补齐到 L1 可用基线），现已全部完成，转入**深度阶段**：D0 横切工程 → D1 表格与选择线 → D2 录入与反馈线 → D3 其余。完整计划见 [`docs/plans/breadth-first-roadmap.md`](./plans/breadth-first-roadmap.md)。

**广度完成（100%）**：

- **B0 基建**：`align-check --json`（`ignored[]` 带 `inUpstream`）、`scripts/depth-report.mjs`（`pnpm depth:report`）按 `[D1]/[D2]/[D3]` 聚合债务、`scripts/wire-component.mjs` 一键接线。
- **B1 布局与静态展示 15/15**：Layout/Header/Aside/Content/Footer、Row/Col、Card、Alert、Skeleton、Typography（Text/Title/Paragraph）、Breadcrumb(+Item)、Steps(+Item)、Descriptions(+Item)、Comment、Timeline(+Item)、Statistic、StickyTool、Affix、BackTop。
- **B2 弹层与媒体 8/8**：Popconfirm、Dropdown(+Item)、Guide、Image、ImageViewer、Anchor(+Item)、QRCode（可选 peer 依赖 `qrcode`）、Watermark；新增横切组件 **ConfigProvider**（`TConfigService` 暴露 `config` signal，二维码文案已接入）。
- **B3 录入补全 12/12**：InputAdornment、SelectInput、TagInput、RangeInput、InputNumber、AutoComplete、Calendar、ColorPicker、Swiper、CheckTag(+Group)、ConfigProvider。
- **B4 重型 4/4**：Tree（`load` 懒加载、父子和半选、`[tTreeLabel]` 等模板指令）、Menu（合并 TMenu/THeadMenu 为 `mode`、子菜单复用 `t-popup`）、Transfer（`targetValue` 双向绑定、`oneWay`、两侧搜索）、Upload（`model()` 的 `[(files)]`、XHR 真实进度、`requestMethod` 自定义上传）。

**广度验收（2026-11-23 实测）**：`tsc` / `ngc` / `build:lib` 干净；`gen:api` 99 个组件、1052 个输入属性、301 个示例；`align-check` 94 个组件、上游 1576 个属性、已对齐 1001（63.5%）、`missing 0 / extra 0`；73 个组件目录与 73 条 barrel 导出；每个新增页面均本地 CDP 实拍（0 console error / 0 4xx）。

**当前债务基线（`pnpm depth:report`）**：真实欠账 **298** 项——D1 180（60.4%）、D2 71（23.8%）、D3 47（15.8%），显式 `[D#]` 前缀 82 项。债务头部：`TTable` 62 上游 / 19 已对齐（30.6%，D1 41）、`TCascader` 53 / 21（D1 26）、`TSelect` 55 / 20（D1 22）。

**下一步：D0 横切工程（1~2 周，先做）**

| 主题 | 目标 | 落点 |
| --- | --- | --- |
| TNode 模板化 | `content`/`title`/`label` 等从「字符串或 TemplateRef」收口到统一的 `Content` 类型 + 渲染指令 | ✅ `_utils/content` 已落地，23 个组件别名已统一；渲染指令（`tContent`）尚未抽出 |
| `*Props` 透传 | `popupProps`/`inputProps`/`treeProps` 等上游透传对象 | `PopupOptions` + `mergePopupOptions` 已落地，Popconfirm / Dropdown / Cascader 已接入（其他弹层组件按同一模式补）；`inputProps` 等其余透传未做 |
| 受控/非受控统一 | `[(value)]`、`model()` 与 `value`/`defaultValue` 三件套行为一致 | 逐个组件核对 + 回归探针 |
| SSR 与 a11y | `isPlatformBrowser` 守卫、`aria-*` 补齐 | `TIcon` 的 `DOMParser` 首修 |
| 单测 | 引入 Vitest，先覆盖 `_utils` 与 5 个纯逻辑组件 | `pnpm test` + CI |
| i18n | 把内建中文常量收进 ConfigProvider | 从 QRCode/Calendar/Upload 开始 |

**待拍板**：

- ColorPicker 渐变面板与吸管（`[D3]`，依赖渐变编辑器工作量）；
- 深度期是否引入 Vitest（当前单测为 0，靠 CDP 探针 + strictTemplates）；
- Upload 自定义请求是否需要 `HttpClient`（当前 XHR，零依赖）；
- `@angular/router` 是否作为 peer 依赖（Menu/Tree 的 `to`/`routerLink` 需要它）。

**并行开发（2026-11-24 起）**：深度阶段按组件分给多个会话并行做。开工前读 [`docs/plans/depth-parallel-plan.md`](./plans/depth-parallel-plan.md)：§2 冲突面与 owner、§3 D0-lite 状态（配置拆分 / 工具入库 / 生成物隔离 / `Content` 与 `popupProps` 契约均已完成）、§4 七条线、§5 可直接粘给新会话的 brief、§6 单组件验收清单、§7 integrator 固定动作。

三条硬阻塞已解决，会话之间不会互相踩：

1. **`align-check` 配置单文件冲突** → 已拆成 `scripts/align-check.config/<Component>.mjs`，每个会话只改自己那 1~2 个文件。
2. **生成物冲突** → `gen-api-docs.mjs` 支持 `API_OUT`、`align-check.mjs` 支持 `API_FILE`；会话用 `pnpm verify:session` 写 `.local-cache/api.session.json`，不入库文件保持不变，由 integrator 跑 `pnpm verify` 统一覆盖。
3. **探针脚本只在 `.local-cache`（gitignore）** → `scripts/cdp-page.mjs`、`scripts/wire-component.mjs`、`scripts/headless-edge.mjs` 已入库；每个会话用独立 `PORT=43xx` / `CDP_PORT=94xx` 并存。

仍需 integrator 独占的文件：`packages/ng-components/src/index.ts`、`bridge.less`、`nav.ts`、`app.routes.ts`、`packages/docs/src/styles.less`、`*.generated.json`、`README.md`、`HANDOFF.md`、`docs/plans/**`、根 `package.json`。

## 8. 已知缺口与技术债

- **完整缺口清单与深度分批见 `docs/plans/breadth-first-roadmap.md` §1.3 / §4.2**；本节只记跨组件的共性问题。新登记的未实现属性请按 §5 第 7 条补 `[D1]/[D2]/[D3]` 前缀。
- **富内容一律走模板**：Message/Notification 的内容还是纯字符串；Table 单元格目前支持 `cell` 函数返回字符串 + `tTableCell` 模板，二者不要混用。
- **没有单测**：组件全靠 CDP 行为验证 + `align-check` 契约验证；Vitest 迁移仍未开始。
- **Icon SSR**：`TIcon` 用 `DOMParser`，未做 `isPlatformBrowser` 分支。
- **未实现的上游能力**（均已在 `align-check` 写明原因）：Dialog 的 `draggable`/`confirmOnEnter`/`beforeOpen`/`beforeClose`；Loading 的 `indicator`/`attach`；Avatar 的 `imageProps`；AvatarGroup 折叠头像的弹层列表；CheckTag / CheckTagGroup；Pagination 的 `simple` 形态只有「当前页/总页数」；Tabs 的 `action`（自定义操作区）与 `list`（数据驱动面板）未实现；Collapse 的 `expandIcon` 只接受 `boolean | TemplateRef`，不接受上游的渲染函数；Empty 的 `image` 只接受 URL 字符串（不支持 ImageProps），`title` / `description` 为字符串（不支持 TNode）；Progress 的 `label` 只接受 `string | boolean`（不支持 TNode），`plump` 的 over/under 用 `percentage >= 10` 近似（未做逐像素测量），circle 状态图标沿用填充图标（上游是细线图标）；List 的 `scroll`（虚拟滚动）未实现，`asyncLoading` 不支持模板，`(scrollChange)` 原样透出没有节流。；Slider 的 `inputNumberProps`（两侧数字输入框）与 `tooltipProps` 透传未实现，键盘只支持方向键 / Home / End；Rate 的自定义 `icon` 未实现（固定内置星形），`showText` 不提供每颗星的悬浮 tooltip。Cascader 的 `valueType`、`minCollapsedNum` / `collapsedItems`（多选折叠）、`columnHeader` / `columnFooter`、`option`（自定义选项渲染）、`checkProps` 与各类 `*Props` 透传、`trigger="hover"`、受控 `popupVisible`、`readonly` / `borderless` / `status` / `tips` / 前后缀图标均未实现；`filter` 只能是同步函数（上游允许 Promise）。TreeSelect 的 `collapsedItems`（折叠标签的自定义内容，目前用内置 +N）、`valueDisplay`、`inputProps` / `selectInputProps` / `popupProps` 透传、受控 `popupVisible`、`autoWidth` / `borderless` / `readonly`、`suffix` / `suffixIcon` 与失焦/聚焦事件未实现；`treeProps` 目前只支持 `checkStrictly` / `valueMode` / `expandAll`，其余 Tree 能力（拖拽、虚拟滚动、懒加载、自定义图标/标签、`checkProps`）未透传。DatePicker 的 `mode` 已支持 date / week / month / quarter / year，但 week 的值格式用 `YYYY-[W]WW`（上游 dayjs 为 `gggg-wo`，依赖 weekOfYear 插件与本地化），`multiple` 已支持但与 `enableTimePicker` 互斥、在 week / quarter 模式下仍按整周/整季提交；未实现 `disableTime` / `timePickerProps` 与各类 `*Props` 透传；`cell` / `valueDisplay` 已支持但只接受返回字符串的回调（上游支持 `TNode`）、`borderless` / `readonly` / `status` / `tips` / `label`。DateRangePicker 未实现 `disableTime` / `timePickerProps`、`mode`、`panelActiveDate`、`panelPreselection` / `cancelRangeSelectLimit`、`cell` / `valueDisplay`、`prefixIcon` / `suffixIcon` 与 `inputProps` / `rangeInputProps` / `selectInputProps` / `popupProps` 透传、打开/关闭/失焦/聚焦事件。TimePicker 未实现 `t-time-range-picker`（区间）、`borderless` / `readonly` / `status` / `tips` / `label`、`suffixIcon` 替换与 `inputProps` / `selectInputProps` / `popupProps` 透传、打开 / 关闭 / 失焦 / 聚焦事件。
- **文档站外壳已对齐官网（2026-11）**：`packages/docs/src/app/app.component.ts` 是整站外壳（64px 顶栏 + 搜索触发器 + 明暗主题 + 260px 侧栏 + 780px 正文 + 右侧 TOC + 页脚）；`docs/docs-toc.ts` 从 `.demo` / `.docs-section__title` 自动生成锚点；`docs/docs-search.ts` 是基于 `DOCS_NAV` 的客户端搜索（⌘/Ctrl+K）；`docs/docs.less` 统一页面与示例卡片样式；`demo-block.ts` 的示例卡片改为「标题/说明在卡片外 + 40px 舞台 + 48px 图标操作栏」。主题存 `localStorage['tdesign-docs-theme']`，`index.html` 有首屏内联脚本防闪烁。
- **文档站仍未做**：示例 / API / 指南 分段 tab（页面是单页滚动，加 tab 需要改 73 个页面，属页面 owner 范围，目前靠右侧 TOC 导航）；中英切换；示例右上角的「配置」面板。
- **文档站初始包 790 kB** 超过 `packages/docs/angular.json` 的 500 kB 警告线（主要是 `qrcode` 与全量 vendor 样式），只是警告、不阻塞构建。

## 9. 怎么验证一个改动

**单个会话（并行开发）**：一条命令搞定，不污染入库生成物。

1. `pnpm verify:session -- TTable`：内部依次 gen 到 `.local-cache/api.session.json`、`tsc`（库源码）、`ngc`（文档站 strictTemplates）、`align-check`（读会话生成物）。必须全绿，`missing 0 / extra 0`。
2. 本地实拍（另开终端）：`PORT=4301 pnpm start` → `CDP_PORT=9411 node scripts/headless-edge.mjs start` → `PORT=4301 CDP_PORT=9411 SHOT=1 node scripts/cdp-page.mjs /table`。检查 title / demos / apiRows / `issues: []` / `badResources: []`；`PROBES=".t-table,.t-table__body"` 可统计选择器命中数，截图落在 `.local-cache/page-*.png`。
3. 结束前 `CDP_PORT=9411 node scripts/headless-edge.mjs kill`（只杀自己 profile 的实例）。
4. **收工清理**：`pnpm clean:cache`（等价 `node scripts/clean-cache.mjs`）。一次 CDP 实拍会新建一个 Edge profile，单个 80–570 MB；不清理时 `.local-cache` 一周能涨到 4~5 GB（历史上发生过：34 个 profile = 4.39 GB）。这条命令会删 24 小时前的 `edge-*`（跳过正在被浏览器占用的，所以并行会话安全）、`packages/dist/.consumer-smoke`、`node_modules/.cache/ng-packagr`，以及 7 天前的日志/截图。`--dry-run` 先看清单，`--hours 6` / `--all` / `--logs 0` 调阈值。`headless-edge start` 本身也会顺手剪掉 12 小时前的 profile（`PRUNE_HOURS=0` 可关闭）。

**integrator（合并会话后）**：

1. `pnpm verify`：`gen:api`（覆盖入库的 `api.generated.json`）+ `check:demos` + `check:align` + `build:lib`。
2. 文档站全路由巡检：`node scripts/qa-routes.mjs`（默认 `http://localhost:4280` + CDP 9341），`--width=390` 查移动端，`--routes=/button,/table` 只跑指定路由；判据是标题存在、无横向滚动、有示例就有 TOC、无 console 异常。
3. 线上验证：`PAGE_BASE=https://yuanyong129.github.io/tdesign-ng node scripts/cdp-page.mjs /card`。推送到 main 后 GitHub Pages 约 1~2 分钟生效。
4. 环境说明（2026-11-23 起）：DSH 会话为 `danger-full-access`，`pnpm build`/`ng serve`/管道子进程/`git push`/headless Edge 均可直接运行，不再需要绕 EPERM。






