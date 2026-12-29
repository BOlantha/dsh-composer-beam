import { readFileSync } from 'node:fs';

// Guard the sent-message marquee contract that spans CSS, the decorator and
// the host config. Full DOM/browser tests for the feature are maintained
// outside this commit; these checks keep the shipped hooks from being lost.
const client = readFileSync(new URL('../client.js', import.meta.url), 'utf8');
const host = readFileSync(new URL('../index.js', import.meta.url), 'utf8');
const normalized = client.replace(/\\"/g, '"');
const settingsTest = readFileSync(new URL('./settings-render.test.mjs', import.meta.url), 'utf8');
function requires(source, needle, message) { if (!source.includes(needle)) throw new Error(message + ': ' + needle); }
requires(normalized, '[data-dsh-beam-msg-marquee]::after {', 'idle ring CSS layer missing');
requires(normalized, '[data-dsh-beam-msg-marquee]::before {', 'busy ring CSS layer missing');
requires(normalized, '[data-dsh-beam-msg-marquee="run"][data-dsh-beam-msg-state="idle"]::after,', 'idle ring must only run on idle state');
requires(normalized, '[data-dsh-beam-msg-marquee="run"][data-dsh-beam-msg-state="busy"]::before {', 'busy ring must only run on busy state');
requires(normalized, '[data-dsh-beam-msg-state="leaving"]::after { opacity: 0; }', 'leaving state must fade out idle ring');
requires(normalized, '[data-dsh-beam-msg-state="leaving"]::before { opacity: 0.95; }', 'leaving state must keep frozen busy ring visible');
requires(normalized, '@media (prefers-reduced-motion: reduce) {', 'reduced-motion guard missing');
requires(normalized, ':root[data-dsh-beam-reduced-motion] [data-dsh-beam-msg-marquee]::after,', 'manual low-motion guard missing');
requires(normalized, '[data-dsh-beam-msg-marquee]::before, [data-dsh-beam-msg-marquee]::after, [data-dsh-composer-beam] > span,', 'forced-colors hide rule missing marquee layers');
requires(normalized, 'const DEFAULT_BUSY_PALETTE = [', 'default busy palette helper missing');
requires(normalized, "idleDeclarations.push('--dsh-beam-cool-stops: ' + motionStops(motionStyle, [hue]) + ';');", 'thinking motion style must describe the idle reasoning hue');
requires(normalized, "idleDeclarations.push('--dsh-beam-busy-stops: ' + ringStops(busy) + ';');", 'thinking classic mode must let the busy ring use its own custom / preset palette');
requires(normalized, "const busyPalette = busy.length === 0 ? DEFAULT_BUSY_PALETTE : busy;", 'busy motion style must fall back to the default busy palette');
requires(normalized, "idleDeclarations.push('--dsh-beam-busy-stops: ' + motionStops(motionStyle, busyPalette) + ';');", 'thinking motion style busy ring must use its own palette');
if (normalized.includes("(thinkingComet === null ? busyStops : thinkingComet)")) throw new Error('thinking hue must not recolor the busy ring');
requires(normalized, 'function twinStops(colors)', 'twin motion style stop generator missing');
requires(normalized, 'function flowGradient(colors)', 'rainbow motion style gradient generator missing');
requires(normalized, "['classic', 'comet', 'twin', 'rainbow', 'aurora']", 'motion style id list missing');
requires(normalized, '@keyframes dsh-beam-rainbow-flow', 'rainbow flow keyframes missing');
requires(normalized, 'data-dsh-beam-motion-style="rainbow"', 'rainbow motion style root attribute switch missing');
requires(normalized, "{ id: 'twin', labelKey: 'motionStyleTwin' }", 'settings UI twin option missing');
requires(normalized, "{ id: 'rainbow', labelKey: 'motionStyleRainbow' }", 'settings UI rainbow-fall option missing');
requires(host, "messageMarquee: z.boolean().default(true).volatile(),", 'host config default missing');
requires(normalized, "for (const flag of pendingFlags) flag.reset();", 'pending state not reset with other settings');
requires(normalized, "marqueePhaseLocks.delete(bubble);", 'phase cache not cleared for skipped bubbles');
requires(settingsTest, 'dsh-beam-settings-message-marquee-switch', 'settings test does not assert the new switch');
console.log('MESSAGE_MARQUEE_CONTRACT_OK', { layers: ['idle:after', 'busy:before'], forcedColorsHidden: true });
