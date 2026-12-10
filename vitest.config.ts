import { defineConfig } from 'vitest/config';

/**
 * 单元测试只覆盖「纯逻辑」模块（_utils、*-utils、*-model、颜色/日期换算等），
 * 不在这里跑 Angular 组件测试（组件行为仍靠 `verify:session` + CDP 探针）。
 *
 * 这样做的原因：组件测试需要 TestBed + DOM 环境与额外构建链路，
 * 而当前最缺的是纯函数层的回归保护（日期换算、树模型、颜色转换、类名/类型判断）。
 */
export default defineConfig({
  test: {
    include: ['packages/ng-components/src/**/*.spec.ts', 'packages/icons/src/**/*.spec.ts'],
    environment: 'node',
    reporters: ['default'],
  },
});
