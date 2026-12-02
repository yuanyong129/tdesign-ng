export default {
  upstream: 'tree',
  upstreamInterface: 'TdTreeProps',
  renames: {},
  // loading：整树加载态（上游只有节点的 load 回调，没有整树 loading）；size：只保留属性位，vendor tree less 无 t-size-* 规则
  angularOnly: ['loading', 'size'],
  ignoreUpstream: {
    // 内容与事件：Angular 形态差异，不是未实现能力
    modelValue: 'Angular 用 value + [(value)] 双向绑定',
    operations: 'Angular 用 <ng-template tTreeOperations> 插槽投影',
    onActive: 'Angular 用 (active) 输出 { value, node, e, trigger }',
    onChange: 'Angular 用 (change) 输出 { value, node, e, trigger }',
    onClick: 'Angular 用 (click) 输出 { node, e }',
    onExpand: 'Angular 用 (expand) 输出 { value, node, e, trigger }',
    onLoad: 'Angular 用 load 回调输入承担加载通知；同名输出与输入冲突，不提供',
    onScroll: 'Angular 用 (scrollChange) 输出 { e }；scroll 输入占用了同名成员',
    onDragStart: 'Angular 用 (dragStart) 输出 { node, e }',
    onDragEnd: 'Angular 用 (dragEnd) 输出 { node, e }',
    onDragOver: 'Angular 用 (dragOver) 输出 { node, e }',
    onDragLeave: 'Angular 用 (dragLeave) 输出 { node, e }',
    onDrop: 'Angular 用 (drop) 输出 { dragNode, dropNode, dropPosition, e }',
  },
};
