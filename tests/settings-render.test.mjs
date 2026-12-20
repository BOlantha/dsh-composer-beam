import { readFileSync } from 'node:fs';
const code = readFileSync(new URL('../client.js', import.meta.url), 'utf8');
const reducedMotion = process.argv.includes('--reduced-motion');
let loaded = null;
globalThis.performance = { now: () => 0 };
globalThis.getComputedStyle = () => ({ borderTopLeftRadius: '28px' });
globalThis.ResizeObserver = class { observe() {} disconnect() {} };
globalThis.requestAnimationFrame = () => 1;
globalThis.cancelAnimationFrame = () => {};
globalThis.window = {
  __ModuleLoader__: { load(def) { loaded = def; } },
  matchMedia: () => ({ matches: reducedMotion, addEventListener() {}, removeEventListener() {} }),
  setTimeout: () => 1, clearTimeout: () => {},
};
const mkEl = () => ({ attrs: {}, style: { setProperty() {}, getPropertyValue() { return ''; } }, children: [], classList: { add() {}, remove() {} }, textContent: '', className: '', remove() {}, appendChild(c) { this.children.push(c); return c; }, setAttribute(k, v) { this.attrs[k] = v; }, getAttribute(k) { return this.attrs[k] ?? null; }, removeAttribute(k) { delete this.attrs[k]; }, querySelector() { return null; }, querySelectorAll() { return []; } });
globalThis.document = {
  head: { appendChild() {} },
  createElement: () => mkEl(),
  querySelectorAll: () => [],
  body: {},
};
function useState(initial) { return [typeof initial === 'function' ? initial() : initial, () => {}]; }
const React = {
  Fragment: 'fragment',
  createElement: (type, props, ...children) => ({ type, props, children }),
  useState, useRef: (v) => ({ current: v }), useEffect: () => {}, useLayoutEffect: () => {},
};
new Function(code)();
const fakeForm = {
  getSnapshot: () => ({ status: 'ready', value: { idleColor: '#ff3366', busyColor: '#33cc88' }, base: {}, user: {}, writable: true, revision: 1 }),
  subscribe: () => () => {}, set: () => Promise.resolve(true), unset: () => Promise.resolve(true),
};
let overlay = null, section = null, activity = null, activityHint = null;
const slots = {
  inject(key, fn) { return fn(); },
  register(opts, comp) { if (opts.name === 'settings.section') section = { opts, comp }; else if (opts.name === 'conversation.input.activity') activity = { opts, comp }; else if (opts.name === 'conversation.input.right') activityHint = { opts, comp }; else overlay = { opts, comp }; return () => {}; },
};
const ctx = {
  effect(fn) { return fn(); },
  slots,
  inject(services, cb) { cb({ effect(fn) { return fn(); }, slots,
    locale: { register() { return () => {}; }, bind() { return (key) => key; } },
    configForms: { get: () => fakeForm, whileServed(names, reg) { return reg(new Set(names)); } },
    inject(services, callback) {
      if (services.includes('modelDirectories') || services.includes('sessions')) {
        const store = {
          getSnapshot() { return { current: { provider: 'deepseek-account', model: 'deepseek-v4.1-flash', reasoningEffort: 'high' }, groups: [{ id: 'deepseek-account', name: 'DeepSeek Account', models: [{ id: 'deepseek-v4.1-flash', name: 'DeepSeek-V4.1-Flash', reasoning: { defaultEffort: 'high', efforts: [{ id: 'low', name: 'Low' }, { id: 'high', name: 'High' }, { id: 'max', name: 'Max' }] } }] }], failures: [], status: 'ready', pending: null, routable: true, error: null }; },
          subscribe() { return () => {}; },
        };
        callback({
          effect(fn) { return fn(); },
          slots,
          locale: { register() { return () => {}; }, bind() { return (key) => key; } },
          modelDirectories: { directoryFor() { return { store, select() { return Promise.resolve({ ok: true }); }, load() { return Promise.resolve(); } }; } },
          sessions: { subagentAddress() { return undefined; } },
        });
      }
      if (services.includes('sessionPanelActivities')) {
        callback({
          effect(fn) { return fn(); },
          slots,
          sessionPanelActivities: {
            items: { getSnapshot() { return new Map([['session-1', new Map([['cua-activity', [{ id: '1', status: 'running', text: 'test' }]]])]]); }, subscribe() { return () => {}; } },
            registeredActivities: { getSnapshot() { return [{ id: 'cua-activity', title() { return '自动电脑操作'; }, observe() { return { getSnapshot() { return []; }, subscribe() { return () => {}; } }; } }]; }, subscribe() { return () => {}; } },
            hold() { return () => {}; },
          },
        });
      }
    },
  }); },
};
const plugin = loaded.factory((name) => { if (name === 'react') return React; throw new Error('unexpected ' + name); });
plugin.apply(ctx);
if (!section) throw new Error('settings section missing');
if (section.opts.id !== 'dsh-composer-beam' || section.opts.order !== 80) throw new Error('bad section options');
const tree = section.comp({ t: (key) => key });
const flat = [];
const walk = (node) => { if (!node) return; if (typeof node === 'string') { flat.push(node); return; } flat.push(node.type, JSON.stringify(node.props || {})); for (const c of node.children || []) walk(c); };
walk(tree);
const text = flat.join(' ');
for (const needle of ['dsh-beam-settings', 'previewIdle', 'previewBusy', 'idleLabel', 'busyLabel', 'data-composer-card']) {
  if (!text.includes(needle)) throw new Error('missing UI piece: ' + needle);
}
if (reducedMotion && !text.includes('motionNotice')) throw new Error('missing reduced-motion notice');
if (!reducedMotion && text.includes('motionNotice')) throw new Error('reduced-motion notice should be hidden when motion is allowed');
if (!activity || activity.opts.name !== 'conversation.input.activity') throw new Error('effort panel activity slot missing');
const injected = activity.opts.inject('session-1');
if (!injected || injected.available !== true || !injected.directory) throw new Error('effort panel inject face invalid');
const panelTree = activity.comp({ t: (key) => key, ...injected, locked: false, onActiveChange: () => {}, useDocumentPortal: () => function Portal(props) { return props && props.children ? props.children : null; } });
const panelFlat = [];
const walkPanel = (node) => { if (!node) return; if (typeof node === 'string') { panelFlat.push(node); return; } if (typeof node === 'function') return; panelFlat.push(node.type, JSON.stringify(node.props || {})); for (const c of node.children || []) walkPanel(c); };
walkPanel(panelTree);
const panelText = panelFlat.join(' ');
for (const needle of ['dsh-beam-effort-trigger', 'dsh-beam-effort-trigger-text', 'dsh-beam-effort-trigger-value', 'aria-haspopup']) {
  if (!panelText.includes(needle)) throw new Error('missing effort trigger piece: ' + needle);
}
const originalUseState = React.useState;
let hookIndex = 0;
React.useState = (initial) => {
  hookIndex += 1;
  if (hookIndex === 2) return [true, () => {}];
  return originalUseState(initial);
};
const openPanelTree = activity.comp({ t: (key) => key, ...injected, locked: false, onActiveChange: () => {}, useDocumentPortal: () => function Portal(props) { return props && props.children ? props.children : null; } });
React.useState = originalUseState;
const openPanelFlat = [];
const walkOpenPanel = (node) => { if (!node) return; if (typeof node === 'string') { openPanelFlat.push(node); return; } if (typeof node === 'function') return; openPanelFlat.push(node.type, JSON.stringify(node.props || {})); for (const c of node.children || []) walkOpenPanel(c); };
walkOpenPanel(openPanelTree);
const openPanelText = openPanelFlat.join(' ');
for (const needle of ['dsh-beam-effort-panel-inner', 'dsh-beam-effort-telemetry', 'dsh-beam-effort-panel-canvas', 'dsh-beam-effort-panel-thumb', 'role":"slider', 'aria-valuetext', 'effortBudgetHigh']) {
  if (!openPanelText.includes(needle)) throw new Error('missing open effort panel piece: ' + needle);
}
if (!activityHint || activityHint.opts.id !== 'dsh-composer-beam-activity-hint') throw new Error('session activity hint slot missing');
const hintTree = activityHint.comp({ sessionId: 'session-1', useDocumentPortal: () => function Portal(props) { return props && props.children ? props.children : null; } });
const hintFlat = [];
const walkHint = (node) => { if (!node) return; if (typeof node === 'string') { hintFlat.push(node); return; } if (typeof node === 'function') return; hintFlat.push(node.type, JSON.stringify(node.props || {})); for (const c of node.children || []) walkHint(c); };
walkHint(hintTree);
const hintText = hintFlat.join(' ');
for (const needle of ['dsh-beam-activity-hint', '自动电脑操作 1']) { if (!hintText.includes(needle)) throw new Error('missing activity hint piece: ' + needle); }
console.log('SETTINGS_RENDER_OK', { title: section.opts.label(), hasSection: true, hasEffortPanel: true, reducedMotion });