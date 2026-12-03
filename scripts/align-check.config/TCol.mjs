

export default {
    upstream: 'grid',
    upstreamInterface: 'TdColProps',
    renames: {},
    angularOnly: [],
    ignoreUpstream: {
      tag: 'Angular 用固定宿主标签 <t-col>；要换语义标签需改成指令形态（<div tCol>），组件形态无法自定义 tag',
    },
  };
