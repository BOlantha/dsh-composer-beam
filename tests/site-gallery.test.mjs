import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const html = readFileSync(new URL('../site/index.html', import.meta.url), 'utf8');
const app = readFileSync(new URL('../site/app.js', import.meta.url), 'utf8');
assert.ok(html.indexOf('<section class="gallery"') < html.indexOf('<section class="studio"'), 'curated gallery should precede the studio');

class Style {
  constructor() { this.props = {}; }
  setProperty(key, value) { this.props[key] = String(value); }
  removeProperty(key) { delete this.props[key]; }
  getPropertyValue(key) { return this.props[key] || ''; }
}
class ClassList {
  constructor(initial) { this.values = new Set((initial || '').split(/\s+/).filter(Boolean)); }
  add(name) { this.values.add(name); }
  remove(name) { this.values.delete(name); }
  contains(name) { return this.values.has(name); }
  toggle(name, force) {
    if (force === undefined) { if (this.values.has(name)) { this.values.delete(name); return false; } this.values.add(name); return true; }
    if (force) this.values.add(name); else this.values.delete(name);
    return !!force;
  }
}
class El {
  constructor(tag, id, attrs = {}) {
    this.tagName = tag.toUpperCase(); this.id = id || ''; this.attributes = new Map(Object.entries(attrs));
    this.className = attrs.class || ''; this.classList = new ClassList(this.className); this.style = new Style();
    this.children = []; this.listeners = {}; this.textContent = ''; this.value = attrs.value || ''; this.type = '';
  }
  setAttribute(key, value) { this.attributes.set(key, String(value)); if (key === 'class') this.className = String(value); }
  getAttribute(key) { return this.attributes.has(key) ? this.attributes.get(key) : null; }
  addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); }
  dispatch(type) { for (const fn of this.listeners[type] || []) fn({ target: this, currentTarget: this, preventDefault() {} }); }
  appendChild(child) { this.children.push(child); child.parentElement = this; return child; }
  replaceChildren() { this.children.length = 0; }
  querySelectorAll(selector) {
    const found = [];
    const walk = (node) => { for (const child of node.children) { if (selector === 'button' && child.tagName === 'BUTTON') found.push(child); walk(child); } };
    walk(this);
    return found;
  }
  remove() {}
}

function readAttrs(tag) {
  const attrs = {};
  for (const match of tag.matchAll(/([\w-]+)="([^"]*)"/g)) attrs[match[1]] = match[2];
  return attrs;
}
function createEnv(initialHash) {
  const byId = new Map();
  for (const match of html.matchAll(/<([a-z][\w-]*)\b[^>]*\bid="([^"]+)"[^>]*>/gi)) {
    const attrs = readAttrs(match[0]);
    byId.set(match[2], new El(match[1], match[2], attrs));
  }
  const composer = new El('div');
  const beam = new El('span');
  let clipboard = '';
  const location = {
    base: 'https://example.test/composer/', hash: initialHash || '',
    get href() { return this.base + this.hash; },
  };
  const history = {
    replaceState(_state, _title, url) {
      if (typeof url !== 'string') return;
      if (url.startsWith('#')) { location.hash = url; return; }
      const at = url.indexOf('#');
      if (at < 0) { location.base = url; location.hash = ''; }
      else { location.base = url.slice(0, at); location.hash = url.slice(at); }
    },
  };
  const window = { history, location, addEventListener() {} };
  const document = {
    body: new El('body'),
    getElementById(id) { return byId.get(id) || null; },
    createElement(tag) { return new El(tag); },
    querySelector(selector) { return selector === '.composer' ? composer : selector === '[data-dsh-composer-beam]' ? beam : null; },
    querySelectorAll() { return []; },
  };
  const context = {
    document, window, location, history,
    navigator: { clipboard: { writeText(text) { clipboard = text; return Promise.resolve(); } } },
    TextEncoder, TextDecoder, btoa, atob, setTimeout, clearTimeout, console,
  };
  vm.createContext(context);
  vm.runInContext(app, context, { filename: 'site/app.js' });
  return { byId, beam, location, clipboard: () => clipboard };
}
function buttons(node) {
  const found = [];
  const walk = (item) => { for (const child of item.children) { if (child.tagName === 'BUTTON') found.push(child); walk(child); } };
  walk(node);
  return found;
}
async function tick() { await Promise.resolve(); await Promise.resolve(); await new Promise(resolve => setTimeout(resolve, 0)); }

const env = createEnv('');
await tick();
assert.equal(env.byId.get('themeGallery').children.length, 8, 'curated gallery should render eight themes');
assert.equal(env.byId.get('themeGallery').children.every(card => buttons(card).some(button => button.textContent === '用这套')), true);
assert.equal(env.byId.get('themeCode').value.startsWith('dsh-beam:v1:'), true);
assert.match(env.location.hash, /^#theme=/);
assert.equal(env.byId.get('effortChoices').children.length, 5, 'five effort hue choices should render');
assert.equal(env.byId.get('effortRow').style.display, 'none', 'effort hue chooser should be hidden in custom mode');
env.byId.get('motionComet').dispatch('click');
await tick();
assert.equal(env.byId.get('motionComet').classList.contains('is-active'), true);
assert.match(env.beam.style.getPropertyValue('--dsh-beam-cool-stops'), /transparent 238deg/);
assert.match(env.beam.style.getPropertyValue('--dsh-beam-busy-stops'), /color-mix/);
env.byId.get('motionTwin').dispatch('click');
await tick();
assert.equal(env.byId.get('motionTwin').classList.contains('is-active'), true);
assert.equal(env.byId.get('motionComet').classList.contains('is-active'), false);
assert.match(env.beam.style.getPropertyValue('--dsh-beam-cool-stops'), /transparent 180\.01deg/);
assert.match(env.beam.style.getPropertyValue('--dsh-beam-busy-stops'), /transparent 180\.01deg/);
env.byId.get('motionRainbow').dispatch('click');
await tick();
assert.equal(env.byId.get('motionRainbow').classList.contains('is-active'), true);
assert.equal(env.byId.get('motionTwin').classList.contains('is-active'), false);
assert.equal(env.beam.getAttribute('data-dsh-motion-style'), 'rainbow');
assert.match(env.beam.style.getPropertyValue('--dsh-beam-rainbow-cool'), /^linear-gradient\(90deg,/);
assert.match(env.beam.style.getPropertyValue('--dsh-beam-rainbow-busy'), /^linear-gradient\(90deg,/);
assert.match(env.byId.get('toast').textContent, /忙碌/, 'rainbow motion should hint the busy preview');
const decodePayload = (code) => JSON.parse(Buffer.from(code.slice('dsh-beam:v1:'.length), 'base64url').toString('utf8'));
const rainbowCode = env.byId.get('themeCode').value;
const rainbowPayload = decodePayload(rainbowCode);
assert.equal(rainbowPayload.s, 'classic', 'legacy s fallback for rainbow motion');
assert.equal(rainbowPayload.x, 'rainbow', 'rainbow motion extension missing');
const rainbowReopened = createEnv('#theme=' + encodeURIComponent(rainbowCode));
await tick();
assert.equal(rainbowReopened.byId.get('motionRainbow').classList.contains('is-active'), true);
assert.equal(rainbowReopened.beam.getAttribute('data-dsh-motion-style'), 'rainbow');
assert.match(rainbowReopened.beam.style.getPropertyValue('--dsh-beam-rainbow-cool'), /^linear-gradient\(90deg,/);
const use = buttons(env.byId.get('themeGallery').children[0]).find(button => button.textContent === '用这套');
use.dispatch('click');
await tick();
assert.equal(env.byId.get('themeName').value, '极光 · 彗星');
assert.equal(env.byId.get('motionComet').classList.contains('is-active'), true);
env.byId.get('copyThemeLink').dispatch('click');
await tick();
assert.match(env.clipboard(), /#theme=dsh-beam/);
const reopened = createEnv(new URL(env.clipboard()).hash);
await tick();
assert.equal(reopened.byId.get('themeName').value, '极光 · 彗星');
assert.equal(reopened.byId.get('motionComet').classList.contains('is-active'), true);
assert.match(reopened.beam.style.getPropertyValue('--dsh-beam-cool-stops'), /transparent 238deg/);
const rainbowPresetEnv = createEnv('');
await tick();
const rainbowPreset = buttons(rainbowPresetEnv.byId.get('presetButtons')).find(button => button.getAttribute('data-preset') === 'rainbow');
assert.ok(rainbowPreset, 'rainbow preset button missing');
rainbowPreset.dispatch('click');
await tick();
assert.equal(rainbowPresetEnv.byId.get('idleColorRow').style.display, 'none', 'rainbow preset should hide the idle color row');
assert.match(rainbowPresetEnv.byId.get('toast').textContent, /忙碌/, 'rainbow preset should hint the busy preview');
assert.equal(rainbowPresetEnv.byId.get('effortRow').style.display, '', 'effort hue chooser should show in thinking mode');
assert.equal(rainbowPresetEnv.byId.get('effortLabel').textContent, 'High');
assert.equal(rainbowPresetEnv.byId.get('effortSwitch').style.getPropertyValue('--effort-preview-hue'), '#a78bfa');
assert.match(rainbowPresetEnv.beam.style.getPropertyValue('--dsh-beam-cool-stops'), /#a78bfa/, 'thinking idle ring should use the effort hue');
const lowEffort = buttons(rainbowPresetEnv.byId.get('effortChoices')).find(button => button.getAttribute('data-effort') === 'low');
assert.ok(lowEffort, 'low effort choice missing');
lowEffort.dispatch('click');
await tick();
assert.equal(rainbowPresetEnv.byId.get('effortLabel').textContent, 'Low');
assert.equal(rainbowPresetEnv.byId.get('effortSwitch').style.getPropertyValue('--effort-preview-hue'), '#34d399');
assert.match(rainbowPresetEnv.beam.style.getPropertyValue('--dsh-beam-cool-stops'), /#34d399/, 'idle ring should update to the selected effort hue');
const rainbowPresetPayload = decodePayload(rainbowPresetEnv.byId.get('themeCode').value);
assert.equal(rainbowPresetPayload.m, 'thinking', 'rainbow preset must carry colorMode=thinking');
assert.equal(rainbowPresetPayload.s, 'classic', 'rainbow preset must use legacy-readable s');
const linkedRainbowPreset = createEnv('#theme=' + encodeURIComponent(rainbowPresetEnv.byId.get('themeCode').value));
await tick();
assert.equal(linkedRainbowPreset.byId.get('idleColorRow').style.display, 'none', 'shared thinking theme must restore its color mode');

// Light / dark stage theme toggle
assert.equal(linkedRainbowPreset.byId.get('stage').getAttribute('data-theme'), 'dark');
assert.equal(linkedRainbowPreset.byId.get('stage').classList.contains('theme-light'), false);
linkedRainbowPreset.byId.get('themeLight').dispatch('click');
await tick();
assert.equal(linkedRainbowPreset.byId.get('stage').getAttribute('data-theme'), 'light');
assert.equal(linkedRainbowPreset.byId.get('stage').classList.contains('theme-light'), true);
assert.equal(linkedRainbowPreset.byId.get('themeLight').getAttribute('aria-pressed'), 'true');
assert.equal(linkedRainbowPreset.byId.get('themeDark').getAttribute('aria-pressed'), 'false');
linkedRainbowPreset.byId.get('themeDark').dispatch('click');
await tick();
assert.equal(linkedRainbowPreset.byId.get('stage').getAttribute('data-theme'), 'dark');
assert.equal(linkedRainbowPreset.byId.get('stage').classList.contains('theme-light'), false);

// Import box accepts full #theme= share links (including surrounding text)
const importEnv = createEnv('');
await tick();
const shareLinkText = '看看这套：https://bolantha.github.io/dsh-composer-beam/#theme=' + encodeURIComponent(rainbowPresetEnv.byId.get('themeCode').value) + ' 很好看';
importEnv.byId.get('importCode').value = shareLinkText;
importEnv.byId.get('applyImport').dispatch('click');
await tick();
assert.equal(importEnv.byId.get('idleColorRow').style.display, 'none', 'importing full share link must restore thinking color mode');
assert.equal(importEnv.byId.get('importCode').value, '', 'import box should clear after successful share link import');

console.log('SITE_GALLERY_OK', { cards: 8, shareLink: true, comet: true, motionExtensions: true, thinkingMode: true, busyHints: true, effortPreview: true, stageTheme: true, importShareLink: true });
process.exit(0);
