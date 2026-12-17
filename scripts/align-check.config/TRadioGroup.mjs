import { ANGULAR_EVENT_IGNORES } from './shared.mjs';


export default {
    upstream: 'radio',
    upstreamInterface: 'TdRadioGroupProps',
    renames: {},
    // role="radiogroup" 的组名无法由上游 props 表达，透传 aria 命名。
    angularOnly: ['ariaLabel', 'ariaLabelledby'],
    ignoreUpstream: {
      ...ANGULAR_EVENT_IGNORES,
      'modelValue': 'Angular 用 [(value)] 双向绑定 + ControlValueAccessor',
    },
  };
