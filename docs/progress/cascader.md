# Cascader 级联组件 · 开发进度

> 本文件由 `pnpm gen:progress` 生成，请勿手改；进度真相是 `align-check` 与源码。

- 目录：`packages/ng-components/src/components/cascader/`
- 文档页：`/cascader`（`packages/docs/src/app/docs/cascader/cascader.component.ts`）
- 状态：✅ 已对齐上游全部属性

## 概览

| 指标 | 数值 |
| --- | --- |
| 上游属性 | 53 |
| 已对齐 | 47 |
| 覆盖率 | 88.7% |
| 深度债 | 0（D1 0 / D2 0 / D3 0） |
| Angular 惯用映射 | 6（插槽 / 双向绑定 / 事件名，不计债） |
| 未登记缺失 | 0 |
| 文档示例 | 9 个 |

## 组件明细

### `TCascader`（`<t-cascader>`）

上游接口 `TdCascaderProps`；上游属性 53、已对齐 47（88.7%）；深度债 0 项；未登记缺失 0 项。

**已实现输入**

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `options` | CascaderOption[] | [] | 级联选项数据 |
| `value` | CascaderValue \| undefined | undefined | 受控选择值，full 模式使用完整路径数组 |
| `defaultValue` | CascaderValue \| undefined | undefined | 初始值，只读取一次 |
| `keys` | CascaderKeys | {} | 字段名映射 |
| `showAllLevels` | boolean | true | 显示完整路径 |
| `clearable` | boolean | false | 可清空 |
| `disabled` | boolean | false | 禁用 |
| `popupProps` | CascaderPopupProps \| undefined | undefined | 弹层挂载、样式、定位及事件白名单 |
| `size` | 'small' \| 'medium' \| 'large' | 'medium' | 尺寸 |
| `placeholder` | string \| undefined | '请选择' | 占位文案 |
| `empty` | Content | '暂无数据' | 空内容文字或模板 |
| `multiple` | boolean | false | 多选 |
| `checkStrictly` | boolean | false | 父子节点独立勾选 |
| `valueMode` | CascaderValueMode | 'onlyLeaf' | 多选返回值模式 |
| `max` | number | 0 | 多选叶子上限，0 不限 |
| `filterable` | boolean | false | 可搜索 |
| `filter` | ((words: string, node: CascaderNode) => boolean \| Promise<boolean>) \| undefined | undefined | 同步或异步过滤，节点含原始 data |
| `reserveKeyword` | boolean | true | 选择后保留关键字 |
| `lazy` | boolean | true | 开启按需加载子项 |
| `load` | ((node: CascaderNode) => Promise<CascaderOption[]>) \| undefined | undefined | 加载子项，节点包含原始 data 与旧选项字段 |
| `loading` | boolean | false | 加载状态 |
| `loadingText` | Content | '加载中' | 加载内容文字或模板 |
| `autofocus` | boolean | false | 自动聚焦 |
| `borderless` | boolean | false | 无边框 |
| `readonly` | boolean | false | 只读，继承表单只读 |
| `checkProps` | CascaderCheckProps \| undefined | undefined | 复选框配置白名单，勾选态由级联管理 |
| `minCollapsedNum` | number | 0 | 多选折叠数量，0 不折叠 |
| `collapsedItems` | TemplateRef<CascaderCollapsedItemsContext> \| undefined | undefined | 折叠标签区域模板 |
| `columnHeader` | CascaderTemplate<CascaderColumnContext> \| undefined | undefined | 列头文字或模板，支持按列过滤 |
| `columnFooter` | CascaderTemplate<CascaderColumnContext> \| undefined | undefined | 列尾文字或模板 |
| `option` | CascaderTemplate<CascaderOptionContext> \| undefined | undefined | 选项文字或模板，提供 onChange/onExpand |
| `inputProps` | InputOptions \| undefined | undefined | 输入配置白名单 |
| `selectInputProps` | CascaderSelectInputProps \| undefined | undefined | 输入展示配置，选择及面板归 Cascader 管理 |
| `tagInputProps` | SelectInputTagInputProps \| undefined | undefined | 多选输入配置白名单 |
| `tagProps` | SelectInputTagProps \| undefined | undefined | 标签样式及关闭配置 |
| `label` | Content | undefined | 输入前标签 |
| `tips` | Content | undefined | 提示文字或模板 |
| `status` | 'default' \| 'success' \| 'warning' \| 'error' | 'default' | 状态 |
| `suffix` | Content | undefined | 后缀文字或模板 |
| `prefixIcon` | Content | undefined | 前缀图标文字或模板 |
| `suffixIcon` | Content | undefined | 后缀图标，覆盖默认箭头 |
| `popupVisible` | boolean \| undefined | undefined | 受控面板显隐 |
| `trigger` | 'click' \| 'hover' | 'click' | 子层展开方式，不改变输入区 Popup 触发方式 |
| `valueType` | 'single' \| 'full' | 'single' | 输出末级值或完整路径 |
| `valueDisplay` | CascaderTemplate<CascaderValueDisplayContext> \| undefined | undefined | 自定义回显，优先于投影模板 |
| `panelTopContent` | Content | undefined | 面板顶部内容，优先于投影 |
| `panelBottomContent` | Content | undefined | 面板底部内容，优先于投影 |

**已实现事件**

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `valueChange` | CascaderValue \| undefined | 选择值提案 |
| `change` | CascaderChangeEvent | 选择变化上下文 |
| `popupVisibleChange` | boolean | 显隐提案 |
| `popupVisibleChangeContext` | CascaderPopupVisibleChangeEvent | 显隐上下文 |
| `focus` | CascaderFocusEvent | 聚焦整个控件 |
| `blur` | CascaderBlurEvent | 离开控件和面板 |
| `remove` | CascaderRemoveEvent | 标签移除提案 |

**未实现（深度债）**

| 上游属性 | 类别 | 原因 |
| --- | --- | --- |
| `modelValue` | Angular 惯用映射 | Angular 用 [(value)] 双向绑定与 ControlValueAccessor |
| `onBlur` | Angular 惯用映射 | Angular 用 (blur) 输出 value/inputValue/e |
| `onChange` | Angular 惯用映射 | Angular 用 (change) 输出 value/source/node/option/e |
| `onFocus` | Angular 惯用映射 | Angular 用 (focus) 输出 value/e |
| `onPopupVisibleChange` | Angular 惯用映射 | Angular 用 (popupVisibleChange) 双向绑定，(popupVisibleChangeContext) 提供 visible/trigger/e |
| `onRemove` | Angular 惯用映射 | Angular 用 (remove) 输出 value/node/e |

## 文档示例

- `packages/docs/src/app/docs/cascader/demos/cascader-basic.ts`
- `packages/docs/src/app/docs/cascader/demos/cascader-completion.ts`
- `packages/docs/src/app/docs/cascader/demos/cascader-config.ts`
- `packages/docs/src/app/docs/cascader/demos/cascader-filter.ts`
- `packages/docs/src/app/docs/cascader/demos/cascader-lazy.ts`
- `packages/docs/src/app/docs/cascader/demos/cascader-levels.ts`
- `packages/docs/src/app/docs/cascader/demos/cascader-multiple.ts`
- `packages/docs/src/app/docs/cascader/demos/cascader-options.ts`
- `packages/docs/src/app/docs/cascader/demos/cascader-slot.ts`
