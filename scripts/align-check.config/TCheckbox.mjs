import { ANGULAR_EVENT_IGNORES } from './shared.mjs';


export default {
    upstream: 'checkbox',
    upstreamInterface: 'TdCheckboxProps',
    renames: {},
    // Angular 用原生 input 承载复选框语义；上游通过 label 插槽给名字，
    // 无可见文字的用法（表格行选择等）需要透传 ARIA 命名，故补两个输入。
    angularOnly: ['ariaLabel', 'ariaLabelledby'],
    ignoreUpstream: {
      ...ANGULAR_EVENT_IGNORES,
      'modelValue': 'Angular 用 [(checked)] 双向绑定 + ControlValueAccessor',
      'default': '内容通过 ng-content 投影，无需 default 插槽属性',
    },
  };
