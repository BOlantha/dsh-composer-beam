// Composer border beam — DSH Web Client plugin.
// Registers a tiny anchor in conversation.input.overlay and attaches a
// pointer-transparent conic-gradient ring to the surrounding composer card.
// Idle: blue ring + blue breathing halo. Busy (the model is working: thinking,
// calling tools, generating): RGB rainbow ring + rainbow halo, crossfaded.
window.__ModuleLoader__.load({
  id: 'dsh-composer-beam',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const CSS = [
      "@property --dsh-composer-beam-angle { syntax: \"<angle>\"; inherits: false; initial-value: 0deg; }",
      "@keyframes dsh-composer-beam-spin { to { --dsh-composer-beam-angle: 360deg; } }",

      "@keyframes dsh-composer-beam-breathe {",
      "  0%, 100% { opacity: 0; transform: scale(0.94); }",
      "  50% { opacity: 1; transform: scale(1.03); }",
      "}",
      "[data-dsh-composer-beam] {",
      "  position: absolute;",
      "  inset: 0;",
      "  z-index: 0;",
      "  border-radius: inherit;",
      "  pointer-events: none;",
      "  --dsh-composer-beam-duration: 9s;",
      "  --dsh-composer-beam-ring-opacity: 0.7;",
      "  --dsh-composer-beam-halo-opacity: 0.3;",
      "  --dsh-composer-beam-fade: 700ms;",
      "}",
      "[data-dsh-composer-beam] > span {",
      "  position: absolute;",
      "  inset: 0;",
      "  border-radius: inherit;",
      "  pointer-events: none;",
      "  transition: opacity var(--dsh-composer-beam-fade) ease;",
      "}",
      "[data-dsh-composer-beam] > span::before {",
      "  content: \"\";",
      "  position: absolute;",
      "  inset: 0;",
      "  box-sizing: border-box;",
      "  border-radius: inherit;",
      "  padding: 1.5px;",
      "  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);",
      "  -webkit-mask-composite: xor;",
      "  mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);",
      "  mask-composite: exclude;",
      "  animation: dsh-composer-beam-spin var(--dsh-composer-beam-duration) linear infinite;",
      "}",
      "[data-dsh-composer-beam] > .dsh-beam-cool { opacity: var(--dsh-composer-beam-ring-opacity); }",
      "[data-dsh-composer-beam] > .dsh-beam-cool::before {",
      "  background: conic-gradient(from var(--dsh-composer-beam-angle, 0deg),",
      "    var(--dsw-alias-state-business-primary, #4176e6) 0deg,",
      "    color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 84%, transparent) 45deg,",
      "    color-mix(in srgb, var(--dsw-alias-trajectory-accent, #3b82f6) 72%, transparent) 90deg,",
      "    color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 58%, transparent) 135deg,",
      "    color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 38%, transparent) 180deg,",
      "    color-mix(in srgb, var(--dsw-alias-trajectory-accent, #3b82f6) 46%, transparent) 225deg,",
      "    color-mix(in srgb, var(--dsw-alias-trajectory-accent, #3b82f6) 66%, transparent) 270deg,",
      "    color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 86%, transparent) 315deg,",
      "    var(--dsw-alias-state-business-primary, #4176e6) 360deg);",
      "}",
      "[data-dsh-composer-beam] > .dsh-beam-rgb { opacity: 0; }",
      "[data-dsh-composer-beam] > .dsh-beam-rgb::before {",
      "  background: conic-gradient(from var(--dsh-composer-beam-angle, 0deg),",
      "    #7b9bff 0deg,",
      "    #9b7bff 60deg,",
      "    #d57bff 120deg,",
      "    #ff8ecb 180deg,",
      "    #ffb38a 240deg,",
      "    #8fe3d0 300deg,",
      "    #7bc8ff 340deg,",
      "    #7b9bff 360deg);",
      "}",
      "[data-dsh-composer-beam]::after {",
      "  content: \"\";",
      "  position: absolute;",
      "  inset: -2px;",
      "  border-radius: inherit;",
      "  pointer-events: none;",
      "  background:",
      "    radial-gradient(40% 44% at 22% 102%, color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 55%, transparent) 0%, transparent 72%),",
      "    radial-gradient(36% 42% at 82% -2%, color-mix(in srgb, var(--dsw-alias-trajectory-accent, #3b82f6) 50%, transparent) 0%, transparent 70%);",
      "  opacity: var(--dsh-composer-beam-halo-opacity);",
      "  filter: blur(9px);",
      "  animation: dsh-composer-beam-breathe 5.5s ease-in-out infinite;",
      "}",
      "[data-dsh-composer-beam] > .dsh-beam-halo { opacity: 0; }",
      "[data-dsh-composer-beam] > .dsh-beam-halo::before {",
      "  content: \"\";",
      "  position: absolute;",
      "  inset: -2px;",
      "  box-sizing: border-box;",
      "  border-radius: inherit;",
      "  padding: 0;",
      "  -webkit-mask: none;",
      "  mask: none;",
      "  background:",
      "    radial-gradient(40% 44% at 22% 102%, color-mix(in srgb, #7b9bff 50%, transparent) 0%, transparent 72%),",
      "    radial-gradient(36% 42% at 82% -2%, color-mix(in srgb, #b07bff 42%, transparent) 0%, transparent 70%),",
      "    radial-gradient(34% 40% at 78% 104%, color-mix(in srgb, #ff8ecb 36%, transparent) 0%, transparent 70%),",
      "    radial-gradient(32% 38% at 20% -4%, color-mix(in srgb, #7bc8ff 44%, transparent) 0%, transparent 70%);",
      "  filter: blur(9px);",
      "  animation: dsh-composer-beam-breathe 5.5s ease-in-out infinite;",
      "}",
      "[data-composer-card]:focus-within [data-dsh-composer-beam] {",
      "  --dsh-composer-beam-ring-opacity: 0.95;",
      "  --dsh-composer-beam-duration: 5.5s;",
      "}",
      "[data-composer-card] [data-dsh-composer-beam][data-state=\"busy\"] {",
      "  --dsh-composer-beam-halo-opacity: 0.3;",
      "  --dsh-composer-beam-duration: 3.2s;",
      "  --dsh-composer-beam-ring-opacity: 0.95;",
      "}",
      "[data-composer-card] [data-dsh-composer-beam][data-state=\"busy\"] > .dsh-beam-cool {",
      "  -webkit-mask-image: conic-gradient(from var(--dsh-composer-beam-origin, 98deg), transparent 0deg, transparent var(--dsh-composer-beam-reveal, 0deg), #000 var(--dsh-composer-beam-reveal, 0deg));",
      "  mask-image: conic-gradient(from var(--dsh-composer-beam-origin, 98deg), transparent 0deg, transparent var(--dsh-composer-beam-reveal, 0deg), #000 var(--dsh-composer-beam-reveal, 0deg));",
      "}",
      "[data-composer-card] [data-dsh-composer-beam][data-state=\"busy\"] > .dsh-beam-rgb {",
      "  opacity: 1;",
      "  -webkit-mask-image: conic-gradient(from var(--dsh-composer-beam-origin, 98deg), #000 0deg, #000 var(--dsh-composer-beam-reveal, 0deg), transparent var(--dsh-composer-beam-reveal, 0deg));",
      "  mask-image: conic-gradient(from var(--dsh-composer-beam-origin, 98deg), #000 0deg, #000 var(--dsh-composer-beam-reveal, 0deg), transparent var(--dsh-composer-beam-reveal, 0deg));",
      "}",
      "[data-composer-card] [data-dsh-composer-beam][data-state=\"leaving\"] > .dsh-beam-cool {",
      "  -webkit-mask-image: conic-gradient(from var(--dsh-composer-beam-origin, 98deg), transparent 0deg, transparent var(--dsh-composer-beam-reveal, 0deg), #000 var(--dsh-composer-beam-reveal, 0deg));",
      "  mask-image: conic-gradient(from var(--dsh-composer-beam-origin, 98deg), transparent 0deg, transparent var(--dsh-composer-beam-reveal, 0deg), #000 var(--dsh-composer-beam-reveal, 0deg));",
      "}",
      "[data-composer-card] [data-dsh-composer-beam][data-state=\"leaving\"] > .dsh-beam-rgb {",
      "  opacity: 1;",
      "  -webkit-mask-image: conic-gradient(from var(--dsh-composer-beam-origin, 98deg), #000 0deg, #000 var(--dsh-composer-beam-reveal, 0deg), transparent var(--dsh-composer-beam-reveal, 0deg));",
      "  mask-image: conic-gradient(from var(--dsh-composer-beam-origin, 98deg), #000 0deg, #000 var(--dsh-composer-beam-reveal, 0deg), transparent var(--dsh-composer-beam-reveal, 0deg));",
      "}",
      "[data-composer-card] [data-dsh-composer-beam][data-state=\"leaving\"] > .dsh-beam-rgb::before { animation-play-state: paused; }",
      "[data-composer-card] [data-dsh-composer-beam][data-state=\"leaving\"]::after { opacity: 0; }",
      "[data-composer-card] [data-dsh-composer-beam][data-state=\"leaving\"] > .dsh-beam-halo { opacity: var(--dsh-composer-beam-halo-opacity); }",
      "[data-composer-card] [data-dsh-composer-beam][data-state=\"starting\"] > .dsh-beam-cool {",
      "  -webkit-mask-image: conic-gradient(from var(--dsh-composer-beam-origin, 98deg), #000 0deg, #000 var(--dsh-composer-beam-reveal, 0deg), transparent var(--dsh-composer-beam-reveal, 0deg));",
      "  mask-image: conic-gradient(from var(--dsh-composer-beam-origin, 98deg), #000 0deg, #000 var(--dsh-composer-beam-reveal, 0deg), transparent var(--dsh-composer-beam-reveal, 0deg));",
      "}",
      "[data-composer-card] [data-dsh-composer-beam][data-state=\"starting\"]::after {",
      "  -webkit-mask-image: conic-gradient(from var(--dsh-composer-beam-origin, 98deg), #000 0deg, #000 var(--dsh-composer-beam-reveal, 0deg), transparent var(--dsh-composer-beam-reveal, 0deg));",
      "  mask-image: conic-gradient(from var(--dsh-composer-beam-origin, 98deg), #000 0deg, #000 var(--dsh-composer-beam-reveal, 0deg), transparent var(--dsh-composer-beam-reveal, 0deg));",
      "}",
      "[data-composer-card] [data-dsh-composer-beam][data-state=\"busy\"]::after { opacity: 0; }",
      "[data-composer-card] [data-dsh-composer-beam][data-state=\"busy\"] > .dsh-beam-halo {",
      "  opacity: var(--dsh-composer-beam-halo-opacity);",
      "  transition: opacity 600ms ease;",
      "}",
      "@media (prefers-reduced-motion: reduce) {",
      "  [data-dsh-composer-beam] > span { transition: none; }",
      "  [data-dsh-composer-beam] > span::before { animation: none; }",
      "  [data-dsh-composer-beam] > span { animation: none; -webkit-mask-image: none; mask-image: none; }",
      "  [data-dsh-composer-beam]::after { animation: none; filter: none; opacity: calc(var(--dsh-composer-beam-halo-opacity) * 0.5); }",
      "  [data-composer-card] [data-dsh-composer-beam][data-state=\"busy\"]::after { opacity: 0; }",
      "  [data-dsh-composer-beam] > .dsh-beam-halo::before { animation: none; filter: none; }",
      "  [data-composer-card] [data-dsh-composer-beam][data-state=\"busy\"] > .dsh-beam-halo { opacity: calc(var(--dsh-composer-beam-halo-opacity) * 0.5); }",
      "  [data-composer-card] [data-dsh-composer-beam][data-state=\"leaving\"] > .dsh-beam-halo { opacity: calc(var(--dsh-composer-beam-halo-opacity) * 0.5); }",
      "  [data-composer-card] [data-dsh-composer-beam][data-state=\"leaving\"]::after { opacity: 0; }",
      "}"
].join('\n');
    const STYLE_ATTR = 'data-dsh-composer-beam-style';

    // Keep the busy (RGB) look up for at least this long once it appears, and
    // bridge short gaps between busy bursts so the colors do not flicker.
    const MIN_VISIBLE = 1800;
    const LINGER = 900;

    function ComposerBeam(props) {
      const running = props.useSession(s => s.running === true);
      const anchorRef = React.useRef(null);
      const syncRef = React.useRef(null);

      React.useEffect(() => {
        const anchor = anchorRef.current;
        if (anchor === null) return;
        const card = anchor.closest('[data-composer-card]');
        if (card === null) return;
        const beam = document.createElement('div');
        beam.setAttribute('data-dsh-composer-beam', '');
        beam.setAttribute('data-state', 'idle');
        beam.setAttribute('aria-hidden', 'true');
        const cool = document.createElement('span');
        cool.className = 'dsh-beam-cool';
        cool.setAttribute('aria-hidden', 'true');
        const rgb = document.createElement('span');
        rgb.className = 'dsh-beam-rgb';
        rgb.setAttribute('aria-hidden', 'true');
        const halo = document.createElement('span');
        halo.className = 'dsh-beam-halo';
        halo.setAttribute('aria-hidden', 'true');
        beam.appendChild(cool);
        beam.appendChild(rgb);
        beam.appendChild(halo);
        const existing = card.querySelector(':scope > [data-dsh-composer-beam]');
        if (existing !== null) existing.remove();
        card.appendChild(beam);

        // Geometry helpers: point on the rounded-rect border at a given arc length,
        // starting at the bottom-right corner and going clockwise (bottom edge first).
        const geometry = () => {
          const w = card.clientWidth;
          const h = card.clientHeight;
          if (w <= 0 || h <= 0) return null;
          const style = getComputedStyle(card);
          let r = parseFloat(style.borderTopLeftRadius);
          if (!Number.isFinite(r)) r = 28;
          r = Math.max(0, Math.min(r, w / 2, h / 2));
          return { w, h, r };
        };
        // Border parametrisation in element-centre coordinates, clockwise:
        // BR arc (from the right edge) → bottom edge → BL arc → left edge →
        // TL arc → top edge → TR arc → right edge. s = 0 is the right-edge end
        // of the bottom-right arc; the corner midpoint sits at c/2.
        const pointAt = (s, w, h, r) => {
          const c = r * Math.PI / 2;
          const bottom = Math.max(0, w - 2 * r);
          const side = Math.max(0, h - 2 * r);
          const total = 4 * c + 2 * bottom + 2 * side;
          let d = ((s % total) + total) % total;
          const arc = (cx, cy, a0, len) => {
            const a = a0 + (r > 0 ? len / r : 0);
            return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
          };
          if (d <= c) return arc(w / 2 - r, h / 2 - r, 0, d);
          d -= c;
          if (d <= bottom) return [w / 2 - r - d, h / 2];
          d -= bottom;
          if (d <= c) return arc(-w / 2 + r, h / 2 - r, Math.PI / 2, d);
          d -= c;
          if (d <= side) return [-w / 2, h / 2 - r - d];
          d -= side;
          if (d <= c) return arc(-w / 2 + r, -h / 2 + r, Math.PI, d);
          d -= c;
          if (d <= bottom) return [-w / 2 + r + d, -h / 2];
          d -= bottom;
          if (d <= c) return arc(w / 2 - r, -h / 2 + r, Math.PI * 1.5, d);
          d -= c;
          return [w / 2, -h / 2 + r + d];
        };
        const angleOf = (pt) => 90 + Math.atan2(pt[1], pt[0]) * 180 / Math.PI;
        const startPoint = (g) => {
          const c = g.r * Math.PI / 2;
          return pointAt(c / 2, g.w, g.h, g.r);
        };
        const originAngleOf = (g) => angleOf(startPoint(g));
        const sweepTotal = (g) => 4 * (g.r * Math.PI / 2)
          + 2 * Math.max(0, g.w - 2 * g.r) + 2 * Math.max(0, g.h - 2 * g.r);
        const setOrigin = () => {
          const g = geometry();
          if (g === null) return;
          beam.style.setProperty('--dsh-composer-beam-origin', originAngleOf(g).toFixed(2) + 'deg');
        };
        setOrigin();
        const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(setOrigin) : null;
        if (resize !== null) resize.observe(card);

        const SWEEP_MS = 500;
        let sweepRaf = 0;
        let reverseToken = 0;
        const setReveal = (deg) => beam.style.setProperty('--dsh-composer-beam-reveal', deg.toFixed(2) + 'deg');
        const currentReveal = () => {
          const raw = beam.style.getPropertyValue('--dsh-composer-beam-reveal');
          const value = parseFloat(raw);
          return Number.isFinite(value) ? value : 0;
        };
        // Animate the reveal wedge between two angles along border arc length so
        // the sweep front moves at constant perimeter speed in either direction.
        const animateReveal = (fromDeg, toDeg, token) => {
          if (sweepRaf !== 0) { cancelAnimationFrame(sweepRaf); sweepRaf = 0; }
          const reduced = typeof window.matchMedia === 'function'
            && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          const g = geometry();
          if (g === null || reduced) { setReveal(toDeg); sweepRaf = 0; return false; }
          const total = sweepTotal(g);
          if (total <= 0) { setReveal(toDeg); sweepRaf = 0; return false; }
          const c = g.r * Math.PI / 2;
          const origin = originAngleOf(g);
          const fromP = fromDeg / 360;
          const toP = toDeg / 360;
          const reverse = toP < fromP;
          let t0 = -1;
          const tick = (ts) => {
            if (token !== reverseToken) { sweepRaf = 0; return; }
            if (t0 < 0) t0 = ts;
            const progress = Math.min(1, (ts - t0) / SWEEP_MS);
            const p = fromP + (toP - fromP) * progress;
            let delta;
            if (p >= 1) delta = 360;
            else if (p <= 0) delta = 0;
            else {
              const s = reverse ? c / 2 + p * total : c / 2 + p * total;
              delta = angleOf(pointAt(s, g.w, g.h, g.r)) - origin;
              delta = (delta % 360 + 360) % 360;
            }
            setReveal(delta);
            if (progress < 1) sweepRaf = requestAnimationFrame(tick);
            else sweepRaf = 0;
          };
          setReveal(fromDeg);
          sweepRaf = requestAnimationFrame(tick);
          return true;
        };
        const startSweep = () => {
          reverseToken += 1;
          animateReveal(currentReveal(), 360, reverseToken);
        };
        const startReverse = (done) => {
          reverseToken += 1;
          const token = reverseToken;
          const animated = animateReveal(currentReveal(), 0, token);
          if (!animated) { done(); return; }
          const watch = () => {
            if (token !== reverseToken) return;
            if (sweepRaf !== 0) { requestAnimationFrame(watch); return; }
            if (currentReveal() <= 0.01) done();
            else requestAnimationFrame(watch);
          };
          requestAnimationFrame(watch);
        };
        let active = false;
        let shownAt = 0;
        let lastSeen = 0;
        let offTimer = 0;
        let leaving = false;
        let pendingBusy = false;
        const finishLeave = () => {
          leaving = false;
          const resume = pendingBusy;
          pendingBusy = false;
          beam.setAttribute('data-state', 'idle');
          setReveal(0);
          if (resume) {
            // The model started working again while the rainbow was retracting.
            // Finish the retract first, then sweep the rainbow back in from the
            // bottom-right corner instead of refilling from mid-border.
            active = true;
            shownAt = performance.now();
            lastSeen = shownAt;
            beam.setAttribute('data-state', 'busy');
            startSweep();
          }
        };
        const applyState = (on) => {
          if (on) {
            leaving = false;
            pendingBusy = false;
            beam.setAttribute('data-state', 'busy');
            startSweep();
            return;
          }
          if (leaving) return;
          leaving = true;
          pendingBusy = false;
          // Stop the rainbow spin so the retract reads as one clean sweep backwards.
          beam.setAttribute('data-state', 'leaving');
          startReverse(finishLeave);
        };
        const sync = (busy) => {
          const now = performance.now();
          if (busy) {
            lastSeen = now;
            if (offTimer !== 0) { clearTimeout(offTimer); offTimer = 0; }
            if (leaving) { pendingBusy = true; return; }
            if (!active) {
              shownAt = now;
              active = true;
              applyState(true);
            }
            return;
          }
          if (leaving) { pendingBusy = false; return; }
          if (!active) return;
          const wait = Math.max(0, MIN_VISIBLE - (now - shownAt), LINGER - (now - lastSeen));
          if (wait <= 0) {
            active = false;
            applyState(false);
            return;
          }
          if (offTimer === 0) {
            offTimer = window.setTimeout(() => { offTimer = 0; sync(false); }, wait);
          }
        };
        syncRef.current = sync;
        sync(running);

        // Startup reveal: when the composer mounts into an idle session, the
        // blue ring and blue halo sweep in clockwise from the bottom-right corner,
        // mirroring the busy sweep. A busy session skips straight to its busy look.
        if (!running && !active) {
          reverseToken += 1;
          const token = reverseToken;
          beam.setAttribute('data-state', 'starting');
          const animated = animateReveal(0, 360, token);
          if (animated) {
            const finishStart = () => {
              if (token !== reverseToken) return;
              if (sweepRaf !== 0) { requestAnimationFrame(finishStart); return; }
              if (beam.getAttribute('data-state') !== 'starting') return;
              beam.setAttribute('data-state', 'idle');
              setReveal(0);
            };
            requestAnimationFrame(finishStart);
          } else {
            beam.setAttribute('data-state', 'idle');
            setReveal(0);
          }
        }

        return () => {
          reverseToken += 1;
          syncRef.current = null;
          if (resize !== null) resize.disconnect();
          if (sweepRaf !== 0) cancelAnimationFrame(sweepRaf);
          if (offTimer !== 0) clearTimeout(offTimer);
          beam.remove();
        };
      }, []);

      React.useEffect(() => {
        if (syncRef.current !== null) syncRef.current(running);
      }, [running]);

      return h('span', { ref: anchorRef, hidden: true, 'aria-hidden': 'true' });
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        ctx.effect(() => {
          const style = document.createElement('style');
          style.setAttribute(STYLE_ATTR, '');
          style.textContent = CSS;
          document.head.appendChild(style);
          return () => style.remove();
        });
        ctx.slots.inject('conversation.input.overlay', () => ctx.slots.register({
          name: 'conversation.input.overlay',
          id: 'dsh-composer-beam',
          order: 100,
        }, ComposerBeam));
      },
    };
  },
});
