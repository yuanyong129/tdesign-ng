#!/usr/bin/env node
/**
 * 一次性构建并发布三个 npm 包。
 *
 * 发布顺序是有依赖的：@tdesign-ng/components 的 peerDependencies 里有
 * @tdesign-ng/styles，先发 styles 才能让后装的人解析到。
 *
 * 每个包发布前都会先做一轮产物校验（期望文件清单、版本一致性），
 * 任一失败就整体中止，绝不在校验没过的情况下 publish。
 *
 * 用法：
 *   pnpm run release:check    # 全流程演练（构建 + 打包 + 发布演练），不发布
 *   pnpm run release          # 真发布
 *   node scripts/publish-all.mjs --preflight             # 只跑发布前置校验（不构建、不打包、不联网发布）
 *   node scripts/publish-all.mjs --skip-build --dry-run  # 复用已有产物
 *
 * 前置校验（--preflight 与正常流程都会跑，dry-run 也跑）：
 *   1. 三个源 package.json 的 version 一致且都是合法 semver
 *   2. CHANGELOG.md 里有该版本的小节（且不是 TODO 占位）
 *   3. components 的 @tdesign-ng/styles peer 范围覆盖待发版本（按 semver 判断，不再只看 major）
 *   4. pnpm-lock.yaml 的 importers 与三个 package.json 的依赖/specifier 同步
 *   5. 各包的 @angular/* peer 范围写法统一（都是 >=19.0.0 <24.0.0，且覆盖 19/20/21）
 *   6. 该版本的 git tag 是否已存在（探测失败时只提示，不阻断）
 *
 * 退出码：0 = 校验/发布成功；1 = 任一校验、构建、打包或发布失败。
 *
 * 认证：先 `npm login`，或在 CI 里配置 NPM_TOKEN 环境变量。
 */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const dryRun = argv.includes('--dry-run');
const skipBuild = argv.includes('--skip-build');
const preflightOnly = argv.includes('--preflight');

/** npm 缓存默认落在用户目录，某些受限环境写不进去，统一指到仓库内。 */
process.env.npm_config_cache = process.env.npm_config_cache || path.join(repoRoot, '.npm-cache');

/** 账号开了 2FA 时，可以把一次性密码透传给 npm（`--otp 123456` 或 `--otp=123456`）。 */
const otpArgIndex = argv.findIndex((arg) => arg === '--otp' || arg.startsWith('--otp='));
const otp =
  otpArgIndex < 0
    ? null
    : argv[otpArgIndex].includes('=')
      ? argv[otpArgIndex].split('=')[1]
      : argv[otpArgIndex + 1];

/**
 * 发布顺序 = 依赖顺序。
 * - `dir` 是 npm publish / npm pack 的工作目录（真正发出去的清单）。
 * - `sourceDir` 是版本号与依赖声明的源头；icons / components 的 `dir` 是构建产物，
 *   版本由源清单经 ng-packagr 写进产物清单，所以两边都要核对。
 */
const PACKAGES = [
  { name: '@tdesign-ng/styles', dir: 'packages/styles', sourceDir: 'packages/styles', required: ['package.json', 'index.less', 'components/button.less', 'vendor/tdesign-common/style/web/_reset.less', 'dist/index.css'] },
  { name: '@tdesign-ng/icons', dir: 'packages/dist/icons', sourceDir: 'packages/icons', required: ['package.json', 'fesm2022/tdesign-ng-icons.mjs', 'index.d.ts'] },
  { name: '@tdesign-ng/components', dir: 'packages/dist/components', sourceDir: 'packages/ng-components', required: ['package.json', 'fesm2022/tdesign-ng-components.mjs', 'index.d.ts', 'bridge.less', 'bridge.css'] },
];

const CHANGELOG_FILE = path.join(repoRoot, 'CHANGELOG.md');
const LOCKFILE = path.join(repoRoot, 'pnpm-lock.yaml');
const STYLES_PEER = '@tdesign-ng/styles';
/** 所有 @angular/* peer 只允许这一个写法：19/20/21 都能装，写法统一才好排查 ERESOLVE。 */
const ANGULAR_PEER_RANGE = '>=19.0.0 <24.0.0';

/** 受限沙箱里 spawnSync 用 pipe 抓输出会 EPERM，改用临时文件接 fd，两条路都能跑。 */
const captureDir = path.join(repoRoot, '.npm-cache');

function runCapture(command, args, cwd = repoRoot, timeout) {
  fs.mkdirSync(captureDir, { recursive: true });
  const stamp = `${process.pid}-${Date.now()}`;
  const outFile = path.join(captureDir, `stdout-${stamp}.log`);
  const errFile = path.join(captureDir, `stderr-${stamp}.log`);
  const outFd = fs.openSync(outFile, 'w');
  const errFd = fs.openSync(errFile, 'w');
  let result;
  try {
    result = spawnSync(command, args, {
      cwd,
      stdio: ['ignore', outFd, errFd],
      shell: process.platform === 'win32',
      timeout,
    });
  } finally {
    fs.closeSync(outFd);
    fs.closeSync(errFd);
  }
  result.stdout = fs.readFileSync(outFile, 'utf8');
  result.stderr = fs.readFileSync(errFile, 'utf8');
  fs.rmSync(outFile, { force: true });
  fs.rmSync(errFile, { force: true });
  if (result.error) throw result.error;
  return result;
}

function run(command, args, options = {}) {
  const cwd = options.cwd ? path.resolve(repoRoot, options.cwd) : repoRoot;
  if (options.capture) return runCapture(command, args, cwd, options.timeout);
  const result = spawnSync(command, args, {
    cwd,
    stdio: 'inherit',
    encoding: 'utf8',
    shell: process.platform === 'win32',
    timeout: options.timeout,
  });
  if (result.error) throw result.error;
  return result;
}

function fail(message) {
  console.error(`\n✗ ${message}\n`);
  process.exit(1);
}

function step(message) {
  console.log(`\n▸ ${message}`);
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function relative(file) {
  return path.relative(repoRoot, file).replace(/\\/g, '/');
}

function firstLine(text) {
  return String(text || '').trim().split(/\r?\n/)[0] || '';
}

// ─────────────────────── semver：版本比较与范围判定 ───────────────────────
// 只覆盖发布链用得到的子集（^ ~ = >= > <= <、x 范围、|| 组合）。
// 遇到不认识的写法一律报错，绝不「猜着放行」：放行一个不覆盖待发版本的 peer 范围，
// 代价是消费端装包时 ERESOLVE。

function makeVersion(major, minor = 0, patch = 0, prerelease = '') {
  return { major, minor, patch, prerelease };
}

function parseVersion(text) {
  const match = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/.exec(String(text).trim());
  if (!match) return null;
  return makeVersion(Number(match[1]), Number(match[2]), Number(match[3]), match[4] || '');
}

function comparePrerelease(a, b) {
  if (a === b) return 0;
  if (!a) return 1; // 正式版 > 同号预发布版
  if (!b) return -1;
  const left = a.split('.');
  const right = b.split('.');
  for (let index = 0; index < Math.max(left.length, right.length); index += 1) {
    const x = left[index];
    const y = right[index];
    if (x === undefined) return -1;
    if (y === undefined) return 1;
    const xNumeric = /^\d+$/.test(x);
    const yNumeric = /^\d+$/.test(y);
    if (xNumeric && yNumeric) {
      const delta = Number(x) - Number(y);
      if (delta !== 0) return delta;
      continue;
    }
    if (xNumeric !== yNumeric) return xNumeric ? -1 : 1;
    if (x !== y) return x < y ? -1 : 1;
  }
  return 0;
}

function compareVersions(a, b) {
  if (a.major !== b.major) return a.major - b.major;
  if (a.minor !== b.minor) return a.minor - b.minor;
  if (a.patch !== b.patch) return a.patch - b.patch;
  return comparePrerelease(a.prerelease, b.prerelease);
}

/** 把一个比较符（^1.2.3 / ~1.2 / >=1.0.0 / 1.x / *）展开成 [lower, upper) 形式的边界列表。 */
function expandComparator(token) {
  if (token === '' || token === '*' || /^[xX]$/.test(token)) return { bounds: [] };

  if (token.split('.').some((part) => /^[xX*]$/.test(part))) {
    const numbers = [];
    for (const part of token.split('.')) {
      if (/^\d+$/.test(part)) numbers.push(Number(part));
      else if (!/^[xX*]$/.test(part)) return { error: `无法解析的版本约束 "${token}"` };
      else break;
    }
    if (numbers.length === 0) return { bounds: [] };
    const lower = numbers.length === 1 ? makeVersion(numbers[0]) : makeVersion(numbers[0], numbers[1]);
    const upper = numbers.length === 1 ? makeVersion(numbers[0] + 1) : makeVersion(numbers[0], numbers[1] + 1);
    return { bounds: [{ op: '>=', version: lower }, { op: '<', version: upper }] };
  }

  const match = /^(\^|~|>=|<=|>|<|=)?(\d+)(?:\.(\d+))?(?:\.(\d+))?(?:-([0-9A-Za-z.-]+))?$/.exec(token);
  if (!match) return { error: `无法解析的版本约束 "${token}"` };

  const op = match[1] || '=';
  const major = Number(match[2]);
  const minor = match[3] === undefined ? null : Number(match[3]);
  const patch = match[4] === undefined ? null : Number(match[4]);
  const prerelease = match[5] || '';
  const lower = makeVersion(major, minor ?? 0, patch ?? 0, prerelease);

  if (op === '^') {
    let upper;
    if (major > 0) upper = makeVersion(major + 1);
    else if ((minor ?? 0) > 0) upper = makeVersion(0, minor + 1);
    else if (patch !== null) upper = makeVersion(0, 0, patch + 1);
    else upper = makeVersion(0, 1);
    return { bounds: [{ op: '>=', version: lower }, { op: '<', version: upper }] };
  }

  if (op === '~') {
    const upper = minor === null ? makeVersion(major + 1) : makeVersion(major, minor + 1);
    return { bounds: [{ op: '>=', version: lower }, { op: '<', version: upper }] };
  }

  if (patch === null) {
    // 19 → 19.x.x，19.2 → 19.2.x
    const rangeStart = makeVersion(major, minor ?? 0);
    const upper = minor === null ? makeVersion(major + 1) : makeVersion(major, minor + 1);
    return { bounds: [{ op: '>=', version: rangeStart }, { op: '<', version: upper }] };
  }

  return { bounds: [{ op, version: lower }] };
}

function testBound(version, bound) {
  const delta = compareVersions(version, bound.version);
  switch (bound.op) {
    case '=': return delta === 0;
    case '>': return delta > 0;
    case '>=': return delta >= 0;
    case '<': return delta < 0;
    case '<=': return delta <= 0;
    default: return false;
  }
}

/** 返回 { ok, reason }；ok=false 时 reason 说明为什么不满足。 */
function satisfiesRange(versionText, rangeText) {
  const version = parseVersion(versionText);
  if (!version) return { ok: false, reason: `"${versionText}" 不是合法的 x.y.z 版本号` };

  const rawRange = String(rangeText || '').trim();
  if (!rawRange) return { ok: false, reason: '版本范围为空' };

  const sets = [];
  for (const part of rawRange.split('||')) {
    const tokens = part.trim().split(/\s+/).filter(Boolean);
    if (tokens.length === 0) return { ok: false, reason: `无法解析的版本范围 "${rawRange}"` };
    const bounds = [];
    for (const token of tokens) {
      const expanded = expandComparator(token);
      if (expanded.error) return { ok: false, reason: expanded.error };
      bounds.push(...expanded.bounds);
    }
    sets.push(bounds);
  }

  // npm 语义：范围里不写 prerelease 时，prerelease 版本不算满足。
  if (version.prerelease && !rawRange.includes('-')) {
    return { ok: false, reason: `预发布版本需要在范围里显式写出 prerelease 段（当前范围 "${rawRange}"）` };
  }

  const ok = sets.some((bounds) => bounds.every((bound) => testBound(version, bound)));
  return { ok, reason: ok ? '' : `"${versionText}" 不在 "${rawRange}" 内` };
}

// ─────────────────────────── 发布前置校验 ───────────────────────────

function checkSourceVersions() {
  const entries = PACKAGES.map((pkg) => {
    const manifestPath = path.join(repoRoot, pkg.sourceDir, 'package.json');
    if (!fs.existsSync(manifestPath)) fail(`找不到 ${relative(manifestPath)}`);
    const manifest = readJson(manifestPath);
    if (manifest.name !== pkg.name) {
      fail(`${relative(manifestPath)} 的 name 是 "${manifest.name}"，应为 "${pkg.name}"`);
    }
    if (manifest.private === true) {
      fail(`${relative(manifestPath)} 标了 "private": true，npm 会拒绝发布，先去掉`);
    }
    if (!parseVersion(manifest.version)) {
      fail(`${relative(manifestPath)} 的 version "${manifest.version}" 不是合法的 x.y.z 版本号`);
    }
    return { name: pkg.name, version: manifest.version, file: relative(manifestPath) };
  });

  if (new Set(entries.map((entry) => entry.version)).size !== 1) {
    fail(
      [
        '三个包的版本必须完全一致（npm 上一个版本号对应三个包）：',
        ...entries.map((entry) => `    ${entry.name.padEnd(24)} ${String(entry.version).padEnd(8)} ${entry.file}`),
        '',
        '  改这三个文件的 "version" 为同一个值；版本号由发版负责人在发布批次统一修改，',
        '  改完还要同步 packages/ng-components 的 @tdesign-ng/styles peer 范围。',
      ].join('\n'),
    );
  }

  const { version } = entries[0];
  console.log(`  版本 ${version}：三个源清单一致（${entries.map((entry) => entry.file).join(' / ')}）`);
  return version;
}

function checkChangelog(version) {
  if (!fs.existsSync(CHANGELOG_FILE)) fail('找不到 CHANGELOG.md');
  const lines = fs.readFileSync(CHANGELOG_FILE, 'utf8').split(/\r?\n/);
  const headings = [];
  lines.forEach((line, index) => {
    // 后缀先全接住：既要认日期，也要能把「待定稿」这类草稿标题揪出来单独报错。
    const match = /^##\s+\[([^\]]+)\]\s*(?:-\s*(.*?))?\s*$/.exec(line);
    if (match) {
      const suffix = (match[2] || '').trim();
      headings.push({ version: match[1].trim(), date: suffix || null, index });
    }
  });

  const matches = headings.filter((heading) => heading.version === version);
  if (matches.length === 0) {
    fail(
      [
        `CHANGELOG.md 里没有 [${version}] 小节（找不到 "## [${version}] - YYYY-MM-DD"）。`,
        '',
        '  发布前必须补上，否则 npm 上的用户看不到这个版本改了什么：',
        `    ## [${version}] - <发布日期>`,
        '    ### Added / Changed / Fixed / Upgrade notes（至少写一条）',
        '',
        '  并在文件底部的链接区补：',
        `    [${version}]: https://github.com/yuanyong129/tdesign-ng/releases/tag/v${version}`,
        '',
        '  或者用 `node scripts/bump-version.mjs --version=' + version + '` 校验/提示（默认演练）。',
      ].join('\n'),
    );
  }
  if (matches.length > 1) {
    fail(
      `CHANGELOG.md 里有 ${matches.length} 个 [${version}] 小节（第 ${matches
        .map((heading) => heading.index + 1)
        .join('、')} 行），只保留一个。`,
    );
  }

  const heading = matches[0];
  const nextHeading = headings.find((item) => item.index > heading.index);
  const body = lines
    .slice(heading.index + 1, nextHeading ? nextHeading.index : lines.length)
    .filter((line) => line.trim())
    .join('\n');

  if (!body) fail(`CHANGELOG.md 的 [${version}] 小节是空的：至少写一条 Added / Fixed / Upgrade notes。`);

  // 草稿标题（如「待定稿」）不是可发布状态：不写日期就无法追溯发布日。
  if (heading.date && !/^\d{4}-\d{2}-\d{2}$/.test(heading.date)) {
    fail(
      [
        `CHANGELOG.md 的 [${version}] 小节标题是「${heading.date}」，不是发布日期。`,
        `  改成 "## [${version}] - YYYY-MM-DD" 后再发布（草稿阶段的「待定稿」提示就是在这里生效的）。`,
      ].join('\n'),
    );
  }

  // HTML 注释是写给自己看的草稿说明，不算「占位正文」；可见文字里的占位才算。
  const visibleBody = body.replace(/<!--[\s\S]*?-->/g, '');
  if (/TODO|待补|待填写|占位/.test(visibleBody)) {
    fail(
      `CHANGELOG.md 的 [${version}] 小节里还有占位文字（TODO / 待补 / 待填写 / 占位），发布前写实或删掉占位小节。`,
    );
  }
  if (!heading.date) {
    console.log(`  ⚠ CHANGELOG.md 的 [${version}] 没写日期，建议补成 "## [${version}] - YYYY-MM-DD"`);
  } else {
    console.log(`  CHANGELOG.md 有 [${version}] 小节（${heading.date}，正文 ${body.split('\n').length} 行）`);
  }
  return body;
}

function checkStylesRange(manifestPath, stylesVersion, label) {
  if (!fs.existsSync(manifestPath)) return;
  const manifest = readJson(manifestPath);
  const file = relative(manifestPath);
  const dependency = manifest.dependencies?.[STYLES_PEER];
  const peer = manifest.peerDependencies?.[STYLES_PEER];

  if (dependency) {
    fail(
      [
        `${file} 把 ${STYLES_PEER} 放进了 dependencies（"${dependency}"）。`,
        '  它必须是 peerDependencies：样式只能有一份，放进 dependencies 会让消费端装出两份样式。',
      ].join('\n'),
    );
  }
  if (!peer) {
    fail(
      [
        `${file} 缺少 peerDependencies["${STYLES_PEER}"]。`,
        `  加上 "${STYLES_PEER}": "^${stylesVersion}"。`,
      ].join('\n'),
    );
  }

  const verdict = satisfiesRange(stylesVersion, peer);
  if (!verdict.ok) {
    fail(
      [
        `${label} 的 ${STYLES_PEER} peer "${peer}" 覆盖不了要发布的 ${stylesVersion}（${verdict.reason}）。`,
        `  改 ${file} 的 peerDependencies["${STYLES_PEER}"] 为 "^${stylesVersion}"。`,
        '  注意 0.x 的 caret 只覆盖同一个 minor：^0.2.0 不包含 0.3.0，',
        '  所以每次 bump minor 都必须同步这个范围，否则消费端会 ERESOLVE。',
      ].join('\n'),
    );
  }
  console.log(`  ${label} → styles peer "${peer}" 覆盖 ${stylesVersion}`);
}

/** 各包的 @angular/* peer 必须统一为 ANGULAR_PEER_RANGE，且真的覆盖 19/20/21。 */
function checkAngularPeerRanges(manifestPath, label) {
  if (!fs.existsSync(manifestPath)) return;
  const manifest = readJson(manifestPath);
  const file = relative(manifestPath);
  const peers = Object.entries(manifest.peerDependencies || {}).filter(([name]) => name.startsWith('@angular/'));
  if (peers.length === 0) return;

  for (const [name, range] of peers) {
    if (String(range).replace(/\s+/g, ' ').trim() !== ANGULAR_PEER_RANGE) {
      fail(
        [
          `${file} 的 ${name} peer 是 "${range}"，与统一写法 "${ANGULAR_PEER_RANGE}" 不一致。`,
          `  改 ${file} 的 peerDependencies["${name}"] 为 "${ANGULAR_PEER_RANGE}"。`,
          '  统一写法是有意的：范围写法不一致会让消费端出现「同一个 Angular 主版本，',
          '  一个包装得上、另一个装不上」的怪异 ERESOLVE。',
        ].join('\n'),
      );
    }
    for (const major of [19, 20, 21]) {
      const verdict = satisfiesRange(`${major}.2.0`, range);
      if (!verdict.ok) {
        fail(`${file} 的 ${name} peer "${range}" 覆盖不了 Angular ${major}（${verdict.reason}）。`);
      }
    }
  }

  const names = peers.map(([name]) => name.replace('@angular/', '')).join(' / ');
  console.log(`  ${label} → @angular/* peer 统一为 "${ANGULAR_PEER_RANGE}"（${names}）`);
}

/** 清单声明（peer / optional / deps / dev）合并成 name→specifier；后写的覆盖先写的，与 pnpm 写 importer 的顺序一致。 */
function effectiveDependencies(manifest) {
  const map = new Map();
  for (const field of ['peerDependencies', 'optionalDependencies', 'dependencies', 'devDependencies']) {
    for (const [name, spec] of Object.entries(manifest[field] || {})) map.set(name, spec);
  }
  return map;
}

/** 解析 pnpm-lock.yaml 里某个 importer 的 name→specifier（lockfile v9 的缩进是固定的 4/6/8 空格）。 */
function parseLockImporter(lockText, importer) {
  const lines = lockText.split(/\r?\n/);
  const header = lines.findIndex((line) => line === `  ${importer}:` || line === `  ${importer}: {}`);
  if (header < 0) return null;

  const entries = new Map();
  let pendingName = null;
  for (let index = header + 1; index < lines.length; index += 1) {
    const line = lines[index];
    if (!line.trim()) continue;
    if (!line.startsWith('    ')) break; // 下一条 importer（缩进 2 空格）
    const nameMatch = /^ {6}'?([^':]+)'?:$/.exec(line);
    if (nameMatch) {
      pendingName = nameMatch[1];
      continue;
    }
    const specMatch = /^ {8}specifier: '?(.*?)'?$/.exec(line);
    if (specMatch && pendingName) {
      entries.set(pendingName, specMatch[1]);
      pendingName = null;
    }
  }
  return entries;
}

function checkLockfileSync() {
  if (!fs.existsSync(LOCKFILE)) {
    fail('找不到根目录 pnpm-lock.yaml：CI 的 `pnpm install --frozen-lockfile` 会直接失败。');
  }
  const lockText = fs.readFileSync(LOCKFILE, 'utf8');
  const lockVersion = /^lockfileVersion: '?([\d.]+)'?/m.exec(lockText)?.[1] || '未知';
  const problems = [];

  for (const pkg of PACKAGES) {
    const manifest = readJson(path.join(repoRoot, pkg.sourceDir, 'package.json'));
    const importer = pkg.sourceDir.replace(/\\/g, '/');
    const lockEntries = parseLockImporter(lockText, importer);
    if (!lockEntries) {
      problems.push(`  ${importer}: pnpm-lock.yaml 的 importers 里没有这个 workspace 包`);
      continue;
    }
    const declared = effectiveDependencies(manifest);
    for (const [name, spec] of declared) {
      if (!lockEntries.has(name)) {
        problems.push(`  ${importer}: 清单声明了 ${name}@${spec}，lockfile 里没有记录`);
      } else if (lockEntries.get(name) !== spec) {
        problems.push(`  ${importer}: ${name} 的 specifier 不一致（lockfile "${lockEntries.get(name)}" ≠ 清单 "${spec}"）`);
      }
    }
    for (const name of lockEntries.keys()) {
      if (!declared.has(name)) problems.push(`  ${importer}: lockfile 还记着 ${name}，但 package.json 已不再声明`);
    }
  }

  if (problems.length > 0) {
    fail(
      [
        `pnpm-lock.yaml（lockfileVersion ${lockVersion}）与三个 package.json 不同步：`,
        ...problems,
        '',
        '  在仓库根跑 `pnpm install --lockfile-only`，把 pnpm-lock.yaml 一起提交。',
        '  CI 用的是 `pnpm install --frozen-lockfile`，不同步会断在构建之前。',
      ].join('\n'),
    );
  }
  console.log(`  pnpm-lock.yaml（lockfileVersion ${lockVersion}）与三个包的依赖/specifier 同步`);
}

/** tag 探测要联网，失败只提示不阻断（沙箱/离线环境很常见）。真正的硬校验在 release.yml。 */
function checkTagFree(version) {
  const tag = `v${version}`;
  let result;
  try {
    result = run('git', ['ls-remote', '--tags', 'origin', `refs/tags/${tag}`], { capture: true, timeout: 15000 });
  } catch (error) {
    console.log(`  (跳过 tag 探测：${firstLine(error.message)})`);
    return;
  }
  if (result.status !== 0) {
    console.log(`  (跳过 tag 探测：git ls-remote 失败 —— ${firstLine(result.stderr) || '无输出'})`);
    return;
  }
  if ((result.stdout || '').trim()) {
    console.log(`  ⚠ origin 上已有 tag ${tag}：这个版本大概率已经发布过。`);
    console.log('    本地继续跑会自动跳过 npm 上已存在的版本；CI 的 Release 在真发布前会直接中止。');
    return;
  }
  console.log(`  tag ${tag} 尚未占用`);
}

/** 前置校验总入口：--preflight 与正常发布流程都跑，dry-run 也跑。返回待发版本号。 */
function runPreflight() {
  const version = checkSourceVersions();
  checkChangelog(version);
  checkStylesRange(path.join(repoRoot, 'packages/ng-components/package.json'), version, '源清单 @tdesign-ng/components');
  checkAngularPeerRanges(path.join(repoRoot, 'packages/ng-components/package.json'), '源清单 @tdesign-ng/components');
  checkAngularPeerRanges(path.join(repoRoot, 'packages/icons/package.json'), '源清单 @tdesign-ng/icons');
  checkLockfileSync();
  checkTagFree(version);
  return version;
}

/** 稳定序列化，用于比较清单字段（忽略 key 顺序）。 */
function stableJson(value) {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(',')}]`;
  if (value && typeof value === 'object') {
    const keys = Object.keys(value).sort();
    return `{${keys.map((key) => `${JSON.stringify(key)}:${stableJson(value[key])}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

/**
 * 产物清单的 dependencies / peerDependencies 必须与源清单一致。
 * 干什么用：给源 package.json 加了 peer（例如 @angular/router）但忘了重建时，
 * dist 里还是旧声明——版本号没变，只比版本是查不出来的，发出去就是「少一个 peer」。
 */
function checkManifestParity(pkg) {
  if (pkg.dir === pkg.sourceDir) return; // styles 的发布目录就是源目录
  const source = readJson(path.join(repoRoot, pkg.sourceDir, 'package.json'));
  const built = readJson(path.join(repoRoot, pkg.dir, 'package.json'));
  const problems = [];
  for (const field of ['dependencies', 'peerDependencies', 'publishConfig']) {
    const expected = stableJson(source[field] ?? null);
    const actual = stableJson(built[field] ?? null);
    if (expected !== actual) problems.push(`    ${field}：\n      源清单 ${expected}\n      产物   ${actual}`);
  }
  if (problems.length > 0) {
    fail(
      [
        `${relative(path.join(repoRoot, pkg.dir, 'package.json'))} 的依赖声明与 ${relative(
          path.join(repoRoot, pkg.sourceDir, 'package.json'),
        )} 不一致：`,
        ...problems,
        '',
        '  产物清单是旧的。跑 `pnpm run build:packages` 重新生成（ng-packagr 会把源清单的',
        '  dependencies / peerDependencies 抄进 dist；改了源清单不重建，发布出去就少了新 peer）。',
      ].join('\n'),
    );
  }
}

/** 构建之后：产物清单的版本/name/private 必须与源一致，发布用的 components 清单再验一次 styles 范围。 */
function checkBuiltArtifacts(version) {
  for (const pkg of PACKAGES) {
    const manifestPath = path.join(repoRoot, pkg.dir, 'package.json');
    if (!fs.existsSync(manifestPath)) {
      fail(`${relative(manifestPath)} 不存在：先跑 \`pnpm run build:packages\`（--skip-build 时产物必须已是最新）。`);
    }
    const manifest = readJson(manifestPath);
    if (manifest.name !== pkg.name) {
      fail(`${relative(manifestPath)} 的 name 是 "${manifest.name}"，应为 "${pkg.name}"`);
    }
    if (manifest.private === true) fail(`${relative(manifestPath)} 标了 "private": true，npm 会拒绝发布`);
    if (manifest.version !== version) {
      fail(
        [
          `${relative(manifestPath)} 的版本 ${manifest.version} 与源版本 ${version} 不一致。`,
          '  产物是旧的：重新跑 `pnpm run build:packages`，或不要用 --skip-build 复用旧产物。',
        ].join('\n'),
      );
    }
    checkManifestParity(pkg);
  }
  checkStylesRange(
    path.join(repoRoot, 'packages/dist/components/package.json'),
    version,
    '发布产物 @tdesign-ng/components',
  );
  checkAngularPeerRanges(
    path.join(repoRoot, 'packages/dist/components/package.json'),
    '发布产物 @tdesign-ng/components',
  );
  checkAngularPeerRanges(path.join(repoRoot, 'packages/dist/icons/package.json'), '发布产物 @tdesign-ng/icons');
  console.log(`  三个产物清单版本均为 ${version}，name / private 字段正确`);
}

/** 构建产物是否落盘（比 npm pack 早一步失败，错误信息能直接指出先跑哪个命令）。 */
function checkArtifactPresence(pkg) {
  const missing = pkg.required.filter((item) => !fs.existsSync(path.join(repoRoot, pkg.dir, item)));
  if (missing.length === 0) return;
  fail(
    [
      `${pkg.name}（${pkg.dir}）缺少产物：`,
      ...missing.map((item) => `    ${item}`),
      '',
      '  跑 `pnpm run build:packages` 重新构建（bridge.less / bridge.css 由 build:components-assets 产出）。',
    ].join('\n'),
  );
}

function checkAuth() {
  if (dryRun) {
    console.log('  演练模式跳过认证检查。');
    return;
  }
  const result = run('npm', ['whoami'], { capture: true });
  const who = (result.stdout || '').trim();
  if (result.status !== 0) {
    console.log(`  (npm whoami 未通过：${(result.stderr || '').trim().split('\n')[0]})`);
    fail('未登录 npm。先 `npm login`，或在 CI 里提供 NPM_TOKEN。');
  }
  console.log(`  已登录：${who}`);
}

function packDryRun(pkg) {
  // 以包目录为 cwd 运行 npm，不传路径参数：npm 会把 `packages/styles` 这种
  // 带一个斜杠的相对路径当成 GitHub 简写（github:packages/styles），转而去 git clone。
  const result = run('npm', ['pack', '--dry-run', '--json'], { capture: true, cwd: pkg.dir });
  const combined = `${result.stdout || ''}\n${result.stderr || ''}`;
  if (result.status !== 0) {
    // 受限沙箱会拒绝 npm 内部为 `git ls-files` 建管道（EPERM），这不是产物问题。
    if (combined.includes('EPERM') && dryRun) {
      console.log('  ⚠ 本环境禁止 node 捕获 npm 子进程输出（spawn EPERM），跳过打包清单校验；');
      console.log('    请在普通终端或 CI 里重跑 release:check 完成这项校验。');
      return;
    }
    fail(`${pkg.name} npm pack 失败：\n${combined.trim()}`);
  }
  // npm 偶尔会往 stdout 里混入额外行，只取第一段 JSON 数组。
  const raw = result.stdout || '';
  const start = raw.indexOf('[');
  const end = raw.lastIndexOf(']');
  if (start < 0 || end < start) fail(`${pkg.name} npm pack 输出无法解析：\n${raw.slice(0, 500)}`);
  const [meta] = JSON.parse(raw.slice(start, end + 1));
  const files = meta.files.map((f) => f.path.replace(/\\/g, '/'));

  const missing = pkg.required.filter((want) => !files.includes(want));
  const hasReadme = files.includes('README.md');
  const hasLicense = files.includes('LICENSE') || files.includes('LICENSE.md');

  console.log(
    `  ${files.length} 个文件 / ${(meta.unpackedSize / 1024).toFixed(0)} KB 解包 / ${(meta.size / 1024).toFixed(0)} KB tarball`,
  );
  if (missing.length > 0) {
    fail(`${pkg.name} 产物缺少文件：\n    ${missing.join('\n    ')}\n  跑 \`pnpm run build:packages\` 重新构建后再发。`);
  }
  if (!hasReadme) fail(`${pkg.name} 产物缺少 README.md（npm 页面会是空白）`);
  if (!hasLicense) fail(`${pkg.name} 产物缺少 LICENSE`);
  console.log(`  期望文件齐全，含 README.md 与 LICENSE`);
}

/** 已发布的版本跳过，避免「styles 发完了、icons 因 OTP 过期失败」之后重跑时卡在第一个包上。 */
function alreadyPublished(pkg) {
  const { version } = readJson(path.join(repoRoot, pkg.dir, 'package.json'));
  const result = run('npm', ['view', `${pkg.name}@${version}`, 'version'], { capture: true });
  return result.status === 0 && (result.stdout || '').includes(version);
}

function publish(pkg) {
  if (!dryRun && alreadyPublished(pkg)) {
    console.log(`  ↷ ${pkg.name} 该版本已存在，跳过`);
    return;
  }
  // 同 pack：用 cwd 定位包，避免 npm 把路径参数当成 GitHub 简写或 tarball 名。
  const args = ['publish', '--access', 'public'];
  if (dryRun) args.push('--dry-run');
  if (otp) args.push('--otp', otp);
  const result = run('npm', args, { cwd: pkg.dir });
  if (result.status !== 0) {
    if (!otp && !dryRun) {
      console.error(
        [
          '',
          '提示：若上方报 403「Two-factor authentication ... required to publish」，说明账号的 2FA 要求写入时带验证码。两条路：',
          '  1) 带上一次性密码重跑：pnpm run release -- --otp=123456（已发成功的包会自动跳过）',
          '  2) 改用 Automation token（或在 npmjs 创建 Granular token 时勾选 "bypass 2FA"），写进 ~/.npmrc 的 //registry.npmjs.org/:_authToken',
          '',
        ].join('\n'),
      );
    }
    fail(`${pkg.name} 发布失败（见上方 npm 输出）`);
  }
  console.log(`  ✓ ${pkg.name}${dryRun ? '（演练，未真正发布）' : ' 已发布'}`);
}

function main() {
  console.log(
    `tdesign-ng 发布${dryRun ? '演练' : ''}${preflightOnly ? '（仅前置校验）' : ''}（cwd=${path.relative(process.cwd(), repoRoot) || '.'}）`,
  );

  step('发布前置校验（版本 / CHANGELOG / styles 范围 / Angular peer / lockfile / tag）');
  const version = runPreflight();

  if (preflightOnly) {
    console.log(`\n前置校验通过：${version}。未构建、未打包、未发布。\n`);
    return;
  }

  if (!skipBuild) {
    step('构建三个包');
    const build = run('pnpm', ['run', 'build:packages']);
    if (build.status !== 0) fail('构建失败，先修 build:packages');
  } else {
    step('跳过构建，复用已有产物');
  }

  step('校验构建产物（清单版本 / name / styles 范围）');
  checkBuiltArtifacts(version);

  step('校验 npm 认证');
  checkAuth();

  step('校验产物内容与文件清单');
  for (const pkg of PACKAGES) {
    if (!fs.existsSync(path.join(repoRoot, pkg.dir))) fail(`${pkg.dir} 不存在（先跑构建）`);
    checkArtifactPresence(pkg);
    console.log(`  ${pkg.name}`);
    packDryRun(pkg);
  }

  step(`发布${dryRun ? '（演练）' : ''}`);
  for (const pkg of PACKAGES) publish(pkg);

  console.log(
    dryRun
      ? `\n演练结束：${version} 的前置校验、构建、打包清单都通过，去掉 --dry-run 即可真发布。\n`
      : `\n发布完成。验证：npm view ${PACKAGES[0].name} version（三个包都应为 ${version}）\n`,
  );
}

try {
  main();
} catch (error) {
  console.error(`\n发布流程异常：${error.message}`);
  process.exit(1);
}
