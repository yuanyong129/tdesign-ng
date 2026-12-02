import { ANGULAR_EVENT_IGNORES } from './shared.mjs';


export default {
    upstream: 'time-picker',
    upstreamInterface: 'TdTimePickerProps',
    renames: {},
    angularOnly: [],
    ignoreUpstream: {
      ...ANGULAR_EVENT_IGNORES,
      // 已实现：三列时分秒 / format / steps / presets / disableTime / hideDisabledTime / allowInput、
      // 外观（borderless / readonly / status / tips / label / suffixIcon）、
      // 白名单透传（inputProps / selectInputProps / popupProps）、焦点 / 手输 / 展开关闭 / 列点击事件。
      'onClear': 'Angular 用 (change) 的 trigger="clear" 覆盖（点清空时同时派发）；不额外造 (clear)',
      'onConfirm': 'Angular 用 (change) 的 trigger="confirm" 覆盖（点「确定」时同时派发）；不额外造 (confirm)',
      'onInput': 'Angular 用 (inputChange) 输出，携带 value / input / e；上游 1.20.11 的 props.onInput 实际只接了 onInputChange',
      'onPick': 'Angular 用 (pick) 输出，每次切换时 / 分 / 秒候选都发（早于「确定」的 change）',
      'onOpen': 'Angular 用 (open) 输出，携带 e / trigger',
      'onClose': 'Angular 用 (close) 输出，携带 e / trigger',
      'onFocus': 'Angular 用 (focus) 输出，携带 value / inputValue / e',
      'onBlur': 'Angular 用 (blur) 输出，携带 value / inputValue / e',
      'prefixIcon': 'Angular 用 <t-icon tTimePickerPrefixIcon> 投影（前缀区）',
      'valueDisplay': 'Angular 用 <ng-template tTimePickerValueDisplay> 投影',
      'onChange': 'Angular 用 (change) 输出',
      'modelValue': 'Angular 用 value 双向绑定',
    },
  };
