import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../client.js', import.meta.url), 'utf8');
const begin = source.indexOf('// theme-code:begin');
const end = source.indexOf('// theme-code:end');
if (begin < 0 || end < 0) throw new Error('theme-code block missing from client.js');
const codec = new Function(source.slice(begin, end) + '\nreturn { encodeThemeCode, parseThemeCode, THEME_CODE_PREFIX };')();
const appearance = { glowOpacity: 0.36, glowSideSize: 70, glowSideLength: 16, glowVerticalSize: 84, glowVerticalLength: 18, glowGeometryMode: 'separate', glass: true, glassOpacity: 58, glassBlur: 22, glassSaturation: 155 };
const theme = { name: '极光·我的主题', idle: ['#3ed6c4', '#6f8cff'], busy: ['#5be0c4', '#59cfe8', '#5daeff', '#7c8aff', '#b07dff', '#e68ccf'], appearance };
const encoded = codec.encodeThemeCode(theme);
assert.equal(encoded.startsWith(codec.THEME_CODE_PREFIX), true);
assert.match(encoded.slice(codec.THEME_CODE_PREFIX.length), /^[A-Za-z0-9_-]+$/);
assert.deepEqual(codec.parseThemeCode(encoded), { ...theme, colorMode: 'custom', motionStyle: 'classic' });
assert.deepEqual(codec.parseThemeCode(' 分享给你 ' + encoded.slice(0, 30) + '\n' + encoded.slice(30) + ' 快试试  '), { ...theme, colorMode: 'custom', motionStyle: 'classic' });
const shareLink = 'https://bolantha.github.io/dsh-composer-beam/#theme=' + encodeURIComponent(encoded);
assert.deepEqual(codec.parseThemeCode(shareLink), { ...theme, colorMode: 'custom', motionStyle: 'classic' }, 'full share link should import');
assert.deepEqual(codec.parseThemeCode('这个好看 ' + shareLink + ' 你看看'), { ...theme, colorMode: 'custom', motionStyle: 'classic' }, 'link inside surrounding text should import');
const thinking = { name: '思考色', idle: [], busy: [], colorMode: 'thinking' };
assert.equal(codec.parseThemeCode(codec.encodeThemeCode(thinking)).colorMode, 'thinking');
assert.equal(codec.parseThemeCode(codec.encodeThemeCode(thinking)).motionStyle, 'classic');
const comet = { ...theme, name: '彗星', motionStyle: 'comet' };
assert.equal(codec.parseThemeCode(codec.encodeThemeCode(comet)).motionStyle, 'comet');
const payloadOf = (code) => JSON.parse(Buffer.from(code.slice(codec.THEME_CODE_PREFIX.length), 'base64url').toString('utf8'));
for (const [style, fallback] of [['twin', 'comet'], ['rainbow', 'classic'], ['aurora', 'classic']]) {
  const code = codec.encodeThemeCode({ ...theme, name: style, motionStyle: style });
  const payload = payloadOf(code);
  assert.equal(payload.s, fallback, style + ' must stay readable by <=1.5.4');
  assert.equal(payload.x, style, style + ' extension missing');
  assert.equal(codec.parseThemeCode(code).motionStyle, style);
}
const rainbowLink = 'https://bolantha.github.io/dsh-composer-beam/#theme=' + encodeURIComponent(codec.encodeThemeCode({ ...theme, motionStyle: 'rainbow' }));
assert.equal(codec.parseThemeCode(rainbowLink).motionStyle, 'rainbow', 'share link should keep the x extension');

const base = { v: 1, n: 'bad', i: ['#112233'], b: [] };
const b64 = (value) => codec.THEME_CODE_PREFIX + Buffer.from(JSON.stringify(value)).toString('base64url');
for (const style of ['twin', 'rainbow', 'aurora']) {
  assert.equal(codec.parseThemeCode(b64({ ...base, s: style })).motionStyle, style);
  assert.equal(codec.parseThemeCode(b64({ ...base, s: 'comet', x: style })).motionStyle, style);
}
assert.equal(codec.parseThemeCode(codec.encodeThemeCode({ ...theme, motionStyle: 'classic' })).motionStyle, 'classic');
assert.equal(codec.parseThemeCode(codec.encodeThemeCode({ ...theme, name: 'x'.repeat(40) })).name.length, 16);
for (const bad of [
  '', 'hello', codec.THEME_CODE_PREFIX, codec.THEME_CODE_PREFIX + '!!!!',
  b64({ ...base, v: 2 }), b64({ ...base, n: '   ' }), b64({ ...base, i: ['not-a-color'] }), b64({ ...base, i: 'x'.repeat(20) }),
  b64({ ...base, i: Array(8).fill('#112233') }), b64({ ...base, m: 'rainbow' }), b64({ ...base, s: 'warp' }), b64({ ...base, s: 'comet', x: 'warp' }),
  b64({ v: 1, n: 'no appearance', i: [], b: [] }), b64({ ...base, a: { glowOpacity: 1 } }),
  'https://example.com/#theme=not-a-code',
]) assert.equal(codec.parseThemeCode(bad), null, JSON.stringify(bad));
console.log('THEME_CODE_OK', { prefix: codec.THEME_CODE_PREFIX, encodedChars: encoded.length, unicode: true, strictInvalid: true });
