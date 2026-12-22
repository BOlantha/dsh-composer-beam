#!/usr/bin/env node
// Post-release helper: sync the sibling DSH dev copy, then report npm / GitHub / marketplace status.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
if (argv.includes('--help')) {
  console.log('Usage: node scripts/release-followup.mjs [--dry-run] [--no-network] [--no-local] [--local-dir <dir>]');
  process.exit(0);
}
const dryRun = argv.includes('--dry-run');
const noNetwork = argv.includes('--no-network');
const noLocal = argv.includes('--no-local');
const localArg = argv.includes('--local-dir') ? argv[argv.indexOf('--local-dir') + 1] : undefined;
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const version = pkg.version;
const repoUrl = (pkg.repository && pkg.repository.url) || 'https://github.com/BOlantha/dsh-composer-beam';
const repoMatch = /github\.com[\/:]([^\/]+)\/([^\/.]+)/.exec(repoUrl);
const owner = repoMatch ? repoMatch[1] : 'BOlantha';
const repoName = repoMatch ? repoMatch[2] : pkg.name;
const repoSlug = owner + '/' + repoName;
const localDir = path.resolve(root, localArg || path.join('..', 'dsh-composer-beam'));

console.log('dsh-composer-beam v' + version + ' release follow-up');

// 1. Local dev copy used by DSH. This is intentionally optional: forks may not have the sibling copy.
if (noLocal) {
  console.log('local sync: skipped (--no-local)');
} else if (!fs.existsSync(localDir)) {
  console.log('local sync: skipped (no local copy at ' + localDir + ')');
} else if (path.resolve(localDir) === path.resolve(root)) {
  console.log('local sync: skipped (local path is the repo itself)');
} else {
  // Copy the whole dev source, not only package.files: scripts, tests, workflows
  // and docs are part of the local working copy too. Leave git internals and
  // installed dependencies alone; do not delete extra files in the local copy.
  const skip = new Set(['.git', 'node_modules', '.local']);
  const entries = fs.readdirSync(root, { withFileTypes: true }).filter(e => !skip.has(e.name));
  let copied = 0;
  for (const entry of entries) {
    const src = path.join(root, entry.name);
    if (dryRun) { console.log('  would copy ' + entry.name); continue; }
    fs.cpSync(src, path.join(localDir, entry.name), { recursive: true, force: true });
    copied += 1;
  }
  if (dryRun) {
    console.log('local sync: dry-run -> ' + localDir);
  } else {
    const localPkg = JSON.parse(fs.readFileSync(path.join(localDir, 'package.json'), 'utf8'));
    console.log('local sync: ' + copied + ' top-level entries -> ' + localDir + ' (v' + localPkg.version + ')');
  }
}

async function fetchJson(url) {
  const r = await fetch(url, { headers: { 'user-agent': 'dsh-composer-beam-release-followup', accept: 'application/vnd.github+json' }, signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
}
async function fetchText(url) {
  const r = await fetch(url, { redirect: 'follow', headers: { 'user-agent': 'dsh-composer-beam-release-followup' }, signal: AbortSignal.timeout(15000) });
  return { status: r.status, text: await r.text() };
}
function gh(args) {
  return execFileSync(process.env.GH_BIN || 'gh', args, { cwd: root, encoding: 'utf8', timeout: 30000, maxBuffer: 4 * 1024 * 1024, env: { ...process.env, GH_PROMPT_DISABLED: '1' } });
}
function ghJson(args) { return JSON.parse(gh(args)); }

console.log('');
console.log('Release checks');
if (noNetwork) {
  console.log('  network checks skipped (--no-network)');
} else {
  try {
    const latest = await fetchJson('https://registry.npmjs.org/' + encodeURIComponent(pkg.name) + '/latest');
    console.log('  npm latest: ' + latest.version + (latest.version === version ? '  OK' : '  (expected ' + version + ')') + (latest.dist && latest.dist.attestations ? ' · provenance' : ''));
  } catch (e) { console.log('  npm latest: check failed (' + e.message + ')'); }
  try {
    const release = await fetchJson('https://api.github.com/repos/' + repoSlug + '/releases/tags/v' + version);
    console.log('  GitHub Release: v' + version + (release.draft ? ' (draft)' : release.prerelease ? ' (prerelease)' : '') + ' · ' + (release.assets || []).length + ' assets  OK');
  } catch (e) { console.log('  GitHub Release: check failed (' + e.message + ')'); }
}

// 2. Marketplace follow-up. The listing itself pulls the stable tarball alias;
// only description changes need a PR, and dsh-plugin.org is review/auto-discovery.
if (!noNetwork) {
  console.log('');
  console.log('Marketplace follow-up');
  try {
    const prs = ghJson(['pr', 'list', '-R', 'awesome-dsh-plugin/awesome-dsh-plugin', '--author', owner, '--state', 'all', '--search', 'dsh-composer-beam', '--limit', '5', '--json', 'number,title,state,url,mergedAt,updatedAt']);
    const pr = prs.slice().sort((a, b) => new Date(b.updatedAt || b.mergedAt || 0) - new Date(a.updatedAt || a.mergedAt || 0))[0];
    if (pr) console.log('  awesome-dsh-plugin: PR #' + pr.number + ' ' + pr.state + (pr.mergedAt ? ' · ' + pr.url : ' · ' + pr.url));
    else console.log('  awesome-dsh-plugin: no PR found; listing: https://awesome-dsh-plugin.com/p/' + owner + '/' + repoName + '/');
    const page = await fetchText('https://awesome-dsh-plugin.com/p/' + owner + '/' + repoName + '/');
    console.log('  awesome-dsh-plugin page: HTTP ' + page.status + (page.text.includes(version) ? ' · shows ' + version : ' · version not visible'));
  } catch (e) { console.log('  awesome-dsh-plugin: check skipped (' + e.message.split('\n')[0] + ')'); }
  try {
    const issues = ghJson(['issue', 'list', '-R', 'dshplugin/dsh-plugin-hub', '--author', owner, '--state', 'all', '--search', 'dsh-composer-beam', '--limit', '5', '--json', 'number,title,state,url']);
    const issue = issues[0];
    if (issue) console.log('  dsh-plugin.org: issue #' + issue.number + ' ' + issue.state + ' · ' + issue.url);
    else console.log('  dsh-plugin.org: no submission issue found');
    const page = await fetchText('https://dsh-plugin.org/plugins/' + owner.toLowerCase() + '/' + repoName.toLowerCase());
    console.log('  dsh-plugin.org page: HTTP ' + page.status + (page.status === 200 ? ' · listed' : ' · not listed yet'));
  } catch (e) { console.log('  dsh-plugin.org: check skipped (' + e.message.split('\n')[0] + ')'); }
  console.log('');
  console.log('If listing copy changed, update data/plugins/' + owner + '__' + repoName + '.yml via PR.');
  console.log('dsh-plugin.org listing is review-driven; comment on its submission issue only when it is still open.');
}
console.log('');
console.log('See RELEASING.md for the full post-release checklist.');
