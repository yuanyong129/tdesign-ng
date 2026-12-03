export default {
  upstream: 'breadcrumb',
  upstreamInterface: 'TdBreadcrumbItemProps',
  renames: {},
  angularOnly: [],
  ignoreUpstream: {
    default: 'Angular 用 <ng-content> 承载面包屑文字',
    router: 'Angular 用 DI 注入 Router（可选），不接受 Vue Router 实例输入',
    onClick: 'Angular 用原生 (click)；options 支持 onClick(MouseEvent) 回调',
  },
};
