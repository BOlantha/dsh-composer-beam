import { readFileSync } from 'node:fs';
import { createClientHost, installClientGlobals, loadClientModule } from './helpers/client-fixture.mjs';

const reducedMotion = process.argv.includes('--reduced-motion');
installClientGlobals({ reducedMotion });
const rootAttrs = new Map();
document.documentElement.hasAttribute = (key) => rootAttrs.has(key);
document.documentElement.setAttribute = (key, value) => { rootAttrs.set(key, String(value)); };
document.documentElement.removeAttribute = (key) => { rootAttrs.delete(key); };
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
if (!rootAttrs.has('data-dsh-beam-composer-off')) throw new Error('composer beam must default off');
if (!readFileSync(new URL('../index.js', import.meta.url), 'utf8').includes('composerBeam: z.boolean().default(false).volatile()')) throw new Error('host composerBeam default must be false');
if (section.opts.id !== 'dsh-composer-beam' || section.opts.order !== 80) throw new Error('bad section options');
const tree = section.comp({ t: (key) => key });
const flat = [];
const walk = (node) => { if (!node) return; if (typeof node === 'string') { flat.push(node); return; } flat.push(node.type, JSON.stringify(node.props || {})); for (const c of node.children || []) walk(c); };
walk(tree);
const text = flat.join(' ');
for (const needle of ['dsh-beam-settings', 'previewIdle', 'previewBusy', 'idleLabel', 'busyLabel', 'data-composer-card', 'dsh-beam-settings-message-marquee-switch', 'dsh-beam-settings-composer-beam-switch', 'dsh-beam-settings-theme-share', 'dsh-beam-settings-theme-import-toggle', 'dsh-beam-settings-feedback-success', 'dsh-beam-settings-feedback-error', 'dsh-beam-settings-motion-classic', 'dsh-beam-settings-motion-comet', 'dsh-beam-settings-motion-twin', 'dsh-beam-settings-motion-rainbow']) {
  if (!text.includes(needle)) throw new Error('missing UI piece: ' + needle);
}
if (text.includes('glowLabel')) throw new Error('glow controls must be hidden when composer beam is off');
if (!text.includes('\"id\":\"dsh-beam-settings-composer-beam-switch\"')) throw new Error('composer switch missing');
let composerSwitch = null;
(function findSwitch(node) {
  if (!node || typeof node === 'string') return;
  if (node.props && node.props.id === 'dsh-beam-settings-composer-beam-switch') composerSwitch = node;
  for (const child of node.children || []) findSwitch(child);
})(tree);
if (!composerSwitch) throw new Error('composer switch node missing');
if (composerSwitch.props['aria-checked'] !== 'false') throw new Error('composer beam switch must default off');
composerSwitch.props.onClick();
await Promise.resolve(); await Promise.resolve();
if (rootAttrs.has('data-dsh-beam-composer-off')) throw new Error('enabling composer beam must remove the root off switch');
const onFlat = [];
const walkOn = (node) => { if (!node) return; if (typeof node === 'string') { onFlat.push(node); return; } onFlat.push(node.type, JSON.stringify(node.props || {})); for (const c of node.children || []) walkOn(c); };
walkOn(section.comp({ t: (key) => key }));
if (!onFlat.join(' ').includes('glowLabel')) throw new Error('glow controls should show after enabling composer beam');
if (reducedMotion && !text.includes('motionNotice')) throw new Error('missing reduced-motion notice');
if (!reducedMotion && text.includes('motionNotice')) throw new Error('reduced-motion notice should be hidden when motion is allowed');
if (!activityHint || activityHint.opts.id !== 'dsh-composer-beam-activity-hint') throw new Error('session activity hint slot missing');
const hintTree = activityHint.comp({ sessionId: 'session-1', useDocumentPortal: () => function Portal(props) { return props && props.children ? props.children : null; } });
const hintFlat = [];
const walkHint = (node) => { if (!node) return; if (typeof node === 'string') { hintFlat.push(node); return; } if (typeof node === 'function') return; hintFlat.push(node.type, JSON.stringify(node.props || {})); for (const c of node.children || []) walkHint(c); };
walkHint(hintTree);
const hintText = hintFlat.join(' ');
for (const needle of ['dsh-beam-activity-hint', '自动电脑操作 1']) { if (!hintText.includes(needle)) throw new Error('missing activity hint piece: ' + needle); }
const clientSource = readFileSync(new URL('../client.js', import.meta.url), 'utf8');
const hintStart = clientSource.indexOf('function ActivityHint(props)');
const hintBlock = clientSource.slice(hintStart, hintStart + 12000);
if (hintStart < 0 || !hintBlock.includes("document.querySelectorAll('[data-composer-card]:not(.dsh-beam-settings-preview-card)')")) throw new Error('activity hint must ignore the settings preview composer');
if (hintBlock.includes('requestAnimationFrame(tick)')) throw new Error('activity hint must not poll every animation frame');
if (!hintBlock.includes("window.addEventListener('resize', scheduledUpdate)")) throw new Error('activity hint must reschedule on layout events');
if (!hintBlock.includes('new ResizeObserver(scheduledUpdate)')) throw new Error('activity hint must track composer resizes');
if (!hintBlock.includes('}, 250);')) throw new Error('activity hint fallback heartbeat missing');
if (!hintBlock.includes('[active, hintText, sessionId]')) throw new Error('activity hint must re-bind when the session changes');
// Regression: a failed color-mode save must roll back its optimistic value
// cleanly; the pending-helper refactor once left a stale variable here.
const colorTree = section.comp({ t: (key) => key });
let colorCustom = null;
(function findColorMode(node) {
  if (!node || typeof node === 'string') return;
  if (node.props && node.props.onClick && (node.children || []).includes('colorModeCustom')) colorCustom = node;
  for (const child of node.children || []) findColorMode(child);
})(colorTree);
if (!colorCustom) throw new Error('colorModeCustom button missing');
fakeForm.set = () => Promise.resolve(false);
colorCustom.props.onClick();
await Promise.resolve(); await Promise.resolve(); await Promise.resolve();
// Regression: the master switch off rule must live outside the
// prefers-reduced-motion media block; nested inside it, turning composerBeam
// off only hid the live beam when the OS already requested reduced motion.
// It also must stay prewarmed (opacity 0.002 + paused animations) instead of
// display:none, otherwise the first enable cold-rasterises the glow/beam on
// the click frame and feels like a delayed click (~150ms measured in Edge).
const masterOffRule = ':root[data-dsh-beam-composer-off] [data-composer-card]:not(.dsh-beam-settings-preview-card) > [data-dsh-composer-beam] { opacity: 0.002 !important; pointer-events: none !important; }';
const masterOffIndex = clientSource.indexOf(masterOffRule);
if (masterOffIndex < 0) throw new Error('composer master switch prewarm hide rule missing');
const masterOffPauseRule = ':root[data-dsh-beam-composer-off] [data-composer-card]:not(.dsh-beam-settings-preview-card) > [data-dsh-composer-beam] > span::before,';
if (!clientSource.includes(masterOffPauseRule)) throw new Error('composer master switch pause rule missing');
if (clientSource.includes(':root[data-dsh-beam-composer-off] [data-composer-card]:not(.dsh-beam-settings-preview-card) > [data-dsh-composer-beam] { display: none !important; }')) throw new Error('composer master switch must not cold-hide the beam with display:none');
const reducedMediaStart = clientSource.lastIndexOf('"@media (prefers-reduced-motion: reduce) {",', masterOffIndex);
if (reducedMediaStart < 0) throw new Error('reduced-motion media block missing');
const reducedMediaEnd = clientSource.indexOf('"}",', reducedMediaStart);
if (reducedMediaEnd < 0) throw new Error('reduced-motion media block end missing');
if (masterOffIndex < reducedMediaEnd) throw new Error('composer master switch hide rule must be outside the reduced-motion media block');
// DSH 0.3.0-rc.5 turns the model menu into a two-level navigator: its root
// 模型 / 推理等级 rows are role="menuitem" cells with a chevron. The legacy
// decorator must leave those navigation cells clickable while still disabling
// the old inline native effort row.
if (!clientSource.includes("const isNavigationCell = cell.getAttribute('role') === 'menuitem'")) throw new Error('DSH rc.5 effort navigation-cell detection missing');
if (!clientSource.includes('if (isEffort && !isNavigationCell) {')) throw new Error('effort navigation cell must not be disabled');
// DSH rc.5 keeps VoiceInput in the single conversation.input.activity slot, so
// the effort trigger must use the right list slot and be ordered after the
// model selector with a compact footprint that keeps the footer on one row.
if (clientSource.includes("slots.inject('conversation.input.activity'")) throw new Error('effort trigger must not compete with VoiceInput in the single activity slot');
if (!clientSource.includes("id: 'dsh-composer-beam-effort'")) throw new Error('effort trigger right-slot registration missing');
if (!clientSource.includes('order: 50; height: 24px; padding: 0 5px; gap: 4px;')) throw new Error('compact effort trigger layout after the model selector missing');
// Forcing model text visible overrides DSH's row-demand observer: the host sets
// [data-model-compact] because the expanded row would wrap, but the override
// keeps the full label and breaks its collapse, pushing the left tools row up.
if (clientSource.includes('--dsh-composer-model-text-display: block !important')) throw new Error('plugin must not override DSH data-model-compact text/icon variables');
if (!clientSource.includes("id: 'rainbow', labelKey: 'presetRainbow'")) throw new Error('rainbow seven-colour appearance preset missing');
// DSH 0.4.0 reads engines.dsh before loading a plugin; stale metadata makes the
// whole client module get skipped even when its triggerCaption code is adapted.
const packageJson = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const engineRanges = String(packageJson.engines && packageJson.engines.dsh || '').split('||').map(part => part.trim());
if (!engineRanges.includes('^0.4.0-rc.1')) throw new Error('package.json engines.dsh must include ^0.4.0-rc.1 for DSH 0.4.0-rc.1');
console.log('SETTINGS_RENDER_OK', { title: section.opts.label(), hasSection: true, hasActivityHint: true, reducedMotion });
