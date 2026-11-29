export default {
  upstream: 'cascader', upstreamInterface: 'TdCascaderProps', renames: {},
  angularOnly: ['popupVisibleChangeContext'],
  ignoreUpstream: {
    modelValue: 'Angular 用 [(value)] 双向绑定与 ControlValueAccessor',
    onChange: 'Angular 用 (change) 输出 value/source/node/option/e',
    onRemove: 'Angular 用 (remove) 输出 value/node/e',
    onFocus: 'Angular 用 (focus) 输出 value/e',
    onBlur: 'Angular 用 (blur) 输出 value/inputValue/e',
    onPopupVisibleChange: 'Angular 用 (popupVisibleChange) 双向绑定，(popupVisibleChangeContext) 提供 visible/trigger/e',
  },
};
