import { readFileSync } from 'node:fs';

// Shared minimal browser/module stubs for the client-unit tests. These tests
// do not run effects or paint; they exercise the real module code and handlers.
export function installClientGlobals({ reducedMotion = false } = {}) {
  globalThis.performance = { now: () => 0 };
  globalThis.getComputedStyle = () => ({ borderTopLeftRadius: '28px' });
  globalThis.ResizeObserver = class { observe() {} disconnect() {} };
  globalThis.requestAnimationFrame = () => 1;
  globalThis.cancelAnimationFrame = () => {};
  const mkEl = () => ({
    attrs: {},
    style: { setProperty() {}, getPropertyValue() { return ''; } },
    children: [],
    classList: { add() {}, remove() {}, contains: () => false },
    textContent: '', className: '',
    remove() {},
    appendChild(child) { this.children.push(child); return child; },
    setAttribute(key, value) { this.attrs[key] = value; },
    getAttribute(key) { return this.attrs[key] ?? null; },
    removeAttribute(key) { delete this.attrs[key]; },
    querySelector() { return null; },
    querySelectorAll() { return []; },
  });
  globalThis.window = {
    __ModuleLoader__: { load() {} },
    matchMedia: () => ({ matches: reducedMotion, addEventListener() {}, removeEventListener() {} }),
    setTimeout: () => 1,
    clearTimeout() {},
    addEventListener() {},
    removeEventListener() {},
  };
  globalThis.document = {
    head: { appendChild() {} },
    documentElement: {
      dataset: {},
      style: { setProperty() {}, removeProperty() {} },
      classList: { contains: () => false, add() {}, remove() {} },
      hasAttribute() { return false; },
      setAttribute() {},
      removeAttribute() {},
    },
    createElement: () => mkEl(),
    querySelectorAll: () => [],
    addEventListener() {},
    removeEventListener() {},
    body: {},
  };
}

export function loadClientModule() {
  let loaded = null;
  globalThis.window.__ModuleLoader__ = { load(def) { loaded = def; } };
  const code = readFileSync(new URL('../../client.js', import.meta.url), 'utf8');
  new Function(code)();
  if (!loaded || loaded.id !== 'dsh-composer-beam') throw new Error('client module not loaded');
  return loaded;
}

export function modelStoreSnapshot() {
  return { current: { provider: 'deepseek-account', model: 'deepseek-v4.1-flash', reasoningEffort: 'high' }, groups: [{ id: 'deepseek-account', name: 'DeepSeek Account', models: [{ id: 'deepseek-v4.1-flash', name: 'DeepSeek-V4.1-Flash', reasoning: { defaultEffort: 'high', efforts: [{ id: 'low', name: 'Low' }, { id: 'high', name: 'High' }, { id: 'max', name: 'Max' }] } }] }], failures: [], status: 'ready', pending: null, routable: true, error: null };
}

export function makeLocaleStub() {
  return { register() { return () => {}; }, bind() { return (key) => key; } };
}

// Register a real client plugin against a minimal DSH host context. Slots stay
// controlled by each test so it can pick only the slots that test drives.
export function createClientHost({ slots, form, onSelect = () => Promise.resolve({ ok: true }), sessionActivities = null }) {
  const effect = (fn) => fn();
  const directory = {
    store: { getSnapshot: modelStoreSnapshot, subscribe() { return () => {}; } },
    select(selection) { return onSelect(selection); },
    load() { return Promise.resolve(); },
  };
  return {
    effect,
    slots,
    inject(services, cb) {
      cb({
        effect,
        slots,
        locale: makeLocaleStub(),
        configForms: {
          get(id) { if (id !== 'dsh-composer-beam') throw new Error('unexpected form id ' + id); return form; },
          whileServed(names, register) { return register(new Set(names)); },
        },
        inject(services, callback) {
          if (services.includes('modelDirectories') || services.includes('sessions')) {
            callback({
              effect,
              slots,
              locale: makeLocaleStub(),
              modelDirectories: { directoryFor() { return directory; } },
              sessions: { subagentAddress() { return undefined; } },
            });
          }
          if (sessionActivities && services.includes('sessionPanelActivities')) {
            callback({ effect, slots, sessionPanelActivities: sessionActivities });
          }
        },
      });
    },
  };
}
