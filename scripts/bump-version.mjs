#!/usr/bin/env node
/**
 * 一条命令把三个包的版本改成目标版本，并把 components 的 styles peer 同步成 `^<version>`。
 *
 * 它**只改文件**，不动 `pnpm-lock.yaml`、不跑 install、不构建、不发布。改完会提示下一步。
 * 默认是演练（只打印将改什么），真正落盘要显式 `--write`。
 *
 * 用法：
 *   node scripts/bump-version.mjs --version=0.3.0            # 演练：打印三个文件的新旧值
 *   node scripts/bump-version.mjs --version=0.3.0 --write    # 真正写入
 *
 * 会改的地方（4 处）：
 *   packages/styles/package.json          version
 *   packages/icons/package.json           version
 *   packages/ng-components/package.json   version
 *   packages/ng-components/package.json   peerDependencies["@tdesign-ng/styles"] → ^<version>
 *
 * 校验（任一失败都不写文件，全部通过才落盘，避免只改了一半）：
 *   1. `--version` 是合法的 x.y.z（可带 prerelease）；
 *   2. 三个源 `package.json` 的当前版本一致（不一致说明工作区已经乱了，先人工修）；
 *   3. 目标版本必须**大于**当前版本（npm 不允许重发同版本，更不允许降级）；
 *   4. components 里有 `@tdesign-ng/styles` peer；
 *   5. `CHANGELOG.md` 里已有目标版本的小节且正文非空 —— 没有就报错并给出待补模板
 *      （草稿标题写成「待定稿」可以让 bump 通过，但 `publish-all.mjs --preflight` 会拒绝发布）。
 *
 * 退出码：0 = 成功（含演练）；1 = 仓库状态 / CHANGELOG / 写入失败；2 = 参数错误。
 *
 * 注意：脚本不跑 `pnpm install`。写完请自己跑一次 `pnpm install --lockfile-only`
 * （或在装依赖的机器上 `pnpm install`），否则 `pnpm-lock.yaml` 会与清单不同步，
 * `scripts/publish-all.mjs --preflight` 与 CI 的 `--frozen-lockfile` 都会失败。
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const write = argv.includes('--write');
const dryRun = !write;

const FILES = {
  styles: 'packages/styles/package.json',
  icons: 'packages/icons/package.json',
  components: 'packages/ng-components/package.json',
};
const CHANGELOG_FILE = path.join(repoRoot, 'CHANGELOG.md');
const STYLES_PEER = '@tdesign-ng/styles';

function log(message = '') {
  process.stdout.write(`${message}\n`);
}

function fail(message, code = 1) {
  console.error(`\n✗ ${message}\n`);
  process.exit(code);
}

function readJson(relativePath) {
  const file = path.join(repoRoot, relativePath);
  if (!fs.existsSync(file)) fail(`找不到 ${relativePath}`, 1);
  return { file, manifest: JSON.parse(fs.readFileSync(file, 'utf8')) };
}

function parseVersion(text) {
  const match = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/.exec(String(text).trim());
  if (!match) return null;
  return {
    raw: String(text).trim(),
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    prerelease: match[4] || '',
  };
}

/** 正式版 > 同号预发布版；返回 >0 表示 a 比 b 新。只需比较，不需要范围语义。 */
function comparePrerelease(a, b) {
  if (a === b) return 0;
  if (!a) return 1;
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

function parseArgs() {
  if (argv.includes('--help') || argv.includes('-h')) {
    log(`用法：
  node scripts/bump-version.mjs --version=<x.y.z>            # 演练（默认，只打印）
  node scripts/bump-version.mjs --version=<x.y.z> --write    # 真正写入

可改：三个 package.json 的 version + components 的 @tdesign-ng/styles peer。
不改：pnpm-lock.yaml、构建产物、CHANGELOG（CHANGELOG 请先写好本节）。

退出码：0 成功 / 1 状态或写入失败 / 2 参数错误。`);
    process.exit(0);
  }

  const withEquals = argv.find((arg) => arg.startsWith('--version='));
  let raw = withEquals ? withEquals.slice('--version='.length) : null;
  if (!raw) {
    const index = argv.indexOf('--version');
    if (index >= 0) raw = argv[index + 1] || null;
  }
  if (!raw) fail('缺少 --version=<x.y.z>（例：--version=0.3.0）', 2);
  const target = parseVersion(raw);
  if (!target) fail(`--version "${raw}" 不是合法的 x.y.z 版本号（可带 prerelease，如 1.0.0-rc.1）`, 2);
  return target;
}

/** 取 CHANGELOG 里目标版本的小节；返回 { heading, date, body } 或 null。 */
function readChangelogSection(version) {
  if (!fs.existsSync(CHANGELOG_FILE)) fail('找不到 CHANGELOG.md', 1);
  const lines = fs.readFileSync(CHANGELOG_FILE, 'utf8').split(/\r?\n/);
  const headings = [];
  lines.forEach((line, index) => {
    const match = /^##\s+\[([^\]]+)\]\s*(?:-\s*(.+?))?\s*$/.exec(line);
    if (match) headings.push({ version: match[1].trim(), date: (match[2] || '').trim() || null, index });
  });

  const matches = headings.filter((heading) => heading.version === version);
  if (matches.length > 1) {
    fail(
      `CHANGELOG.md 里有 ${matches.length} 个 [${version}] 小节（第 ${matches
        .map((heading) => heading.index + 1)
        .join('、')} 行），先合并成一个。`,
    );
  }
  if (matches.length === 0) return null;

  const heading = matches[0];
  const next = headings.find((item) => item.index > heading.index);
  const body = lines
    .slice(heading.index + 1, next ? next.index : lines.length)
    .filter((line) => line.trim())
    .join('\n');
  return { ...heading, body };
}

const target = parseArgs();

log(`tdesign-ng 版本批次${dryRun ? '（演练，不写文件）' : '（写入）'}：目标 ${target.raw}`);

// 1) 三个源清单的当前版本必须一致
const loaded = Object.entries(FILES).map(([key, relativePath]) => {
  const { file, manifest } = readJson(relativePath);
  if (!manifest.version) fail(`${relativePath} 没有 version 字段`);
  const parsed = parseVersion(manifest.version);
  if (!parsed) fail(`${relativePath} 的 version "${manifest.version}" 不是合法版本号`);
  return { key, relativePath, file, manifest, parsed };
});

const currentVersions = new Set(loaded.map((entry) => entry.manifest.version));
if (currentVersions.size !== 1) {
  fail(
    [
      '三个源的当前版本不一致，脚本不会在「已经乱了」的基础上继续：',
      ...loaded.map((entry) => `    ${entry.relativePath}  ${entry.manifest.version}`),
      '',
      '  先人工把三个 version 统一（或用 git 恢复），再跑 bump-version。',
    ].join('\n'),
  );
}

const current = loaded[0].parsed;
const delta = compareVersions(target, current);
if (delta === 0) {
  fail(
    `当前已经就是 ${target.raw}，不需要 bump。\n  npm 不允许重发同版本；要修 bug 请发新的 patch（如 ${current.major}.${current.minor}.${current.patch + 1}）。`,
  );
}
if (delta < 0) {
  fail(
    `拒绝降级：当前 ${current.raw}，目标是更低的 ${target.raw}。\n  npm 会记住已发布的最高版本，降级发布必然失败，也违反版本只能往上走的原则。`,
  );
}
log(`  当前 ${current.raw} → 目标 ${target.raw}（合法递增）`);

// 2) components 的 styles peer 必须存在
const components = loaded.find((entry) => entry.key === 'components');
const peer = components.manifest.peerDependencies?.[STYLES_PEER];
if (!peer) {
  fail(`packages/ng-components/package.json 缺少 peerDependencies["${STYLES_PEER}"]，先补上再 bump。`);
}
const nextPeer = `^${target.raw}`;
log(`  components 的 ${STYLES_PEER} peer：${peer} → ${nextPeer}`);

// 3) CHANGELOG 必须有目标版本小节
const section = readChangelogSection(target.raw);
if (!section) {
  fail(
    [
      `CHANGELOG.md 里没有 [${target.raw}] 小节，先把这一节写好再 bump（否则版本号会跑在变更记录前面）。`,
      '',
      '  待补模板（插在文件里当前最新版本小节之前）：',
      `    ## [${target.raw}] - YYYY-MM-DD`,
      '',
      '    ### Added',
      '    - ...',
      '',
      '    ### Fixed',
      '    - ...',
      '',
      '    ### Upgrade notes',
      `    - 三个包统一为 ${target.raw}；\`${STYLES_PEER}\` peer 同步为 \`${nextPeer}\`。`,
      '',
      '  并在文件底部的链接区补：',
      `    [${target.raw}]: https://github.com/yuanyong129/tdesign-ng/releases/tag/v${target.raw}`,
      '',
      '  草稿阶段可以先把标题写成「## [x.y.z] - 待定稿」：bump 会通过（只告警），',
      '  但 `publish-all.mjs --preflight` 会拒绝非日期标题，发布前必须改成真实日期。',
    ].join('\n'),
  );
}
if (!section.body) {
  fail(`CHANGELOG.md 的 [${target.raw}] 小节是空的，至少写一条 Added / Fixed / Upgrade notes。`);
}
if (section.date && !/^\d{4}-\d{2}-\d{2}$/.test(section.date)) {
  log(`  ⚠ CHANGELOG.md 的 [${target.raw}] 标题是「${section.date}」，发布前要改成 YYYY-MM-DD（preflight 会拦）。`);
}
log(`  CHANGELOG.md 已有 [${target.raw}] 小节（${section.date || '无日期'}，正文 ${section.body.split('\n').length} 行）`);

// 4) 汇总变更（全部通过后才写）
const changes = loaded.map((entry) => ({
  relativePath: entry.relativePath,
  file: entry.file,
  manifest: entry.manifest,
  field: 'version',
  from: entry.manifest.version,
  to: target.raw,
}));
if (peer !== nextPeer) {
  changes.push({
    relativePath: FILES.components,
    file: components.file,
    manifest: components.manifest,
    field: `peerDependencies["${STYLES_PEER}"]`,
    from: peer,
    to: nextPeer,
  });
}

log('');
for (const change of changes) {
  log(`  ${change.relativePath}：${change.field}  ${change.from} → ${change.to}`);
}

if (dryRun) {
  log('\n演练结束：没有写任何文件。确认无误后加 --write 落盘。\n');
  process.exit(0);
}

// 5) 落盘（逐个文件写一次，保留 key 顺序与 2 空格缩进）
try {
  for (const entry of loaded) {
    entry.manifest.version = target.raw;
  }
  components.manifest.peerDependencies[STYLES_PEER] = nextPeer;
  for (const entry of loaded) {
    fs.writeFileSync(entry.file, `${JSON.stringify(entry.manifest, null, 2)}\n`, 'utf8');
  }
} catch (error) {
  fail(`写入失败：${error.message}`);
}

log('\n已写入 4 处。下一步：');
log('  1) pnpm install --lockfile-only   # 或 pnpm install，让 pnpm-lock.yaml 与清单同步');
log('  2) node scripts/publish-all.mjs --preflight');
log('  3) pnpm run build:packages && pnpm run release:check');
log('  4) node scripts/consumer-smoke.mjs --version=all --run');
log('  （脚本不会自己跑 install / 构建 / 发布。）\n');
