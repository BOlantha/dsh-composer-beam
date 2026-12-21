import { createClientHost, installClientGlobals, loadClientModule } from './helpers/client-fixture.mjs';

const reducedMotion = process.argv.includes('--reduced-motion');
installClientGlobals({ reducedMotion });
const loaded = loadClientModule();
function useState(initial) { return [typeof initial === 'function' ? initial() : initial, () => {}]; }
const React = {
  Fragment: 'fragment',
  createElement: (type, props, ...children) => ({ type, props, children }),
  useState, useRef: (v) => ({ current: v }), useEffect: () => {}, useLayoutEffect: () => {},
};
const fakeForm = {
  getSnapshot: () => ({ status: 'ready', value: { idleColor: '#ff3366', busyColor: '#33cc88' }, base: {}, user: {}, writable: true, revision: 1 }),
  subscribe: () => () => {}, set: () => Promise.resolve(true), unset: () => Promise.resolve(true),
};
let section = null, activityHint = null;
const slots = {
  inject(key, fn) { return fn(); },
  register(opts, comp) { if (opts.name === 'settings.section') section = { opts, comp }; else if (opts.name === 'conversation.input.right') activityHint = { opts, comp }; return () => {}; },
};
const sessionActivities = {
  items: { getSnapshot() { return new Map([['session-1', new Map([['cua-activity', [{ id: '1', status: 'running', text: 'test' }]]])]]); }, subscribe() { return () => {}; } },
  registeredActivities: { getSnapshot() { return [{ id: 'cua-activity', title() { return '自动电脑操作'; }, observe() { return { getSnapshot() { return []; }, subscribe() { return () => {}; } }; } }]; }, subscribe() { return () => {}; } },
  hold() { return () => {}; },
};
const ctx = createClientHost({ slots, form: fakeForm, sessionActivities });
const plugin = loaded.factory((name) => { if (name === 'react') return React; throw new Error('unexpected ' + name); });
plugin.apply(ctx);
if (!section) throw new Error('settings section missing');
if (section.opts.id !== 'dsh-composer-beam' || section.opts.order !== 80) throw new Error('bad section options');
const tree = section.comp({ t: (key) => key });
const flat = [];
const walk = (node) => { if (!node) return; if (typeof node === 'string') { flat.push(node); return; } flat.push(node.type, JSON.stringify(node.props || {})); for (const c of node.children || []) walk(c); };
walk(tree);
const text = flat.join(' ');
for (const needle of ['dsh-beam-settings', 'previewIdle', 'previewBusy', 'idleLabel', 'busyLabel', 'data-composer-card', 'dsh-beam-settings-message-marquee-switch']) {
  if (!text.includes(needle)) throw new Error('missing UI piece: ' + needle);
}
if (reducedMotion && !text.includes('motionNotice')) throw new Error('missing reduced-motion notice');
if (!reducedMotion && text.includes('motionNotice')) throw new Error('reduced-motion notice should be hidden when motion is allowed');
if (!activityHint || activityHint.opts.id !== 'dsh-composer-beam-activity-hint') throw new Error('session activity hint slot missing');
const hintTree = activityHint.comp({ sessionId: 'session-1', useDocumentPortal: () => function Portal(props) { return props && props.children ? props.children : null; } });
const hintFlat = [];
const walkHint = (node) => { if (!node) return; if (typeof node === 'string') { hintFlat.push(node); return; } if (typeof node === 'function') return; hintFlat.push(node.type, JSON.stringify(node.props || {})); for (const c of node.children || []) walkHint(c); };
walkHint(hintTree);
const hintText = hintFlat.join(' ');
for (const needle of ['dsh-beam-activity-hint', '自动电脑操作 1']) { if (!hintText.includes(needle)) throw new Error('missing activity hint piece: ' + needle); }
console.log('SETTINGS_RENDER_OK', { title: section.opts.label(), hasSection: true, hasActivityHint: true, reducedMotion });
