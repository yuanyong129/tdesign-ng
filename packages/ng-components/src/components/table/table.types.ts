import type { Content } from '../../_utils/content';
import type { TemplateRef } from '@angular/core';
import type { ButtonShape, ButtonSize, ButtonTheme, ButtonVariant } from '../button/button.types';
import type { DialogAttachNode, DialogPlacement, DialogTheme } from '../dialog/dialog.types';
import type {
  PageInfo,
  PaginationEllipsisMode,
  PaginationPageSizeOptions,
  PaginationSize,
  PaginationTheme,
} from '../pagination';
import type { FormRule, FormValidateResult } from '../form/form.types';

/** 行数据：任意对象，默认按键取值。 */
export type TableRow = Record<string, any>;

/** 单元格对齐方式。 */
export const TABLE_ALIGNS = ['left', 'center', 'right'] as const;

export type TableAlign = (typeof TABLE_ALIGNS)[number];

/** 表格尺寸。 */
export const TABLE_SIZES = ['small', 'medium', 'large'] as const;

export type TableSize = (typeof TABLE_SIZES)[number];

/** 单元格垂直对齐。 */
export const TABLE_VERTICAL_ALIGNS = ['top', 'middle', 'bottom'] as const;

export type TableVerticalAlign = (typeof TABLE_VERTICAL_ALIGNS)[number];

/** 表格布局方式，fixed 时按列宽分配。 */
export const TABLE_LAYOUTS = ['auto', 'fixed'] as const;

export type TableLayout = (typeof TABLE_LAYOUTS)[number];

/** 排序触发方式。 */
export const TABLE_SORT_TYPES = ['all', 'asc', 'desc'] as const;

export type TableSortType = (typeof TABLE_SORT_TYPES)[number];

/** 筛选控件类型，与 TDesign 的 FilterType 一致。 */
export const TABLE_FILTER_TYPES = ['input', 'single', 'multiple'] as const;

export type TableFilterType = (typeof TABLE_FILTER_TYPES)[number];

/** 筛选项，与 TDesign 的 OptionData 对齐。 */
export interface TableFilterOption {
  /** 展示文字 */
  label?: string;
  /** 选项值 */
  value: string | number;
  /** 是否禁用 */
  disabled?: boolean;
}

/** 列筛选配置，与 TDesign 的 TableColumnFilter 对齐。 */
export interface TableColumnFilter {
  /** 筛选列表，`single` / `multiple` 时生效 */
  list?: TableFilterOption[];
  /** 筛选控件类型 */
  type?: TableFilterType;
  /** 是否显示「重置」「确定」按钮，开启后点击确定才提交 */
  showConfirmAndReset?: boolean;
  /** 重置时使用的值 */
  resetValue?: unknown;
  /** 筛选结果行里该列条件的展示名，缺省用列标题 */
  label?: string | ((col: TableColumn) => string);
}

/** 筛选值：colKey → 该列的筛选值。 */
export type TableFilterValue = Record<string, unknown>;

/** 筛选变化上下文，与 TDesign 的 TableFilterChangeContext 对齐。 */
export interface TableFilterChangeContext<T extends TableRow = TableRow> {
  /** 触发的列；整表清空（`trigger === 'clear'`）时没有具体列 */
  col?: TableColumn<T>;
  /** 触发方式 */
  trigger: 'filter-change' | 'confirm' | 'reset' | 'clear';
}

/** 筛选变化事件。 */
export interface TableFilterChangeEvent<T extends TableRow = TableRow> {
  /** 完整筛选值，可直接用于过滤数据 */
  filterValue: TableFilterValue;
  /** 当前列的筛选值；整表清空时为 undefined */
  value: unknown;
  /** 触发的列；整表清空（`trigger === 'clear'`）时为 undefined */
  col?: TableColumn<T>;
  /** 触发方式 */
  trigger: TableFilterChangeContext['trigger'];
}

/** 单列排序信息，与 TDesign 的 SortInfo 一致。 */
export interface TableSortInfo {
  sortBy: string;
  descending: boolean;
}

/** 排序信息：单列或多列。 */
export type TableSort = TableSortInfo | TableSortInfo[];

/** 单元格渲染上下文。 */
export interface TableCellContext<T extends TableRow = TableRow> {
  /** 当前行数据 */
  row: T;
  /** 行下标 */
  rowIndex: number;
  /** 当前列配置 */
  col: TableColumn<T>;
  /** 列下标 */
  colIndex: number;
  /** 按 `colKey` 取到的原始值 */
  value: unknown;
}

/** 行选择类型：单选 / 多选。 */
export const TABLE_ROW_SELECTION_TYPES = ['single', 'multiple'] as const;

export type TableRowSelectionType = (typeof TABLE_ROW_SELECTION_TYPES)[number];

/** 选中行变化事件，字段与 TDesign 的 SelectOptions 对齐。 */
export interface TableSelectChangeEvent<T extends TableRow = TableRow> {
  /** 选中行的 key 列表 */
  selectedRowKeys: Array<string | number>;
  /** 选中行的数据 */
  selectedRowData: T[];
  /** 本次是选中还是取消选中 */
  type: 'check' | 'uncheck';
  /** 本次操作的行 key */
  currentRowKey?: string | number;
  /** 本次操作的行数据 */
  currentRowData?: T;
}

/** 展开行变化事件，字段与 TDesign 的 ExpandOptions 对齐。 */
export interface TableExpandChangeEvent<T extends TableRow = TableRow> {
  /** 展开行的 key 列表 */
  expandedRowKeys: Array<string | number>;
  /** 展开行的数据 */
  expandedRowData: T[];
  /** 本次操作的行数据 */
  currentRowData?: T;
}

/** 展开行模板上下文。 */
export interface TableExpandedRowContext<T extends TableRow = TableRow> {
  /** 当前行数据 */
  row: T;
  /** 行下标 */
  rowIndex: number;
}

/** 固定列位置。 */
export const TABLE_COLUMN_FIXED = ['left', 'right'] as const;

export type TableColumnFixed = (typeof TABLE_COLUMN_FIXED)[number];

/**
 * 表格分页配置，字段与 TDesign 的 PaginationProps 对齐。
 *
 * 不传 `total` 时用 `data.length`；`current` / `pageSize` 传入即受控。
 */
export interface TablePagination {
  /** 当前页，传入即受控 */
  current?: number;
  /** 每页条数，传入即受控 */
  pageSize?: number;
  /** 默认当前页，非受控时生效 */
  defaultCurrent?: number;
  /** 默认每页条数，非受控时生效 */
  defaultPageSize?: number;
  /** 数据总条数，不传时用 data.length */
  total?: number;
  /** 每页条数选项 */
  pageSizeOptions?: PaginationPageSizeOptions;
  /** 是否显示每页条数选择器 */
  showPageSize?: boolean;
  /** 是否显示跳页器 */
  showJumper?: boolean;
  /** 是否显示总条数 */
  totalContent?: string | boolean;
  /** 是否显示首页 / 尾页按钮 */
  showFirstAndLastPageBtn?: boolean;
  /** 是否显示上一页 / 下一页按钮 */
  showPreviousAndNextBtn?: boolean;
  /** 是否显示页码 */
  showPageNumber?: boolean;
  /** 最多显示多少个页码 */
  maxPageBtn?: number;
  /** 折叠时最多显示多少个页码 */
  foldedMaxPageBtn?: number;
  /** 省略号出现的位置 */
  pageEllipsisMode?: PaginationEllipsisMode;
  /** 分页尺寸 */
  size?: PaginationSize;
  /** 分页形态 */
  theme?: PaginationTheme;
  /** 是否禁用分页 */
  disabled?: boolean;
}

/** 分页变化事件。 */
export interface TablePageChangeEvent<T extends TableRow = TableRow> {
  /** 分页信息 */
  pageInfo: PageInfo;
  /** 新一页的数据（本地分页时已切好） */
  dataSource: T[];
}

/** 合并单元格：返回的 span 会与相邻单元格合并。 */
export interface TableRowspan {
  /** 横向合并的列数 */
  colspan?: number;
  /** 纵向合并的行数 */
  rowspan?: number;
}

/** 合并单元格回调参数。 */
export interface TableRowspanParams<T extends TableRow = TableRow> {
  /** 当前行数据 */
  row: T;
  /** 当前列 */
  col: TableColumn<T>;
  /** 当前行下标 */
  rowIndex: number;
  /** 当前列下标 */
  colIndex: number;
}

/**
 * 虚拟滚动配置，字段与 TDesign 的 TScroll 对齐。
 *
 * 只有 `type: 'virtual'` 且行数超过 `threshold` 时才启用虚拟滚动。
 */
export interface TableScroll {
  /** 滚动类型，`virtual` 为虚拟滚动 */
  type?: 'virtual' | 'lazy';
  /** 行高，用于计算可视区域与占位高度，默认 47 */
  rowHeight?: number;
  /** 可视区域上下各多渲染几条，默认 10 */
  bufferSize?: number;
  /** 超过多少行才启用虚拟滚动，默认 100 */
  threshold?: number;
  /** 行高是否固定。固定行高时不再逐行测量，性能更好 */
  isFixedRowHeight?: boolean;
}

/** 列配置，字段名与 TDesign 的 BaseTableCol 对齐。 */
export interface TableColumn<T extends TableRow = TableRow> {
  /** 列唯一标识，同时作为取值字段名 */
  colKey: string;
  /** 表头文字 */
  title?: string;
  /** 列宽 */
  width?: string | number;
  /** 最小列宽 */
  minWidth?: string | number;
  /** 单元格对齐 */
  align?: TableAlign;
  /** 是否省略超出内容 */
  ellipsis?: boolean;
  /** 固定列位置，固定列需要同时声明宽度，否则横向滚动时无法计算偏移 */
  fixed?: TableColumnFixed;
  /** 列类型，`single` / `multiple` 时该列渲染为行选择列，宽度默认 64 */
  type?: TableRowSelectionType;
  /** 自定义单元格文本 */
  cell?: (context: TableCellContext<T>) => string;
  /** 表尾单元格内容，`footData` 的行按列取它，未声明时取行数据同名字段 */
  foot?: TableFootCellContent<T>;
  /** 列附加类名 */
  className?: string;
  /** 是否可排序，函数形式为自定义比较器 */
  sorter?: boolean | ((a: T, b: T) => number);
  /** 排序触发方式，默认 asc → desc → 取消 */
  sortType?: TableSortType;
  /** 列筛选配置 */
  filter?: TableColumnFilter;
  /** 可编辑单元格配置；配置了 `component` 后该列按可编辑单元格渲染 */
  edit?: TableEditableCellConfig<T>;
  /** 子列，声明后该列成为多级表头的分组列，子列按层级渲染 */
  children?: TableColumn<T>[];
  /** 该列是否允许拖拽调整宽度，`false` 时不出现拖拽手柄 */
  resizable?: boolean;
  /** 拖拽调整宽度时的最小 / 最大宽度 */
  resize?: TableColumnResizeConfig;
}

/** 列宽拖拽的宽窄限制。 */
export interface TableColumnResizeConfig {
  /** 最小宽度，默认 80 */
  minWidth: number;
  /** 最大宽度，默认 600 */
  maxWidth: number;
}

/** 列宽拖拽结束事件。 */
export interface TableColumnResizeEvent {
  /** 拖拽后的列宽，colKey → px */
  columnsWidth: Record<string, number>;
}

/** 多级表头的一格：列本身 + 合并信息。 */
export interface TableHeaderCell<T extends TableRow = TableRow> {
  /** 该格对应的列 */
  col: TableColumn<T>;
  /** 横向合并的叶子列数 */
  colspan: number;
  /** 纵向合并的表头行数 */
  rowspan: number;
}

/** 键盘操作下行高亮的模式，与 TDesign 的 `activeRowType` 一致。 */
export const TABLE_ACTIVE_ROW_TYPES = ['single', 'multiple'] as const;

export type TableActiveRowType = (typeof TABLE_ACTIVE_ROW_TYPES)[number];

/** 高亮行列表里的一项。 */
export interface TableActiveRowItem<T extends TableRow = TableRow> {
  /** 行数据 */
  row: T;
  /** 行下标 */
  rowIndex: number;
}

/** 高亮行变化事件，字段与 TDesign 的 `onActiveChange` 对齐。 */
export interface TableActiveChangeEvent<T extends TableRow = TableRow> {
  /** 高亮行的 key 列表 */
  activeRowKeys: Array<string | number>;
  /** 高亮行的数据 */
  activeRowList: Array<TableActiveRowItem<T>>;
  /** 本次操作的行数据 */
  currentRowData?: T;
  /** 本次是高亮还是取消高亮 */
  type: 'active' | 'inactive';
}

/** 键盘操作高亮行时的动作，与 TDesign 的 `ActiveRowAction` 一致。 */
export const TABLE_ACTIVE_ROW_ACTIONS = [
  'shift-area-selection',
  'space-one-selection',
  'clear',
  'select-all',
] as const;

export type TableActiveRowAction = (typeof TABLE_ACTIVE_ROW_ACTIONS)[number];

/** 键盘操作高亮行事件。 */
export interface TableActiveRowActionEvent<T extends TableRow = TableRow> {
  /** 本次动作 */
  action: TableActiveRowAction;
  /** 当前高亮行列表 */
  activeRowList: Array<TableActiveRowItem<T>>;
}

/** 行事件上下文，字段与 TDesign 的 `onRowClick` 等对齐。 */
export interface TableRowEventContext<T extends TableRow = TableRow> {
  /** 行数据 */
  row: T;
  /** 行下标 */
  index: number;
  /** 原生事件 */
  e: Event;
}

/** 单元格点击事件上下文，字段与 TDesign 的 `onCellClick` 对齐。 */
export interface TableCellClickEvent<T extends TableRow = TableRow> {
  /** 行数据 */
  row: T;
  /** 列配置 */
  col: TableColumn<T>;
  /** 行下标 */
  rowIndex: number;
  /** 列下标 */
  colIndex: number;
  /** 原生事件 */
  e: Event;
}

/** 滚动事件上下文，字段与 TDesign 的 `onScroll` 等对齐。 */
export interface TableScrollEvent {
  /** 原生事件 */
  e: Event;
}

/** 行类名参数，字段与 TDesign 的 `RowClassNameParams` 对齐。 */
export interface TableRowClassNameParams<T extends TableRow = TableRow> {
  /** 行数据 */
  row: T;
  /** 行下标 */
  rowIndex: number;
  /** 行 key */
  rowKey: string | number;
  /** 行类型，表尾行为 `foot` */
  type?: 'body' | 'foot';
}

/**
 * 行类名。
 *
 * 支持字符串、回调、按「行下标 / 行 key」取值的映射，或它们的数组；
 * 数组内各项依次拼接，与 TDesign 的 `rowClassName` 行为一致。
 */
export type TableRowClassName<T extends TableRow = TableRow> =
  | string
  | ((params: TableRowClassNameParams<T>) => string | undefined)
  | Record<string | number, string | undefined>
  | Array<
      | string
      | ((params: TableRowClassNameParams<T>) => string | undefined)
      | Record<string | number, string | undefined>
    >;

/** 行属性参数，字段与 TDesign 的 `RowAttributesParams` 对齐。 */
export interface TableRowAttributesParams<T extends TableRow = TableRow> {
  /** 行数据 */
  row: T;
  /** 行下标 */
  rowIndex: number;
  /** 行类型，表尾行为 `foot` */
  type: 'body' | 'foot';
}

/** 单个行属性的取值。 */
export type TableRowAttributeValue = string | number | boolean | null | undefined;

/**
 * 一组行属性：属性名 → 取值，`class` / `style` 同样走这里。
 *
 * 取值不做类型限制：Angular 端统一走 `setAttribute` / `classList` / `style`，
 * 数字与布尔会按字符串处理，`undefined` / `null` / `false` 表示移除该属性。
 */
export type TableRowAttributesValue = Record<string, unknown>;

/**
 * 行属性。
 *
 * 支持对象、回调、或它们的数组；数组内各项按顺序合并，与 TDesign 的
 * `formatRowAttributes` 行为一致。
 */
export type TableRowAttributes<T extends TableRow = TableRow> =
  | TableRowAttributesValue
  | ((params: TableRowAttributesParams<T>) => TableRowAttributesValue | undefined)
  | Array<TableRowAttributesValue | ((params: TableRowAttributesParams<T>) => TableRowAttributesValue | undefined)>;

/** 加载状态配置，取 TDesign `LoadingProps` 里表格用得到的那部分。 */
export interface TableLoadingProps {
  /** 加载文案，优先于 `loadingText` / `locale.loadingText` */
  text?: Content;
  /** 加载图标，传 `false` 时不显示图标 */
  indicator?: Content | boolean;
  /** 加载图标尺寸 */
  size?: string;
  /** 是否显示遮罩 */
  showOverlay?: boolean;
}

/**
 * 语言配置，取 TDesign `TableConfig` 里表格用得到的那部分。
 *
 * 传入的字段优先于同名属性，例如 `locale.empty` 覆盖 `empty`。
 */
export interface TableLocale {
  /** 空数据文案 */
  empty?: Content;
  /** 加载中文案 */
  loadingText?: Content;
  /** 加载更多文案（异步加载区域的 load-more） */
  loadingMoreText?: string;
  /** 筛选面板「确定」文案 */
  confirmText?: string;
  /** 筛选面板「重置」文案 */
  resetText?: string;
  /** 筛选结果行文案，支持 `{result}` / `{count}` 占位符 */
  searchResultText?: string;
  /** 清空筛选按钮文案 */
  clearFilterResultButtonText?: string;
  /** 排序提示：点击升序 / 降序 / 取消排序（hideSortTips 为 true 时不显示） */
  sortAscendingOperationText?: string;
  sortDescendingOperationText?: string;
  sortCancelOperationText?: string;
  /** 是否隐藏排序提示 */
  hideSortTips?: boolean;
  /** 列控制器触发按钮文案 */
  columnConfigButtonText?: string;
  /** 列控制器弹层标题 */
  columnConfigTitleText?: string;
  /** 列控制器弹层说明 */
  columnConfigDescriptionText?: string;
  /** 列控制器「全选」文案 */
  selectAllText?: string;
  /** 列控制器「取消」文案 */
  cancelText?: string;
  /** 表格尺寸 */
  size?: TableSize;
}

/**
 * 吸顶 / 吸底配置，字段与 `TAffix` 对齐。
 *
 * `headerAffixedTop` 之类的开关属性传 `true` 时用默认值，传对象时按这里的字段覆盖。
 */
export interface TableAffixProps {
  /** 滚动容器，与 `TAffix` 的 `container` 一致；留空视作窗口 */
  container?: string | HTMLElement | null;
  /** 距离容器顶部的偏移（px） */
  offsetTop?: number | null;
  /** 距离容器底部的偏移（px） */
  offsetBottom?: number | null;
  /** 吸顶 / 吸底时的层级 */
  zIndex?: number;
}

/** 表尾单元格内容。 */
export type TableFootCellContent<T extends TableRow = TableRow> =
  | Content
  | ((context: TableCellContext<T>) => Content);

/** 展开行内容的渲染上下文。 */
export interface TableExpandedRowContext<T extends TableRow = TableRow> {
  row: T;
  rowIndex: number;
}

/** 展开行内容：字符串、模板，或按行返回内容的函数。 */
export type TableExpandedRowContent<T extends TableRow = TableRow> =
  | Content
  | ((context: TableExpandedRowContext<T>) => Content);

/** 树形行的 key。 */
export type TableRowValue = string | number;

/**
 * 树形配置，字段与 TDesign 的 `TableTreeConfig` 对齐。
 *
 * 传入本配置才会把 `data` 当树形数据处理；`data` 里带 `children` 但没有 `tree` 时按普通表格渲染。
 */
export interface TableTreeConfig {
  /** 是否父子选择互不影响，默认 false（父选中级联子、子选中联动父的半选） */
  checkStrictly?: boolean;
  /** 子节点字段名，默认 `children` */
  childrenKey?: string;
  /** 是否默认展开全部父节点，仅非受控且未传默认展开值时生效 */
  defaultExpandAll?: boolean;
  /** 点击行是否展开 / 收起该行，默认 false */
  expandTreeNodeOnClick?: boolean;
  /** 每一层的缩进（px），默认 24 */
  indent?: number;
  /** 展开图标落在第几列，默认在第一个非选择 / 展开列上 */
  treeNodeColumnIndex?: number;
}

/**
 * 树形展开状态，字段名与 TDesign 的 `TableRowState` 对齐。
 *
 * `parent` / `path` 用行数据而不是内部状态对象，避免把内部结构暴露出去。
 */
export interface TableRowState<T extends TableRow = TableRow> {
  /** 行 key */
  id: TableRowValue;
  /** 行数据 */
  row: T;
  /** 当前可见行列表（分页后）中的下标，与行事件里的 rowIndex 一致 */
  rowIndex: number;
  /** 层级，根节点为 0 */
  level: number;
  /** 当前是否展开 */
  expanded: boolean;
  /** 父行数据 */
  parent?: T;
  /** 从根到父级的路径 */
  path: T[];
  /** 直接子节点数量 */
  expandChildrenLength?: number;
  /** 该节点是否禁用选择（来自选择列的 disabled / checkProps） */
  disabled?: boolean;
}

/** 树形展开 / 收起操作的类型。 */
export type TableTreeExpandNodeType = 'expand' | 'fold';

/** 树形展开变化的触发来源（图标 / 行点击）。 */
export type TableTreeExpandTrigger = 'expand-fold-icon' | 'row-click';

/** 树形展开变化的全部触发来源，与 TDesign 的 `TableTreeNodeExpandOptions['trigger']` 对齐。 */
export type TableTreeNodeExpandTrigger =
  | TableTreeExpandTrigger
  | 'default-expand-all'
  | 'expand-all'
  | 'fold-all';

/** 树形展开选项，字段与 TDesign 的 `TableTreeNodeExpandOptions` 对齐。 */
export interface TableTreeNodeExpandOptions<T extends TableRow = TableRow> {
  /** 本次操作的行数据 */
  row: T;
  /** 行下标 */
  rowIndex: number;
  /** 行状态 */
  rowState: TableRowState<T>;
  /** 本次是展开还是收起 */
  type: TableTreeExpandNodeType;
  /** 触发来源 */
  trigger?: TableTreeNodeExpandTrigger;
}

/**
 * 展开节点变化事件。
 *
 * Angular 的输出只有一个载荷，所以把上游 `onExpandedTreeNodesChange(expandedTreeNodes, options)`
 * 的两个参数合并成一个对象：`expandedTreeNodes` 是变化后的完整 key 列表，其余字段同 `options`。
 */
export interface TableExpandedTreeNodesChangeEvent<T extends TableRow = TableRow>
  extends TableTreeNodeExpandOptions<T> {
  /** 变化后的展开 key 列表 */
  expandedTreeNodes: TableRowValue[];
}

/** 树形展开 / 收起事件，字段与 TDesign 的 `TableTreeExpandChangeContext` 对齐。 */
export interface TableTreeExpandChangeEvent<T extends TableRow = TableRow> {
  /** 本次操作的行数据 */
  row: T;
  /** 行下标 */
  rowIndex: number;
  /** 行状态 */
  rowState: TableRowState<T>;
  /** 触发来源 */
  trigger?: TableTreeExpandTrigger;
}

/** 树形展开 / 收起图标的模板上下文。 */
export interface TableTreeExpandIconContext<T extends TableRow = TableRow> {
  /** 上下文：`{ type, row }` */
  $implicit: { type: TableTreeExpandNodeType; row: T };
  /** 本次是展开还是收起 */
  type: TableTreeExpandNodeType;
  /** 当前行数据 */
  row: T;
}

/**
 * 树形展开 / 收起图标：字符串、模板，或按上下文返回内容的函数。
 * 模板上下文为 `TableTreeExpandIconContext`（`type` 区分 expand / fold）。
 */
export type TableTreeExpandIcon<T extends TableRow = TableRow> =
  | Content
  | ((context: TableTreeExpandIconContext<T>) => Content);

/** 筛选图标模板上下文，与 TDesign 的 `filterIcon` TNode 上下文对齐。 */
export interface TableFilterIconContext<T extends TableRow = TableRow> {
  /** 列配置 */
  col: TableColumn<T>;
  /** 列下标 */
  colIndex: number;
}

/** 筛选图标：字符串、模板，或按 `{ col, colIndex }` 返回内容的函数；缺省用内置漏斗图标。 */
export type TableFilterIcon<T extends TableRow = TableRow> =
  | Content
  | ((context: TableFilterIconContext<T>) => Content);

/** 排序图标模板上下文：`direction` 区分升序 / 降序箭头，`$implicit` 同 `direction`。 */
export interface TableSortIconContext<T extends TableRow = TableRow> {
  $implicit: 'asc' | 'desc';
  direction: 'asc' | 'desc';
  /** 列配置 */
  col: TableColumn<T>;
}

/** 排序图标：字符串、模板，或按 `{ direction, col }` 返回内容的函数；缺省用内置 chevron。 */
export type TableSortIcon<T extends TableRow = TableRow> =
  | Content
  | ((context: TableSortIconContext<T>) => Content);

/** 异步加载区域状态：加载中 / 可点击加载更多。 */
export type TableAsyncLoadingStatus = 'loading' | 'load-more';

/**
 * 异步加载区域内容：`'loading'` 显示加载中，`'load-more'` 显示可点击的「点击加载更多」，
 * 其它字符串或模板按自定义内容渲染；`undefined` 不渲染。
 */
export type TableAsyncLoading = TableAsyncLoadingStatus | Content;

/** 异步加载区域点击事件（与 TDesign 的 `onAsyncLoadingClick` 上下文对齐）。 */
export interface TableAsyncLoadingClickEvent {
  /** 点击时的状态 */
  status: TableAsyncLoadingStatus;
}

/** 列分组，字段与 TDesign 的 `TableColumnGroup` 对齐。 */
export interface TableColumnGroup {
  /** 分组名 */
  label: string;
  /** 分组值 */
  value?: string | number;
  /** 分组内包含的列 colKey */
  columns: string[];
}

/** 列控制器触发按钮可覆盖的属性（透传给 TButton 的子集）。 */
export interface TableColumnControllerButtonProps {
  theme?: ButtonTheme;
  variant?: ButtonVariant;
  size?: ButtonSize;
  shape?: ButtonShape;
  disabled?: boolean;
  ghost?: boolean;
}

/** 列控制器复选框组可覆盖的属性（透传给 TCheckboxGroup 的子集）。 */
export interface TableColumnControllerCheckboxProps {
  disabled?: boolean;
  max?: number;
  name?: string;
  readonly?: boolean;
  lazyLoad?: boolean;
  ariaLabel?: string;
  ariaLabelledby?: string;
}

/** 列控制器弹层可覆盖的属性（透传给 TDialog 的子集）。 */
export interface TableColumnControllerDialogProps {
  width?: string | number;
  placement?: DialogPlacement;
  top?: string | number;
  theme?: DialogTheme;
  zIndex?: number;
  attach?: DialogAttachNode;
  closeOnOverlayClick?: boolean;
  closeOnEscKeydown?: boolean;
}

/**
 * 列控制器配置，字段与 TDesign 的 `TableColumnController` 对齐。
 *
 * 传入本配置后表格顶部（或底部，按 `placement`）出现「列配置」按钮，点击打开列勾选弹层。
 */
export interface TableColumnController {
  /** 触发按钮的属性覆盖 */
  buttonProps?: TableColumnControllerButtonProps;
  /** 列复选框组的属性覆盖 */
  checkboxProps?: TableColumnControllerCheckboxProps;
  /** 弹层顶部自定义内容 */
  columnControllerTopContent?: Content;
  /** 弹层底部自定义内容 */
  columnControllerBottomContent?: Content;
  /** 弹层属性覆盖 */
  dialogProps?: TableColumnControllerDialogProps;
  /** 弹层列宽模式：`fixed-width` 固定列宽、`auto-width` 自适应（默认） */
  displayType?: 'fixed-width' | 'auto-width';
  /** 可控制的列字段集合；不在其中的列在列表中禁用，缺省为全部叶子列 */
  fields?: string[];
  /** 列分组；不传时只有一组「全选」 */
  groupColumns?: TableColumnGroup[];
  /** 是否隐藏触发按钮（仍可通过 columnControllerVisible 打开弹层） */
  hideTriggerButton?: boolean;
  /** 触发按钮位置，默认 `top-right` */
  placement?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
}

/**
 * 列控制器显隐变化事件。
 *
 * Angular 的输出只有一个载荷，所以把上游 `onColumnControllerVisibleChange(visible, context)` 的两个参数合并成
 * `{ visible, trigger }`；`trigger` 为 `open`（点触发按钮）/ `confirm`（确认）/ `cancel`（取消、关闭按钮、遮罩、Esc）。
 */
export interface TableColumnControllerVisibleChangeEvent {
  /** 目标显隐状态 */
  visible: boolean;
  /** 触发来源 */
  trigger: 'cancel' | 'confirm' | 'open';
}

/** 列变化事件，字段与 TDesign 的 `PrimaryTableColumnChange` 对齐。 */
export interface TableColumnChangeEvent<T extends TableRow = TableRow> {
  /** 勾选后的列 key 列表 */
  columns?: Array<string | number>;
  /** 本次操作对应的列；全选 / 取消全选时为 undefined */
  currentColumn?: TableColumn<T>;
  /** 本次是勾选还是取消勾选 */
  type?: 'check' | 'uncheck';
  /** 原始事件 */
  e?: Event;
}

/** 行拖拽排序上下文，字段与 TDesign 的 `DragSortContext` 对齐（`e` 为原生拖拽事件）。 */
export interface TableRowDragSortContext<T extends TableRow = TableRow> {
  /** 拖拽前的完整数据 */
  data: T[];
  /** 被拖拽行在数据里的下标 */
  currentIndex: number;
  /** 被拖拽行数据 */
  current: T;
  /** 落点行在数据里的下标 */
  targetIndex: number;
  /** 落点行数据 */
  target: T;
  /** 交换后的新数据（不修改原数组，调用方决定是否写回） */
  newData: T[];
  /** 与 `newData` 相同（对齐上游的 currentData） */
  currentData: T[];
  /** 原生拖拽事件 */
  e: Event;
  /** 拖拽类型：行 */
  sort: 'row';
}

/** 列拖拽排序上下文（`dragSort` 为 `'col'` / `'row-handler-col'` 时触发）。 */
export interface TableColumnDragSortContext {
  /** 拖拽前的顶层列配置 */
  data: TableColumn[];
  /** 被拖拽列的下标 */
  currentIndex: number;
  /** 被拖拽列 */
  current: TableColumn;
  /** 落点列的下标 */
  targetIndex: number;
  /** 落点列 */
  target: TableColumn;
  /** 交换后的新列配置（不修改原数组） */
  newData: TableColumn[];
  /** 与 `newData` 相同 */
  currentData: TableColumn[];
  /** 原生拖拽事件 */
  e: Event;
  /** 拖拽类型：列 */
  sort: 'col';
}

/** 拖拽排序事件载荷：行拖拽与列拖拽用 `sort` 区分。 */
export type TableDragSortContext<T extends TableRow = TableRow> =
  | TableRowDragSortContext<T>
  | TableColumnDragSortContext;

/** 拖拽排序选项：SortableJS 选项里本库原生拖拽能兑现的子集（其余选项忽略）。 */
export interface TableDragSortOptions {
  /** 动画时长（原生拖拽不生效，保留以兼容配置） */
  animation?: number;
  /** 拖拽落位时的占位类名，默认 `t-table__ele--draggable-ghost`（原生拖拽不放占位节点，仅保留配置） */
  ghostClass?: string;
  /** 被拖拽行在拖动期间加的类名，默认 `t-table__ele--draggable-chosen` */
  chosenClass?: string;
  /** 被拖拽行在拖动期间加的类名，默认 `t-table__ele--draggable-dragging` */
  dragClass?: string;
}

/** 拖拽异常上下文，字段与 TDesign 的 `TableAbnormalDragSortContext` 对齐。 */
export interface TableAbnormalDragSortContext {
  /** 错误码 */
  code: number;
  /** 原因说明 */
  reason: string;
}

/** 可编辑单元格的编辑器：内置输入类型或自定义模板。 */
export type TableEditableEditor = 'input' | 'number' | 'select' | 'textarea';

/** 内置编辑器的属性（按编辑器类型取用对应字段，缺省字段不绑定）。 */
export interface TableEditableEditorProps {
  placeholder?: string;
  disabled?: boolean;
  clearable?: boolean;
  /** `select` 的选项 */
  options?: Array<{ label?: string; value: string | number; disabled?: boolean }>;
  /** `number` 的范围与步长 */
  min?: number;
  max?: number;
  step?: number;
  /** `textarea` 自适应高度 */
  autosize?: boolean;
  /** `input` 的最大长度 */
  maxlength?: number;
}

/** 可编辑单元格定位参数，字段与 TDesign 的 `PrimaryTableCellParams` 对齐。 */
export interface TableEditableCellParams<T extends TableRow = TableRow> {
  row: T;
  rowIndex: number;
  col: TableColumn<T>;
  colIndex: number;
}

/** 自定义编辑器模板上下文：`updateEditedCellValue` 用于回写当前单元格的值。 */
export interface TableEditableEditorContext<T extends TableRow = TableRow> {
  $implicit: TableEditableCellParams<T> & {
    value: unknown;
    editedRow: T;
    updateEditedCellValue: (value: unknown) => void;
  };
  row: T;
  rowIndex: number;
  col: TableColumn<T>;
  colIndex: number;
  value: unknown;
  editedRow: T;
  updateEditedCellValue: (value: unknown) => void;
}

/** 编辑结束（保存 / 取消）回调上下文。 */
export interface TableEditableOnEditedContext<T extends TableRow = TableRow>
  extends TableEditableCellParams<T> {
  /** 触发退出的事件名 */
  trigger: string;
  /** 退出时的整行数据（含本次编辑值） */
  newRowData: T;
}

/**
 * 可编辑单元格配置，字段与 TDesign 的 `TableEditableCellConfig` 对齐。
 *
 * 上游的 `component` 是 Vue 组件；本库用内置编辑器名（`input` / `number` / `select` / `textarea`）
 * 或 `TemplateRef` 代替。未实现的子字段：`on`（编辑器事件表）、`abortEditOnEvent`
 * （退出改由 Enter / Esc / 失焦统一处理）。
 */
export interface TableEditableCellConfig<T extends TableRow = TableRow> {
  /** 编辑器：内置 `input` / `number` / `select` / `textarea`，或自定义模板 */
  component?: TableEditableEditor | TemplateRef<TableEditableEditorContext<T>>;
  /** 编辑器属性，可以是函数按单元格返回 */
  props?: TableEditableEditorProps | ((params: TableEditableCellParams<T>) => TableEditableEditorProps);
  /** 校验规则（复用表单的 FormRule 语义） */
  rules?: FormRule[] | ((params: TableEditableCellParams<T>) => FormRule[]);
  /** 是否默认进入编辑态 */
  defaultEditable?: boolean;
  /** 是否保持编辑态（退出编辑后不回到展示态） */
  keepEditMode?: boolean;
  /** 展示态是否显示编辑图标，默认 true */
  showEditIcon?: boolean;
  /**
   * 校验时机（与 TDesign 1.21.1 对齐）：
   * - `'exit'`（默认）：退出编辑（Enter / 失焦离开单元格）时才校验；
   * - `'change'`：每次输入变化即校验（退出编辑时仍会再校验一次）；
   * - `'blur'`：编辑器失焦（focusout）时校验；焦点离开单元格时校验通过后保存退出，未通过留在编辑态；
   *   焦点仍在单元格内或移入弹层（如 select 选项）时只校验不退出。
   */
  validateTrigger?: 'exit' | 'change' | 'blur';
  /** 退出编辑且值有变化时的回调 */
  onEdited?: (context: TableEditableOnEditedContext<T>) => void;
}

/** 行编辑事件，字段与 TDesign 的 `PrimaryTableRowEditContext` 对齐。 */
export interface TableRowEditEvent<T extends TableRow = TableRow> {
  /** 编辑前的行数据（行编辑模式下为工作副本） */
  row: T;
  /** 行下标 */
  rowIndex: number;
  /** 被编辑的列 */
  col: TableColumn<T>;
  /** 列下标 */
  colIndex: number;
  /** 新的单元格值 */
  value: unknown;
  /** 合并本次编辑后的整行数据 */
  editedRow: T;
}

/** 单行校验结果，字段与 TDesign 的 `TableRowValidateResult` 对齐。 */
export interface TableRowValidateResult<T extends TableRow = TableRow> extends TableEditableCellParams<T> {
  /** 校验失败项，空数组表示通过 */
  errorList: FormValidateResult[];
  /** 被校验的值 */
  value: unknown;
}

/** 行校验事件，字段与 TDesign 的 `PrimaryTableRowValidateContext` 对齐。 */
export interface TableRowValidateEvent<T extends TableRow = TableRow> {
  /** 每个被校验单元格的结果 */
  result: TableRowValidateResult<T>[];
  /** `self` 单元格自身触发；`parent` 行级触发 */
  trigger: 'self' | 'parent';
}

/** 表级校验事件，字段与 TDesign 的 `PrimaryTableValidateContext` 对齐。 */
export interface TableValidateEvent {
  /** 单元格 key → 校验失败项（空对象表示通过） */
  result: Record<string, FormValidateResult[]>;
}
