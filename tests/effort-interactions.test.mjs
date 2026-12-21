import { readFileSync } from 'node:fs';

// Behavior test for the real EffortPanel component with a small hook runtime.
// No browser/React dependency: effects are intentionally not executed because
// the hover and click paths under test are driven by render state and handlers.
const code = readFileSync(new URL('../client.js', import.meta.url), 'utf8');
let loaded = null;
globalThis.performance = { now: () => 0 };
globalThis.getComputedStyle = () => ({ borderTopLeftRadius: '28px' });
globalThis.ResizeObserver = class { observe() {} disconnect() {} };
globalThis.requestAnimationFrame = () => 1;
globalThis.cancelAnimationFrame = () => {};
globalThis.window = {
  __ModuleLoader__: { load(def) { loaded = def; } },
  matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
  setTimeout: () => 1,
  clearTimeout: () => {},
  addEventListener() {},
  removeEventListener() {},
};
const mkEl = () => ({ attrs: {}, style: { setProperty() {}, getPropertyValue() { return ''; } }, children: [], classList: { add() {}, remove() {} }, textContent: '', className: '', remove() {}, appendChild(c) { this.children.push(c); return c; }, setAttribute(k, v) { this.attrs[k] = v; }, getAttribute(k) { return this.attrs[k] ?? null; }, removeAttribute(k) { delete this.attrs[k]; }, querySelector() { return null; }, querySelectorAll() { return []; } });
globalThis.document = {
  head: { appendChild() {} },
  documentElement: { dataset: {}, style: { setProperty() {}, removeProperty() {} }, classList: { contains: () => false, add() {}, remove() {} }, hasAttribute() { return false; }, setAttribute() {}, removeAttribute() {} },
  createElement: () => mkEl(),
  querySelectorAll: () => [],
  addEventListener() {},
  removeEventListener() {},
  body: {},
};
let hooks = [];
let cursor = 0;
const React = {
  Fragment: 'fragment',
  createElement: (type, props, ...children) => ({ type, props, children }),
  useState(initial) {
    const i = cursor++;
    if (!(i in hooks)) hooks[i] = { value: typeof initial === 'function' ? initial() : initial };
    const set = (next) => { hooks[i].value = typeof next === 'function' ? next(hooks[i].value) : next; };
    return [hooks[i].value, set];
  },
  useRef(initial) {
    const i = cursor++;
    if (!(i in hooks)) hooks[i] = { current: initial };
    return hooks[i];
  },
  useEffect() { cursor += 1; },
  useLayoutEffect() { cursor += 1; },
};
new Function(code)();
const selectCalls = [];
const fakeForm = {
  getSnapshot: () => ({ status: 'ready', value: { idleColor: '#4176e6', busyColor: '#86bcff' }, base: {}, user: {}, revision: 1, writable: true }),
  subscribe: () => () => {}, set: () => { throw new Error('hover or selection must not write the form directly'); }, unset: () => Promise.resolve(true),
};
let activity = null;
const slots = {
  inject(key, fn) { return fn(); },
  register(opts, comp) { if (opts.name === 'conversation.input.activity') activity = { opts, comp }; return () => {}; },
};
const ctx = {
  effect(fn) { return fn(); },
  slots,
  inject(services, cb) {
    cb({
      effect(fn) { return fn(); }, slots,
      locale: { register() { return () => {}; }, bind() { return (key) => key; } },
      configForms: { get: () => fakeForm, whileServed(names, reg) { return reg(new Set(names)); } },
      inject(inner, callback) {
        const store = {
          getSnapshot() { return { current: { provider: 'deepseek-account', model: 'deepseek-v4.1-flash', reasoningEffort: 'high' }, groups: [{ id: 'deepseek-account', name: 'DeepSeek Account', models: [{ id: 'deepseek-v4.1-flash', name: 'DeepSeek-V4.1-Flash', reasoning: { defaultEffort: 'high', efforts: [{ id: 'low', name: 'Low' }, { id: 'high', name: 'High' }, { id: 'max', name: 'Max' }] } }] }], failures: [], status: 'ready', pending: null, routable: true, error: null }; },
          subscribe() { return () => {}; },
        };
        callback({
          effect(fn) { return fn(); }, slots,
          locale: { register() { return () => {}; }, bind() { return (key) => key; } },
          modelDirectories: { directoryFor() { return { store, select(selection) { selectCalls.push(selection); return Promise.resolve({ ok: true }); }, load() { return Promise.resolve(); } }; } },
          sessions: { subagentAddress() { return undefined; } },
        });
      },
    });
  },
};
const plugin = loaded.factory((name) => { if (name === 'react') return React; throw new Error('unexpected ' + name); });
plugin.apply(ctx);
if (!activity || activity.opts.name !== 'conversation.input.activity') throw new Error('effort panel activity slot missing');
const injected = activity.opts.inject('session-1');
if (!injected || injected.available !== true || !injected.directory) throw new Error('effort panel inject face invalid');
hooks = [];
const props = { t: (key) => key, ...injected, locked: false, onActiveChange: () => {}, useDocumentPortal: () => function Portal(p) { return p && p.children ? p.children : null; } };
function render() { cursor = 0; return activity.comp(props); }
const childNodes = (node) => { const out = []; const visit = (n) => { if (n === null || n === undefined || n === false) return; if (Array.isArray(n)) { for (const c of n) visit(c); return; } if (typeof n !== 'object') return; out.push(n); const ch = n.children ?? (n.props && n.props.children); if (Array.isArray(ch)) for (const c of ch) visit(c); else if (ch !== undefined) visit(ch); }; visit(node); return out; };
const hasClass = (n, name) => Boolean(n && n.props && typeof n.props.className === 'string' && n.props.className.split(/\s+/).includes(name));
const one = (root, name) => { const found = childNodes(root).filter(n => hasClass(n, name)); if (found.length !== 1) throw new Error('expected one .' + name + ', got ' + found.length); return found[0]; };
const textOf = (n) => {
  if (typeof n === 'string' || typeof n === 'number') return String(n);
  if (Array.isArray(n)) return n.map(textOf).join('');
  if (n && typeof n === 'object' && Array.isArray(n.children)) return n.children.map(textOf).join('');
  return '';
};
const triggerText = (root) => textOf(one(root, 'dsh-beam-effort-trigger-value'));
const triggerHue = (root) => one(root, 'dsh-beam-effort-trigger').props.style['--dsh-beam-effort-hue'];
let tree = render();
const closedTrigger = one(tree, 'dsh-beam-effort-trigger');
const initialText = triggerText(tree);
if (closedTrigger.props['aria-expanded'] !== 'false') throw new Error('trigger should start closed');
if (childNodes(tree).some(n => hasClass(n, 'dsh-beam-effort-panel'))) throw new Error('panel should not render while closed');
closedTrigger.props.onClick();
tree = render();
const triggerOpen = one(tree, 'dsh-beam-effort-trigger');
if (triggerOpen.props['aria-expanded'] !== 'true') throw new Error('trigger click did not open the panel');
const options = childNodes(tree).filter(n => hasClass(n, 'dsh-beam-effort-panel-level'));
if (options.length < 2) throw new Error('expected multiple effort levels, got ' + options.length);
const optionName = (o) => textOf(o);
const target = [...options].reverse().find(o => optionName(o) !== initialText);
if (!target) throw new Error('no non-current effort level to hover');
const targetName = optionName(target);
const initialHue = triggerHue(tree);
const initialAria = triggerOpen.props['aria-label'];
const initialTitle = triggerOpen.props.title;
if (one(tree, 'dsh-beam-effort-trigger-text').props['data-dsh-effort-text'] !== initialText) throw new Error('initial trigger data attribute mismatch');
if (selectCalls.length !== 0) throw new Error('opening the panel must not select anything');
// Hover a different level: only the panel preview may change.
target.props.onMouseEnter();
tree = render();
if (triggerText(tree) !== initialText) throw new Error('hover changed the toolbar trigger text');
if (one(tree, 'dsh-beam-effort-trigger').props['aria-label'] !== initialAria) throw new Error('hover changed the trigger aria-label');
if (one(tree, 'dsh-beam-effort-trigger').props.title !== initialTitle) throw new Error('hover changed the trigger title');
if (one(tree, 'dsh-beam-effort-trigger-text').props['data-dsh-effort-text'] !== initialText) throw new Error('hover changed the trigger data attribute');
if (triggerHue(tree) !== initialHue) throw new Error('hover changed the toolbar trigger hue');
if (textOf(one(tree, 'dsh-beam-effort-panel-value')) !== targetName) throw new Error('panel preview did not move to ' + targetName);
if (selectCalls.length !== 0) throw new Error('hover called select()');
// Leaving the labels resets the preview without touching the committed level.
const labels = childNodes(tree).find(n => n.props && n.props.onMouseLeave && childNodes(n).some(c => hasClass(c, 'dsh-beam-effort-panel-level')));
if (!labels || typeof labels.props.onMouseLeave !== 'function') throw new Error('effort labels mouse-leave handler missing');
labels.props.onMouseLeave();
tree = render();
if (textOf(one(tree, 'dsh-beam-effort-panel-value')) !== initialText) throw new Error('mouse leave did not restore the committed preview');
if (selectCalls.length !== 0) throw new Error('mouse leave called select()');
// Hover again, then click: the click is the first thing allowed to commit.
const targetAgain = childNodes(tree).find(n => hasClass(n, 'dsh-beam-effort-panel-level') && optionName(n) === targetName);
targetAgain.props.onMouseEnter();
tree = render();
const targetForClick = childNodes(tree).find(n => hasClass(n, 'dsh-beam-effort-panel-level') && optionName(n) === targetName);
targetForClick.props.onClick();
tree = render();
if (selectCalls.length !== 1) throw new Error('click should call select() exactly once, got ' + selectCalls.length);
if (selectCalls[0].reasoningEffort === undefined) throw new Error('select() missing reasoningEffort');
if (triggerText(tree) !== targetName) throw new Error('click did not update the toolbar trigger to ' + targetName + ', got ' + triggerText(tree));
if (triggerHue(tree) === initialHue) throw new Error('click did not move the committed trigger hue');
console.log('EFFORT_INTERACTIONS_OK', JSON.stringify({ initialText, hoverPreview: targetName, finalText: triggerText(tree), selectCalls: selectCalls.length }));
