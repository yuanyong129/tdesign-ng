import { ANGULAR_EVENT_IGNORES } from './shared.mjs';
export default {
  upstream: 'select', upstreamInterface: 'TdSelectProps', renames: {},
  angularOnly: ['popupVisibleChangeContext'],
  ignoreUpstream: {
    ...ANGULAR_EVENT_IGNORES,
    modelValue: 'Angular 用 [(value)] 双向绑定与 ControlValueAccessor',
    prefixIcon: 'Angular 用内容投影 [tSelectPrefixIcon]',
    suffix: 'Angular 用内容投影 [tSelectSuffix]',
    onChange: 'Angular 用 (change) 输出 value/trigger/原始 option/selectedOptions/e，保留 event 别名',
    onClear: 'Angular 用 (clear) 输出原始 MouseEvent',
    onCreate: 'Angular 用 (create) 输出新建字符串值',
    onEnter: 'Angular 用 (enter) 输出 inputValue/value/e',
    onRemove: 'Angular 用 (remove) 输出 value/data/e，保留 option/event 别名',
    onSearch: 'Angular 用 (search) 输出搜索词，(inputChange) 提供 trigger/e',
    onInputChange: 'Angular 用 (inputChange) 输出 value/trigger/e',
    onPopupVisibleChange: 'Angular 用布尔 (popupVisibleChange) 双向绑定，(popupVisibleChangeContext) 提供触发上下文',
  },
};
