# Changelog

本项目所有值得注意的变更都记在这里，格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，
版本号遵循 [Semantic Versioning](https://semver.org/lang/zh-CN/)。

`0.x` 阶段按 `0.<minor>.<patch>` 发布：`minor` 可能带破坏性变更，`patch` 只修 bug。

## [Unreleased]

> 下一版本草稿（0.7.0 / 待定）。

### Added

## [0.6.0] - 2027-01-02

> **本版本概述**：0.6.0 补齐 `tdesign-vue-next@1.21.1` 的剩余差异：Table 可编辑 `validateTrigger: 'blur'`、Checkbox 图标改用 1.21 的 SVG、
> Menu / Dropdown 对齐 1.21.1 的安全三角 hover 意图；并跟进 1.21.0 的一批 bugfix —— InputNumber 大数失焦夹取、Select 分组下拉定位、
> Transfer 翻页搜索与禁用、Typography `ellipsis + copyable` 布局、Drawer / Dialog 滚动锁与 `drawerClassName`。文档站补齐「折叠菜单（深色侧边栏）」等示例。
> 属性口径：已对齐 1275 / 1656（77.0%），真实深度债 0 项（75 / 75 组件零债务），单测 218。

### Added

- **Menu 文档**：新增「折叠菜单（深色侧边栏）」示例 `menu-collapsed-dark`（`theme="dark"` + `collapsed` + 底部 `operations` 折叠按钮，选中项蓝色高亮，对齐官方侧边折叠菜单形态）；原「折叠菜单」示例的图标改用 `<t-icon>`（原来的内联描边 svg 被 vendor `.t-icon { fill: currentcolor }` 填成实心）。
- **Table 可编辑单元格**：`validateTrigger` 新增 `'blur'`（官方 1.21.0，PR #7128）—— 失焦（含焦点移入弹层/单元格内控件）时校验并发出 `(rowValidate)` / `(validate)`（不退出编辑），焦点离开单元格时校验一次（通过则保存退出、失败留在编辑态并显示错误）；`table-editable` demo 新增「工号」blur 列。
- **Menu / Dropdown**：对齐 1.21.1（PR #7040）的 hover 意图 —— 安全三角（`createSafeTriangle` / 走廊 / 返回区域）、同级项 300ms 停留、多级浮层进入 / 返回父级 / 离开的保持逻辑，斜向经过同级菜单项或面板间隙不再误切、误关；新增纯逻辑 `menu/hover-intent.ts` + 10 个单测。

### Fixed

- **Checkbox 图标**：内部选中 / 半选图标改为上游 1.21 的实心 SVG 路径（`t-icon-check-1` / `t-icon-remove-1`），与同步后的 vendor 样式（`.t-checkbox__input .t-icon` opacity 规则）对齐。
- **InputNumber 大数失焦夹取**（1.21.0）：失焦时低于 `min` / 高于 `max` 的值（含 `largeNumber` 的字符串值）夹到边界并发出 blur 变化，空值不夹取；抽出 `resolveBlurClamp` 纯函数 + 3 个单测；新增「大数范围」demo。（该行为修复前已等价，本轮显式化并有单测保护。）
- **Select 分组下拉定位**（1.21.0）：重新打开下拉时按真实几何（`getBoundingClientRect` + scrollTop）滚动到选中项，分组标题 / 列表内边距 / 非固定行高下不再定位偏差；`select-group` demo 扩到 7 组 29 城并默认选中「成都」。
- **Transfer**（1.21.0）：翻页后搜索按全量数据匹配并显示结果（此前匹配项却显示暂无数据）；`disabled` 时搜索框与分页不可用（`pagination.disabled: false` 不再覆盖组件整体 `disabled`）；demo 补搜索/禁用可复现场景。
- **Typography**（1.21.0）：`TText` 同时开启 `ellipsis` + `copyable` 时外层改 flex、内容节点 `margin: 0` / `min-width: 0`，复制按钮与文本同一行、不再撑高容器（`typography-copyable` demo 补长文本用例）。标题 ellipsis 在本库直接渲染真实 `hN`，核对无样式丢失，未改。
- **Drawer / Dialog**（1.21.0）：`preventScrollThrough` 现在真正锁住背景滚动（滚动锁生效前通过 `OverlayContainer.getContainerElement()` 触发 CDK overlay 结构样式；Dialog 同样补上，属关联修复）；`drawerClassName` 应用到 `.t-drawer__content-wrapper` 内部节点（⚠️ 上游 1.21 行为变化）。上游 Dialog 插件销毁泄露不适用（本库无服务式 dialog plugin）。
- **RangeInput**：核对 1.21.0 的「单侧清空误删另一侧」修复 —— 本库没有上游旧的两条 per-input `onClear` 路径，单侧清空只替换该侧且每次变更各发一次事件，无需改代码。

### Upgrade notes

- **Table `validateTrigger: 'blur'`**：列 `edit.validateTrigger` 新增 `'blur'`；失焦（含焦点移入弹层 / 单元格内其它控件）时校验并发出 `(rowValidate)` / `(validate)`；焦点离开单元格时校验一次——通过保存退出、失败留在编辑态。`exit`（默认）与 `change` 行为不变；本库按 `focusout` 去重为一次校验（上游 blur + document click 各一次）。`edit.on` / `abortEditOnEvent` 仍未实现。
- **Drawer `drawerClassName` 作用节点变化**（⚠️ 上游 1.21 行为变更）：自定义类现在加在内部 `.t-drawer__content-wrapper`，不再加到 `.t-drawer` 根；依赖旧节点的样式选择器请调整。
- **Drawer / Dialog 滚动锁**：`preventScrollThrough` 现在会真正锁定背景（打开时 `html` fixed）；内部通过 `OverlayContainer.getContainerElement()` 触发 CDK overlay 样式，可能新增标准 `.cdk-overlay-container` 空节点（常规 CDK 行为）。关闭 / 释放后恢复原滚动位置。
- **Checkbox 内部图标**：选中 / 半选改为 SVG 路径（`t-icon-check-1` / `t-icon-remove-1`），依赖伪元素或旧 icon 类名的自定义样式需改为对 `.t-checkbox__input .t-icon` 设置。
- **Menu / Dropdown hover**：多级弹出菜单改用安全三角 + 300ms 同级停留的 hover 意图（上游 1.21.1 PR #7040），斜向移动 / 间隙更稳定；若依赖旧的即时切换 / 关闭时机需注意。
- **Typography `ellipsis + copyable`**：文本外层改 flex，复制按钮与内容同行；`copyable` 使用自定义 `suffix` 文本 / 模板时复制按钮不再强制 `aria-label="复制"`（可见文字成为可访问名）。
- **InputNumber**：失焦时低于 `min` / 高于 `max` 的值（含 `largeNumber` 字符串值）会夹到边界（该行为与修复前等价，本次显式化 + 单测）。
- **三包同版本**：统一 `0.6.0`；components 的 `@tdesign-ng/styles` peer `^0.5.0` → `^0.6.0`，三包需一起升级。

## [0.5.0] - 2026-12-26

> **本版本概述**：0.5.0 把上游基线抬到 `tdesign-vue-next@1.21.1`，并补上官方在该版本新增的两个组件 ——
> **Scrollbar 滚动条**（自绘滑块、拖拽、轨道点击、滚轮与键盘 `step`、实例方法）与 **Split 分割面板**
> （`TSplit` / `TSplitPanel`，拖拽调整面板、`defaultSize` / `min` / `max`、`lazy`、事件与 `getSizes` / `reset` / `setSizes`）；
> 同步 tdesign-common 样式快照（新增 scrollbar / split 样式，以及 button / checkbox / form / input / table / textarea / tree 的上游样式更新）；
> 修复 Windows 上 vendor 同步脚本的解压问题。属性口径：已对齐 1275 / 1656（77.0%），真实深度债 0 项（75 / 75 组件零债务）。

### Added

- **Scrollbar 滚动条**（官方 `tdesign-vue-next@1.21.1` 基线，1.21.0 新增组件）：新增 `TScrollbar` —— 输入 `autoExpand`（true）/ `autoresize`（true）/ `container`（height/maxHeight/width/maxWidth）/ `disabled` / `step`（`{ x?, y? }`）/ `tabindex` / `thumbMinSize`（20）/ `viewClassName` / `wrapClassName` / `visibility`（`'always' | 'hover' | 'hide'`，默认 `'hover'`）；输出 `(scroll)` `{ scrollTop, scrollLeft }`；实例方法 `getValues()` / `scrollTo()` / `scrollToEdge()`。`bridge.less` 加 `t-scrollbar { display: block; }`；a11y：可滚动时未显式传 `tabindex` 会回退 `tabindex="0"`（可聚焦）。
- **Split 分割面板**（1.21.0 新增）：新增 `TSplit`（`direction` 默认 horizontal / `draggerIcon` / `lazy` / `panelSize` / `splitClassName` / `splitSize` 默认 6 / `splitStyle`；输出 `(resizeStart)` / `(resize)` / `(resizeEnd)`；实例方法 `getSizes()` / `reset()` / `setSizes()`）与 `TSplitPanel`（`defaultSize` / `max` / `min` / `resizable` 默认 true）。
- **上游基线**：`align-check` 与文档站的上游版本 `1.20.11` → **`1.21.1`**（1.21.0 新增 scrollbar / split，Table `validateTrigger` 多 `'blur'` 值；已有 71 个组件属性名 0 增删）。`tdesign-common` vendor 快照同步到 2026-12-25 develop（74 个组件：新增 scrollbar / split 样式，以及 button / checkbox / form / input / table / textarea / tree 的样式更新）。文档站新增 `/scrollbar`（8 demo）与 `/split`（7 demo）。

### Fixed

- `scripts/vendor-tdesign-common.mjs`：Windows 上只解压 `*/style/web/*` 与 `*/LICENSE`，避免上游 tarball 的 docs 中文文件名让 bsdtar 报 `Invalid empty pathname` 而中止。

### Upgrade notes

- **上游基线**：组件 API 对照 `tdesign-vue-next@1.21.1`（此前 1.20.11）。已有 71 个组件的属性名没有增删。
- **样式同步**：vendor 同步到 tdesign-common develop（2026-12-25）—— Button 小尺寸圆形按钮与 Checkbox 勾选图标样式更新、Table 固定列阴影改 `box-shadow`（`@table-fixed-cell-box-shadow-width: 24px`）且边框 token 改用 `@component-stroke`、Input / Form / Textarea / Tree 的样式更新等；如果你的覆盖依赖旧样式，请对照上游调整。
- **Scrollbar a11y**：可选 `tabindex` 未传时，可滚动（有溢出）的 `.t-scrollbar__wrap` 会自动获得 `tabindex="0"`（上游默认不设），以便键盘聚焦滚动；显式传 `tabindex` 时以传入值为准；无溢出 / disabled 时不加。需要完全不可聚焦请传 `tabindex="-1"`。
- **TSplit / TSplitPanel**：新增两个组件（`TSplit` / `TSplitPanel` 与各自 Module），事件 `(resizeStart)` / `(resize)` / `(resizeEnd)` 载荷为 `number[]`；`getSizes()` / `reset()` / `setSizes()` 是 `TSplit` 的 public 方法（模板引用调用）。
- **三包同版本**：统一 `0.5.0`；components 的 `@tdesign-ng/styles` peer `^0.4.0` → `^0.5.0`，三包需一起升级。
- **尚未跟的 1.21.1 差异**（留待后续）：Table `validateTrigger` 增加 `'blur'` 值、Checkbox 图标改 SVG 的核对、Dropdown / Menu 1.21.1 的悬停优化。

## [0.4.0] - 2026-12-25

> **本版本概述**：0.4.0 把 Table 的增强表能力补完 —— 新增列控制器、行拖拽排序、可编辑单元格、筛选结果行、
> 自定义排序 / 筛选图标、异步加载更多与排序提示；同时做了一轮无障碍语义收口（Checkbox / Group / RadioGroup 可访问名、
> Pagination / List / Transfer / Upload 的列表语义与焦点）与语言包 ARIA 文案接入（zh_CN / en_US）；
> 文档站新增「自定义主题」「深色模式」「最佳实践」三页，发布链新增 `verify:published` 核对脚本。
> 属性口径：已对齐 1254/1631（76.9%），真实深度债 0 项（73/73 组件零债务）。

### Added

- **Table 增强表**：`filterRow`（生效筛选的结果状态行，默认「已选条件」+ 清空，可替换/隐藏）、`filterIcon`、`sortIcon`（按升/降两方向渲染的模板入口）、`hideSortTips`、`showSortColumnBgColor`（排序激活列底色，默认关闭）、`asyncLoading`（`'loading' | 'load-more'` 表尾加载区）与 `(asyncLoadingClick)`；滚动容器在可滚动时自动加 `tabindex="0"`，行选择/全选复选框补可访问名。
- **Table 列控制器**：新增 `columnController`（`placement` / `hideTriggerButton` / `displayType` / `fields` / `groupColumns` / `buttonProps` / `checkboxProps` / `dialogProps` 等配置）、`columnControllerVisible` / `defaultColumnControllerVisible` 与 `(columnControllerVisibleChange)` / `(columnChange)` / `(displayColumnsChange)`；弹层内勾选列只改草稿，确认才写入显示列，取消 / 关闭 / 遮罩 / Esc 丢弃草稿。
- **Table 行拖拽排序**：`dragSort`（`row` / `row-handler` / `col` / `row-handler-col`，原生 HTML5 拖拽）、`dragSortOptions`（`chosenClass` / `dragClass` / `ghostClass` / `animation` 子集）、`sortOnRowDraggable`、`beforeDragSort`（返回 `false` 取消落位）与 `(dragSort)`（`{ currentIndex, targetIndex, current, target, newData, e, sort }`）、`(abnormalDragSort)`；只发 `newData`，不改 `data`（与上游一致，调用方写回）。树形模式与多级表头叶子列不参与。
- **Table 可编辑单元格**：`editableCellState`、`editableRowKeys`（行编辑模式，工作副本，移除 key 丢弃）、`(rowEdit)` / `(rowValidate)` / `(validate)`；列 `edit` 配置支持 `input` / `number` / `select` / `textarea` / 自定义模板，`rules` 复用 FormRule，Enter / 失焦校验保存、Esc 退出。
- **无障碍**：`TCheckbox` / `TCheckboxGroup` / `TRadioGroup` 新增 `ariaLabel` / `ariaLabelledby` 可访问名入口；`TPagination` 分页器列表语义、`TList` 的 `ul > t-list-item` 语义与虚拟滚动容器可聚焦已修正（axe 的 `list` / `listitem` 违规归零）。
- **无障碍（Upload / Transfer）**：Upload 触发区去掉覆盖可见文字的 `aria-label`、flow 模式外层不再与内部按钮嵌套可交互；Transfer 操作按钮改用 `TButton.ariaLabel`、列表复选框补「选择 {label}」等可访问名、列表语义改为 `group` + 带名复选框（上下键在复选框间移动、Space/Enter 切换），`button-name` / `label` / `nested-interactive` 违规清零。
- **语言包**：`pagination` / `upload` / `transfer` / `cascader` / `treeSelect` / `rate` / `switch` / `loading` / `textarea` 的 ARIA 与错误/状态文案接入 `TConfigService`（新增 zh_CN / en_US key，其它 6 个语言包缺省回退 zhCN），默认中文逐字不变。
- **文档站**：新增「自定义主题」「深色模式」两页并按官方顺序接入「全局配置」组；新增「最佳实践」页（样式接入 / 图标 / 主题 / 语言包 / 表单 / SSR 边界）并按官方顺序放在「开始」组。

### Tooling

- 新增 `scripts/verify-published.mjs`（`pnpm run verify:published`）：只读核对 npm 上三包的 version、dist-tags、peerDependencies 与 `gitHead` 是否对齐本地 `v<version>` tag。

### Upgrade notes

- **Table 排序外观默认值变化**：`showSortColumnBgColor` 默认 `false` —— 排序激活列的底色不再无条件显示（0.3.0 的排序表头常显底色）；需要时传 `[showSortColumnBgColor]="true"`。排序图标现在默认带 tooltip 文案（`hideSortTips` 默认 `false`），不想显示提示请传 `[hideSortTips]="true"`。
- **Table `(dragSort)` 与 `[dragSort]` 同名**：需要同时用输入和输出时写 `[dragSort]="'row'" (dragSort)="onDragSort($event)"`；事件只发 `newData`，不会自动改 `data`，调用方需写回。树形模式不启用行拖拽。
- **Table 可编辑单元格**：内置编辑器 Enter / 失焦时校验并保存，Esc 直接退出（不校验）；`(validate)` 在每次单元格校验后发出（上游只在实例方法里发）；`(rowEdit)` 的 `row` 在工作副本模式下是编辑中的行副本，持久化由调用方写回 `data`。`edit.on` / `abortEditOnEvent` 未实现。
- **Transfer 列表语义变化**：列表容器由 `listbox` 改为 `group` + 带名复选框，列表项不再是可聚焦的 `role="option"`（去掉 `tabindex` / `aria-selected`）；键盘上下键在复选框间移动、Space / Enter 切换。若样式或测试依赖 `.t-transfer__list-item[role="option"]` 需要调整。
- **Upload 触发区**：默认触发区不再额外设一个与可见文字不同的 `aria-label`；flow 模式外层 `div` 不再 `role="button"`（交互由内部真实按钮承担）。自定义 `trigger` 模板仍由外层成为按钮，自定义内容里的可见文字/按钮命名由调用方负责。
- **新增可访问名输入（向后兼容）**：`TCheckbox` / `TCheckboxGroup` / `TRadioGroup` 新增 `ariaLabel` / `ariaLabelledby`；`TCheckboxGroup` options 模式会按选项文本兜底。
- **语言包**：新增的 pagination / upload / transfer / cascader / treeSelect / rate / switch / loading / textarea ARIA 与错误文案 key 仅补了 `zh_CN` / `en_US`，其余 6 个语言包缺省回退 zhCN。
- 三个包统一为 `0.4.0`；components 的 `@tdesign-ng/styles` peer 同步改为 `^0.4.0`（三个包必须同版本升级）。

## [0.3.0] - 2026-12-15

> **本版本概述**：0.3.0 把日期、树、上传、表格与穿梭框这些「重录入 / 重型」组件推到可用基线之上 ——
> DatePicker / DateRangePicker / TimePicker 补齐外观、白名单透传与事件，Tree / TreeSelect 补完拖拽、过滤、
> 虚拟滚动与组合输入，Upload 支持图片主题下的缩略图与预览，Transfer 补齐分页 / 树形 / 拖拽，Table 支持树形数据
> 展开折叠，List 支持数据驱动虚拟滚动；Menu 与 BreadcrumbItem 接入 Angular Router，`@tdesign-ng/icons` 补齐全量
> 2358 个图标入口；文档站按官方站点重排并新增图标库，同时完成一轮无障碍修复、语言包接入与 Vitest 单测接入。

### Added

- **Menu / BreadcrumbItem 路由能力**：`TMenuItem` 支持 `to` / `replace` / `routerLink`，`TBreadcrumbItem` 支持 `to` / `replace`，对齐上游 `tdesign-vue-next@1.20.11` 的 `menu/type.d.ts`；组件包相应新增 `@angular/router` peer。
- **DatePicker**：补齐外观 `status` / `tips` / `label` / `borderless` / `readonly` / `suffixIcon` 与 `prefixIcon` 投影；`inputProps` / `selectInputProps` / `popupProps` 白名单透传；新增 `(focus)` / `(blur)` / `(monthChange)` / `(yearChange)`，以及时间列的 `disableTime` / `timePickerProps` 与 `(pick)` / `(confirm)` / `(clear)` / `(presetClick)`。
- **Table**：新增 `attach`（筛选弹层挂载点）与 `lazyLoad`（整表进入可视区再渲染，带首屏测量补偿）。
- **DateRangePicker**：补齐 `mode` / `cell` / `panelActiveDate` / `panelPreselection` / `cancelRangeSelectLimit` / `disableTime` / `timePickerProps` / `rangeInputProps` / `popupProps` / `suffixIcon`；新增 `(focus)` / `(blur)` / `(inputChange)` / `(pick)` / `(confirm)` / `(presetClick)` / `(monthChange)` / `(yearChange)` 八个事件。
- **TimePicker**：补齐外观 `status` / `tips` / `label` / `borderless` 与 `suffixIcon`；`inputProps` / `selectInputProps` / `popupProps` 白名单透传；新增 `(focus)` / `(blur)` / `(inputChange)` / `(open)` / `(close)` / `(pick)`。
- **TreeSelect**：组合 SelectInput 后补齐 16 项 —— 受控 `popupVisible`、`valueDisplay` / `collapsedItems`、`tagProps`、外观（`status` / `tips` / `label` / `borderless`）、`inputProps` / `selectInputProps` / `popupProps` / `tagProps` 白名单透传、`(focus)` / `(blur)` / `(clear)` / `(remove)`。
- **Tree**：补齐 `filter` / `allowFoldNodeOnFilter`、拖拽（`draggable`、`allowDrop`、`(dragStart)` / `(dragOver)` / `(dragLeave)` / `(drop)` / `(dragEnd)`）、`checkProps` / `checkAllAffectedBy`、`operations` 与 `scroll` 虚拟滚动。
- **Upload**：支持 `image` / `image-flow` / `file-flow` 主题，缩略图与预览复用 `t-image` / `t-image-viewer`；补齐 `abridgeName` / `showThumbnail` / `showImageFileName` / `imageViewerProps` / `cancelUploadButton` / `isBatchUpload` / `dragContent`、`triggerButtonProps` / `inputAttributes` / `locale`。
- **Transfer**：补齐左右独立分页（复用 `t-pagination`）、`keys` 字段映射、`checkboxProps`、`targetDraggable` 目标列表拖拽排序与 `tree` 树形穿梭（内部复用 `t-tree`，勾选与移动只取叶子值）。
- **Table（树形）**：新增 `tree`（`childrenKey` / `indent` / `checkStrictly` / `defaultExpandAll` / `expandTreeNodeOnClick` / `treeNodeColumnIndex`）、`expandedTreeNodes` / `defaultExpandedTreeNodes`、`treeExpandAndFoldIcon` 与 `(expandedTreeNodesChange)` / `(treeExpandChange)`；展开/折叠后的可见行参与分页、虚拟滚动与行选择级联，`expandedRow` 详情与之互不干扰。
- **List（虚拟滚动）**：新增数据驱动模式 `items` + `[tListItem]` 模板 + `scroll: { type: 'virtual', rowHeight, bufferSize }`，以及 `height` / `maxHeight`；不传 `items` 时内容投影用法完全不变。
- **语言包**：新增 `packages/ng-components/src/locale/index.ts` 并从包入口导出 8 种语言（`zhCN` / `enUS` / `zhTW` / `jaJP` / `koKR` / `itIT` / `arKW` / `ruRU`）。
- **图标**：`@tdesign-ng/icons` 精选集扩到 71 个（含 `add-rectangle` / `minus-rectangle` / `caret-down` / `caret-right` 等组件自身要用的名字）；新增次级入口 **`@tdesign-ng/icons/full`**（上游 `tdesign-icons-svg@0.4.8` 全量 2358 个，~1.42 MB，按需 import）与运行时注册表 `registerTDesignIcons()` / `registerAllTDesignIcons()`；`TIcon` 改为查可合并注册表，缺名告警会提示 full 入口。

### Documentation

- **文档站**：导航分组与顺序对齐官方 Vue Next 站点；补齐中英外壳、移动端抽屉与搜索；新增组件概览页、示例「配置」面板（Button / Input / Select / DatePicker / Table / Form / Cascader / Tree / Upload 九页）与 **Icon 图标页**（全量 2358 个图标画廊、搜索、复制、按需加载）；**全部 73 个内容页启用「示例 / API」分段 tab**（零页面模板改动，深链与 TOC 已验证）；外壳次要文字对比度提到 AA；menu、color-picker、timeline、upload、link、tabs、slider、breadcrumb、swiper、notification、progress、alert、collapse 十三页独占样式拆出，首屏包 834.66 → **720.76 kB**（gzip 约 132 kB）。
- **语言包**：新增 `packages/ng-components/src/locale/index.ts` 并从包入口导出 8 种语言（`zhCN` / `enUS` / `zhTW` / `jaJP` / `koKR` / `itIT` / `arKW` / `ruRU`）；DatePicker / DateRangePicker / Calendar / Table / Pagination / Upload / Transfer / Cascader / TreeSelect / TimePicker 的可访问名与可见文案接入 `TConfigService`，默认中文逐字不变。

### Testing

- 接入 Vitest（`pnpm test`），首批 126 → **157** 个用例覆盖日期换算、树模型、颜色转换、数字输入精度、内容/断点工具、配置合并、面板窗口化、Table 树扁平化与图标注册表；新增 `.github/workflows/ci.yml`，`dev`/`main` 推送与 PR 会跑 `verify` + `test` + `build:lib`；新增 `scripts/qa-a11y.mjs`（axe-core）做文档站无障碍巡检。

### Accessibility

- **表单与录入**：`FormItem` 在无显式 `for` 时自动关联首个控件，help/error/tips 生成 id 并同步 `aria-invalid`/`aria-describedby`；`Textarea`、`TagInput`、`RangeInput`、`SelectInput` 补可访问名与错误关联；`InputNumber` 内部输入改为 `role="spinbutton"` 并补数值范围；`Switch` 无 label 时兜底可访问名；`Slider` 双滑块区分起止；`Rate` 变为可聚焦并支持方向键/Home/End。
- **弹层与反馈**：`Dialog` / `Drawer` 暴露时始终 `aria-modal="true"`；`Message` / `Notification` 的 error/warning 改为 `role="alert"` + assertive；`Loading` 无文案时补 `aria-label`；`Menu` 用 `aria-current` 替代 `menuitem` 上非法的 `aria-selected`；`Tabs` 关闭图标移出可交互嵌套并保留 Delete 快捷键。
- **Button**：新增 `ariaLabel` / `ariaLabelledby` 透传到内部 button/a/div（纯图标按钮必需）；`Rate` / `Tabs` 补 `:focus-visible` 焦点环。

### Fixed

- **TIcon 强制 `fill="currentColor"` 破坏了描边图标**：上游 SVG 根节点是 `fill="none"`（描边图标靠 `stroke`、填充图标在 path 上显式 `currentColor`），原来的强制填充会把 `chevron-*` 这类开放路径整块填黑；改为 `fill="none"` 后描边与填充图标都正确。
- **Table 树形展开图标被 `.t-icon` 的 `fill` 填成实心黑块**：`minus-rectangle` / `add-rectangle` 是描边图形，vendor `.t-icon { fill: currentcolor }` 命中内联 svg 自身；bridge 里对 `.t-table__tree-op-icon .t-icon` 设 `fill: none`，方块与加减号恢复正常。
- **Tree 节点顺序**：`TreeIndex.nodes` 原为后序，展开后子节点渲染在父节点上方、键盘与虚拟滚动的视觉顺序随之错位；改为先序后，过滤路径的多级 `--locked` 也能正确落位。

### Tooling

- **发布链**：`publish-all.mjs` 新增 `--preflight`（版本 / CHANGELOG / styles peer / `@angular/*` peer / lockfile / tag 校验）；新增 `bump-version.mjs`（一条命令改三包版本与 styles peer）与 `consumer-smoke.mjs`（空工程安装 + `ng build` 冒烟）；Release workflow 补前置校验、tag 硬失败与 token 校验。

### Upgrade notes

- **新增 `@angular/router` peer**（`>=19.0.0 <24.0.0`）：用到 Menu / BreadcrumbItem 路由能力（`to` / `replace` / `routerLink`）的项目需要安装 `@angular/router`（Angular 应用多数已内置）。不使用该能力时它只是一个 peer，不需要额外配置。
- **TreeSelect 的 `change.trigger` 枚举扩展（向后兼容）**：新增 `tag-remove` / `backspace`，`change` 载荷新增 `e`（原始事件）。按 `trigger` 穷举分支的代码需要补上这两个枚举值，否则可能落到默认分支。
- **图标包**：主入口仍是精选 71 个；全量图标在 `@tdesign-ng/icons/full`（约 1.42 MB），需要时 `registerAllTDesignIcons()` 一次注册，不会自动进主包。组件库不依赖图标包（Table 树形图标按上游路径内联）。
- 三个包统一为 `0.3.0`；components 的 `@tdesign-ng/styles` peer 同步改为 `^0.3.0`（0.x 的 caret 不跨 minor，三个包必须同版本升级）。
- 本版本仍处于 pre-alpha 阶段，已实现范围与待完成项见 [组件进度](./docs/progress/README.md)。

## [0.2.0] - 2026-11-28

本版本汇总 `v0.1.1` 之后的功能补齐与修复，三个包统一使用 `0.2.0` 版本号。

### Added

- **表格与分页**：Table 补齐行高亮、表尾、行属性与行事件，增加吸顶/吸底、显示列和展开内容配置；Pagination 补齐受控/非受控状态、总条数模板、选择器配置与折叠行为。
- **输入与表单**：Input 补齐编辑状态事件及输入框组合；Slider 增加数字编辑器与提示配置；SelectInput、AutoComplete 增加编辑器和弹层选项；RangeInput、TagInput 等复合输入补充配置透传；Form 向支持的控件传递只读状态。
- **展示与导航**：Avatar 补齐图片和折叠分组配置；Tag 增加配置透传；Tabs 支持数据驱动面板、操作区与无障碍导航；Breadcrumb 增加折叠路径与溢出提示；Steps 支持逆序；Statistic 支持可取消、可重播的数字动画。
- **内容定制**：Descriptions 增加内容定制，Rate 增加自定义图标，Textarea 增加校验配置，Typography 增加复制配置与交互。
- **Popup**：补充复合组件弹层配置契约、内容模板、自定义挂载、独立触发目标、样式和滚动事件；增加基于 CDK Overlay 的类型化定位配置子集。
- **Loading 与反馈**：Loading 补齐内容模板、挂载和服务实例生命周期；Message、Notification 补齐模板、关闭生命周期、自定义挂载和独立服务容器。
- **Card 与 Dialog**：Card 支持加载模板及持续的正文加载遮罩；Dialog 补齐受控显隐、生命周期通知、延迟渲染与关闭销毁、富内容模板、确认/取消按钮配置及全屏布局。

### Fixed

- 修复 Form 重置与异步校验生命周期，补齐表单控件默认值并稳定受控状态。
- 稳定 SelectInput、AutoComplete、Steps 和 Popup 等组件的状态与显隐生命周期。
- 修复 Input / InputNumber 在文档路由再次进入时边框、背景的初始过渡闪动；统一多类组件的首次样式绑定时序，保留后续交互过渡。

### Documentation

- 补充组件示例与交互回归脚本，新增按组件生成的开发进度文档。
- 调整文档导航顺序、组件中英文名称和配置入口，使其与官方文档保持一致。
- 更新站点品牌图标；页头和页脚展示从组件包读取的版本号。
- 新增站内更新日志页面，可从顶部导航直接查看各版本记录。

### Upgrade notes

- 本版本仍处于 pre-alpha 阶段，不代表全部上游 API 已实现；各组件的已实现范围和待完成项见 [组件进度](./docs/progress/README.md)。
- Popup 定位配置只支持已声明的子集；Dialog 自定义挂载、局部显示与拖动等能力尚未完成，不应根据新增配置推断已支持全部上游能力。
- 安装时请使用同版本的组件、样式和图标包；组件包的样式依赖范围已更新为 `^0.2.0`。

## [0.1.1] - 2026-11-24

### Fixed

- `@tdesign-ng/styles` 的 `index.less` / `dist/index.css` 现在真的包含全部组件样式。0.1.0 里它只带设计令牌、全局工具类和 reset，按 README 一行引入后组件渲染出来是无样式的裸标签（消费端 `ng build` 实测复现）。选 `theme.less`（只要令牌）或 `components/index.less`（只要组件样式）的用法不变。
- `scripts/build-styles.mjs` 增加 `index` 入口的断言（必须含 `.t-button--variant-`），避免同类漏引再发生。

## [0.1.0] - 2026-11-24（首个公开预发布版本）

三个包同版本号一起发布：`@tdesign-ng/components`、`@tdesign-ng/styles`、`@tdesign-ng/icons`。

### Added

- **组件库**：73 个 Angular 组件，与上游 TDesign 组件清单一一对应 —— Button、Icon、Link、Divider、Space、Layout、Grid、Typography、Input、Textarea、InputNumber、InputAdornment、Select、SelectInput、AutoComplete、Cascader、Checkbox、Radio、Switch、Slider、Rate、Form、DatePicker、DateRangePicker、TimePicker、ColorPicker、RangeInput、TagInput、Transfer、Upload、TreeSelect、Avatar、Badge、Calendar、Card、Comment、Collapse、Descriptions、Empty、Image、ImageViewer、List、Loading、Progress、Skeleton、Statistic、Table、Tabs、Tag、Timeline、Tooltip、Watermark、QRCode、Affix、Anchor、BackTop、Breadcrumb、Dropdown、Menu、Pagination、Steps、StickyTool、Swiper、Alert、Dialog、Drawer、Message、Notification、Popconfirm、Popup、Guide、CheckTag、ConfigProvider。
  - 全部 standalone，同时为每个组件提供 `T<Name>Module` 薄包装，兼容 NgModule 项目
  - 属性命名与取值对齐 tdesign-vue-next
  - `@angular/cdk` peer 放宽为 `>=19.0.0 <24.0.0`，在 Angular 19/20/21 项目里都能装
- **样式包**：`@tdesign-ng/styles`
  - 4 个聚合 less 入口（`index` / `theme` / `reset` / `global`）与 72 个单组件入口
  - 上游 tdesign-common 的 less 源码作为包内快照一起发布（`vendor/tdesign-common`），因此 less 变量与按需引入在安装后即可用，不依赖仓库
  - 预编译 `dist/*.css` 与 `.min.css`，不用 less 的项目也能引
- **图标包**：`@tdesign-ng/icons`
  - `TIcon` standalone 组件，图标名与上游 TDesign 一致
  - 首版内置 65 个常用图标（组件库与文档站用到的集合），可用 `pnpm gen:icons --all` 重新生成全量集
- 发布流水线：`pnpm run release:check`（演练）/ `pnpm run release`（真发布），带产物与文件清单校验

### Known limitations

- 样式分两处引入：`@tdesign-ng/styles`（TDesign 视觉）+ `@tdesign-ng/components/bridge.css`（Angular 宿主元素桥接）。没有单文件聚合入口，原因是 bridge 属于组件包、令牌属于样式包。
- `TColorPicker` 的 `linear-gradient` 色板尚未实现。
- `TConfigProvider` 的 `classPrefix` / `attach` / `animation` 三项配置暂未生效。
- `@tdesign-ng/icons` 尚未内置全量图标集。
- 尚未提供聚合 NgModule（`TDesignModule` 之类），需要逐组件引入。
- 尚未提供单元测试与 e2e 测试。

[Unreleased]: https://github.com/yuanyong129/tdesign-ng/compare/v0.6.0...main
[0.6.0]: https://github.com/yuanyong129/tdesign-ng/releases/tag/v0.6.0
[0.5.0]: https://github.com/yuanyong129/tdesign-ng/releases/tag/v0.5.0
[0.4.0]: https://github.com/yuanyong129/tdesign-ng/releases/tag/v0.4.0
[0.3.0]: https://github.com/yuanyong129/tdesign-ng/releases/tag/v0.3.0
[0.2.0]: https://github.com/yuanyong129/tdesign-ng/releases/tag/v0.2.0
[0.1.1]: https://github.com/yuanyong129/tdesign-ng/releases/tag/v0.1.1
[0.1.0]: https://www.npmjs.com/package/@tdesign-ng/components/v/0.1.0
