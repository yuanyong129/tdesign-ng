# DatePicker 日期选择器 · 开发进度

> 本文件由 `pnpm gen:progress` 生成，请勿手改；进度真相是 `align-check` 与源码。

- 目录：`packages/ng-components/src/components/date-picker/`
- 文档页：`/date-picker`（`packages/docs/src/app/docs/date-picker/date-picker.component.ts`）
- 状态：✅ 已对齐上游全部属性

## 概览

| 指标 | 数值 |
| --- | --- |
| 上游属性 | 44 |
| 已对齐 | 33 |
| 覆盖率 | 75.0% |
| 深度债 | 0（D1 0 / D2 0 / D3 0） |
| Angular 惯用映射 | 11（插槽 / 双向绑定 / 事件名，不计债） |
| 未登记缺失 | 0 |
| 文档示例 | 16 个 |

## 组件明细

### `TDatePicker`（`<t-date-picker>`）

上游接口 `TdDatePickerProps`；上游属性 44、已对齐 33（75.0%）；深度债 0 项；未登记缺失 0 项。

**已实现输入**

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | DatePickerValue \| undefined | undefined | 选中的日期，受控用法。 |
| `defaultValue` | DatePickerValue \| undefined | undefined | 默认选中的日期，非受控用法。 |
| `valueType` | DatePickerValueType \| undefined | undefined | 回传值的格式：格式串 / time-stamp / Date；不传时按是否带时间推导。 |
| `mode` | DatePickerMode | 'date' | 选择器模式：日期 / 周 / 月份 / 季度 / 年份。 |
| `multiple` | boolean | false | 是否多选：开启后值为数组，输入框以标签展示，点击日期可切换选中。 |
| `format` | string \| undefined | undefined | 输入框里显示的日期格式，默认与 valueType 一致。 |
| `firstDayOfWeek` | number | 1 | 周一作为一周的第一天（0 为周日）。 |
| `disableDate` | DisableDate \| undefined | undefined | 禁用日期：精确日期数组、范围对象或判断函数。 |
| `range` | DatePickerRange \| undefined | undefined | 可选范围：`[start, end]` 数组窗口，或返回是否可选的判断函数。 |
| `clearable` | boolean | false | 是否可清空。 |
| `disabled` | boolean | false | 是否禁用。 |
| `size` | 'small' \| 'medium' \| 'large' | 'medium' | 输入框尺寸。 |
| `placeholder` | string \| undefined | '请选择日期' | 占位文案。 |
| `presets` | PresetDate \| undefined | undefined | 预设日期：键为按钮文案，值为日期或返回日期的函数。 |
| `presetsPlacement` | PresetsPlacement | 'bottom' | 预设日期的摆放位置。 |
| `panelActiveDate` | PanelActiveDate \| undefined | undefined | 没有选中值时，面板初始显示的年月。 |
| `allowInput` | boolean | false | 是否允许在输入框里直接输入日期（按 Enter 或失焦提交）。 |
| `enableTimePicker` | boolean | false | 是否允许选择时间（面板右侧出现时 / 分 / 秒列）。 |
| `defaultTime` | string | '00:00:00' | 打开面板时未指定时间时使用的默认时间。 |
| `needConfirm` | boolean | true | 是否点「确定」后才提交（开启时间选择时生效）。 |
| `cell` | DatePickerCellRender \| undefined | undefined | 自定义面板单元格文案：回调收到该格的日期值，返回要显示的字符串。 |
| `valueDisplay` | DatePickerValueDisplay \| undefined | undefined | 自定义输入框回显：回调收到当前值与默认回显文本，返回要显示的字符串。 |
| `inputProps` | InputOptions \| undefined | undefined | 编辑区原生输入配置白名单（name / autocomplete / 长度限制 / 焦点键盘回调等）。 disabled 与 readonly 会和组件自身状态取并集，显式输入优先。 |
| `selectInputProps` | DatePickerSelectInputProps \| undefined | undefined | SelectInput 外观白名单：size / status / label / tips / borderless / readonly / placeholder / clearable / inputProps / popupProps；选中值、文本与显隐仍由 DatePicker 管理。 |
| `popupProps` | PopupOptions \| undefined | undefined | 弹层配置白名单（位置 / 触发方式 / 延时 / 箭头 / 层级 / 销毁 / 类名等）。 组件自身的显隐、禁用与面板容器类优先级最高。 |
| `label` | DatePickerContent | undefined | 输入框前置标签，支持纯文本或模板。 |
| `tips` | DatePickerContent | undefined | 输入框下方的提示文案，支持纯文本或模板。 |
| `status` | DatePickerStatus | 'default' | 输入框的校验状态。 |
| `borderless` | boolean | false | 无边框模式。 |
| `readonly` | boolean | false | 只读状态：不可编辑、不可展开面板，清空入口隐藏。 |
| `suffixIcon` | DatePickerContent | undefined | 后缀图标，替换默认日历图标；支持纯文本或模板。 |
| `disableTime` | DatePickerDisableTime \| undefined | undefined | 内嵌时间列的禁用候选：收到「当前草稿日期 + 草稿时间」组成的 Date， 返回每列要禁用的候选值；被禁用的候选项默认置灰且不可点。 |
| `timePickerProps` | DatePickerTimePickerProps \| undefined | undefined | 内嵌时间面板白名单（steps / hideDisabledTime）；格式、值与回调由 DatePicker 掌握。 |

**已实现事件**

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `change` | DatePickerChangeEvent | 选中值变化 |
| `visibleChange` | boolean | 弹层显隐变化 |
| `focus` | FocusEvent | 输入框聚焦 |
| `blur` | FocusEvent | 输入框失焦 |
| `monthChange` | DatePickerMonthChangeEvent | 面板月份变化 |
| `yearChange` | DatePickerYearChangeEvent | 面板年份变化 |
| `pick` | DatePickerPickEvent | 面板点选（每次点格或切换时间列，早于 change） |
| `confirm` | DatePickerConfirmEvent | 确认（点「确定」时发出，早于 change） |
| `clear` | DatePickerClearEvent | 清空（点清空图标时发出，早于 change） |
| `presetClick` | DatePickerPresetClickEvent | 预设点击 |

**未实现（深度债）**

| 上游属性 | 类别 | 原因 |
| --- | --- | --- |
| `modelValue` | Angular 惯用映射 | Angular 用 value 双向绑定 |
| `onBlur` | Angular 惯用映射 | Angular 用 (blur) 输出 |
| `onChange` | Angular 惯用映射 | Angular 用 (change) 输出 |
| `onClear` | Angular 惯用映射 | Angular 用 (clear) 输出，携带 e；清空时 (change) 的 trigger="clear" 照常发出 |
| `onConfirm` | Angular 惯用映射 | Angular 用 (confirm) 输出，携带 date / e；确认时 (change) 的 trigger="confirm" 照常发出 |
| `onFocus` | Angular 惯用映射 | Angular 用 (focus) 输出 |
| `onMonthChange` | Angular 惯用映射 | Angular 用 (monthChange) 输出 |
| `onPick` | Angular 惯用映射 | Angular 用 (pick) 输出，携带 value / date / e；每次点格与切换时间列都会发（早于 change） |
| `onPresetClick` | Angular 惯用映射 | Angular 用 (presetClick) 输出，携带 preset / e |
| `onYearChange` | Angular 惯用映射 | Angular 用 (yearChange) 输出 |
| `prefixIcon` | Angular 惯用映射 | Angular 用 <t-icon tDatePickerPrefixIcon> 投影（前缀区，排在 label 之前） |

## 文档示例

- `packages/docs/src/app/docs/date-picker/demos/date-picker-appearance.ts`
- `packages/docs/src/app/docs/date-picker/demos/date-picker-basic.ts`
- `packages/docs/src/app/docs/date-picker/demos/date-picker-config.ts`
- `packages/docs/src/app/docs/date-picker/demos/date-picker-disabled.ts`
- `packages/docs/src/app/docs/date-picker/demos/date-picker-locale.ts`
- `packages/docs/src/app/docs/date-picker/demos/date-picker-mode.ts`
- `packages/docs/src/app/docs/date-picker/demos/date-picker-multiple.ts`
- `packages/docs/src/app/docs/date-picker/demos/date-picker-options.ts`
- `packages/docs/src/app/docs/date-picker/demos/date-picker-popup.ts`
- `packages/docs/src/app/docs/date-picker/demos/date-picker-presets.ts`
- `packages/docs/src/app/docs/date-picker/demos/date-picker-quarter.ts`
- `packages/docs/src/app/docs/date-picker/demos/date-picker-range.ts`
- `packages/docs/src/app/docs/date-picker/demos/date-picker-render.ts`
- `packages/docs/src/app/docs/date-picker/demos/date-picker-time-events.ts`
- `packages/docs/src/app/docs/date-picker/demos/date-picker-time.ts`
- `packages/docs/src/app/docs/date-picker/demos/date-picker-week.ts`
