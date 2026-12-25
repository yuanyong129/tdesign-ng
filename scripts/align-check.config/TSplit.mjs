import { ANGULAR_EVENT_IGNORES } from './shared.mjs';

export default {
  upstream: 'split',
  upstreamInterface: 'TdSplitProps',
  renames: {},
  angularOnly: [],
  ignoreUpstream: {
    ...ANGULAR_EVENT_IGNORES,
    onResize: 'Angular 用 (resize) 输出，载荷 sizes: number[]',
    onResizeStart: 'Angular 用 (resizeStart) 输出，载荷 sizes: number[]',
    onResizeEnd: 'Angular 用 (resizeEnd) 输出，载荷 sizes: number[]',
  },
};
