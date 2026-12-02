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
      // 白名单透传（inputProps / selectInputProps / popupProps）、焦点与年月变化事件。
      'disableTime': '[D1] 面板时间列的禁用候选依赖内嵌 TimePickerPanel 的 disableTime 白名单，本批未接入；时间列仍可自由选择。',
      'timePickerProps': '[D1] 时间面板的透传需要内嵌 TimePicker 的配置白名单（columns / steps / format 等），本批只按显示格式生成时/分/秒列，未开放透传。',
      'onClear': '[D1] 清空已包含在 (change) 的 trigger="clear" 里，不额外暴露 onClear 回调；需要原生事件时在 (change) 中按 trigger 分支处理。',
      'onConfirm': '[D1] 确认已包含在 (change) 的 trigger="confirm" 里，不额外暴露 onConfirm 回调。',
      'onPick': '[D1] 选中已包含在 (change) 的 trigger="pick" 里，不额外暴露 onPick 回调。',
      'onPresetClick': '[D1] 预设已包含在 (change) 的 trigger="preset" 里，不额外暴露 onPresetClick 回调。',
      'onMonthChange': 'Angular 用 (monthChange) 输出',
      'onYearChange': 'Angular 用 (yearChange) 输出',
      'prefixIcon': '[D1] 上游在前缀区渲染图标，本库前缀区目前只放 label，没有 prefixIcon 入口；补投影槽时与 label 的排布一起处理。',
      'onChange': 'Angular 用 (change) 输出',
      'modelValue': 'Angular 用 value 双向绑定',
    },
  };
