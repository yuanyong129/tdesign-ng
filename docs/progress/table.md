# Table 表格 · 开发进度

> 本文件由 `pnpm gen:progress` 生成，请勿手改；进度真相是 `align-check` 与源码。

- 目录：`packages/ng-components/src/components/table/`
- 文档页：`/table`（`packages/docs/src/app/docs/table/table.component.ts`）
- 状态：🚧 有深度债 11 项

## 概览

| 指标 | 数值 |
| --- | --- |
| 上游属性 | 117 |
| 已对齐 | 79 |
| 覆盖率 | 67.5% |
| 深度债 | 11（D1 11 / D2 0 / D3 0） |
| Angular 惯用映射 | 27（插槽 / 双向绑定 / 事件名，不计债） |
| 未登记缺失 | 0 |
| 文档示例 | 31 个 |

## 组件明细

### `TTable`（`<t-table>`）

上游接口 `TdBaseTableProps,TdPrimaryTableProps,TdEnhancedTableProps`；上游属性 117、已对齐 79（67.5%）；深度债 11 项；未登记缺失 0 项。

**已实现输入**

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `data` | TableRow[] | [] | 表格数据 |
| `columns` | TableColumn[] | [] | 列配置 |
| `displayColumns` | string[] \| undefined | undefined | 实际显示的列，按 colKey 的顺序渲染；传入后表格只渲染这些列 |
| `defaultDisplayColumns` | string[] \| undefined | undefined | 实际显示的列默认值，非受控场景生效 |
| `columnController` | TableColumnController \| undefined | undefined | 列控制器配置：传入（非空对象）后表格按 `placement` 在顶部 / 底部渲染「列配置」触发按钮，点击打开列勾选弹层； 弹层里勾选显示列、确认后写入 `displayColumns` 链路。未传时不渲染任何按钮、也不能打开弹层。 |
| `columnControllerVisible` | boolean \| undefined | undefined | 受控的列控制器弹层显隐；传入后由外部决定开关，与 `(columnControllerVisibleChange)` 成对使用 |
| `defaultColumnControllerVisible` | boolean | false | 列控制器弹层默认显隐（非受控），仅初始生效 |
| `rowKey` | string | 'id' | 行唯一标识字段 |
| `bordered` | boolean | false | 是否显示边框 |
| `stripe` | boolean | false | 是否显示斑马纹 |
| `hover` | boolean | true | 鼠标悬停高亮行 |
| `size` | TableSize | 'medium' | 表格尺寸 |
| `verticalAlign` | TableVerticalAlign | 'middle' | 单元格垂直对齐 |
| `tableLayout` | TableLayout | 'fixed' | 表格布局方式 |
| `showHeader` | boolean | true | 是否显示表头 |
| `loading` | boolean | false | 是否显示加载态 |
| `loadingText` | string \| undefined | '加载。 | 加载提示文字 |
| `empty` | string \| undefined | '暂无数据' | 空数据提示文案 |
| `height` | string \| number \| undefined | undefined | 表格高度，超出后内部滚动 |
| `maxHeight` | string \| number \| undefined | undefined | 表格最大高度，超出后内部滚动 |
| `sort` | TableSort \| undefined | undefined | 受控排序，传入后表格不再本地排序 |
| `defaultSort` | TableSort \| undefined | undefined | 默认排序，仅初始生效 |
| `multipleSort` | boolean | false | 是否支持多列排序 |
| `filterValue` | TableFilterValue \| undefined | undefined | 受控筛选值，传入后表格不再自己记录筛选状态 |
| `defaultFilterValue` | TableFilterValue \| undefined | undefined | 默认筛选值，仅初始生效 |
| `filterRow` | Content \| null \| undefined | undefined | 筛选结果行：有生效筛选值时在表体第一行渲染，默认内容是筛选结果文案 + 清空筛选按钮； 传入字符串或模板可替换默认内容，传 `null` 隐藏整行（不传时按默认内容渲染）。 |
| `filterIcon` | TableFilterIcon \| undefined | undefined | 自定义筛选图标（上下文 `{ col, colIndex }`）；未传时回退 `table.filterIcon`，再回退内置漏斗图标。只在列配置了 `filter` 时渲染。 |
| `sortIcon` | TableSortIcon \| undefined | undefined | 自定义排序图标（模板上下文 `{ direction, col }`，升序 / 降序各渲染一次）；缺省是内置 chevron。 |
| `hideSortTips` | boolean | false | 是否隐藏排序图标的提示文案（点击升序 / 点击降序 / 点击取消排序） |
| `showSortColumnBgColor` | boolean | false | 排序后是否给该列加背景色（vendor 的 `t-table__sort-column`） |
| `asyncLoading` | TableAsyncLoading | undefined | 表尾异步加载区域：`'loading'` 显示加载中，`'load-more'` 显示可点击的「点击加载更多」，也可传字符串 / 模板自定义内容；`undefined` 不渲染。 |
| `selectedRowKeys` | Array<string \| number> \| undefined | undefined | 受控的选中行 key，传入后表格不再自己记录选中状态 |
| `defaultSelectedRowKeys` | Array<string \| number> \| undefined | undefined | 默认选中的行 key，仅初始生效 |
| `indeterminateSelectedRowKeys` | Array<string \| number> | [] | 半选状态的行 key，用于表格外部控制半选 |
| `rowSelectionAllowUncheck` | boolean | false | 单选时是否允许再次点击取消选中 |
| `rowSelectionType` | TableRowSelectionType \| undefined | undefined | 行选择器类型，覆盖列上 type 的渲染 |
| `selectOnRowClick` | boolean | false | 点击行时选中该行 |
| `expandedRowKeys` | Array<string \| number> \| undefined | undefined | 受控的展开行 key，传入后表格不再自己记录展开状态 |
| `defaultExpandedRowKeys` | Array<string \| number> \| undefined | undefined | 默认展开的行 key，仅初始生效 |
| `expandOnRowClick` | boolean | false | 点击行时展开 / 收起该行 |
| `expandIcon` | boolean | true | 是否显示展开图标列 |
| `expandedRow` | TableExpandedRowContent \| undefined | undefined | 展开行内容，支持字符串与模板；传函数时按行返回内容 |
| `pagination` | TablePagination \| undefined | undefined | 分页配置，传入后表格底部显示分页；数据超过一页且未开启 disableDataPage 时自动本地分页。 |
| `reserveSelectedRowOnPaginate` | boolean | true | 翻页时是否保留已选中的行 |
| `disableDataPage` | boolean | false | 关闭本地分页，只显示分页器并把翻页事件交给使用方（服务端分页。 |
| `rowspanAndColspan` | ((params: TableRowspanParams) => TableRowspan \| undefined) \| undefined | undefined | 合并单元格回调，返回 `{ rowspan, colspan }` 与相邻单元格合并 |
| `scroll` | TableScroll \| undefined | undefined | 虚拟滚动配置，`type: 'virtual'` 且行数超过 `threshold` 时只渲染可视区域的行 |
| `attach` | PopupAttachNode | undefined | 筛选弹层的挂载节点：同一文档中的元素、选择器或返回节点的函数；缺省挂到 body 的 CDK 容器。 与 `TPopup` 的 `attach` 同一套取值与回退规则（无节点视为弹层外部）。 |
| `lazyLoad` | boolean | false | 整个表格元素的懒加载：首屏先渲染空容器，滚动进入可视区域后再渲染表格内容。 与行级虚拟滚动不同——虚拟滚动只管行窗口，`lazyLoad` 决定「表格要不要渲染」。 依赖 IntersectionObserver；不支持时直接渲染（不会清空已显示的表格）。 |
| `resizable` | boolean | false | 是否允许拖拽表头调整列宽，单列可以用 `resizable: false` 关闭 |
| `tree` | TableTreeConfig \| undefined | undefined | 树形配置：传入后 `data` 按 `childrenKey`（默认 `children`）当树处理，未展开的父节点的子孙不渲染。 展开只改变可见行集合，不修改原数据；与既有能力的交叉： 分页对「扁平化后的可见行」生效、虚拟滚动先扁平再窗口化（行高不变）、 行选择在 `checkStrictly=false`（默认）时父勾选级联子孙 / 子全选回写父选中、`true` 时互不影响、 展开行详情（`expandedRow`）与树展开互不干扰（两套 key 分开）。本地排序只作用在顶层数据，保持父子结构。 |
| `expandedTreeNodes` | TableRowValue[] \| undefined | undefined | 受控的展开节点 key，传入后表格不再自己记录展开状态；与 `(expandedTreeNodesChange)` 成对使用。 |
| `defaultExpandedTreeNodes` | TableRowValue[] \| undefined | undefined | 默认展开的节点 key，仅初始生效；`tree.defaultExpandAll` 在未传本值且非受控时展开全部父节点。 |
| `treeExpandAndFoldIcon` | TableTreeExpandIcon \| undefined | undefined | 树形展开 / 收起图标：字符串、模板或按 `{ type, row }` 返回内容的函数；缺省用内置加减方块图标。 |
| `activeRowKeys` | Array<string \| number> \| undefined | undefined | 受控的高亮行 key，传入后表格不再自己记录高亮行 |
| `defaultActiveRowKeys` | Array<string \| number> \| undefined | undefined | 默认高亮行 key，仅初始生效 |
| `activeRowType` | TableActiveRowType \| undefined | undefined | 键盘操作的高亮模式，`single` 单行、`multiple` 多行 |
| `disableSpaceInactiveRow` | boolean | false | 空格键是否禁用取消高亮行 |
| `keyboardRowHover` | boolean | false | 键盘移动时是否显示行悬停高亮 |
| `topContent` | Content | undefined | 表格顶部内容，渲染在表格内容之上 |
| `bottomContent` | Content | undefined | 表格底部内容，渲染在分页之上 |
| `firstFullRow` | Content | undefined | 表头下方的整行内容 |
| `lastFullRow` | Content | undefined | 表尾上方的整行内容 |
| `cellEmptyContent` | TableCellEmptyContent | undefined | 单元格内容为空时的占位，支持回调按单元格取值 |
| `footData` | TableRow[] | [] | 表尾数据，渲染在 `tfoot` 里 |
| `footerSummary` | Content | undefined | 表尾整行总结内容，与 `footData` 二选一 |
| `rowspanAndColspanInFooter` | ((params: TableRowspanParams) => TableRowspan \| undefined) \| undefined | undefined | 表尾单元格合并回调 |
| `fixedRows` | number[] | [] | 固定行数，`[顶部固定行数, 底部固定行数]`，固定行不随内容滚动 |
| `rowAttributes` | TableRowAttributes \| undefined | undefined | 行属性，支持对象、回调或它们的数组，`class` / `style` 会被合并 |
| `rowClassName` | TableRowClassName \| undefined | undefined | 行类名，支持字符串、回调、按行下标或行 key 取值的映射、以及它们的数组 |
| `tableContentWidth` | string \| number \| undefined | undefined | 表格内容宽度，超过容器宽度时出现横向滚动条 |
| `loadingProps` | TableLoadingProps \| undefined | undefined | 加载状态配置，可覆盖文案、图标与遮罩 |
| `locale` | TableLocale \| undefined | undefined | 语言配置，传入的字段优先于同名属性（如 `empty`、`loadingText`、`size`） |
| `headerAffixedTop` | boolean \| TableAffixProps | false | 表头吸顶，表格滚出可视区后表头固定在容器顶部；传对象可配置 `offsetTop` / `zIndex` / `container` |
| `headerAffixProps` | TableAffixProps \| undefined | undefined | 表头吸顶的附加配置，优先于 `headerAffixedTop` 里的对象 |
| `footerAffixedBottom` | boolean \| TableAffixProps | false | 表尾吸底，表格滚出可视区后表尾固定在容器底部 |
| `footerAffixProps` | TableAffixProps \| undefined | undefined | 表尾吸底的附加配置，优先于 `footerAffixedBottom` 里的对象 |
| `paginationAffixedBottom` | boolean \| TableAffixProps \| undefined | undefined | 分页吸底，分页器滚出可视区后固定在容器底部 |
| `horizontalScrollAffixedBottom` | boolean \| TableAffixProps \| undefined | undefined | 横向滚动条吸底，表格较宽时在容器底部固定一条横向滚动条 |

**已实现事件**

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `displayColumnsChange` | string[] | 显示列变化：点列控制器「确认」时发出，载荷是写入后的显示列 key 列表 |
| `columnControllerVisibleChange` | TableColumnControllerVisibleChangeEvent | 列控制器弹层显隐变化：点触发按钮（`open`）、确认（`confirm`）、取消 / 关闭按钮 / 遮罩 / Esc（`cancel`）时发出 |
| `columnChange` | TableColumnChangeEvent | 列变化：列控制器弹层里勾选 / 取消勾选显示列（含分组全选）时发出，上下文 `{ columns, currentColumn, type, e }` |
| `sortChange` | TableSort \| undefined | 排序变化 |
| `filterChange` | TableFilterChangeEvent | 筛选变化，表格本身不改变数据，需要在使用方自行过滤 |
| `asyncLoadingClick` | TableAsyncLoadingClickEvent | 异步加载区域被点击（只在 `'loading'` / `'load-more'` 状态时触发） |
| `selectChange` | TableSelectChangeEvent | 选中行变化 |
| `expandChange` | TableExpandChangeEvent | 展开行变化 |
| `pageChange` | TablePageChangeEvent | 分页变化，携带新一页的数据 |
| `expandedTreeNodesChange` | TableExpandedTreeNodesChangeEvent | 展开节点变化，载荷把上游的两个参数合并成一个对象： `{ expandedTreeNodes, row, rowIndex, rowState, type, trigger }`。 |
| `treeExpandChange` | TableTreeExpandChangeEvent | 树形展开 / 收起事件 |
| `columnResizeChange` | TableColumnResizeEvent | 列宽拖拽结束，携带拖拽后的列宽 |
| `activeChange` | TableActiveChangeEvent | 高亮行变化 |
| `activeRowAction` | TableActiveRowActionEvent | 键盘操作高亮行时的动作 |
| `rowClick` | TableRowEventContext | 点击行 |
| `rowDblclick` | TableRowEventContext | 双击行 |
| `rowMousedown` | TableRowEventContext | 行内按下鼠标 |
| `rowMouseup` | TableRowEventContext | 行内松开鼠标 |
| `rowMouseenter` | TableRowEventContext | 鼠标进入行 |
| `rowMouseleave` | TableRowEventContext | 鼠标离开行 |
| `rowMouseover` | TableRowEventContext | 鼠标在行内移动 |
| `cellClick` | TableCellClickEvent | 点击单元格 |
| `scrollChange` | TableScrollEvent | 表格滚动 |
| `scrollXChange` | TableScrollEvent | 表格横向滚动 |
| `scrollYChange` | TableScrollEvent | 表格纵向滚动 |

**未实现（深度债）**

| 上游属性 | 类别 | 原因 |
| --- | --- | --- |
| `beforeDragSort` | D1 表格与选择线 | [D1] 拖拽排序未实现，缺少拖拽前的拦截回调 |
| `dragSort` | D1 表格与选择线 | [D1] 行拖拽排序未实现，缺少 sortablejs 等价的拖拽交互与落点计算 |
| `dragSortOptions` | D1 表格与选择线 | [D1] 行拖拽排序未实现，因此没有拖拽参数透传 |
| `editableCellState` | D1 表格与选择线 | [D1] 可编辑单元格未实现，缺少按单元格决定编辑态的能力 |
| `editableRowKeys` | D1 表格与选择线 | [D1] 可编辑行未实现，没有受控的编辑行 key |
| `onAbnormalDragSort` | D1 表格与选择线 | [D1] 拖拽排序未实现，没有排序校验 / 异常回滚事件 |
| `onActiveChange` | Angular 惯用映射 | Angular 用 (activeChange) 输出 |
| `onActiveRowAction` | Angular 惯用映射 | Angular 用 (activeRowAction) 输出 |
| `onAsyncLoadingClick` | Angular 惯用映射 | Angular 用 (asyncLoadingClick) 输出（只在 asyncLoading 为 loading / load-more 时发出 { status }） |
| `onCellClick` | Angular 惯用映射 | Angular 用 (cellClick) 输出 |
| `onChange` | Angular 惯用映射 | Angular 用 (sortChange) / (filterChange) / (pageChange) 三个输出按来源拆分 |
| `onColumnChange` | Angular 惯用映射 | Angular 用 (columnChange) 输出，上下文 { columns, currentColumn, type, e }；在列控制器弹层里勾选 / 取消勾选显示列（含分组全选）时发出 |
| `onColumnControllerVisibleChange` | Angular 惯用映射 | Angular 用 (columnControllerVisibleChange) 输出，单载荷合并上游的 visible 与 context：{ visible, trigger: open \| confirm \| cancel } |
| `onColumnResizeChange` | Angular 惯用映射 | Angular 用 (columnResizeChange) 输出 |
| `onDataChange` | Angular 惯用映射 | Angular 用 (sortChange) 输出（本地数据变化由排序驱动；分页 / 筛选另有 (pageChange) / (filterChange)） |
| `onDisplayColumnsChange` | Angular 惯用映射 | Angular 用 (displayColumnsChange) 输出；点列控制器「确认」把勾选写入显示列时发出，非受控时同时更新内部显示列 |
| `onDragSort` | D1 表格与选择线 | [D1] 拖拽排序未实现，没有拖拽排序完成事件 |
| `onExpandChange` | Angular 惯用映射 | Angular 用 (expandChange) 输出 |
| `onExpandedTreeNodesChange` | Angular 惯用映射 | Angular 用 (expandedTreeNodesChange) 输出，单载荷合并了上游的 expandedTreeNodes 与 options |
| `onFilterChange` | Angular 惯用映射 | Angular 用 (filterChange) 输出 |
| `onPageChange` | Angular 惯用映射 | Angular 用 (pageChange) 输出 |
| `onRowClick` | Angular 惯用映射 | Angular 用 (rowClick) 输出 |
| `onRowDblclick` | Angular 惯用映射 | Angular 用 (rowDblclick) 输出 |
| `onRowEdit` | D1 表格与选择线 | [D1] 行编辑未实现，没有编辑提交事件 |
| `onRowMousedown` | Angular 惯用映射 | Angular 用 (rowMousedown) 输出 |
| `onRowMouseenter` | Angular 惯用映射 | Angular 用 (rowMouseenter) 输出 |
| `onRowMouseleave` | Angular 惯用映射 | Angular 用 (rowMouseleave) 输出 |
| `onRowMouseover` | Angular 惯用映射 | Angular 用 (rowMouseover) 输出 |
| `onRowMouseup` | Angular 惯用映射 | Angular 用 (rowMouseup) 输出 |
| `onRowValidate` | D1 表格与选择线 | [D1] 行编辑未实现，没有行级校验事件 |
| `onScroll` | Angular 惯用映射 | Angular 用 (scrollChange) 输出 |
| `onScrollX` | Angular 惯用映射 | Angular 用 (scrollXChange) 输出 |
| `onScrollY` | Angular 惯用映射 | Angular 用 (scrollYChange) 输出 |
| `onSelectChange` | Angular 惯用映射 | Angular 用 (selectChange) 输出 |
| `onSortChange` | Angular 惯用映射 | Angular 用 (sortChange) 输出 |
| `onTreeExpandChange` | Angular 惯用映射 | Angular 用 (treeExpandChange) 输出 |
| `onValidate` | D1 表格与选择线 | [D1] 行编辑未实现，没有列级校验事件 |
| `sortOnRowDraggable` | D1 表格与选择线 | [D1] 拖拽排序未实现，无法支持「拖拽即排序」 |

## 文档示例

- `packages/docs/src/app/docs/table/demos/table-active-row.ts`
- `packages/docs/src/app/docs/table/demos/table-affix.ts`
- `packages/docs/src/app/docs/table/demos/table-async-loading.ts`
- `packages/docs/src/app/docs/table/demos/table-attach.ts`
- `packages/docs/src/app/docs/table/demos/table-basic.ts`
- `packages/docs/src/app/docs/table/demos/table-cell.ts`
- `packages/docs/src/app/docs/table/demos/table-column-controller.ts`
- `packages/docs/src/app/docs/table/demos/table-config.ts`
- `packages/docs/src/app/docs/table/demos/table-custom-row.ts`
- `packages/docs/src/app/docs/table/demos/table-display-columns.ts`
- `packages/docs/src/app/docs/table/demos/table-expand-click.ts`
- `packages/docs/src/app/docs/table/demos/table-expand.ts`
- `packages/docs/src/app/docs/table/demos/table-filter-row.ts`
- `packages/docs/src/app/docs/table/demos/table-filter.ts`
- `packages/docs/src/app/docs/table/demos/table-fixed.ts`
- `packages/docs/src/app/docs/table/demos/table-footer.ts`
- `packages/docs/src/app/docs/table/demos/table-full-row.ts`
- `packages/docs/src/app/docs/table/demos/table-group-header.ts`
- `packages/docs/src/app/docs/table/demos/table-lazy-load.ts`
- `packages/docs/src/app/docs/table/demos/table-merge.ts`
- `packages/docs/src/app/docs/table/demos/table-pagination.ts`
- `packages/docs/src/app/docs/table/demos/table-resizable.ts`
- `packages/docs/src/app/docs/table/demos/table-select-click.ts`
- `packages/docs/src/app/docs/table/demos/table-select.ts`
- `packages/docs/src/app/docs/table/demos/table-size.ts`
- `packages/docs/src/app/docs/table/demos/table-sort.ts`
- `packages/docs/src/app/docs/table/demos/table-state.ts`
- `packages/docs/src/app/docs/table/demos/table-style.ts`
- `packages/docs/src/app/docs/table/demos/table-tree-select.ts`
- `packages/docs/src/app/docs/table/demos/table-tree.ts`
- `packages/docs/src/app/docs/table/demos/table-virtual.ts`
