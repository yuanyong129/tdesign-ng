import { ANGULAR_EVENT_IGNORES } from './shared.mjs';


export default {
    upstream: 'date-picker',
    upstreamInterface: 'TdDatePickerProps',
    renames: {},
    angularOnly: [],
    ignoreUpstream: {
      ...ANGULAR_EVENT_IGNORES,
      // 已实现：第一/二层 + enableTimePicker / defaultTime / needConfirm + mode（date/week/month/quarter/year）、
      // 外观（status / tips / label / borderless / readonly / suffixIcon）、
      // 白名单透传（inputProps / selectInputProps / popupProps / timePickerProps）、
      // 时间列 disableTime，以及 pick / confirm / clear / preset-click / 焦点 / 年月变化事件。
      'onClear': 'Angular 用 (clear) 输出，携带 e；清空时 (change) 的 trigger="clear" 照常发出',
      'onConfirm': 'Angular 用 (confirm) 输出，携带 date / e；确认时 (change) 的 trigger="confirm" 照常发出',
      'onPick': 'Angular 用 (pick) 输出，携带 value / date / e；每次点格与切换时间列都会发（早于 change）',
      'onPresetClick': 'Angular 用 (presetClick) 输出，携带 preset / e',
      'onMonthChange': 'Angular 用 (monthChange) 输出',
      'onYearChange': 'Angular 用 (yearChange) 输出',
      'prefixIcon': 'Angular 用 <t-icon tDatePickerPrefixIcon> 投影（前缀区，排在 label 之前）',
      'onChange': 'Angular 用 (change) 输出',
      'modelValue': 'Angular 用 value 双向绑定',
    },
  };
