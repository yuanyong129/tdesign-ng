#!/usr/bin/env node
/**
 * 发布后核对（只读）：确认 npm 上的三个包与目标版本、仓库清单、git tag 对得上。
 *
 * 用法：
 *   node scripts/verify-published.mjs                       # 版本取 packages/ng-components/package.json
 *   node scripts/verify-published.mjs --version=0.3.0
 *   node scripts/verify-published.mjs --version=0.3.0 --json
 *
 * 核对项（每个包）：
 *   1. version：公开 registry 上有 <pkg>@<version>，且返回的 version 等于目标；
 *   2. latest：dist-tags.latest 不低于目标版本（高于目标也算通过，说明目标不是最新版）；
 *   3. peers：发布产物的 peerDependencies 与仓库 package.json 一致。components 的
 *      @tdesign-ng/styles 期望按目标版本推导为 `^<version>`（不是照抄仓库当前值，方便核对历史版本），
 *      并且必须包含 @angular/router 与 @tdesign-ng/styles；
 *   4. gitHead：npm 记录的发布提交与本地 tag `v<version>` 指向的提交一致（tag 存在时）。
 *
 * gitHead 的判定（warn vs fail）：
 *   - tag 不存在（还没打 / 本地没 fetch）或不是 git 仓库 → skip，不失败（发布流程本来就是「先发 npm、再打 tag」）；
 *   - npm 没记录 gitHead → warn，不失败（无法核对，不等于有矛盾）；
 *   - 两边都有但不一致 → **fail**（tag 与 npm 产物不是同一个提交，是可信度问题，不能只警告）。
 *
 * 退出码：
 *   0 = 全部通过（允许有警告/跳过项）
 *   1 = 任一核对项失败，或 registry 401/403、404、网络失败等（都会给出一条 failure 明细）
 *   2 = 用法错误（未知参数、非法版本号、读不到仓库版本）
 *
 * 只读：不发布、不改版本、不写仓库文件。git 输出落在 .local-cache/verify-published/ 后读取再删除，
 * 避免在受限环境里用 pipe 捕获子进程输出触发 EPERM。
 */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REGISTRY = 'https://registry.npmjs.org';
const REQUEST_TIMEOUT_MS = 15000;
const FETCH_ATTEMPTS = 3; // 首次 + 2 次重试（网络抖动 / 5xx / 429）
const COMPONENTS = '@tdesign-ng/components';

const PACKAGES = [
  { name: '@tdesign-ng/styles', manifest: 'packages/styles/package.json' },
  { name: '@tdesign-ng/icons', manifest: 'packages/icons/package.json' },
  { name: '@tdesign-ng/components', manifest: 'packages/ng-components/package.json' },
];

const argv = process.argv.slice(2);
const jsonMode = argv.includes('--json');

class UsageError extends Error {}

function usageText() {
  return `发布后核对（只读）

用法：
  node scripts/verify-published.mjs                    # 版本取 packages/ng-components/package.json
  node scripts/verify-published.mjs --version=0.3.0
  node scripts/verify-published.mjs --version=0.3.0 --json

选项：
  --version=<x.y.z>   要核对的三包版本；不给就读仓库 components 的当前 version
  --json              只输出 JSON（失败明细也在 JSON 里），便于脚本消费
  --help              打印本帮助

核对：版本存在、dist-tags.latest >= 目标、peerDependencies 与仓库一致、
npm gitHead 与本地 tag v<version> 一致（tag 存在时）。全部通过 exit 0，任一失败 exit 1，用法错误 exit 2。`;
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

function normalizeRange(range) {
  return String(range).replace(/\s+/g, ' ').trim();
}

function normalizePeerMap(peers) {
  const out = {};
  for (const [name, range] of Object.entries(peers || {})) out[name] = normalizeRange(range);
  return out;
}

function shortSha(sha) {
  const text = String(sha || '');
  return text.length > 12 ? `${text.slice(0, 12)}…` : text;
}

function sleep(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function readRepoVersion() {
  const manifestPath = path.join(repoRoot, 'packages/ng-components/package.json');
  let manifest;
  try {
    manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  } catch (error) {
    throw new UsageError(`读不到 packages/ng-components/package.json：${error.message}`);
  }
  if (!manifest.version || !parseVersion(manifest.version)) {
    throw new UsageError(`packages/ng-components/package.json 的 version "${manifest.version}" 不是合法版本号`);
  }
  return String(manifest.version).trim();
}

function parseArgs() {
  if (argv.includes('--help') || argv.includes('-h')) {
    process.stdout.write(`${usageText()}\n`);
    process.exit(0);
  }

  let explicit = null;
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--json') continue;
    if (arg.startsWith('--version=')) {
      explicit = arg.slice('--version='.length);
      continue;
    }
    if (arg === '--version') {
      const next = argv[index + 1];
      if (!next || next.startsWith('--')) throw new UsageError('--version 后面需要一个版本号（例如 --version=0.3.0）');
      explicit = next;
      index += 1;
      continue;
    }
    throw new UsageError(`未知参数 "${arg}"。用 --help 看用法。`);
  }

  const repoVersion = readRepoVersion();
  const target = explicit === null ? repoVersion : String(explicit).trim();
  if (!parseVersion(target)) {
    if (/^v/i.test(target)) {
      throw new UsageError(`版本号 "${target}" 不要带 v 前缀，写成 "${target.replace(/^v/i, '')}"`);
    }
    throw new UsageError(`版本号 "${target}" 不合法，应为 x.y.z（可带 prerelease，例如 0.4.0-rc.1）`);
  }
  return { target, repoVersion };
}

/** registry 的 scoped 包路径：@scope/name → @scope%2Fname（与 npm 自己请求的形式一致）。 */
function registryPackagePath(name) {
  return name.startsWith('@') ? `@${encodeURIComponent(name.slice(1))}` : encodeURIComponent(name);
}

/**
 * 拉 registry JSON。404/401/403 立即返回；网络错误、5xx、429 重试到 FETCH_ATTEMPTS 次。
 * 返回 { ok, json } 或 { ok:false, kind, status?, attempts, url, message? }。
 */
async function fetchJson(url) {
  let lastFailure = null;
  for (let attempt = 1; attempt <= FETCH_ATTEMPTS; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: { accept: 'application/json' },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });

      if (response.status === 404) {
        return { ok: false, kind: 'not-found', status: 404, attempts: attempt, url };
      }
      if (response.status === 401 || response.status === 403) {
        return { ok: false, kind: 'unauthorized', status: response.status, attempts: attempt, url };
      }
      if (!response.ok) {
        lastFailure = { ok: false, kind: 'http', status: response.status, attempts: attempt, url };
        if ((response.status >= 500 || response.status === 429) && attempt < FETCH_ATTEMPTS) {
          await sleep(500 * attempt);
          continue;
        }
        return lastFailure;
      }

      const text = await response.text();
      try {
        return { ok: true, status: response.status, attempts: attempt, url, json: JSON.parse(text) };
      } catch {
        return { ok: false, kind: 'bad-json', status: response.status, attempts: attempt, url };
      }
    } catch (error) {
      lastFailure = {
        ok: false,
        kind: 'network',
        attempts: attempt,
        url,
        message: `${error.name || 'Error'}: ${error.message || error}`,
      };
      if (attempt < FETCH_ATTEMPTS) {
        await sleep(600 * attempt);
        continue;
      }
      return lastFailure;
    }
  }
  return lastFailure;
}

function describeFetchFailure(what, failure) {
  const tried = failure.attempts > 1 ? `（已尝试 ${failure.attempts} 次）` : '';
  switch (failure.kind) {
    case 'not-found':
      return `${what}：HTTP 404，npm 上不存在`;
    case 'unauthorized':
      return `${what}：HTTP ${failure.status}，未授权或禁止访问${tried}；该包可能不是公开包，或 registry 需要凭据（本脚本只读公开 registry，不使用 npm token）`;
    case 'network':
      return `${what}：网络请求失败${tried}：${failure.message}`;
    case 'bad-json':
      return `${what}：registry 返回内容不是合法 JSON${tried}`;
    default:
      return `${what}：registry 返回 HTTP ${failure.status}${tried}`;
  }
}

const GIT_TMP_DIR = path.join(repoRoot, '.local-cache', 'verify-published');

/** 用文件接 fd 捕获 git 输出（sandbox 里 pipe 捕获会 EPERM）。 */
function runGit(args) {
  fs.mkdirSync(GIT_TMP_DIR, { recursive: true });
  const stamp = `${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const outFile = path.join(GIT_TMP_DIR, `git-out-${stamp}.log`);
  const errFile = path.join(GIT_TMP_DIR, `git-err-${stamp}.log`);
  const outFd = fs.openSync(outFile, 'w');
  const errFd = fs.openSync(errFile, 'w');
  let result;
  try {
    result = spawnSync('git', args, { cwd: repoRoot, stdio: ['ignore', outFd, errFd] });
  } finally {
    fs.closeSync(outFd);
    fs.closeSync(errFd);
  }
  const stdout = fs.readFileSync(outFile, 'utf8');
  const stderr = fs.readFileSync(errFile, 'utf8');
  fs.rmSync(outFile, { force: true });
  fs.rmSync(errFile, { force: true });
  if (result.error) return { ok: false, error: result.error, stdout, stderr };
  return { ok: result.status === 0, status: result.status, stdout, stderr };
}

/** 解析本地 tag `v<version>`；返回 { name, status: found|missing|unavailable, sha?, reason? }。 */
function resolveTag(target) {
  const name = `v${target}`;
  try {
    const inside = runGit(['rev-parse', '--is-inside-work-tree']);
    if (inside.error) return { name, status: 'unavailable', reason: `无法调用 git（${inside.error.message}）` };
    if (!inside.ok || inside.stdout.trim() !== 'true') {
      return { name, status: 'unavailable', reason: '当前目录不是 git 仓库' };
    }

    const result = runGit(['rev-parse', '--verify', '--quiet', `${name}^{commit}`]);
    if (result.error) return { name, status: 'unavailable', reason: `无法调用 git（${result.error.message}）` };
    if (!result.ok) {
      const stderr = String(result.stderr || '').trim().split(/\r?\n/)[0];
      return { name, status: 'missing', reason: stderr || '标签不存在' };
    }
    return { name, status: 'found', sha: result.stdout.trim() };
  } catch (error) {
    return { name, status: 'unavailable', reason: error.message };
  }
}

async function checkPackage(pkg, target, tagResult) {
  const checks = [];
  const add = (id, status, message) => {
    checks.push({ id, status, message });
  };

  const manifestPath = path.join(repoRoot, pkg.manifest);
  let repoManifest = null;
  try {
    repoManifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  } catch (error) {
    add('repo', 'fail', `读不到仓库清单 ${pkg.manifest}：${error.message}`);
  }

  const packagePath = registryPackagePath(pkg.name);
  const [versionRes, tagsRes] = await Promise.all([
    fetchJson(`${REGISTRY}/${packagePath}/${encodeURIComponent(target)}`),
    fetchJson(`${REGISTRY}/-/package/${packagePath}/dist-tags`),
  ]);

  // 1) 版本存在且等于目标
  let manifest = null;
  if (versionRes.ok) {
    manifest = versionRes.json;
    if (manifest.version !== target) {
      add('version', 'fail', `registry 返回的 version 是 "${manifest.version}"，与目标 ${target} 不一致`);
    } else {
      add('version', 'pass', `已发布 ${pkg.name}@${target}`);
    }
  } else {
    add('version', 'fail', describeFetchFailure(`读取 ${pkg.name}@${target}`, versionRes));
  }

  // 2) dist-tags.latest >= 目标
  if (tagsRes.ok) {
    const latest = tagsRes.json && tagsRes.json.latest;
    if (!latest) {
      add('latest', 'fail', 'registry 的 dist-tags 里没有 latest');
    } else {
      const parsedLatest = parseVersion(latest);
      if (!parsedLatest) {
        add('latest', 'fail', `dist-tags.latest "${latest}" 不是合法版本号`);
      } else {
        const cmp = compareVersions(parsedLatest, parseVersion(target));
        if (cmp < 0) add('latest', 'fail', `latest=${latest} 低于目标版本 ${target}`);
        else {
          add(
            'latest',
            'pass',
            `latest=${latest}${cmp > 0 ? `（高于目标 ${target}；目标不是当前最新版）` : ''}`,
          );
        }
      }
    }
  } else {
    add('latest', 'fail', describeFetchFailure(`读取 ${pkg.name} 的 dist-tags`, tagsRes));
  }

  // 3) peerDependencies 与仓库一致；components 的 styles 按目标版本动态推导
  const isComponents = pkg.name === COMPONENTS;
  if (!manifest) {
    add('peers', 'skip', '版本不存在，跳过 peerDependencies 核对');
  } else if (!repoManifest) {
    add('peers', 'fail', '仓库清单不可读，无法核对 peerDependencies');
  } else {
    const published = normalizePeerMap(manifest.peerDependencies);
    const repoPeers = repoManifest.peerDependencies || {};
    const expected = normalizePeerMap(repoPeers);
    const issues = [];

    if (isComponents) {
      expected['@tdesign-ng/styles'] = `^${target}`;
      if (!('@angular/router' in repoPeers)) issues.push('仓库 components/package.json 缺少 @angular/router peer');
      if (!('@angular/router' in published)) issues.push('发布产物缺少 @angular/router peer');
      if (!('@tdesign-ng/styles' in published)) issues.push('发布产物缺少 @tdesign-ng/styles peer');
    }

    for (const name of Object.keys(expected)) {
      if (!(name in published)) issues.push(`发布产物缺少 ${name}（期望 "${expected[name]}"）`);
      else if (published[name] !== expected[name]) {
        issues.push(`${name} 不一致（发布 "${published[name]}" / 期望 "${expected[name]}"）`);
      }
    }
    for (const name of Object.keys(published)) {
      if (!(name in expected)) issues.push(`发布产物多出未声明的 peer ${name}（"${published[name]}"）`);
    }

    if (issues.length > 0) {
      add('peers', 'fail', `peerDependencies 不一致：${issues.join('；')}`);
    } else {
      let note = '';
      if (isComponents) {
        note = `；@tdesign-ng/styles 期望按目标版本推导为 ^${target}`;
        const repoStyles = repoPeers['@tdesign-ng/styles'];
        if (repoStyles && normalizeRange(repoStyles) !== `^${target}`) {
          note += `（仓库当前是 "${normalizeRange(repoStyles)}"）`;
        }
      }
      add('peers', 'pass', `peerDependencies 与仓库一致（${Object.keys(expected).length} 项${note}）`);
    }
  }

  // 4) npm gitHead 与本地 tag
  if (!manifest) {
    add('gitHead', 'skip', '版本不存在，跳过 gitHead 核对');
  } else {
    const head = typeof manifest.gitHead === 'string' ? manifest.gitHead.trim() : '';
    if (!head) {
      add('gitHead', 'warn', 'npm 元数据没有 gitHead（可能不是从 git 工作区发布），无法与本地 tag 对比');
    } else if (tagResult.status === 'found') {
      if (head.toLowerCase() === tagResult.sha.toLowerCase()) {
        add('gitHead', 'pass', `gitHead ${shortSha(head)} 与本地 tag ${tagResult.name} 一致`);
      } else {
        add(
          'gitHead',
          'fail',
          `gitHead 不一致：npm ${shortSha(head)} ≠ 本地 tag ${tagResult.name}（${shortSha(tagResult.sha)}），tag 与发布产物不是同一提交`,
        );
      }
    } else if (tagResult.status === 'missing') {
      add('gitHead', 'skip', `本地没有 tag ${tagResult.name}（发布后才打 tag 或本地未 fetch），跳过 gitHead 对比`);
    } else {
      add('gitHead', 'skip', `无法调用 git（${tagResult.reason}），跳过 gitHead 对比`);
    }
  }

  return {
    name: pkg.name,
    manifest: pkg.manifest,
    version: target,
    ok: checks.every((check) => check.status !== 'fail'),
    checks,
  };
}

function summarize(results) {
  const counts = { pass: 0, warn: 0, fail: 0, skip: 0 };
  for (const pkg of results) {
    for (const check of pkg.checks) {
      if (check.status in counts) counts[check.status] += 1;
    }
  }
  return counts;
}

const SYMBOLS = { pass: '✓', fail: '✗', warn: '⚠', skip: '·' };

function printHuman(report) {
  const lines = [];
  lines.push(`tdesign-ng 发布后核对：${report.version}`);
  lines.push(`  registry：${report.registry}`);
  lines.push(
    `  仓库当前版本：${report.repoVersion}${
      report.repoVersion === report.version ? '' : '（与目标不同；components 的 styles peer 期望按目标版本推导）'
    }`,
  );
  if (report.tag.status === 'found') {
    lines.push(`  本地 tag：${report.tag.name} → ${shortSha(report.tag.sha)}`);
  } else if (report.tag.status === 'missing') {
    lines.push(`  本地 tag：${report.tag.name} 不存在（发布成功后记得打 tag）`);
  } else {
    lines.push(`  本地 tag：${report.tag.name} 无法核对（${report.tag.reason}）`);
  }

  for (const pkg of report.packages) {
    lines.push('');
    lines.push(`${pkg.ok ? '✓' : '✗'} ${pkg.name}`);
    for (const check of pkg.checks) {
      lines.push(`  ${SYMBOLS[check.status] || '?'} ${check.id}：${check.message}`);
    }
  }

  const { pass, warn, fail, skip } = report.summary;
  lines.push('');
  lines.push(`汇总：${report.packages.length} 个包｜通过 ${pass}｜警告 ${warn}｜失败 ${fail}｜跳过 ${skip}`);
  if (report.ok) {
    lines.push(`发布后核对通过${warn > 0 ? `（有 ${warn} 项警告，建议确认）` : ''}。`);
  } else {
    lines.push(`发布后核对失败（${fail} 项失败）：修好或重发后再跑一次。`);
  }
  process.stdout.write(`${lines.join('\n')}\n`);
}

async function main() {
  const { target, repoVersion } = parseArgs();
  const tagResult = resolveTag(target);
  const results = [];
  for (const pkg of PACKAGES) {
    results.push(await checkPackage(pkg, target, tagResult));
  }
  const counts = summarize(results);
  const report = {
    ok: results.every((pkg) => pkg.ok),
    version: target,
    repoVersion,
    registry: REGISTRY,
    tag: tagResult,
    packages: results,
    summary: { packages: results.length, ...counts },
  };

  if (jsonMode) process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  else printHuman(report);

  process.exitCode = report.ok ? 0 : 1;
}

main().catch((error) => {
  const usage = error instanceof UsageError;
  if (jsonMode) {
    process.stdout.write(`${JSON.stringify({ ok: false, error: error.message }, null, 2)}\n`);
  } else {
    console.error(`\n✗ ${usage ? error.message : `发布后核对异常：${error.message}`}\n`);
  }
  process.exitCode = usage ? 2 : 1;
});
