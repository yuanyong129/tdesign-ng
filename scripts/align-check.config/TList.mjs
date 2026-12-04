import { ANGULAR_EVENT_IGNORES } from './shared.mjs';


export default {
    upstream: 'list',
    upstreamInterface: 'TdListProps',
    renames: {},
    angularOnly: [],
    ignoreUpstream: {
      ...ANGULAR_EVENT_IGNORES,
      'scroll': '[D3] 列表项由调用方以 <t-list-item> 组件实例化（可自带模板、输入与事件），组件只能拿到这些实例，不能像上游 useListItems 那样读取默认内容的 vnode 后自行重排渲染，所以没有等价入口做窗口化。要实现虚拟滚动必须新增「数据 + 项模板」模式（改公开 API），本批不做；长列表请用分页或 (scrollChange) 自行窗口化。',
      'onLoadMore': 'Angular 用 (loadMore) 输出',
      'onScroll': 'Angular 用 (scrollChange) 输出，参数是 { originalEvent, scrollTop, scrollBottom }',
    },
  };
