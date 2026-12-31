(function () {
  'use strict';
  var DEFAULTS = { glowOpacity: 0.3, glowSideSize: 60, glowSideLength: 14, glowVerticalSize: 80, glowVerticalLength: 18, glowGeometryMode: 'separate', glass: true, glassOpacity: 60, glassBlur: 18, glassSaturation: 145 };
  var MOTION_STYLES = ['classic', 'comet', 'twin', 'rainbow', 'aurora'];
  var EFFORT_LEVELS = [
    { id: 'low', label: 'Low', hue: '#34d399' },
    { id: 'medium', label: 'Medium', hue: '#60a5fa' },
    { id: 'high', label: 'High', hue: '#a78bfa' },
    { id: 'xhigh', label: 'XHigh', hue: '#f59e0b' },
    { id: 'max', label: 'Max', hue: '#fb7185' },
  ];
  var DEFAULT_IDLE = ['#4176e6', '#3b82f6'];
  var DEFAULT_BUSY = ['#86bcff', '#8fa8ff', '#b08fff', '#cfa0ea', '#eea9c4', '#9fd2f5'];
  var PRESETS = [
    { id: 'default', label: '默认', idle: [], busy: [], appearance: {} },
    { id: 'aurora', label: '极光', idle: ['#3ed6c4', '#6f8cff'], busy: ['#5be0c4', '#59cfe8', '#5daeff', '#7c8aff', '#b07dff', '#e68ccf'], appearance: { glowOpacity: 0.36, glowSideSize: 70, glowSideLength: 16, glowVerticalSize: 84, glowVerticalLength: 18, glassOpacity: 58, glassBlur: 22, glassSaturation: 155 } },
    { id: 'mist', label: '雾蓝', idle: ['#86b8ff', '#a6c8ff'], busy: ['#86bcff', '#91c7ff', '#9fb6ff', '#aec1ff', '#c2d0ff', '#dbe4ff'], appearance: { glowOpacity: 0.26, glowSideSize: 58, glowSideLength: 18, glowVerticalSize: 72, glowVerticalLength: 22, glassOpacity: 52, glassBlur: 26, glassSaturation: 120 } },
    { id: 'dusk', label: '暮紫', idle: ['#b88cff', '#e392d0'], busy: ['#b48cff', '#c38cff', '#d58ff2', '#eb95df', '#ff9bc3', '#ffb08f'], appearance: { glowOpacity: 0.34, glowSideSize: 68, glowSideLength: 16, glowVerticalSize: 80, glowVerticalLength: 20, glassOpacity: 56, glassBlur: 22, glassSaturation: 150 } },
    { id: 'midnight', label: '暗夜', idle: ['#4f5cff', '#8a45ff'], busy: ['#4e6cff', '#5b53ff', '#7976ff', '#a343ef', '#d347c8', '#ff648d'], appearance: { glowOpacity: 0.42, glowSideSize: 74, glowSideLength: 16, glowVerticalSize: 88, glowVerticalLength: 20, glassOpacity: 66, glassBlur: 20, glassSaturation: 140 } },
    { id: 'rainbow', label: '七彩', colorMode: 'thinking', idle: [], busy: ['#ff4d6d', '#ff9f43', '#ffe066', '#4ade80', '#22d3ee', '#5b8cff', '#c084fc'], appearance: { glowOpacity: 0.38, glowSideSize: 70, glowSideLength: 16, glowVerticalSize: 84, glowVerticalLength: 18, glassOpacity: 58, glassBlur: 20, glassSaturation: 150 } },
  ];
  PRESETS.forEach(function (p) { p.appearance = Object.assign({}, DEFAULTS, p.appearance); });

  var GALLERY = [
    { id: 'aurora-comet', label: '极光 · 彗星', note: '青绿到蓝紫的带尾亮弧', idle: ['#3ed6c4', '#6f8cff'], busy: ['#5be0c4', '#59cfe8', '#5daeff', '#7c8aff', '#b07dff', '#e68ccf'], appearance: { glowOpacity: 0.36, glowSideSize: 70, glowSideLength: 16, glowVerticalSize: 84, glowVerticalLength: 18, glassOpacity: 58, glassBlur: 22, glassSaturation: 155 }, motionStyle: 'comet' },
    { id: 'dusk-comet', label: '暮紫 · 彗星', note: '紫到蜜桃，一颗扫过', idle: ['#b88cff', '#e392d0'], busy: ['#b48cff', '#c38cff', '#d58ff2', '#eb95df', '#ff9bc3', '#ffb08f'], appearance: { glowOpacity: 0.34, glowSideSize: 68, glowSideLength: 16, glowVerticalSize: 80, glowVerticalLength: 20, glassOpacity: 56, glassBlur: 22, glassSaturation: 150 }, motionStyle: 'comet' },
    { id: 'mist', label: '雾蓝', note: '低饱和蓝白，安静一点', idle: ['#86b8ff', '#a6c8ff'], busy: ['#86bcff', '#91c7ff', '#9fb6ff', '#aec1ff', '#c2d0ff', '#dbe4ff'], appearance: { glowOpacity: 0.26, glowSideSize: 58, glowSideLength: 18, glowVerticalSize: 72, glowVerticalLength: 22, glassOpacity: 52, glassBlur: 26, glassSaturation: 120 }, motionStyle: 'classic' },
    { id: 'midnight-comet', label: '暗夜 · 彗星', note: '蓝紫到玫红的夜行彗星', idle: ['#4f5cff', '#8a45ff'], busy: ['#4e6cff', '#5b53ff', '#7976ff', '#a343ef', '#d347c8', '#ff648d'], appearance: { glowOpacity: 0.42, glowSideSize: 74, glowSideLength: 16, glowVerticalSize: 88, glowVerticalLength: 20, glassOpacity: 66, glassBlur: 20, glassSaturation: 140 }, motionStyle: 'comet' },
    { id: 'salt', label: '海盐', note: '薄荷青到海水蓝', idle: ['#5eead4', '#38bdf8'], busy: ['#67e8f9', '#5eead4', '#60a5fa', '#818cf8', '#a78bfa', '#f0abfc'], appearance: { glowOpacity: 0.32, glowSideSize: 66, glowSideLength: 16, glowVerticalSize: 82, glowVerticalLength: 18, glassOpacity: 56, glassBlur: 22, glassSaturation: 150 }, motionStyle: 'comet' },
    { id: 'ember', label: '余烬', note: '橙红余温，慢慢烧完', idle: ['#fb923c', '#fb7185'], busy: ['#f97316', '#fb923c', '#f472b6', '#e879f9', '#a78bfa', '#60a5fa'], appearance: { glowOpacity: 0.36, glowSideSize: 68, glowSideLength: 16, glowVerticalSize: 82, glowVerticalLength: 20, glassOpacity: 58, glassBlur: 20, glassSaturation: 150 }, motionStyle: 'classic' },
    { id: 'mint', label: '薄荷奶糖', note: '青绿到粉紫的甜一点', idle: ['#86efac', '#5eead4'], busy: ['#86efac', '#5eead4', '#67e8f9', '#60a5fa', '#a78bfa', '#f9a8d4'], appearance: { glowOpacity: 0.3, glowSideSize: 64, glowSideLength: 16, glowVerticalSize: 80, glowVerticalLength: 18, glassOpacity: 54, glassBlur: 24, glassSaturation: 150 }, motionStyle: 'comet' },
    { id: 'starry', label: '星夜', note: '蓝紫到金橙的星河', idle: ['#818cf8', '#38bdf8'], busy: ['#93c5fd', '#818cf8', '#c084fc', '#e879f9', '#fb7185', '#fbbf24'], appearance: { glowOpacity: 0.4, glowSideSize: 72, glowSideLength: 16, glowVerticalSize: 86, glowVerticalLength: 20, glassOpacity: 62, glassBlur: 22, glassSaturation: 145 }, motionStyle: 'classic' }
  ];
  GALLERY.forEach(function (p) { p.appearance = Object.assign({}, DEFAULTS, p.appearance); });
  var PREFIX = 'dsh-beam:v1:';
  var state = { name: '我的流光', idle: [], busy: [], appearance: Object.assign({}, DEFAULTS), preset: 'default', motionStyle: 'classic', flowSpeed: 'normal', colorMode: 'custom', effort: 'high' };
  var $ = function (id) { return document.getElementById(id); };
  var stage = $('stage');
  var composer = document.querySelector('.composer');
  var beam = document.querySelector('[data-dsh-composer-beam]');
  var themeName = $('themeName');
  var themeCode = $('themeCode');
  var toastEl = $('toast');
  var presetButtons = $('presetButtons');
  var idleSwatches = $('idleSwatches');
  var busySwatches = $('busySwatches');
  var effortChoices = $('effortChoices');
  var effortSwitch = $('effortSwitch');
  var effortLabel = $('effortLabel');
  var toastTimer = 0;
  var feedbackTimer = 0;

  function toast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-visible'); toastTimer = 0; }, 2200);
  }

  function stops(colors) {
    if (colors.length === 0) return '#6688ff 0deg,#6688ff 360deg';
    if (colors.length === 1) return colors[0] + ' 0deg,' + colors[0] + ' 360deg';
    return colors.map(function (color, i) { return color + ' ' + (i * 360 / colors.length).toFixed(1) + 'deg'; }).concat([colors[0] + ' 360deg']).join(',');
  }
  function classicRingStops(colors) {
    if (colors.length === 0) return '#6688ff 0deg, #6688ff 360deg';
    if (colors.length === 1) {
      var c = colors[0];
      return c + ' 0deg, color-mix(in srgb, ' + c + ' 76%, transparent) 90deg, color-mix(in srgb, ' + c + ' 42%, transparent) 180deg, color-mix(in srgb, ' + c + ' 76%, transparent) 270deg, ' + c + ' 360deg';
    }
    var n = Math.max(colors.length, 6);
    var out = [];
    for (var i = 0; i < n; i++) {
      var color = colors[Math.floor((i * colors.length) / n) % colors.length];
      var deg = ((i * 360) / n).toFixed(2) + 'deg';
      if (i === 0) {
        out.push(color + ' ' + deg);
      } else {
        var alpha = Math.round(62 + 38 * (0.5 + 0.5 * Math.cos((2 * Math.PI * i) / n)));
        out.push(alpha >= 98 ? (color + ' ' + deg) : ('color-mix(in srgb, ' + color + ' ' + alpha + '%, transparent) ' + deg));
      }
    }
    out.push(colors[0] + ' 360deg');
    return out.join(', ');
  }


  function cometStops(colors) {
    if (!colors.length) return 'transparent 0deg, transparent 360deg';
    var out = ['transparent 0deg', 'transparent 238deg'];
    for (var i = 0; i < colors.length; i++) {
      var t = (i + 1) / colors.length;
      var alpha = Math.round((0.12 + 0.88 * t * t) * 100);
      out.push('color-mix(in srgb, ' + colors[i] + ' ' + alpha + '%, transparent) ' + (238 + 122 * t).toFixed(2) + 'deg');
    }
    return out.join(',');
  }
  function twinStops(colors) {
    if (!colors.length) return 'transparent 0deg, transparent 360deg';
    var span = 98;
    var out = ['transparent 0deg', 'transparent ' + (180 - span) + 'deg'];
    var pushArc = function (end) {
      var start = end - span;
      for (var i = 0; i < colors.length; i++) {
        var t = (i + 1) / colors.length;
        var alpha = Math.round((0.12 + 0.88 * t * t) * 100);
        out.push('color-mix(in srgb, ' + colors[i] + ' ' + alpha + '%, transparent) ' + (start + span * t).toFixed(2) + 'deg');
      }
    };
    pushArc(180);
    out.push('transparent 180.01deg', 'transparent ' + (360 - span) + 'deg');
    pushArc(360);
    return out.join(',');
  }
  function flowGradient(colors) {
    var palette = colors.slice();
    if (!palette.length) palette = ['#6688ff'];
    if (palette.length === 1) {
      var base = palette[0];
      palette = [base, 'color-mix(in srgb, ' + base + ' 62%, #fff)', base, 'color-mix(in srgb, ' + base + ' 45%, transparent)'];
    }
    var out = [];
    for (var half = 0; half < 2; half++) {
      for (var i = 0; i < palette.length; i++) {
        out.push(palette[i] + ' ' + ((half * palette.length + i) * (50 / palette.length)).toFixed(2) + '%');
      }
    }
    out.push(palette[0] + ' 100%');
    return 'linear-gradient(90deg, ' + out.join(', ') + ')';
  }
  function auroraGradient(colors) {
    var list = colors.length > 0 ? colors : DEFAULT_BUSY;
    var c1 = list[0];
    var c2 = list[1 % list.length];
    var c3 = list[2 % list.length];
    var c4 = list[3 % list.length];
    return 'linear-gradient(105deg, ' + c1 + ' 0%, ' + c2 + ' 12.5%, ' + c3 + ' 25%, ' + c4 + ' 37.5%, ' + c1 + ' 50%, ' + c2 + ' 62.5%, ' + c3 + ' 75%, ' + c4 + ' 87.5%, ' + c1 + ' 100%)';
  }
  function motionStops(style, colors) {
    if (style === 'twin') return twinStops(colors);
    return cometStops(colors);
  }
  function normalizeMotionStyle(value) { return MOTION_STYLES.indexOf(value) >= 0 ? value : 'classic'; }
  function legacyMotionFields(style) {
    if (style === 'twin') return { s: 'comet', x: 'twin' };
    if (style === 'rainbow') return { s: 'classic', x: 'rainbow' };
    if (style === 'aurora') return { s: 'classic', x: 'aurora' };
    return { s: style };
  }
  function normalizeHex(input) {
    if (typeof input !== 'string') return '';
    var value = input.trim().toLowerCase();
    if (value.charAt(0) === '#') value = value.slice(1);
    if (/^[0-9a-f]{3}$/.test(value)) value = value.split('').map(function (ch) { return ch + ch; }).join('');
    return /^[0-9a-f]{6}$/.test(value) ? '#' + value : '';
  }
  function normalizeColors(value) {
    if (!Array.isArray(value) || value.length > 7) return null;
    var out = [];
    for (var i = 0; i < value.length; i++) {
      if (typeof value[i] !== 'string') return null;
      var hex = normalizeHex(value[i]);
      if (!hex) return null;
      out.push(hex);
    }
    return out;
  }
  function clampNumber(value, min, max, round) {
    return Math.max(min, Math.min(max, Math.round(value * round) / round));
  }
  function encodePayload(payload) {
    var bytes = new TextEncoder().encode(JSON.stringify(payload));
    var binary = '';
    for (var i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return PREFIX + btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function encodeThemeCode() {
    var name = themeName.value.trim().slice(0, 16) || '我的流光';
    var payload = Object.assign({ v: 1, n: name, i: state.idle, b: state.busy, a: state.appearance }, legacyMotionFields(normalizeMotionStyle(state.motionStyle)));
    if (state.colorMode === 'thinking') payload.m = 'thinking';
    return encodePayload(payload);
  }
  function encodeGalleryTheme(theme) {
    var payload = Object.assign({ v: 1, n: theme.label || theme.name, i: theme.idle, b: theme.busy, a: theme.appearance }, legacyMotionFields(normalizeMotionStyle(theme.motionStyle)));
    if (theme.colorMode === 'thinking') payload.m = 'thinking';
    return encodePayload(payload);
  }
  function decodeThemeCode(input) {
    if (typeof input !== 'string' || input.length > 8192) return null;
    var start = input.indexOf(PREFIX);
    var source = input;
    if (start < 0) {
      var hashMatch = input.match(/#theme=([^\s]+)/i);
      if (!hashMatch) return null;
      try { source = decodeURIComponent(hashMatch[1]); } catch (e) { return null; }
      start = source.indexOf(PREFIX);
      if (start < 0) return null;
    }
    var tail = source.slice(start + PREFIX.length).replace(/\s+/g, '');
    var m = tail.match(/^[A-Za-z0-9_-]+/);
    if (!m) return null;
    try {
      var raw = m[0];
      var pad = '='.repeat((4 - raw.length % 4) % 4);
      var binary = atob(raw.replace(/-/g, '+').replace(/_/g, '/') + pad);
      var bytes = Uint8Array.from(binary, function (ch) { return ch.charCodeAt(0); });
      var data = JSON.parse(new TextDecoder().decode(bytes));
      if (!data || typeof data !== 'object' || Array.isArray(data) || data.v !== 1) return null;
      var name = typeof data.n === 'string' ? data.n.trim().slice(0, 16) : '';
      var idle = normalizeColors(data.i);
      var busy = normalizeColors(data.b);
      if (!name || idle === null || busy === null) return null;
      if (data.s !== undefined && MOTION_STYLES.indexOf(data.s) < 0) return null;
      if (data.x !== undefined && data.x !== 'twin' && data.x !== 'rainbow' && data.x !== 'aurora') return null;
      if (data.m !== undefined && data.m !== 'custom' && data.m !== 'thinking') return null;
      var appearance = Object.assign({}, DEFAULTS);
      if (data.a !== undefined) {
        if (!data.a || typeof data.a !== 'object' || Array.isArray(data.a)) return null;
        var a = data.a;
        var nums = ['glowOpacity', 'glowSideSize', 'glowSideLength', 'glowVerticalSize', 'glowVerticalLength', 'glassOpacity', 'glassBlur', 'glassSaturation'];
        for (var j = 0; j < nums.length; j++) if (typeof a[nums[j]] !== 'number' || !Number.isFinite(a[nums[j]])) return null;
        if (typeof a.glass !== 'boolean' || (a.glowGeometryMode !== 'linked' && a.glowGeometryMode !== 'separate')) return null;
        appearance = {
          glowOpacity: clampNumber(a.glowOpacity, 0, 1, 100), glowSideSize: clampNumber(a.glowSideSize, 0, 100, 1), glowSideLength: clampNumber(a.glowSideLength, 0, 48, 1),
          glowVerticalSize: clampNumber(a.glowVerticalSize, 0, 100, 1), glowVerticalLength: clampNumber(a.glowVerticalLength, 0, 48, 1),
          glowGeometryMode: a.glowGeometryMode, glass: a.glass, glassOpacity: clampNumber(a.glassOpacity, 0, 100, 1),
          glassBlur: clampNumber(a.glassBlur, 0, 40, 1), glassSaturation: clampNumber(a.glassSaturation, 0, 200, 1)
        };
      }
      if (idle.length === 0 && busy.length === 0 && data.a === undefined && data.m !== 'thinking') return null;
      var motionStyle = data.x === 'twin' || data.x === 'rainbow' || data.x === 'aurora' ? data.x : normalizeMotionStyle(data.s);
      return { name: name, idle: idle, busy: busy, appearance: appearance, motionStyle: motionStyle, colorMode: data.m === 'thinking' ? 'thinking' : 'custom' };
    } catch { return null; }
  }

  function paletteOr(colors, fallback) { return colors && colors.length ? colors.slice(0, 7) : fallback.slice(); }
  function themeFromHash() {
    var hash = location.hash || '';
    if (hash.indexOf('#theme=') !== 0) return null;
    var raw = hash.slice('#theme='.length);
    try { raw = decodeURIComponent(raw); } catch (e) { return null; }
    return decodeThemeCode(raw);
  }
  function paint() {
    var a = state.appearance;
    var idleRow = $('idleColorRow');
    if (idleRow) idleRow.style.display = state.colorMode === 'thinking' ? 'none' : '';
    var style = normalizeMotionStyle(state.motionStyle);
    var thinking = state.colorMode === 'thinking';
    var effort = EFFORT_LEVELS.filter(function (level) { return level.id === state.effort; })[0] || EFFORT_LEVELS[2];
    var effortRow = $('effortRow');
    if (effortRow) effortRow.style.display = thinking ? '' : 'none';
    if (effortLabel) effortLabel.textContent = effort.label;
    if (effortSwitch) effortSwitch.style.setProperty('--effort-preview-hue', effort.hue);
    if (thinking) beam.style.setProperty('--dsh-beam-thinking-hue', effort.hue);
    else beam.style.removeProperty('--dsh-beam-thinking-hue');
    // Thinking mode ignores custom idle colors and tints only the idle ring with the level hue.
    var idlePalette = thinking
      ? (style === 'classic' ? [effort.hue, 'color-mix(in srgb, ' + effort.hue + ' 72%, #fff)'] : [effort.hue])
      : paletteOr(state.idle, DEFAULT_IDLE);
    var busyPalette = paletteOr(state.busy, DEFAULT_BUSY);
    beam.setAttribute('data-dsh-motion-style', style);
    if (state.flowSpeed && state.flowSpeed !== 'normal') beam.setAttribute('data-dsh-flow-speed', state.flowSpeed);
    else if (typeof beam.removeAttribute === 'function') beam.removeAttribute('data-dsh-flow-speed');
    else beam.setAttribute('data-dsh-flow-speed', 'normal');
    if (style === 'rainbow') {
      beam.style.removeProperty('--dsh-beam-cool-stops');
      beam.style.removeProperty('--dsh-beam-busy-stops');
      beam.style.removeProperty('--dsh-beam-aurora-cool');
      beam.style.removeProperty('--dsh-beam-aurora-busy');
      beam.style.setProperty('--dsh-beam-rainbow-cool', flowGradient(idlePalette));
      beam.style.setProperty('--dsh-beam-rainbow-busy', flowGradient(busyPalette));
    } else if (style === 'aurora') {
      beam.style.removeProperty('--dsh-beam-cool-stops');
      beam.style.removeProperty('--dsh-beam-busy-stops');
      beam.style.removeProperty('--dsh-beam-rainbow-cool');
      beam.style.removeProperty('--dsh-beam-rainbow-busy');
      beam.style.setProperty('--dsh-beam-aurora-cool', auroraGradient(idlePalette));
      beam.style.setProperty('--dsh-beam-aurora-busy', auroraGradient(busyPalette));
    } else {
      beam.style.removeProperty('--dsh-beam-rainbow-cool');
      beam.style.removeProperty('--dsh-beam-rainbow-busy');
      beam.style.removeProperty('--dsh-beam-aurora-cool');
      beam.style.removeProperty('--dsh-beam-aurora-busy');
      beam.style.setProperty('--dsh-beam-cool-stops', style === 'classic' ? classicRingStops(idlePalette) : motionStops(style, idlePalette));
      beam.style.setProperty('--dsh-beam-busy-stops', style === 'classic' ? classicRingStops(busyPalette) : motionStops(style, busyPalette));
    }
    beam.style.setProperty('--dsh-composer-beam-glow-strength', String(a.glowOpacity));
    beam.style.setProperty('--dsh-composer-beam-glow-alpha-x', String(a.glowSideSize / 100));
    beam.style.setProperty('--dsh-composer-beam-glow-fade-x', a.glowSideLength + 'px');
    beam.style.setProperty('--dsh-composer-beam-glow-alpha-y', String(a.glowVerticalSize / 100));
    beam.style.setProperty('--dsh-composer-beam-glow-fade', a.glowVerticalLength + 'px');
    if (a.glass) {
      composer.style.removeProperty('--dsh-beam-glass-filter');
      composer.style.setProperty('--dsh-beam-glass-opacity', a.glassOpacity + '%');
      composer.style.setProperty('--dsh-beam-glass-blur', a.glassBlur + 'px');
      composer.style.setProperty('--dsh-beam-glass-saturation', a.glassSaturation + '%');
      composer.style.setProperty('--dsh-beam-glass-sheen', '1');
    } else {
      composer.style.setProperty('--dsh-beam-glass-filter', 'none');
      composer.style.setProperty('--dsh-beam-glass-opacity', '100%');
      composer.style.setProperty('--dsh-beam-glass-sheen', '0');
    }
    themeCode.value = encodeThemeCode();
    try { window.history.replaceState(null, '', '#theme=' + encodeURIComponent(themeCode.value)); } catch (e) { /* file:// or sandboxed frame */ }
    var buttons = presetButtons.querySelectorAll('button');
    for (var i = 0; i < buttons.length; i++) {
      var active = buttons[i].getAttribute('data-preset') === state.preset;
      buttons[i].classList.toggle('is-active', active);
      buttons[i].setAttribute('aria-pressed', active ? 'true' : 'false');
    }
    [['motionClassic', 'classic'], ['motionComet', 'comet'], ['motionTwin', 'twin'], ['motionRainbow', 'rainbow'], ['motionAurora', 'aurora']].forEach(function (pair) {
      var button = $(pair[0]);
      if (!button) return;
      var active = style === pair[1];
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    [['speedSlow', 'slow'], ['speedNormal', 'normal'], ['speedBrisk', 'brisk']].forEach(function (pair) {
      var button = $(pair[0]);
      if (!button) return;
      var active = (state.flowSpeed || 'normal') === pair[1];
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    if (effortChoices) {
      for (var ei = 0; ei < effortChoices.children.length; ei++) {
        var effortButton = effortChoices.children[ei];
        var effortActive = effortButton.getAttribute('data-effort') === effort.id;
        effortButton.classList.toggle('is-active', effortActive);
        effortButton.setAttribute('aria-pressed', effortActive ? 'true' : 'false');
      }
    }
  }
  function renderColors() {
    idleSwatches.replaceChildren(); busySwatches.replaceChildren();
    [[ 'idle', idleSwatches ], [ 'busy', busySwatches ]].forEach(function (pair) {
      var kind = pair[0], wrap = pair[1];
      var colors = paletteOr(state[kind], kind === 'idle' ? DEFAULT_IDLE : DEFAULT_BUSY);
      colors.forEach(function (hex, i) {
        var label = document.createElement('label'); label.className = 'swatch'; label.title = (kind === 'idle' ? '空闲色 ' : '忙碌色 ') + (i + 1);
        var input = document.createElement('input'); input.type = 'color'; input.value = hex; input.setAttribute('aria-label', label.title);
        input.addEventListener('input', function () { state[kind][i] = input.value; state.preset = null; paint(); });
        label.appendChild(input); wrap.appendChild(label);
      });
    });
  }
  function syncSliders() {
    var a = state.appearance;
    $('glowInput').value = a.glowOpacity; $('glowOut').textContent = a.glowOpacity.toFixed(2);
    $('opacityInput').value = a.glassOpacity; $('opacityOut').textContent = a.glassOpacity + '%';
    $('blurInput').value = a.glassBlur; $('blurOut').textContent = a.glassBlur + 'px';
    $('satInput').value = a.glassSaturation; $('satOut').textContent = a.glassSaturation + '%';
  }
  function applyThemeData(theme) {
    state.preset = null;
    state.name = theme.label || theme.name || '我的流光';
    themeName.value = state.name;
    state.idle = paletteOr(theme.idle, DEFAULT_IDLE);
    state.busy = paletteOr(theme.busy, DEFAULT_BUSY);
    state.appearance = Object.assign({}, DEFAULTS, theme.appearance || {});
    state.motionStyle = normalizeMotionStyle(theme.motionStyle);
    state.colorMode = theme.colorMode === 'thinking' ? 'thinking' : 'custom';
    renderColors(); syncSliders(); paint();
  }
  function applyPreset(id) {
    var preset = PRESETS.filter(function (p) { return p.id === id; })[0];
    if (!preset) return;
    state.preset = id; state.name = preset.label; themeName.value = preset.label;
    state.idle = paletteOr(preset.idle, DEFAULT_IDLE); state.busy = paletteOr(preset.busy, DEFAULT_BUSY);
    state.appearance = Object.assign({}, preset.appearance);
    state.colorMode = preset.colorMode === 'thinking' ? 'thinking' : 'custom';
    renderColors(); syncSliders(); paint();
  }
  function readImagePalette(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var image = new Image();
      var done = false;
      function finish(callback, value) {
        if (done) return;
        done = true;
        URL.revokeObjectURL(url);
        callback(value);
      }
      image.onload = function () {
        try {
          var sourceW = image.naturalWidth || image.width, sourceH = image.naturalHeight || image.height;
          if (!sourceW || !sourceH) throw new Error('empty image');
          var scale = Math.min(1, 96 / Math.max(sourceW, sourceH));
          var width = Math.max(1, Math.round(sourceW * scale)), height = Math.max(1, Math.round(sourceH * scale));
          var canvas = document.createElement('canvas');
          canvas.width = width; canvas.height = height;
          var context = canvas.getContext('2d', { willReadFrequently: true });
          context.drawImage(image, 0, 0, width, height);
          var pixels = context.getImageData(0, 0, width, height).data;
          var helper = window.dshBeamPalette;
          var palette = helper && typeof helper.fromPixels === 'function' ? helper.fromPixels(pixels) : null;
          if (!palette || !palette.idle || !palette.busy) throw new Error('no palette');
          finish(resolve, palette);
        } catch (error) { finish(reject, error); }
      };
      image.onerror = function () { finish(reject, new Error('image load failed')); };
      image.src = url;
    });
  }
  function renderEffortChoices() {
    if (!effortChoices) return;
    EFFORT_LEVELS.forEach(function (level) {
      var button = document.createElement('button');
      button.type = 'button'; button.className = 'effort-choice';
      button.setAttribute('data-effort', level.id);
      button.style.setProperty('--effort-hue', level.hue);
      button.textContent = level.label;
      button.addEventListener('click', function () { state.effort = level.id; paint(); });
      effortChoices.appendChild(button);
    });
  }
  function renderPresetButtons() {
    PRESETS.forEach(function (preset) {
      var button = document.createElement('button'); button.type = 'button'; button.className = 'preset-btn'; button.setAttribute('data-preset', preset.id);
      var dotPalette = preset.idle.length ? preset.idle : (preset.busy.length ? preset.busy : DEFAULT_IDLE);
      var dot = document.createElement('span'); dot.className = 'preset-dot'; dot.style.background = 'conic-gradient(from 200deg,' + stops(dotPalette) + ')';
      var label = document.createElement('span'); label.textContent = preset.label;
      button.appendChild(dot); button.appendChild(label); button.addEventListener('click', function () {
        applyPreset(preset.id);
        if (preset.id === 'rainbow' && stage.getAttribute('data-mode') !== 'busy') toast('七彩忙碌配色已载入，点上方「忙碌」预览');
      });
      presetButtons.appendChild(button);
    });
    var shuffleBtn = document.createElement('button');
    shuffleBtn.type = 'button';
    shuffleBtn.className = 'preset-btn preset-btn-shuffle';
    shuffleBtn.textContent = '🎲 灵感配色';
    shuffleBtn.addEventListener('click', function () {
      var hslToHex = function (hue, sat, light) {
        var hNorm = ((hue % 360) + 360) % 360;
        var sNorm = sat / 100; var lNorm = light / 100;
        var c = (1 - Math.abs(2 * lNorm - 1)) * sNorm;
        var x = c * (1 - Math.abs(((hNorm / 60) % 2) - 1));
        var m = lNorm - c / 2;
        var r = 0, g = 0, b = 0;
        if (hNorm < 60) { r = c; g = x; }
        else if (hNorm < 120) { r = x; g = c; }
        else if (hNorm < 180) { g = c; b = x; }
        else if (hNorm < 240) { g = x; b = c; }
        else if (hNorm < 300) { r = x; b = c; }
        else { r = c; b = x; }
        var hex = function (v) { return Math.round((v + m) * 255).toString(16).padStart(2, '0'); };
        return '#' + hex(r) + hex(g) + hex(b);
      };
      var isLight = stage && stage.getAttribute('data-theme') === 'light';
      var baseL = isLight ? 48 : 62;
      var busyL = isLight ? 50 : 64;
      var baseHue = Math.floor(Math.random() * 360);
      var busyHue = (baseHue + 135 + Math.floor(Math.random() * 65)) % 360;
      state.preset = null;
      state.colorMode = 'custom';
      state.idle = [
        hslToHex(baseHue, 74 + Math.floor(Math.random() * 12), baseL + Math.floor(Math.random() * 8)),
        hslToHex(baseHue + 26 + Math.floor(Math.random() * 18), 78 + Math.floor(Math.random() * 10), baseL + 4 + Math.floor(Math.random() * 8)),
      ];
      state.busy = [
        hslToHex(busyHue, 82 + Math.floor(Math.random() * 10), busyL + Math.floor(Math.random() * 8)),
        hslToHex(busyHue + 38 + Math.floor(Math.random() * 22), 84 + Math.floor(Math.random() * 10), busyL + 4 + Math.floor(Math.random() * 7)),
        hslToHex(busyHue + 78 + Math.floor(Math.random() * 28), 80 + Math.floor(Math.random() * 10), busyL + 1 + Math.floor(Math.random() * 8)),
      ];
      renderColors();
      paint();
      toast('已生成一组灵感配色');
    });
    presetButtons.appendChild(shuffleBtn);
  }
  function renderGallery() {
    var grid = $('themeGallery');
    GALLERY.forEach(function (theme) {
      var card = document.createElement('article'); card.className = 'theme-card';
      var top = document.createElement('div'); top.className = 'theme-card-top';
      var swatch = document.createElement('span'); swatch.className = 'theme-card-swatch'; swatch.setAttribute('aria-hidden', 'true');
      swatch.style.backgroundImage = 'conic-gradient(from 210deg,' + stops(theme.idle.concat(theme.busy).slice(0, 8)) + ')';
      var copy = document.createElement('div');
      var title = document.createElement('h3'); title.textContent = theme.label;
      var note = document.createElement('p'); note.textContent = theme.note || '';
      copy.appendChild(title); copy.appendChild(note);
      top.appendChild(swatch); top.appendChild(copy);
      var actions = document.createElement('div'); actions.className = 'theme-card-actions';
      var use = document.createElement('button'); use.type = 'button'; use.className = 'primary'; use.textContent = '用这套';
      use.addEventListener('click', function () { applyThemeData(theme); toast('已载入「' + theme.label + '」'); });
      var share = document.createElement('button'); share.type = 'button'; share.textContent = '复制分享链接';
      share.addEventListener('click', function () {
        var link = location.href.split('#')[0] + '#theme=' + encodeURIComponent(encodeGalleryTheme(theme));
        copyText(link, '分享链接已复制');
      });
      actions.appendChild(use); actions.appendChild(share);
      card.appendChild(top); card.appendChild(actions); grid.appendChild(card);
    });
  }
  function setMode(mode) {
    stage.setAttribute('data-mode', mode);
    beam.setAttribute('data-state', mode);
    if (mode === 'busy') {
      beam.style.setProperty('--dsh-composer-beam-origin', '98deg');
      beam.style.setProperty('--dsh-composer-beam-reveal', '360deg');
    } else {
      beam.style.removeProperty('--dsh-composer-beam-origin');
      beam.style.removeProperty('--dsh-composer-beam-reveal');
    }
    $('modeIdle').classList.toggle('is-active', mode === 'idle'); $('modeBusy').classList.toggle('is-active', mode === 'busy');
    $('modeIdle').setAttribute('aria-pressed', mode === 'idle' ? 'true' : 'false'); $('modeBusy').setAttribute('aria-pressed', mode === 'busy' ? 'true' : 'false');
  }
  function setStageTheme(theme) {
    var light = theme === 'light';
    stage.classList.toggle('theme-light', light);
    stage.setAttribute('data-theme', light ? 'light' : 'dark');
    if ($('themeDark')) {
      $('themeDark').classList.toggle('is-active', !light);
      $('themeDark').setAttribute('aria-pressed', light ? 'false' : 'true');
    }
    if ($('themeLight')) {
      $('themeLight').classList.toggle('is-active', light);
      $('themeLight').setAttribute('aria-pressed', light ? 'true' : 'false');
    }
  }
  function copyText(text, okMessage) {
    function fallback() {
      var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch { ok = false; } ta.remove();
      toast(ok ? okMessage : '复制失败，请手动复制');
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(function () { toast(okMessage); }, fallback);
    } else fallback();
  }

  function playFeedback(kind) {
    beam.removeAttribute('data-dsh-beam-feedback');
    void beam.offsetWidth;
    beam.setAttribute('data-dsh-beam-feedback', kind);
    if (feedbackTimer) clearTimeout(feedbackTimer);
    feedbackTimer = setTimeout(function () { feedbackTimer = 0; beam.removeAttribute('data-dsh-beam-feedback'); }, kind === 'error' ? 1600 : 1400);
  }
  $('playSuccess').addEventListener('click', function () { playFeedback('success'); });
  $('playError').addEventListener('click', function () { playFeedback('error'); });
  var typingDemoTimer = 0;
  if ($('playTyping')) {
    $('playTyping').addEventListener('click', function () {
      if (stage.getAttribute('data-mode') !== 'idle') setMode('idle');
      beam.setAttribute('data-dsh-beam-typing', '1');
      if (typingDemoTimer) clearTimeout(typingDemoTimer);
      typingDemoTimer = setTimeout(function () { typingDemoTimer = 0; beam.removeAttribute('data-dsh-beam-typing'); }, 750);
    });
  }
  [
    ['circadianDawn', '清晨微青', ['#2dd4bf', '#38bdf8']],
    ['circadianDay', '晴日天蓝', ['#4d8cff', '#60a5fa']],
    ['circadianDusk', '黄昏暖琥珀', ['#f59e0b', '#fb7185']],
    ['circadianNight', '深夜靛紫', ['#6366f1', '#a78bfa']],
  ].forEach(function (item) {
    var btn = $(item[0]);
    if (!btn) return;
    btn.addEventListener('click', function () {
      state.preset = null; state.colorMode = 'custom'; state.idle = item[2].slice();
      if (stage.getAttribute('data-mode') !== 'idle') setMode('idle');
      renderColors(); paint();
      toast('已预览昼夜色温：' + item[1]);
    });
  });

  themeName.addEventListener('input', function () { state.preset = null; paint(); });
  if (themeCode) {
    themeCode.addEventListener('click', function () {
      if (typeof themeCode.select === 'function') themeCode.select();
    });
  }
  function handlePaletteFile(file, input) {
    if (!file) return;
    if (file.type && file.type.indexOf('image/') !== 0) { toast('请选择图片文件'); if (input) input.value = ''; return; }
    toast('正在从图片取色…');
    readImagePalette(file).then(function (palette) {
      state.preset = null; state.colorMode = 'custom';
      state.name = (file.name.replace(/\.[^.]+$/, '') || '图片取色').slice(0, 16);
      themeName.value = state.name;
      state.idle = palette.idle.slice(0, 7); state.busy = palette.busy.slice(0, 7);
      renderColors(); syncSliders(); paint();
      toast('已从图片提取配色');
    }, function () {
      toast('没从图片里读到可用的彩色，换一张试试');
    }).then(function () { if (input) input.value = ''; });
  }
  var paletteInput = $('paletteImage');
  if (paletteInput) {
    paletteInput.addEventListener('change', function (event) {
      var input = event.target;
      handlePaletteFile(input.files && input.files[0], input);
    });
    var dropZone = paletteInput.parentElement;
    if (dropZone && typeof dropZone.addEventListener === 'function') {
      dropZone.addEventListener('dragover', function (e) { e.preventDefault(); dropZone.classList.add('is-dragging'); });
      dropZone.addEventListener('dragleave', function () { dropZone.classList.remove('is-dragging'); });
      dropZone.addEventListener('drop', function (e) {
        e.preventDefault();
        dropZone.classList.remove('is-dragging');
        var file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        handlePaletteFile(file, paletteInput);
      });
    }
  }
  $('modeIdle').addEventListener('click', function () { setMode('idle'); });
  $('modeBusy').addEventListener('click', function () { setMode('busy'); });
  if ($('themeDark')) $('themeDark').addEventListener('click', function () { setStageTheme('dark'); });
  if ($('themeLight')) $('themeLight').addEventListener('click', function () { setStageTheme('light'); });
  [['motionClassic', 'classic'], ['motionComet', 'comet'], ['motionTwin', 'twin'], ['motionRainbow', 'rainbow'], ['motionAurora', 'aurora']].forEach(function (pair) {
    var button = $(pair[0]);
    if (!button) return;
    button.addEventListener('click', function () {
      state.motionStyle = pair[1];
      paint();
      if (pair[1] === 'rainbow' && stage.getAttribute('data-mode') !== 'busy') toast('瀑布彩虹：点上方「忙碌」可看完整流动');
    });
  });
  [['speedSlow', 'slow'], ['speedNormal', 'normal'], ['speedBrisk', 'brisk']].forEach(function (pair) {
    var button = $(pair[0]);
    if (!button) return;
    button.addEventListener('click', function () { state.flowSpeed = pair[1]; paint(); });
  });
  [['glowInput','glowOpacity',1],['opacityInput','glassOpacity',1],['blurInput','glassBlur',1],['satInput','glassSaturation',1]].forEach(function (item) {
    $(item[0]).addEventListener('input', function (e) {
      state.appearance[item[1]] = Number(e.target.value); if (item[1] !== 'glowOpacity') state.appearance.glass = true; state.preset = null; syncSliders(); paint();
    });
  });
  $('copyTheme').addEventListener('click', function () { themeCode.value = encodeThemeCode(); copyText(themeCode.value, '主题码已复制，去分享吧'); });
  $('copyThemeLink').addEventListener('click', function () {
    var link = location.href.split('#')[0] + '#theme=' + encodeURIComponent(encodeThemeCode());
    try { window.history.replaceState(null, '', link); } catch (e) { /* ignore restricted history */ }
    copyText(link, '分享链接已复制');
  });
  $('copyInstall').addEventListener('click', function () { copyText('dsh plugin add dsh-composer-beam', '安装命令已复制'); });
  $('applyImport').addEventListener('click', function () {
    var decoded = decodeThemeCode($('importCode').value);
    if (!decoded) { toast('主题码无效或已损坏'); return; }
    applyThemeData(decoded); $('importCode').value = ''; toast('已应用主题码');
  });
  renderEffortChoices(); renderPresetButtons(); renderGallery(); setMode('idle'); setStageTheme('dark');
  var initialTheme = themeFromHash();
  if (initialTheme) { applyThemeData(initialTheme); toast('已载入分享的主题'); }
  else { applyPreset('default'); }
  window.addEventListener('hashchange', function () {
    var shared = themeFromHash();
    if (shared) { applyThemeData(shared); toast('已载入分享的主题'); }
  });
})();