export default {
  upstream: 'table',
  // Table 的 props 分散在基础 / 主表 / 增强表三个接口里：树形（tree）、拖拽排序、列控制器、
  // 可编辑单元格都在 TdEnhancedTableProps / TdPrimaryTableProps 上，只比基础接口会漏统计。
  upstreamInterface: ['TdBaseTableProps', 'TdPrimaryTableProps', 'TdEnhancedTableProps'],
  // 上游 allowResizeColumnWidth 与我们的 resizable 是同一个开关
  renames: { allowResizeColumnWidth: 'resizable' },
  // loadingText 是 Angular 侧的独立文字属性，上游是 loading 的 TNode；
  // sort / defaultSort / filterValue / defaultFilterValue 来自上游 TdPrimaryTableProps（本处对比的是 TdBaseTableProps）；
  // 行选择与展开行的输入同样来自 TdPrimaryTableProps，事件用 (selectChange) / (expandChange) 输出；
  // pagination / disableDataPage 是 TdBaseTableProps 上的属性，已实现，不再列入忽略。
  angularOnly: [
    'loadingText',
    'sort',
    'defaultSort',
    'multipleSort',
    'filterValue',
    'defaultFilterValue',
    'selectedRowKeys',
    'defaultSelectedRowKeys',
    'indeterminateSelectedRowKeys',
    'rowSelectionAllowUncheck',
    'selectOnRowClick',
    'expandedRowKeys',
    'defaultExpandedRowKeys',
    'expandOnRowClick',
    'expandIcon',
    // 下面这些同样来自上游 TdPrimaryTableProps，本配置对比的是 TdBaseTableProps，故记为 Angular 侧属性
    'displayColumns',
    'defaultDisplayColumns',
    'rowSelectionType',
    'reserveSelectedRowOnPaginate',
    'expandedRow',
  ],
  ignoreUpstream: {
    // 吸顶表头 / 吸底表尾 / 吸底分页 / 吸底横向滚动条均已接 TAffix 实现；
    // attach 已透传给筛选弹层（TPopup.attach）；lazyLoad 已按上游语义实现整表可视区懒渲染。
    // 事件：Angular 侧一律用 outputs 表达，不用 Vue 的 onXxx 输入
    'onActiveChange': 'Angular 用 (activeChange) 输出',
    'onActiveRowAction': 'Angular 用 (activeRowAction) 输出',
    'onCellClick': 'Angular 用 (cellClick) 输出',
    'onColumnResizeChange': 'Angular 用 (columnResizeChange) 输出',
    'onPageChange': 'Angular 用 (pageChange) 输出',
    'onRowClick': 'Angular 用 (rowClick) 输出',
    'onRowDblclick': 'Angular 用 (rowDblclick) 输出',
    'onRowMousedown': 'Angular 用 (rowMousedown) 输出',
    'onRowMouseenter': 'Angular 用 (rowMouseenter) 输出',
    'onRowMouseleave': 'Angular 用 (rowMouseleave) 输出',
    'onRowMouseover': 'Angular 用 (rowMouseover) 输出',
    'onRowMouseup': 'Angular 用 (rowMouseup) 输出',
    'onSortChange': 'Angular 用 (sortChange) 输出',
    'onFilterChange': 'Angular 用 (filterChange) 输出',
    'onScroll': 'Angular 用 (scrollChange) 输出',
    'onScrollX': 'Angular 用 (scrollXChange) 输出',
    'onScrollY': 'Angular 用 (scrollYChange) 输出',
  },
};
