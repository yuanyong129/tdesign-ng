# TreeSelect 树选择 · 开发进度

> 本文件由 `pnpm gen:progress` 生成，请勿手改；进度真相是 `align-check` 与源码。

- 目录：`packages/ng-components/src/components/tree-select/`
- 文档页：`/tree-select`（`packages/docs/src/app/docs/tree-select/tree-select.component.ts`）
- 状态：✅ 已对齐上游全部属性

## 概览

| 指标 | 数值 |
| --- | --- |
| 上游属性 | 44 |
| 已对齐 | 32 |
| 覆盖率 | 72.7% |
| 深度债 | 0（D1 0 / D2 0 / D3 0） |
| Angular 惯用映射 | 12（插槽 / 双向绑定 / 事件名，不计债） |
| 未登记缺失 | 0 |
| 文档示例 | 8 个 |

## 组件明细

### `TTreeSelect`（`<t-tree-select>`）

上游接口 `TdTreeSelectProps`；上游属性 44、已对齐 32（72.7%）；深度债 0 项；未登记缺失 0 项。

**已实现输入**

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `data` | TreeSelectData[] | [] | 树形数据。 |
| `value` | TreeSelectValue \| undefined | undefined | 选中值，受控用法。多选时为值数组。 |
| `defaultValue` | TreeSelectValue \| undefined | undefined | 默认选中值，非受控用法。 |
| `keys` | TreeSelectKeys | {} | 自定义字段名，默认 label / value / children / disabled。 |
| `valueType` | 'value' \| 'object' | 'value' | 值的形态：`value` 返回数据项的 value，`object` 返回整个数据项。 |
| `multiple` | boolean | false | 是否多选。 |
| `max` | number | 0 | 多选上限，0 表示不限制。 |
| `minCollapsedNum` | number | 0 | 多选时最多显示几个标签，其余用 +N 折叠；0 表示全部显示。 |
| `treeProps` | TreeSelectTreeProps \| undefined | undefined | 透传给内部树的配置，当前支持 checkStrictly / valueMode / expandAll。 |
| `filterable` | boolean | false | 是否可搜索。打开后在输入框里输入关键字，树只保留命中节点及其父级。 |
| `filter` | ((filterWords: string, data: TreeSelectData) => boolean) \| undefined | undefined | 自定义搜索函数，签名为 `(keyword, data) => boolean`（只支持同步返回）。 |
| `inputValue` | string \| undefined | undefined | 受控的搜索关键字。 |
| `defaultInputValue` | string \| undefined | undefined | 默认搜索关键字。 |
| `clearable` | boolean | false | 是否可清空。 |
| `disabled` | boolean | false | 是否禁用。 |
| `size` | 'small' \| 'medium' \| 'large' | 'medium' | 输入框尺寸。 |
| `placeholder` | string \| undefined | '请选择' | 占位文案。 |
| `empty` | string \| undefined | '暂无数据' | 无数据时的提示文案。 |
| `loading` | boolean | false | 是否处于加载中。 |
| `loadingText` | string \| undefined | '加载中' | 加载中的提示文案。 |
| `popupVisible` | boolean \| undefined | undefined | 受控的弹层显隐；不绑定则由组件自己管理，变化时只发提案。 |
| `readonly` | boolean | false | 是否只读；同时合并最近的表单只读上下文。 |
| `borderless` | boolean | false | 是否无边框。 |
| `autoWidth` | boolean | false | 宽度是否随回显内容与输入自适应。 |
| `suffix` | Content | undefined | 输入框后缀内容，字符串或模板。 |
| `suffixIcon` | Content | undefined | 自定义后缀图标（字符串或模板），优先于内置箭头。 |
| `valueDisplay` | string \| TemplateRef<TreeSelectValueDisplayContext> \| undefined | undefined | 自定义回显内容：字符串或模板；多选时替换整个标签区。 |
| `collapsedItems` | TemplateRef<TreeSelectCollapsedItemsContext> \| undefined | undefined | 多选折叠标签的自定义内容，通常与 minCollapsedNum 一起使用； 配置后整个标签区由该模板渲染（模板上下文提供全部已选项与折叠项），替代内置的 `+N`。 |
| `tagProps` | TreeSelectTagProps \| undefined | undefined | 标签外观与关闭配置，只接受 TTag 支持的字段；显式配置优先于 selectInputProps.tagProps。 |
| `inputProps` | InputOptions \| undefined | undefined | 原生输入区的白名单配置（name / autocomplete / maxlength / 事件等）。 |
| `selectInputProps` | TreeSelectSelectInputProps \| undefined | undefined | SelectInput 的展示配置；选择、回显、面板与显隐仍由 TreeSelect 管理。 |
| `popupProps` | TreeSelectPopupProps \| undefined | undefined | 弹层白名单配置（定位 / 触发 / 延时 / 类名 / zIndex 等），显式属性优先。 |

**已实现事件**

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `change` | TreeSelectChangeEvent | 选中值变化时触发。 |
| `visibleChange` | boolean | 弹层显隐变化，对应上游 onPopupVisibleChange。 |
| `popupVisibleChange` | boolean | 弹层显隐提案，用于 `[(popupVisible)]`；未受控时组件已自行更新。 |
| `search` | string | 搜索关键字变化，对应上游 onSearch。 |
| `clear` | MouseEvent | 清空，携带原始鼠标事件。 |
| `remove` | TreeSelectRemoveEvent | 移除标签，携带被移除的值、数据项与下标。 |
| `focus` | TreeSelectFocusEvent | 聚焦，携带当前值与原生事件；面板内聚焦也算在控件内。 |
| `blur` | TreeSelectBlurEvent | 失焦，携带当前值、输入文本与原生事件。 |

**未实现（深度债）**

| 上游属性 | 类别 | 原因 |
| --- | --- | --- |
| `modelValue` | Angular 惯用映射 | Angular 用 value 双向绑定 |
| `onBlur` | Angular 惯用映射 | Angular 用 (blur) 输出 value / inputValue / e |
| `onChange` | Angular 惯用映射 | Angular 用 (change) 输出 value / data / trigger / e |
| `onClear` | Angular 惯用映射 | Angular 用 (clear) 输出原始 MouseEvent |
| `onFocus` | Angular 惯用映射 | Angular 用 (focus) 输出 value / e |
| `onInputChange` | Angular 惯用映射 | Angular 用 (search) 输出关键字，输入文本由 inputValue / defaultInputValue 控制 |
| `onPopupVisibleChange` | Angular 惯用映射 | Angular 用 (popupVisibleChange) 双向绑定，(visibleChange) 保留布尔通知 |
| `onRemove` | Angular 惯用映射 | Angular 用 (remove) 输出被移除的 value / data / index / e |
| `onSearch` | Angular 惯用映射 | Angular 用 (search) 输出关键字 |
| `panelBottomContent` | Angular 惯用映射 | Angular 用 <ng-template tTreeSelectPanelBottom> 插槽投影 |
| `panelTopContent` | Angular 惯用映射 | Angular 用 <ng-template tTreeSelectPanelTop> 插槽投影 |
| `prefixIcon` | Angular 惯用映射 | Angular 用 <t-icon tTreeSelectPrefixIcon> ng-content 插槽投影 |

## 文档示例

- `packages/docs/src/app/docs/tree-select/demos/tree-select-appearance.ts`
- `packages/docs/src/app/docs/tree-select/demos/tree-select-basic.ts`
- `packages/docs/src/app/docs/tree-select/demos/tree-select-filter.ts`
- `packages/docs/src/app/docs/tree-select/demos/tree-select-loading.ts`
- `packages/docs/src/app/docs/tree-select/demos/tree-select-multiple.ts`
- `packages/docs/src/app/docs/tree-select/demos/tree-select-options.ts`
- `packages/docs/src/app/docs/tree-select/demos/tree-select-panel.ts`
- `packages/docs/src/app/docs/tree-select/demos/tree-select-popup.ts`
