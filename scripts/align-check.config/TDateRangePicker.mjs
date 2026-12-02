import { ANGULAR_EVENT_IGNORES } from './shared.mjs';


export default {
    upstream: 'date-picker',
    upstreamInterface: 'TdDateRangePickerProps',
    renames: {},
    angularOnly: [],
    ignoreUpstream: {
      ...ANGULAR_EVENT_IGNORES,
      // 第三层：range / label / tips / status / borderless / readonly 已实现；
      // 第四层：enableTimePicker / defaultTime / needConfirm 已实现；
      // A2：mode / cell / panelActiveDate / panelPreselection / cancelRangeSelectLimit /
      //     disableTime / timePickerProps / rangeInputProps / popupProps / suffixIcon 与全部事件已实现。
      // 上游 1.20.11 的 TdDateRangePickerProps 没有 multiple / valueDisplay / inputProps / selectInputProps，
      // 这三项不再登记（原先的条目只是历史残留）。
      'onInput': 'Angular 用 (inputChange) 输出，携带 input / value / partial / e',
      'onPick': 'Angular 用 (pick) 输出，每次点格都发（早于 change），携带 value / partial / e',
      'onConfirm': 'Angular 用 (confirm) 输出，携带 date / partial / e；值未变化时也会发',
      'onPresetClick': 'Angular 用 (presetClick) 输出，携带 preset / e',
      'onMonthChange': 'Angular 用 (monthChange) 输出，按 partial 区分两侧',
      'onYearChange': 'Angular 用 (yearChange) 输出，按 partial 区分两侧',
      'prefixIcon': 'Angular 用 <t-icon tDateRangePickerPrefixIcon> 投影（前缀区，排在 label 之前）',
      'onChange': 'Angular 用 (change) 输出',
      'modelValue': 'Angular 用 value 双向绑定',
    },
  };
