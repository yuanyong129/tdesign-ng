import { ANGULAR_EVENT_IGNORES } from './shared.mjs';


export default {
    upstream: 'checkbox',
    upstreamInterface: 'TdCheckboxGroupProps',
    renames: {},
    // role="group" 的组名无法由上游 props 表达（上游靠外部 label/slot），透传 aria 命名。
    angularOnly: ['ariaLabel', 'ariaLabelledby'],
    ignoreUpstream: {
      ...ANGULAR_EVENT_IGNORES,
      'modelValue': 'Angular 用 [(value)] 双向绑定 + ControlValueAccessor',
    },
  };
