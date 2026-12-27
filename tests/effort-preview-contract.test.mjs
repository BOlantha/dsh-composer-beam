import { readFileSync } from 'node:fs';

// Source-level contract for the 1.4.7 hover-isolation change. The effort panel
// depends on many React host hooks, so this guard pins the exact boundaries:
// hover paint stays inside the panel while the toolbar trigger and beam only
// follow the committed / optimistically drafted level.
const source = readFileSync(new URL('../client.js', import.meta.url), 'utf8');
function requireText(text, message) { if (!text.includes(message)) throw new Error(message); }

requireText(source, 'const previewHue = previewLevel ? EFFORT_HUES[previewLevel] : \'#6ea8fe\';');
requireText(source, 'liveHueRef.current = previewHue;');
const committedIndexLine = source.split('\n').find(line => line.includes('const committedIndexForHue ='));
if (!committedIndexLine || committedIndexLine.includes('hover')) throw new Error('committed level must ignore hover previews');
requireText(source, 'const committedHue = committedLevelForHue ? EFFORT_HUES[committedLevelForHue] : \'#6ea8fe\';');
requireText(source, 'activeThinkingHue = committedHue;');
requireText(source, '}, [committedHue]);');
for (const forbidden of ['activeThinkingHue = previewHue;', 'activeThinkingHue = nextHue;']) {
  if (source.includes(forbidden)) throw new Error('hover/drag still rewrites the beam hue: ' + forbidden);
}
const applyStart = source.indexOf('const applyLiveChoice =');
const applyEnd = source.indexOf('const ', applyStart + 30);
if (applyStart < 0 || applyEnd <= applyStart) throw new Error('applyLiveChoice boundary not found');
let brace = 0; let end = applyStart; let opened = false;
for (let i = applyStart; i < source.length; i += 1) {
  const ch = source[i];
  if (ch === '{') { brace += 1; opened = true; }
  else if (ch === '}' && opened) { brace -= 1; if (brace === 0) { end = i + 1; break; } }
}
if (!opened || end <= applyStart) throw new Error('applyLiveChoice body not found');
const live = source.slice(applyStart, end);
if (live.includes('activeThinkingHue') || live.includes('--dsh-beam-thinking-hue') || live.includes('data-dsh-composer-beam')) throw new Error('live drag/hover must not mutate the beam');
if (!live.includes("panel.style.setProperty('--dsh-beam-effort-hue', nextHue)")) throw new Error('live panel repaint missing');
const triggerStart = source.indexOf("className: 'dsh-beam-effort-trigger'");
const triggerEnd = source.indexOf("h('svg', { className: 'dsh-beam-effort-trigger-chevron'", triggerStart);
if (triggerStart < 0 || triggerEnd <= triggerStart) throw new Error('trigger render block not found');
const trigger = source.slice(triggerStart, triggerEnd);
for (const needle of ["'--dsh-beam-effort-hue': committedHue", "'aria-label': tr('effortLabel') + ': ' + committedName", "'data-dsh-effort-text': committedName", "dsh-beam-effort-trigger-value' }, committedName"]) {
  requireText(trigger, needle);
}
if (trigger.includes('currentName') || trigger.includes(': hue')) throw new Error('toolbar trigger still renders preview text/hue');
requireText(source, 'flex-wrap: wrap !important; column-gap: 8px !important; row-gap: 6px !important; padding: 4px 10px 8px !important;');
if (source.includes('--dsh-composer-model-text-display: block !important')) throw new Error('plugin must not override DSH data-model-compact text/icon variables');
requireText(source, '@media (max-width: 1100px)');
requireText(source, 'gap: 3px !important;');
if (source.includes('flex-wrap: nowrap !important')) throw new Error('composer toolbar should wrap when crowded, not force nowrap');
console.log('EFFORT_PREVIEW_CONTRACT_OK', { hoverRepaintsPanelOnly: true, committedTrigger: true });
