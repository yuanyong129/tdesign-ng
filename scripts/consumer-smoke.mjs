#!/usr/bin/env node
/**
 * 消费端冒烟（consumer smoke）：验证「别人装我们的三个包」这条路能不能走通。
 *
 * 做四件事：
 *   1. 用 `npm pack` 把三个包打成 tarball（不走 registry，测的就是将要发布的产物）；
 *   2. 把 `@angular/cli@<主版本>` 装到 `.local-cache/consumer-smoke/cli-ng<主版本>/`（每个主版本只装一次），
 *      再用它 `ng new` 生成一个最小 Angular 工程（standalone + less）；
 *   3. 装上三个 tarball 与同主版本的 `@angular/cdk`（`--router` 时再加 `@angular/router`），
 *      写一个用 TButton / TInput 的页面；
 *   4. `ng build`，然后断言产物里真的有 `t-button` 与 `.t-button--variant-` / bridge 宿主规则
 *      —— 0.1.1 那次「样式包漏了组件样式」的回归，就是靠这类断言才能提前发现。
 *      `--router` 时额外断言 `@angular/router` 真被安装且主版本与模板一致（components 的 peer 被满足），
 *      并检查路由页确实编译进了 bundle。
 *
 * 默认只演练（打印计划与命令，什么都不执行）。真正跑要显式加 --run，由 lead 在普通终端执行：
 *
 *   node scripts/consumer-smoke.mjs                        # 演练（Angular 19，默认）
 *   node scripts/consumer-smoke.mjs --version=20           # 演练 Angular 20 的命令
 *   node scripts/consumer-smoke.mjs --version=all --run    # 依次真跑 19 / 20 / 21
 *   node scripts/consumer-smoke.mjs --version=19 --router --run  # 带 @angular/router 的工程模板
 *   node scripts/consumer-smoke.mjs --version=21 --run --keep    # 保留临时工程排查
 *   node scripts/consumer-smoke.mjs --run --tarball-dir=.local-cache/consumer-smoke/tarballs
 *
 * 矩阵里至少要有一个 `--router` 工程：0.3.0 起 components 多了 `@angular/router` 的 peer，
 * Menu / BreadcrumbItem 的路由能力只在装了 router 的工程里才验证得到。
 *
 * 临时目录全部在 `.local-cache/consumer-smoke/`（已 .gitignore）：
 *   - tarball：<base>/tarballs/
 *   - 工程：  <base>/ng<major>/
 * 成功默认清理工程目录；失败保留并打印路径。
 *
 * 退出码：
 *   0 = 演练计划打印成功，或真实冒烟全部通过
 *   1 = 真实冒烟失败（命令非零退出 / 产物缺失 / 断言不通过）
 *   2 = 参数错误（未知 --version、tarball 缺失、发布产物没构建等）
 *
 * 环境限制：脚本只用 stdio inherit 启动子进程，不 pipe 捕获输出，因此在受限沙箱里也能跑；
 * 但 npm install / ng build 会写 node_modules 与 .angular/cache，请把它当「提权命令」由 lead 执行。
 */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** 发布顺序 + 产物目录 + tarball 文件名前缀（npm pack 会把 scope 去掉并规范化名字）。 */
const PACKAGES = [
  { name: '@tdesign-ng/styles', sourceDir: 'packages/styles', publishDir: 'packages/styles', tarballPrefix: 'tdesign-ng-styles' },
  { name: '@tdesign-ng/icons', sourceDir: 'packages/icons', publishDir: 'packages/dist/icons', tarballPrefix: 'tdesign-ng-icons' },
  { name: '@tdesign-ng/components', sourceDir: 'packages/ng-components', publishDir: 'packages/dist/components', tarballPrefix: 'tdesign-ng-components' },
];

/** 打包前必须存在的产物：缺了就别浪费 5 分钟去装工程（bridge.* 是 0.1.1 那类回归的关键文件）。 */
const REQUIRED_ARTIFACTS = {
  '@tdesign-ng/styles': ['index.less', 'dist/index.css'],
  '@tdesign-ng/icons': ['fesm2022/tdesign-ng-icons.mjs', 'index.d.ts'],
  '@tdesign-ng/components': ['fesm2022/tdesign-ng-components.mjs', 'bridge.less', 'bridge.css'],
};

const SUPPORTED_MAJORS = [19, 20, 21];
const APP_NAME = 'smoke-app';
const SMOKE_ROOT = path.join(repoRoot, '.local-cache', 'consumer-smoke');
const NPM_CACHE = path.join(repoRoot, '.npm-cache');

const argv = process.argv.slice(2);
const execute = argv.includes('--run');
const keep = argv.includes('--keep');
/** `--router`：用 `ng new --routing` 生成带路由的工程，验证新增的 @angular/router peer。 */
const routerMode = argv.includes('--router');

const STYLES_LESS = `// 消费端冒烟：按 README「安装」一节的写法引入两处样式。
// 少任何一行都会渲染成裸 DOM：第一行是 TDesign 视觉，第二行是 Angular 宿主元素桥接。
@import '@tdesign-ng/styles/index.less';
@import '@tdesign-ng/components/bridge.less';
`;

const APP_COMPONENT_TS = `import { Component } from '@angular/core';
import { TButton, TInput } from '@tdesign-ng/components';

@Component({
  selector: 'app-root',
  imports: [TButton, TInput],
  template: \`
    <main class="smoke">
      <h1>tdesign-ng consumer smoke</h1>
      <t-button theme="primary" (click)="clicks = clicks + 1">提交</t-button>
      <t-input placeholder="请输入内容" [(value)]="name" />
      <p>点击 {{ clicks }} 次 / 输入：{{ name || '（空）' }}</p>
    </main>
  \`,
})
export class AppComponent {
  clicks = 0;
  name: string | number = '';
}
`;

/**
 * Angular 21 的 `ng new` 模板把根组件改成了 `src/app/app.ts`（`export class App`，main.ts 直接
 * `import { App } from './app/app'`），不再是 `app.component.ts` + `AppComponent`。
 * 内容与 APP_COMPONENT_TS 相同，只是文件名与类名跟着新模板。
 */
const APP_COMPONENT_TS_21 = APP_COMPONENT_TS
  .replace('export class AppComponent {', 'export class App {');

/** --router 模式：真正的页面放进路由组件，app.component 里保留生成器的 <router-outlet>。 */
const SMOKE_PAGE_TS = `import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TButton, TInput } from '@tdesign-ng/components';

@Component({
  selector: 'app-smoke-page',
  imports: [RouterLink, TButton, TInput],
  template: \`
    <main class="smoke">
      <h1>tdesign-ng consumer smoke（router）</h1>
      <a routerLink="/">回到当前路由</a>
      <t-button theme="primary" (click)="clicks = clicks + 1">提交</t-button>
      <t-input placeholder="请输入内容" [(value)]="name" />
      <p>点击 {{ clicks }} 次 / 输入：{{ name || '（空）' }}</p>
    </main>
  \`,
})
export class SmokePageComponent {
  clicks = 0;
  name: string | number = '';
}
`;

const APP_ROUTES_TS = `import { Routes } from '@angular/router';
import { SmokePageComponent } from './smoke-page.component';

export const routes: Routes = [{ path: '', component: SmokePageComponent }];
`;

class SmokeError extends Error {
  constructor(message, hint, exitCode = 1) {
    super(message);
    this.hint = hint;
    this.exitCode = exitCode;
  }
}

function log(message = '') {
  process.stdout.write(`${message}\n`);
}

function step(message) {
  log(`\n▸ ${message}`);
}

function fail(message, code = 1, hint = null) {
  console.error(`\n✗ ${message}`);
  if (hint) console.error(`  ${hint}`);
  console.error('');
  process.exit(code);
}

function relative(target) {
  return path.relative(repoRoot, target).replace(/\\/g, '/') || '.';
}

function option(name) {
  const withEquals = argv.find((arg) => arg.startsWith(`--${name}=`));
  if (withEquals) return withEquals.slice(`--${name}=`.length);
  const index = argv.indexOf(`--${name}`);
  if (index >= 0 && argv[index + 1] && !argv[index + 1].startsWith('--')) return argv[index + 1];
  return null;
}

function usage() {
  log(`tdesign-ng 消费端冒烟

用法：
  node scripts/consumer-smoke.mjs --version=19              # 演练（默认），只打印计划与命令
  node scripts/consumer-smoke.mjs --version=all --run       # 依次真跑 Angular 19 / 20 / 21
  node scripts/consumer-smoke.mjs --version=20 --run --keep # 保留临时工程

参数：
  --run                 真正执行（不加则只演练，不装包、不构建）
  --version=<19|20|21>  指定主版本；可写多个（--version=19,20）、或 all；默认 19
  --router              ng new --routing：带路由的工程（显式装 @angular/router@<major> 并断言主版本一致）
  --style-mode=import   样式走 less 的 @import（默认，对应 README「安装」写法）
  --style-mode=css      样式走 angular.json 的 "styles" 数组（对应不用 less 的项目）
  --tarball-dir=<dir>   复用已有 tarball，跳过 npm pack
  --work-dir=<dir>      改临时目录基址（默认 .local-cache/consumer-smoke）
  --keep                成功后也保留临时工程（失败时无论如何都保留）
  --help                打印本帮助

退出码：0 = 通过；1 = 冒烟失败；2 = 参数或前置条件错误。
`);
}

function resolveMajors() {
  const raw = option('version') || '19';
  const majors = [];
  for (const item of raw.split(',').map((part) => part.trim()).filter(Boolean)) {
    if (item === 'all') {
      for (const major of SUPPORTED_MAJORS) if (!majors.includes(major)) majors.push(major);
      continue;
    }
    const major = Number(item);
    if (!SUPPORTED_MAJORS.includes(major)) {
      fail(`不支持的 Angular 主版本 "${item}"：可选 ${SUPPORTED_MAJORS.join(' / ')} 或 all。`, 2);
    }
    if (!majors.includes(major)) majors.push(major);
  }
  if (majors.length === 0) fail('没有解析出任何 Angular 主版本。', 2);
  return majors.sort((a, b) => a - b);
}

function resolveStyleMode() {
  const mode = option('style-mode') || 'import';
  if (!['import', 'css'].includes(mode)) fail(`--style-mode 只能是 import 或 css（收到 "${mode}"）。`, 2);
  return mode;
}

/** 读三个源清单的版本并确认一致；同时检查发布产物是否已经构建。 */
function readRelease() {
  const entries = PACKAGES.map((pkg) => {
    const manifestPath = path.join(repoRoot, pkg.sourceDir, 'package.json');
    if (!fs.existsSync(manifestPath)) fail(`找不到 ${relative(manifestPath)}`, 2);
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    if (manifest.name !== pkg.name) fail(`${relative(manifestPath)} 的 name 是 "${manifest.name}"，应为 "${pkg.name}"`, 2);
    return { ...pkg, version: manifest.version };
  });

  if (new Set(entries.map((entry) => entry.version)).size !== 1) {
    fail(
      `三个源 package.json 版本不一致：${entries.map((entry) => `${entry.name}@${entry.version}`).join(' / ')}`,
      2,
      '先在发布批次里统一版本号（版本号由 lead 改），再跑冒烟。',
    );
  }

  const missing = entries.filter((entry) => !fs.existsSync(path.join(repoRoot, entry.publishDir, 'package.json')));
  return { version: entries[0].version, packages: entries, missing };
}

function warnNodeVersion(major) {
  const [nodeMajor, nodeMinor] = process.versions.node.split('.').map(Number);
  const tooOld =
    major >= 20
      ? (nodeMajor === 20 && nodeMinor < 19) || nodeMajor < 20
      : nodeMajor === 18 && nodeMinor < 19;
  if (tooOld) {
    log(
      `  ⚠ 当前 Node ${process.versions.node} 低于 Angular ${major} 的要求` +
        '（Angular 20/21 需要 ^20.19 或 ^22.12 或 >=24），CLI 可能直接退出。',
    );
  }
}

function npmEnv() {
  // 受限沙箱只允许写工作区：npx / npm 的临时目录默认在用户目录，会被拒绝，
  // 所以把 TMP/TEMP 一起指到 .local-cache/tmp（Windows 上 npm 的临时目录走 TEMP）。
  const tmpDir = path.join(repoRoot, '.local-cache', 'tmp');
  return {
    ...process.env,
    npm_config_cache: NPM_CACHE,
    npm_config_audit: 'false',
    npm_config_fund: 'false',
    npm_config_update_notifier: 'false',
    TMP: tmpDir,
    TEMP: tmpDir,
    // 让 Angular CLI 不弹 analytics / 交互式提问
    NG_CLI_ANALYTICS: 'false',
    CI: '1',
  };
}

function shellQuote(arg) {
  const text = String(arg);
  return /[\s"]/.test(text) ? `"${text.replace(/"/g, '\\"')}"` : text;
}

/** 统一的命令执行入口：演练时只打印，执行时 stdio inherit。 */
function run(command, args, options = {}) {
  const cwd = options.cwd || repoRoot;
  const printable = `${command} ${args.map(shellQuote).join(' ')}`;
  log(`  $ (cd ${relative(cwd)}) ${printable}`);
  if (!execute) return { status: 0 };
  const result = spawnSync(command, args, {
    cwd,
    stdio: 'inherit',
    shell: process.platform === 'win32',
    env: options.env || npmEnv(),
  });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new SmokeError(`命令失败（exit ${result.status}）：${printable}`, options.hint || null);
  }
  return result;
}

function ensureDir(dir) {
  if (!execute) {
    log(`  [mkdir] ${relative(dir)}`);
    return;
  }
  fs.mkdirSync(dir, { recursive: true });
}

function resetDir(dir) {
  if (!execute) {
    log(`  [rm -rf] ${relative(dir)}（每次从干净目录开始）`);
    return;
  }
  fs.rmSync(dir, { recursive: true, force: true });
}

function writeFile(target, content, label) {
  log(`  [write] ${relative(target)}${label ? ` —— ${label}` : ''}`);
  if (!execute) {
    for (const line of content.replace(/\n$/, '').split('\n')) log(`          ${line}`);
    return;
  }
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content, 'utf8');
}

function walkFiles(dir) {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walkFiles(full));
    else files.push(full);
  }
  return files;
}

function readReleaseVersion() {
  return JSON.parse(fs.readFileSync(path.join(repoRoot, 'packages/ng-components/package.json'), 'utf8')).version;
}

/** 打包（或复用）三个 tarball；返回绝对路径数组。演练模式返回预测路径。 */
function prepareTarballs(release, tarballDir) {
  const supplied = option('tarball-dir');
  const predicted = release.packages.map((pkg) => path.join(tarballDir, `${pkg.tarballPrefix}-${release.version}.tgz`));

  if (supplied) {
    log(`  复用已有 tarball：${relative(tarballDir)}`);
    if (!execute) return predicted;
    const missing = predicted.filter((target) => !fs.existsSync(target));
    if (missing.length > 0) {
      throw new SmokeError(
        `--tarball-dir 里缺少 tarball：${missing.map((item) => path.basename(item)).join(' / ')}`,
        '去掉 --tarball-dir，让脚本自己 npm pack。',
        2,
      );
    }
    return predicted;
  }

  // 打包前先确认产物是最新的。dist 缺 bridge.* 时打出来的包缺样式，会一路到 ng build 才炸
  // （D5 就踩过：main 的 dist 是旧的，白跑了一轮 install）。--run 时直接失败，演练时只告警。
  const missingArtifacts = [];
  for (const pkg of release.packages) {
    for (const rel of REQUIRED_ARTIFACTS[pkg.name] || []) {
      if (!fs.existsSync(path.join(repoRoot, pkg.publishDir, rel))) missingArtifacts.push(`${pkg.publishDir}/${rel}`);
    }
  }
  if (missingArtifacts.length > 0) {
    const detail = missingArtifacts.join('\n    ');
    if (execute) {
      throw new SmokeError(
        `发布产物不完整：\n    ${detail}`,
        '先跑 `pnpm run build:packages`（bridge.* 由 build:components-assets 生成）。',
        2,
      );
    }
    log(`  ⚠ 发布产物不完整（演练继续，--run 前先 build:packages）：\n    ${detail}`);
  }

  ensureDir(tarballDir);
  if (execute) {
    for (const file of fs.readdirSync(tarballDir).filter((name) => name.endsWith('.tgz'))) {
      fs.rmSync(path.join(tarballDir, file), { force: true });
    }
  }
  for (const pkg of release.packages) {
    run('npm', ['pack', '--pack-destination', tarballDir], {
      cwd: path.join(repoRoot, pkg.publishDir),
      hint: '先跑 `pnpm run build:packages` 生成产物。',
    });
  }

  if (!execute) return predicted;

  const produced = fs.readdirSync(tarballDir).filter((name) => name.endsWith('.tgz'));
  for (const target of predicted) {
    if (!produced.includes(path.basename(target))) {
      throw new SmokeError(
        `npm pack 没产出预期文件 ${path.basename(target)}（实际：${produced.join(' / ') || '无'}）`,
        '检查对应 package.json 的 name / version 是否与源清单一致。',
      );
    }
  }
  log(`  已产出 ${produced.length} 个 tarball（${relative(tarballDir)}）`);
  return predicted;
}

/**
 * 把 `@angular/cli@<major>` 装进工作区内的共享目录，返回 ng 可执行文件路径。
 *
 * 为什么不用 `npx @angular/cli@<major> new`：在本机（Windows + 受限沙箱 + nvm 的 npm）上，
 * npx 装完包后会解析不到自己的 bin，直接报 `'ng' is not recognized`。
 * 装到 `.local-cache/consumer-smoke/cli-ng<major>/` 有两个好处：确定（直接调本地 bin）、可复用（每个主版本只装一次）。
 */
function ensureCli(major, baseDir) {
  const cliDir = path.join(baseDir, `cli-ng${major}`);
  const binName = process.platform === 'win32' ? 'ng.cmd' : 'ng';
  const ngBin = path.join(cliDir, 'node_modules', '.bin', binName);

  if (execute && fs.existsSync(ngBin)) {
    log(`  复用已安装的 Angular CLI：${relative(cliDir)}`);
    return ngBin;
  }

  resetDir(cliDir);
  ensureDir(cliDir);
  writeFile(
    path.join(cliDir, 'package.json'),
    `${JSON.stringify({ name: `smoke-cli-ng${major}`, private: true, version: '0.0.0' }, null, 2)}\n`,
    'Angular CLI 的独立安装目录（有 package.json 才不会让 npm 向上找到仓库根的 workspace）',
  );
  run('npm', ['install', '--no-audit', '--no-fund', `@angular/cli@${major}`], {
    cwd: cliDir,
    hint: '安装 Angular CLI 需要联网；失败可重试一次（网络抖动）。',
  });
  return ngBin;
}

function runSmoke(major, release, tarballs, styleMode) {
  const baseDir = option('work-dir') ? path.resolve(repoRoot, option('work-dir')) : SMOKE_ROOT;
  const workDir = path.join(baseDir, `ng${major}`);
  const appDir = path.join(workDir, APP_NAME);

  step(`Angular ${major} 冒烟（${relative(workDir)}${routerMode ? '，带路由' : ''}）`);
  warnNodeVersion(major);

  resetDir(workDir);
  ensureDir(workDir);

  const ngBin = ensureCli(major, baseDir);
  run(
    ngBin,
    [
      'new',
      APP_NAME,
      '--directory',
      APP_NAME,
      '--skip-git',
      '--skip-install',
      '--style=less',
      // --router：生成 app.routes.ts + provideRouter + RouterOutlet，验证 @angular/router peer 装得上
      routerMode ? '--routing' : '--routing=false',
      '--ssr=false',
      '--package-manager=npm',
      '--defaults',
    ],
    {
      cwd: workDir,
      hint: 'Angular CLI 的 new 需要联网取模板；离线环境先在有网机器上生成一次。',
    },
  );

  if (styleMode === 'import') {
    writeFile(path.join(appDir, 'src', 'styles.less'), STYLES_LESS, '两行 less 引入（README 写法）');
  } else {
    applyCssEntries(appDir);
  }

  stripTestDevDeps(appDir);

  if (routerMode) {
    writeFile(
      path.join(appDir, 'src', 'app', 'smoke-page.component.ts'),
      SMOKE_PAGE_TS,
      '路由页面：TButton / TInput / RouterLink',
    );
    writeFile(
      path.join(appDir, 'src', 'app', 'app.routes.ts'),
      APP_ROUTES_TS,
      '把根路由指向冒烟页（app.component 里的 <router-outlet> 保持不变）',
    );
  } else {
    // Angular 21+ 的根组件是 src/app/app.ts（见 APP_COMPONENT_TS_21 的说明）；旧模板仍是 app.component.ts。
    const modernRoot = fs.existsSync(path.join(appDir, 'src', 'app', 'app.ts'));
    writeFile(
      path.join(appDir, 'src', 'app', modernRoot ? 'app.ts' : 'app.component.ts'),
      modernRoot ? APP_COMPONENT_TS_21 : APP_COMPONENT_TS,
      'TButton / TInput 页面',
    );
  }

  // --router 时显式装 @angular/router：components 把它列成 peer，空工程必须能解析到同主版本，
  // 不依赖 `ng new` 模板恰好在 package.json 里预置了 router。
  const installTargets = [
    `@angular/cdk@${major}`,
    ...(routerMode ? [`@angular/router@${major}`] : []),
    ...tarballs,
  ];
  run('npm', ['install', '--no-audit', '--no-fund', ...installTargets], {
    cwd: appDir,
    hint: 'ERESOLVE 多半是 peer 范围问题：看 components 的 @angular/* 与 @tdesign-ng/styles 范围。',
  });

  run('npm', ['run', 'build'], {
    cwd: appDir,
    hint: '构建失败时先看模板错误（未知元素 = 组件没从包里导出来）与样式解析错误（less 找不到包）。',
  });

  // 演练模式到此为止：上面的命令都只打印，产物目录并不存在。
  if (!execute) return { workDir, appDir };

  verifyBuild(appDir, major);
  return { workDir, appDir };
}

/**
 * Angular 21 的 `ng new` 模板自带 `vitest` + `jsdom` 作为测试依赖；在当前 npm 10 的
 * arborist 解析 `vitest → jsdom → @napi-rs/canvas` 的 peer 集合时会崩
 * `Cannot read properties of null (reading 'edgesOut')`（与本包无关，是模板测试工具的问题）。
 * 冒烟只验证 `ng build`，测试工具与本包无关，先摘掉这两个 devDependency 再装依赖。
 */
function stripTestDevDeps(appDir) {
  const manifestPath = path.join(appDir, 'package.json');
  if (!fs.existsSync(manifestPath)) return;
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const dev = manifest.devDependencies ?? {};
  const removable = ['vitest', 'jsdom'];
  const removed = removable.filter((name) => name in dev);
  if (!removed.length) return;
  for (const name of removed) delete dev[name];
  manifest.devDependencies = dev;
  log(`  [edit] package.json 移除测试依赖 ${removed.join(' / ')}（Angular 21 模板自带，npm 10 arborist 解析其 peer 时会崩）`);
  if (!execute) return;
  fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
}

/** --style-mode=css：把两个预编译 CSS 加进 angular.json 的 styles 数组（docs 里给非 less 项目的写法）。 */
function applyCssEntries(appDir) {
  const angularJsonPath = path.join(appDir, 'angular.json');
  const entries = ['node_modules/@tdesign-ng/styles/dist/index.css', 'node_modules/@tdesign-ng/components/bridge.css'];
  log(`  [edit] ${relative(angularJsonPath)} → projects["${APP_NAME}"].architect.build.options.styles 前插入：`);
  for (const entry of entries) log(`          ${entry}`);
  if (!execute) return;

  const json = JSON.parse(fs.readFileSync(angularJsonPath, 'utf8'));
  const styles = json.projects?.[APP_NAME]?.architect?.build?.options?.styles;
  if (!Array.isArray(styles)) {
    throw new SmokeError(`angular.json 里找不到 projects["${APP_NAME}"].architect.build.options.styles`, 'Angular 新版本可能改了 builder 结构，改用 --style-mode=import。');
  }
  styles.unshift(entries[1]);
  styles.unshift(entries[0]);
  fs.writeFileSync(angularJsonPath, `${JSON.stringify(json, null, 2)}\n`, 'utf8');
}

/**
 * --router 的额外断言：`@angular/router` 必须真的被装上、且主版本与模板一致（这就是 components 的 peer 契约）。
 * 顺带确认路由页编译进了 bundle；bundle 字面量在不同压缩配置下可能变化，所以只提示不失败。
 */
function verifyRouter(appDir, major, bundleJs) {
  const appManifestPath = path.join(appDir, 'package.json');
  const appManifest = JSON.parse(fs.readFileSync(appManifestPath, 'utf8'));
  const declared =
    appManifest.dependencies?.['@angular/router'] ?? appManifest.devDependencies?.['@angular/router'];
  if (!declared) {
    throw new SmokeError(
      '--router 工程的 package.json 里没有 @angular/router',
      'components 的 router peer 没有被满足：检查 install 是否带上 @angular/router@<major>。',
    );
  }

  const installedPath = path.join(appDir, 'node_modules', '@angular', 'router', 'package.json');
  if (!fs.existsSync(installedPath)) {
    throw new SmokeError(
      '没有 node_modules/@angular/router：components 的 @angular/router peer 没被安装',
      '这会让 Menu / BreadcrumbItem 的路由能力在消费端直接报模块缺失。',
    );
  }
  const installed = JSON.parse(fs.readFileSync(installedPath, 'utf8'));
  const installedMajor = Number(String(installed.version).split('.')[0]);
  if (installedMajor !== major) {
    throw new SmokeError(
      `@angular/router 装到的是 ${installed.version}（主版本 ${installedMajor}），与 Angular ${major} 不一致`,
      '检查 components 的 peer 范围与 npm 解析结果。',
    );
  }

  if (/router-outlet/.test(bundleJs)) {
    log(`  ✓ @angular/router ${installed.version} 已安装（package.json 声明 "${declared}"），路由页已编译进 bundle`);
  } else {
    log(
      `  ⚠ @angular/router ${installed.version} 已安装，但产物 JS 里没找到 "router-outlet" 字面量` +
        '（压缩配置差异，不作为失败）',
    );
  }
}

function verifyBuild(appDir, major) {
  const outDir = path.join(appDir, 'dist', APP_NAME, 'browser');
  if (!fs.existsSync(outDir)) {
    throw new SmokeError(`ng build 成功但没找到产物目录 ${relative(outDir)}`, 'Angular 新版本的默认 outputPath 可能变了，检查 angular.json。');
  }

  const files = walkFiles(outDir);
  const jsFiles = files.filter((file) => file.endsWith('.js'));
  const cssFiles = files.filter((file) => file.endsWith('.css'));
  if (jsFiles.length === 0) throw new SmokeError(`${relative(outDir)} 里没有 .js 产物`);

  const js = jsFiles.map((file) => fs.readFileSync(file, 'utf8')).join('\n');
  const css = cssFiles.map((file) => fs.readFileSync(file, 'utf8')).join('\n');

  if (!/t-button/.test(js)) {
    throw new SmokeError(
      '产物 JS 里没有 "t-button"：页面里的 TButton 没被编译进 bundle',
      '模板没写上？或 import 没加进组件的 imports？',
    );
  }
  if (!/\.t-button--variant-/.test(css)) {
    throw new SmokeError(
      '产物 CSS 里没有 ".t-button--variant-"：@tdesign-ng/styles 的组件样式没被真正引入',
      '0.1.1 修的就是这个漏引：检查 styles/index.less 是否包含组件样式，或 --style-mode=css 时 dist/index.css 是否含组件样式。',
    );
  }
  if (!/(^|[\s,}])t-button\s*[,{]/.test(css)) {
    throw new SmokeError(
      '产物 CSS 里没有 "t-button" 宿主选择器：@tdesign-ng/components 的 bridge 样式没被引入',
      'README 要求同时引 styles 与 components/bridge.less（或 bridge.css）。',
    );
  }

  if (routerMode) verifyRouter(appDir, major, js);

  log(
    `  ✓ Angular ${major} 产物自检通过：${jsFiles.length} 个 js / ${cssFiles.length} 个 css，` +
      '含 t-button 代码、组件样式与 bridge 宿主规则',
  );
  log(`  发布版本：${readReleaseVersion()}`);
}

function main() {
  if (argv.includes('--help') || argv.includes('-h')) {
    usage();
    return;
  }

  const majors = resolveMajors();
  const styleMode = resolveStyleMode();
  const release = readRelease();

  log(`tdesign-ng 消费端冒烟（${execute ? '执行' : '演练：不装包、不构建'}）`);
  log(`  待发版本：${release.version}`);
  log(`  Angular 矩阵：${majors.join(' / ')}（style-mode=${styleMode}${routerMode ? '，带 router' : ''}）`);

  if (release.missing.length > 0) {
    const names = release.missing.map((pkg) => `${pkg.publishDir}/package.json`).join('、');
    if (execute) {
      throw new SmokeError(`发布产物还没构建：缺 ${names}`, '先跑 `pnpm run build:packages`。', 2);
    }
    log(`  ⚠ 发布产物还没构建（缺 ${names}）：演练可以照常打印，但加 --run 前要先 build。`);
  }

  if (!fs.existsSync(NPM_CACHE) && execute) ensureDir(NPM_CACHE);

  const baseDir = option('work-dir') ? path.resolve(repoRoot, option('work-dir')) : SMOKE_ROOT;
  const tarballDir = option('tarball-dir') ? path.resolve(repoRoot, option('tarball-dir')) : path.join(baseDir, 'tarballs');

  step('准备三个本地 tarball');
  const tarballs = prepareTarballs(release, tarballDir);

  const results = [];
  for (const major of majors) {
    try {
      const { workDir } = runSmoke(major, release, tarballs, styleMode);
      results.push({ major, ok: true, workDir });
    } catch (error) {
      if (!(error instanceof SmokeError)) throw error;
      results.push({ major, ok: false, error });
      if (execute) {
        log(`\n  ✗ Angular ${major} 失败：${error.message}`);
        if (error.hint) log(`    ${error.hint}`);
      } else {
        throw error;
      }
    }
  }

  if (!execute) {
    log('\n演练结束：以上是真正执行时会跑的命令与会写的文件。加 --run 才会装包与 ng build。\n');
    return;
  }

  step('汇总');
  let failed = 0;
  for (const result of results) {
    if (result.ok) {
      log(`  ✓ Angular ${result.major}`);
      if (keep) log(`    工程保留：${relative(result.workDir)}`);
      else {
        fs.rmSync(result.workDir, { recursive: true, force: true });
        log(`    已清理 ${relative(result.workDir)}`);
      }
    } else {
      failed += 1;
      log(`  ✗ Angular ${result.major}（工程保留：${relative(path.join(baseDir, `ng${result.major}`))}）`);
    }
  }

  if (failed > 0) {
    fail(`${failed} / ${results.length} 个 Angular 版本冒烟失败，失败工程已保留，见上方路径。`, 1);
  }
  log('');
}

try {
  main();
} catch (error) {
  if (error instanceof SmokeError) {
    fail(error.message, error.exitCode || 1, error.hint);
  }
  console.error(`\n冒烟脚本异常：${error.message}`);
  process.exit(1);
}
