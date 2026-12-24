import { readFileSync } from 'node:fs';
import { makeLocaleStub, modelStoreSnapshot } from './helpers/client-fixture.mjs';
const reducedMotion = process.argv.includes('--reduced-motion');
const cometStyle = process.argv.includes('--comet');
const code = readFileSync(new URL('../client.js', import.meta.url), 'utf8');
let loaded = null;
let fakeNow = 0;
const timers = new Map(); let timerSeq = 0;
globalThis.performance = { now: () => fakeNow };
globalThis.getComputedStyle = () => ({ borderTopLeftRadius: '28px' });
globalThis.ResizeObserver = class { constructor(cb) { this.cb = cb; } observe() {} disconnect() {} };
const rafQueue = new Map(); let rafSeq = 0;
globalThis.requestAnimationFrame = (fn) => { const id = ++rafSeq; rafQueue.set(id, fn); return id; };
globalThis.cancelAnimationFrame = (id) => { rafQueue.delete(id); };
function stepRaf(ts) { const entries = [...rafQueue]; rafQueue.clear(); for (const [, fn] of entries) fn(ts); }
globalThis.window = {
  __ModuleLoader__: { load(def) { loaded = def; } },
  matchMedia: () => ({ matches: reducedMotion }),
  setTimeout(fn, ms) { const id = ++timerSeq; timers.set(id, { fn, at: fakeNow + ms }); return id; },
  clearTimeout(id) { timers.delete(id); },
};
globalThis.setTimeout = globalThis.window.setTimeout;
globalThis.clearTimeout = (id) => { timers.delete(id); };
function advance(ms) { fakeNow += ms; for (const [id, tm] of [...timers]) { if (tm.at <= fakeNow) { timers.delete(id); tm.fn(); } } }
const made = { beams: [], styles: [] };
const row = {
  attrs: {},
  children: [],
  setAttribute(k, v) { this.attrs[k] = v; },
  removeAttribute(k) { delete this.attrs[k]; },
  appendChild(el) { this.children.push(el); el.parentElement = row; return el; },
};
const button = { parentElement: row };
row.parentElement = null;
const card = {
  clientWidth: 700, clientHeight: 140,
  appendChild(el) { made.beams.push(el); el.parent = card; },
  querySelector(sel) {
    if (sel === ':scope > [data-dsh-composer-beam]') return made.beams[0] ?? null;
    if (sel === 'button') return button;
    return null;
  },
  contains() { return true; },
  closest() { return null; },
};
row.parentElement = card;
const anchor = { closest(sel) { return sel === '[data-composer-card]' ? card : null; } };
globalThis.document = {
  head: { appendChild(el) { made.styles.push(el); } },
  createElement(tag) { return { tag, attrs: {}, textContent: '', children: [], className: '', style: { props: {}, setProperty(k, v) { this.props[k] = v; }, getPropertyValue(k) { return this.props[k] ?? ''; } }, setAttribute(k, v) { this.attrs[k] = v; }, getAttribute(k) { return this.attrs[k] ?? null; }, removeAttribute(k) { delete this.attrs[k]; }, appendChild(c) { this.children.push(c); return c; }, remove() { this.removed = true; } }; },
  querySelector() { return null; },
  querySelectorAll() { return []; },
  body: { },
};
new Function(code)();
if (!loaded || loaded.id !== 'dsh-composer-beam') throw new Error('id mismatch');
const hookState = { refs: [], effects: [], refIndex: 0, effectIndex: 0, pending: [] };
let registered = null;
let sessionRunning = false;
let sessionError = '';
let sessionContinuation = null;
const React = {
  Fragment: 'fragment',
  createElement: (type, props, ...children) => ({ type, props, children }),
  useRef: (v) => { const i = hookState.refIndex++; if (!(i in hookState.refs)) hookState.refs[i] = { current: i === 0 ? anchor : v }; return hookState.refs[i]; },
  useEffect: (fn, deps) => {
    const i = hookState.effectIndex++;
    const prev = hookState.effects[i];
    const changed = !prev || !deps || !prev.deps || deps.length !== prev.deps.length || deps.some((d, k) => !Object.is(d, prev.deps[k]));
    hookState.pending.push({ i, fn, deps, changed });
  },
};
function render() {
  hookState.refIndex = 0; hookState.effectIndex = 0; hookState.pending = [];
  const out = registered.comp({
    useSession: (sel) => sel({ sessionId: 'sim-session', running: sessionRunning, lastAgentError: sessionError || null, promptError: null }),
    useProjection: (key) => key === 'conversationContinuation' ? sessionContinuation : undefined,
  });
  for (const p of hookState.pending) {
    if (!p.changed) continue;
    if (hookState.effects[p.i] && typeof hookState.effects[p.i].cleanup === 'function') hookState.effects[p.i].cleanup();
    const cleanup = p.fn();
    hookState.effects[p.i] = { deps: p.deps, cleanup: typeof cleanup === 'function' ? cleanup : null };
  }
  return out;
}
const plugin = loaded.factory((name) => { if (name === 'react') return React; throw new Error('unexpected require ' + name); });
let sectionRegistered = null;
let effortRegistered = null;
let activityHintRegistered = null;
const fakeForm = {
  getSnapshot() { return { status: 'ready', value: { idleColor: '#ff3366', busyColor: '#33cc88', ...(cometStyle ? { motionStyle: 'comet' } : {}) }, base: {}, user: {}, revision: 1, writable: true }; },
  subscribe() { return () => {}; },
  set() { return Promise.resolve(true); },
  unset() { return Promise.resolve(true); },
};
const slots = {
  inject(key, fn) {
    if (key !== 'conversation.input.overlay' && key !== 'settings.section' && key !== 'conversation.input.activity' && key !== 'conversation.input.right') throw new Error('bad key ' + key);
    return fn();
  },
  register(opts, comp) {
    if (opts.name === 'settings.section') sectionRegistered = { opts, comp };
    else if (opts.name === 'conversation.input.right' && opts.id === 'dsh-composer-beam-effort') effortRegistered = { opts, comp };
    else if (opts.name === 'conversation.input.right' && opts.id === 'dsh-composer-beam-activity-hint') activityHintRegistered = { opts, comp };
    else registered = { opts, comp };
    return () => {};
  },
};
const ctx = {
  effect(fn) { return fn(); },
  slots,
  inject(services, cb) {
    if (!services.includes('configForms') || !services.includes('locale')) throw new Error('unexpected inject ' + services.join(','));
    cb({
      effect(fn) { return fn(); },
      slots,
      locale: makeLocaleStub(),
      configForms: {
        get(id) { if (id !== 'dsh-composer-beam') throw new Error('unexpected form id ' + id); return fakeForm; },
        whileServed(names, register) { return register(new Set(names)); },
      },
      inject(services, callback) {
        if (services.includes('modelDirectories') || services.includes('sessions')) {
          const store = { getSnapshot: modelStoreSnapshot, subscribe() { return () => {}; } };
          callback({
            effect(fn) { return fn(); },
            slots,
            modelDirectories: { directoryFor() { return { store, select() { return Promise.resolve({ ok: true }); }, load() { return Promise.resolve(); } }; } },
            sessions: { subagentAddress() { return undefined; } },
          });
        }
        if (services.includes('sessionPanelActivities')) {
          callback({
            effect(fn) { return fn(); },
            slots,
            sessionPanelActivities: {
              items: { getSnapshot() { return new Map(); }, subscribe() { return () => {}; } },
              registeredActivities: { getSnapshot() { return []; }, subscribe() { return () => {}; } },
              hold() { return () => {}; },
            },
          });
        }
      },
    });
  },
};
const modelNode = { attrs: { 'data-provider-id': 'workbuddy', 'data-model-id': 'deepseek-v4.1-flash' }, textContent: 'DeepSeek-V4.1-Flash', getAttribute(k) { return this.attrs[k] ?? null; }, setAttribute(k, v) { this.attrs[k] = v; }, removeAttribute(k) { delete this.attrs[k]; } };
document.querySelectorAll = (sel) => sel === '[data-model-id]' ? [modelNode] : [];
globalThis.MutationObserver = class { constructor(cb) { this.cb = cb; } observe() {} disconnect() {} };
plugin.apply(ctx);
const colorStyle = made.styles.find(st => st.attrs['data-dsh-composer-beam-colors'] !== undefined);
if (!colorStyle) throw new Error('color style not injected');
if (cometStyle) {
  const cometText = colorStyle.textContent;
  if (!cometText.includes('transparent 238deg')) throw new Error('comet transparent tail missing');
  if (!cometText.includes('color-mix(in srgb, #ff3366 34%, transparent) 299.00deg')) throw new Error('comet idle gradient missing');
  if (!cometText.includes('color-mix(in srgb, #33cc88 100%, transparent) 360.00deg')) throw new Error('comet busy gradient missing');
  if (!cometText.includes('[data-dsh-beam-msg-marquee] { --dsh-beam-cool-stops:')) throw new Error('comet message marquee mirror missing');
  console.log('SIM_COMET_OK', JSON.stringify({ idle: true, busy: true, marquee: true }));
  process.exit(0);
}
if (!colorStyle.textContent.includes('--dsh-beam-cool-a: #ff3366')) throw new Error('idle custom color missing');
if (!/--dsh-beam-busy-stops: #33cc88 0\.00deg/.test(colorStyle.textContent)) throw new Error('busy custom color missing');
if (!sectionRegistered || sectionRegistered.opts.id !== 'dsh-composer-beam') throw new Error('settings section not registered');
if (typeof sectionRegistered.opts.label !== 'function' || sectionRegistered.opts.label() !== 'title') throw new Error('settings section label not localized');
if (!effortRegistered || effortRegistered.opts.name !== 'conversation.input.right' || effortRegistered.opts.id !== 'dsh-composer-beam-effort') throw new Error('effort panel not registered');
if (!activityHintRegistered || activityHintRegistered.opts.id !== 'dsh-composer-beam-activity-hint') throw new Error('session activity hint not registered');
if (modelNode.attrs['data-dsh-model-logo'] !== 'deepseek') throw new Error('expected deepseek logo, got ' + modelNode.attrs['data-dsh-model-logo']);
const styleText = made.styles[0].textContent;
for (const needle of ['conic-gradient', 'data-state="busy"', 'data-state="leaving"', 'animation-play-state: paused', 'dsh-beam-rgb', 'dsh-beam-glow', 'dsh-beam-cool']) {
  if (!styleText.includes(needle)) throw new Error('style missing ' + needle);
}
// Regression coverage for the merged PR #5/1.4.7 glow layers:
for (const needle of [
  '.dsh-beam-glow::after {',
  '[data-state="leaving"] > .dsh-beam-glow-busy::after',
  '[data-state="leaving"] > .dsh-beam-glow-idle::after',
  '[data-state="leaving"] > .dsh-beam-glow-busy::after { animation-play-state: paused; }',
  '.dsh-beam-glow::after { animation: none; }',
  '.dsh-beam-glow::after { animation-play-state: paused !important; }',
  'will-change: opacity',
]) {
  if (!styleText.includes(needle)) throw new Error('style missing after-layer coverage: ' + needle);
}
if (!styleText.includes('.dsh-beam-rgb { opacity: 0; will-change: opacity; }')) throw new Error('busy ring prewarm/compositor hint missing');
render();
const out = render();
if (!out || out.type !== 'span' || out.props.hidden !== true) throw new Error('bad render');
const beam = made.beams[0];
if (!beam) throw new Error('beam not attached');
if (reducedMotion) {
  // With reduced motion, the JS reveal must jump straight to each final state.
  if (beam.attrs['data-state'] !== 'idle') throw new Error('reduced motion: startup should settle to idle immediately, got ' + beam.attrs['data-state']);
  if (parseFloat(beam.style.props['--dsh-composer-beam-reveal'] || '0') > 0.01) throw new Error('reduced motion: startup reveal should stay at 0');
  if (rafQueue.size !== 0) throw new Error('reduced motion: startup sweep should not schedule rAF');
  sessionRunning = true; render();
  if (beam.attrs['data-state'] !== 'busy') throw new Error('reduced motion: expected immediate busy');
  if (Math.abs(parseFloat(beam.style.props['--dsh-composer-beam-reveal']) - 360) > 0.01) throw new Error('reduced motion: busy reveal should jump to 360');
  if (rafQueue.size !== 0) throw new Error('reduced motion: busy sweep should not schedule rAF');
  sessionRunning = false; render(); advance(3000);
  if (beam.attrs['data-state'] !== 'idle') throw new Error('reduced motion: expected idle after hold, got ' + beam.attrs['data-state']);
  if (parseFloat(beam.style.props['--dsh-composer-beam-reveal'] || '0') > 0.01) throw new Error('reduced motion: reveal should reset to 0 on leaving');
  for (const e of hookState.effects) if (e && typeof e.cleanup === 'function') e.cleanup();
  if (!beam.removed) throw new Error('reduced motion: beam not removed on cleanup');
  console.log('SIM_REDUCED_MOTION_OK', JSON.stringify({ state: 'idle', directBusy: true, noSweepRaf: true }));
  process.exit(0);
}
if (beam.children.map(c => c.className).join(',') !== 'dsh-beam-glow dsh-beam-glow-idle,dsh-beam-glow dsh-beam-glow-busy,dsh-beam-cool,dsh-beam-rgb,dsh-beam-feedback dsh-beam-feedback-success,dsh-beam-feedback dsh-beam-feedback-error') throw new Error('expected glow, ring and feedback layers');
// Startup sweep: mounting into an idle session sweeps the blue look in from the bottom-right.
if (beam.attrs['data-state'] !== 'starting') throw new Error('expected starting on mount, got ' + beam.attrs['data-state']);
const origin = parseFloat(beam.style.props['--dsh-composer-beam-origin']);
if (!(origin > 93 && origin < 120)) throw new Error('unexpected wedge origin angle: ' + origin);
if (rafQueue.size === 0) throw new Error('startup sweep rAF not scheduled');
let ts = 0; stepRaf(0);
for (let i = 1; i <= 12 && rafQueue.size > 0; i++) { ts += 50; stepRaf(ts); }
if (beam.attrs['data-state'] !== 'idle') throw new Error('expected idle after startup sweep, got ' + beam.attrs['data-state']);
if (parseFloat(beam.style.props['--dsh-composer-beam-reveal']) > 0.01) throw new Error('reveal not reset after startup sweep');
// Model starts working (thinking or tool call): busy immediately.
sessionRunning = true; render();
if (beam.attrs['data-state'] !== 'busy') throw new Error('expected busy while running, got ' + beam.attrs['data-state']);
// Uniform sweep: the reveal front must move at constant perimeter speed.
// Reference geometry for the mock card (700x140, radius 28).
const W = 700, H = 140, R = 28, ARC = R * Math.PI / 2;
const BOTTOM = W - 2 * R, SIDE = H - 2 * R;
const TOTAL = 4 * ARC + 2 * BOTTOM + 2 * SIDE;
function pointAt(s) {
  let d = ((s % TOTAL) + TOTAL) % TOTAL;
  const arc = (cx, cy, a0, len) => { const a = a0 + len / R; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; };
  if (d <= ARC) return arc(W / 2 - R, H / 2 - R, 0, d); d -= ARC;
  if (d <= BOTTOM) return [W / 2 - R - d, H / 2]; d -= BOTTOM;
  if (d <= ARC) return arc(-W / 2 + R, H / 2 - R, Math.PI / 2, d); d -= ARC;
  if (d <= SIDE) return [-W / 2, H / 2 - R - d]; d -= SIDE;
  if (d <= ARC) return arc(-W / 2 + R, -H / 2 + R, Math.PI, d); d -= ARC;
  if (d <= BOTTOM) return [-W / 2 + R + d, -H / 2]; d -= BOTTOM;
  if (d <= ARC) return arc(W / 2 - R, -H / 2 + R, Math.PI * 1.5, d); d -= ARC;
  return [W / 2, -H / 2 + R + d];
}
const angleOf = (pt) => { let a = 90 + Math.atan2(pt[1], pt[0]) * 180 / Math.PI; return a; };
const originAng = angleOf(pointAt(ARC / 2));
const expectedAt = (p) => {
  const s = ARC / 2 + p * TOTAL;
  let d = angleOf(pointAt(s)) - originAng;
  return ((d % 360) + 360) % 360;
};
if (rafQueue.size === 0) throw new Error('sweep rAF not scheduled');
const SWEEP_MS = 320;
const reveals = [];
const times = [];
stepRaf(0);
for (let i = 1; i <= 10 && rafQueue.size > 0; i++) {
  ts = i * 50;
  stepRaf(ts);
  reveals.push(parseFloat(beam.style.props['--dsh-composer-beam-reveal']));
  times.push(ts);
}
if (!(reveals.length >= 5)) throw new Error('sweep did not advance');
for (let i = 0; i < reveals.length; i++) {
  const prog = Math.min(1, times[i] / SWEEP_MS);
  const exp = prog >= 1 ? 360 : expectedAt(prog);
  if (Math.abs(reveals[i] - exp) > 0.5) throw new Error('reveal ' + reveals[i] + ' != expected ' + exp + ' at ' + times[i] + 'ms');
}
if (!(reveals[0] > 0 && reveals[0] < 40)) throw new Error('sweep start angle unexpected: ' + reveals[0]);
if (beam.attrs['data-state'] !== 'busy') throw new Error('busy state left before sweep finished');
// Stops quickly: RGB must linger for the minimum visible time, then retract in reverse.
sessionRunning = false; render();
if (beam.attrs['data-state'] !== 'busy') throw new Error('expected busy to linger');
advance(699);
if (beam.attrs['data-state'] !== 'busy') throw new Error('expected busy still just before MIN_VISIBLE');
if (beam.attrs['data-dsh-beam-feedback'] !== 'success') throw new Error('expected green success pulse after a run completes');
advance(1);
// Hold elapsed: state is leaving while the reverse reveal plays.
if (beam.attrs['data-state'] !== 'leaving') throw new Error('expected leaving state during reverse, got ' + beam.attrs['data-state']);
if (parseFloat(beam.style.props['--dsh-composer-beam-reveal']) < 359) throw new Error('reveal was not full before exit');
const reverseSeen = [];
let rts = ts;
for (let i = 0; i < 14 && rafQueue.size > 0; i++) {
  rts += 50;
  stepRaf(rts);
  reverseSeen.push(parseFloat(beam.style.props['--dsh-composer-beam-reveal']));
}
if (!(reverseSeen.length >= 5)) throw new Error('reverse animation did not advance');
if (!(reverseSeen[reverseSeen.length - 1] < reverseSeen[0])) throw new Error('reveal did not shrink during reverse');
for (let i = 0; i < reverseSeen.length; i++) {
  const back = Math.max(0, 1 - i * 50 / SWEEP_MS);
  const exp = back <= 0 ? 0 : back >= 1 ? 360 : expectedAt(back);
  if (Math.abs(reverseSeen[i] - exp) > 0.5) throw new Error('reverse reveal ' + reverseSeen[i] + ' != expected ' + exp + ' (i=' + i + ')');
}
if (beam.attrs['data-state'] !== 'idle') throw new Error('expected idle after reverse, got ' + beam.attrs['data-state']);
if (parseFloat(beam.style.props['--dsh-composer-beam-reveal']) > 0.01) throw new Error('reveal not reset after idle');
// Short gap between busy bursts must not drop the busy state.
sessionRunning = true; render();
if (beam.attrs['data-state'] !== 'busy') throw new Error('expected busy on second run');
stepRaf(rts + 50); stepRaf(rts + 100);
sessionRunning = false; render();
advance(100);
sessionRunning = true; render();
if (beam.attrs['data-state'] !== 'busy') throw new Error('brief gap dropped busy state');
const runningDuringGap = parseFloat(beam.style.props['--dsh-composer-beam-reveal']);
if (!(runningDuringGap > 0 && runningDuringGap <= 360)) throw new Error('brief gap reset the active sweep unexpectedly: ' + runningDuringGap);
sessionRunning = false; render();
advance(3000);
for (let i = 0; i < 16 && rafQueue.size > 0; i++) { rts += 50; stepRaf(rts); }
if (beam.attrs['data-state'] !== 'idle') throw new Error('expected idle after final hold, got ' + beam.attrs['data-state']);
// Mid-retract busy: the reverse must finish first, then a fresh forward sweep starts from the origin.
// Leave any queued frames/timers from earlier sections idle first.
for (let i = 0; i < 80 && (rafQueue.size > 0 || timers.size > 0); i++) {
  advance(50); rts += 50; if (rafQueue.size > 0) stepRaf(rts);
}
if (beam.attrs['data-state'] !== 'idle') throw new Error('expected idle before mid-retract test, got ' + beam.attrs['data-state']);
sessionRunning = true; render();
if (beam.attrs['data-state'] !== 'busy') throw new Error('expected busy, got ' + beam.attrs['data-state']);
for (let i = 0; i < 12 && rafQueue.size > 0; i++) { rts += 50; stepRaf(rts); }
sessionRunning = false; render();
advance(3000);
if (beam.attrs['data-state'] !== 'leaving') throw new Error('expected leaving, got ' + beam.attrs['data-state']);
for (let i = 0; i < 5; i++) { rts += 50; stepRaf(rts); }
const midReveal = parseFloat(beam.style.props['--dsh-composer-beam-reveal']);
if (!(midReveal > 0 && midReveal < 350)) throw new Error('expected partial retract, got ' + midReveal);
sessionRunning = true; render();
if (beam.attrs['data-state'] !== 'leaving') throw new Error('busy mid-retract should stay leaving while finishing reverse');
if (!(parseFloat(beam.style.props['--dsh-composer-beam-reveal']) <= midReveal + 0.01)) throw new Error('reveal jumped up during retract');
let guard = 0;
while (rafQueue.size > 0 && guard < 60 && beam.attrs['data-state'] !== 'busy') { rts += 50; stepRaf(rts); guard++; }
if (beam.attrs['data-state'] !== 'busy') throw new Error('expected busy after retract finished, got ' + beam.attrs['data-state']);
const restartReveal = parseFloat(beam.style.props['--dsh-composer-beam-reveal']);
if (!(restartReveal < 40)) throw new Error('busy should restart from origin, got reveal ' + restartReveal);
sessionRunning = false; render();
for (let i = 0; i < 80 && beam.attrs['data-state'] !== 'idle'; i++) { advance(50); rts += 50; if (rafQueue.size > 0) stepRaf(rts); }
if (beam.attrs['data-state'] !== 'idle') throw new Error('expected idle at end, got ' + beam.attrs['data-state']);
// A run ending with a fresh agent error pulses the rose feedback, not success.
sessionRunning = true; render();
sessionError = 'simulated failure'; render();
if (beam.attrs['data-dsh-beam-feedback'] !== 'error') throw new Error('expected rose error pulse');
sessionRunning = false; render();
advance(300);
if (beam.attrs['data-dsh-beam-feedback'] !== 'error') throw new Error('error pulse must not be replaced by success');
// A later clean run clears the previous error and completes with the green pulse.
sessionError = ''; render();
sessionRunning = true; render();
sessionRunning = false; render();
advance(300);
if (beam.attrs['data-dsh-beam-feedback'] !== 'success') throw new Error('expected success pulse after a clean retry');
// A model failure may exist only as turn/end error (conversationContinuation),
// with no lastAgentError/promptError. That must pulse the rose feedback too.
sessionContinuation = null; sessionRunning = true; render();
sessionContinuation = 9001; sessionRunning = false; render();
if (beam.attrs['data-dsh-beam-feedback'] !== 'error') throw new Error('expected rose pulse for a turn/end model failure');
for (const e of hookState.effects) if (e && typeof e.cleanup === 'function') e.cleanup();
if (!beam.removed) throw new Error('beam not removed on cleanup');
if (timers.size !== 0) throw new Error('timers leaked: ' + timers.size);
if (rafQueue.size !== 0) throw new Error('rAF leaked: ' + rafQueue.size);
console.log('SIM_OK', JSON.stringify({ slot: registered.opts.name, styleInjected: made.styles.length, busyFromRunning: true, minVisibleMs: 700, lingerMs: 260, sweepMs: SWEEP_MS, originAngle: +origin.toFixed(2), reverseExit: true, cleanup: true }));
