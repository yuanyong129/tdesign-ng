export default {
  upstream: 'auto-complete',
  upstreamInterface: 'TdAutoCompleteProps',
  renames: {},
  angularOnly: [],
  ignoreUpstream: {
    default: "[D2] 由 triggerElement 承接：Angular 把默认插槽与具名插槽合并成一个内容输入",
    modelValue: "[D1] Angular 用 [(value)] 双向绑定表达 v-model",
    textareaProps: "Angular 用内置单行 Input 承载编辑区（本库 AutoComplete 没有 textarea 模式）；上游 1.20.11 声明了 textareaProps 但 auto-complete.mjs 未消费，等同无操作",
    onBlur: "Angular 用 (blur) 输出",
    onChange: "Angular 用 (change) 输出",
    onClear: "Angular 用 (clear) 输出",
    onCompositionstart: "Angular 用 (compositionstart) 输出",
    onCompositionend: "Angular 用 (compositionend) 输出",
    onEnter: "Angular 用 (enter) 输出",
    onFocus: "Angular 用 (focus) 输出",
    onSelect: "Angular 用 (select) 输出",
  },
};
