import { ANGULAR_EVENT_IGNORES } from './shared.mjs';

export default {
  upstream: 'split',
  upstreamInterface: 'TdSplitPanelProps',
  renames: {},
  angularOnly: [],
  ignoreUpstream: {
    ...ANGULAR_EVENT_IGNORES,
  },
};
