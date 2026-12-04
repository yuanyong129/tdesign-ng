#!/usr/bin/env node
/**
 * 可访问性巡检：逐条打开文档站路由，注入 axe-core 跑 WCAG 2.0/2.1 A/AA 规则，
 * 汇总 serious / critical 违规。用法与 qa-routes.mjs 对齐：
 *
 *   node scripts/qa-a11y.mjs                         # 全路由 @1400
 *   node scripts/qa-a11y.mjs --width=390             # 移动端
 *   node scripts/qa-a11y.mjs --routes=/dialog,/menu  # 只跑指定路由
 *   node scripts/qa-a11y.mjs --json                  # 结构化输出
 *
 * 前置：dev server（默认 http://localhost:4301）+ headless Edge（默认 CDP 9411）。
 *
 * 判定：serious / critical 违规会让命令 exit 1；moderate / minor 只统计不拦。
 * 注意：组件库的示例区大量使用纯图标按钮，axe 的 color-contrast / button-name
 * 在示例里可能报噪声，先看规则名再决定是否修。
 *
 * 组件 token 级 color-contrast（如 TButton danger 4.32 / warning 3.11 / success 3.15 /
 * ghost primary 2.37）会持续报；这些不在 docs 层静默改配色，验收时看「非 token 类违规」
 * （外壳对比度、label-content-name-mismatch、button-name、结构/ARIA）是否归零。
 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const BASE = process.env.PAGE_BASE ?? 'http://localhost:4301';
const CDP = process.env.CDP_ENDPOINT ?? 'http://127.0.0.1:9411';
const require = createRequire(import.meta.url);
const axeSource = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

const navSrc = readFileSync('packages/docs/src/app/docs/nav.ts', 'utf8');
const allRoutes = [...new Set([...navSrc.matchAll(/path:\s*'(\/[^']+)'/g)].map((m) => m[1]))];
const argRoutes = process.argv.find((a) => a.startsWith('--routes='));
const routes = argRoutes ? argRoutes.slice(9).split(',').filter(Boolean) : allRoutes;
const widthArg = process.argv.find((a) => a.startsWith('--width='));
const width = Number(widthArg ? widthArg.slice(8) : 1400);
const jsonOut = process.argv.includes('--json');

const list = await (await fetch(`${CDP}/json/list`)).json();
const target = list.find((t) => t.type === 'page');
if (!target) {
  console.error('CDP 没有可用的 page target。');
  process.exit(1);
}

const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((res, rej) => {
  ws.addEventListener('open', res, { once: true });
  ws.addEventListener('error', rej, { once: true });
});

let seq = 0;
const pending = new Map();
ws.addEventListener('message', (event) => {
  const msg = JSON.parse(event.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    msg.error ? reject(new Error(JSON.stringify(msg.error))) : resolve(msg.result);
  }
});
const send = (method, params = {}) => {
  const id = ++seq;
  const timeout = new Promise((_, reject) =>
    setTimeout(() => reject(new Error(`CDP timeout: ${method}`)), 20000),
  );
  const response = new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
  ws.send(JSON.stringify({ id, method, params }));
  return Promise.race([response, timeout]);
};
const evaluate = async (expression) => {
  const r = await send('Runtime.evaluate', {
    expression,
    returnByValue: true,
    awaitPromise: true,
  });
  if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 300));
  return r.result.value;
};

await send('Page.enable');
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', {
  width,
  height: 900,
  deviceScaleFactor: 1,
  mobile: width < 600,
});

const results = [];
for (const route of routes) {
  await send('Page.navigate', { url: BASE + route });
  await new Promise((r) => setTimeout(r, 1400));
  try {
    await evaluate(axeSource);
    const raw = await evaluate(`axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
      resultTypes: ['violations']
    }).then(r => JSON.stringify(r.violations.map(v => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      nodes: v.nodes.length,
      target: v.nodes[0]?.target?.join(' ') ?? ''
    }))))`);
    const violations = JSON.parse(raw);
    results.push({ route, violations });
  } catch (error) {
    results.push({ route, error: String(error).slice(0, 200) });
  }
}

const order = { critical: 0, serious: 1, moderate: 2, minor: 3 };
const summary = results.map((r) => {
  const serious = (r.violations ?? []).filter(
    (v) => v.impact === 'serious' || v.impact === 'critical',
  );
  return {
    route: r.route,
    error: r.error,
    serious: serious.length,
    moderate: (r.violations ?? []).filter((v) => v.impact === 'moderate').length,
    top: serious
      .sort((a, b) => (order[a.impact] ?? 9) - (order[b.impact] ?? 9))
      .slice(0, 5)
      .map((v) => `${v.id}(${v.impact}, ${v.nodes})`),
  };
});

const bad = summary.filter((r) => r.serious > 0 || r.error);
const payload = {
  base: BASE,
  width,
  total: summary.length,
  badCount: bad.length,
  bad,
  sample: summary.slice(0, 10),
};

if (jsonOut) {
  console.log(JSON.stringify(payload, null, 2));
} else {
  for (const item of summary) {
    const tag = item.error ? 'ERROR' : item.serious ? 'FAIL' : 'ok';
    console.log(
      `${tag.padEnd(5)} ${item.route.padEnd(24)} serious=${item.serious} moderate=${item.moderate}` +
        (item.top?.length ? `  ${item.top.join(', ')}` : '') +
        (item.error ? `  ${item.error}` : ''),
    );
  }
  console.log(`\n合计 ${summary.length} 条路由，serious/critical 命中的 ${bad.length} 条。`);
}

process.exit(bad.length ? 1 : 0);
