#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const flags = new Set(argv.filter(a => a.startsWith('--')));
const positional = argv.filter(a => !a.startsWith('--'));
const known = new Set(['--dry-run', '--no-push', '--prerelease']);
for (const f of flags) if (!known.has(f) && !f.startsWith('--date=')) fail('未知参数: ' + f + '\n可用参数: --dry-run, --no-push, --prerelease, --date=YYYY-MM-DD');
if (positional.length !== 1) fail('用法: node scripts/release.mjs <x.y.z[-label]> [--dry-run] [--no-push] [--prerelease]');
const version = positional[0].replace(/^v/, '');
if (!/^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/.test(version)) fail('版本号必须为 semver x.y.z 或 x.y.z-label，例如 1.4.10-fix1');
const dryRun = flags.has('--dry-run');
const push = !flags.has('--no-push') && !dryRun;
const dateArg = argv.find(a => a.startsWith('--date='));
const date = dateArg ? dateArg.slice('--date='.length) : localDate();
if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) fail('--date= 需要 YYYY-MM-DD');

function fail(message) { console.error('release: ' + message); process.exit(1); }
function localDate() { const d = new Date(); const p = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
function git(args, { capture = false } = {}) {
  const r = spawnSync('git', args, { cwd: root, encoding: 'utf8', stdio: capture ? ['ignore', 'pipe', 'pipe'] : 'inherit' });
  if (r.error) throw r.error;
  if (capture) return r;
  if (r.status !== 0) throw new Error('git ' + args.join(' ') + ' failed with exit code ' + r.status);
}
function runScript(command) {
  const nodeDir = path.dirname(process.execPath);
  const env = { ...process.env, PATH: nodeDir + path.delimiter + (process.env.PATH || '') };
  const r = process.platform === 'win32'
    ? spawnSync(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', command], { cwd: root, stdio: 'inherit', env })
    : spawnSync('/bin/sh', ['-c', command], { cwd: root, stdio: 'inherit', env });
  if (r.error) throw r.error;
  if (r.status !== 0) throw new Error('测试失败: ' + command);
}
function replaceRequired(text, from, to, label) {
  if (!text.includes(from)) throw new Error('找不到 ' + label + '：' + from);
  return text.split(from).join(to);
}
function readText(file) { return fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n'); }

const pkgPath = path.join(root, 'package.json');
const readmePath = path.join(root, 'README.md');
const changelogPath = path.join(root, 'CHANGELOG.md');
const catalogPath = path.join(root, 'dsh-market-catalog.json');
const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
const oldVersion = pkg.version;
if (version === oldVersion) fail('版本号已经是 ' + version);
function parseSemver(v) {
  const m = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/.exec(v);
  if (!m) return null;
  return { core: [Number(m[1]), Number(m[2]), Number(m[3])], pre: m[4] === undefined ? [] : m[4].split('.') };
}
function compareSemver(a, b) {
  const x = parseSemver(a), y = parseSemver(b);
  if (!x || !y) return null;
  for (let i = 0; i < 3; i++) if (x.core[i] !== y.core[i]) return x.core[i] - y.core[i];
  if (x.pre.length === 0 || y.pre.length === 0) return y.pre.length - x.pre.length;
  for (let i = 0; i < Math.max(x.pre.length, y.pre.length); i++) {
    if (x.pre[i] === undefined) return -1;
    if (y.pre[i] === undefined) return 1;
    if (x.pre[i] === y.pre[i]) continue;
    const nx = /^\d+$/.test(x.pre[i]), ny = /^\d+$/.test(y.pre[i]);
    if (nx && ny) return Number(x.pre[i]) - Number(y.pre[i]);
    if (nx !== ny) return nx ? -1 : 1;
    return x.pre[i] < y.pre[i] ? -1 : 1;
  }
  return 0;
}
const newSemver = parseSemver(version);
if (!parseSemver(oldVersion)) fail('当前 package.json 版本号不可比较: ' + oldVersion);
const order = compareSemver(version, oldVersion);
const isPrerelease = newSemver.pre.length > 0;
if (order < 0 && !flags.has('--prerelease')) fail('新版本 ' + version + ' 的 semver 优先级低于当前版本 ' + oldVersion + '；同核心热修/预发布需显式加 --prerelease');
if (order > 0 && isPrerelease && !flags.has('--prerelease')) fail('预发布版本需要显式加 --prerelease: ' + version);
if (order <= 0 && order !== null) console.warn('注意: semver 优先级 ' + version + ' 低于 ' + oldVersion + '；npm/dist-tag 与 dsh-market 的升级判断可能不会把它当最新正式版。');

const dirty = git(['status', '--porcelain'], { capture: true }).stdout.trim();
if (dirty && !dryRun) fail('工作区不干净，请先提交或清理：\n' + dirty);
if (!dryRun) {
  const branch = git(['symbolic-ref', '--short', 'HEAD'], { capture: true }).stdout.trim();
  if (branch !== 'main') fail('请先切到 main 分支（当前 ' + branch + '）');
  if (!git(['config', '--get', 'user.name'], { capture: true }).stdout.trim() || !git(['config', '--get', 'user.email'], { capture: true }).stdout.trim()) fail('请先配置 Git 提交身份：git config user.name <名字> && git config user.email <邮箱>');
  if (git(['rev-parse', '-q', '--verify', 'refs/tags/v' + version], { capture: true }).status === 0) fail('tag v' + version + ' 已存在');
}

const readme = readText(readmePath);
const readmeUpdates = [
  ['**当前版本：v' + oldVersion + ' ·', '**当前版本：v' + version + ' ·'],
  ['**v' + oldVersion + '** 已发布到 GitHub Release 和 npm', '**v' + version + '** 已发布到 GitHub Release 和 npm'],
  ['dsh plugin add dsh-composer-beam@' + oldVersion, 'dsh plugin add dsh-composer-beam@' + version],
  ['https://github.com/BOlantha/dsh-composer-beam/releases/download/v' + oldVersion + '/dsh-composer-beam-' + oldVersion + '.tgz', 'https://github.com/BOlantha/dsh-composer-beam/releases/download/v' + version + '/dsh-composer-beam-' + version + '.tgz'],
];
let nextReadme = readme;
for (const [from, to] of readmeUpdates) nextReadme = replaceRequired(nextReadme, from, to, 'README 版本引用');
if (nextReadme.split(version).join('').includes(oldVersion)) throw new Error('README 仍残留旧版本号 ' + oldVersion + '，请先确认要保留的是历史记录还是当前版本引用');

const changelog = readText(changelogPath);
if (!/^## 未发布（main）\r?\n/m.test(changelog)) throw new Error('CHANGELOG.md 缺少 "## 未发布（main）" 段；请先写好本版变更');
const nextChangelog = changelog.replace(/^## 未发布（main）\r?\n/m, '## ' + version + '（' + date + '）\n');

const nextPkg = { ...pkg, version };
const nextPkgText = JSON.stringify(nextPkg, null, 2) + '\n';
const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
let catalogEntries = 0;
for (const plugin of catalog.plugins || []) {
  if (plugin.name !== pkg.name) continue;
  catalogEntries += 1;
  plugin.version = version;
  plugin.install = 'dsh plugin --profile web add https://github.com/BOlantha/dsh-composer-beam/releases/download/v' + version + '/dsh-composer-beam-' + version + '.tgz';
  plugin.tarball = 'https://github.com/BOlantha/dsh-composer-beam/releases/download/v' + version + '/dsh-composer-beam-' + version + '.tgz';
}
if (catalogEntries === 0) throw new Error('dsh-market-catalog.json 没有找到插件条目');
catalog.updated = date;
const nextCatalogText = JSON.stringify(catalog, null, 2) + '\n';

console.log('Release v' + version + '  (' + date + ')  <-  ' + oldVersion);
console.log('  - package.json / README.md / CHANGELOG.md / dsh-market-catalog.json');
console.log('  - 测试: ' + (pkg.scripts && pkg.scripts.test ? pkg.scripts.test : '(none)'));
console.log('  - git: commit, tag v' + version + (push ? ', push origin main + tag' : ', 不推送'));
if (dryRun) { console.log('dry-run: 未写入、未跑测试、未提交。'); process.exit(0); }

const originals = new Map([[pkgPath, fs.readFileSync(pkgPath, 'utf8')], [readmePath, readme], [changelogPath, changelog], [catalogPath, fs.readFileSync(catalogPath, 'utf8')]]);
try {
  fs.writeFileSync(pkgPath, nextPkgText);
  fs.writeFileSync(readmePath, nextReadme);
  fs.writeFileSync(changelogPath, nextChangelog);
  fs.writeFileSync(catalogPath, nextCatalogText);
  runScript(pkg.scripts && pkg.scripts.test ? pkg.scripts.test : 'node --check client.js');
} catch (error) {
  for (const [file, content] of originals) fs.writeFileSync(file, content);
  fail(error.message + '\n已恢复版本文件；没有提交或打 tag。');
}

try {
  git(['add', 'package.json', 'README.md', 'CHANGELOG.md', 'dsh-market-catalog.json']);
  git(['commit', '-m', '发布 v' + version]);
  git(['tag', 'v' + version]);
  if (push) {
    git(['push', 'origin', 'main']);
    git(['push', 'origin', 'v' + version]);
  }
} catch (error) {
  fail(error.message + '\n版本文件与本地提交/标签可能已创建；请检查 git status / tag 后再继续。');
}
console.log('发布准备完成: v' + version);
console.log('  GitHub Actions 将用 Trusted Publishing 发布 npm + GitHub Release' + (push ? '。' : '（尚未推送 tag）。'));
console.log('  GitHub Release: https://github.com/BOlantha/dsh-composer-beam/releases/tag/v' + version);
console.log('  Release follow-up (after Actions): node scripts/release-followup.mjs');
