(function (root) {
  'use strict';
  // Pure, local-only helper: turn sampled RGBA pixels into a small idle/busy palette.
  function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
  function rgbToHsl(r, g, b) {
    var max = Math.max(r, g, b), min = Math.min(r, g, b), h = 0, s = 0, l = (max + min) / 2;
    if (max !== min) {
      var d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
    }
    return [h, s, l];
  }
  function hslToHex(h, s, l) {
    h = ((h % 360) + 360) % 360; s = clamp(s, 0, 1); l = clamp(l, 0, 1);
    var c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2;
    var r = 0, g = 0, bl = 0;
    if (h < 60) { r = c; g = x; } else if (h < 120) { r = x; g = c; }
    else if (h < 180) { g = c; bl = x; } else if (h < 240) { g = x; bl = c; }
    else if (h < 300) { r = x; bl = c; } else { r = c; bl = x; }
    function hex(v) { return Math.round((v + m) * 255).toString(16).padStart(2, '0'); }
    return '#' + hex(r) + hex(g) + hex(bl);
  }
  function rgbToHex(r, g, b) { return hslToHex(...rgbToHsl(r, g, b)); }
  function hexToRgb(hex) { var n = parseInt(hex.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }
  function paletteFromPixels(data) {
    if (!data || typeof data.length !== 'number' || data.length < 4) return null;
    var bins = [];
    for (var i = 0; i < 24; i += 1) bins.push({ weight: 0, r: 0, g: 0, b: 0 });
    var sampled = 0;
    for (var j = 0; j + 3 < data.length; j += 4) {
      if (data[j + 3] < 128) continue;
      var r = data[j] / 255, g = data[j + 1] / 255, b = data[j + 2] / 255;
      var hsl = rgbToHsl(r, g, b), h = hsl[0], s = hsl[1], l = hsl[2];
      if (s < 0.1 || l < 0.08 || l > 0.94) continue;
      var bucket = bins[Math.min(23, Math.floor(h / 15))];
      var weight = 0.2 + s * (0.35 + (1 - Math.min(1, Math.abs(l - 0.56) * 1.3)) * 0.65);
      bucket.weight += weight; bucket.r += r * weight; bucket.g += g * weight; bucket.b += b * weight; sampled += 1;
    }
    if (sampled === 0) return null;
    var ranked = bins.filter(function (bin) { return bin.weight > 0; }).map(function (bin) {
      return { weight: bin.weight, r: bin.r / bin.weight, g: bin.g / bin.weight, b: bin.b / bin.weight };
    }).sort(function (a, b2) { return b2.weight - a.weight; });
    var chosen = ranked.slice(0, 8).map(function (entry) { return rgbToHex(entry.r, entry.g, entry.b); });
    while (chosen.length < 8) {
      var base = ranked[chosen.length % ranked.length];
      var baseHsl = rgbToHsl(base.r, base.g, base.b);
      var step = Math.floor(chosen.length / ranked.length);
      var light = step % 2 === 0 ? clamp(baseHsl[2] + 0.14 * (step + 1), 0.18, 0.86) : clamp(baseHsl[2] - 0.12 * (step + 1), 0.18, 0.86);
      chosen.push(hslToHex(baseHsl[0] + step * 18, baseHsl[1] + step * 0.05, light));
    }
    return { idle: chosen.slice(0, 2), busy: chosen.slice(2, 8) };
  }
  root.dshBeamPalette = { fromPixels: paletteFromPixels };
})(typeof window !== 'undefined' ? window : globalThis);
