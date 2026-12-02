# TimePicker 时间选择器 · 开发进度

> 本文件由 `pnpm gen:progress` 生成，请勿手改；进度真相是 `align-check` 与源码。

- 目录：`packages/ng-components/src/components/time-picker/`
- 文档页：`/time-picker`（`packages/docs/src/app/docs/time-picker/time-picker.component.ts`）
- 状态：✅ 已对齐上游全部属性

## 概览

| 指标 | 数值 |
| --- | --- |
| 上游属性 | 33 |
| 已对齐 | 21 |
| 覆盖率 | 63.6% |
| 深度债 | 0（D1 0 / D2 0 / D3 0） |
| Angular 惯用映射 | 12（插槽 / 双向绑定 / 事件名，不计债） |
| 未登记缺失 | 0 |
| 文档示例 | 5 个 |

## 组件明细

### `TTimePicker`（`<t-time-picker>`）

上游接口 `TdTimePickerProps`；上游属性 33、已对齐 21（63.6%）；深度债 0 项；未登记缺失 0 项。

**已实现输入**

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | TimePickerValue \| undefined | undefined | 选中的时间，受控用法。 |
| `defaultValue` | TimePickerValue \| undefined | undefined | 默认选中的时间，非受控用法。 |
| `format` | string | 'HH:mm:ss' | 时间格式，支持 HH / mm / ss。 |
| `steps` | Array<string \| number> | [1, 1, 1] | 每一列的步长，顺序为 HH / mm / ss。 |
| `clearable` | boolean | false | 是否可清空。 |
| `disabled` | boolean | false | 是否禁用。 |
| `size` | 'small' \| 'medium' \| 'large' | 'medium' | 输入框尺寸。 |
| `placeholder` | string \| undefined | '请选择时间' | 占位文案。 |
| `presets` | PresetTime \| undefined | undefined | 预设时间：键为按钮文案，值为时间或返回时间的函数。 |
| `disableTime` | DisableTime \| undefined | undefined | 禁用时间的判断函数，返回每列需要禁用的候选值。 |
| `hideDisabledTime` | boolean | true | 是否隐藏被禁用的候选项（false 时置灰显示）。 |
| `allowInput` | boolean | false | 是否允许在输入框里直接输入时间（Enter / 失焦提交）。 |
| `borderless` | boolean | false | 无边框模式。 |
| `readonly` | boolean | false | 只读状态：不可编辑、不可展开面板，清空入口隐藏。 |
| `label` | TimePickerContent | undefined | 输入框前置标签，支持纯文本或模板。 |
| `tips` | TimePickerContent | undefined | 输入框下方的提示文案，支持纯文本或模板。 |
| `status` | TimePickerStatus | 'default' | 输入框的校验状态。 |
| `suffixIcon` | TimePickerContent | undefined | 后缀图标，替换默认时钟图标；支持纯文本或模板。 |
| `inputProps` | InputOptions \| undefined | undefined | 编辑区原生输入配置白名单（name / autocomplete / 长度限制 / 焦点键盘回调等）。 disabled 与 readonly 会和组件自身状态取并集，显式输入优先。 |
| `selectInputProps` | TimePickerSelectInputProps \| undefined | undefined | SelectInput 外观白名单：size / status / label / tips / borderless / readonly / placeholder / clearable / inputProps / popupProps；时间值与面板仍由 TimePicker 管理。 |
| `popupProps` | PopupOptions \| undefined | undefined | 弹层配置白名单（位置 / 触发方式 / 延时 / 箭头 / 层级 / 销毁 / 类名等）。 组件自身的显隐、禁用与面板容器类优先级最高。 |

**已实现事件**

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `change` | TimePickerChangeEvent | 选中时间变化 |
| `visibleChange` | boolean | 弹层显隐变化 |
| `focus` | TimePickerFocusEvent | 输入框聚焦 |
| `blur` | TimePickerBlurEvent | 输入框失焦 |
| `inputChange` | TimePickerInputEvent | 手输时间 |
| `open` | TimePickerOpenEvent | 弹层展开 |
| `close` | TimePickerCloseEvent | 弹层关闭 |
| `pick` | TimePickerPickEvent | 面板列点击（早于「确定」） |

**未实现（深度债）**

| 上游属性 | 类别 | 原因 |
| --- | --- | --- |
| `modelValue` | Angular 惯用映射 | Angular 用 value 双向绑定 |
| `onBlur` | Angular 惯用映射 | Angular 用 (blur) 输出，携带 value / inputValue / e |
| `onChange` | Angular 惯用映射 | Angular 用 (change) 输出 |
| `onClear` | Angular 惯用映射 | Angular 用 (change) 的 trigger="clear" 覆盖（点清空时同时派发）；不额外造 (clear) |
| `onClose` | Angular 惯用映射 | Angular 用 (close) 输出，携带 e / trigger |
| `onConfirm` | Angular 惯用映射 | Angular 用 (change) 的 trigger="confirm" 覆盖（点「确定」时同时派发）；不额外造 (confirm) |
| `onFocus` | Angular 惯用映射 | Angular 用 (focus) 输出，携带 value / inputValue / e |
| `onInput` | Angular 惯用映射 | Angular 用 (inputChange) 输出，携带 value / input / e；上游 1.20.11 的 props.onInput 实际只接了 onInputChange |
| `onOpen` | Angular 惯用映射 | Angular 用 (open) 输出，携带 e / trigger |
| `onPick` | Angular 惯用映射 | Angular 用 (pick) 输出，每次切换时 / 分 / 秒候选都发（早于「确定」的 change） |
| `prefixIcon` | Angular 惯用映射 | Angular 用 <t-icon tTimePickerPrefixIcon> 投影（前缀区） |
| `valueDisplay` | Angular 惯用映射 | Angular 用 <ng-template tTimePickerValueDisplay> 投影 |

## 文档示例

- `packages/docs/src/app/docs/time-picker/demos/time-picker-appearance.ts`
- `packages/docs/src/app/docs/time-picker/demos/time-picker-basic.ts`
- `packages/docs/src/app/docs/time-picker/demos/time-picker-options.ts`
- `packages/docs/src/app/docs/time-picker/demos/time-picker-popup.ts`
- `packages/docs/src/app/docs/time-picker/demos/time-picker-presets.ts`
