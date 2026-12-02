import type { Content } from '../../_utils/content';
import type { InputOptions } from '../input/input-options';
import type { PopupOptions } from '../popup/popup.types';
import type {
  DatePickerMonthChangeTrigger,
  DatePickerStatus,
  DatePickerValueType,
  DatePickerYearChangeTrigger,
  DateValue,
  PanelActiveDate,
} from '../date-picker/date-picker.types';

/**
 * @zh 日期范围值：`[开始日期, 结束日期]`，未选择时为空数组。
 * @en Date range value: `[start, end]`, empty array when nothing is selected.
 */
export type DateRangeValue = DateValue[];

/**
 * @zh 日期范围变化来源。
 * @en Source of a date range change.
 */
export type DateRangePickerTrigger = 'pick' | 'clear' | 'preset' | 'enter' | 'confirm';

/**
 * @zh 日期范围变化事件。
 * @en Date range change event.
 */
export interface DateRangePickerChangeEvent {
  /** @zh 变化后的范围值 @en Range value after the change */
  value: DateRangeValue;
  /** @zh 变化来源 @en Source of the change */
  trigger: DateRangePickerTrigger;
}

/**
 * @zh 预设范围：键为按钮文案，值为范围或返回范围的函数。
 * @en Preset ranges: key is the button label, value is a range or a factory.
 */
export type PresetDateRange = Record<string, DateRangeValue | (() => DateRangeValue)>;

/**
 * @zh 范围选择器的两侧，取值与上游 `DateRangePickerPartial` 一致。
 * @en The two sides of a range picker, same values as upstream `DateRangePickerPartial`.
 */
export type DateRangePickerPartial = 'start' | 'end';

/**
 * @zh 范围选择器的面板模式，取值与上游 `mode` 校验一致。
 * @en Panel mode of the range picker, same values as upstream `mode`.
 */
export type DateRangePickerMode = 'date' | 'week' | 'month' | 'quarter' | 'year';

/**
 * @zh 范围选择器的校验状态（与 DatePicker 一致）。
 * @en Validation status of the range picker (same as DatePicker).
 */
export type DateRangePickerStatus = DatePickerStatus;

/**
 * @zh 标签、提示与图标这类富内容入参：纯文本或模板。
 * @en Rich content input such as tips or icon: plain text or a template.
 */
export type DateRangePickerContent = Content;

/**
 * @zh 自定义面板单元格文案的回调：参数是该格的日期值，返回要显示的字符串。
 * 与 DatePicker 的 `cell` 一致，只支持返回字符串（不支持返回模板）。
 * @en Callback for custom panel cell text: receives the cell value and returns the displayed string.
 * Same as DatePicker `cell`, string results only (templates are not supported).
 */
export type DateRangePickerCellRender = (value: DateValue) => string;

/**
 * @zh 面板初始年月：单个对象同时作用于两侧，或 `[左侧, 右侧]` 分别指定。
 * @en Initial panel year/month: one object for both sides, or `[left, right]`.
 */
export type DateRangePickerPanelActiveDate =
  | PanelActiveDate
  | [PanelActiveDate | undefined, PanelActiveDate | undefined];

/**
 * @zh `disableTime` 的返回值：每列需要禁用的候选值。
 * @en Return value of `disableTime`: disabled candidates per column.
 */
export interface DateRangePickerDisabledTime {
  /** @zh 被禁用的小时 @en Disabled hours */
  hour?: number[];
  /** @zh 被禁用的分钟 @en Disabled minutes */
  minute?: number[];
  /** @zh 被禁用的秒 @en Disabled seconds */
  second?: number[];
}

/**
 * @zh 时间列禁用候选的回调，签名与上游一致：收到两端日期与当前侧，返回各列要禁用的值。
 * @en Disabled time candidates callback; same signature as upstream: receives both dates and the
 * current side, returns the values to disable per column.
 */
export type DateRangePickerDisableTime = (
  times: Array<Date | null>,
  context: { partial: DateRangePickerPartial },
) => DateRangePickerDisabledTime | undefined;

/**
 * @zh 范围选择器内嵌时间面板的白名单配置。格式、值与回调由组件掌握。
 * @en Whitelisted options for the embedded time panel. Format, value and callbacks stay component-owned.
 */
export interface DateRangePickerTimePickerProps {
  /** @zh 每列步长，顺序为时 / 分 / 秒 @en Step per column, ordered hour / minute / second */
  steps?: Array<string | number>;
  /** @zh 是否隐藏被禁用的候选项（false 时置灰显示） @en Whether disabled candidates are hidden */
  hideDisabledTime?: boolean;
}

/**
 * @zh `rangeInputProps` 的白名单：只有两侧原生编辑区的配置可透传，尺寸 / 边框 / 只读 / 占位 /
 * 前后缀图标与标签都由 DateRangePicker 自身掌握。
 * @en Whitelist for `rangeInputProps`: only the native editors are configurable. Size, border,
 * readonly, placeholder, prefix/suffix icons and label stay component-owned.
 */
export interface DateRangePickerRangeInputProps {
  /** @zh 两侧原生输入配置白名单，单个对象同时作用于两侧，数组分别配置左 / 右 @en Editor options for both sides, shared or per side */
  inputProps?: InputOptions | ReadonlyArray<InputOptions | undefined>;
}

/**
 * @zh 弹层配置白名单，与其它复合组件共用 `PopupOptions`。
 * @en Popup option whitelist, sharing `PopupOptions` with the other compound components.
 */
export type DateRangePickerPopupProps = PopupOptions;

/**
 * @zh 聚焦事件：携带当前范围与聚焦的一侧。
 * @en Focus event carrying the current range and the focused side.
 */
export interface DateRangePickerFocusEvent {
  /** @zh 当前范围值 @en Current range value */
  value: DateRangeValue;
  /** @zh 触发的一侧 @en The side that triggered it */
  partial: DateRangePickerPartial;
  /** @zh 原生聚焦事件 @en Native focus event */
  e: FocusEvent;
}

/**
 * @zh 失焦事件：携带当前范围与失焦的一侧。
 * @en Blur event carrying the current range and the blurred side.
 */
export interface DateRangePickerBlurEvent {
  /** @zh 当前范围值 @en Current range value */
  value: DateRangeValue;
  /** @zh 触发的一侧 @en The side that triggered it */
  partial: DateRangePickerPartial;
  /** @zh 原生失焦事件 @en Native blur event */
  e: FocusEvent;
}

/**
 * @zh 点击面板单元格事件：每次点格都会发出，早于 `(change)`。
 * @en Cell click event; emitted on every cell click, before `(change)`.
 */
export interface DateRangePickerPickEvent {
  /** @zh 被点击单元格对应的日期值 @en Date value of the clicked cell */
  value: DateValue;
  /** @zh 被写入的一侧 @en The side that received the value */
  partial: DateRangePickerPartial;
  /** @zh 原始鼠标事件 @en Original mouse event */
  e: MouseEvent;
}

/**
 * @zh 输入框编辑事件：手输时逐次发出。
 * @en Editor input event; emitted while typing.
 */
export interface DateRangePickerInputEvent {
  /** @zh 当前输入框里的文本 @en Text currently in the editor */
  input: string;
  /** @zh 当前范围值 @en Current range value */
  value: DateRangeValue;
  /** @zh 触发的一侧 @en The side that triggered it */
  partial: DateRangePickerPartial;
  /** @zh 原生输入事件 @en Native input event */
  e: InputEvent;
}

/**
 * @zh 确认事件：点「确定」或两端齐全自动确认时发出，即使值没有变化也会发出。
 * @en Confirm event: emitted on the confirm button or the automatic confirmation when both sides
 * are complete, even when the value did not change.
 */
export interface DateRangePickerConfirmEvent {
  /** @zh 两端日期，未选择的一侧为 null @en Both dates; null for the side that is not selected */
  date: Array<Date | null>;
  /** @zh 触发的一侧 @en The side that triggered it */
  partial: DateRangePickerPartial;
  /** @zh 原始鼠标事件（自动确认时没有） @en Original mouse event, if any */
  e?: MouseEvent;
}

/**
 * @zh 预设点击事件：携带被点击的预设与原始事件。
 * @en Preset click event carrying the clicked preset and the original event.
 */
export interface DateRangePickerPresetClickEvent {
  /** @zh 被点击的预设（`{ 文案: 范围 }`） @en The clicked preset (`{ label: range }`) */
  preset: PresetDateRange;
  /** @zh 原始鼠标事件 @en Original mouse event */
  e: MouseEvent;
}

/**
 * @zh 面板月份变化事件，按侧通知。
 * @en Panel month change event, reported per side.
 */
export interface DateRangePickerMonthChangeEvent {
  /** @zh 变化的一侧 @en The side that changed */
  partial: DateRangePickerPartial;
  /** @zh 变化后的月份（0~11） @en Month after change (0-11) */
  month: number;
  /** @zh 当前已提交的日期（未选的一侧不出现） @en Currently committed dates */
  date: Date[];
  /** @zh 变化来源 @en Source of the change */
  trigger: DatePickerMonthChangeTrigger;
  /** @zh 触发这次变化的事件（下拉选择时可能没有） @en Event that triggered the change, if any */
  e?: MouseEvent;
}

/**
 * @zh 面板年份变化事件，按侧通知。
 * @en Panel year change event, reported per side.
 */
export interface DateRangePickerYearChangeEvent {
  /** @zh 变化的一侧 @en The side that changed */
  partial: DateRangePickerPartial;
  /** @zh 变化后的年份 @en Year after change */
  year: number;
  /** @zh 当前已提交的日期（未选的一侧不出现） @en Currently committed dates */
  date: Date[];
  /** @zh 变化来源 @en Source of the change */
  trigger: DatePickerYearChangeTrigger;
  /** @zh 触发这次变化的事件（下拉选择时可能没有） @en Event that triggered the change, if any */
  e?: MouseEvent;
}

/**
 * @zh 范围选择器使用的值类型（与 DatePicker 一致，额外允许季度 / 周格式串）。
 * @en Value type used by the range picker (same as DatePicker, also allowing quarter/week formats).
 */
export type DateRangePickerValueType = DatePickerValueType;
