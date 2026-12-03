import type { TemplateRef } from '@angular/core';

/** @zh 穿梭框的值类型 @en The value type of the transfer */
export type TransferValue = string | number;

/**
 * @zh 穿梭框数据项，除 `label`/`value`/`disabled` 外可携带任意业务字段
 * @en A transfer data item; arbitrary business fields are preserved
 */
export interface TransferItem {
  /** @zh 显示文本，缺省时展示 `value` @en Display label, falls back to `value` */
  label?: string;
  /** @zh 唯一值（用 `keys.value` 自定义字段时可不填） @en Unique value; optional when `keys.value` maps another field */
  value?: TransferValue;
  /** @zh 是否禁用该项 @en Whether this item is disabled */
  disabled?: boolean;
  /** @zh 子节点，仅 `tree` 模式下参与渲染 @en Child items, only used in `tree` mode */
  children?: TransferItem[];
  [key: string]: any;
}

/**
 * @zh 自定义字段名，默认 label / value / children / disabled，与 Select / Tree 的 keys 写法一致。
 * @en Custom field names; defaults to label / value / children / disabled, same shape as Select / Tree.
 */
export interface TransferKeys {
  /** @zh 文案字段名 @en Field name of the label */
  label?: string;
  /** @zh 值字段名 @en Field name of the value */
  value?: string;
  /** @zh 子节点字段名，仅 `tree` 模式使用 @en Field name of the children, only for `tree` mode */
  children?: string;
  /** @zh 禁用字段名 @en Field name of the disabled flag */
  disabled?: string;
}

/**
 * @zh 逐项复选框配置白名单：只收 `TCheckbox` 真实支持、且不会被穿梭框状态覆盖的字段。
 * `checked` / `indeterminate` / `disabled` / `label` 由穿梭框管理。
 * @en Per-item checkbox option whitelist: only `TCheckbox` fields that do not conflict with
 * transfer-owned state. `checked`, `indeterminate`, `disabled` and `label` are managed by Transfer.
 */
export interface TransferCheckboxProps {
  /** @zh 只读：点击不改变勾选，视觉不是禁用态 @en Readonly: clicks do not change the state and it is not greyed out */
  readonly?: boolean;
  /** @zh 原生 name @en Native name */
  name?: string;
  /** @zh 原生 title @en Native title */
  title?: string;
}

/**
 * @zh 列表内分页配置白名单，只收 `TPagination` 真实支持的字段。
 * 总页数、当前页、每页条数与 `size="small"` / `theme="simple"` 由 Transfer 按列表数据计算。
 * @en Pagination whitelist for the list; only `TPagination` fields. Total, current, page size,
 * `size="small"` and `theme="simple"` are derived by Transfer from the list data.
 */
export interface TransferPagination {
  /** @zh 当前页 @en Current page */
  current?: number;
  /** @zh 默认当前页 @en Default current page */
  defaultCurrent?: number;
  /** @zh 每页条数 @en Page size */
  pageSize?: number;
  /** @zh 默认每页条数 @en Default page size */
  defaultPageSize?: number;
  /** @zh 每页条数选项 @en Page size options */
  pageSizeOptions?: Array<number | { label: string; value: number }>;
  /** @zh 是否显示每页条数选择 @en Show page size selector */
  showPageSize?: boolean;
  /** @zh 是否显示跳页 @en Show jumper */
  showJumper?: boolean;
  /** @zh 是否显示总数 @en Show total content */
  totalContent?: string | boolean;
  /** @zh 每页条数选择器配置 @en Page size selector options */
  selectProps?: { placeholder?: string; size?: 'small' | 'medium' | 'large'; clearable?: boolean };
  /** @zh 是否显示首尾页 @en Show first and last page buttons */
  showFirstAndLastPageBtn?: boolean;
  /** @zh 是否显示上一页/下一页 @en Show previous and next buttons */
  showPreviousAndNextBtn?: boolean;
  /** @zh 是否显示页码 @en Show page numbers */
  showPageNumber?: boolean;
  /** @zh 最多显示页码按钮数 @en Max page buttons */
  maxPageBtn?: number;
  /** @zh 折叠后的最多按钮数 @en Max buttons after folding */
  foldedMaxPageBtn?: number;
  /** @zh 省略号模式 @en Ellipsis mode */
  pageEllipsisMode?: 'mid' | 'both-ends';
  /** @zh 是否禁用分页 @en Disable pagination */
  disabled?: boolean;
}

/**
 * @zh 树形穿梭配置。设置后列表改为树形渲染：嵌套数据 + 展开/折叠 + 父子勾选联动，
 * 勾选值取叶子节点值（与上游 Tree 的默认 `valueMode: onlyLeaf` 一致）。
 * @en Tree transfer options. Once set, lists render as trees with nested data, expand/collapse
 * and parent-child check linkage; checked values are leaf values (upstream Tree default `onlyLeaf`).
 */
export interface TransferTreeProps {
  /** @zh 父子勾选不联动 @en Parent and child checkboxes are unlinked */
  checkStrictly?: boolean;
  /** @zh 默认展开全部父节点 @en Expand all parent nodes by default */
  defaultExpandAll?: boolean;
  /** @zh 受控的展开值 @en Controlled expanded values */
  expanded?: TransferValue[];
}

/**
 * @zh 分页变化事件：上游 `onPageChange(pageInfo, { type })` 合并成一个负载。
 * @en Pagination change event: upstream `onPageChange(pageInfo, { type })` merged into one payload.
 */
export interface TransferPageChangeEvent {
  /** @zh 当前页 @en Current page */
  current: number;
  /** @zh 变化前的页码 @en Previous page */
  previous: number;
  /** @zh 每页条数 @en Page size */
  pageSize: number;
  /** @zh 触发变化的列表 @en The list that triggered the change */
  type: TransferListType;
}

/** @zh 穿梭框方向，`both` 双向可用 @en Transfer direction, `both` allows both ways */
export type TransferDirection = 'left' | 'right' | 'both';

/** @zh 列表类型，`source` 为左侧源列表 @en List type, `source` is the left list */
export type TransferListType = 'source' | 'target';

/** @zh 右移后的排序策略 @en Sorting strategy after moving to the right */
export type TransferTargetSort = 'original' | 'push' | 'unshift';

/** @zh 按钮语义方向 @en Semantic direction of an operation button */
export type TransferOperationDirection = 'left' | 'right';

/** @zh 按侧区分的配置，传入数组时依次作用于 `[source, target]` @en Per-side option; an array maps to `[source, target]` */
export type TransferSideOption<T> = T | T[];

/** @zh 列表渲染项，内部由 `data` 与选中的值合成 @en Resolved list item built from `data` and the selected values */
export interface TransferListItem {
  /** @zh 原始数据项 @en Original data item */
  data: TransferItem;
  /** @zh 原始数据下标 @en Index inside the original data */
  index: number;
  /** @zh 显示文本 @en Display label */
  label: string;
  /** @zh 唯一值 @en Unique value */
  value: TransferValue;
  /** @zh 是否禁用 @en Whether the item is disabled */
  disabled: boolean;
}

/** @zh 列表插槽上下文 @en Context of a list slot template */
export interface TransferListContext {
  /** @zh 列表类型 @en List type */
  $implicit: TransferListType;
  /** @zh 列表类型 @en List type */
  type: TransferListType;
}

/** @zh 单项插槽上下文 @en Context of an item slot template */
export interface TransferItemContext {
  /** @zh 原始数据项 @en Original data item */
  $implicit: TransferItem;
  /** @zh 原始数据项 @en Original data item */
  data: TransferItem;
  /** @zh 原始数据下标 @en Index inside the original data */
  index: number;
  /** @zh 列表类型 @en List type */
  type: TransferListType;
}

/** @zh 列表区域的模板 @en Template for a list region */
export type TransferListTemplate = TemplateRef<TransferListContext>;

/** @zh 列表区域的内容，支持字符串或模板 @en Content of a list region, string or template */
export type TransferListContent = string | TransferListTemplate;

/** @zh 移动事件，`value`/`source`/`target` 为移动后的状态 @en Move event; `value`/`source`/`target` are post-move states */
export interface TransferChangeEvent {
  /** @zh 移动后的目标值 @en Target values after the move */
  value: TransferValue[];
  /** @zh 本次移动的值 @en Values moved by this action */
  movedKeys: TransferValue[];
  /** @zh 移动后的源列表数据 @en Source data after the move */
  source: TransferItem[];
  /** @zh 移动后的目标列表数据 @en Target data after the move */
  target: TransferItem[];
  /** @zh 与上游 `onChange` 第二个参数对齐 @en Aligned with the second argument of upstream `onChange` */
  data: {
    /** @zh 被移动到的列表 @en The list moved into */
    type: TransferListType;
    /** @zh 本次移动的值 @en Values moved by this action */
    movedValue: TransferValue[];
  };
}

/** @zh 勾选事件 @en Checked change event */
export interface TransferCheckedChangeEvent {
  /** @zh 两侧合并后的勾选值 @en Checked values of both sides */
  checked: TransferValue[];
  /** @zh 左侧勾选值 @en Checked values of the source list */
  sourceChecked: TransferValue[];
  /** @zh 右侧勾选值 @en Checked values of the target list */
  targetChecked: TransferValue[];
  /** @zh 触发变化的列表 @en The list that triggered the change */
  type: TransferListType;
}

/** @zh 搜索事件 @en Search event */
export interface TransferSearchEvent {
  /** @zh 搜索关键词 @en Search query */
  query: string;
  /** @zh 列表类型 @en List type */
  type: TransferListType;
  /** @zh 触发来源，回车或输入 @en Trigger source, enter or typing */
  trigger: 'input' | 'enter';
  /** @zh 原始事件 @en Original event */
  e: Event;
}

/** @zh 滚动事件 @en Scroll event */
export interface TransferScrollEvent {
  /** @zh 原始事件 @en Original event */
  e: Event;
  /** @zh 距离底部的距离 @en Distance to the bottom */
  bottomDistance: number;
  /** @zh 列表类型 @en List type */
  type: TransferListType;
}

/** @zh 自定义过滤函数，返回 `true` 表示保留 @en Custom filter; return `true` to keep the item */
export type TransferFilter = (query: string, item: TransferItem) => boolean;
