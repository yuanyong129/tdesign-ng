import { ANGULAR_EVENT_IGNORES } from './shared.mjs';

export default {
  upstream: 'list',
  upstreamInterface: 'TdListProps',
  renames: {},
  // Angular 需要显式模板才能把数据行投影成任意内容（上游是 Vue slot + 内部 vnode）：
  // - items：数据驱动模式的数据源；不传时保持原有 <t-list-item> 内容投影模式，行为不变。
  // - height / maxHeight：上游靠调用方给根节点写 style 控制滚动容器高度，Angular 侧根节点是模板里的
  //   div，host 上的 style 落不到它，因此补成输入；虚拟滚动未设置时兜底 300px。
  // [tListItem] 是结构指令而不是输入，不参与 align-check，但属于同一套数据驱动 API。
  angularOnly: ['items', 'height', 'maxHeight'],
  ignoreUpstream: {
    ...ANGULAR_EVENT_IGNORES,
    onLoadMore: 'Angular 用 (loadMore) 输出',
    onScroll: 'Angular 用 (scrollChange) 输出，参数是 { originalEvent, scrollTop, scrollBottom }',
  },
};
