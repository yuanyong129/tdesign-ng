# DateRangePicker 日期范围 · 开发进度

> 本文件由 `pnpm gen:progress` 生成，请勿手改；进度真相是 `align-check` 与源码。

- 目录：`packages/ng-components/src/components/date-range-picker/`
- 文档页：`/date-range-picker`（`packages/docs/src/app/docs/date-range-picker/date-range-picker.component.ts`）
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
| 文档示例 | 7 个 |

## 组件明细

### `TDateRangePicker`（`<t-date-range-picker>`）

上游接口 `TdDateRangePickerProps`；上游属性 44、已对齐 33（75.0%）；深度债 0 项；未登记缺失 0 项。

**已实现输入**

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | DateRangeValue \| undefined | undefined | 选中的范围，受控用法。 |
| `defaultValue` | DateRangeValue \| undefined | undefined | 默认选中的范围，非受控用法。 |
| `valueType` | DatePickerValueType \| undefined | 'YYYY-MM-DD' | 回传值的格式：格式串 / time-stamp / Date；不传时按 mode 与是否带时间推导。 |
| `format` | string \| undefined | undefined | 输入框显示的日期格式，默认与 valueType 一致。 |
| `firstDayOfWeek` | number | 1 | 一周的起始日，0 为周日。 |
| `disableDate` | DisableDate \| undefined | undefined | 禁用日期，支持日期数组、范围对象与判断函数。 |
| `clearable` | boolean | false | 是否可清空。 |
| `disabled` | boolean | false | 是否禁用。 |
| `size` | 'small' \| 'medium' \| 'large' | 'medium' | 输入框尺寸。 |
| `placeholder` | string \| [string, string] \| undefined | ['开始日期', '结束日期'] | 两个输入框的占位文案。 |
| `presets` | PresetDateRange \| undefined | undefined | 预设范围：键为按钮文案，值为范围或返回范围的函数。 |
| `presetsPlacement` | PresetsPlacement | 'bottom' | 预设范围的摆放位置。 |
| `allowInput` | boolean | false | 是否允许在输入框里直接输入日期（Enter / 失焦提交）。 |
| `separator` | string \| undefined | '-' | 两个输入框之间的分隔符。 |
| `range` | DateValue[] \| Array<DateValue[]> \| ((date: DateValue) => boolean) \| undefined | undefined | 限制可选的日期范围：日期区间数组 / 区间数组的数组 / 判断函数。 `cancelRangeSelectLimit` 为 true 时本限制不再禁用面板单元格。 |
| `label` | string \| undefined | undefined | 前置标签文案。 |
| `tips` | string \| undefined | undefined | 提示文案。 |
| `status` | DatePickerStatus | 'default' | 校验状态。 |
| `borderless` | boolean | false | 无边框模式。 |
| `readonly` | boolean | false | 只读状态（不可编辑、不可展开面板）。 |
| `enableTimePicker` | boolean | false | 是否允许选择时间（面板只展示一侧日期 + 时间列）。 |
| `defaultTime` | string[] | ['00:00:00', '23:59:59'] | 未指定时间时开始 / 结束使用的默认时间。 |
| `needConfirm` | boolean | true | 是否点「确定」后才提交（开启时间选择时生效）。 |
| `mode` | DateRangePickerMode | 'date' | 面板模式：日期 / 周 / 月份 / 季度 / 年份，与上游取值一致。 周模式下两个面板按行展示 ISO 周，点击任意一天选中整周；month / quarter / year 模式下每个面板按年展示对应粒度的格子。 |
| `cell` | DateRangePickerCellRender \| undefined | undefined | 自定义面板单元格文案：回调收到该格的日期值，返回要显示的字符串（不支持返回模板）。 |
| `panelActiveDate` | DateRangePickerPanelActiveDate \| undefined | undefined | 没有选中值时，面板初始显示的年月；单个对象作用于两侧，`[左侧, 右侧]` 分别指定。 |
| `panelPreselection` | boolean | true | 在已有完整范围时，悬停日期是否显示预选高亮（false 时只高亮已选范围）。 |
| `cancelRangeSelectLimit` | boolean | false | 取消 `range` 区间对面板单元格的限制；`disableDate` 仍然生效。 |
| `disableTime` | DateRangePickerDisableTime \| undefined | undefined | 时间列禁用候选：收到两端日期与当前侧，返回每列要禁用的值。 |
| `timePickerProps` | DateRangePickerTimePickerProps \| undefined | undefined | 内嵌时间面板白名单（steps / hideDisabledTime）；格式、值与回调由组件掌握。 |
| `rangeInputProps` | DateRangePickerRangeInputProps \| undefined | undefined | 两侧原生编辑区配置白名单（只收 inputProps）；尺寸、边框、只读、占位与前后缀由组件掌握。 |
| `popupProps` | PopupOptions \| undefined | undefined | 弹层配置白名单（位置 / 触发方式 / 延时 / 箭头 / 层级 / 销毁 / 类名等）。 组件自身的显隐、禁用与面板容器类优先级最高。 |
| `suffixIcon` | DateRangePickerContent | undefined | 后缀图标，替换默认日历图标；支持纯文本或模板。 |

**已实现事件**

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `change` | DateRangePickerChangeEvent | 选中范围变化 |
| `visibleChange` | boolean | 弹层显隐变化 |
| `focus` | DateRangePickerFocusEvent | 输入框聚焦 |
| `blur` | DateRangePickerBlurEvent | 输入框失焦 |
| `inputChange` | DateRangePickerInputEvent | 输入框编辑（手输） |
| `pick` | DateRangePickerPickEvent | 面板单元格点击（每次点格都发，早于 change） |
| `confirm` | DateRangePickerConfirmEvent | 确认（点「确定」或两端齐自动确认） |
| `presetClick` | DateRangePickerPresetClickEvent | 预设点击 |
| `monthChange` | DateRangePickerMonthChangeEvent | 面板月份变化 |
| `yearChange` | DateRangePickerYearChangeEvent | 面板年份变化 |

**未实现（深度债）**

| 上游属性 | 类别 | 原因 |
| --- | --- | --- |
| `modelValue` | Angular 惯用映射 | Angular 用 value 双向绑定 |
| `onBlur` | Angular 惯用映射 | Angular 用 (blur) 输出 |
| `onChange` | Angular 惯用映射 | Angular 用 (change) 输出 |
| `onConfirm` | Angular 惯用映射 | Angular 用 (confirm) 输出，携带 date / partial / e；值未变化时也会发 |
| `onFocus` | Angular 惯用映射 | Angular 用 (focus) 输出 |
| `onInput` | Angular 惯用映射 | Angular 用 (inputChange) 输出，携带 input / value / partial / e |
| `onMonthChange` | Angular 惯用映射 | Angular 用 (monthChange) 输出，按 partial 区分两侧 |
| `onPick` | Angular 惯用映射 | Angular 用 (pick) 输出，每次点格都发（早于 change），携带 value / partial / e |
| `onPresetClick` | Angular 惯用映射 | Angular 用 (presetClick) 输出，携带 preset / e |
| `onYearChange` | Angular 惯用映射 | Angular 用 (yearChange) 输出，按 partial 区分两侧 |
| `prefixIcon` | Angular 惯用映射 | Angular 用 <t-icon tDateRangePickerPrefixIcon> 投影（前缀区，排在 label 之前） |

## 文档示例

- `packages/docs/src/app/docs/date-range-picker/demos/date-range-picker-appearance.ts`
- `packages/docs/src/app/docs/date-range-picker/demos/date-range-picker-basic.ts`
- `packages/docs/src/app/docs/date-range-picker/demos/date-range-picker-cell.ts`
- `packages/docs/src/app/docs/date-range-picker/demos/date-range-picker-options.ts`
- `packages/docs/src/app/docs/date-range-picker/demos/date-range-picker-presets.ts`
- `packages/docs/src/app/docs/date-range-picker/demos/date-range-picker-state.ts`
- `packages/docs/src/app/docs/date-range-picker/demos/date-range-picker-time.ts`
