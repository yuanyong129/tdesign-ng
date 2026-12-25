export default {
  upstream: 'scrollbar',
  // 官方 1.21.0 新增组件（基线 1.21.1）：10 个输入同名对齐；onScroll 在 Angular 侧表达为 (scroll) 输出，
  // 载荷 { scrollTop, scrollLeft } 与上游 onScroll 的入参一致（事件映射，不计入已对齐）。
  ignoreUpstream: {
    'onScroll': 'Angular 用 (scroll) 输出，载荷 { scrollTop, scrollLeft }',
  },
};
