(function () {
  'use strict';
  var DEFAULTS = { glowOpacity: 0.3, glowSideSize: 60, glowSideLength: 14, glowVerticalSize: 80, glowVerticalLength: 18, glowGeometryMode: 'separate', glass: true, glassOpacity: 60, glassBlur: 18, glassSaturation: 145 };
  var DEFAULT_IDLE = ['#4176e6', '#3b82f6'];
  var DEFAULT_BUSY = ['#86bcff', '#8fa8ff', '#b08fff', '#cfa0ea', '#eea9c4', '#9fd2f5'];
  var PRESETS = [
    { id: 'default', label: '默认', idle: [], busy: [], appearance: {} },
    { id: 'aurora', label: '极光', idle: ['#3ed6c4', '#6f8cff'], busy: ['#5be0c4', '#59cfe8', '#5daeff', '#7c8aff', '#b07dff', '#e68ccf'], appearance: { glowOpacity: 0.36, glowSideSize: 70, glowSideLength: 16, glowVerticalSize: 84, glowVerticalLength: 18, glassOpacity: 58, glassBlur: 22, glassSaturation: 155 } },
    { id: 'mist', label: '雾蓝', idle: ['#86b8ff', '#a6c8ff'], busy: ['#86bcff', '#91c7ff', '#9fb6ff', '#aec1ff', '#c2d0ff', '#dbe4ff'], appearance: { glowOpacity: 0.26, glowSideSize: 58, glowSideLength: 18, glowVerticalSize: 72, glowVerticalLength: 22, glassOpacity: 52, glassBlur: 26, glassSaturation: 120 } },
    { id: 'dusk', label: '暮紫', idle: ['#b88cff', '#e392d0'], busy: ['#b48cff', '#c38cff', '#d58ff2', '#eb95df', '#ff9bc3', '#ffb08f'], appearance: { glowOpacity: 0.34, glowSideSize: 68, glowSideLength: 16, glowVerticalSize: 80, glowVerticalLength: 20, glassOpacity: 56, glassBlur: 22, glassSaturation: 150 } },
    { id: 'midnight', label: '暗夜', idle: ['#4f5cff', '#8a45ff'], busy: ['#4e6cff', '#5b53ff', '#7976ff', '#a343ef', '#d347c8', '#ff648d'], appearance: { glowOpacity: 0.42, glowSideSize: 74, glowSideLength: 16, glowVerticalSize: 88, glowVerticalLength: 20, glassOpacity: 66, glassBlur: 20, glassSaturation: 140 } }
  ];
  PRESETS.forEach(function (p) { p.appearance = Object.assign({}, DEFAULTS, p.appearance); });
  var PREFIX = 'dsh-beam:v1:';
  var state = { name: '我的流光', idle: [], busy: [], appearance: Object.assign({}, DEFAULTS), preset: 'default' };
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
  var toastTimer = 0;
  var feedbackTimer = 0;
  var successRaf = 0;
  var successTimer = 0;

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
  function encodeThemeCode() {
    var name = themeName.value.trim().slice(0, 16) || '我的流光';
    var payload = { v: 1, n: name, i: state.idle, b: state.busy, a: state.appearance };
    var bytes = new TextEncoder().encode(JSON.stringify(payload));
    var binary = '';
    for (var i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return PREFIX + btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function decodeThemeCode(input) {
    if (typeof input !== 'string' || input.length > 8192) return null;
    var start = input.indexOf(PREFIX);
    if (start < 0) return null;
    var tail = input.slice(start + PREFIX.length).replace(/\s+/g, '');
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
      return { name: name, idle: idle, busy: busy, appearance: appearance };
    } catch { return null; }
  }

  function paletteOr(colors, fallback) { return colors && colors.length ? colors.slice(0, 7) : fallback.slice(); }
  function paint() {
    var a = state.appearance;
    // Drive the exact CSS variables read by the real plugin rules in beam.css.
    beam.style.setProperty('--dsh-beam-cool-stops', stops(paletteOr(state.idle, DEFAULT_IDLE)));
    beam.style.setProperty('--dsh-beam-busy-stops', stops(paletteOr(state.busy, DEFAULT_BUSY)));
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
    var buttons = presetButtons.querySelectorAll('button');
    for (var i = 0; i < buttons.length; i++) {
      var active = buttons[i].getAttribute('data-preset') === state.preset;
      buttons[i].classList.toggle('is-active', active);
      buttons[i].setAttribute('aria-pressed', active ? 'true' : 'false');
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
  function applyPreset(id) {
    var preset = PRESETS.filter(function (p) { return p.id === id; })[0];
    if (!preset) return;
    state.preset = id; state.name = preset.label; themeName.value = preset.label;
    state.idle = paletteOr(preset.idle, DEFAULT_IDLE); state.busy = paletteOr(preset.busy, DEFAULT_BUSY);
    state.appearance = Object.assign({}, preset.appearance);
    renderColors(); syncSliders(); paint();
  }
  function renderPresetButtons() {
    PRESETS.forEach(function (preset) {
      var button = document.createElement('button'); button.type = 'button'; button.className = 'preset-btn'; button.setAttribute('data-preset', preset.id);
      var dot = document.createElement('span'); dot.className = 'preset-dot'; dot.style.background = 'conic-gradient(from 200deg,' + stops(paletteOr(preset.idle, DEFAULT_IDLE)) + ')';
      var label = document.createElement('span'); label.textContent = preset.label;
      button.appendChild(dot); button.appendChild(label); button.addEventListener('click', function () { applyPreset(preset.id); });
      presetButtons.appendChild(button);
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

  function stopSuccessWipe() {
    if (successRaf) { cancelAnimationFrame(successRaf); successRaf = 0; }
    if (successTimer) { clearTimeout(successTimer); successTimer = 0; }
    beam.removeAttribute('data-dsh-beam-feedback');
    beam.removeAttribute('data-dsh-beam-success');
    if (feedbackTimer) { clearTimeout(feedbackTimer); feedbackTimer = 0; }
  }
  function playFeedback() {
    beam.removeAttribute('data-dsh-beam-feedback');
    void beam.offsetWidth;
    beam.setAttribute('data-dsh-beam-feedback', 'error');
    if (feedbackTimer) clearTimeout(feedbackTimer);
    feedbackTimer = setTimeout(function () { feedbackTimer = 0; beam.removeAttribute('data-dsh-beam-feedback'); }, 1600);
  }
  $('playError').addEventListener('click', function () {
    stopSuccessWipe();
    playFeedback();
  });
  $('playSuccess').addEventListener('click', function () {
    stopSuccessWipe();
    setMode('busy');
    beam.setAttribute('data-dsh-beam-success', '');
    successTimer = setTimeout(function () {
      successTimer = 0;
      beam.setAttribute('data-state', 'leaving');
      var start = 0;
      var duration = 1600;
      function tick(now) {
        if (!start) start = now;
        var progress = Math.min(1, (now - start) / duration);
        beam.style.setProperty('--dsh-composer-beam-reveal', ((1 - progress) * 360).toFixed(2) + 'deg');
        if (progress < 1) { successRaf = requestAnimationFrame(tick); return; }
        successRaf = 0;
        setMode('idle');
        successTimer = setTimeout(function () {
          successTimer = 0;
          beam.removeAttribute('data-dsh-beam-success');
        }, 460);
      }
      successRaf = requestAnimationFrame(tick);
    }, 240);
  });

  themeName.addEventListener('input', function () { state.preset = null; paint(); });
  $('modeIdle').addEventListener('click', function () { stopSuccessWipe(); setMode('idle'); });
  $('modeBusy').addEventListener('click', function () { stopSuccessWipe(); setMode('busy'); });
  [['glowInput','glowOpacity',1],['opacityInput','glassOpacity',1],['blurInput','glassBlur',1],['satInput','glassSaturation',1]].forEach(function (item) {
    $(item[0]).addEventListener('input', function (e) {
      state.appearance[item[1]] = Number(e.target.value); if (item[1] !== 'glowOpacity') state.appearance.glass = true; state.preset = null; syncSliders(); paint();
    });
  });
  $('copyTheme').addEventListener('click', function () { themeCode.value = encodeThemeCode(); copyText(themeCode.value, '主题码已复制，去分享吧'); });
  $('copyInstall').addEventListener('click', function () { copyText('dsh plugin add dsh-composer-beam', '安装命令已复制'); });
  $('applyImport').addEventListener('click', function () {
    var decoded = decodeThemeCode($('importCode').value);
    if (!decoded) { toast('主题码无效或已损坏'); return; }
    state.preset = null; state.name = decoded.name; themeName.value = decoded.name;
    state.idle = paletteOr(decoded.idle, DEFAULT_IDLE); state.busy = paletteOr(decoded.busy, DEFAULT_BUSY);
    state.appearance = Object.assign({}, decoded.appearance);
    renderColors(); syncSliders(); paint(); $('importCode').value = ''; toast('已应用主题码');
  });
  renderPresetButtons(); applyPreset('default'); setMode('idle');
})();