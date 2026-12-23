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
requires(normalized, "'--dsh-beam-busy-stops: ' + (thinkingComet === null ? busyStops : thinkingComet)", 'busy palette mirror missing');
requires(normalized, "--dsh-beam-cool-stops: ' + thinkingComet", 'comet idle palette mirror missing');
requires(host, "messageMarquee: z.boolean().default(true).volatile(),", 'host config default missing');
requires(normalized, "for (const flag of pendingFlags) flag.reset();", 'pending state not reset with other settings');
requires(normalized, "marqueePhaseLocks.delete(bubble);", 'phase cache not cleared for skipped bubbles');
requires(settingsTest, 'dsh-beam-settings-message-marquee-switch', 'settings test does not assert the new switch');
console.log('MESSAGE_MARQUEE_CONTRACT_OK', { layers: ['idle:after', 'busy:before'], forcedColorsHidden: true });
