import type { Content } from '../../_utils/content';
import type { InputOptions } from '../input/input-options';
import type { PopupOptions } from '../popup/popup.types';

/**
 * @zh 日期值：字符串、时间戳或 Date。
 * @en Date value: a string, a timestamp or a Date.
 */
export type DateValue = string | number | Date;

/**
 * @zh 输入框的校验状态。
 * @en Validation status of the input.
 */
export type DatePickerStatus = 'default' | 'success' | 'warning' | 'error';

/**
 * @zh 标签、提示与图标这类富内容入参：纯文本或模板。
 * @en Rich content input such as label, tips or icon: plain text or a template.
 */
export type DatePickerContent = Content;

/**
 * @zh 回传值的格式。
 * - `YYYY-MM-DD` 等格式串：按格式输出字符串
 * - `time-stamp`：时间戳
 * - `Date`：Date 对象
 * @en Format of the emitted value.
 */
export type DatePickerValueType =
  | 'time-stamp'
  | 'Date'
  | 'YYYY'
  | 'YYYY-MM'
  | 'YYYY-[Q]Q'
  | 'YYYY-[W]WW'
  | 'YYYY-MM-DD'
  | 'YYYY-MM-DD HH'
  | 'YYYY-MM-DD HH:mm'
  | 'YYYY-MM-DD HH:mm:ss'
  | 'YYYY-MM-DD HH:mm:ss:SSS';

/**
 * @zh 可选范围：`[start, end]` 数组窗口，或返回是否可选的判断函数。
 * @en Selectable range: a `[start, end]` window or a predicate.
 */
export type DatePickerRange = DateValue[] | ((date: DateValue) => boolean);

/**
 * @zh 禁用日期的范围配置。
 * @en Disabled date range configuration.
 */
export interface DisableDateObj {
  /** @zh 早于 from 的日期禁用（含 from？不，从 from 起可选） @en Dates before `from` are disabled */
  from?: DateValue;
  /** @zh 晚于 to 的日期禁用 @en Dates after `to` are disabled */
  to?: DateValue;
  /** @zh 早于 before 的日期禁用 @en Dates before `before` are disabled */
  before?: DateValue;
  /** @zh 晚于 after 的日期禁用 @en Dates after `after` are disabled */
  after?: DateValue;
}

/**
 * @zh 禁用日期：精确日期数组、范围对象或判断函数。
 * @en Disabled dates: an array, a range object or a predicate.
 */
export type DisableDate = DateValue[] | DisableDateObj | ((date: Date) => boolean);

/**
 * @zh 预设日期：键为按钮文案，值为日期或返回日期的函数。
 * @en Preset dates: key is the button label, value is a date or a factory.
 */
export type PresetDate = Record<string, DateValue | (() => DateValue)>;

/**
 * @zh 预设日期的摆放位置。
 * @en Placement of the presets footer.
 */
export type PresetsPlacement = 'left' | 'top' | 'right' | 'bottom';

/**
 * @zh 面板初始年月，用于没有选中值时决定打开哪个月。
 * @en Initial panel year/month used when there is no selected value.
 */
export interface PanelActiveDate {
  /** @zh 年份，支持 Date / 时间戳 / `YYYY` 字符串 @en Year as Date, timestamp or `YYYY` string */
  year?: DateValue;
  /** @zh 月份，支持 1~12 的数字或日期 @en Month as 1~12 or a date */
  month?: DateValue;
}

/**
 * @zh 日期选择的变化来源。
 * @en Source of a date picker change.
 */
export type DatePickerTrigger =
  | 'pick'
  | 'clear'
  | 'confirm'
  | 'enter'
  | 'preset'
  | 'tag-remove';

/**
 * @zh 日期选择的变化事件。
 * @en Date picker change event.
 */
export interface DatePickerChangeEvent {
  /** @zh 变化后的值，清空时为 '' @en Value after change; '' when cleared */
  /** @zh 变化后的值，清空时为 ''；多选为数组 @en Value after change; '' when cleared; array in multiple mode */
  value: DatePickerValue | '';
  /** @zh 变化来源 @en Source of the change */
  trigger: DatePickerTrigger;
}

/**
 * @zh 选择器模式：日 / 周 / 月 / 季度 / 年。
 * @en Picker mode: date, week, month, quarter or year.
 */
export type DatePickerMode = 'date' | 'week' | 'month' | 'quarter' | 'year';

/**
 * @zh 面板里的一个日期格。
 * @en One date cell in the panel.
 */
export interface DatePickerCell {
  /** @zh 该格对应的日期 @en The date of the cell */
  date: Date;
  /** @zh 显示几号 @en Day of month */
  day: number;
  /** @zh 是否属于相邻月份 @en Whether it belongs to the previous/next month */
  additional: boolean;
}

/**
 * @zh 自定义面板单元格的回调，返回要显示的字符串。
 * @en Callback for custom panel cells; returns the displayed string.
 */
export type DateMultipleValue = DateValue[];

/** 日期选择器的值：单选是单个值，多选是数组。 */
export type DatePickerValue = DateValue | DateMultipleValue;

export type DatePickerCellRender = (value: DateValue) => string;

/**
 * @zh 自定义输入框回显的回调，返回要显示的字符串。
 * @en Callback for custom input display; returns the displayed string.
 */
export type DatePickerValueDisplay = (value: DateValue, displayValue: string) => string;

/**
 * @zh 月份变化的来源，取值与上游 `DatePickerMonthChangeTrigger` 一致。
 * @en Source of a month change, same values as upstream `DatePickerMonthChangeTrigger`.
 */
export type DatePickerMonthChangeTrigger =
  | 'month-select'
  | 'month-arrow-next'
  | 'month-arrow-previous'
  | 'today';

/**
 * @zh 年份变化的来源，取值与上游 `DatePickerYearChangeTrigger` 一致。
 * @en Source of a year change, same values as upstream `DatePickerYearChangeTrigger`.
 */
export type DatePickerYearChangeTrigger =
  | 'year-select'
  | 'year-arrow-next'
  | 'year-arrow-previous'
  | 'today';

/**
 * @zh 面板月份变化事件。
 * @en Panel month change event.
 */
export interface DatePickerMonthChangeEvent {
  /** @zh 变化后的月份（0~11） @en Month after change (0-11) */
  month: number;
  /** @zh 变化后用于定位面板的日期 @en Date used to position the panel after change */
  date: Date;
  /** @zh 变化来源 @en Source of the change */
  trigger: DatePickerMonthChangeTrigger;
  /** @zh 触发这次变化的事件（下拉选择时可能没有） @en Event that triggered the change, if any */
  e?: MouseEvent;
}

/**
 * @zh 面板年份变化事件。
 * @en Panel year change event.
 */
export interface DatePickerYearChangeEvent {
  /** @zh 变化后的年份 @en Year after change */
  year: number;
  /** @zh 变化后用于定位面板的日期 @en Date used to position the panel after change */
  date: Date;
  /** @zh 变化来源 @en Source of the change */
  trigger: DatePickerYearChangeTrigger;
  /** @zh 触发这次变化的事件（下拉选择时可能没有） @en Event that triggered the change, if any */
  e?: MouseEvent;
}

/**
 * @zh `selectInputProps` 的外观白名单：只收 DatePicker 实际消费、且不会与内部状态打架的字段。
 * 选中值、输入文本、面板内容与显隐仍由 DatePicker 管理。
 * @en Whitelist for `selectInputProps`: only fields the DatePicker actually consumes and that do not
 * conflict with component-owned state. Value, input text, panel content and visibility stay owned here.
 */
export interface DatePickerSelectInputProps {
  /** @zh 输入框尺寸 @en Input size */
  size?: 'small' | 'medium' | 'large';
  /** @zh 校验状态 @en Validation status */
  status?: DatePickerStatus;
  /** @zh 前置标签 @en Label before the input */
  label?: Content;
  /** @zh 输入框下方的提示 @en Tips below the input */
  tips?: Content;
  /** @zh 无边框模式 @en Borderless mode */
  borderless?: boolean;
  /** @zh 只读状态 @en Readonly state */
  readonly?: boolean;
  /** @zh 占位文案 @en Placeholder text */
  placeholder?: string;
  /** @zh 是否可清空 @en Whether the value can be cleared */
  clearable?: boolean;
  /** @zh 编辑区原生输入配置白名单 @en Whitelisted native editor options */
  inputProps?: InputOptions;
  /** @zh 弹层配置白名单 @en Whitelisted popup options */
  popupProps?: PopupOptions;
}

/**
 * @zh `disableTime` 的返回值：每列需要禁用的候选值。
 * @en Return value of `disableTime`: disabled candidates per column.
 */
export interface DatePickerDisabledTime {
  /** @zh 被禁用的小时 @en Disabled hours */
  hour?: number[];
  /** @zh 被禁用的分钟 @en Disabled minutes */
  minute?: number[];
  /** @zh 被禁用的秒 @en Disabled seconds */
  second?: number[];
  /** @zh 被禁用的毫秒（当前面板没有毫秒列，收下但不生效） @en Disabled milliseconds (no millisecond column yet) */
  millisecond?: number[];
}

/**
 * @zh 内嵌时间列的禁用候选回调，签名与上游一致：收到「当前草稿时间」组成的 Date，
 * 返回各列要禁用的值。默认置灰显示，可用 `timePickerProps.hideDisabledTime` 改为隐藏。
 * @en Disabled time candidates callback; same signature as upstream: receives a Date built from the
 * current draft time and returns the values to disable per column. Candidates are greyed out by
 * default; set `timePickerProps.hideDisabledTime` to hide them instead.
 */
export type DatePickerDisableTime = (time: Date) => DatePickerDisabledTime | undefined;

/**
 * @zh 内嵌时间面板的白名单配置。格式、值与回调由 DatePicker 掌握。
 * @en Whitelisted options for the embedded time panel. Format, value and callbacks stay component-owned.
 */
export interface DatePickerTimePickerProps {
  /** @zh 每列步长，顺序为时 / 分 / 秒 @en Step per column, ordered hour / minute / second */
  steps?: Array<string | number>;
  /** @zh 是否隐藏被禁用的候选项；默认 false（置灰显示） @en Whether disabled candidates are hidden; defaults to false (greyed) */
  hideDisabledTime?: boolean;
}

/**
 * @zh 面板点选事件：每次点击日期 / 周 / 月 / 季 / 年格或切换时间列都会发出，早于 `(change)`。
 * @en Panel pick event: emitted on every date / week / month / quarter / year cell click or time
 * column change, before `(change)`.
 */
export interface DatePickerPickEvent {
  /** @zh 按 `valueType` 格式化后的值 @en Value formatted with `valueType` */
  value: DateValue;
  /** @zh 该格对应的原始日期（时间列则是合并时间后的日期） @en Raw date of the cell (merged time for time columns) */
  date: Date;
  /** @zh 原始鼠标事件 @en Original mouse event */
  e: MouseEvent;
}

/**
 * @zh 确认事件：点「确定」时发出（早于 `(change)` 的 `trigger="confirm"`）。
 * @en Confirm event: emitted when the confirm button is clicked, before `(change)` with
 * `trigger="confirm"`.
 */
export interface DatePickerConfirmEvent {
  /** @zh 合并时间后的日期 @en Date with the selected time applied */
  date: Date;
  /** @zh 原始鼠标事件 @en Original mouse event */
  e: MouseEvent;
}

/**
 * @zh 清空事件：点清空图标时发出（早于 `(change)` 的 `trigger="clear"`）。
 * @en Clear event: emitted when the clear icon is clicked, before `(change)` with `trigger="clear"`.
 */
export interface DatePickerClearEvent {
  /** @zh 原始鼠标事件 @en Original mouse event */
  e: MouseEvent;
}

/**
 * @zh 预设点击事件：携带被点击的预设与原始事件。
 * @en Preset click event carrying the clicked preset and the original event.
 */
export interface DatePickerPresetClickEvent {
  /** @zh 被点击的预设（`{ 文案: 日期 }`） @en The clicked preset (`{ label: date }`) */
  preset: PresetDate;
  /** @zh 原始鼠标事件 @en Original mouse event */
  e: MouseEvent;
}
