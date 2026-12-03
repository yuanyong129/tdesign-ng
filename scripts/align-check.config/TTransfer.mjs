export default {
  upstream: 'transfer',
  upstreamInterface: 'TdTransferProps',
  // 我们用 targetValue/defaultTargetValue 表达上游的 value/defaultValue/modelValue（Angular 侧避免与 t-transfer 的 value 语义混淆）
  renames: { value: 'targetValue', defaultValue: 'defaultTargetValue', modelValue: 'targetValue' },
  // sourceChecked/targetChecked/filter/searchPlaceholder/height/oneWay 是 Angular 侧增量能力
  angularOnly: ['sourceChecked', 'targetChecked', 'filter', 'searchPlaceholder', 'height', 'oneWay'],
  ignoreUpstream: {
    // 事件：Angular 用输出承载与上游等价的上下文
    onChange: 'Angular 用 (change) 输出 { value, movedKeys, source, target, data }',
    onCheckedChange: 'Angular 用 (checkedChange) 输出 { checked, sourceChecked, targetChecked, type }',
    onPageChange: 'Angular 用 (pageChange) 输出 { current, previous, pageSize, type }',
    onScroll: 'Angular 用 (scroll) 输出 { e, bottomDistance, type }',
    onSearch: 'Angular 用 (search) 输出 { query, type, trigger, e }',
  },
};
