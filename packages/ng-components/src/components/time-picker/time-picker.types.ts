import type { Content } from '../../_utils/content';
import type { InputOptions } from '../input/input-options';
import type { PopupOptions } from '../popup/popup.types';

/**
 * @zh 时间值，形如 `12:30:00`（具体格式由 `format` 决定）。
 * @en Time value like `12:30:00`; the exact shape follows `format`.
 */
export type TimePickerValue = string;

/**
 * @zh 时间选择的变化来源。
 * @en Source of a time picker change.
 */
export type TimePickerTrigger = 'confirm' | 'clear' | 'now';

/**
 * @zh 时间选择的变化事件。
 * @en Time picker change event.
 */
export interface TimePickerChangeEvent {
  /** @zh 变化后的值，清空时为 null @en Value after change; null when cleared */
  value: TimePickerValue | null;
  /** @zh 变化来源 @en Source of the change */
  trigger: TimePickerTrigger;
}

/** @zh 时间列的类型 @en Type of a time column */
export type TimePickerColumnType = 'hour' | 'minute' | 'second';

/**
 * @zh 时间面板的一列。
 * @en One column of the time panel.
 */
export interface TimePickerColumn {
  /** @zh 列类型 @en Column type */
  type: TimePickerColumnType;
  /** @zh 该列的候选项（两位数字符串） @en Candidates of the column (two-digit strings) */
  items: string[];
}

/**
 * @zh 时间值的各部分组成。
 * @en Parsed parts of a time value.
 */
export interface TimeParts {
  hour: number;
  minute: number;
  second: number;
}

/**
 * @zh 预设时间：键为按钮文案，值为时间或返回时间的函数。
 * @en Preset times: key is the button label, value is a time or a factory.
 */
export type PresetTime = Record<string, TimePickerValue | (() => TimePickerValue)>;

/**
 * @zh 各列被禁用的候选值。
 * @en Disabled candidates of each column.
 */
export interface DisableTimeResult {
  hour?: number[];
  minute?: number[];
  second?: number[];
  millisecond?: number[];
}

/**
 * @zh 禁用时间的判断函数，返回每列需要禁用的候选值。
 * @en Predicate returning the candidates to disable for each column.
 */
export type DisableTime = (
  hour: number,
  minute: number,
  second: number,
  millisecond: number,
) => DisableTimeResult | undefined;

/**
 * @zh 输入框的校验状态。
 * @en Validation status of the input.
 */
export type TimePickerStatus = 'default' | 'success' | 'warning' | 'error';

/**
 * @zh 标签、提示与图标这类富内容入参：纯文本或模板。
 * @en Rich content input such as label, tips or icon: plain text or a template.
 */
export type TimePickerContent = Content;

/**
 * @zh `selectInputProps` 的外观白名单：只收 TimePicker 实际消费、且不会与内部状态打架的字段。
 * 值、草稿、面板内容与显隐仍由 TimePicker 管理。
 * @en Whitelist for `selectInputProps`: only fields the TimePicker actually consumes and that do not
 * conflict with component-owned state. Value, draft, panel content and visibility stay owned here.
 */
export interface TimePickerSelectInputProps {
  /** @zh 输入框尺寸 @en Input size */
  size?: 'small' | 'medium' | 'large';
  /** @zh 校验状态 @en Validation status */
  status?: TimePickerStatus;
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
 * @zh 弹层展开事件：携带触发事件与来源。
 * @en Panel open event carrying the triggering event and source.
 */
export interface TimePickerOpenEvent {
  /** @zh 触发这次展开的事件 @en Event that triggered the open */
  e?: MouseEvent;
  /** @zh 触发来源（如 trigger-element-click / input-click） @en Trigger source */
  trigger?: string;
}

/**
 * @zh 弹层关闭事件：携带触发事件与来源。
 * @en Panel close event carrying the triggering event and source.
 */
export interface TimePickerCloseEvent {
  /** @zh 触发这次关闭的事件；只读 / 禁用导致的强制关闭没有事件 @en Event that triggered the close, if any */
  e?: MouseEvent;
  /** @zh 触发来源（如 trigger-element-click / escape / outside） @en Trigger source */
  trigger?: string;
}

/**
 * @zh 聚焦事件：携带当前值与输入框文本。
 * @en Focus event carrying the current value and input text.
 */
export interface TimePickerFocusEvent {
  /** @zh 当前时间值 @en Current time value */
  value: TimePickerValue;
  /** @zh 输入框里显示的文本 @en Text currently shown in the input */
  inputValue?: string;
  /** @zh 原生聚焦事件 @en Native focus event */
  e: FocusEvent;
}

/**
 * @zh 失焦事件：携带当前值与失焦前的输入框文本。
 * @en Blur event carrying the current value and the text before blur.
 */
export interface TimePickerBlurEvent {
  /** @zh 当前时间值 @en Current time value */
  value: TimePickerValue;
  /** @zh 失焦前输入框里的文本 @en Text in the input before blur */
  inputValue?: string;
  /** @zh 原生失焦事件 @en Native blur event */
  e: FocusEvent;
}

/**
 * @zh 手输事件：逐次携带输入框文本。
 * @en Editor input event carrying the input text on each keystroke.
 */
export interface TimePickerInputEvent {
  /** @zh 当前时间值 @en Current time value */
  value: TimePickerValue;
  /** @zh 输入框里的文本 @en Text in the input */
  input: string;
  /** @zh 原生输入事件 @en Native input event */
  e: InputEvent;
}

/**
 * @zh 面板列点击事件：每次切换时 / 分 / 秒候选都会发出，早于「确定」。
 * @en Column pick event: emitted on every hour / minute / second candidate click, before confirm.
 */
export interface TimePickerPickEvent {
  /** @zh 面板当前的草稿时间 @en Current draft time in the panel */
  value: TimePickerValue;
  /** @zh 原始鼠标事件 @en Original mouse event */
  e: MouseEvent;
}
