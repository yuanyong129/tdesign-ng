export default {
  upstream: 'menu',
  upstreamInterface: 'TdMenuItemProps',
  renames: { onClick: 'click' },
  angularOnly: [],
  ignoreUpstream: {
    default: '[D1] Angular 用 <ng-content> 投影（同时提供 content 字符串入口），不再开同名 input',
    onClick: 'Angular 用 (click) 输出，参数 { e, value }',
    router: 'Angular 用 DI 注入 Router（可选），不需要接收 Vue Router 实例输入',
  },
};
