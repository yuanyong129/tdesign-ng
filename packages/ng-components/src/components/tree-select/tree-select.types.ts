import type { PopupOptions } from '../popup/popup.types';
import type { SelectInputProps } from '../select/select.types';
import type { SelectInputTagProps } from '../select-input/select-input.types';

/**
 * @zh 树选择的数据项，`children` 为子节点。
 * @en Tree select data item; `children` holds child items.
 */
export type TreeSelectData = Record<string, any>;

/**
 * @zh 树选择的值：默认是数据项的 `value`，`valueType="object"` 时是数据项本身。
 * @en Tree select value: the item `value` by default, or the item itself when `valueType="object"`.
 */
export type TreeSelectSingleValue = string | number | TreeSelectData;

/**
 * @zh 树选择的值：单选为一个值，多选为值数组。
 * @en Tree select value: one value in single mode, an array in multiple mode.
 */
export type TreeSelectValue = TreeSelectSingleValue | TreeSelectSingleValue[];

/**
 * @zh 多选时的取值模式。
 * - `onlyLeaf`：只包含叶子节点；`parentFirst`：父节点全选时取父节点；`all`：父子节点都包含。
 * @en Value mode in multiple mode.
 */
export type TreeSelectValueMode = 'onlyLeaf' | 'parentFirst' | 'all';

/**
 * @zh 透传给内部树的配置，当前只支持这几个字段。
 * @en Tree props passed through; only these fields are supported for now.
 */
export interface TreeSelectTreeProps {
  /** @zh 父子节点是否不关联 @en Whether parent and child nodes are unlinked */
  checkStrictly?: boolean;
  /** @zh 多选时的取值模式 @en Value mode in multiple mode */
  valueMode?: TreeSelectValueMode;
  /** @zh 默认展开全部父节点 @en Whether to expand all parent nodes by default */
  expandAll?: boolean;
}

/**
 * @zh 自定义字段名，默认 label / value / children / disabled。
 * @en Custom field names; defaults to label / value / children / disabled.
 */
export interface TreeSelectKeys {
  /** @zh 文案字段名 @en Field name of the label */
  label?: string;
  /** @zh 值字段名 @en Field name of the value */
  value?: string;
  /** @zh 子节点字段名 @en Field name of the children */
  children?: string;
  /** @zh 禁用字段名 @en Field name of the disabled flag */
  disabled?: string;
}

/**
 * @zh 树选择的变化来源，与上游 `TreeSelectValueChangeTrigger` 对齐。
 * @en Source of a tree select change, aligned with the upstream trigger union.
 */
export type TreeSelectChangeTrigger = 'check' | 'uncheck' | 'clear' | 'tag-remove' | 'backspace';

/**
 * @zh 树选择的变化事件。
 * @en Tree select change event.
 */
export interface TreeSelectChangeEvent {
  /**
   * @zh 变化后的值，清空时为 undefined（`valueType="value"` 时为 ''）。
   * @en Value after change; undefined when cleared ('' when `valueType="value"`).
   */
  value: TreeSelectValue | undefined;

  /**
   * @zh 触发变化的数据项，清空时为 null。
   * @en The item that triggered the change; null when cleared.
   */
  data: TreeSelectData | null;

  /**
   * @zh 变化来源。
   * @en Source of the change.
   */
  trigger: TreeSelectChangeTrigger;

  /**
   * @zh 触发这次变化的原生事件。
   * @en Native event that triggered the change.
   */
  e?: Event;
}

/**
 * @zh 移除标签事件；`value` 是被移除的数据项（`valueType="object"` 时）或其 value。
 * @en Tag removal event; `value` is the removed item (with `valueType="object"`) or its value.
 */
export interface TreeSelectRemoveEvent {
  /** @zh 被移除的值 @en Removed value */
  value: TreeSelectSingleValue;
  /** @zh 被移除的数据项 @en Removed data item */
  data: TreeSelectData | null;
  /** @zh 被移除项在选中值里的下标 @en Index of the removed item in the selection */
  index: number;
  /** @zh 原生事件 @en Native event */
  e?: MouseEvent | KeyboardEvent;
}

/**
 * @zh 聚焦事件。
 * @en Focus event.
 */
export interface TreeSelectFocusEvent {
  /** @zh 当前选中的值 @en Current selected value */
  value: TreeSelectValue | undefined;
  /** @zh 原生聚焦事件 @en Native focus event */
  e: FocusEvent;
}

/**
 * @zh 失焦事件。
 * @en Blur event.
 */
export interface TreeSelectBlurEvent extends TreeSelectFocusEvent {
  /** @zh 失焦时的输入文本 @en Input text at blur time */
  inputValue: string;
}

/**
 * @zh 标签外观与关闭配置，只接受 `TTag` 真实支持的字段：
 * `theme` / `variant` / `shape` / `color` / `title` / `maxWidth` / `closable` / `disabled` / `onClose`。
 *
 * 优先级：显式 `tagProps` > `selectInputProps.tagProps` > 内置默认值（`maxWidth: 300`）。
 * @en Tag appearance and close options; only fields `TTag` really supports. Explicit `tagProps`
 * wins over `selectInputProps.tagProps`, then the built-in `maxWidth: 300`.
 */
export type TreeSelectTagProps = SelectInputTagProps;

/**
 * @zh `selectInputProps` 透传白名单，与 Select / Cascader 共用同一形状。
 * 选择值、回显文本、面板内容和弹层显隐由 TreeSelect 自己管理，不能被此对象覆盖。
 * @en Passthrough whitelist for SelectInput, shared with Select and Cascader.
 * TreeSelect still owns selection, display text, panel content and popup visibility.
 */
export type TreeSelectSelectInputProps = SelectInputProps;

/**
 * @zh `popupProps` 透传白名单：只收 TreeSelect 真的会消费的弹层字段。
 * 显式属性（如尺寸 / 只读 / 类名）优先于同名键。
 * @en Passthrough whitelist for the popup; only fields TreeSelect actually consumes.
 * Explicit inputs win over same-named keys.
 */
export type TreeSelectPopupProps = Pick<
  PopupOptions,
  | 'placement'
  | 'trigger'
  | 'delay'
  | 'disabled'
  | 'showArrow'
  | 'destroyOnClose'
  | 'overlayClassName'
  | 'overlayInnerClassName'
  | 'zIndex'
>;

/**
 * @zh 自定义回显（`valueDisplay`）的模板上下文，与上游 `{ value, onClose }` 对齐。
 * 多选时 `value` 是数据项数组，单选时是单个数据项。
 * @en Template context for `valueDisplay`, aligned with upstream `{ value, onClose }`.
 */
export interface TreeSelectValueDisplayContext {
  /** @zh 当前回显的数据项（多选为数组） @en Displayed items (an array in multiple mode) */
  $implicit: TreeSelectData | TreeSelectData[] | undefined;
  /** @zh 当前回显的数据项（多选为数组） @en Displayed items (an array in multiple mode) */
  value: TreeSelectData | TreeSelectData[] | undefined;
  /** @zh 关闭某个已选项，参数是选中值里的下标 @en Remove the item at this selection index */
  onClose: (index: number) => void;
}

/**
 * @zh 折叠标签（`collapsedItems`）的模板上下文，与上游对齐。
 * @en Template context for `collapsedItems`, aligned with upstream.
 */
export interface TreeSelectCollapsedItemsContext {
  /** @zh 全部已选项 @en All selected items */
  $implicit: TreeSelectData[];
  /** @zh 全部已选项 @en All selected items */
  value: TreeSelectData[];
  /** @zh 被折叠的已选项 @en Selected items hidden by collapsing */
  collapsedSelectedItems: TreeSelectData[];
  /** @zh 被折叠的数量 @en Number of collapsed items */
  count: number;
  /** @zh 关闭某个被折叠项，`index` 是折叠列表内的下标 @en Remove a collapsed item by its index */
  onClose: (context: { index: number; e?: MouseEvent }) => void;
}

/**
 * @zh 树里的一个节点，由 `data` 展开得到。
 * @en A node in the tree, expanded from `data`.
 */
export interface TreeSelectNode {
  /** @zh 原始数据项 @en The original data item */
  data: TreeSelectData;
  /** @zh 节点值 @en Node value */
  value: string | number;
  /** @zh 节点文案 @en Node label */
  label: string;
  /** @zh 层级，从 0 开始 @en Level, starting from 0 */
  level: number;
  /** @zh 从根到当前节点的数据项路径 @en Data path from the root to this node */
  path: TreeSelectData[];
  /** @zh 从根到当前节点的节点路径（含自身） @en Node path from the root, including itself */
  pathNodes: TreeSelectNode[];
  /** @zh 父节点 @en Parent node */
  parent: TreeSelectNode | null;
  /** @zh 子节点 @en Child nodes */
  children: TreeSelectNode[];
  /** @zh 是否禁用 @en Whether the node is disabled */
  disabled: boolean;
}
