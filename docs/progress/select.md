# Select 选择器 · 开发进度

> 本文件由 `pnpm gen:progress` 生成，请勿手改；进度真相是 `align-check` 与源码。

- 目录：`packages/ng-components/src/components/select/`
- 文档页：`/select`（`packages/docs/src/app/docs/select/select.component.ts`）
- 状态：✅ 已对齐上游全部属性

## 概览

| 指标 | 数值 |
| --- | --- |
| 上游属性 | 55 |
| 已对齐 | 42 |
| 覆盖率 | 76.4% |
| 深度债 | 0（D1 0 / D2 0 / D3 0） |
| Angular 惯用映射 | 13（插槽 / 双向绑定 / 事件名，不计债） |
| 未登记缺失 | 0 |
| 文档示例 | 10 个 |

## 组件明细

### `TSelect`（`<t-select>`）

上游接口 `TdSelectProps`；上游属性 55、已对齐 42（76.4%）；深度债 0 项；未登记缺失 0 项。

**已实现输入**

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | SelectSingleValue \| SelectMultipleValue \| undefined | undefined | 已选值，显式绑定只发提案 |
| `defaultValue` | SelectSingleValue \| SelectMultipleValue \| undefined | undefined | 初始选择值，只读取一次 |
| `options` | SelectOptionInput[] | [] | 选项列表，支持原始值、对象与分组 |
| `multiple` | boolean | false | 多选 |
| `filterable` | boolean | false | 可搜索 |
| `filter` | ((words: string, option: SelectOption) => boolean \| Promise<boolean>) \| undefined | undefined | 自定义同步或异步过滤，返回 false 隐藏 |
| `clearable` | boolean | false | 可清空 |
| `creatable` | boolean | false | 可创建新选项 |
| `disabled` | boolean | false | 禁用 |
| `readonly` | boolean | false | 只读 |
| `loading` | boolean | false | 加载中 |
| `loadingText` | Content | '加载中' | 加载提示文字或模板 |
| `empty` | Content | '暂无数据' | 空内容文字或模板 |
| `placeholder` | string \| undefined | undefined | 占位文字 |
| `size` | SelectSize | 'medium' | 尺寸 |
| `status` | SelectStatus | 'default' | 状态 |
| `tips` | Content | undefined | 提示文字或模板 |
| `label` | Content | undefined | 标签文字或模板 |
| `showArrow` | boolean | true | 显示箭头 |
| `borderless` | boolean | false | 无边框 |
| `autofocus` | boolean | false | 自动聚焦 |
| `max` | number \| undefined | undefined | 多选最大数量，非负有限值下取整 |
| `autoWidth` | boolean | false | 宽度随回显及输入自适应 |
| `inputValue` | string \| undefined | undefined | 受控搜索词 |
| `defaultInputValue` | string | '' | 初始搜索词，只读取一次 |
| `popupVisible` | boolean \| undefined | undefined | 受控面板显隐 |
| `defaultPopupVisible` | boolean | false | 初始展开状态，只读取一次 |
| `reserveKeyword` | boolean | false | 保留搜索词 |
| `keys` | SelectKeys \| undefined | undefined | 字段映射，value/label 支持取值函数 |
| `valueType` | 'value' \| 'object' | 'value' | 输出原始值或完整选项对象 |
| `minCollapsedNum` | number | 0 | 多选超过此数量折叠，0 不折叠 |
| `collapsedItems` | TemplateRef<SelectCollapsedItemsContext> \| undefined | undefined | 折叠项模板，携带原选项和关闭回调 |
| `valueDisplay` | string \| TemplateRef<SelectValueDisplayContext> \| undefined | undefined | 自定义回显文字或模板 |
| `panelTopContent` | Content | undefined | 面板顶部文字或模板 |
| `panelBottomContent` | Content | undefined | 面板底部文字或模板 |
| `inputProps` | InputOptions \| undefined | undefined | 输入白名单配置，与 SelectInput 一致 |
| `tagInputProps` | SelectInputTagInputProps \| undefined | undefined | 标签输入白名单配置 |
| `tagProps` | SelectInputTagProps \| undefined | undefined | 标签样式与关闭配置 |
| `selectInputProps` | SelectInputProps \| undefined | undefined | SelectInput 展示配置，选择、文本、内容及显隐由 Select 管理 |
| `popupProps` | SelectPopupProps \| undefined | undefined | 弹层挂载、定位、样式及回调白名单 |
| `suffixIcon` | Content | undefined | 后缀图标文字或模板，优先于默认箭头 |
| `scroll` | SelectScroll \| undefined | undefined | 懒加载或固定/实测行高的虚拟滚动 |

**已实现事件**

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `valueChange` | SelectSingleValue \| SelectMultipleValue | 选择值提案 |
| `change` | SelectChangeEvent | 选择变化及原选项上下文 |
| `popupVisibleChange` | boolean | 面板显隐提案，用于双向绑定 |
| `popupVisibleChangeContext` | SelectInputPopupVisibleChangeEvent | 显隐提案的原始触发上下文 |
| `create` | string | 创建选项，调用方可更新 options |
| `clear` | MouseEvent | 清空原始鼠标事件 |
| `remove` | SelectRemoveEvent | 移除标签及原始选项 |
| `search` | string | 用户搜索词 |
| `inputChange` | SelectInputInputChangeEvent | 输入词变化及来源 |
| `enter` | SelectEnterEvent | 回车携带搜索词、选择值及原事件 |
| `focus` | FocusEvent | 原生聚焦事件 |
| `blur` | FocusEvent | 原生失焦事件 |

**未实现（深度债）**

| 上游属性 | 类别 | 原因 |
| --- | --- | --- |
| `modelValue` | Angular 惯用映射 | Angular 用 [(value)] 双向绑定与 ControlValueAccessor |
| `onBlur` | Angular 惯用映射 | Angular 用 (blur) 输出 |
| `onChange` | Angular 惯用映射 | Angular 用 (change) 输出 value/trigger/原始 option/selectedOptions/e，保留 event 别名 |
| `onClear` | Angular 惯用映射 | Angular 用 (clear) 输出原始 MouseEvent |
| `onCreate` | Angular 惯用映射 | Angular 用 (create) 输出新建字符串值 |
| `onEnter` | Angular 惯用映射 | Angular 用 (enter) 输出 inputValue/value/e |
| `onFocus` | Angular 惯用映射 | Angular 用 (focus) 输出 |
| `onInputChange` | Angular 惯用映射 | Angular 用 (inputChange) 输出 value/trigger/e |
| `onPopupVisibleChange` | Angular 惯用映射 | Angular 用布尔 (popupVisibleChange) 双向绑定，(popupVisibleChangeContext) 提供触发上下文 |
| `onRemove` | Angular 惯用映射 | Angular 用 (remove) 输出 value/data/e，保留 option/event 别名 |
| `onSearch` | Angular 惯用映射 | Angular 用 (search) 输出搜索词，(inputChange) 提供 trigger/e |
| `prefixIcon` | Angular 惯用映射 | Angular 用内容投影 [tSelectPrefixIcon] |
| `suffix` | Angular 惯用映射 | Angular 用内容投影 [tSelectSuffix] |

## 文档示例

- `packages/docs/src/app/docs/select/demos/select-basic.ts`
- `packages/docs/src/app/docs/select/demos/select-completion.ts`
- `packages/docs/src/app/docs/select/demos/select-config.ts`
- `packages/docs/src/app/docs/select/demos/select-creatable.ts`
- `packages/docs/src/app/docs/select/demos/select-filterable.ts`
- `packages/docs/src/app/docs/select/demos/select-group.ts`
- `packages/docs/src/app/docs/select/demos/select-multiple.ts`
- `packages/docs/src/app/docs/select/demos/select-scroll.ts`
- `packages/docs/src/app/docs/select/demos/select-size.ts`
- `packages/docs/src/app/docs/select/demos/select-state.ts`
