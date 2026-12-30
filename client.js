// Composer border beam — DSH Web Client plugin.
// Registers a tiny anchor in conversation.input.overlay and attaches a
// pointer-transparent conic-gradient ring to the surrounding composer card.
// Idle: blue ring + blue breathing halo. Busy (the model is working: thinking,
// calling tools, generating): blue-violet ring + matching halo, crossfaded.
window.__ModuleLoader__.load({
  id: 'dsh-composer-beam',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    let ReactDOM = null;
    try { ReactDOM = require('react-dom'); } catch { /* react-dom is optional */}

    const CSS = [
      "@property --dsh-composer-beam-angle { syntax: \"<angle>\"; inherits: false; initial-value: 0deg; }",
      "@keyframes dsh-composer-beam-spin { to { --dsh-composer-beam-angle: 360deg; } }",

      "[data-dsh-composer-beam] {",
      "  position: absolute;",
      "  inset: 0;",
      "  z-index: 0;",
      "  border-radius: inherit;",
      "  pointer-events: none;",
      "  --dsh-composer-beam-duration: 6.5s;",
      "  --dsh-composer-beam-busy-duration: 2.5s;",
      "  --dsh-composer-beam-ring-opacity: 0.95;",
      "  --dsh-composer-beam-glow-strength: 0.3;",
      "  --dsh-composer-beam-glow-opacity: var(--dsh-composer-beam-glow-strength);",
      "  --dsh-composer-beam-glow-fade: 18px;",
      "  --dsh-composer-beam-glow-fade-x: 14px;",
      "  --dsh-composer-beam-glow-alpha-y: 0.8;",
      "  --dsh-composer-beam-glow-alpha-x: 0.6;",
      "  --dsh-composer-beam-fade: 700ms;",
      "  --dsh-beam-cool-a: var(--dsw-alias-state-business-primary, #4176e6);",
      "  --dsh-beam-cool-b: var(--dsw-alias-trajectory-accent, #3b82f6);",
      "  --dsh-beam-busy-1: #86bcff;",
      "  --dsh-beam-busy-2: #8fa8ff;",
      "  --dsh-beam-busy-3: #b08fff;",
      "  --dsh-beam-busy-4: #cfa0ea;",
      "  --dsh-beam-busy-5: #eea9c4;",
      "  --dsh-beam-busy-6: #9fd2f5;",
      "  --dsh-beam-cool-stops:",
      "    var(--dsh-beam-cool-a) 0deg,",
      "    color-mix(in srgb, var(--dsh-beam-cool-a) 84%, transparent) 45deg,",
      "    color-mix(in srgb, var(--dsh-beam-cool-b) 72%, transparent) 90deg,",
      "    color-mix(in srgb, var(--dsh-beam-cool-a) 58%, transparent) 135deg,",
      "    color-mix(in srgb, var(--dsh-beam-cool-a) 38%, transparent) 180deg,",
      "    color-mix(in srgb, var(--dsh-beam-cool-b) 46%, transparent) 225deg,",
      "    color-mix(in srgb, var(--dsh-beam-cool-b) 66%, transparent) 270deg,",
      "    color-mix(in srgb, var(--dsh-beam-cool-a) 86%, transparent) 315deg,",
      "    var(--dsh-beam-cool-a) 360deg;",
      "  --dsh-beam-busy-stops:",
      "    color-mix(in srgb, var(--dsh-beam-busy-1) 86%, #ffffff) 0deg,",
      "    var(--dsh-beam-busy-2) 55deg,",
      "    color-mix(in srgb, var(--dsh-beam-busy-3) 82%, transparent) 115deg,",
      "    color-mix(in srgb, var(--dsh-beam-busy-4) 56%, transparent) 175deg,",
      "    color-mix(in srgb, var(--dsh-beam-busy-5) 78%, transparent) 235deg,",
      "    color-mix(in srgb, var(--dsh-beam-busy-6) 94%, #ffffff) 300deg,",
      "    color-mix(in srgb, var(--dsh-beam-busy-1) 86%, #ffffff) 360deg;",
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
      "  background: conic-gradient(from var(--dsh-composer-beam-angle, 0deg), var(--dsh-beam-cool-stops));",
      "}",
      "[data-dsh-composer-beam] > .dsh-beam-rgb { opacity: 0; will-change: opacity; }",
      "[data-dsh-composer-beam] > .dsh-beam-rgb::before {",
      "  background: conic-gradient(from var(--dsh-composer-beam-angle, 0deg), var(--dsh-beam-busy-stops));",
      "  animation-duration: var(--dsh-composer-beam-busy-duration);",
      "}",
      // Glow: the ring's own gradient blurred so it is brightest at the
      // border and dissolves before reaching the text. There is one glow layer
      // per ring, each with that ring's fixed spin duration, so it stays
      // phase-locked with its ring. State changes only cross-fade opacity; they
      // never touch animation-duration (which made the highlight jump every
      // time idle and busy swapped).
      // The glow band is a real rounded outline whose border-box conic gradient
      // inherits the card's border-radius and corner-shape (DSH uses
      // superellipse(1.5) for smooth corners), so it follows the exact same
      // curve as the ring on straight edges and corners. Blurring the wrapper
      // without clipping at the beam root produces a soft halo both inward and
      // outward: rectangular masks used to fade out / cut off at corners, and
      // circular radial masks did not match superellipse corners, leaving a gap
      // beside the border.
      "[data-dsh-composer-beam] {",
      "  overflow: visible;",
      "  corner-shape: inherit;",
      "}",
      "[data-dsh-composer-beam] > .dsh-beam-glow {",
      "  opacity: 0;",
      "  overflow: visible;",
      "  border-radius: inherit;",
      "  corner-shape: inherit;",
      "  -webkit-mask-image: none;",
      "  mask-image: none;",
      "  --dsh-beam-glow-fx: var(--dsh-composer-beam-glow-fade-x);",
      "  --dsh-beam-glow-fy: var(--dsh-composer-beam-glow-fade);",
      "  --dsh-beam-glow-ax: var(--dsh-composer-beam-glow-alpha-x);",
      "  --dsh-beam-glow-ay: var(--dsh-composer-beam-glow-alpha-y);",
      "  --dsh-beam-glow-blur: max(4px, calc((var(--dsh-beam-glow-fx) + var(--dsh-beam-glow-fy)) / 2 * 0.34));",
      "  --dsh-beam-glow-gain: 1.7;",
      "  filter: blur(var(--dsh-beam-glow-blur));",
      "  will-change: opacity;",
      "}",
      "[data-dsh-composer-beam] > .dsh-beam-glow::before {",
      "  content: \"\";",
      "  position: absolute;",
      "  inset: 0;",
      "  box-sizing: border-box;",
      "  border-radius: inherit;",
      "  corner-shape: inherit;",
      "  padding: 0;",
      "  border: 0 solid transparent;",
      "  border-width: calc(var(--dsh-beam-glow-fy) * var(--dsh-beam-glow-ay) * 0.38) calc(var(--dsh-beam-glow-fx) * var(--dsh-beam-glow-ax) * 0.38);",
      "  filter: none;",
      "  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);",
      "  -webkit-mask-composite: xor;",
      "  mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);",
      "  mask-composite: exclude;",
      "}",
      "[data-dsh-composer-beam] > .dsh-beam-glow-idle::before {",
      "  background: conic-gradient(from var(--dsh-composer-beam-angle, 0deg), var(--dsh-beam-cool-stops)) border-box;",
      "}",
      "[data-dsh-composer-beam] > .dsh-beam-glow-busy::before {",
      "  background: conic-gradient(from var(--dsh-composer-beam-angle, 0deg), var(--dsh-beam-busy-stops)) border-box;",
      "  animation-duration: var(--dsh-composer-beam-busy-duration);",
      "}",
      "[data-dsh-composer-beam] > .dsh-beam-glow::after {",
      "  content: \"\";",
      "  position: absolute;",
      "  inset: calc(-1 * var(--dsh-beam-glow-oy)) calc(-1 * var(--dsh-beam-glow-ox));",
      "  box-sizing: border-box;",
      "  border-radius: inherit;",
      "  corner-shape: inherit;",
      "  padding: 0;",
      "  border: 0 solid transparent;",
      "  border-width: var(--dsh-beam-glow-oy) var(--dsh-beam-glow-ox);",
      "  filter: none;",
      "  opacity: 0.52;",
      "  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);",
      "  -webkit-mask-composite: xor;",
      "  mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);",
      "  mask-composite: exclude;",
      "  animation: dsh-composer-beam-spin var(--dsh-composer-beam-duration) linear infinite;",
      "}",
      "[data-dsh-composer-beam] > .dsh-beam-glow { --dsh-beam-glow-oy: calc(var(--dsh-beam-glow-fy) * var(--dsh-beam-glow-ay) * 0.36); --dsh-beam-glow-ox: calc(var(--dsh-beam-glow-fx) * var(--dsh-beam-glow-ax) * 0.36); }",
      "[data-dsh-composer-beam] > .dsh-beam-glow-idle::after { background: conic-gradient(from var(--dsh-composer-beam-angle, 0deg), var(--dsh-beam-cool-stops)) border-box; }",
      "[data-dsh-composer-beam] > .dsh-beam-glow-busy::after { background: conic-gradient(from var(--dsh-composer-beam-angle, 0deg), var(--dsh-beam-busy-stops)) border-box; animation-duration: var(--dsh-composer-beam-busy-duration); }",
      // Rainbow fall: horizontal rainbow bands scrolling left to right on a
      // 200%-wide periodic background. The same static backgrounds are kept in
      // reduced-motion / low-motion states; only the scroll animation is dropped.
      "@keyframes dsh-beam-rainbow-flow { from { background-position: 100% 0; } to { background-position: 0% 0; } }",
      ":root[data-dsh-beam-motion-style=\"rainbow\"] [data-dsh-composer-beam] > .dsh-beam-cool::before { background: var(--dsh-beam-rainbow-cool, conic-gradient(from var(--dsh-composer-beam-angle, 0deg), var(--dsh-beam-cool-stops))); background-size: 200% 100%; background-repeat: no-repeat; }",
      ":root[data-dsh-beam-motion-style=\"rainbow\"] [data-dsh-composer-beam] > .dsh-beam-rgb::before { background: var(--dsh-beam-rainbow-busy, conic-gradient(from var(--dsh-composer-beam-angle, 0deg), var(--dsh-beam-busy-stops))); background-size: 200% 100%; background-repeat: no-repeat; }",
      ":root[data-dsh-beam-motion-style=\"rainbow\"] [data-dsh-composer-beam] > .dsh-beam-glow-idle::before { background: var(--dsh-beam-rainbow-cool, conic-gradient(from var(--dsh-composer-beam-angle, 0deg), var(--dsh-beam-cool-stops))) border-box; background-size: 200% 100%; background-repeat: no-repeat; }",
      ":root[data-dsh-beam-motion-style=\"rainbow\"] [data-dsh-composer-beam] > .dsh-beam-glow-idle::after { background: var(--dsh-beam-rainbow-cool, conic-gradient(from var(--dsh-composer-beam-angle, 0deg), var(--dsh-beam-cool-stops))) border-box; background-size: 200% 100%; background-repeat: no-repeat; }",
      ":root[data-dsh-beam-motion-style=\"rainbow\"] [data-dsh-composer-beam] > .dsh-beam-glow-busy::before { background: var(--dsh-beam-rainbow-busy, conic-gradient(from var(--dsh-composer-beam-angle, 0deg), var(--dsh-beam-busy-stops))) border-box; background-size: 200% 100%; background-repeat: no-repeat; }",
      ":root[data-dsh-beam-motion-style=\"rainbow\"] [data-dsh-composer-beam] > .dsh-beam-glow-busy::after { background: var(--dsh-beam-rainbow-busy, conic-gradient(from var(--dsh-composer-beam-angle, 0deg), var(--dsh-beam-busy-stops))) border-box; background-size: 200% 100%; background-repeat: no-repeat; }",
      ":root[data-dsh-beam-motion-style=\"rainbow\"] [data-dsh-beam-msg-marquee]::after { background: var(--dsh-beam-rainbow-cool, conic-gradient(from var(--dsh-composer-beam-angle, 0deg), var(--dsh-beam-cool-stops))); background-size: 200% 100%; background-repeat: no-repeat; }",
      ":root[data-dsh-beam-motion-style=\"rainbow\"] [data-dsh-beam-msg-marquee]::before { background: var(--dsh-beam-rainbow-busy, conic-gradient(from var(--dsh-composer-beam-angle, 0deg), var(--dsh-beam-busy-stops))); background-size: 200% 100%; background-repeat: no-repeat; }",
      "@keyframes dsh-beam-aurora-drift { from { background-position: 100% 0; } to { background-position: 0% 0; } }",
      ":root[data-dsh-beam-motion-style=\"aurora\"] [data-dsh-composer-beam] > .dsh-beam-cool::before { background: var(--dsh-beam-aurora-cool, linear-gradient(105deg, var(--dsh-beam-cool-a), var(--dsh-beam-cool-b), var(--dsh-beam-cool-a))); background-size: 200% 100%; background-repeat: repeat-x; }",
      ":root[data-dsh-beam-motion-style=\"aurora\"] [data-dsh-composer-beam] > .dsh-beam-rgb::before { background: var(--dsh-beam-aurora-busy, linear-gradient(105deg, var(--dsh-beam-busy-1), var(--dsh-beam-busy-3), var(--dsh-beam-busy-5), var(--dsh-beam-busy-1))); background-size: 200% 100%; background-repeat: repeat-x; }",
      ":root[data-dsh-beam-motion-style=\"aurora\"] [data-dsh-composer-beam] > .dsh-beam-glow-idle::before { background: var(--dsh-beam-aurora-cool, linear-gradient(105deg, var(--dsh-beam-cool-a), var(--dsh-beam-cool-b), var(--dsh-beam-cool-a))) border-box; background-size: 200% 100%; background-repeat: repeat-x; }",
      ":root[data-dsh-beam-motion-style=\"aurora\"] [data-dsh-composer-beam] > .dsh-beam-glow-idle::after { background: var(--dsh-beam-aurora-cool, linear-gradient(105deg, var(--dsh-beam-cool-a), var(--dsh-beam-cool-b), var(--dsh-beam-cool-a))) border-box; background-size: 200% 100%; background-repeat: repeat-x; }",
      ":root[data-dsh-beam-motion-style=\"aurora\"] [data-dsh-composer-beam] > .dsh-beam-glow-busy::before { background: var(--dsh-beam-aurora-busy, linear-gradient(105deg, var(--dsh-beam-busy-1), var(--dsh-beam-busy-3), var(--dsh-beam-busy-5), var(--dsh-beam-busy-1))) border-box; background-size: 200% 100%; background-repeat: repeat-x; }",
      ":root[data-dsh-beam-motion-style=\"aurora\"] [data-dsh-composer-beam] > .dsh-beam-glow-busy::after { background: var(--dsh-beam-aurora-busy, linear-gradient(105deg, var(--dsh-beam-busy-1), var(--dsh-beam-busy-3), var(--dsh-beam-busy-5), var(--dsh-beam-busy-1))) border-box; background-size: 200% 100%; background-repeat: repeat-x; }",
      ":root[data-dsh-beam-motion-style=\"aurora\"] [data-dsh-beam-msg-marquee]::after { background: var(--dsh-beam-aurora-cool, linear-gradient(105deg, var(--dsh-beam-cool-a), var(--dsh-beam-cool-b), var(--dsh-beam-cool-a))); background-size: 200% 100%; background-repeat: repeat-x; }",
      ":root[data-dsh-beam-motion-style=\"aurora\"] [data-dsh-beam-msg-marquee]::before { background: var(--dsh-beam-aurora-busy, linear-gradient(105deg, var(--dsh-beam-busy-1), var(--dsh-beam-busy-3), var(--dsh-beam-busy-5), var(--dsh-beam-busy-1))); background-size: 200% 100%; background-repeat: repeat-x; }",
      "@media (prefers-reduced-motion: no-preference) {",
      "  :root[data-dsh-beam-motion-style=\"aurora\"]:not([data-dsh-beam-reduced-motion]) [data-dsh-composer-beam] > .dsh-beam-cool::before,",
      "  :root[data-dsh-beam-motion-style=\"aurora\"]:not([data-dsh-beam-reduced-motion]) [data-dsh-composer-beam] > .dsh-beam-glow-idle::before,",
      "  :root[data-dsh-beam-motion-style=\"aurora\"]:not([data-dsh-beam-reduced-motion]) [data-dsh-composer-beam] > .dsh-beam-glow-idle::after,",
      "  :root[data-dsh-beam-motion-style=\"aurora\"]:not([data-dsh-beam-reduced-motion]) [data-dsh-beam-msg-marquee]::after { animation-name: dsh-beam-aurora-drift; animation-duration: var(--dsh-beam-aurora-idle-duration, 7.5s); animation-timing-function: linear; }",
      "  :root[data-dsh-beam-motion-style=\"aurora\"]:not([data-dsh-beam-reduced-motion]) [data-dsh-composer-beam] > .dsh-beam-rgb::before,",
      "  :root[data-dsh-beam-motion-style=\"aurora\"]:not([data-dsh-beam-reduced-motion]) [data-dsh-composer-beam] > .dsh-beam-glow-busy::before,",
      "  :root[data-dsh-beam-motion-style=\"aurora\"]:not([data-dsh-beam-reduced-motion]) [data-dsh-composer-beam] > .dsh-beam-glow-busy::after,",
      "  :root[data-dsh-beam-motion-style=\"aurora\"]:not([data-dsh-beam-reduced-motion]) [data-dsh-beam-msg-marquee]::before { animation-name: dsh-beam-aurora-drift; animation-duration: var(--dsh-beam-aurora-busy-duration, 4.6s); animation-timing-function: linear; }",
      "  :root[data-dsh-beam-motion-style=\"rainbow\"]:not([data-dsh-beam-reduced-motion]) [data-dsh-composer-beam] > .dsh-beam-cool::before,",
      "  :root[data-dsh-beam-motion-style=\"rainbow\"]:not([data-dsh-beam-reduced-motion]) [data-dsh-composer-beam] > .dsh-beam-rgb::before,",
      "  :root[data-dsh-beam-motion-style=\"rainbow\"]:not([data-dsh-beam-reduced-motion]) [data-dsh-composer-beam] > .dsh-beam-glow::before,",
      "  :root[data-dsh-beam-motion-style=\"rainbow\"]:not([data-dsh-beam-reduced-motion]) [data-dsh-composer-beam] > .dsh-beam-glow::after { animation-name: dsh-beam-rainbow-flow; }",
      "  :root[data-dsh-beam-motion-style=\"rainbow\"]:not([data-dsh-beam-reduced-motion]) [data-dsh-beam-msg-marquee]::after,",
      "  :root[data-dsh-beam-motion-style=\"rainbow\"]:not([data-dsh-beam-reduced-motion]) [data-dsh-beam-msg-marquee]::before { animation-name: dsh-beam-rainbow-flow; }",
      "}",

      // Focus must not change --dsh-composer-beam-duration: a running animation
      // recomputes its progress against the new duration, so the ring visibly
      // jumps to a different angle every time the composer gains or loses focus.
      ":root[data-dsh-beam-flow-speed=\"slow\"] [data-dsh-composer-beam], :root[data-dsh-beam-flow-speed=\"slow\"] [data-dsh-beam-msg-marquee] {",
      "  --dsh-composer-beam-duration: 10s;",
      "  --dsh-composer-beam-busy-duration: 3.8s;",
      "  --dsh-beam-msg-duration: 10s;",
      "  --dsh-beam-msg-busy-duration: 3.8s;",
      "  --dsh-beam-aurora-idle-duration: 11.5s;",
      "  --dsh-beam-aurora-busy-duration: 7s;",
      "}",
      ":root[data-dsh-beam-flow-speed=\"brisk\"] [data-dsh-composer-beam], :root[data-dsh-beam-flow-speed=\"brisk\"] [data-dsh-beam-msg-marquee] {",
      "  --dsh-composer-beam-duration: 4.6s;",
      "  --dsh-composer-beam-busy-duration: 1.8s;",
      "  --dsh-beam-msg-duration: 4.6s;",
      "  --dsh-beam-msg-busy-duration: 1.8s;",
      "  --dsh-beam-aurora-idle-duration: 5.4s;",
      "  --dsh-beam-aurora-busy-duration: 3.3s;",
      "}",
      "[data-composer-card]:focus-within [data-dsh-composer-beam] {",
      "  --dsh-composer-beam-ring-opacity: 0.95;",
      "}",
      "[data-composer-card]:focus-within [data-dsh-composer-beam] > .dsh-beam-glow {",
      "  --dsh-beam-glow-gain: 1.95;",
      "}",
      "body:not([data-ds-dark-theme]) [data-composer-card]:focus-within [data-dsh-composer-beam] > .dsh-beam-glow {",
      "  --dsh-beam-glow-gain: 1.38;",
      "}",
      "@media (prefers-reduced-motion: no-preference) {",
      "  :root:not([data-dsh-beam-reduced-motion]):not([data-dsh-beam-low-performance]) [data-composer-card] [data-dsh-composer-beam][data-state=\"idle\"] > .dsh-beam-glow-idle,",
      "  :root:not([data-dsh-beam-reduced-motion]):not([data-dsh-beam-low-performance]) [data-composer-card] [data-dsh-composer-beam][data-state=\"idle\"] > .dsh-beam-cool {",
      "    transition: opacity 600ms ease, filter 220ms cubic-bezier(0.22, 1, 0.36, 1);",
      "  }",
      "  :root[data-dsh-beam-typing-pulse]:not([data-dsh-beam-reduced-motion]):not([data-dsh-beam-low-performance]) [data-composer-card] [data-dsh-composer-beam][data-state=\"idle\"][data-dsh-beam-typing=\"1\"] > .dsh-beam-glow-idle {",
      "    filter: blur(var(--dsh-beam-glow-blur)) brightness(1.09) saturate(1.08);",
      "    transition: opacity 180ms ease, filter 180ms cubic-bezier(0.22, 1, 0.36, 1);",
      "  }",
      "  :root[data-dsh-beam-typing-pulse]:not([data-dsh-beam-reduced-motion]):not([data-dsh-beam-low-performance]) [data-composer-card] [data-dsh-composer-beam][data-state=\"idle\"][data-dsh-beam-typing=\"1\"] > .dsh-beam-cool {",
      "    filter: brightness(1.08) drop-shadow(0 0 2px color-mix(in srgb, var(--dsh-beam-cool-a, #60a5fa) 35%, #ffffff));",
      "    transition: opacity 180ms ease, filter 180ms cubic-bezier(0.22, 1, 0.36, 1);",
      "  }",
      "  :root:not([data-dsh-beam-reduced-motion]):not([data-dsh-beam-low-performance]) [data-composer-card] [data-dsh-composer-beam][data-state=\"idle\"][data-dsh-beam-paste=\"1\"] > .dsh-beam-cool {",
      "    animation: dsh-beam-paste-flash 460ms cubic-bezier(0.22, 1, 0.36, 1) both;",
      "  }",
      "  :root:not([data-dsh-beam-reduced-motion]):not([data-dsh-beam-low-performance]) [data-composer-card] [data-dsh-composer-beam][data-state=\"idle\"][data-dsh-beam-armed=\"1\"] > .dsh-beam-glow-idle {",
      "    filter: blur(var(--dsh-beam-glow-blur)) brightness(1.36) saturate(1.24);",
      "  }",
      "  :root:not([data-dsh-beam-reduced-motion]):not([data-dsh-beam-low-performance]) [data-composer-card] [data-dsh-composer-beam][data-state=\"idle\"][data-dsh-beam-armed=\"1\"] > .dsh-beam-cool {",
      "    filter: brightness(1.24) drop-shadow(0 0 6px color-mix(in srgb, var(--dsh-beam-cool-a, #60a5fa) 72%, #ffffff));",
      "  }",
      "}",
      "@keyframes dsh-beam-paste-flash { 0% { filter: brightness(1) saturate(1); } 32% { filter: brightness(1.45) saturate(1.25); } 100% { filter: brightness(1) saturate(1); } }",
      "[data-composer-card] [data-dsh-composer-beam] {",
      "  transition: opacity 420ms cubic-bezier(0.22, 1, 0.36, 1);",
      "}",
      ":root[data-dsh-beam-window-blurred] [data-composer-card]:not(.dsh-beam-settings-preview-card) [data-dsh-composer-beam][data-state=\"idle\"] {",
      "  opacity: 0.42;",
      "}",
      ":root[data-dsh-beam-window-blurred] [data-composer-card]:not(.dsh-beam-settings-preview-card) [data-dsh-composer-beam][data-state=\"busy\"] {",
      "  opacity: 0.78;",
      "}",
      ":root[data-dsh-beam-window-blurred] [data-composer-card]:not(.dsh-beam-settings-preview-card) [data-dsh-composer-beam][data-state=\"idle\"] > .dsh-beam-cool::before,",
      ":root[data-dsh-beam-window-blurred] [data-composer-card]:not(.dsh-beam-settings-preview-card) [data-dsh-composer-beam][data-state=\"idle\"] > .dsh-beam-glow-idle::before,",
      ":root[data-dsh-beam-window-blurred] [data-composer-card]:not(.dsh-beam-settings-preview-card) [data-dsh-composer-beam][data-state=\"idle\"] > .dsh-beam-glow-idle::after,",
      ":root[data-dsh-beam-window-blurred] [data-dsh-beam-msg-marquee]::before,",
      ":root[data-dsh-beam-window-blurred] [data-dsh-beam-msg-marquee]::after,",
      ":root[data-dsh-beam-window-blurred] [data-queue-dock] > div::after,",
      ":root[data-dsh-beam-window-blurred] .dsh-beam-activity-hint::after,",
      ":root[data-dsh-beam-window-blurred] [data-approval-key] > div::before,",
      ":root[data-dsh-beam-window-blurred] [data-question-key] > section::before,",
      ":root[data-dsh-beam-window-blurred] [data-plan-review-key] > section::before,",
      ":root[data-dsh-beam-window-blurred] [data-testid=\"todo-panel\"]::before,",
      ":root[data-dsh-beam-window-blurred] [data-testid=\"todo-panel\"]::after,",
      ":root[data-dsh-beam-window-blurred] .dsh-beam-effort-trigger-text::after,",
      ":root[data-dsh-beam-window-blurred] [class*=\"triggerEffort\"][data-dsh-effort-level]::after,",
      ":root[data-dsh-beam-window-blurred] [class*=\"triggerCaption\"][data-dsh-effort-level]::after {",
      "  animation-play-state: paused;",
      "}",
      "[data-composer-card] [data-dsh-composer-beam][data-state=\"busy\"] {",
      "  --dsh-composer-beam-ring-opacity: 0.95;",
      "}",
      "@keyframes dsh-beam-edge-spark { 0% { filter: brightness(1); } 35% { filter: brightness(1.22) saturate(1.12); } 100% { filter: brightness(1); } }",
      "[data-composer-card] { transition: box-shadow 520ms cubic-bezier(0.22, 1, 0.36, 1); }",
      "[data-composer-card] [data-dsh-composer-beam][data-state=\"busy\"] > .dsh-beam-cool,",
      "[data-composer-card] [data-dsh-composer-beam][data-state=\"leaving\"] > .dsh-beam-cool {",
      "  -webkit-mask-image: conic-gradient(from var(--dsh-composer-beam-origin, 98deg), transparent 0deg, transparent clamp(0deg, calc(var(--dsh-composer-beam-reveal, 0deg) * 0.54 - 14deg), 180deg), #000 calc(var(--dsh-composer-beam-reveal, 0deg) * 0.5), #000 calc(360deg - var(--dsh-composer-beam-reveal, 0deg) * 0.5), transparent clamp(180deg, calc(360deg - var(--dsh-composer-beam-reveal, 0deg) * 0.54 + 14deg), 360deg), transparent 360deg);",
      "  mask-image: conic-gradient(from var(--dsh-composer-beam-origin, 98deg), transparent 0deg, transparent clamp(0deg, calc(var(--dsh-composer-beam-reveal, 0deg) * 0.54 - 14deg), 180deg), #000 calc(var(--dsh-composer-beam-reveal, 0deg) * 0.5), #000 calc(360deg - var(--dsh-composer-beam-reveal, 0deg) * 0.5), transparent clamp(180deg, calc(360deg - var(--dsh-composer-beam-reveal, 0deg) * 0.54 + 14deg), 360deg), transparent 360deg);",
      "}",
      "[data-composer-card] [data-dsh-composer-beam][data-state=\"busy\"] > .dsh-beam-rgb,",
      "[data-composer-card] [data-dsh-composer-beam][data-state=\"leaving\"] > .dsh-beam-rgb {",
      "  opacity: var(--dsh-composer-beam-ring-opacity);",
      "  -webkit-mask-image: conic-gradient(from var(--dsh-composer-beam-origin, 98deg), #000 0deg, #000 clamp(0deg, calc(var(--dsh-composer-beam-reveal, 0deg) * 0.54 - 14deg), 180deg), transparent calc(var(--dsh-composer-beam-reveal, 0deg) * 0.5), transparent calc(360deg - var(--dsh-composer-beam-reveal, 0deg) * 0.5), #000 clamp(180deg, calc(360deg - var(--dsh-composer-beam-reveal, 0deg) * 0.54 + 14deg), 360deg), #000 360deg);",
      "  mask-image: conic-gradient(from var(--dsh-composer-beam-origin, 98deg), #000 0deg, #000 clamp(0deg, calc(var(--dsh-composer-beam-reveal, 0deg) * 0.54 - 14deg), 180deg), transparent calc(var(--dsh-composer-beam-reveal, 0deg) * 0.5), transparent calc(360deg - var(--dsh-composer-beam-reveal, 0deg) * 0.5), #000 clamp(180deg, calc(360deg - var(--dsh-composer-beam-reveal, 0deg) * 0.54 + 14deg), 360deg), #000 360deg);",
      "}",
      "[data-composer-card] [data-dsh-composer-beam][data-state=\"busy\"] > .dsh-beam-rgb {",
      "  animation: dsh-beam-edge-spark 640ms cubic-bezier(0.22, 1, 0.36, 1) both;",
      "}",
      "[data-composer-card] [data-dsh-composer-beam][data-state=\"busy\"] > .dsh-beam-glow-busy {",
      "  transition: opacity var(--dsh-composer-beam-fade) ease, filter 800ms ease;",
      "}",
      "[data-composer-card] [data-dsh-composer-beam][data-state=\"busy\"][data-dsh-beam-deep=\"1\"] > .dsh-beam-glow-busy {",
      "  filter: blur(var(--dsh-beam-glow-blur)) brightness(1.12) saturate(1.18);",
      "}",
      "[data-composer-card] [data-dsh-composer-beam][data-state=\"busy\"][data-dsh-beam-deep=\"2\"] > .dsh-beam-glow-busy {",
      "  filter: blur(var(--dsh-beam-glow-blur)) brightness(1.22) saturate(1.28);",
      "}",
      "[data-composer-card] [data-dsh-composer-beam][data-state=\"busy\"][data-dsh-beam-deep=\"2\"] > .dsh-beam-rgb {",
      "  filter: brightness(1.24) saturate(1.24) drop-shadow(0 0 8px color-mix(in srgb, var(--dsh-beam-busy-2, #86bcff) 55%, transparent));",
      "}",
      "[data-composer-card] [data-dsh-composer-beam][data-state=\"leaving\"] > .dsh-beam-rgb::before { animation-play-state: paused; }",
      "[data-composer-card] [data-dsh-composer-beam][data-state=\"leaving\"] > .dsh-beam-glow-busy::before, [data-composer-card] [data-dsh-composer-beam][data-state=\"leaving\"] > .dsh-beam-glow-busy::after { animation-play-state: paused; }",
      "[data-composer-card] [data-dsh-composer-beam][data-state=\"starting\"] > .dsh-beam-cool {",
      "  -webkit-mask-image: conic-gradient(from var(--dsh-composer-beam-origin, 98deg), #000 0deg, #000 clamp(0deg, calc(var(--dsh-composer-beam-reveal, 0deg) * 1.08 - 28deg), 360deg), transparent var(--dsh-composer-beam-reveal, 0deg));",
      "  mask-image: conic-gradient(from var(--dsh-composer-beam-origin, 98deg), #000 0deg, #000 clamp(0deg, calc(var(--dsh-composer-beam-reveal, 0deg) * 1.08 - 28deg), 360deg), transparent var(--dsh-composer-beam-reveal, 0deg));",
      "}",
      "[data-composer-card] [data-dsh-composer-beam][data-state=\"idle\"] > .dsh-beam-glow-idle,",
      "[data-composer-card] [data-dsh-composer-beam][data-state=\"busy\"] > .dsh-beam-glow-busy,",
      "[data-composer-card] [data-dsh-composer-beam][data-state=\"leaving\"] > .dsh-beam-glow-busy {",
      "  opacity: min(1, calc(var(--dsh-composer-beam-glow-opacity) * var(--dsh-beam-glow-gain)));",
      "}",
      // Idle prewarm: keep the busy ring and busy halo rasterised at a tiny
      // opacity so the first idle -> busy switch does not have to build their
      // conic gradients, masks and blurs on demand. 0.002 is invisible;
      // will-change keeps the cross-fade on the compositor.
      "[data-composer-card] [data-dsh-composer-beam][data-state=\"idle\"] > .dsh-beam-rgb, [data-composer-card] [data-dsh-composer-beam][data-state=\"starting\"] > .dsh-beam-rgb { opacity: 0.002; }",
      "[data-composer-card] [data-dsh-composer-beam][data-state=\"idle\"] > .dsh-beam-glow-busy, [data-composer-card] [data-dsh-composer-beam][data-state=\"starting\"] > .dsh-beam-glow-busy { opacity: 0.002; }",
      // Hidden layers stay rasterised (prewarm above still works) but stop
      // spinning; their angle animations otherwise repaint conic gradients on
      // every frame even while invisible. Both inner ::before and outward ::after
      // glow layers are included.
      "[data-composer-card] [data-dsh-composer-beam][data-state=\"idle\"] > .dsh-beam-rgb::before, [data-composer-card] [data-dsh-composer-beam][data-state=\"starting\"] > .dsh-beam-rgb::before, [data-composer-card] [data-dsh-composer-beam][data-state=\"idle\"] > .dsh-beam-glow-busy::before, [data-composer-card] [data-dsh-composer-beam][data-state=\"starting\"] > .dsh-beam-glow-busy::before, [data-composer-card] [data-dsh-composer-beam][data-state=\"idle\"] > .dsh-beam-glow-busy::after, [data-composer-card] [data-dsh-composer-beam][data-state=\"starting\"] > .dsh-beam-glow-busy::after, [data-composer-card] [data-dsh-composer-beam][data-state=\"busy\"] > .dsh-beam-cool::before, [data-composer-card] [data-dsh-composer-beam][data-state=\"leaving\"] > .dsh-beam-cool::before, [data-composer-card] [data-dsh-composer-beam][data-state=\"busy\"] > .dsh-beam-glow-idle::before, [data-composer-card] [data-dsh-composer-beam][data-state=\"busy\"] > .dsh-beam-glow-idle::after, [data-composer-card] [data-dsh-composer-beam][data-state=\"leaving\"] > .dsh-beam-glow-idle::before, [data-composer-card] [data-dsh-composer-beam][data-state=\"leaving\"] > .dsh-beam-glow-idle::after { animation-play-state: paused; }",
      "@keyframes dsh-beam-feedback-flash { 0% { opacity: 0; } 14% { opacity: 1; } 52% { opacity: 0.94; } 100% { opacity: 0; } }",
      "@keyframes dsh-beam-feedback-settle { 0% { opacity: 0; } 16% { opacity: 1; } 48% { opacity: 0.92; } 100% { opacity: 0; } }",
      "[data-dsh-composer-beam] > .dsh-beam-feedback { opacity: 0; }",
      "[data-dsh-composer-beam] > .dsh-beam-feedback::before { animation: none; }",
      "[data-dsh-composer-beam] > .dsh-beam-feedback-success { filter: drop-shadow(0 0 6px rgba(52,211,153,0.72)) drop-shadow(0 0 14px rgba(16,185,129,0.34)); }",
      "[data-dsh-composer-beam] > .dsh-beam-feedback-error { filter: drop-shadow(0 0 6px rgba(251,113,133,0.75)) drop-shadow(0 0 14px rgba(225,29,72,0.36)); }",
      "[data-dsh-composer-beam] > .dsh-beam-feedback-success::before { background: conic-gradient(from var(--dsh-composer-beam-angle, 0deg), #10b981 0deg, #34d399 65deg, #a7f3d0 120deg, #34d399 185deg, rgba(16,185,129,0.72) 265deg, #10b981 360deg); }",
      "[data-dsh-composer-beam] > .dsh-beam-feedback-error::before { background: conic-gradient(from var(--dsh-composer-beam-angle, 0deg), #e11d48 0deg, #fb7185 65deg, #fda4af 120deg, #fb923c 185deg, rgba(225,29,72,0.74) 265deg, #e11d48 360deg); }",
      "[data-dsh-composer-beam][data-dsh-beam-feedback=\"success\"] > .dsh-beam-feedback-success { animation: dsh-beam-feedback-settle 1350ms cubic-bezier(0.22, 1, 0.36, 1) both; }",
      "[data-dsh-composer-beam][data-dsh-beam-feedback=\"error\"] > .dsh-beam-feedback-error { animation: dsh-beam-feedback-flash 1450ms cubic-bezier(0.22, 1, 0.36, 1) both; }",
      "[data-dsh-composer-beam][data-dsh-beam-feedback=\"success\"] > .dsh-beam-feedback-success::before { animation: dsh-composer-beam-spin 1350ms cubic-bezier(0.22, 1, 0.36, 1) both; }",
      "[data-dsh-composer-beam][data-dsh-beam-feedback=\"error\"] > .dsh-beam-feedback-error::before { animation: dsh-composer-beam-spin 1450ms cubic-bezier(0.22, 1, 0.36, 1) both; }",
      "@media (prefers-reduced-motion: reduce) {",
      "  [data-dsh-composer-beam] { --dsh-composer-beam-glow-opacity: calc(var(--dsh-composer-beam-glow-strength) * 0.5); }",
      "  [data-dsh-composer-beam] > .dsh-beam-glow { --dsh-beam-glow-gain: 1 !important; }",
      "  [data-dsh-composer-beam] > span { transition: none !important; }",
      "  [data-dsh-composer-beam] > span::before, [data-dsh-composer-beam] > .dsh-beam-glow::after { animation: none; }",
      "  [data-dsh-composer-beam] > .dsh-beam-feedback::before { animation: none !important; }",
      "  [data-dsh-composer-beam] > .dsh-beam-glow-busy { animation: none !important; }",
      "  [data-dsh-composer-beam] > span:not(.dsh-beam-glow) { animation: none !important; -webkit-mask-image: none !important; mask-image: none !important; }",
      "  [data-dsh-composer-beam] > .dsh-beam-feedback { animation: none !important; opacity: 0 !important; }",
      "}",
      // Master switch (default off): hide only the live composer beam/glow.
      // Settings preview cards keep theirs so the switch still has a preview.
      // Kept outside the reduced-motion media query above: the master switch
      // must hide the beam regardless of the OS motion preference.
      //
      // Do not use display:none / visibility:hidden here. Removing them on the
      // first enable forces the browser to rasterise the conic gradients,
      // masks and blurred glow layers on the click frame, which measured as a
      // ~150ms hitch and made the switch feel delayed. Keep the beam painted
      // at 0.002 opacity (the same invisible prewarm trick as the idle busy
      // layer) and pause every animation/transition while off, so enabling it
      // is an instant resume instead of a cold rasterise.
      ":root[data-dsh-beam-composer-off] [data-composer-card]:not(.dsh-beam-settings-preview-card) > [data-dsh-composer-beam] { opacity: 0.002 !important; pointer-events: none !important; }",
      ":root[data-dsh-beam-composer-off] [data-composer-card]:not(.dsh-beam-settings-preview-card) > [data-dsh-composer-beam] > span, :root[data-dsh-beam-composer-off] [data-composer-card]:not(.dsh-beam-settings-preview-card) > [data-dsh-composer-beam] > span::before, :root[data-dsh-beam-composer-off] [data-composer-card]:not(.dsh-beam-settings-preview-card) > [data-dsh-composer-beam] > span::after { animation-play-state: paused !important; transition: none !important; }",
      ".dsh-beam-settings {",
      "  display: flex;",
      "  flex-direction: column;",
      "  gap: 24px;",
      "  width: 100%;",
      "  min-width: 0;",
      "  padding: 8px 0 24px;",
      "  color: var(--dsw-alias-label-primary);",
      "}",
      ".dsh-beam-settings-title {",
      "  margin: 0;",
      "  font-size: 18px;",
      "  line-height: 28px;",
      "  font-weight: 500;",
      "}",
      ".dsh-beam-settings-lede {",
      "  margin: 0;",
      "  color: var(--dsw-alias-label-secondary);",
      "  font-size: 13px;",
      "  line-height: 22px;",
      "}",
      ".dsh-beam-settings-preview-row {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  gap: 12px;",
      "}",
      ".dsh-beam-settings-preview-item {",
      "  display: flex;",
      "  flex: 1 1 180px;",
      "  flex-direction: column;",
      "  gap: 8px;",
      "  min-width: 0;",
      "}",
      ".dsh-beam-settings-preview-card {",
      "  position: relative;",
      "  display: flex;",
      "  align-items: center;",
      "  box-sizing: border-box;",
      "  height: 48px;",
      "  padding: 0 14px;",
      "  border-radius: var(--dsw-radius-panel);",
      "  background: var(--dsw-specific-input-major);",
      "  box-shadow: var(--dsw-elevation-soft);",
      "  overflow: visible;",
      "}",
      ".dsh-beam-settings-preview-text {",
      "  position: relative;",
      "  z-index: 1;",
      "  overflow: hidden;",
      "  color: var(--dsw-alias-label-tertiary);",
      "  font-size: 12px;",
      "  line-height: 18px;",
      "  white-space: nowrap;",
      "  text-overflow: ellipsis;",
      "}",
      ".dsh-beam-settings-preview-label {",
      "  color: var(--dsw-alias-label-secondary);",
      "  font-size: 12px;",
      "  line-height: 18px;",
      "}",
      ".dsh-beam-settings-preview-stack {",
      "  position: sticky;",
      "  top: 0;",
      "  z-index: 6;",
      "  display: flex;",
      "  padding: 10px 0 12px;",
      "  margin: -10px 0 4px;",
      "  background: color-mix(in srgb, var(--dsw-specific-background-primary, #1b1d24) 86%, transparent);",
      "  backdrop-filter: blur(14px) saturate(140%);",
      "  -webkit-backdrop-filter: blur(14px) saturate(140%);",
      "  border-bottom: 1px solid color-mix(in srgb, var(--dsw-alias-border-l1, rgba(255, 255, 255, 0.1)) 65%, transparent);",
      "  flex-direction: column;",
      "  gap: 8px;",
      "}",
      ".dsh-beam-settings-preview-row.is-light-preview {",
      "  padding: 10px;",
      "  border-radius: 12px;",
      "  border: 1px solid rgba(15, 23, 42, 0.08);",
      "  background: #f4f6fb;",
      "}",
      ".dsh-beam-settings-preview-row.is-light-preview .dsh-beam-settings-preview-card {",
      "  background: rgba(255, 255, 255, 0.88) !important;",
      "  box-shadow: 0 8px 24px rgba(24, 36, 68, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.9), inset 0 0 0 1px rgba(255, 255, 255, 0.55) !important;",
      "}",
      ".dsh-beam-settings-preview-row.is-light-preview .dsh-beam-settings-preview-text { color: #64748b; }",
      ".dsh-beam-settings-preview-row.is-light-preview .dsh-beam-settings-preview-label { color: #475569; }",
      ".dsh-beam-settings-preview-row.is-light-preview [data-dsh-composer-beam] {",
      "  --dsh-beam-busy-1: #2f7be8;",
      "  --dsh-beam-busy-2: #4868ef;",
      "  --dsh-beam-busy-3: #7654e6;",
      "  --dsh-beam-busy-4: #b64ccf;",
      "  --dsh-beam-busy-5: #de5689;",
      "  --dsh-beam-busy-6: #2f9fd5;",
      "}",
      ".dsh-beam-settings-preview-row.is-light-preview [data-dsh-composer-beam] > .dsh-beam-glow { --dsh-beam-glow-gain: 1.2; }",
      ".dsh-beam-settings-preview-row.is-dark-preview {",
      "  padding: 10px;",
      "  border-radius: 12px;",
      "  border: 1px solid rgba(255, 255, 255, 0.08);",
      "  background: #141722;",
      "}",
      ".dsh-beam-settings-preview-row.is-dark-preview .dsh-beam-settings-preview-card {",
      "  background: rgba(28, 32, 46, 0.82) !important;",
      "  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.34), inset 0 1px 0 rgba(255, 255, 255, 0.14), inset 0 0 0 1px rgba(255, 255, 255, 0.06) !important;",
      "}",
      ".dsh-beam-settings-preview-row.is-dark-preview .dsh-beam-settings-preview-text { color: #8c96b0; }",
      ".dsh-beam-settings-preview-row.is-dark-preview .dsh-beam-settings-preview-label { color: #a7b1ca; }",
      ".dsh-beam-settings-preview-row.is-dark-preview [data-dsh-composer-beam] {",
      "  --dsh-beam-busy-1: #86bcff;",
      "  --dsh-beam-busy-2: #8fa8ff;",
      "  --dsh-beam-busy-3: #b08fff;",
      "  --dsh-beam-busy-4: #cfa0ea;",
      "  --dsh-beam-busy-5: #eea9c4;",
      "  --dsh-beam-busy-6: #9fd2f5;",
      "}",
      ".dsh-beam-settings-preview-row.is-dark-preview [data-dsh-composer-beam] > .dsh-beam-glow { --dsh-beam-glow-gain: 1.7; }",
      ".dsh-beam-settings-feedback-row {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  align-items: center;",
      "  gap: 8px;",
      "}",
      ".dsh-beam-settings-card {",
      "  min-width: 0;",
      "  padding: 0 16px;",
      "  border: 0.5px solid var(--dsw-alias-settings-card-stroke);",
      "  border-radius: var(--dsw-radius-xl);",
      "  background: var(--dsw-alias-settings-card-fill);",
      "}",
      ".dsh-beam-settings-group {",
      "  border-top: 0.5px solid var(--dsw-alias-border-l2);",
      "}",
      ".dsh-beam-settings-group > summary {",
      "  list-style: none;",
      "  display: flex;",
      "  align-items: center;",
      "  gap: 7px;",
      "  padding: 14px 0;",
      "  font-size: 13px;",
      "  font-weight: 600;",
      "  color: var(--dsw-alias-label-secondary);",
      "  cursor: pointer;",
      "  user-select: none;",
      "}",
      ".dsh-beam-settings-group > summary::-webkit-details-marker { display: none; }",
      ".dsh-beam-settings-group > summary::before {",
      "  content: \"▸\";",
      "  display: inline-block;",
      "  font-size: 11px;",
      "  opacity: 0.72;",
      "  transition: transform 160ms ease;",
      "}",
      ".dsh-beam-settings-group[open] > summary::before { transform: rotate(90deg); }",
      ".dsh-beam-settings-group > summary:hover { color: var(--dsw-alias-label-primary); }",
      ".dsh-beam-settings-group-body > .dsh-beam-settings-row:first-child { padding-top: 4px; }",
      ".dsh-beam-settings-group-body > .dsh-beam-settings-row:last-child { border-bottom: 0; }",
      ".dsh-beam-settings-gallery {",
      "  display: grid;",
      "  grid-template-columns: repeat(auto-fill, minmax(176px, 1fr));",
      "  gap: 8px;",
      "  padding: 6px 0 10px;",
      "}",
      ".dsh-beam-settings-gallery-card {",
      "  display: flex;",
      "  align-items: center;",
      "  gap: 10px;",
      "  padding: 8px 10px;",
      "  border-radius: 10px;",
      "  border: 1px solid color-mix(in srgb, var(--dsw-alias-border-l1, rgba(255, 255, 255, 0.1)) 80%, transparent);",
      "  background: color-mix(in srgb, var(--dsw-specific-input-major, rgba(255, 255, 255, 0.04)) 72%, transparent);",
      "  color: var(--dsw-alias-label-primary);",
      "  text-align: left;",
      "  cursor: pointer;",
      "  transition: border-color 160ms ease, background 160ms ease, transform 160ms ease;",
      "}",
      ".dsh-beam-settings-gallery-card:hover:not(:disabled) {",
      "  border-color: var(--dsw-alias-state-business-primary, #6ea8fe);",
      "  background: color-mix(in srgb, var(--dsw-specific-input-major, rgba(255, 255, 255, 0.08)) 96%, transparent);",
      "  transform: translateY(-1px);",
      "}",
      ".dsh-beam-settings-gallery-swatch {",
      "  flex: 0 0 24px;",
      "  width: 24px;",
      "  height: 24px;",
      "  border-radius: 999px;",
      "  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.16);",
      "}",
      ".dsh-beam-settings-gallery-meta {",
      "  display: flex;",
      "  flex-direction: column;",
      "  min-width: 0;",
      "  gap: 2px;",
      "}",
      ".dsh-beam-settings-gallery-title {",
      "  font-size: 12px;",
      "  font-weight: 500;",
      "  line-height: 16px;",
      "  white-space: nowrap;",
      "  overflow: hidden;",
      "  text-overflow: ellipsis;",
      "}",
      ".dsh-beam-settings-gallery-note {",
      "  font-size: 11px;",
      "  line-height: 15px;",
      "  color: var(--dsw-alias-label-secondary);",
      "  white-space: nowrap;",
      "  overflow: hidden;",
      "  text-overflow: ellipsis;",
      "}",
      ".dsh-beam-settings-row {",
      "  display: flex;",
      "  align-items: center;",
      "  justify-content: space-between;",
      "  gap: 24px;",
      "  padding: 16px 0;",
      "  border-bottom: 0.5px solid var(--dsw-alias-border-l2);",
      "}",
      ".dsh-beam-settings-row:last-child { border-bottom: none; }",
      ".dsh-beam-settings-copy { min-width: 0; }",
      ".dsh-beam-settings-label {",
      "  display: block;",
      "  font-size: 14px;",
      "  line-height: 20px;",
      "}",
      ".dsh-beam-settings-controls {",
      "  display: flex;",
      "  flex: none;",
      "  align-items: center;",
      "  gap: 8px;",
      "}",
      ".dsh-beam-settings-swatch {",
      "  width: 32px;",
      "  height: 32px;",
      "  padding: 0;",
      "  border: 0.5px solid var(--dsw-alias-border-l3);",
      "  border-radius: 8px;",
      "  background: transparent;",
      "  cursor: pointer;",
      "  -webkit-appearance: none;",
      "  appearance: none;",
      "}",
      ".dsh-beam-settings-swatch::-webkit-color-swatch-wrapper { padding: 0; }",
      ".dsh-beam-settings-slot {",
      "  position: relative;",
      "  display: flex;",
      "}",
      ".dsh-beam-settings-slot .dsh-beam-settings-remove {",
      "  position: absolute;",
      "  top: -6px;",
      "  right: -6px;",
      "  opacity: 0;",
      "  pointer-events: none;",
      "  transition: opacity 120ms ease;",
      "}",
      // Reveal the remove button only while the swatch or the button is hovered,
      // or when the button itself holds keyboard focus.
      ".dsh-beam-settings-slot:hover .dsh-beam-settings-remove,",
      ".dsh-beam-settings-slot:focus-within .dsh-beam-settings-remove {",
      "  opacity: 1;",
      "  pointer-events: auto;",
      "}",
      ".dsh-beam-settings-colors {",
      "  display: flex;",
      "  align-items: center;",
      "  gap: 8px;",
      "}",
      ".dsh-beam-settings-add {",
      "  display: flex;",
      "  align-items: center;",
      "  justify-content: center;",
      "  box-sizing: border-box;",
      "  width: 32px;",
      "  height: 32px;",
      "  padding: 0;",
      "  border: 0.5px dashed var(--dsw-alias-border-l3);",
      "  border-radius: 8px;",
      "  background: transparent;",
      "  color: var(--dsw-alias-label-secondary);",
      "  font-size: 18px;",
      "  line-height: 1;",
      "  cursor: pointer;",
      "}",
      ".dsh-beam-settings-add:not(:disabled):hover {",
      "  border-color: var(--dsw-alias-state-business-primary);",
      "  color: var(--dsw-alias-state-business-primary);",
      "  background: var(--dsw-alias-interactive-bg-hover);",
      "}",
      ".dsh-beam-settings-add:disabled { opacity: 0.4; cursor: default; }",
      ".dsh-beam-settings-remove {",
      "  display: flex;",
      "  align-items: center;",
      "  justify-content: center;",
      "  width: 18px;",
      "  height: 18px;",
      "  padding: 0;",
      "  border: 0;",
      "  border-radius: 50%;",
      "  background: transparent;",
      "  color: var(--dsw-alias-state-error-primary, #e5484d);",
      "  line-height: 1;",
      "  cursor: pointer;",
      "}",
      ".dsh-beam-settings-remove > svg {",
      "  width: 13px;",
      "  height: 13px;",
      "  fill: none;",
      "  stroke: currentColor;",
      "  stroke-width: 1.8;",
      "  stroke-linecap: round;",
      "  stroke-linejoin: round;",
      "}",
      ".dsh-beam-settings-remove:not(:disabled):hover {",
      "  color: var(--dsw-alias-state-error-primary, #e5484d);",
      "  background: var(--dsw-alias-interactive-bg-hover);",
      "}",
      ".dsh-beam-settings-remove:disabled { cursor: default; }",
      ".dsh-beam-settings-swatch::-webkit-color-swatch { border: none; border-radius: 6px; }",
      ".dsh-beam-settings-swatch:disabled { opacity: 0.5; cursor: default; }",
      ".dsh-beam-settings-hex {",
      "  box-sizing: border-box;",
      "  width: 92px;",
      "  height: 32px;",
      "  padding: 0 10px;",
      "  border: 0.5px solid var(--dsw-alias-border-l3);",
      "  border-radius: 8px;",
      "  background: transparent;",
      "  color: var(--dsw-alias-label-primary);",
      "  font-family: ui-monospace, SFMono-Regular, Consolas, monospace;",
      "  font-size: 12px;",
      "  outline: none;",
      "}",
      ".dsh-beam-settings-hex::placeholder { color: var(--dsw-alias-label-tertiary); }",
      ".dsh-beam-settings-hex:focus-visible {",
      "  border-color: var(--dsw-alias-state-business-primary);",
      "  box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-state-business-primary) 25%, transparent);",
      "}",
      ".dsh-beam-settings-hex:disabled { opacity: 0.5; cursor: default; }",
      ".dsh-beam-settings-theme-panel { display: flex; flex-direction: column; gap: 8px; padding: 0 0 16px; }",
      ".dsh-beam-settings-theme-code { box-sizing: border-box; width: 100%; min-height: 62px; padding: 8px 10px; border: 0.5px solid var(--dsw-alias-border-l3); border-radius: 8px; background: transparent; color: var(--dsw-alias-label-primary); font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 11px; line-height: 16px; resize: vertical; outline: none; }",
      ".dsh-beam-settings-theme-code:focus-visible { border-color: var(--dsw-alias-state-business-primary); box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-state-business-primary) 25%, transparent); }",
      ".dsh-beam-settings-theme-code:disabled { opacity: 0.5; cursor: default; }",
      ".dsh-beam-settings-theme-actions { display: flex; justify-content: flex-end; gap: 8px; }",
      ".dsh-beam-settings-reset {",
      "  height: 32px;",
      "  padding: 0 10px;",
      "  border: 0.5px solid var(--dsw-alias-border-l3);",
      "  border-radius: 8px;",
      "  background: transparent;",
      "  color: var(--dsw-alias-label-secondary);",
      "  font-family: inherit;",
      "  font-size: 12px;",
      "  line-height: 18px;",
      "  cursor: pointer;",
      "}",
      ".dsh-beam-settings-reset:not(:disabled):hover { background: var(--dsw-alias-interactive-bg-hover); }",
      ".dsh-beam-settings-reset:disabled { opacity: 0.45; cursor: default; }",
      ".dsh-beam-settings-switch {",
      "  position: relative;",
      "  display: inline-flex;",
      "  flex: none;",
      "  align-items: center;",
      "  width: 40px;",
      "  height: 24px;",
      "  padding: 0;",
      "  border: 0;",
      "  border-radius: 12px;",
      "  background: var(--dsw-alias-border-l3, #4a4a52);",
      "  cursor: pointer;",
      "  transition: background 160ms ease;",
      "}",
      ".dsh-beam-settings-switch::after {",
      "  content: \"\";",
      "  position: absolute;",
      "  top: 3px;",
      "  left: 3px;",
      "  width: 18px;",
      "  height: 18px;",
      "  border-radius: 50%;",
      "  background: #fff;",
      "  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.35);",
      "  transition: transform 160ms ease;",
      "}",
      ".dsh-beam-settings-switch[aria-checked=\"true\"] {",
      "  background: var(--dsw-alias-state-business-primary, #4176e6);",
      "}",
      ".dsh-beam-settings-switch[aria-checked=\"true\"]::after { transform: translateX(16px); }",
      ".dsh-beam-settings-switch:disabled { opacity: 0.45; cursor: default; }",
      ".dsh-beam-settings-glow-range { flex: 0 1 200px; width: 200px; min-width: 120px; height: 24px; margin: 0; accent-color: var(--dsw-alias-state-business-primary, #4176e6); cursor: pointer; }",
      ".dsh-beam-settings-glow-range:disabled { opacity: 0.45; cursor: default; }",
      ".dsh-beam-settings-glow-value { flex: none; min-width: 34px; text-align: right; font-variant-numeric: tabular-nums; color: var(--dsw-alias-label-secondary); font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 12px; line-height: 18px; }",
      ".dsh-beam-settings-row.is-disabled .dsh-beam-settings-copy,",
      ".dsh-beam-settings-row.is-disabled .dsh-beam-settings-controls { opacity: 0.45; }",
      ".dsh-beam-settings-presets {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  justify-content: flex-end;",
      "  gap: 8px;",
      "  max-width: 460px;",
      "}",
      ".dsh-beam-settings-preset {",
      "  display: inline-flex;",
      "  align-items: center;",
      "  gap: 6px;",
      "  height: 30px;",
      "  padding: 0 10px 0 6px;",
      "  border: 0.5px solid var(--dsw-alias-border-l3);",
      "  border-radius: 999px;",
      "  background: transparent;",
      "  color: var(--dsw-alias-label-secondary);",
      "  font-family: inherit;",
      "  font-size: 12px;",
      "  line-height: 18px;",
      "  white-space: nowrap;",
      "  cursor: pointer;",
      "  transition: border-color 150ms ease, background-color 150ms ease, color 150ms ease;",
      "}",
      ".dsh-beam-settings-preset-swatch {",
      "  flex: none;",
      "  width: 20px;",
      "  height: 20px;",
      "  border: 0.5px solid color-mix(in srgb, var(--dsw-alias-border-l3) 80%, transparent);",
      "  border-radius: 50%;",
      "}",
      ".dsh-beam-settings-preset.is-active {",
      "  border-color: var(--dsw-alias-state-business-primary, #4176e6);",
      "  background: color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 12%, transparent);",
      "  color: var(--dsw-alias-label-primary);",
      "}",
      "@media (hover: hover) { .dsh-beam-settings-preset:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); } }",
      ".dsh-beam-settings-preset:focus-visible { outline: none; box-shadow: 0 0 0 2px var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary, #4176e6)); }",
      ".dsh-beam-settings-preset:disabled { opacity: 0.4; cursor: default; }",
      ".dsh-beam-settings-preset-label { white-space: nowrap; }",
      ".dsh-beam-settings-preset-wrap {",
      "  display: inline-flex;",
      "  align-items: center;",
      "  gap: 2px;",
      "}",
      ".dsh-beam-settings-preset-remove {",
      "  width: 20px;",
      "  height: 20px;",
      "  padding: 0;",
      "  border: 0;",
      "  border-radius: 50%;",
      "  background: transparent;",
      "  color: var(--dsw-alias-label-tertiary);",
      "  font-size: 14px;",
      "  line-height: 20px;",
      "  cursor: pointer;",
      "}",
      "@media (hover: hover) { .dsh-beam-settings-preset-remove:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); } }",
      ".dsh-beam-settings-preset-remove:disabled { opacity: 0.4; cursor: default; }",
      ".dsh-beam-settings-preset-add {",
      "  height: 30px;",
      "  padding: 0 10px;",
      "  border: 0.5px dashed var(--dsw-alias-border-l3);",
      "  border-radius: 999px;",
      "  background: transparent;",
      "  color: var(--dsw-alias-label-secondary);",
      "  font-family: inherit;",
      "  font-size: 12px;",
      "  line-height: 18px;",
      "  cursor: pointer;",
      "}",
      "@media (hover: hover) { .dsh-beam-settings-preset-add:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); } }",
      ".dsh-beam-settings-preset-add:disabled { opacity: 0.4; cursor: default; }",
      ".dsh-beam-settings-preset-add:focus-visible, .dsh-beam-settings-preset-remove:focus-visible { outline: none; box-shadow: 0 0 0 2px var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary, #4176e6)); }",
      ".dsh-beam-settings-preset-controls { flex-direction: column; align-items: flex-end; gap: 8px; }",
      ".dsh-beam-settings-preset-namer { display: flex; align-items: center; gap: 6px; }",
      ".dsh-beam-settings-preset-name {",
      "  box-sizing: border-box;",
      "  width: 160px;",
      "  height: 30px;",
      "  padding: 0 9px;",
      "  border: 0.5px solid var(--dsw-alias-border-l3);",
      "  border-radius: 8px;",
      "  background: transparent;",
      "  color: var(--dsw-alias-label-primary);",
      "  font-family: inherit;",
      "  font-size: 12px;",
      "  outline: none;",
      "}",
      ".dsh-beam-settings-preset-name:focus-visible { border-color: var(--dsw-alias-state-business-primary); box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-state-business-primary) 25%, transparent); }",
      ".dsh-beam-settings-preset-name::placeholder { color: var(--dsw-alias-label-tertiary); }",
      ".dsh-beam-settings-preset-name:disabled { opacity: 0.45; }",
      ".dsh-beam-settings-preset-manager { display: flex; flex-direction: column; gap: 8px; margin: 0 0 12px; padding: 10px; border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 12px; background: color-mix(in srgb, var(--dsw-alias-bg-layer-2, #232326) 45%, transparent); }",
      ".dsh-beam-settings-preset-manage-row { display: flex; align-items: center; gap: 8px; min-width: 0; }",
      ".dsh-beam-settings-preset-manage-row .dsh-beam-settings-preset-swatch { width: 24px; height: 24px; flex: none; border-radius: 7px; }",
      ".dsh-beam-settings-preset-manage-name { flex: 0 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; line-height: 18px; }",
      ".dsh-beam-settings-preset-manage-meta { flex: 1 1 200px; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-tertiary); font-size: 11px; line-height: 16px; }",
      ".dsh-beam-settings-preset-manage-actions { display: inline-flex; flex: none; align-items: center; gap: 2px; margin-left: auto; }",
      ".dsh-beam-settings-preset-manage-icon { width: 26px; height: 26px; padding: 0; border: 0; border-radius: 6px; background: transparent; color: var(--dsw-alias-label-secondary); font-family: inherit; font-size: 15px; line-height: 26px; text-align: center; cursor: pointer; }",
      "@media (hover: hover) { .dsh-beam-settings-preset-manage-icon:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); } }",
      ".dsh-beam-settings-preset-manage-icon:focus-visible { outline: none; box-shadow: 0 0 0 2px var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary, #4176e6)); }",
      ".dsh-beam-settings-preset-manage-icon:disabled { opacity: 0.4; cursor: default; }",
      ".dsh-beam-settings-preset-manage-input { flex: 1 1 150px; width: auto; min-width: 80px; height: 26px; }",
      "@media (max-width: 767px) { .dsh-beam-settings-preset-manage-row { flex-wrap: wrap; } .dsh-beam-settings-preset-manage-meta { flex-basis: 100%; order: 5; } .dsh-beam-settings-preset-manage-actions { margin-left: 0; } }",
      ".dsh-beam-settings-segment-button:focus-visible { outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary, #4176e6)); outline-offset: 2px; }",
      ".dsh-beam-settings-segment {",
      "  display: inline-flex;",
      "  flex-wrap: wrap;",
      "  padding: 2px;",
      "  gap: 2px;",
      "  border-radius: 10px;",
      "  background: var(--dsw-alias-interactive-bg-hover, rgba(255, 255, 255, 0.06));",
      "}",
      ".dsh-beam-settings-segment-button {",
      "  height: 28px;",
      "  padding: 0 12px;",
      "  border: 0;",
      "  border-radius: 8px;",
      "  background: transparent;",
      "  color: var(--dsw-alias-label-secondary);",
      "  font-family: inherit;",
      "  font-size: 12px;",
      "  line-height: 18px;",
      "  cursor: pointer;",
      "}",
      ".dsh-beam-settings-segment-button.is-active {",
      "  /* Deeper blue (5.39:1 with white), because the lighter primary was only 2.33:1 in dark theme. */",
      "  background: var(--dsw-static-deepseek-600, #4868b2);",
      "  color: #fff;",
      "}",
      ".dsh-beam-settings-segment-button:disabled { opacity: 0.45; cursor: default; }",
      ".dsh-beam-settings-error,",
      ".dsh-beam-settings-muted {",
      "  margin: 0;",
      "  font-size: 12px;",
      "  line-height: 18px;",
      "}",
      ".dsh-beam-settings-error { color: var(--dsw-alias-state-error-primary); }",
      ".dsh-beam-settings-muted { color: var(--dsw-alias-label-tertiary); }",
      ".dsh-beam-settings-notice-row { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px; }",
      ".dsh-beam-settings-undo { padding: 0; border: 0; background: transparent; color: var(--dsw-alias-state-business-primary, #4176e6); font-family: inherit; font-size: 12px; line-height: 18px; text-decoration: underline; text-underline-offset: 2px; cursor: pointer; }",
      ".dsh-beam-settings-undo:focus-visible { outline: none; border-radius: 3px; box-shadow: 0 0 0 2px var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary, #4176e6)); }",
      "@media (hover: hover) { .dsh-beam-settings-undo:hover { text-decoration-thickness: 2px; } }",
      "@media (max-width: 767px) {",
      "  .dsh-beam-settings-row {",
      "    flex-direction: column;",
      "    align-items: stretch;",
      "    gap: 12px;",
      "  }",
      "  .dsh-beam-settings-controls { flex-wrap: wrap; }",
      "  .dsh-beam-settings-hex { flex: 1 1 90px; min-width: 0; }",
      "}",
].join('\n');
    const EFFORT_PANEL_CSS = [
      "[data-composer-card]:has([data-dsh-beam-effort-trigger]) [class*=\"triggerEffort\"], [data-composer-card]:has([data-dsh-beam-effort-trigger]) [class*=\"triggerCaption\"] { display: none !important; }",
      // DSH rc.5 renders conversation.input.right inside standardControls,
      // before the model seat. Pull the effort trigger after the model selector
      // with flex order and match the compact pill size of the inline caption
      // it replaces, so the toolbar stays on one row and 自动审查 is not pushed up.
      "[data-composer-card] [class*=\"standardControls\"] [data-dsh-beam-effort-trigger] { order: 50; height: 24px; padding: 0 5px; gap: 4px; margin-left: 2px; font-size: 11px; line-height: 17px; }",
      "[data-composer-card] [class*=\"standardControls\"] [data-dsh-beam-effort-trigger] .dsh-beam-effort-trigger-dot { width: 5px; height: 5px; }",
      "[data-composer-card] [class*=\"standardControls\"] [data-dsh-beam-effort-trigger] .dsh-beam-effort-trigger-chevron { width: 8px; height: 8px; }",
      // Do not override DSH's [data-model-compact] model display variables.
      // rc.5/0.4.0 measure the real row demand (including this effort trigger)
      // and collapse only the model label to the icon when the expanded row
      // would wrap; forcing the text visible here made the measured compact
      // state a no-op and pushed 自动审查 onto its own line. Letting the host
      // collapse keeps every control on one row at narrow widths and full
      // model text whenever it actually fits.
      "[data-composer-card] [class*=\"row\"]:has(> [class*=\"tools\"]):has([data-dsh-beam-effort-trigger]) { flex-wrap: wrap !important; column-gap: 8px !important; row-gap: 6px !important; padding: 4px 10px 8px !important; }",
      "[data-composer-card] [class*=\"row\"]:has(> [class*=\"tools\"]):has([data-dsh-beam-effort-trigger]) > [class*=\"tools\"] { flex: 0 0 auto !important; gap: 6px !important; }",
      "[data-composer-card]:has([data-dsh-beam-effort-trigger]) [class*=\"trailing\"] { flex: 0 1 auto !important; min-width: 0 !important; }",
      "[data-composer-card]:has([data-dsh-beam-effort-trigger]) [class*=\"standardControls\"] { flex: 0 1 auto !important; min-width: 0 !important; }",
      ".dsh-beam-effort-trigger {",
      "  display: inline-flex;",
      "  align-items: center;",
      "  gap: 5px;",
      "  height: 28px;",
      "  padding: 0 10px;",
      "  box-sizing: border-box;",
      "  flex: none;",
      "  border: 0;",
      "  border-radius: 14px;",
      "  background: transparent;",
      "  color: color-mix(in srgb, var(--dsh-beam-effort-hue, var(--dsw-alias-state-business-primary, #4176e6)) 78%, var(--dsw-alias-label-primary, #fff));",
      "  font-family: var(--dsw-font-family, -apple-system, BlinkMacSystemFont, \"Segoe UI\", \"PingFang SC\", \"Hiragino Sans GB\", \"Microsoft YaHei\", sans-serif);",
      "  font-size: 13px;",
      "  font-weight: 500;",
      "  line-height: 18px;",
      "  white-space: nowrap;",
      "  cursor: pointer;",
      "  outline: none;",
      "  transition: background-color 150ms ease, color 150ms ease, transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1);",
      "}",
      "@media (hover: hover) {",
      "  .dsh-beam-effort-trigger:hover:not(:disabled) {",
      "    background: var(--dsw-alias-interactive-bg-hover, rgba(255, 255, 255, 0.06));",
      "  }",
      "}",
      ".dsh-beam-effort-trigger:active:not(:disabled) { transform: scale(0.96); }",
      ".dsh-beam-effort-trigger[aria-expanded=\"true\"] {",
      "  background: color-mix(in srgb, var(--dsh-beam-effort-hue, var(--dsw-alias-state-business-primary, #4176e6)) 12%, transparent);",
      "}",
      ".dsh-beam-effort-trigger:focus-visible {",
      "  box-shadow: 0 0 0 2px var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary, #4176e6));",
      "}",
      ".dsh-beam-effort-trigger:disabled { opacity: 0.55; cursor: default; }",
      ".dsh-beam-effort-trigger-dot {",
      "  position: relative;",
      "  width: 6px;",
      "  height: 6px;",
      "  flex: none;",
      "  border-radius: 50%;",
      "  background: var(--dsh-beam-effort-hue, #4176e6);",
      "  box-shadow: 0 0 5px color-mix(in srgb, var(--dsh-beam-effort-hue, #4176e6) 55%, transparent);",
      "}",
      ".dsh-beam-effort-trigger-value { color: inherit; font-weight: 500; }",
      ".dsh-beam-effort-trigger-text { position: relative; display: inline-block; white-space: pre; line-height: 18px; }",
      ".dsh-beam-effort-trigger-text::after {",
      "  content: attr(data-dsh-effort-text) / \"\";",
      "  position: absolute;",
      "  inset: 0;",
      "  display: block;",
      "  overflow: hidden;",
      "  line-height: 18px;",
      "  color: var(--dsw-alias-label-shimmer, #fff);",
      "  pointer-events: none;",
      "  user-select: none;",
      "  white-space: pre;",
      "  -webkit-mask-image: linear-gradient(105deg, transparent 0%, transparent 38%, #000 44% 56%, transparent 62%, transparent 100%);",
      "  mask-image: linear-gradient(105deg, transparent 0%, transparent 38%, #000 44% 56%, transparent 62%, transparent 100%);",
      "  -webkit-mask-size: 300% 100%;",
      "  mask-size: 300% 100%;",
      "  -webkit-mask-repeat: no-repeat;",
      "  mask-repeat: no-repeat;",
      "  -webkit-mask-position: 100% 0;",
      "  mask-position: 100% 0;",
      "  animation: dsh-beam-effort-trigger-sweep 3.2s linear infinite;",
      "}",
      "@keyframes dsh-beam-effort-trigger-sweep {",
      "  0% { -webkit-mask-position: 100% 0; mask-position: 100% 0; }",
      "  100% { -webkit-mask-position: 0% 0; mask-position: 0% 0; }",
      "}",
      ".dsh-beam-effort-trigger:disabled .dsh-beam-effort-trigger-text::after { animation: none; display: none; }",
      ".dsh-beam-effort-trigger[aria-expanded=\"true\"] .dsh-beam-effort-trigger-text::after { animation-play-state: paused; }",
      ".dsh-beam-effort-trigger-chevron { width: 12px; height: 12px; flex: none; color: currentColor; opacity: 0.78; transition: transform 120ms ease; }",
      ".dsh-beam-effort-trigger[aria-expanded=\"true\"] .dsh-beam-effort-trigger-chevron { transform: rotate(180deg); }",
      ".dsh-beam-effort-panel {",
      "  position: fixed;",
      "  z-index: 1000;",
      "  width: min(316px, calc(100vw - 16px));",
      "}",
      ".dsh-beam-effort-panel-inner {",
      "  position: relative;",
      "  overflow: hidden;",
      "  box-sizing: border-box;",
      "  display: flex;",
      "  flex-direction: column;",
      "  width: 100%;",
      "  padding: 12px 14px;",
      "  border: 1px solid color-mix(in srgb, var(--dsw-alias-border-l2, rgba(255, 255, 255, 0.12)) 82%, transparent);",
      "  border-radius: 18px;",
      "  background: color-mix(in srgb, var(--dsw-alias-bg-layer-2, #232326) 93%, transparent);",
      "  box-shadow: 0 12px 28px -10px rgba(0, 0, 0, 0.36), 0 3px 10px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.14);",
      "  isolation: isolate;",
      "  color: var(--dsw-alias-label-primary, #f4f4f5);",
      "  font-family: var(--dsw-font-family, -apple-system, BlinkMacSystemFont, \"Segoe UI\", \"PingFang SC\", \"Hiragino Sans GB\", \"Microsoft YaHei\", sans-serif);",
      "  font-size: 12px;",
      "  line-height: 18px;",
      "  animation: dsh-beam-effort-panel-in 200ms cubic-bezier(0.22, 1, 0.36, 1);",
      "}",
      "body:not([data-ds-dark-theme]) .dsh-beam-effort-panel-inner {",
      "  box-shadow: 0 12px 28px -10px rgba(24, 36, 68, 0.14), 0 3px 10px rgba(24, 36, 68, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.78);",
      "}",
      "@keyframes dsh-beam-effort-panel-in {",
      "  from { opacity: 0; transform: translate3d(0, 6px, 0) scale(0.97); }",
      "  to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }",
      "}",
      ".dsh-beam-effort-panel-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px; flex-shrink: 0; }",
      ".dsh-beam-effort-panel-title-group { display: flex; align-items: center; gap: 8px; min-width: 0; }",
      ".dsh-beam-effort-panel-title { font-size: 13px; font-weight: 400; color: var(--dsw-alias-label-secondary, #b6b7bd); opacity: 0.9; white-space: nowrap; }",
      ".dsh-beam-effort-panel-value {",
      "  min-width: 0;",
      "  overflow: hidden;",
      "  color: color-mix(in srgb, var(--dsh-beam-effort-hue, #4176e6) 78%, var(--dsw-alias-label-primary, #fff));",
      "  font-size: 13px;",
      "  font-weight: 500;",
      "  line-height: 20px;",
      "  text-overflow: ellipsis;",
      "  white-space: nowrap;",
      "}",
      ".dsh-beam-effort-panel-budget {",
      "  flex: none;",
      "  padding: 1px 6px;",
      "  border-radius: 999px;",
      "  background: color-mix(in srgb, var(--dsw-alias-label-primary, #fff) 8%, transparent);",
      "  color: var(--dsw-alias-label-secondary, #8b93a1);",
      "  font-family: inherit;",
      "  font-size: 11px;",
      "  font-weight: 400;",
      "  line-height: 16px;",
      "  white-space: nowrap;",
      "  opacity: 0.85;",
      "}",
      ".dsh-beam-effort-telemetry {",
      "  display: grid;",
      "  grid-template-columns: auto minmax(0, 1fr) auto;",
      "  align-items: center;",
      "  gap: 7px;",
      "  min-height: 26px;",
      "  margin: 0 0 6px;",
      "  padding: 2px 6px 2px 8px;",
      "  border: 1px solid color-mix(in srgb, var(--dsw-alias-border-l2, rgba(255, 255, 255, 0.12)) 70%, transparent);",
      "  border-radius: 8px;",
      "  background: color-mix(in srgb, var(--dsw-alias-label-primary, #fff) 4%, transparent);",
      "  color: var(--dsw-alias-label-secondary, #c9d2e6);",
      "  font-family: inherit;",
      "  font-size: 12px;",
      "  line-height: 18px;",
      "}",
      ".dsh-beam-effort-telemetry-dot {",
      "  width: 5px;",
      "  height: 5px;",
      "  flex: none;",
      "  border-radius: 50%;",
      "  background: var(--dsh-beam-effort-hue, #4176e6);",
      "  box-shadow: 0 0 6px color-mix(in srgb, var(--dsh-beam-effort-hue, #4176e6) 55%, transparent);",
      "}",
      ".dsh-beam-effort-telemetry-desc { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }",
      ".dsh-beam-effort-depth { display: inline-flex; align-items: flex-end; gap: 3px; height: 12px; }",
      ".dsh-beam-effort-depth i { width: 4px; border-radius: 2px; background: color-mix(in srgb, var(--dsw-alias-label-primary, #fff) 18%, transparent); }",
      ".dsh-beam-effort-depth i:nth-child(1) { height: 4px; }",
      ".dsh-beam-effort-depth i:nth-child(2) { height: 6px; }",
      ".dsh-beam-effort-depth i:nth-child(3) { height: 9px; }",
      ".dsh-beam-effort-depth i:nth-child(4) { height: 12px; }",
      ".dsh-beam-effort-depth i[data-on] { background: var(--dsh-beam-effort-hue, #4176e6); box-shadow: 0 0 5px color-mix(in srgb, var(--dsh-beam-effort-hue, #4176e6) 45%, transparent); }",
      ".dsh-beam-effort-panel-scale {",
      "  display: flex;",
      "  justify-content: space-between;",
      "  margin-bottom: 8px;",
      "  color: var(--dsw-alias-label-secondary, #b6b7bd);",
      "  font-size: 11px;",
      "  font-weight: 400;",
      "  line-height: 14px;",
      "  opacity: 0.68;",
      "}",
      ".dsh-beam-effort-panel-track {",
      "  position: relative;",
      "  height: 30px;",
      "  border: 1px solid color-mix(in srgb, var(--dsh-beam-effort-hue, #4176e6) 26%, var(--dsw-alias-border-l2, rgba(255, 255, 255, 0.16)));",
      "  border-radius: 15px;",
      "  background:",
      "    radial-gradient(circle at 18% 35%, color-mix(in srgb, var(--dsh-beam-effort-hue, #4176e6) 60%, transparent) 0 1px, transparent 1.7px),",
      "    radial-gradient(circle at 37% 68%, color-mix(in srgb, #fff 45%, transparent) 0 1px, transparent 1.5px),",
      "    radial-gradient(circle at 63% 30%, color-mix(in srgb, var(--dsh-beam-effort-hue, #4176e6) 55%, transparent) 0 1px, transparent 1.6px),",
      "    radial-gradient(circle at 83% 62%, color-mix(in srgb, #fff 40%, transparent) 0 1px, transparent 1.5px),",
      "    color-mix(in srgb, var(--dsh-beam-effort-hue, #4176e6) 11%, var(--dsw-alias-bg-layer-3, #1b1b1f));",
      "  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.28);",
      "  transition: border-color 0.24s ease, box-shadow 0.24s ease;",
      "  touch-action: none;",
      "  z-index: 2;",
      "}",
      ".dsh-beam-effort-panel-fill {",
      "  position: absolute;",
      "  left: 0;",
      "  top: 0;",
      "  bottom: 0;",
      "  max-width: none;",
      "  border-radius: inherit;",
      "  background: linear-gradient(90deg, color-mix(in srgb, var(--dsh-beam-effort-hue, #4176e6) 16%, transparent), color-mix(in srgb, var(--dsh-beam-effort-hue, #4176e6) 34%, transparent));",
      "  pointer-events: none;",
      "  transition: width 120ms ease;",
      "}",
      ".dsh-beam-effort-panel-tick {",
      "  position: absolute;",
      "  top: 50%;",
      "  width: 3px;",
      "  height: 3px;",
      "  margin: 0;",
      "  padding: 0;",
      "  border: 0;",
      "  border-radius: 50%;",
      "  transform: translate(-50%, -50%);",
      "  background: var(--dsw-alias-label-caption, rgba(255, 255, 255, 0.35));",
      "  opacity: 0.55;",
      "  pointer-events: none;",
      "}",
      ".dsh-beam-effort-panel-tick[data-active] { opacity: 1; }",
      ".dsh-beam-effort-panel-inner { --dsh-beam-effort-inset: 15px; }",
      ".dsh-beam-effort-panel-rail { position: absolute; top: 0; bottom: 0; left: var(--dsh-beam-effort-inset, 15px); right: var(--dsh-beam-effort-inset, 15px); pointer-events: none; }",
      ".dsh-beam-effort-panel-labels { margin-left: var(--dsh-beam-effort-inset, 15px); margin-right: var(--dsh-beam-effort-inset, 15px); }",
      ".dsh-beam-effort-panel-track { cursor: pointer; outline: none; }",
      ".dsh-beam-effort-panel-track.is-disabled { cursor: default; opacity: 0.62; }",
      ".dsh-beam-effort-panel-canvas { position: absolute; inset: 0; width: 100%; height: 100%; border-radius: inherit; pointer-events: none; z-index: 0; opacity: 0.92; }",
      ".dsh-beam-effort-panel-fill { left: calc(0px - var(--dsh-beam-effort-inset, 15px)); z-index: 1; border-radius: 999px; }",
      ".dsh-beam-effort-panel-tick { z-index: 2; }",
      ".dsh-beam-effort-panel-inner { background-image: radial-gradient(125% 125% at 100% 0%, color-mix(in srgb, var(--dsh-beam-effort-hue, #4176e6) 14%, transparent) 0%, transparent 58%); }",
      ".dsh-beam-effort-panel-track:focus-visible {",
      "  border-color: color-mix(in srgb, var(--dsh-beam-effort-hue, #4176e6) 55%, transparent);",
      "  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.28), 0 0 0 2px var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary, #4176e6));",
      "}",
      ".dsh-beam-effort-panel-track.is-dragging {",
      "  border-color: color-mix(in srgb, var(--dsh-beam-effort-hue, #4176e6) 50%, transparent);",
      "  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.28), 0 0 18px color-mix(in srgb, var(--dsh-beam-effort-hue, #4176e6) 24%, transparent);",
      "}",
      ".dsh-beam-effort-panel-thumb {",
      "  position: absolute;",
      "  top: 50%;",
      "  width: 28px;",
      "  height: 28px;",
      "  z-index: 4;",
      "  display: flex;",
      "  align-items: center;",
      "  justify-content: center;",
      "  pointer-events: none;",
      "  transform: translate(-50%, -50%);",
      "  transition: left 190ms cubic-bezier(0.34, 1.56, 0.64, 1);",
      "  will-change: left;",
      "}",
      ".dsh-beam-effort-panel-track.is-dragging .dsh-beam-effort-panel-thumb { transition: none; }",
      ".dsh-beam-effort-panel-track.is-dragging .dsh-beam-effort-panel-fill { transition: none; }",
      ".dsh-beam-effort-panel-track.is-dragging .dsh-beam-effort-panel-fill,",
      ".dsh-beam-effort-panel-track.is-dragging .dsh-beam-effort-panel-tick,",
      ".dsh-beam-effort-panel-track.is-dragging .dsh-beam-effort-panel-thumb { opacity: 0; }",
      ".dsh-beam-effort-panel-thumb-ripple {",
      "  position: absolute;",
      "  top: 50%;",
      "  left: 50%;",
      "  width: 26px;",
      "  height: 26px;",
      "  border: 1.5px solid color-mix(in srgb, var(--dsh-beam-effort-hue, #4176e6) 70%, #fff);",
      "  border-radius: 50%;",
      "  transform: translate(-50%, -50%) scale(0.8);",
      "  pointer-events: none;",
      "  animation: dsh-beam-effort-thumb-ripple 460ms cubic-bezier(0.22, 1, 0.36, 1) both;",
      "}",
      "@keyframes dsh-beam-effort-thumb-ripple {",
      "  0% { opacity: 0.65; transform: translate(-50%, -50%) scale(0.8); }",
      "  100% { opacity: 0; transform: translate(-50%, -50%) scale(2); }",
      "}",
      "@media (prefers-reduced-motion: reduce) { .dsh-beam-effort-panel-thumb-ripple { display: none; } }",
      ".dsh-beam-effort-panel-thumb-core {",
      "  display: flex;",
      "  align-items: center;",
      "  justify-content: center;",
      "  width: 26px;",
      "  height: 26px;",
      "  box-sizing: border-box;",
      "  border: 2px solid color-mix(in srgb, var(--dsh-beam-effort-hue, #4176e6) 55%, var(--dsw-alias-label-primary, #fff));",
      "  border-radius: 50%;",
      "  color: #fff;",
      "  background: radial-gradient(circle at 32% 28%, rgba(255, 255, 255, 0.98) 0%, color-mix(in srgb, var(--dsh-beam-effort-hue, #4176e6) 38%, #fff) 30%, var(--dsh-beam-effort-hue, #4176e6) 76%, color-mix(in srgb, var(--dsh-beam-effort-hue, #4176e6) 58%, #000) 100%);",
      "  box-shadow: 0 0 0 1px color-mix(in srgb, var(--dsh-beam-effort-hue, #4176e6) 48%, rgba(255, 255, 255, 0.18)), 0 0 14px color-mix(in srgb, var(--dsh-beam-effort-hue, #4176e6) 62%, transparent), 0 3px 9px rgba(0, 0, 0, 0.32);",
      "  animation: dsh-beam-effort-thumb-pop 230ms cubic-bezier(0.34, 1.56, 0.64, 1);",
      "  transition: transform 140ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 160ms ease;",
      "}",
      ".dsh-beam-effort-panel-track.is-dragging .dsh-beam-effort-panel-thumb-core {",
      "  transform: scale(1.15);",
      "  animation: none;",
      "  box-shadow: 0 0 0 1px color-mix(in srgb, var(--dsh-beam-effort-hue, #4176e6) 55%, rgba(255, 255, 255, 0.2)), 0 0 22px color-mix(in srgb, var(--dsh-beam-effort-hue, #4176e6) 70%, transparent), 0 4px 12px rgba(0, 0, 0, 0.34);",
      "}",
      "@keyframes dsh-beam-effort-thumb-pop {",
      "  0% { transform: scale(0.9); }",
      "  60% { transform: scale(1.06); }",
      "  100% { transform: scale(1); }",
      "}",
      ".dsh-beam-effort-panel-thumb-icon {",
      "  display: block;",
      "  width: 14px;",
      "  height: 14px;",
      "  color: #fff;",
      "  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.32));",
      "  transition: transform 140ms cubic-bezier(0.34, 1.56, 0.64, 1);",
      "}",
      ".dsh-beam-effort-panel-track.is-dragging .dsh-beam-effort-panel-thumb-icon { transform: scale(1.08); }",
      "@media (prefers-reduced-motion: reduce) {",
      "  .dsh-beam-effort-panel-thumb { transition: none; }",
      "  .dsh-beam-effort-panel-thumb-core { animation: none; transition: none; }",
      "  .dsh-beam-effort-panel-fill { transition: none; }",
      "}",

      ".dsh-beam-effort-panel-labels { position: relative; height: 18px; margin-top: 8px; }",
      ".dsh-beam-effort-panel-level {",
      "  position: absolute;",
      "  top: 0;",
      "  display: block;",
      "  padding: 0;",
      "  border: 0;",
      "  background: transparent;",
      "  color: var(--dsw-alias-label-tertiary, #8b93a1);",
      "  font-family: inherit;",
      "  font-size: 12px;",
      "  line-height: 18px;",
      "  white-space: nowrap;",
      "  cursor: pointer;",
      "  transform: translateX(-50%);",
      "}",
      ".dsh-beam-effort-panel-level[data-active] {",
      "  color: color-mix(in srgb, var(--dsh-beam-effort-hue, #4176e6) 78%, var(--dsw-alias-label-primary, #fff));",
      "  font-weight: 500;",
      "}",
      ".dsh-beam-effort-panel-level:disabled { cursor: default; }",
      "@media (hover: hover) { .dsh-beam-effort-panel-level:not(:disabled):hover { color: var(--dsw-alias-label-primary, #fff); } }",
      ".dsh-beam-effort-panel-error { margin: 8px 0 0; color: var(--dsw-alias-state-error-primary, #f87171); font-size: 12px; line-height: 18px; }",
      "@container (max-width: 560px) { .dsh-beam-effort-trigger-text::after { display: none; } }",
      "@media (prefers-reduced-motion: reduce) {",
      "  .dsh-beam-effort-panel-inner { animation: none; }",
      "  .dsh-beam-effort-trigger-text::after { animation: none; display: none; }",
      "}",
      "[data-approval-key] > div, [data-question-key] > section, [data-plan-review-key] > section { position: relative; isolation: isolate; }",
      "[data-approval-key] > div { --dsh-beam-alert-shadow-base: var(--dsw-shadow-lv2, 0 8px 24px rgba(0, 0, 0, 0.22)); }",
      "[data-question-key] > section, [data-plan-review-key] > section { --dsh-beam-alert-shadow-base: var(--dsw-elevation-panel, 0 8px 24px rgba(0, 0, 0, 0.22)); }",
      "[data-approval-key] > div, [data-question-key] > section, [data-plan-review-key] > section {",
      "  box-shadow: var(--dsh-beam-alert-shadow-base, 0 12px 32px rgba(0, 0, 0, 0.26)), 0 0 0 1px rgba(245, 158, 11, 0.26), inset 0 1px 0 rgba(255, 255, 255, 0.14), -4px 0 22px -6px rgba(245, 158, 11, 0.22);",
      "  animation: dsh-beam-alert-enter 380ms cubic-bezier(0.22, 1, 0.36, 1) both;",
      "}",
      "@keyframes dsh-beam-alert-enter {",
      "  from { transform: translateY(6px) scale(0.988); opacity: 0; }",
      "  to { transform: translateY(0) scale(1); opacity: 1; }",
      "}",
      "@keyframes dsh-beam-alert-pillar-flow {",
      "  from { background-position: 0 0; }",
      "  to { background-position: 0 200%; }",
      "}",
      "[data-approval-key] > div::before, [data-question-key] > section::before, [data-plan-review-key] > section::before {",
      "  content: \"\";",
      "  position: absolute;",
      "  top: 10px;",
      "  bottom: 10px;",
      "  left: 4px;",
      "  width: 3px;",
      "  z-index: 31;",
      "  border-radius: 999px;",
      "  pointer-events: none;",
      "  background: linear-gradient(180deg, #fef08a 0%, #f59e0b 25%, #d97706 42%, #fef08a 50%, #f59e0b 75%, #d97706 92%, #fef08a 100%);",
      "  background-size: 100% 200%;",
      "  box-shadow: 0 0 10px rgba(245, 158, 11, 0.68), 0 0 22px rgba(245, 158, 11, 0.28);",
      "  animation: dsh-beam-alert-pillar-flow 3.2s linear infinite;",
      "}",
      "[data-approval-key] > div::after, [data-question-key] > section::after, [data-plan-review-key] > section::after {",
      "  content: \"\";",
      "  position: absolute;",
      "  inset: 0;",
      "  z-index: 30;",
      "  border-radius: inherit;",
      "  background: linear-gradient(90deg, rgba(245, 158, 11, 0.09) 0%, rgba(245, 158, 11, 0.025) 18%, transparent 36%);",
      "  pointer-events: none;",
      "}",
      "@media (prefers-reduced-motion: reduce) {",
      "  [data-approval-key] > div, [data-question-key] > section, [data-plan-review-key] > section { animation: none; }",
      "  [data-approval-key] > div::before, [data-question-key] > section::before, [data-plan-review-key] > section::before { animation: none; }",
      "}",

      "[data-dsh-beam-activity-hint] [data-session-panel-toggle] > span[aria-hidden=\"true\"]:not(:first-child):not(:last-child) { display: none !important; }",
      "[data-dsh-beam-activity-hint] [data-session-panel-toggle] > span[aria-hidden=\"true\"]:first-child { grid-template-columns: 1fr !important; }",
      "[data-dsh-beam-activity-hint] [data-session-panel-toggle] > span[aria-hidden=\"true\"]:first-child > * { padding-inline: 6px !important; opacity: 1 !important; visibility: visible !important; }",
      "@property --dsh-beam-activity-hint-angle { syntax: '<angle>'; inherits: false; initial-value: 0deg; }",
      ".dsh-beam-activity-hint {",
      "  position: fixed;",
      "  z-index: 48;",
      "  box-sizing: border-box;",
      "  display: inline-flex;",
      "  align-items: center;",
      "  gap: 5px;",
      "  max-width: min(320px, calc(100vw - 32px));",
      "  padding: 2px 8px;",
      "  border: 0.5px solid var(--dsw-alias-border-l2, rgba(255, 255, 255, 0.14));",
      "  border-radius: 999px;",
      "  background: color-mix(in srgb, var(--dsw-alias-bg-layer-2, #232326) 86%, transparent);",
      "  color: var(--dsw-alias-label-secondary, #b6b7bd);",
      "  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.14);",
      "  font-family: var(--dsw-font-family, -apple-system, BlinkMacSystemFont, sans-serif);",
      "  font-size: 11px;",
      "  line-height: 16px;",
      "  margin: 0;",
      "  white-space: nowrap;",
      "  appearance: none;",
      "  -webkit-appearance: none;",
      "  cursor: pointer;",
      "  outline: none;",
      "  -webkit-backdrop-filter: blur(12px) saturate(140%);",
      "  backdrop-filter: blur(12px) saturate(140%);",
      "  animation: dsh-beam-activity-hint-pop 240ms cubic-bezier(0.22, 1, 0.36, 1) both;",
      "}",
      "@keyframes dsh-beam-activity-hint-pop {",
      "  from { opacity: 0; transform: translate3d(0, 4px, 0) scale(0.94); }",
      "  to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }",
      "}",
      ".dsh-beam-activity-hint::after {",
      "  content: \"\";",
      "  position: absolute;",
      "  inset: 0;",
      "  z-index: 1;",
      "  box-sizing: border-box;",
      "  padding: 1px;",
      "  border-radius: inherit;",
      "  background: conic-gradient(from var(--dsh-beam-activity-hint-angle, 0deg), transparent 0deg, transparent 35deg, #86bcff 78deg, #e5ddff 138deg, #ffffff 178deg, #cbb8ff 220deg, #86bcff 265deg, transparent 310deg, transparent 360deg);",
      "  pointer-events: none;",
      "  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);",
      "  -webkit-mask-composite: xor;",
      "  mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);",
      "  mask-composite: exclude;",
      "  animation: dsh-beam-activity-hint-spin 3.8s linear infinite;",
      "}",
      "@keyframes dsh-beam-activity-hint-spin { to { --dsh-beam-activity-hint-angle: 360deg; } }",
      "@media (hover: hover) { .dsh-beam-activity-hint:hover { background: color-mix(in srgb, var(--dsw-alias-bg-layer-2, #232326) 100%, transparent); border-color: var(--dsw-alias-border-l3, rgba(255, 255, 255, 0.24)); } }",
      ".dsh-beam-activity-hint:focus-visible { box-shadow: 0 0 0 2px var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary, #4176e6)), 0 2px 8px rgba(0, 0, 0, 0.22); }",
      ".dsh-beam-activity-hint-dot { flex: none; width: 5px; height: 5px; border-radius: 50%; background: var(--dsw-alias-label-caption, #8b93a1); }",
      ".dsh-beam-activity-hint-text { min-width: 0; overflow: hidden; text-overflow: ellipsis; }",
      "@media (prefers-reduced-motion: reduce) { .dsh-beam-activity-hint, .dsh-beam-activity-hint::after { animation: none; } }",
      "/* Experimental frosted-charcoal glass composer: the beam stays on top, the input surface lets the chat show through. */",
      "[data-composer-card] {",
      "  --dsh-beam-glass-opacity: 60%;",
      "  --dsh-beam-glass-blur: 18px;",
      "  --dsh-beam-glass-saturation: 145%;",
      "  --dsh-beam-glass-filter: blur(var(--dsh-beam-glass-blur, 18px)) saturate(var(--dsh-beam-glass-saturation, 145%));",
      "  --dsh-beam-glass-sheen: 1;",
      "  background:",
      "    radial-gradient(ellipse at 50% -10%, color-mix(in srgb, var(--dsh-beam-cool-a, #4176e6) calc(6.5% * var(--dsh-beam-glass-sheen, 1)), transparent) 0%, transparent 65%),",
      "    linear-gradient(125deg, rgba(255, 255, 255, calc(0.065 * var(--dsh-beam-glass-sheen, 1))) 0%, rgba(255, 255, 255, calc(0.015 * var(--dsh-beam-glass-sheen, 1))) 26%, transparent 52%),",
      "    linear-gradient(180deg, rgba(255, 255, 255, calc(0.04 * var(--dsh-beam-glass-sheen, 1))) 0px, rgba(255, 255, 255, calc(0.008 * var(--dsh-beam-glass-sheen, 1))) 10px, transparent 22px),",
      "    color-mix(in srgb, var(--dsw-specific-input-major) var(--dsh-beam-glass-opacity, 60%), transparent) !important;",
      "  -webkit-backdrop-filter: var(--dsh-beam-glass-filter);",
      "  backdrop-filter: var(--dsh-beam-glass-filter);",
      "  box-shadow: var(--dsw-elevation-soft), inset 0 1px 0 rgba(255, 255, 255, calc(0.14 * var(--dsh-beam-glass-sheen, 1))), inset 0 -1px 0 rgba(255, 255, 255, calc(0.06 * var(--dsh-beam-glass-sheen, 1))), inset 0 0 0 1px rgba(255, 255, 255, calc(0.055 * var(--dsh-beam-glass-sheen, 1))) !important;",
      "}",
      "body:not([data-ds-dark-theme]) [data-composer-card] {",
      "  box-shadow: 0 12px 32px -8px rgba(24, 36, 68, 0.1), inset 0 1px 0 rgba(255, 255, 255, calc(0.9 * var(--dsh-beam-glass-sheen, 1))), inset 0 0 0 1px rgba(255, 255, 255, calc(0.55 * var(--dsh-beam-glass-sheen, 1))) !important;",
      "}",
      "[data-composer-card]:has(> [data-dsh-composer-beam][data-state=\"busy\"]) {",
      "  box-shadow: var(--dsw-elevation-soft), 0 16px 38px -10px rgba(0, 0, 0, 0.32), inset 0 1px 0 rgba(255, 255, 255, calc(0.18 * var(--dsh-beam-glass-sheen, 1))), inset 0 -1px 0 rgba(255, 255, 255, calc(0.08 * var(--dsh-beam-glass-sheen, 1))), inset 0 0 0 1px rgba(255, 255, 255, calc(0.075 * var(--dsh-beam-glass-sheen, 1))) !important;",
      "}",
      "body:not([data-ds-dark-theme]) [data-composer-card]:has(> [data-dsh-composer-beam][data-state=\"busy\"]) {",
      "  box-shadow: 0 16px 38px -8px rgba(24, 36, 68, 0.15), inset 0 1px 0 rgba(255, 255, 255, calc(0.95 * var(--dsh-beam-glass-sheen, 1))), inset 0 0 0 1px rgba(255, 255, 255, calc(0.65 * var(--dsh-beam-glass-sheen, 1))) !important;",
      "}",
      "[data-composer-card][data-dsh-beam-has-draft=\"1\"] button[class*=\"primary\"]:not(:disabled) {",
      "  box-shadow: 0 0 14px color-mix(in srgb, var(--dsh-beam-cool-a, #4176e6) 48%, transparent), inset 0 1px 0 rgba(255, 255, 255, 0.24) !important;",
      "  transition: box-shadow 220ms ease, transform 140ms ease;",
      "}",
      "@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {",
      "  [data-composer-card] { background: var(--dsw-specific-input-major) !important; }",
      "}",
      "[data-queue-dock] > div {",
      "  box-shadow: 0 6px 20px -8px rgba(0, 0, 0, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.12);",
      "}",
      "[data-queue-dock] > div::after {",
      "  border: 0 !important;",
      "  padding: 1px 1px 0 !important;",
      "  background-image: linear-gradient(100deg, transparent 0%, transparent 12%, rgba(134, 188, 255, 0.14) 16%, rgba(134, 188, 255, 0.62) 20%, #86bcff 22%, #e5ddff 25%, #f3f5ff 26.5%, #cbb8ff 28%, rgba(134, 188, 255, 0.38) 32%, transparent 38%, transparent 62%, rgba(134, 188, 255, 0.14) 66%, rgba(134, 188, 255, 0.62) 70%, #86bcff 72%, #e5ddff 75%, #f3f5ff 76.5%, #cbb8ff 78%, rgba(134, 188, 255, 0.38) 82%, transparent 88%, transparent 100%) !important;",
      "  background-size: 200% 100%;",
      "  background-repeat: repeat-x;",
      "  background-position: 200% 0;",
      "  background-color: color-mix(in srgb, var(--dsw-alias-border-l1, rgba(255, 255, 255, 0.12)) 85%, transparent) !important;",
      "  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);",
      "  -webkit-mask-composite: xor;",
      "  mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);",
      "  mask-composite: exclude;",
      "  opacity: 0.72;",
      "  transition: opacity 160ms ease;",
      "  animation: dsh-beam-queue-sweep 10s linear infinite;",
      "}",
      "@keyframes dsh-beam-queue-sweep { from { background-position: 200% 0; } to { background-position: 0% 0; } }",
      "@media (hover: hover) { [data-queue-dock]:hover > div::after { opacity: 0.95; } }",
      "/* Light theme: semantic text/surfaces already come from host tokens; deepen the fixed pastel busy palette and accent lines so they keep contrast on white. */",
      "body:not([data-ds-dark-theme]) [data-dsh-composer-beam] {",
      "  --dsh-beam-busy-1: #2f7be8;",
      "  --dsh-beam-busy-2: #4868ef;",
      "  --dsh-beam-busy-3: #7654e6;",
      "  --dsh-beam-busy-4: #b64ccf;",
      "  --dsh-beam-busy-5: #de5689;",
      "  --dsh-beam-busy-6: #2f9fd5;",
      "}",
      "body:not([data-ds-dark-theme]) [data-dsh-composer-beam] > .dsh-beam-glow { --dsh-beam-glow-gain: 1.2; }",
      "body:not([data-ds-dark-theme]) .dsh-beam-activity-hint {",
      "  box-shadow: 0 4px 12px rgba(24, 36, 68, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.78);",
      "}",
      "body:not([data-ds-dark-theme]) .dsh-beam-activity-hint::after {",
      "  background: conic-gradient(from var(--dsh-beam-activity-hint-angle, 0deg), transparent 0deg, transparent 35deg, #2563d9 78deg, #7b61ff 138deg, #a68cff 178deg, #7b61ff 220deg, #2563d9 265deg, transparent 310deg, transparent 360deg);",
      "}",
      "body:not([data-ds-dark-theme]) [data-queue-dock] > div {",
      "  box-shadow: 0 6px 18px -8px rgba(24, 36, 68, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.75);",
      "}",
      "body:not([data-ds-dark-theme]) [data-queue-dock] > div::after {",
      "  background-image: linear-gradient(100deg, transparent 0%, transparent 12%, rgba(34, 106, 214, 0.16) 16%, rgba(34, 106, 214, 0.72) 20%, #2563d9 22%, #7b61ff 25%, #b6a5ff 26.5%, #a68cff 28%, rgba(34, 106, 214, 0.46) 32%, transparent 38%, transparent 62%, rgba(34, 106, 214, 0.16) 66%, rgba(34, 106, 214, 0.72) 70%, #2563d9 72%, #7b61ff 75%, #b6a5ff 76.5%, #a68cff 78%, rgba(34, 106, 214, 0.46) 82%, transparent 88%, transparent 100%) !important;",
      "}",
      "body:not([data-ds-dark-theme]) [data-approval-key] > div,",
      "body:not([data-ds-dark-theme]) [data-question-key] > section,",
      "body:not([data-ds-dark-theme]) [data-plan-review-key] > section {",
      "  box-shadow: var(--dsh-beam-alert-shadow-base, 0 10px 28px rgba(24, 36, 68, 0.1)), 0 0 0 1px rgba(217, 119, 6, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.85), -4px 0 18px -6px rgba(217, 119, 6, 0.22);",
      "}",
      "body:not([data-ds-dark-theme]) [data-approval-key] > div::before,",
      "body:not([data-ds-dark-theme]) [data-question-key] > section::before,",
      "body:not([data-ds-dark-theme]) [data-plan-review-key] > section::before {",
      "  background: linear-gradient(180deg, #f59e0b 0%, #d97706 25%, #b45309 42%, #f59e0b 50%, #d97706 75%, #b45309 92%, #f59e0b 100%);",
      "  background-size: 100% 200%;",
      "  box-shadow: 0 0 8px rgba(217, 119, 6, 0.42);",
      "}",
      "body:not([data-ds-dark-theme]) [data-approval-key] > div::after,",
      "body:not([data-ds-dark-theme]) [data-question-key] > section::after,",
      "body:not([data-ds-dark-theme]) [data-plan-review-key] > section::after {",
      "  background: linear-gradient(90deg, rgba(217, 119, 6, 0.07) 0%, rgba(217, 119, 6, 0.02) 18%, transparent 36%);",
      "}",
      "@media (forced-colors: active) {",
      "  [data-dsh-beam-msg-marquee]::before, [data-dsh-beam-msg-marquee]::after, [data-dsh-composer-beam] > span, [data-approval-key] > div::before, [data-question-key] > section::before, [data-plan-review-key] > section::before, [data-approval-key] > div::after, [data-question-key] > section::after, [data-plan-review-key] > section::after, [data-queue-dock] > div::after { display: none !important; }",
      "  .dsh-beam-settings-preset.is-active, .dsh-beam-settings-segment-button.is-active, .dsh-beam-effort-panel-level[data-active] { outline: 2px solid Highlight !important; outline-offset: 1px; }",
      "  .dsh-beam-settings-switch[aria-checked=\"true\"] { background: Highlight !important; border-color: Highlight !important; }",
      "  .dsh-beam-settings-switch[aria-checked=\"true\"]::after { background: HighlightText; }",
      "  .dsh-beam-settings-swatch, .dsh-beam-settings-preset-swatch { forced-color-adjust: none; }",
      "  .dsh-beam-effort-panel-thumb { border-color: ButtonText; }",
      "  .dsh-beam-settings button:focus-visible, .dsh-beam-settings input:focus-visible { outline: 2px solid Highlight !important; outline-offset: 2px; }",
      "}",
      "@media (prefers-reduced-motion: reduce) { [data-queue-dock] > div::after { animation: none; } }",
      "/* Manual low-motion mode mirrors every prefers-reduced-motion rule above, using a root attribute set from config. */",
      ":root[data-dsh-beam-reduced-motion] [data-dsh-composer-beam] { --dsh-composer-beam-glow-opacity: calc(var(--dsh-composer-beam-glow-strength) * 0.5); }",
      ":root[data-dsh-beam-reduced-motion] [data-dsh-composer-beam] > .dsh-beam-glow { --dsh-beam-glow-gain: 1 !important; }",
      ":root[data-dsh-beam-reduced-motion] [data-dsh-composer-beam] > span { transition: none; }",
      ":root[data-dsh-beam-reduced-motion] [data-dsh-composer-beam] > span::before, :root[data-dsh-beam-reduced-motion] [data-dsh-composer-beam] > .dsh-beam-glow::after, :root[data-dsh-beam-reduced-motion] [data-dsh-composer-beam] > .dsh-beam-glow-busy { animation: none; }",
      ":root[data-dsh-beam-reduced-motion] [data-dsh-composer-beam] > span:not(.dsh-beam-glow) { animation: none; -webkit-mask-image: none; mask-image: none; }",
      ":root[data-dsh-beam-reduced-motion] [data-dsh-composer-beam] > .dsh-beam-feedback { animation: none !important; opacity: 0 !important; }",
      ":root[data-dsh-beam-reduced-motion] .dsh-beam-effort-panel-thumb-ripple { display: none; }",
      ":root[data-dsh-beam-reduced-motion] .dsh-beam-effort-panel-thumb { transition: none; }",
      ":root[data-dsh-beam-reduced-motion] .dsh-beam-effort-panel-thumb-core { animation: none; transition: none; }",
      ":root[data-dsh-beam-reduced-motion] .dsh-beam-effort-panel-fill { transition: none; }",
      ":root[data-dsh-beam-reduced-motion] .dsh-beam-effort-panel-inner { animation: none; }",
      ":root[data-dsh-beam-reduced-motion] .dsh-beam-effort-trigger-text::after { animation: none; display: none; }",
      ":root[data-dsh-beam-reduced-motion] [data-approval-key] > div, :root[data-dsh-beam-reduced-motion] [data-question-key] > section, :root[data-dsh-beam-reduced-motion] [data-plan-review-key] > section { animation: none; }",
      ":root[data-dsh-beam-reduced-motion] [data-approval-key] > div::before, :root[data-dsh-beam-reduced-motion] [data-question-key] > section::before, :root[data-dsh-beam-reduced-motion] [data-plan-review-key] > section::before { animation: none; }",
      ":root[data-dsh-beam-reduced-motion] .dsh-beam-activity-hint, :root[data-dsh-beam-reduced-motion] .dsh-beam-activity-hint::after { animation: none; }",
      ":root[data-dsh-beam-reduced-motion] [data-queue-dock] > div::after { animation: none; }",
      ":root[data-dsh-beam-reduced-motion] [class*=\"triggerEffort\"][data-dsh-effort-level]::after, :root[data-dsh-beam-reduced-motion] [class*=\"triggerCaption\"][data-dsh-effort-level]::after, :root[data-dsh-beam-reduced-motion] [data-model-menu] button[role=\"menuitemradio\"][data-dsh-effort-level] [class*=\"modelName\"]::after, :root[data-dsh-beam-reduced-motion] [data-model-menu] button[class*=\"cell\"] [class*=\"cellValue\"][data-dsh-effort-level]::after { display: none; }",
      "/* Low-performance mode: keep the core rotating border, trim blur and ambient layers. */",
      ":root[data-dsh-beam-low-performance] [data-dsh-composer-beam] > .dsh-beam-glow { display: none !important; }",
      ":root[data-dsh-beam-low-performance] [data-dsh-composer-beam] > .dsh-beam-glow::before, :root[data-dsh-beam-low-performance] [data-dsh-composer-beam] > .dsh-beam-glow::after { animation-play-state: paused !important; }",
      ":root[data-dsh-beam-low-performance] [data-dsh-composer-beam] > .dsh-beam-rgb, :root[data-dsh-beam-low-performance] [data-dsh-composer-beam] > .dsh-beam-feedback { filter: none !important; }",
      ":root[data-dsh-beam-low-performance] [data-composer-card] { --dsh-beam-glass-blur: 4px !important; box-shadow: var(--dsw-elevation-soft) !important; }",
      ":root[data-dsh-beam-low-performance] .dsh-beam-settings-preview-stack { -webkit-backdrop-filter: none !important; backdrop-filter: none !important; }",
      ":root[data-dsh-beam-low-performance] .dsh-beam-effort-trigger-text::after { animation: none !important; display: none !important; }",
      ":root[data-dsh-beam-low-performance] .dsh-beam-effort-panel-inner { -webkit-backdrop-filter: none !important; backdrop-filter: none !important; background-color: color-mix(in srgb, var(--dsw-alias-bg-layer-2, #232326) 93%, transparent) !important; }",
      ":root[data-dsh-beam-low-performance] [data-approval-key] > div, :root[data-dsh-beam-low-performance] [data-question-key] > section, :root[data-dsh-beam-low-performance] [data-plan-review-key] > section { animation: none !important; }",
      ":root[data-dsh-beam-low-performance] [data-approval-key] > div::before, :root[data-dsh-beam-low-performance] [data-question-key] > section::before, :root[data-dsh-beam-low-performance] [data-plan-review-key] > section::before { animation: none !important; }",
      ":root[data-dsh-beam-low-performance] .dsh-beam-activity-hint { -webkit-backdrop-filter: none !important; backdrop-filter: none !important; }",
      ":root[data-dsh-beam-low-performance] .dsh-beam-activity-hint::after { animation: none !important; }",
      ":root[data-dsh-beam-low-performance] [data-queue-dock] > div::after { animation: none !important; }",
      ":root[data-dsh-beam-low-performance] [data-testid=\"todo-panel\"]::before, :root[data-dsh-beam-low-performance] [data-testid=\"todo-panel\"]::after { animation: none !important; }",
      ":root[data-dsh-beam-low-performance] [class*=\"triggerEffort\"][data-dsh-effort-level]::after, :root[data-dsh-beam-low-performance] [class*=\"triggerCaption\"][data-dsh-effort-level]::after, :root[data-dsh-beam-low-performance] [data-model-menu] button[role=\"menuitemradio\"][data-dsh-effort-level] [class*=\"modelName\"]::after, :root[data-dsh-beam-low-performance] [data-model-menu] button[class*=\"cell\"] [class*=\"cellValue\"][data-dsh-effort-level]::after { display: none !important; }",
      "/* Tighten both groups; the row can still wrap onto a second line when space runs out. */",
      "[data-composer-card]:has([data-dsh-beam-effort-trigger]) [class*=\"trailing\"], [data-composer-card]:has([data-dsh-beam-effort-trigger]) [class*=\"standardControls\"] { gap: 1px !important; }",
      // At narrow widths tighten the whole footer a little more so the controls stay together when possible.
      "@media (max-width: 1100px) {",
      "  [data-composer-card]:has([data-dsh-beam-effort-trigger]) { gap: 8px !important; }",
      "  [data-composer-card] [class*=\"row\"]:has(> [class*=\"tools\"]):has([data-dsh-beam-effort-trigger]) { column-gap: 6px !important; row-gap: 3px !important; padding: 2px 6px 5px !important; }",
      "  [data-composer-card] [class*=\"row\"]:has(> [class*=\"tools\"]):has([data-dsh-beam-effort-trigger]) > [class*=\"tools\"] { gap: 6px !important; }",
      "  [data-composer-card]:has([data-dsh-beam-effort-trigger]) [class*=\"trailing\"], [data-composer-card]:has([data-dsh-beam-effort-trigger]) [class*=\"standardControls\"] { gap: 1px !important; }",
      "}",
      ".dsh-beam-settings-motion-notice { margin: 0; padding: 8px 10px; border: 1px solid color-mix(in srgb, var(--dsw-alias-label-caption, #8b93a1) 28%, transparent); border-radius: 8px; background: color-mix(in srgb, var(--dsw-alias-label-caption, #8b93a1) 8%, transparent); color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; }",
    ].join('\n');

    // Sent user messages get the composer's running-light border only: a pure
    // conic-gradient marquee around the already-sent bubble, with no glow
    // layer, blur or shadow. The host bubble ([data-message-bubble]) already
    // owns the rounded shape and keeps the text inside; the ring is a pair of
    // pointer-events-none pseudo elements painted as a 1.5px border band
    // (masked out of a spinning conic gradient, same @property angle +
    // keyframes as the composer beam). Pending steering and optimistic echo
    // bubbles are marked on their row by the host and are deliberately left
    // without the ring, so only actually-sent messages show it.
    //
    // The ring mirrors the composer's own two layers: ::after is the idle
    // ring (cool stops, 9s) and ::before is the busy ring (busy stops, 3.2s).
    // The decorator tags each bubble with data-dsh-beam-msg-state (idle,
    // busy or leaving) from the live composer beam and the two layers
    // cross-fade opacity the same way .dsh-beam-cool / .dsh-beam-rgb does.
    // Colours follow the active composer palette: default or custom idle and
    // busy colours, the committed reasoning hue in thinking mode, or the
    // model-linked accent on the idle layer. Off-viewport rings are paused by
    // the decorator so a long history does not spin dozens of gradients.
    // Kept as its own constant so the composer-only sweep and motion-notice
    // rules above stay byte-for-byte what they were.
    const MESSAGE_MARQUEE_CSS = [
      "[data-dsh-beam-msg-marquee] {",
      "  position: relative;",
      "  --dsh-beam-msg-duration: 6.5s;",
      "  --dsh-beam-msg-busy-duration: 2.5s;",
      "  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 4px 16px -6px rgba(0, 0, 0, 0.22);",
      "  --dsh-beam-cool-a: var(--dsw-alias-state-business-primary, #4176e6);",
      "  --dsh-beam-cool-b: var(--dsw-alias-trajectory-accent, #3b82f6);",
      "  --dsh-beam-cool-stops:",
      "    var(--dsh-beam-cool-a) 0deg,",
      "    color-mix(in srgb, var(--dsh-beam-cool-a) 84%, transparent) 45deg,",
      "    color-mix(in srgb, var(--dsh-beam-cool-b) 72%, transparent) 90deg,",
      "    color-mix(in srgb, var(--dsh-beam-cool-a) 58%, transparent) 135deg,",
      "    color-mix(in srgb, var(--dsh-beam-cool-a) 38%, transparent) 180deg,",
      "    color-mix(in srgb, var(--dsh-beam-cool-b) 46%, transparent) 225deg,",
      "    color-mix(in srgb, var(--dsh-beam-cool-b) 66%, transparent) 270deg,",
      "    color-mix(in srgb, var(--dsh-beam-cool-a) 86%, transparent) 315deg,",
      "    var(--dsh-beam-cool-a) 360deg;",
      "  --dsh-beam-busy-1: #86bcff;",
      "  --dsh-beam-busy-2: #8fa8ff;",
      "  --dsh-beam-busy-3: #b08fff;",
      "  --dsh-beam-busy-4: #cfa0ea;",
      "  --dsh-beam-busy-5: #eea9c4;",
      "  --dsh-beam-busy-6: #9fd2f5;",
      "  --dsh-beam-busy-stops:",
      "    color-mix(in srgb, var(--dsh-beam-busy-1) 86%, #ffffff) 0deg,",
      "    var(--dsh-beam-busy-2) 55deg,",
      "    color-mix(in srgb, var(--dsh-beam-busy-3) 82%, transparent) 115deg,",
      "    color-mix(in srgb, var(--dsh-beam-busy-4) 56%, transparent) 175deg,",
      "    color-mix(in srgb, var(--dsh-beam-busy-5) 78%, transparent) 235deg,",
      "    color-mix(in srgb, var(--dsh-beam-busy-6) 94%, #ffffff) 300deg,",
      "    color-mix(in srgb, var(--dsh-beam-busy-1) 86%, #ffffff) 360deg;",
      "}",
      // Light theme: deepen the default busy palette so the message ring keeps
      // the same contrast as the composer ring on a white background.
      "body:not([data-ds-dark-theme]) [data-dsh-beam-msg-marquee] {",
      "  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.8), 0 4px 14px -6px rgba(24, 36, 68, 0.08);",
      "  --dsh-beam-busy-1: #2f7be8;",
      "  --dsh-beam-busy-2: #4868ef;",
      "  --dsh-beam-busy-3: #7654e6;",
      "  --dsh-beam-busy-4: #b64ccf;",
      "  --dsh-beam-busy-5: #de5689;",
      "  --dsh-beam-busy-6: #2f9fd5;",
      "}",
      // Both layers are the same 1.5px border band; only the gradient, spin
      // speed and opacity differ. The fade length is the composer's cross-fade.
      "[data-dsh-beam-msg-marquee]::after,",
      "[data-dsh-beam-msg-marquee]::before {",
      "  content: \"\";",
      "  position: absolute;",
      "  inset: 0;",
      "  box-sizing: border-box;",
      "  padding: 1.5px;",
      "  border-radius: inherit;",
      "  corner-shape: inherit;",
      "  pointer-events: none;",
      "  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);",
      "  -webkit-mask-composite: xor;",
      "  mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);",
      "  mask-composite: exclude;",
      "  transition: opacity var(--dsh-composer-beam-fade, 700ms) ease;",
      "}",
      "[data-dsh-beam-msg-marquee]::after {",
      "  background: conic-gradient(from var(--dsh-composer-beam-angle, 0deg), var(--dsh-beam-cool-stops));",
      "  opacity: 0.95;",
      "  animation: dsh-composer-beam-spin var(--dsh-beam-msg-duration, 6.5s) linear infinite;",
      "  animation-play-state: paused;",
      "}",
      "[data-dsh-beam-msg-marquee]::before {",
      "  background: conic-gradient(from var(--dsh-composer-beam-angle, 0deg), var(--dsh-beam-busy-stops));",
      "  opacity: 0;",
      "  animation: dsh-composer-beam-spin var(--dsh-beam-msg-busy-duration, 2.5s) linear infinite;",
      "  animation-play-state: paused;",
      "}",
      "[data-dsh-beam-msg-marquee=\"run\"][data-dsh-beam-msg-state=\"idle\"]::after,",
      "[data-dsh-beam-msg-marquee=\"run\"][data-dsh-beam-msg-state=\"busy\"]::before {",
      "  animation-play-state: running;",
      "}",
      // Busy look: the idle ring fades out and the blue-violet ring fades in,
      // exactly like the composer's cool / rgb pair. The fading-out layer needs
      // no spin, so only the visible layer keeps running. During the retract
      // (leaving) the composer's busy layer is frozen; the bubble's busy layer
      // is not running under that state either, so it stays frozen too. Once
      // the composer is back to idle the two layers cross-fade back.
      "[data-dsh-beam-msg-marquee][data-dsh-beam-msg-state=\"busy\"]::after,",
      "[data-dsh-beam-msg-marquee][data-dsh-beam-msg-state=\"leaving\"]::after { opacity: 0; }",
      "[data-dsh-beam-msg-marquee][data-dsh-beam-msg-state=\"busy\"]::before,",
      "[data-dsh-beam-msg-marquee][data-dsh-beam-msg-state=\"leaving\"]::before { opacity: 0.95; }",
      "@media (prefers-reduced-motion: reduce) {",
      "  [data-dsh-beam-msg-marquee]::after,",
      "  [data-dsh-beam-msg-marquee]::before { animation: none; transition: none; }",
      "}",
      // Manual low-motion mode mirrors the OS preference for the message rings.
      ":root[data-dsh-beam-reduced-motion] [data-dsh-beam-msg-marquee]::after,",
      ":root[data-dsh-beam-reduced-motion] [data-dsh-beam-msg-marquee]::before { animation: none; transition: none; }",
    ].join('\n');

    // Flowing border for the session todo strip. Active work is a blue-violet
    // sweep; completion fades that out, then fills the rounded border with a
    // calmer green ring plus a slow highlight. State comes from the header text.
    const TODO_GLOW_CSS = [
      '[data-testid="todo-panel"] { position: relative; isolation: isolate; }',
      '[data-testid="todo-panel"]::before, [data-testid="todo-panel"]::after {',
      '  content: "";', '  position: absolute;', '  inset: 0;', '  z-index: 5;', '  padding: 1.5px;', '  border-radius: inherit;', '  pointer-events: none;',
      '  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);', '  -webkit-mask-composite: xor;', '  mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);', '  mask-composite: exclude;',
      '  background-size: 200% 100%;', '  background-repeat: repeat-x;', '  background-position: 200% 0;',
      '}',
      '[data-testid="todo-panel"]::before {',
      "  background-image: linear-gradient(100deg, transparent 0%, transparent 12%, rgba(134, 188, 255, 0.14) 16%, rgba(134, 188, 255, 0.62) 20%, #86bcff 22%, #e5ddff 25%, #f3f5ff 26.5%, #cbb8ff 28%, rgba(134, 188, 255, 0.38) 32%, transparent 38%, transparent 62%, rgba(134, 188, 255, 0.14) 66%, rgba(134, 188, 255, 0.62) 70%, #86bcff 72%, #e5ddff 75%, #f3f5ff 76.5%, #cbb8ff 78%, rgba(134, 188, 255, 0.38) 82%, transparent 88%, transparent 100%);",
      '  opacity: 0;', '  transition: opacity 480ms ease;', '  animation: dsh-beam-todo-sweep 7s linear infinite;', '  animation-play-state: paused;',
      '}',
      '[data-testid="todo-panel"][data-dsh-beam-todo-active]::before { opacity: 0.86; animation-play-state: running; }',
      '[data-testid="todo-panel"]::after {',
      '  background-color: #27b681;',
      "  background-image: linear-gradient(100deg, transparent 0%, transparent 18%, rgba(222, 255, 237, 0.12) 22%, rgba(236, 255, 243, 0.66) 26%, #d9ffeb 28%, #9df5c9 30%, rgba(157, 245, 201, 0.32) 32%, transparent 36%, transparent 64%, rgba(222, 255, 237, 0.12) 68%, rgba(236, 255, 243, 0.66) 72%, #d9ffeb 74%, #9df5c9 76%, transparent 82%, transparent 100%);",
      '  opacity: 0; clip-path: inset(0 100% 0 0);',
      '}',
      '[data-testid="todo-panel"][data-dsh-beam-todo-done]::after {',
      '  animation: dsh-beam-todo-green-fill 850ms cubic-bezier(0.22, 1, 0.36, 1) 500ms both, dsh-beam-todo-sweep 9s linear infinite 1350ms;',
      '}',
      '@keyframes dsh-beam-todo-sweep { from { background-position: 200% 0; } to { background-position: 0% 0; } }',
      '@keyframes dsh-beam-todo-green-fill { from { opacity: 0; clip-path: inset(0 100% 0 0); } 20% { opacity: 0.72; } to { opacity: 0.62; clip-path: inset(0 0 0 0); } }',
      '@media (hover: hover) { [data-testid="todo-panel"][data-dsh-beam-todo-active]:hover::before { opacity: 1; } }',
      '@media (prefers-reduced-motion: reduce) {',
      '  [data-testid="todo-panel"]::before { animation: none; transition: none; background-position: 50% 0; }',
      '  [data-testid="todo-panel"][data-dsh-beam-todo-active]::before { opacity: 0.86; }',
      '  [data-testid="todo-panel"][data-dsh-beam-todo-done]::after { animation: none; clip-path: none; opacity: 0.6; background-position: 50% 0; }',
      '}',
      ':root[data-dsh-beam-reduced-motion] [data-testid="todo-panel"]::before { animation: none; transition: none; background-position: 50% 0; }',
      ':root[data-dsh-beam-reduced-motion] [data-testid="todo-panel"][data-dsh-beam-todo-active]::before { opacity: 0.86; }',
      ':root[data-dsh-beam-reduced-motion] [data-testid="todo-panel"][data-dsh-beam-todo-done]::after { animation: none; clip-path: none; opacity: 0.6; background-position: 50% 0; }',
      "body:not([data-ds-dark-theme]) [data-testid=\"todo-panel\"]::before { background-image: linear-gradient(100deg, transparent 0%, transparent 12%, rgba(34, 106, 214, 0.16) 16%, rgba(34, 106, 214, 0.72) 20%, #2563d9 22%, #7b61ff 25%, #b6a5ff 26.5%, #a68cff 28%, rgba(34, 106, 214, 0.46) 32%, transparent 38%, transparent 62%, rgba(34, 106, 214, 0.16) 66%, rgba(34, 106, 214, 0.72) 70%, #2563d9 72%, #7b61ff 75%, #b6a5ff 76.5%, #a68cff 78%, rgba(34, 106, 214, 0.46) 82%, transparent 88%, transparent 100%); }",
      "body:not([data-ds-dark-theme]) [data-testid=\"todo-panel\"]::after { background-color: #1d9a69; background-image: linear-gradient(100deg, transparent 0%, transparent 18%, rgba(255, 255, 255, 0.20) 22%, rgba(255, 255, 255, 0.78) 26%, #ffffff 28%, #a7f3d0 30%, rgba(167, 243, 208, 0.32) 32%, transparent 36%, transparent 64%, rgba(255, 255, 255, 0.20) 68%, rgba(255, 255, 255, 0.78) 72%, #ffffff 74%, #a7f3d0 76%, transparent 82%, transparent 100%); }",
      '@media (forced-colors: active) { [data-testid="todo-panel"]::before, [data-testid="todo-panel"]::after { display: none !important; } }',
    ].join('\n');

    // Small brand marks shown before the model name (composer trigger, current
    // value and option rows). Paths come from the MIT-licensed @lobehub/icons
    // static set and CC0 simple-icons (Gemini); they are masked with currentColor
    // so they follow the host text color in both themes.
    const MODEL_LOGOS = {"deepseek":{"viewBox":"0 0 24 24","paths":["M23.748 4.482c-.254-.124-.364.113-.512.234-.051.039-.094.09-.137.136-.372.397-.806.657-1.373.626-.829-.046-1.537.214-2.163.848-.133-.782-.575-1.248-1.247-1.548-.352-.156-.708-.311-.955-.65-.172-.241-.219-.51-.305-.774-.055-.16-.11-.323-.293-.35-.2-.031-.278.136-.356.276-.313.572-.434 1.202-.422 1.84.027 1.436.633 2.58 1.838 3.393.137.093.172.187.129.323-.082.28-.18.552-.266.833-.055.179-.137.217-.329.14a5.526 5.526 0 01-1.736-1.18c-.857-.828-1.631-1.742-2.597-2.458a11.365 11.365 0 00-.689-.471c-.985-.957.13-1.743.388-1.836.27-.098.093-.432-.779-.428-.872.004-1.67.295-2.687.684a3.055 3.055 0 01-.465.137 9.597 9.597 0 00-2.883-.102c-1.885.21-3.39 1.102-4.497 2.623C.082 8.606-.231 10.684.152 12.85c.403 2.284 1.569 4.175 3.36 5.653 1.858 1.533 3.997 2.284 6.438 2.14 1.482-.085 3.133-.284 4.994-1.86.47.234.962.327 1.78.397.63.059 1.236-.03 1.705-.128.735-.156.684-.837.419-.961-2.155-1.004-1.682-.595-2.113-.926 1.096-1.296 2.746-2.642 3.392-7.003.05-.347.007-.565 0-.845-.004-.17.035-.237.23-.256a4.173 4.173 0 001.545-.475c1.396-.763 1.96-2.015 2.093-3.517.02-.23-.004-.467-.247-.588zM11.581 18c-2.089-1.642-3.102-2.183-3.52-2.16-.392.024-.321.471-.235.763.09.288.207.486.371.739.114.167.192.416-.113.603-.673.416-1.842-.14-1.897-.167-1.361-.802-2.5-1.86-3.301-3.307-.774-1.393-1.224-2.887-1.298-4.482-.02-.386.093-.522.477-.592a4.696 4.696 0 011.529-.039c2.132.312 3.946 1.265 5.468 2.774.868.86 1.525 1.887 2.202 2.891.72 1.066 1.494 2.082 2.48 2.914.348.292.625.514.891.677-.802.09-2.14.11-3.054-.614zm1-6.44a.306.306 0 01.415-.287.302.302 0 01.2.288.306.306 0 01-.31.307.303.303 0 01-.304-.308zm3.11 1.596c-.2.081-.399.151-.59.16a1.245 1.245 0 01-.798-.254c-.274-.23-.47-.358-.552-.758a1.73 1.73 0 01.016-.588c.07-.327-.008-.537-.239-.727-.187-.156-.426-.199-.688-.199a.559.559 0 01-.254-.078c-.11-.054-.2-.19-.114-.358.028-.054.16-.186.192-.21.356-.202.767-.136 1.146.016.352.144.618.408 1.001.782.391.451.462.576.685.914.176.265.336.537.445.848.067.195-.019.354-.25.452z"]},"chatglm":{"viewBox":"0 0 24 24","paths":["M9.917 2c4.906 0 10.178 3.947 8.93 10.58-.014.07-.037.14-.057.21l-.003-.277c-.083-3-1.534-8.934-8.87-8.934-3.393 0-8.137 3.054-7.93 8.158-.04 4.778 3.555 8.4 7.95 8.332l.073-.001c1.2-.033 2.763-.429 3.1-1.657.063-.031.26.534.268.598.048.256.112.369.192.34.981-.348 2.286-1.222 1.952-2.38-.176-.61-1.775-.147-1.921-.347.418-.979 2.234-.926 3.153-.716.443.102.657.38 1.012.442.29.052.981-.2.96.242C17.226 19.632 13.833 22 9.918 22 3.654 22 0 16.574 0 11.737 0 5.947 4.959 2 9.917 2zM9.9 5.3c.484 0 1.125.225 1.38.585 3.669.145 4.313 2.686 4.694 5.444.255 1.838.315 2.3.182 1.387l.083.59c.068.448.554.737.982.516.144-.075.254-.231.328-.47a.2.2 0 01.258-.13l.625.22a.2.2 0 01.124.238 2.172 2.172 0 01-.51.92c-.878.917-2.757.664-3.08-.62-.14-.554-.055-.626-.345-1.242-.292-.621-1.238-.709-1.69-.295-.345.315-.407.805-.406 1.282L12.6 15.9a.9.9 0 01-.9.9h-1.4a.9.9 0 01-.9-.9v-.65a1.15 1.15 0 10-2.3 0v.65a.9.9 0 01-.9.9H4.8a.9.9 0 01-.9-.9l.035-3.239c.012-1.884.356-3.658 2.47-4.134.2-.045.252.13.29.342.025.154.043.252.053.294.701 3.058 1.75 4.299 3.144 3.722l.66-.331.254-.13c.158-.082.25-.131.276-.15.012-.01-.165-.206-.407-.464l-1.012-1.067a8.925 8.925 0 01-.199-.216c-.047-.034-.116.068-.208.306-.074.157-.251.252-.272.326-.013.058.108.298.362.72.164.288.22.508-.31.343-1.04-.8-1.518-2.273-1.684-3.725-.004-.035-.162-1.913-.162-1.913a1.2 1.2 0 011.113-1.281L9.9 5.3zm12.994 8.68c.037.697-.403.704-1.213.591l-1.783-.276c-.265-.053-.385-.099-.313-.147.47-.315 3.268-.93 3.31-.168zm-.915-.083l-.926.042c-.85.077-1.452.24.338.336l.103.003c.815.012 1.264-.359.485-.381zm1.667-3.601h.01c.79.398.067 1.03-.65 1.393-.14.07-.491.176-1.052.315-.241.04-.457.092-.333.16l.01.005c1.952.958-3.123 1.534-2.495 1.285l.38-.148c.68-.266 1.614-.682 1.666-1.337.038-.48 1.253-.442 1.493-.968.048-.106 0-.236-.144-.389-.05-.047-.094-.094-.107-.148-.073-.305.7-.431 1.222-.168zm-2.568-.474c-.135 1.198-2.479 4.192-1.949 2.863l.017-.042c.298-.717.376-2.221 1.337-3.221.25-.26.636.035.595.4zm-7.976-.253c.02-.694 1.002-.968 1.346-.347.01-1.274-1.941-.768-1.346.347z"]},"qwen":{"viewBox":"0 0 24 24","paths":["M19.713 2.825h-5.907c0-.251-.066-.503-.196-.728L12.819.728A1.46 1.46 0 0 0 11.559 0h-1.58c-.52 0-1 .275-1.26.728l-2.42 4.19a1.45 1.45 0 0 0 0 1.453l.791 1.37c.26.448.74.727 1.26.727h11.36c.52 0 1-.275 1.26-.728l.79-1.37a1.45 1.45 0 0 0 0-1.451l-.79-1.37a1.46 1.46 0 0 0-1.26-.728zM.195 9.905l2.951 5.115a1.46 1.46 0 0 0-.531.531l-.791 1.37a1.45 1.45 0 0 0 0 1.452l.79 1.37c.26.448.74.727 1.26.727h4.84c.52 0 1-.275 1.26-.728l.79-1.37a1.45 1.45 0 0 0 0-1.451L5.086 7.083a1.46 1.46 0 0 0-1.26-.728h-1.58c-.52 0-1 .276-1.26.728l-.79 1.37a1.45 1.45 0 0 0 0 1.452m15.888 13.367 2.951-5.115c.217.125.469.196.728.196h1.582c.52 0 1-.275 1.26-.728l.79-1.37a1.45 1.45 0 0 0 0-1.451l-2.42-4.191a1.46 1.46 0 0 0-1.259-.728h-1.582c-.52 0-1 .276-1.259.728l-5.678 9.838a1.45 1.45 0 0 0 0 1.452l.79 1.37c.26.448.74.727 1.26.727h1.582c.52 0 1-.275 1.26-.728z"]},"kimi":{"viewBox":"0 0 24 24","paths":["M21.846 0a1.923 1.923 0 110 3.846H20.15a.226.226 0 01-.227-.226V1.923C19.923.861 20.784 0 21.846 0z","M11.065 11.199l7.257-7.2c.137-.136.06-.41-.116-.41H14.3a.164.164 0 00-.117.051l-7.82 7.756c-.122.12-.302.013-.302-.179V3.82c0-.127-.083-.23-.185-.23H3.186c-.103 0-.186.103-.186.23V19.77c0 .128.083.23.186.23h2.69c.103 0 .186-.102.186-.23v-3.25c0-.069.025-.135.069-.178l2.424-2.406a.158.158 0 01.205-.023l6.484 4.772a7.677 7.677 0 003.453 1.283c.108.012.2-.095.2-.23v-3.06c0-.117-.07-.212-.164-.227a5.028 5.028 0 01-2.027-.807l-5.613-4.064c-.117-.078-.132-.279-.028-.381z"]},"minimax":{"viewBox":"0 0 24 24","paths":["M16.278 2c1.156 0 2.093.927 2.093 2.07v12.501a.74.74 0 00.744.709.74.74 0 00.743-.709V9.099a2.06 2.06 0 012.071-2.049A2.06 2.06 0 0124 9.1v6.561a.649.649 0 01-.652.645.649.649 0 01-.653-.645V9.1a.762.762 0 00-.766-.758.762.762 0 00-.766.758v7.472a2.037 2.037 0 01-2.048 2.026 2.037 2.037 0 01-2.048-2.026v-12.5a.785.785 0 00-.788-.753.785.785 0 00-.789.752l-.001 15.904A2.037 2.037 0 0113.441 22a2.037 2.037 0 01-2.048-2.026V18.04c0-.356.292-.645.652-.645.36 0 .652.289.652.645v1.934c0 .263.142.506.372.638.23.131.514.131.744 0a.734.734 0 00.372-.638V4.07c0-1.143.937-2.07 2.093-2.07zm-5.674 0c1.156 0 2.093.927 2.093 2.07v11.523a.648.648 0 01-.652.645.648.648 0 01-.652-.645V4.07a.785.785 0 00-.789-.78.785.785 0 00-.789.78v14.013a2.06 2.06 0 01-2.07 2.048 2.06 2.06 0 01-2.071-2.048V9.1a.762.762 0 00-.766-.758.762.762 0 00-.766.758v3.8a2.06 2.06 0 01-2.071 2.049A2.06 2.06 0 010 12.9v-1.378c0-.357.292-.646.652-.646.36 0 .653.29.653.646V12.9c0 .418.343.757.766.757s.766-.339.766-.757V9.099a2.06 2.06 0 012.07-2.048 2.06 2.06 0 012.071 2.048v8.984c0 .419.343.758.767.758.423 0 .766-.339.766-.758V4.07c0-1.143.937-2.07 2.093-2.07z"]},"stepfun":{"viewBox":"0 0 24 24","paths":["M12 0C5.372 0 0 5.372 0 12s5.372 12 12 12 12-5.372 12-12S18.628 0 12 0zM8.762 19.614H4.376v-4.386h4.386v4.386zm5.423 0H9.798v-4.386h4.387v4.386zm0-5.42H9.798V9.81h4.387v4.386zm0-5.418H9.798V4.39h4.387v4.386zm5.422-.004h-4.386V4.386h4.386v4.386z"]},"hunyuan":{"viewBox":"0 0 24 24","paths":["M12 0c6.627 0 12 5.373 12 12s-5.373 12-12 12S0 18.627 0 12 5.373 0 12 0zm1.652 1.123l-.01-.001c.533.097 1.023.233 1.41.404 6.084 2.683 7.396 9.214 1.601 14.338a3.781 3.781 0 01-5.337-.328 3.654 3.654 0 01-.884-3.044c-1.934.6-3.295 2.305-3.524 4.45-.204 1.912.324 4.044 2.056 5.634l.245.067C10.1 22.876 11.036 23 12 23c6.075 0 11-4.925 11-11 0-5.513-4.056-10.08-9.348-10.877zM2.748 6.21c-.178.269-.348.536-.51.803l-.235.394.078-.167A10.957 10.957 0 001 12c0 4.919 3.228 9.083 7.682 10.49l.214.065C3.523 18.528 2.84 14.149 6.47 8.68A2.234 2.234 0 102.748 6.21zm10.157-5.172c4.408 1.33 3.61 5.41 2.447 6.924-.86 1.117-2.922 1.46-3.708 2.238-.666.657-1.077 1.462-1.212 2.291A5.303 5.303 0 0112 12.258a5.672 5.672 0 001.404-11.169 10.51 10.51 0 00-.5-.052z"]},"doubao":{"viewBox":"0 0 24 24","paths":["M5.31 15.756c.172-3.75 1.883-5.999 2.549-6.739-3.26 2.058-5.425 5.658-6.358 8.308v1.12C1.501 21.513 4.226 24 7.59 24a6.59 6.59 0 002.2-.375c.353-.12.7-.248 1.039-.378.913-.899 1.65-1.91 2.243-2.992-4.877 2.431-7.974.072-7.763-4.5l.002.001z","M22.57 10.283c-1.212-.901-4.109-2.404-7.397-2.8.295 3.792.093 8.766-2.1 12.773a12.782 12.782 0 01-2.244 2.992c3.764-1.448 6.746-3.457 8.596-5.219 2.82-2.683 3.353-5.178 3.361-6.66a2.737 2.737 0 00-.216-1.084v-.002zM14.303 1.867C12.955.7 11.248 0 9.39 0 7.532 0 5.883.677 4.545 1.807 2.791 3.29 1.627 5.557 1.5 8.125v9.201c.932-2.65 3.097-6.25 6.357-8.307.5-.318 1.025-.595 1.569-.829 1.883-.801 3.878-.932 5.746-.706-.222-2.83-.718-5.002-.87-5.617h.001z","M17.305 4.961a199.47 199.47 0 01-1.08-1.094c-.202-.213-.398-.419-.586-.622l-1.333-1.378c.151.615.648 2.786.869 5.617 3.288.395 6.185 1.898 7.396 2.8-1.306-1.275-3.475-3.487-5.266-5.323z"]},"grok":{"viewBox":"0 0 24 24","paths":["M9.27 15.29l7.978-5.897c.391-.29.95-.177 1.137.272.98 2.369.542 5.215-1.41 7.169-1.951 1.954-4.667 2.382-7.149 1.406l-2.711 1.257c3.889 2.661 8.611 2.003 11.562-.953 2.341-2.344 3.066-5.539 2.388-8.42l.006.007c-.983-4.232.242-5.924 2.75-9.383.06-.082.12-.164.179-.248l-3.301 3.305v-.01L9.267 15.292M7.623 16.723c-2.792-2.67-2.31-6.801.071-9.184 1.761-1.763 4.647-2.483 7.166-1.425l2.705-1.25a7.808 7.808 0 00-1.829-1A8.975 8.975 0 005.984 5.83c-2.533 2.536-3.33 6.436-1.962 9.764 1.022 2.487-.653 4.246-2.34 6.022-.599.63-1.199 1.259-1.682 1.925l7.62-6.815"]},"openai":{"viewBox":"0 0 24 24","paths":["M9.205 8.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357 1.356-.523 2.117-.523 2.854 0 4.662 2.212 4.662 4.566 0 .167 0 .357-.024.547l-4.71-2.759a.797.797 0 00-.856 0l-5.97 3.473zm10.609 8.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473 1.95-1.118a.433.433 0 01.476 0l4.543 2.617c1.309.76 2.189 2.378 2.189 3.948 0 1.808-1.07 3.473-2.76 4.163zM7.802 12.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545 1.95-4.472 4.591-4.472 1 0 1.927.333 2.712.928L8.23 5.067c-.285.166-.428.404-.428.737v6.898zM12 15.128l-2.795-1.57v-3.33L12 8.658l2.795 1.57v3.33L12 15.128zm1.796 7.23c-1 0-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974 1.142c.167.095.238.238.238.428v5.233c0 2.545-1.974 4.472-4.614 4.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482 4.482 0 014.21 6.327v5.423c0 .333.143.571.428.738l5.947 3.449-1.95 1.118a.432.432 0 01-.476 0zm-.262 3.9c-2.688 0-4.662-2.021-4.662-4.519 0-.19.024-.38.047-.57l4.686 2.71c.286.167.571.167.856 0l5.97-3.448v2.26c0 .19-.07.333-.237.428l-4.543 2.616c-.619.357-1.356.523-2.117.523zm5.899 2.83a5.947 5.947 0 005.827-4.756C22.287 18.339 24 15.84 24 13.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498 0-3.401-2.759-5.947-5.946-5.947-.642 0-1.26.095-1.88.31A5.962 5.962 0 0010.205 0a5.947 5.947 0 00-5.827 4.757C1.713 5.447 0 7.945 0 10.49c0 1.666.713 3.283 1.998 4.448-.119.5-.19 1-.19 1.499 0 3.401 2.759 5.946 5.946 5.946.642 0 1.26-.095 1.88-.309a5.96 5.96 0 004.162 1.713z"]},"anthropic":{"viewBox":"0 0 24 24","paths":["M13.827 3.52h3.603L24 20h-3.603l-6.57-16.48zm-7.258 0h3.767L16.906 20h-3.674l-1.343-3.461H5.017l-1.344 3.46H0L6.57 3.522zm4.132 9.959L8.453 7.687 6.205 13.48H10.7z"]},"gemini":{"viewBox":"0 0 24 24","paths":["M11.04 19.32Q12 21.51 12 24q0-2.49.93-4.68.96-2.19 2.58-3.81t3.81-2.55Q21.51 12 24 12q-2.49 0-4.68-.93a12.3 12.3 0 0 1-3.81-2.58 12.3 12.3 0 0 1-2.58-3.81Q12 2.49 12 0q0 2.49-.96 4.68-.93 2.19-2.55 3.81a12.3 12.3 0 0 1-3.81 2.58Q2.49 12 0 12q2.49 0 4.68.96 2.19.93 3.81 2.55t2.55 3.81"]},"meta":{"viewBox":"0 0 24 24","paths":["M6.897 4c1.915 0 3.516.932 5.43 3.376l.282-.373c.19-.246.383-.484.58-.71l.313-.35C14.588 4.788 15.792 4 17.225 4c1.273 0 2.469.557 3.491 1.516l.218.213c1.73 1.765 2.917 4.71 3.053 8.026l.011.392.002.25c0 1.501-.28 2.759-.818 3.7l-.14.23-.108.153c-.301.42-.664.758-1.086 1.009l-.265.142-.087.04a3.493 3.493 0 01-.302.118 4.117 4.117 0 01-1.33.208c-.524 0-.996-.067-1.438-.215-.614-.204-1.163-.56-1.726-1.116l-.227-.235c-.753-.812-1.534-1.976-2.493-3.586l-1.43-2.41-.544-.895-1.766 3.13-.343.592C7.597 19.156 6.227 20 4.356 20c-1.21 0-2.205-.42-2.936-1.182l-.168-.184c-.484-.573-.837-1.311-1.043-2.189l-.067-.32a8.69 8.69 0 01-.136-1.288L0 14.468c.002-.745.06-1.49.174-2.23l.1-.573c.298-1.53.828-2.958 1.536-4.157l.209-.34c1.177-1.83 2.789-3.053 4.615-3.16L6.897 4zm-.033 2.615l-.201.01c-.83.083-1.606.673-2.252 1.577l-.138.199-.01.018c-.67 1.017-1.185 2.378-1.456 3.845l-.004.022a12.591 12.591 0 00-.207 2.254l.002.188c.004.18.017.36.04.54l.043.291c.092.503.257.908.486 1.208l.117.137c.303.323.698.492 1.17.492 1.1 0 1.796-.676 3.696-3.641l2.175-3.4.454-.701-.139-.198C9.11 7.3 8.084 6.616 6.864 6.616zm10.196-.552l-.176.007c-.635.048-1.223.359-1.82.933l-.196.198c-.439.462-.887 1.064-1.367 1.807l.266.398c.18.274.362.56.55.858l.293.475 1.396 2.335.695 1.114c.583.926 1.03 1.6 1.408 2.082l.213.262c.282.326.529.54.777.673l.102.05c.227.1.457.138.718.138.176.002.35-.023.518-.073.338-.104.61-.32.813-.637l.095-.163.077-.162c.194-.459.29-1.06.29-1.785l-.006-.449c-.08-2.871-.938-5.372-2.2-6.798l-.176-.189c-.67-.683-1.444-1.074-2.27-1.074z"]},"mistral":{"viewBox":"0 0 24 24","paths":["M3.428 3.4h3.429v3.428h3.429v3.429h-.002 3.431V6.828h3.427V3.4h3.43v13.714H24v3.429H13.714v-3.428h-3.428v-3.429h-3.43v3.428h3.43v3.429H0v-3.429h3.428V3.4zm10.286 13.715h3.428v-3.429h-3.427v3.429z"]},"yi":{"viewBox":"0 0 24 24","paths":["M18.62 13.927c.611 0 1.107.505 1.107 1.128v5.817c0 .623-.496 1.128-1.108 1.128a1.118 1.118 0 01-1.108-1.128v-5.817c0-.623.496-1.128 1.108-1.128zM16.59 3.052a1.094 1.094 0 011.562-.129c.466.404.522 1.116.126 1.59l-5.938 7.111v9.147c0 .624-.496 1.129-1.108 1.129a1.118 1.118 0 01-1.108-1.129v-9.477l.003-.088.01-.087c.015-.232.102-.462.261-.654l6.192-7.413zM2.906 2.256a1.094 1.094 0 011.559.157l4.387 5.45a1.142 1.142 0 01-.155 1.587 1.094 1.094 0 01-1.559-.157l-4.387-5.45a1.144 1.144 0 01.06-1.498l.095-.09z"]},"spark":{"viewBox":"0 0 24 24","paths":["M11.615 0l6.237 6.107c2.382 2.338 2.823 3.743 3.161 6.15-1.197-1.732-1.776-2.02-4.504-2.772C12.48 8.374 11.095 5.933 11.615 0z","M9.32 2.122C4.771 6.367 2 9.182 2 13.08c0 5.76 4.288 9.788 9.745 9.918 5.457.13 9.441-5.284 9.095-8.403-.347-3.118-4.418-3.81-4.418-3.81 1.69 3.16-.13 8.098-4.894 8.098-5.154 0-6.8-6.02-4.2-9.008.82 1.617 1.879 2.563 2.674 3.273.717.64 1.219 1.09 1.136 1.664-.173 1.213-1.385.866-1.385.866.346.607 3.6 1.473 4.59-1.342.613-1.741-.423-2.789-1.714-4.096-1.632-1.651-3.672-3.717-3.31-8.118z"]},"baichuan":{"viewBox":"0 0 24 24","paths":["M7.333 2h-3.2l-2 4.333V17.8L0 22h5.2l2.028-4.2L7.333 2zm7.334 0h-5.2v20h5.2V2zM16.8 7.733H22V22h-5.2V7.733zM22 2h-5.2v4.133H22V2z"]},"sparkle":{"viewBox":"0 0 24 24","paths":["M12 2.2l1.9 7.9 7.9 1.9-7.9 1.9-1.9 7.9-1.9-7.9L2.2 12l7.9-1.9z"]}};
    const LOGO_STYLE_ATTR = 'data-dsh-model-logo-style';
    const modelLogoStyle = (() => {
      const lines = [
        '[data-model-id][data-dsh-model-logo] {',
        '  position: relative;',
        '  padding-left: 18px;',
        '}',
        '[data-model-id][data-dsh-model-logo]::before {',
        '  content: "";',
        '  position: absolute;',
        '  left: 0;',
        '  top: 50%;',
        '  width: 13px;',
        '  height: 13px;',
        '  transform: translateY(-50%);',
        '  pointer-events: none;',
        '  background-color: currentColor;',
        '  opacity: 0.9;',
        '  -webkit-mask: var(--dsh-model-logo-src) center / contain no-repeat;',
        '  mask: var(--dsh-model-logo-src) center / contain no-repeat;',
        '}',
        // The menu's root "模型" cell has only ~190px for name + rate + badge;
        // a logo inset there pushes the name into an ellipsis. Options rows keep it.
        '[data-model-menu] [class*="cellValue"] [data-model-id][data-dsh-model-logo] { padding-left: 0; }',
        '[data-model-menu] [class*="cellValue"] [data-model-id][data-dsh-model-logo]::before { display: none; }',
        '[data-model-menu] button[data-dsh-native-effort-row] { display: none !important; }',
      ];
      for (const key of Object.keys(MODEL_LOGOS)) {
        const entry = MODEL_LOGOS[key];
        const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + entry.viewBox + '" fill="black" fill-rule="evenodd">'
          + entry.paths.map(d => '<path d="' + d + '"/>').join('') + '</svg>';
        const src = 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
        lines.push('[data-model-id][data-dsh-model-logo="' + key + '"] { --dsh-model-logo-src: ' + src + '; }');
      }
      lines.push('[data-model-id][data-dsh-model-logo="sparkle"]::before { opacity: 0.6; }');
      return lines.join('\n');
    })();
    // First match wins; order is significant (deepseek before generic providers).
    const MODEL_MATCHERS = [
      ['deepseek', /deepseek/],
      ['chatglm', /chatglm|zhipu|glm[-\s]?\d|\bglm\b/],
      ['qwen', /qwen|qwq|tongyi/],
      ['kimi', /kimi|moonshot/],
      ['minimax', /minimax|abab/],
      ['stepfun', /step[-\s]?\d|stepfun/],
      ['hunyuan', /hunyuan|(^|[^a-z])hy\d/],
      ['doubao', /doubao|seed[-\s]?\d/],
      ['grok', /grok/],
      ['openai', /openai|\bgpt|^o[134]\b/],
      ['anthropic', /anthropic|claude|sonnet|opus|haiku/],
      ['gemini', /gemini|gemma/],
      ['meta', /llama|meta[-\s]?llama|^meta$/],
      ['mistral', /mistral|mixtral|codestral|devstral/],
      ['yi', /\byi[-\s]|yi[-\s]?(large|light|vl|chat)/],
      ['spark', /spark|xunfei/],
      ['baichuan', /baichuan/],
    ];
    function modelLogoKey(providerId, modelId, name) {
      const hay = ((modelId || '') + ' ' + (name || '') + ' ' + (providerId || '')).toLowerCase();
      for (const [key, pattern] of MODEL_MATCHERS) if (pattern.test(hay)) return key;
      return 'sparkle';
    }
    // Optional brand tint for the idle border. It is only published when the
    // config is enabled, the color mode is custom and no explicit idle colors
    // are stored, so it never overrides a user palette.
    const MODEL_ACCENT_COLORS = {
      deepseek: ['#4d6bfe', '#7da2ff'], chatglm: ['#426bff', '#72a0ff'], qwen: ['#615ced', '#a28cff'],
      kimi: ['#7b61ff', '#b3a1ff'], minimax: ['#e2476f', '#ff8a9f'], stepfun: ['#5d6dff', '#95a3ff'],
      hunyuan: ['#2b8cff', '#72bdff'], doubao: ['#3d7bff', '#79a9ff'], grok: ['#8594aa', '#b8c4d8'],
      openai: ['#0a9070', '#58c7a3'], anthropic: ['#c45f3e', '#f1a78d'], gemini: ['#4285f4', '#a17aff'],
      meta: ['#0866ff', '#5c93ff'], mistral: ['#e76300', '#ffad5c'], yi: ['#149d90', '#65d6c5'],
      spark: ['#1a8cff', '#6abaff'], baichuan: ['#3d8bff', '#7bc0ff'],
    };
    const CIRCADIAN_TINTS = {
      dawn: ['#2dd4bf', '#38bdf8'],
      day: ['#4d8cff', '#60a5fa'],
      dusk: ['#f59e0b', '#fb7185'],
      night: ['#6366f1', '#a78bfa'],
    };
    const CIRCADIAN_TINT_CSS = Object.entries(CIRCADIAN_TINTS).map(([key, pair]) =>
      ':root[data-dsh-beam-circadian="' + key + '"] [data-dsh-composer-beam], :root[data-dsh-beam-circadian="' + key + '"] [data-dsh-beam-msg-marquee] { --dsh-beam-cool-a: ' + pair[0] + '; --dsh-beam-cool-b: ' + pair[1] + '; }').join('\n');
    let circadianTintEnabled = false;
    function currentCircadianBand() {
      const hour = new Date().getHours();
      if (hour >= 5 && hour < 10) return 'dawn';
      if (hour >= 10 && hour < 17) return 'day';
      if (hour >= 17 && hour < 21) return 'dusk';
      return 'night';
    }
    function syncCircadianTint() {
      const root = typeof document !== 'undefined' && document.documentElement ? document.documentElement : null;
      if (root === null) return;
      if (!circadianTintEnabled) {
        if (root.hasAttribute('data-dsh-beam-circadian')) root.removeAttribute('data-dsh-beam-circadian');
        return;
      }
      const band = currentCircadianBand();
      if (root.getAttribute('data-dsh-beam-circadian') !== band) root.setAttribute('data-dsh-beam-circadian', band);
    }
    const MODEL_ACCENT_CSS = Object.entries(MODEL_ACCENT_COLORS).map(([key, pair]) =>
      ':root[data-dsh-beam-model="' + key + '"] [data-dsh-composer-beam], :root[data-dsh-beam-model="' + key + '"] [data-dsh-beam-msg-marquee] { --dsh-beam-cool-a: ' + pair[0] + '; --dsh-beam-cool-b: ' + pair[1] + '; }').join('\n');
    let modelAccentEnabled = false;
    // Last effort hue shown by an EffortPanel. A beam that mounts after the
    // panel's effect (session switch / remount) picks this up immediately.
    let activeThinkingHue = '#6ea8fe';
    function syncModelAccent() {
      const root = typeof document !== 'undefined' && document.documentElement ? document.documentElement : null;
      if (root === null) return;
      let key = null;
      if (modelAccentEnabled) {
        for (const card of document.querySelectorAll('[data-composer-card]')) {
          const node = card.querySelector('[data-model-id]');
          if (node === null) continue;
          const candidate = modelLogoKey(
            node.getAttribute('data-provider-id') || '',
            node.getAttribute('data-model-id') || '',
            node.textContent || '',
          );
          if (Object.prototype.hasOwnProperty.call(MODEL_ACCENT_COLORS, candidate)) key = candidate;
          break;
        }
      }
      if (key === null) {
        if (root.hasAttribute('data-dsh-beam-model')) root.removeAttribute('data-dsh-beam-model');
      } else if (root.getAttribute('data-dsh-beam-model') !== key) {
        root.setAttribute('data-dsh-beam-model', key);
      }
    }
    function decorateModelLogos() {
      const nodes = document.querySelectorAll('[data-model-id]');
      for (const node of nodes) {
        const providerId = node.getAttribute('data-provider-id') || '';
        const modelId = node.getAttribute('data-model-id') || '';
        const key = modelLogoKey(providerId, modelId, node.textContent || '');
        if (node.getAttribute('data-dsh-model-logo') !== key) node.setAttribute('data-dsh-model-logo', key);
      }
    }
    // Sent user-message marquee: tag only real, already-sent bubbles. The host
    // marks in-flight steering and optimistic echoes on the row that contains
    // the bubble, so those rows keep their bubble untouched until the message
    // has actually landed. Everything else on the row (attachments, actions)
    // is outside the bubble and is never decorated.
    let messageVisibility = null;
    // Sent-message marquee switch (settings field `messageMarquee`, default on).
    // When off the decorator strips every trace of the ring from the bubbles and
    // stops observing them; turning it back on decorates them again. Updated from
    // the same optimistic settings pipeline as the colours, so the click flips
    // the page immediately and a failed save rolls it back.
    let messageMarqueeEnabled = true;
    // Bubbles currently handed to the IntersectionObserver. Observed targets
    // are held strongly by the observer, so removed/replaced rows must be
    // unobserved (a long virtualised chat would otherwise retain old nodes).
    const observedMessageBubbles = new Set();
    // Bubbles whose visible ring already spins on the composer's clock, keyed
    // by the layer and startTime it was locked to, so repeated decoration
    // passes stay cheap. Replaced on cleanup: unmounting pauses every ring.
    let marqueePhaseLocks = new WeakMap();
    // The live composer beam. Settings preview cards also carry
    // data-composer-card and data-dsh-composer-beam, but are never the source
    // of truth for the session ring.
    function liveComposerBeam() {
      if (typeof document.querySelector !== 'function') return null;
      return document.querySelector('[data-composer-card]:not(.dsh-beam-settings-preview-card) [data-dsh-composer-beam]');
    }
    // What the composer ring currently shows, read once per decoration pass:
    //   mode       'idle'  idle ring (also during the startup sweep and while
    //                      the composer is not busy)
    //              'busy'  busy (rainbow) ring rotating at 3.2s
    //              'leaving' busy ring frozen while the rainbow retracts; its
    //                      own busy layer is paused, so no clock is needed
    //   idleClock  startTime of the composer's idle ring (.dsh-beam-cool::before, 9s)
    //   busyClock  startTime of the composer's busy ring (.dsh-beam-rgb::before, 3.2s)
    // Only the clock of the look that is actually on screen is read; the other
    // composer layer is hidden and paused.
    function composerMessageLook() {
      const beam = liveComposerBeam();
      if (beam === null) return { mode: 'idle', idleClock: null, busyClock: null };
      const state = beam.getAttribute('data-state');
      const mode = state === 'busy' ? 'busy' : state === 'leaving' ? 'leaving' : 'idle';
      if (mode === 'idle') {
        const layer = beam.querySelector(':scope > .dsh-beam-cool');
        const animation = layer === null ? null : beamSpinAnimation(layer, '::before');
        const clock = animation !== null && typeof animation.startTime === 'number' ? animation.startTime : null;
        return { mode, idleClock: clock, busyClock: null };
      }
      if (mode === 'leaving') return { mode, idleClock: null, busyClock: null };
      const layer = beam.querySelector(':scope > .dsh-beam-rgb');
      const animation = layer === null ? null : beamSpinAnimation(layer, '::before');
      const clock = animation !== null && typeof animation.startTime === 'number' ? animation.startTime : null;
      return { mode, idleClock: null, busyClock: clock };
    }
    // Every CSS animation starts its own clock, so a bubble ring created at a
    // different moment than the composer ring spins with an unrelated angle and
    // the two running lights never line up. Both sides drive the same @property
    // angle with the same linear spin, so the bubble's visible layer copies the
    // startTime of the composer layer that shows the same look:
    //   bubble ::after  (idle stops, 9s)   ← .dsh-beam-cool::before (9s)
    //   bubble ::before (busy stops, 3.2s) ← .dsh-beam-rgb::before  (3.2s)
    // The hidden layer is paused by CSS, so each bubble runs one animation and
    // needs no clock for the other. Pausing a bubble off-viewport clears its
    // startTime, and every busy burst starts the busy ring on a fresh clock, so
    // the lock is re-applied whenever either side restarts.
    function beamSpinAnimation(root, pseudo) {
      if (typeof root.getAnimations !== 'function') return null;
      let animations;
      try {
        animations = root.getAnimations({ subtree: true });
      } catch {
        return null;
      }
      for (const animation of animations) {
        if (animation.animationName !== 'dsh-composer-beam-spin' && animation.animationName !== 'dsh-beam-rainbow-flow' && animation.animationName !== 'dsh-beam-aurora-drift') continue;
        const effect = animation.effect;
        if (effect !== null && effect !== undefined && effect.pseudoElement === pseudo) return animation;
      }
      return null;
    }
    // Returns true once the visible bubble layer either matches the composer
    // clock or cannot be aligned (old engine, missing layer, unknown state);
    // false only while the engine has yet to start or assign the ring, so the
    // caller retries on the next frame.
    const pendingMarqueePhase = new WeakSet();
    function syncMessageMarqueePhase(bubble, look) {
      if (typeof bubble.getAnimations !== 'function') return true;
      if (prefersReducedMotion()) return true;
      const root = typeof document !== 'undefined' ? document.documentElement : null;
      if (root !== null && (root.hasAttribute('data-dsh-beam-composer-off') || root.hasAttribute('data-dsh-beam-window-blurred'))) return true;
      const state = bubble.getAttribute('data-dsh-beam-msg-state');
      // 'leaving' freezes the bubble's busy layer (the composer's own busy
      // ring is paused during the retract), so there is nothing to align.
      if (state === 'leaving') return true;
      const busy = state === 'busy';
      const ring = beamSpinAnimation(bubble, busy ? '::before' : '::after');
      if (ring === null) return false;
      // A ring that is meant to run but still reads paused is waiting for its
      // style; retry next frame. startTime is only writable once running.
      if (ring.playState !== 'running') return false;
      const clock = busy ? look.busyClock : look.idleClock;
      // The composer layer is there but the engine has not started it yet: ask
      // the caller to retry on the next frame instead of leaving the ring on an
      // unrelated clock.
      if (clock === null) return false;
      if (ring.startTime !== clock) ring.startTime = clock;
      if (typeof ring.startTime !== 'number') return false;
      // The engine snaps the assigned value to its own time resolution (a
      // fraction of a millisecond, far below one degree), so remember the clock
      // that was asked for rather than the value read back.
      marqueePhaseLocks.set(bubble, (busy ? 'busy@' : 'idle@') + clock);
      return true;
    }
    // Cheap gate for the frequent passes: once a bubble's visible layer sits on
    // the current composer clock there is nothing to do until that clock changes
    // (new session, new busy burst) or the layer is restarted.
    function ensureMessageMarqueePhase(bubble, look) {
      const busy = look.mode === 'busy';
      const clock = busy ? look.busyClock : look.idleClock;
      if (clock !== null && marqueePhaseLocks.get(bubble) === (busy ? 'busy@' : 'idle@') + clock) return;
      requestMessageMarqueeSync(bubble, look);
    }
    // The engine only assigns startTime once the ring actually runs, so the lock
    // is retried over the next few frames instead of being applied just once.
    // Retries re-read the composer: a new session or busy burst replaces its ring.
    function requestMessageMarqueeSync(bubble, look, frames) {
      if (frames === undefined && pendingMarqueePhase.has(bubble)) return;
      if (!messageMarqueeEnabled || bubble.isConnected === false || bubble.getAttribute('data-dsh-beam-msg-marquee') !== 'run') {
        pendingMarqueePhase.delete(bubble);
        return;
      }
      const current = look === undefined ? composerMessageLook() : look;
      if (syncMessageMarqueePhase(bubble, current)) {
        pendingMarqueePhase.delete(bubble);
        return;
      }
      const left = frames === undefined ? 4 : frames;
      if (left <= 0 || typeof requestAnimationFrame !== 'function') {
        pendingMarqueePhase.delete(bubble);
        return;
      }
      pendingMarqueePhase.add(bubble);
      requestAnimationFrame(() => requestMessageMarqueeSync(bubble, undefined, left - 1));
    }
    function decorateMessageMarquees() {
      if (!messageMarqueeEnabled) {
        // Off: remove every ring marker (and the state tag) from the bubbles,
        // stop observing them and drop the phase memory. Re-enabling simply
        // runs the normal decoration below, which re-tags and re-observes.
        if (observedMessageBubbles.size > 0) {
          for (const seen of observedMessageBubbles) {
            if (messageVisibility !== null) messageVisibility.unobserve(seen);
          }
          observedMessageBubbles.clear();
        }
        marqueePhaseLocks = new WeakMap();
        for (const node of document.querySelectorAll('[data-dsh-beam-msg-marquee]')) node.removeAttribute('data-dsh-beam-msg-marquee');
        for (const node of document.querySelectorAll('[data-dsh-beam-msg-state]')) node.removeAttribute('data-dsh-beam-msg-state');
        for (const node of document.querySelectorAll('[data-message-bubble]')) node.style.removeProperty('--dsh-beam-thinking-hue');
        return;
      }
      const bubbles = document.querySelectorAll('[data-message-bubble]');
      const live = new Set();
      const look = composerMessageLook();
      for (const bubble of bubbles) {
        const skip = bubble.closest('[data-pending-steering], [data-submission-echo]') !== null;
        if (skip) {
          if (bubble.hasAttribute('data-dsh-beam-msg-marquee')) bubble.removeAttribute('data-dsh-beam-msg-marquee');
          if (bubble.hasAttribute('data-dsh-beam-msg-state')) bubble.removeAttribute('data-dsh-beam-msg-state');
          marqueePhaseLocks.delete(bubble);
          bubble.style.removeProperty('--dsh-beam-thinking-hue');
          continue;
        }
        live.add(bubble);
        if (!bubble.hasAttribute('data-dsh-beam-msg-marquee')) {
          // Without IntersectionObserver (old engines, tests) run everything.
          bubble.setAttribute('data-dsh-beam-msg-marquee', messageVisibility === null ? 'run' : '');
        }
        // Follow the live composer look: busy while its rainbow ring rotates,
        // leaving while that ring is frozen and retracting, idle otherwise.
        const lookState = look.mode;
        if (bubble.getAttribute('data-dsh-beam-msg-state') !== lookState) {
          bubble.setAttribute('data-dsh-beam-msg-state', lookState);
        }
        if (messageVisibility !== null && !observedMessageBubbles.has(bubble)) {
          observedMessageBubbles.add(bubble);
          messageVisibility.observe(bubble);
        }
        // Keep the reasoning hue on the bubble itself: its ring uses the hue
        // variable in thinking mode and must follow a level change right away,
        // even when the bubble mounted after the panel's last effect.
        if (bubble.style.getPropertyValue('--dsh-beam-thinking-hue') !== activeThinkingHue) {
          bubble.style.setProperty('--dsh-beam-thinking-hue', activeThinkingHue);
        }
        if (bubble.getAttribute('data-dsh-beam-msg-marquee') === 'run') {
          ensureMessageMarqueePhase(bubble, look);
        }
      }
      if (observedMessageBubbles.size > 0) {
        for (const seen of [...observedMessageBubbles]) {
          if (live.has(seen)) continue;
          observedMessageBubbles.delete(seen);
          if (messageVisibility !== null) messageVisibility.unobserve(seen);
          marqueePhaseLocks.delete(seen);
          if (!seen.hasAttribute('data-message-bubble')) {
            seen.removeAttribute('data-dsh-beam-msg-marquee');
            seen.removeAttribute('data-dsh-beam-msg-state');
            seen.style.removeProperty('--dsh-beam-thinking-hue');
          }
        }
      }
      for (const stale of document.querySelectorAll('[data-dsh-beam-msg-marquee], [data-dsh-beam-msg-state]')) {
        if (!stale.hasAttribute('data-message-bubble')) {
          stale.removeAttribute('data-dsh-beam-msg-marquee');
          stale.removeAttribute('data-dsh-beam-msg-state');
          stale.style.removeProperty('--dsh-beam-thinking-hue');
          marqueePhaseLocks.delete(stale);
        }
      }
    }
    const TODO_ACTIVE_TEXT = /(?:进行中|進行中|in progress|en progreso|en cours|in Bearbeitung|в процессе|em andamento)/i;
    const TODO_DONE_TEXT = /(?:已完成|completed|完了|completado|terminé|abgeschlossen|завершено|concluído)/i;
    function setTodoFlag(panel, attribute, on) {
      if (on) {
        if (!panel.hasAttribute(attribute)) panel.setAttribute(attribute, '');
      } else if (panel.hasAttribute(attribute)) {
        panel.removeAttribute(attribute);
      }
    }
    function decorateTodoState() {
      for (const panel of document.querySelectorAll('[data-testid="todo-panel"]')) {
        const header = panel.querySelector('button[aria-expanded]');
        const text = (header || panel).textContent || '';
        const active = TODO_ACTIVE_TEXT.test(text);
        const done = !active && TODO_DONE_TEXT.test(text);
        setTodoFlag(panel, 'data-dsh-beam-todo-active', active);
        setTodoFlag(panel, 'data-dsh-beam-todo-done', done);
      }
    }
    // Reasoning-effort chip: the host prints the effort name as flat caption
    // text. A per-level hue with a small dot turns the trigger and the menu
    // rows into a readable scale without changing any host markup or behaviour.
    const EFFORT_STYLE_ATTR = 'data-dsh-effort-style';
    const EFFORT_HUES = {
      off: '#9aa3ad', default: '#94a3b8', low: '#34d399', medium: '#60a5fa',
      high: '#a78bfa', xhigh: '#f59e0b', max: '#fb7185',
    };
    function effortLevelOf(text) {
      const s = (text || '').trim().toLowerCase();
      if (s === '') return null;
      if (/x-?high|extra[\s-]?high|very[\s-]?high|超高|极高/.test(s)) return 'xhigh';
      if (/(^|[^a-z])(max|maximum|highest)([^a-z]|$)/.test(s) || /最高|最大/.test(s)) return 'max';
      if (/(^|[^a-z])high([^a-z]|$)/.test(s) || /(^|[\s(（])高($|[\s)）])/.test(s)) return 'high';
      if (/(^|[^a-z])(medium|med|balanced)([^a-z]|$)/.test(s) || /中等|中/.test(s)) return 'medium';
      if (/(^|[^a-z])(low|minimal|min|light)([^a-z]|$)/.test(s) || /低/.test(s)) return 'low';
      if (/(^|[^a-z])(off|none|disabled)([^a-z]|$)/.test(s) || /关闭|无/.test(s)) return 'off';
      if (/(^|[^a-z])default([^a-z]|$)/.test(s) || /默认/.test(s)) return 'default';
      return null;
    }
    function setEffortLevel(node, level) {
      if (level === null) {
        if (node.hasAttribute('data-dsh-effort-level')) node.removeAttribute('data-dsh-effort-level');
        if (node.hasAttribute('data-dsh-effort-text')) node.removeAttribute('data-dsh-effort-text');
        return;
      }
      if (node.getAttribute('data-dsh-effort-level') !== level) node.setAttribute('data-dsh-effort-level', level);
      const text = (node.textContent || '').trim();
      if (node.getAttribute('data-dsh-effort-text') !== text) node.setAttribute('data-dsh-effort-text', text);
    }
    function decorateEfforts() {
      for (const node of document.querySelectorAll('[class*="triggerEffort"], [class*="triggerCaption"]')) {
        setEffortLevel(node, effortLevelOf(node.textContent));
      }
      for (const row of document.querySelectorAll('[data-model-menu] button[role="menuitemradio"]')) {
        const label = row.querySelector('[class*="modelName"]');
        if (row.querySelector('[data-model-id]') !== null) {
          setEffortLevel(row, null);
          if (label !== null) setEffortLevel(label, null);
          continue;
        }
        const level = effortLevelOf((label || row).textContent);
        setEffortLevel(row, level);
        if (label !== null) setEffortLevel(label, level);
      }
      for (const cell of document.querySelectorAll('[data-model-menu] button[class*="cell"]')) {
        const label = cell.querySelector('[class*="cellLabel"]');
        const value = cell.querySelector('[class*="cellValue"]');
        if (label === null || value === null) continue;
        const isEffort = /effort|reasoning|推理等级|推論強度|推理|強度|esfuerzo|argumentationsaufwand|усилие|esforço|effort de/i.test(label.textContent || '');
        setEffortLevel(value, isEffort ? effortLevelOf(value.textContent) : null);
        // DSH 0.3.0-rc.5's ModelSelect uses a two-level menu: the root menu has
        // navigation cells (role="menuitem", with a chevron) for 模型 / 推理等级
        // that open their own panes. Those are the host's live effort control,
        // not the old inline native effort row this decorator used to disable.
        const isNavigationCell = cell.getAttribute('role') === 'menuitem'
          && cell.querySelector('[class*="cellChevron"]') !== null;
        if (isEffort && !isNavigationCell) {
          if (!cell.hasAttribute('data-dsh-native-effort-row')) {
            cell.setAttribute('data-dsh-native-effort-row', '');
            cell.setAttribute('data-dsh-native-effort-was-disabled', cell.disabled ? '1' : '0');
          }
          if (cell.disabled !== true) cell.disabled = true;
        } else if (cell.hasAttribute('data-dsh-native-effort-row')) {
          const wasDisabled = cell.getAttribute('data-dsh-native-effort-was-disabled') === '1';
          cell.removeAttribute('data-dsh-native-effort-row');
          cell.removeAttribute('data-dsh-native-effort-was-disabled');
          cell.disabled = wasDisabled;
        }
      }
    }
    // The sweeping highlight body is identical on all three effort surfaces;
    // only the inset that keeps it over the text differs per surface.
    const SWEEP_LAYER = [
      '  content: attr(data-dsh-effort-text) / "";',
      '  position: absolute;',
      '  top: 0;',
      '  bottom: 0;',
      '  display: flex;',
      '  align-items: center;',
      '  overflow: hidden;',
      '  pointer-events: none;',
      '  user-select: none;',
      '  white-space: nowrap;',
      '  color: var(--dsh-effort-hi);',
      '  -webkit-mask-image: linear-gradient(105deg, transparent 0%, transparent 38%, #000 44% 56%, transparent 62%, transparent 100%);',
      '  mask-image: linear-gradient(105deg, transparent 0%, transparent 38%, #000 44% 56%, transparent 62%, transparent 100%);',
      '  -webkit-mask-size: 300% 100%;',
      '  mask-size: 300% 100%;',
      '  -webkit-mask-repeat: no-repeat;',
      '  mask-repeat: no-repeat;',
      '  -webkit-mask-position: 100% 0;',
      '  mask-position: 100% 0;',
      '  animation: dsh-effort-sweep 3.2s linear infinite;',
    ];
    const effortStyle = (() => {
      const lines = [
        '@keyframes dsh-effort-sweep {',
        '  0% { -webkit-mask-position: 100% 0; mask-position: 100% 0; }',
        '  100% { -webkit-mask-position: 0% 0; mask-position: 0% 0; }',
        '}',
        '[data-dsh-effort-level] {',
        '  --dsh-effort-text: color-mix(in srgb, var(--dsh-effort-hue) 74%, var(--dsw-alias-label-primary, #fff));',
        '  --dsh-effort-hi: var(--dsw-alias-label-shimmer, #fff);',
        '}',
        '[class*="triggerEffort"][data-dsh-effort-level], [class*="triggerCaption"][data-dsh-effort-level] {',
        '  display: var(--dsh-composer-model-text-display, inline-flex);',
        '  position: relative;',
        '  align-items: center;',
        '  gap: 4px;',
        '  margin-left: 1px;',
        '  padding: 1px 8px 1px 7px;',
        '  border-radius: 999px;',
        '  border: 0.5px solid color-mix(in srgb, var(--dsh-effort-hue) 28%, transparent);',
        '  background: color-mix(in srgb, var(--dsh-effort-hue) 10%, transparent);',
        '  color: var(--dsh-effort-text);',
        '  font-size: 11px;',
        '  font-weight: 500;',
        '  line-height: 17px;',
        '  letter-spacing: 0.02em;',
        '}',
        '[class*="triggerEffort"][data-dsh-effort-level]::before, [class*="triggerCaption"][data-dsh-effort-level]::before {',
        '  content: "";',
        '  width: 5px;',
        '  height: 5px;',
        '  flex: none;',
        '  border-radius: 50%;',
        '  background: var(--dsh-effort-hue);',
        '  box-shadow: 0 0 6px color-mix(in srgb, var(--dsh-effort-hue) 70%, transparent);',
        '}',
        '[class*="triggerEffort"][data-dsh-effort-level]::after, [class*="triggerCaption"][data-dsh-effort-level]::after {',
        '  left: 15px;',
        '  right: 7px;',
        ...SWEEP_LAYER,
        '}',
        'button:disabled [class*="triggerEffort"][data-dsh-effort-level], button:disabled [class*="triggerCaption"][data-dsh-effort-level] { opacity: 0.55; }',
        '[data-model-menu] button[role="menuitemradio"][data-dsh-effort-level] [class*="modelName"] {',
        '  display: inline-flex;',
        '  position: relative;',
        '  align-items: center;',
        '  gap: 6px;',
        '  color: var(--dsh-effort-text);',
        '  font-weight: 500;',
        '}',
        '[data-model-menu] button[role="menuitemradio"][data-dsh-effort-level] [class*="modelName"]::before {',
        '  content: "";',
        '  width: 6px;',
        '  height: 6px;',
        '  flex: none;',
        '  border-radius: 50%;',
        '  background: var(--dsh-effort-hue);',
        '  box-shadow: 0 0 6px color-mix(in srgb, var(--dsh-effort-hue) 70%, transparent);',
        '}',
        '[data-model-menu] button[role="menuitemradio"][data-dsh-effort-level] [class*="modelName"]::after {',
        '  left: 12px;',
        '  right: 0;',
        ...SWEEP_LAYER,
        '}',
        '[data-model-menu] button[class*="cell"] [class*="cellValue"][data-dsh-effort-level] {',
        '  position: relative;',
        '  color: var(--dsh-effort-text);',
        '  font-weight: 500;',
        '}',
        '[data-model-menu] button[class*="cell"] [class*="cellValue"][data-dsh-effort-level]::before {',
        '  content: "";',
        '  display: inline-block;',
        '  width: 6px;',
        '  height: 6px;',
        '  margin-right: 6px;',
        '  vertical-align: 1px;',
        '  border-radius: 50%;',
        '  background: var(--dsh-effort-hue);',
        '}',
        '[data-model-menu] button[class*="cell"] [class*="cellValue"][data-dsh-effort-level]::after {',
        '  left: auto;',
        '  right: 0;',
        '  justify-content: flex-end;',
        ...SWEEP_LAYER,
        '}',
        '@media (prefers-reduced-motion: reduce) {',
        '  [class*="triggerEffort"][data-dsh-effort-level]::after,',
        '  [class*="triggerCaption"][data-dsh-effort-level]::after,',
        '  [data-model-menu] button[role="menuitemradio"][data-dsh-effort-level] [class*="modelName"]::after,',
        '  [data-model-menu] button[class*="cell"] [class*="cellValue"][data-dsh-effort-level]::after { display: none; }',
        '}',
      ];
      for (const key of Object.keys(EFFORT_HUES)) {
        lines.push('[data-dsh-effort-level="' + key + '"] { --dsh-effort-hue: ' + EFFORT_HUES[key] + '; }');
      }
      return lines.join('\n');
    })();
    const COLOR_STYLE_ATTR = 'data-dsh-composer-beam-colors';
    const SETTINGS_NS = 'dsh-composer-beam';
    let activeActivityHintCount = 0;
    const colorModeListeners = new Set();
    // Optimistic settings share one small pending store. A click flips the
    // value (and repaints listeners) immediately; a pending entry stays visible
    // until its own write is acknowledged AND the stored snapshot settles on
    // that value. A stale snapshot (the value before the click, or an earlier
    // queued write landing) must never clear a newer pending entry, otherwise
    // rapid toggling of a two-state switch bounces the UI back and forth until
    // the write queue drains.
    const pendingStore = new Map();
    const pendingFlags = [];
    const notifyPendingListeners = () => { for (const listener of colorModeListeners) listener(); };
    function setPendingValue(key, value) {
      const entry = { key, value, acknowledged: false, ackRevision: undefined };
      pendingStore.set(key, entry);
      notifyPendingListeners();
      return entry;
    }
    function acknowledgePendingTokens(tokens) {
      let changed = false;
      for (const token of tokens) {
        if (!token || pendingStore.get(token.key) !== token) continue;
        token.acknowledged = true;
        token.ackRevision = undefined;
        changed = true;
      }
      if (changed) notifyPendingListeners();
    }
    function clearPendingToken(token) {
      if (!token || pendingStore.get(token.key) !== token) return false;
      pendingStore.delete(token.key);
      notifyPendingListeners();
      return true;
    }
    // Visible value of a field: the pending value while its newest write is
    // in flight or the snapshot has not caught up yet, otherwise the stored
    // one. Records the snapshot revision first seen after the write was
    // acknowledged, so a host-normalised or externally changed value wins once
    // the snapshot actually moves on.
    function readPendingValue(key, snapshot, readStored, settled) {
      const entry = pendingStore.get(key);
      if (entry === undefined) return undefined;
      if (entry.acknowledged && snapshot.status === 'ready') {
        if (settled(readStored(snapshot), entry.value)) {
          pendingStore.delete(key);
          return undefined;
        }
        if (typeof snapshot.revision === 'number') {
          if (entry.ackRevision === undefined) entry.ackRevision = snapshot.revision;
          else if (snapshot.revision !== entry.ackRevision) {
            pendingStore.delete(key);
            return undefined;
          }
        }
      }
      return entry.value;
    }
    function makePendingFlag(key, fallback, readStored) {
      const storedValue = (snapshot) => {
        if (snapshot.status !== 'ready' || !snapshot.value) return fallback;
        const stored = snapshot.value[key];
        return readStored ? readStored(stored) : fallback ? stored !== false : stored === true;
      };
      const flag = {
        read(snapshot) {
          const pendingValue = readPendingValue(key, snapshot, storedValue, (stored, value) => stored === value);
          return pendingValue !== undefined ? pendingValue : storedValue(snapshot);
        },
        set(value) { return setPendingValue(key, value); },
        clear(token) { return clearPendingToken(token); },
        reset() { pendingStore.delete(key); },
      };
      pendingFlags.push(flag);
      return flag;
    }
    const { read: readColorMode, set: setPendingColorMode } = makePendingFlag('colorMode', 'custom', value => value === 'thinking' ? 'thinking' : 'custom');
    const { read: readMotionStyle, set: setPendingMotionStyle } = makePendingFlag('motionStyle', 'classic', value => normalizeMotionStyle(value));
    const { read: readFlowSpeed, set: setPendingFlowSpeed } = makePendingFlag('flowSpeed', 'normal', value => normalizeFlowSpeed(value));
    const { read: readLowMotion, set: setPendingLowMotion } = makePendingFlag('lowMotion', false);
    const { read: readLowPerformance, set: setPendingLowPerformance } = makePendingFlag('lowPerformance', false);
    // messageMarquee is stored only as an explicit false; missing means on.
    const { read: readMessageMarquee, set: setPendingMessageMarquee } = makePendingFlag('messageMarquee', true);
    const { read: readComposerBeam, set: setPendingComposerBeam } = makePendingFlag('composerBeam', false);
    const { read: readModelAccent, set: setPendingModelAccent } = makePendingFlag('modelAccent', false);
    const { read: readTypingPulse, set: setPendingTypingPulse } = makePendingFlag('typingPulse', true);
    const { read: readCircadianTint, set: setPendingCircadianTint } = makePendingFlag('circadianTint', false);
    let composerBeamEnabled = false;
    let activeMotionStyle = 'classic';
    let activeFlowSpeed = 'normal';
    function prefersReducedMotion() {
      if (typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
      return typeof document !== 'undefined' && !!document.documentElement
        && document.documentElement.hasAttribute('data-dsh-beam-reduced-motion');
    }
    // Numeric glow opacity (0–1). Absent stored value keeps the original soft-halo
    // strength (0.3); the legacy boolean `glow` switch is no longer read.
    function normalizeGlowStrength(value) {
      if (typeof value !== 'number' || !Number.isFinite(value)) return 0.3;
      return Math.max(0, Math.min(1, Math.round(value * 100) / 100));
    }
    function userHasGlowField(snapshot, key) {
      return !!(snapshot && snapshot.user && typeof snapshot.user === 'object'
        && Object.prototype.hasOwnProperty.call(snapshot.user, key));
    }
    // Per-key optimistic values for glow geometry and glass controls.
    function makePendingMap(defaults, normalize) {
      const readStored = (key, snapshot) => {
        const stored = snapshot.status === 'ready' && snapshot.value && typeof snapshot.value === 'object' ? snapshot.value : null;
        return normalize(key, stored ? stored[key] : undefined);
      };
      const controller = {
        read(snapshot) {
          const out = {};
          for (const key of Object.keys(defaults)) {
            const pendingValue = readPendingValue(key, snapshot, s => readStored(key, s), (stored, value) => stored === value);
            out[key] = pendingValue !== undefined ? pendingValue : readStored(key, snapshot);
          }
          return out;
        },
        set(key, value) { return setPendingValue(key, value); },
        clear(token) { return clearPendingToken(token); },
        reset() { for (const key of Object.keys(defaults)) pendingStore.delete(key); },
      };
      pendingFlags.push(controller);
      return controller;
    }
    function storedGlowStrength(snapshot) {
      const ready = snapshot.status === 'ready';
      const value = ready && snapshot.value && typeof snapshot.value === 'object' ? snapshot.value : null;
      const stored = value ? value.glowOpacity : undefined;
      const explicit = userHasGlowField(snapshot, 'glowOpacity');
      if (explicit && typeof stored === 'number') return normalizeGlowStrength(stored);
      // Compatibility: profiles written while PR #2 had a boolean glow switch.
      // The resolved 0.3 here is only the schema default, not an explicit value.
      if (value && value.glow === false) return 0;
      return normalizeGlowStrength(stored);
    }
    function readGlowStrength(snapshot) {
      const pendingValue = readPendingValue('glowOpacity', snapshot, storedGlowStrength, (stored, value) => stored === value);
      return pendingValue !== undefined ? pendingValue : storedGlowStrength(snapshot);
    }
    function setPendingGlowStrength(value) {
      return setPendingValue('glowOpacity', value);
    }
    // Per-axis glow geometry: deliberate defaults are the values the user liked.
    const GLOW_GEOMETRY_DEFAULTS = { glowSideSize: 60, glowSideLength: 14, glowVerticalSize: 80, glowVerticalLength: 18 };
    const GLOW_GEOMETRY_RANGES = { glowSideSize: [0, 100], glowSideLength: [0, 48], glowVerticalSize: [0, 100], glowVerticalLength: [0, 48] };
    function normalizeGlowGeometry(key, value) {
      const fallback = GLOW_GEOMETRY_DEFAULTS[key];
      if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
      const range = GLOW_GEOMETRY_RANGES[key];
      return Math.max(range[0], Math.min(range[1], Math.round(value)));
    }
    const {
      read: readGlowGeometry, set: setPendingGlowGeometry,
    } = makePendingMap(GLOW_GEOMETRY_DEFAULTS, normalizeGlowGeometry);
    // Glow geometry may be tuned per axis ('separate', the default and the
    // legacy behaviour) or with one shared size and length ('linked'). Only an
    // explicit stored 'linked' switches to the combined sliders.
    const GLOW_SIZE_KEYS = ['glowSideSize', 'glowVerticalSize'];
    const GLOW_LENGTH_KEYS = ['glowSideLength', 'glowVerticalLength'];
    function storedGlowGeometryMode(snapshot) {
      return snapshot.status === 'ready' && snapshot.value
        && snapshot.value.glowGeometryMode === 'linked' ? 'linked' : 'separate';
    }
    function readGlowGeometryMode(snapshot) {
      const pendingValue = readPendingValue('glowGeometryMode', snapshot, storedGlowGeometryMode, (stored, value) => stored === value);
      return pendingValue !== undefined ? pendingValue : storedGlowGeometryMode(snapshot);
    }
    function setPendingGlowGeometryMode(mode) {
      return setPendingValue('glowGeometryMode', mode);
    }
    // Frosted-glass controls share the same optimistic pattern as glow: keep a
    // pending value until the stored snapshot catches up, so sliders feel live.
    const GLASS_DEFAULTS = { glass: true, glassOpacity: 60, glassBlur: 18, glassSaturation: 145 };
    const GLASS_RANGES = { glassOpacity: [0, 100], glassBlur: [0, 40], glassSaturation: [0, 200] };
    function normalizeGlassSetting(key, value) {
      if (key === 'glass') return typeof value === 'boolean' ? value : true;
      const fallback = GLASS_DEFAULTS[key];
      if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
      const range = GLASS_RANGES[key];
      return Math.max(range[0], Math.min(range[1], Math.round(value)));
    }
    const {
      read: readGlassSettings, set: setPendingGlass,
    } = makePendingMap(GLASS_DEFAULTS, normalizeGlassSetting);
    const SETTINGS_LOCALES = {
      zh: {
        title: '输入框流光描边',
        description: '自定义输入框边框颜色；留空时保持默认的蓝紫流光。输入框流光默认关闭，可在本页开启。',
        motionNotice: '当前正在减少动态效果：扫入 / 收回衔接动画不会播放。可在系统辅助功能或本页「低动态模式」里调整。',
        previewText: '输入框预览',
        previewIdle: '空闲',
        previewBusy: '忙碌',
        feedbackTestLabel: '状态反馈测试',
        feedbackTestSuccess: '完成 · 绿色',
        feedbackTestError: '出错 · 玫红',
        idleLabel: '空闲边框颜色',
        busyLabel: '忙碌边框颜色',
        effortLabel: '推理强度',
        effortDefault: '默认',
        effortFailed: '切换失败，请重试。',
        effortFaster: '更快',
        effortSmarter: '更强',
        effortDescDefault: '遵循提供商默认推理策略',
        effortDescOff: '极速直出 · 关闭深度思考',
        effortDescMinimal: '轻量思考 · 极低延迟快速推导',
        effortDescLow: '快速思考 · 轻度总结与即时问答',
        effortDescMedium: '平衡推理 · 结构化分析与多步骤构思',
        effortDescHigh: '深度推理 · 复杂代码编写与数理攻坚',
        effortDescXhigh: '超强推理 · 复杂工程深度推演',
        effortDescMax: '极限思考 · 全算力严密长程架构攻坚',
        effortDescAuto: '按问题难度自动分配思考深度',
        effortDescFallback: '拖动调整当前模型的推理强度',
        effortBudgetDefault: '模型默认',
        effortBudgetOff: '0 Tokens',
        effortBudgetMinimal: '0.5k ~ 1k Tokens',
        effortBudgetLow: '1k ~ 4k Tokens',
        effortBudgetMedium: '4k ~ 8k Tokens',
        effortBudgetHigh: '8k ~ 16k Tokens',
        effortBudgetXhigh: '16k ~ 32k Tokens',
        effortBudgetMax: '32k ~ 64k Tokens',
        effortBudgetAuto: '自适应 Tokens',
        glowLabel: '光晕总强度',
        glowSideSize: '左右光晕大小',
        glowSideLength: '左右光晕长度',
        glowVerticalSize: '上下光晕大小',
        glowVerticalLength: '上下光晕长度',
        glowGeometryModeLabel: '光晕调节',
        glowGeometryModeLinked: '合并调节',
        glowGeometryModeSeparate: '分别调节',
        glowSize: '光晕大小',
        glowLength: '光晕长度',
        colorModeLabel: '空闲边框颜色',
        colorModeThinking: '推理等级颜色',
        colorModeThinkingHint: '仅空闲跟随档位色相，忙碌沿用自身配色。',
        motionStyleLabel: '动效风格',
        motionStyleHint: '经典：整圈渐变；彗星：单弧拖尾；双星：两段对称拖尾；瀑布彩虹：彩虹色带从左向右流动。',
        motionStyleClassic: '经典',
        motionStyleComet: '彗星',
        motionStyleTwin: '双星',
        motionStyleRainbow: '瀑布彩虹',
        motionStyleAurora: '极光流体',
        flowSpeedLabel: '流速节奏',
        flowSpeedSlow: '舒缓',
        flowSpeedNormal: '标准',
        flowSpeedBrisk: '灵动',
        previewThemeLight: '☀️ 浅色预览',
        previewThemeDark: '🌙 深色预览',
        presetLabel: '外观预设',
        presetDefault: '默认',
        presetAurora: '极光',
        presetMist: '雾蓝',
        presetDusk: '暮紫',
        presetMidnight: '暗夜',
        presetRainbow: '七彩',
        effortWheelHint: '滚动滚轮切换推理强度',
        glassLabel: '毛玻璃',
        glassOpacity: '毛玻璃不透明度',
        glassBlur: '模糊强度',
        glassSaturation: '饱和度',
        lowMotion: '低动态模式',
        lowMotionHint: '停掉旋转光束、待处理环和呼吸扫光，保留静态描边。',
        lowPerformance: '低性能模式',
        lowPerformanceHint: '减少毛玻璃模糊、外发光和装饰动画开销，保留旋转描边与任务条流光；适合核显。',
        modelAccent: '按模型联动配色',
        modelAccentHint: '使用默认空闲配色时，空闲描边会随当前模型变化；自定义空闲颜色优先。',
        typingPulse: '打字微律动',
        typingPulseHint: '在输入框敲字时，空闲流光随输入节奏轻柔泛起微光，停手后自然回落。',
        circadianTint: '昼夜氛围色温',
        circadianTintHint: '使用默认空闲配色时，按本地时段在清晨青、晴日蓝、黄昏琥珀与深夜靛紫间柔和流转。',
        messageMarqueeLabel: '已发送消息的流光',
        messageMarqueeHint: '给已发送的用户消息气泡加一圈跑马灯描边，颜色与旋转状态跟随输入框；关闭后输入框本身的流光不受影响。',
        composerBeamLabel: '输入框流光',
        composerBeamHint: '在输入框卡片边缘显示流光与光晕，默认关闭；开启后可在下方调整光晕参数。关闭只隐藏输入框流光，不影响毛玻璃、推理强度面板或已发送消息的流光。',
        backupLabel: '设置备份',
        groupSurface: '光晕与毛玻璃',
        groupAdvanced: '主题码、性能与备份',
        exportSettings: '导出设置',
        importSettings: '导入设置',
        importInvalid: '无法导入：设置文件格式不正确。',
        importDone: '设置已导入。',
        exportFailed: '无法导出设置。',
        exportDone: '设置已导出为 dsh-composer-beam-settings.json。',
        presetSaveCurrent: '保存当前外观',
        presetShuffle: '灵感配色',
        presetShuffled: '已生成一组灵感配色，满意可点「+ 保存当前外观」。',
        presetImagePick: '拖图取色',
        presetImageApplied: '已从图片提取专属配色，满意可点「+ 保存当前外观」。',
        presetImageFailed: '无法从这张图片提取有效配色，请换一张色彩更丰富的图片。',
        galleryGroupTitle: '精选主题画廊（8 套）',
        galleryApplied: '已套用精选主题：',
        presetNamePlaceholder: '预设名称',
        themeCodeLabel: '主题码',
        themeCodeHint: '复制当前外观给朋友，或粘贴朋友分享的主题码 / 分享链接。只分享颜色、光晕、毛玻璃与动效风格，不包含开关。',
        themeCodeCopy: '复制当前主题',
        themeCodeImport: '导入主题码',
        themeCodeCopied: '主题码已复制，去分享吧。',
        themeCodeManualCopy: '主题码已生成，请在上方文本框手动复制。',
        themeCodeImported: '主题码已导入并应用。',
        themeCodeInvalid: '主题码无效或已损坏。',
        themeCodePlaceholder: '粘贴 dsh-beam:v1: 开头的主题码或 #theme= 分享链接',
        themeCodeConfirm: '导入并应用',
        themeCodeCopyAgain: '再次复制',
        themeCodeDefaultName: '我的流光',
        presetSave: '保存',
        presetCancel: '取消',
        removePreset: '删除预设',
        presetNameRequired: '请输入预设名称。',
        presetLimit: '最多保存 8 个自定义预设。',
        presetSaved: '外观预设已保存。',
        presetManage: '管理',
        presetManageDone: '完成',
        presetManagerLabel: '管理自定义外观预设',
        presetRename: '重命名预设',
        presetMoveUp: '上移',
        presetMoveDown: '下移',
        presetDuplicate: '复制一份',
        presetCopySuffix: '副本',
        presetGlowShort: '光晕',
        presetGlassShort: '毛玻璃',
        presetGlassOff: '关',
        presetColorsOnly: '仅颜色',
        presetGlowMerged: '合并',
        resetAll: '恢复全部默认',
        resetDone: '已恢复全部默认设置。',
        undo: '撤销',
        undoDone: '已撤销，恢复为重置前的设置。',
        colorModeCustom: '自定义',
        addColor: '添加颜色',
        removeColor: '移除这个颜色',
        placeholder: '默认',
        reset: '恢复默认',
        invalidHex: '请输入 #RRGGBB 格式的颜色，多个颜色用逗号分隔。',
        saveFailed: '保存失败，请稍后重试。',
        loading: '正在读取设置…',
        unavailable: '当前配置不可用。',
        readOnly: '当前配置不可修改。',
      },
      en: {
        title: 'Composer border beam',
        description: 'Customize the composer border colors; leave a field empty to keep the default blue-violet beam. The composer beam is off by default and can be enabled on this page.',
        motionNotice: 'Reduced motion is active: the sweep-in / retract transition is not played. Change your system animation setting or turn off Low-motion mode below.',
        previewText: 'Composer preview',
        previewIdle: 'Idle',
        previewBusy: 'Busy',
        feedbackTestLabel: 'Feedback test',
        feedbackTestSuccess: 'Success · green',
        feedbackTestError: 'Error · rose',
        idleLabel: 'Idle border color',
        busyLabel: 'Busy border color',
        effortLabel: 'Reasoning effort',
        effortDefault: 'Default',
        effortFailed: 'Could not change effort. Try again.',
        effortFaster: 'Faster',
        effortSmarter: 'Smarter',
        effortDescDefault: 'Follow the provider default reasoning policy',
        effortDescOff: 'Instant answer · thinking off',
        effortDescMinimal: 'Light reasoning · very low latency',
        effortDescLow: 'Quick reasoning · brief summaries and quick answers',
        effortDescMedium: 'Balanced reasoning · structured analysis and multi-step planning',
        effortDescHigh: 'Deep reasoning · complex code and math',
        effortDescXhigh: 'Extra-high reasoning · deep engineering work',
        effortDescMax: 'Maximum reasoning · full-depth long-horizon work',
        effortDescAuto: 'Adaptive · allocates thinking by difficulty',
        effortDescFallback: 'Drag to adjust this model’s reasoning effort',
        effortBudgetDefault: 'Model default',
        effortBudgetOff: '0 Tokens',
        effortBudgetMinimal: '0.5k ~ 1k Tokens',
        effortBudgetLow: '1k ~ 4k Tokens',
        effortBudgetMedium: '4k ~ 8k Tokens',
        effortBudgetHigh: '8k ~ 16k Tokens',
        effortBudgetXhigh: '16k ~ 32k Tokens',
        effortBudgetMax: '32k ~ 64k Tokens',
        effortBudgetAuto: 'Auto Tokens',
        glowLabel: 'Overall glow strength',
        glowSideSize: 'Side glow size',
        glowSideLength: 'Side glow length',
        glowVerticalSize: 'Top/bottom glow size',
        glowVerticalLength: 'Top/bottom glow length',
        glowGeometryModeLabel: 'Glow controls',
        glowGeometryModeLinked: 'Combined',
        glowGeometryModeSeparate: 'Separate',
        glowSize: 'Glow size',
        glowLength: 'Glow length',
        colorModeLabel: 'Idle border color',
        colorModeThinking: 'Reasoning level color',
        colorModeThinkingHint: 'Idle follows the level hue; busy keeps its own colors.',
        motionStyleLabel: 'Motion style',
        motionStyleHint: 'Classic: full-ring gradient. Comet: one trailing arc. Twin: two opposite trailing arcs. Rainbow fall: rainbow bands flowing left to right.',
        motionStyleClassic: 'Classic',
        motionStyleComet: 'Comet',
        motionStyleTwin: 'Twin',
        motionStyleRainbow: 'Rainbow fall',
        motionStyleAurora: 'Aurora fluid',
        flowSpeedLabel: 'Flow speed',
        flowSpeedSlow: 'Calm',
        flowSpeedNormal: 'Normal',
        flowSpeedBrisk: 'Brisk',
        previewThemeLight: '☀️ Light preview',
        previewThemeDark: '🌙 Dark preview',
        presetLabel: 'Appearance presets',
        presetDefault: 'Default',
        presetAurora: 'Aurora',
        presetMist: 'Mist Blue',
        presetDusk: 'Dusk Violet',
        presetMidnight: 'Midnight',
        presetRainbow: 'Rainbow',
        effortWheelHint: 'Scroll to change reasoning strength',
        glassLabel: 'Frosted glass',
        glassOpacity: 'Glass opacity',
        glassBlur: 'Blur',
        glassSaturation: 'Saturation',
        lowMotion: 'Low-motion mode',
        lowMotionHint: 'Stops rotating beams, pending halos and breathing sweeps while keeping the static outline.',
        lowPerformance: 'Low-performance mode',
        lowPerformanceHint: 'Cuts glass blur, outer glow and decorative animation cost while keeping the rotating border and todo flow; for integrated GPUs.',
        modelAccent: 'Model-linked accent',
        modelAccentHint: 'With default idle colors, the idle border follows the active model. Custom idle colors take precedence.',
        typingPulse: 'Typing pulse',
        typingPulseHint: 'Softly lifts the idle glow as you type in the composer, then settles back when you pause.',
        circadianTint: 'Circadian tint',
        circadianTintHint: 'With default idle colors, shifts the idle hue softly across dawn, day, dusk, and night.',
        messageMarqueeLabel: 'Sent-message rings',
        messageMarqueeHint: 'Draw a marquee ring around sent user messages that follows the composer ring’s colors and state. Turning this off leaves the composer ring untouched.',
        composerBeamLabel: 'Composer beam',
        composerBeamHint: 'Show the moving border and glow around the composer. Off by default; when enabled, tune the glow below. Turning this off leaves frosted glass, the effort panel and sent-message rings untouched.',
        backupLabel: 'Settings backup',
        groupSurface: 'Glow & frosted glass',
        groupAdvanced: 'Theme code, performance & backup',
        exportSettings: 'Export settings',
        importSettings: 'Import settings',
        importInvalid: 'Could not import: invalid settings file.',
        importDone: 'Settings imported.',
        exportFailed: 'Could not export settings.',
        exportDone: 'Settings exported as dsh-composer-beam-settings.json.',
        presetSaveCurrent: 'Save current look',
        presetShuffle: 'Surprise me',
        presetShuffled: 'Generated a fresh palette. Click "+ Save current look" to keep it.',
        presetImagePick: 'From image',
        presetImageApplied: 'Extracted palette from image. Click "+ Save current look" to keep it.',
        presetImageFailed: 'Could not extract a vivid palette from this image. Try a more colorful one.',
        galleryGroupTitle: 'Curated Theme Gallery (8)',
        galleryApplied: 'Applied theme: ',
        presetNamePlaceholder: 'Preset name',
        themeCodeLabel: 'Theme code',
        themeCodeHint: 'Copy the current look to share it, or paste a friend’s theme code / share link. Shares colors, glow, glass and motion style only, never switches.',
        themeCodeCopy: 'Copy current theme',
        themeCodeImport: 'Import theme code',
        themeCodeCopied: 'Theme code copied — share away.',
        themeCodeManualCopy: 'Theme code generated. Copy it from the box above.',
        themeCodeImported: 'Theme code imported and applied.',
        themeCodeInvalid: 'That theme code is invalid or damaged.',
        themeCodePlaceholder: 'Paste a dsh-beam:v1: theme code or a #theme= share link',
        themeCodeConfirm: 'Import and apply',
        themeCodeCopyAgain: 'Copy again',
        themeCodeDefaultName: 'My glow',
        presetSave: 'Save',
        presetCancel: 'Cancel',
        removePreset: 'Delete preset',
        presetNameRequired: 'Enter a preset name.',
        presetLimit: 'Up to 8 custom presets.',
        presetSaved: 'Appearance preset saved.',
        presetManage: 'Manage',
        presetManageDone: 'Done',
        presetManagerLabel: 'Manage custom appearance presets',
        presetRename: 'Rename preset',
        presetMoveUp: 'Move up',
        presetMoveDown: 'Move down',
        presetDuplicate: 'Duplicate',
        presetCopySuffix: 'copy',
        presetGlowShort: 'Glow',
        presetGlassShort: 'Glass',
        presetGlassOff: 'Off',
        presetColorsOnly: 'Colors only',
        presetGlowMerged: 'linked',
        resetAll: 'Reset all to defaults',
        resetDone: 'All settings were reset to defaults.',
        undo: 'Undo',
        undoDone: 'Undone — restored the settings from before the reset.',
        colorModeCustom: 'Custom',
        addColor: 'Add a color',
        removeColor: 'Remove this color',
        placeholder: 'Default',
        reset: 'Reset to default',
        invalidHex: 'Enter colors as #RRGGBB, separated by commas.',
        saveFailed: 'Could not save. Try again.',
        loading: 'Loading settings…',
        unavailable: 'This configuration is unavailable.',
        readOnly: 'This configuration is read-only.',
      },
    };

    /** Up to MAX_COLORS comma-separated #rrggbb values; invalid entries are dropped. */
    function parseColorList(input) {
      if (typeof input !== 'string') return [];
      const out = [];
      for (const part of input.split(',')) {
        const hex = normalizeHexColor(part);
        if (hex === '') continue;
        out.push(hex);
        if (out.length === MAX_COLORS) break;
      }
      return out;
    }

    function joinColorList(list) {
      return list.filter(hex => hex !== '').slice(0, MAX_COLORS).join(',');
    }
    /** Import path is strict: empty is allowed, every non-empty token must be a valid color. */
    function parseStrictColorList(input) {
      if (typeof input !== 'string') return null;
      if (input.trim() === '') return [];
      const parts = input.split(',');
      if (parts.length > MAX_COLORS) return null;
      const out = [];
      for (const part of parts) {
        const hex = normalizeHexColor(part);
        if (hex === '') return null;
        out.push(hex);
      }
      return out;
    }

    /**
     * Conic ring built from the chosen palette. Each colour owns one contiguous
     * band and the bands meet directly, so the ring never dips to a translucent
     * seam between two colours; a single colour simply covers the whole circle.
     */
    function ringStops(colors) {
      const count = colors.length;
      const stops = [];
      for (let index = 0; index < count; index += 1) {
        const deg = (index * 360) / count;
        if (count >= 2 && index > 0) {
          const alpha = Math.round(81 + 19 * Math.cos((deg * Math.PI) / 180));
          stops.push(alpha >= 99
            ? colors[index] + ' ' + deg.toFixed(2) + 'deg'
            : 'color-mix(in srgb, ' + colors[index] + ' ' + alpha + '%, transparent) ' + deg.toFixed(2) + 'deg');
        } else {
          stops.push(colors[index] + ' ' + deg.toFixed(2) + 'deg');
        }
      }
      stops.push(colors[0] + ' 360deg');
      return stops.join(', ');
    }

    const MOTION_STYLES = ['classic', 'comet', 'twin', 'rainbow', 'aurora'];
    const FLOW_SPEEDS = ['slow', 'normal', 'brisk'];
    const FLOW_SPEED_OPTIONS = [
      { id: 'slow', labelKey: 'flowSpeedSlow' },
      { id: 'normal', labelKey: 'flowSpeedNormal' },
      { id: 'brisk', labelKey: 'flowSpeedBrisk' },
    ];
    function normalizeFlowSpeed(value) {
      return FLOW_SPEEDS.indexOf(value) >= 0 ? value : 'normal';
    }
    const MOTION_STYLE_OPTIONS = [
      { id: 'classic', labelKey: 'motionStyleClassic' },
      { id: 'comet', labelKey: 'motionStyleComet' },
      { id: 'twin', labelKey: 'motionStyleTwin' },
      { id: 'rainbow', labelKey: 'motionStyleRainbow' },
      { id: 'aurora', labelKey: 'motionStyleAurora' },
    ];
    function normalizeMotionStyle(value) {
      return MOTION_STYLES.indexOf(value) >= 0 ? value : 'classic';
    }
    // The optional comet style keeps one bright arc with a fading tail. The
    // rest of the circle stays transparent; the existing --angle animation
    // carries the whole arc around the border.
    function cometStops(colors) {
      const count = colors.length;
      if (count === 0) return 'transparent 0deg, transparent 360deg';
      const stops = ['transparent 0deg', 'transparent 238deg'];
      for (let index = 0; index < count; index += 1) {
        const t = (index + 1) / count;
        const alpha = Math.round((0.12 + 0.88 * t * t) * 100);
        stops.push('color-mix(in srgb, ' + colors[index] + ' ' + alpha + '%, transparent) ' + (238 + 122 * t).toFixed(2) + 'deg');
      }
      return stops.join(', ');
    }
    // Twin comets: two symmetrical trailing arcs 98° each, 180° apart. Heads
    // sit at 180° and 360° (the wrap point), tails fade back from each head.
    function twinStops(colors) {
      const count = colors.length;
      if (count === 0) return 'transparent 0deg, transparent 360deg';
      const span = 98;
      const stops = ['transparent 0deg', 'transparent ' + (180 - span) + 'deg'];
      const pushArc = (end) => {
        const start = end - span;
        for (let index = 0; index < count; index += 1) {
          const t = (index + 1) / count;
          const alpha = Math.round((0.12 + 0.88 * t * t) * 100);
          stops.push('color-mix(in srgb, ' + colors[index] + ' ' + alpha + '%, transparent) ' + (start + span * t).toFixed(2) + 'deg');
        }
      };
      pushArc(180);
      stops.push('transparent 180.01deg', 'transparent ' + (360 - span) + 'deg');
      pushArc(360);
      return stops.join(', ');
    }
    // Rainbow fall: a linear gradient repeated twice across a 200%-wide
    // background image. The image scrolls right by one full cycle per
    // animation period, so the bands flow from left to right seamlessly. A
    // single-colour palette (e.g. reasoning hue on idle) becomes four tones of
    // that colour so the flow still has visible waterfall bands.
    function flowGradient(colors) {
      let palette = colors.slice();
      if (palette.length === 0) palette = ['#6688ff'];
      if (palette.length === 1) {
        const base = palette[0];
        palette = [
          base,
          'color-mix(in srgb, ' + base + ' 62%, #fff)',
          base,
          'color-mix(in srgb, ' + base + ' 45%, transparent)',
        ];
      }
      const count = palette.length;
      const stops = [];
      for (let half = 0; half < 2; half += 1) {
        for (let index = 0; index < count; index += 1) {
          stops.push(palette[index] + ' ' + ((half * count + index) * (50 / count)).toFixed(2) + '%');
        }
      }
      stops.push(palette[0] + ' 100%');
      return 'linear-gradient(90deg, ' + stops.join(', ') + ')';
    }
    function motionStops(style, colors) {
      if (style === 'twin') return twinStops(colors);
      return cometStops(colors);
    }

    function hexToRgb(hex) {
      const value = parseInt(hex.slice(1), 16);
      return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
    }

    function rgbToHsl(r, g, b) {
      r /= 255; g /= 255; b /= 255;
      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      const l = (max + min) / 2;
      if (max === min) return [0, 0, l];
      const d = max - min;
      const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      let h;
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0));
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      return [h * 60, s, l];
    }

    function hslToHex(h, s, l) {
      h = ((h % 360) + 360) % 360;
      s = Math.min(1, Math.max(0, s));
      l = Math.min(1, Math.max(0, l));
      const c = (1 - Math.abs(2 * l - 1)) * s;
      const x = c * (1 - Math.abs((h / 60) % 2 - 1));
      const m = l - c / 2;
      let r = 0, g = 0, b = 0;
      if (h < 60) { r = c; g = x; }
      else if (h < 120) { r = x; g = c; }
      else if (h < 180) { g = c; b = x; }
      else if (h < 240) { g = x; b = c; }
      else if (h < 300) { r = x; b = c; }
      else { r = c; b = x; }
      const toHex = v => Math.round((v + m) * 255).toString(16).padStart(2, '0');
      return '#' + toHex(r) + toHex(g) + toHex(b);
    }

    function shiftColor(hex, hueDelta, saturationScale, lightnessDelta) {
      const [h, s, l] = rgbToHsl(...hexToRgb(hex));
      return hslToHex(h + hueDelta, s * saturationScale, l + lightnessDelta / 100);
    }

    // Default busy palette used by the built-in ring (and its comet form).
    // Kept as CSS vars so the light-theme overrides still apply.
    const DEFAULT_BUSY_PALETTE = [
      'var(--dsh-beam-busy-1)', 'var(--dsh-beam-busy-2)', 'var(--dsh-beam-busy-3)',
      'var(--dsh-beam-busy-4)', 'var(--dsh-beam-busy-5)', 'var(--dsh-beam-busy-6)',
    ];
    function auroraGradient(colors) {
      const list = colors.length > 0 ? colors : DEFAULT_BUSY_PALETTE;
      const c1 = list[0];
      const c2 = list[1 % list.length];
      const c3 = list[2 % list.length];
      const c4 = list[3 % list.length];
      return 'linear-gradient(105deg, ' + c1 + ' 0%, ' + c2 + ' 12.5%, ' + c3 + ' 25%, ' + c4 + ' 37.5%, ' + c1 + ' 50%, ' + c2 + ' 62.5%, ' + c3 + ' 75%, ' + c4 + ' 87.5%, ' + c1 + ' 100%)';
    }
    function beamColorCss(value) {
      const idle = parseColorList(value && value.idleColor);
      const busy = parseColorList(value && value.busyColor);
      const glowStrength = normalizeGlowStrength(value && value.glowOpacity);
      const sideSize = normalizeGlowGeometry('glowSideSize', value && value.glowSideSize);
      const sideLength = normalizeGlowGeometry('glowSideLength', value && value.glowSideLength);
      const verticalSize = normalizeGlowGeometry('glowVerticalSize', value && value.glowVerticalSize);
      const verticalLength = normalizeGlowGeometry('glowVerticalLength', value && value.glowVerticalLength);
      const geometryDefault = sideSize === 60 && sideLength === 14 && verticalSize === 80 && verticalLength === 18;
      const glassEnabled = normalizeGlassSetting('glass', value && value.glass);
      const glassOpacity = normalizeGlassSetting('glassOpacity', value && value.glassOpacity);
      const glassBlur = normalizeGlassSetting('glassBlur', value && value.glassBlur);
      const glassSaturation = normalizeGlassSetting('glassSaturation', value && value.glassSaturation);
      const glassDefault = glassEnabled && glassOpacity === 60 && glassBlur === 18 && glassSaturation === 145;
      const thinking = !!(value && value.colorMode === 'thinking');
      const motionStyle = normalizeMotionStyle(value && value.motionStyle);
      if (idle.length === 0 && busy.length === 0 && !thinking && motionStyle === 'classic' && glowStrength === 0.3 && geometryDefault && glassDefault) return '';
      const parts = [];
      if (thinking) {
        // Reasoning-effort hue published on the beams by EffortPanel tints
        // only the idle ring. The busy ring keeps its own palette: the stored
        // custom / preset busy colours when present, otherwise the built-in
        // blue-violet palette (in the active motion style). The fallback hue
        // is the slider's own default blue for models without reasoning levels.
        const hue = 'var(--dsh-beam-thinking-hue, #6ea8fe)';
        const idleDeclarations = [
          '--dsh-beam-cool-a: ' + hue + ';',
          '--dsh-beam-cool-b: color-mix(in srgb, ' + hue + ' 72%, #fff);',
        ];
        if (motionStyle === 'rainbow') {
          idleDeclarations.push('--dsh-beam-rainbow-cool: ' + flowGradient([hue]) + ';');
          const busyPalette = busy.length === 0 ? DEFAULT_BUSY_PALETTE : busy;
          idleDeclarations.push('--dsh-beam-rainbow-busy: ' + flowGradient(busyPalette) + ';');
        } else if (motionStyle === 'aurora') {
          idleDeclarations.push('--dsh-beam-aurora-cool: ' + auroraGradient([hue, 'color-mix(in srgb, ' + hue + ' 72%, #fff)']) + ';');
          const busyPalette = busy.length === 0 ? DEFAULT_BUSY_PALETTE : busy;
          idleDeclarations.push('--dsh-beam-aurora-busy: ' + auroraGradient(busyPalette) + ';');
        } else if (motionStyle !== 'classic') {
          idleDeclarations.push('--dsh-beam-cool-stops: ' + motionStops(motionStyle, [hue]) + ';');
          const busyPalette = busy.length === 0 ? DEFAULT_BUSY_PALETTE : busy;
          idleDeclarations.push('--dsh-beam-busy-stops: ' + motionStops(motionStyle, busyPalette) + ';');
        } else if (busy.length > 0) {
          idleDeclarations.push('--dsh-beam-busy-stops: ' + ringStops(busy) + ';');
        }
        const declarations = idleDeclarations.join(' ');
        // Sent-message marquees mirror the idle hue plus the same busy palette.
        parts.push('[data-composer-card] { --dsh-beam-cool-a: ' + hue + '; }');
        parts.push('[data-composer-card] [data-dsh-composer-beam] { ' + declarations + ' }');
        parts.push('[data-dsh-beam-msg-marquee] { ' + declarations + ' }');
      } else if (idle.length > 0 || busy.length > 0 || motionStyle !== 'classic') {
        const declarations = [];
        if (idle.length > 0) {
          parts.push('[data-composer-card] { --dsh-beam-cool-a: ' + idle[0] + '; }');
        }
        if (motionStyle === 'rainbow') {
          const idlePalette = idle.length === 0
            ? ['var(--dsh-beam-cool-a)', 'var(--dsh-beam-cool-b)']
            : idle.length === 1 ? [idle[0], shiftColor(idle[0], 13.4, 1, 1.7)] : idle;
          const busyPalette = busy.length === 0 ? DEFAULT_BUSY_PALETTE : busy;
          declarations.push('--dsh-beam-rainbow-cool: ' + flowGradient(idlePalette) + ';');
          declarations.push('--dsh-beam-rainbow-busy: ' + flowGradient(busyPalette) + ';');
        } else if (motionStyle === 'aurora') {
          const idlePalette = idle.length === 0
            ? ['var(--dsh-beam-cool-a)', 'var(--dsh-beam-cool-b)']
            : idle.length === 1 ? [idle[0], shiftColor(idle[0], 13.4, 1, 1.7)] : idle;
          const busyPalette = busy.length === 0 ? DEFAULT_BUSY_PALETTE : busy;
          declarations.push('--dsh-beam-aurora-cool: ' + auroraGradient(idlePalette) + ';');
          declarations.push('--dsh-beam-aurora-busy: ' + auroraGradient(busyPalette) + ';');
        } else if (motionStyle !== 'classic') {
          const idlePalette = idle.length === 0
            ? ['var(--dsh-beam-cool-a)', 'var(--dsh-beam-cool-b)']
            : idle.length === 1 ? [idle[0], shiftColor(idle[0], 13.4, 1, 1.7)] : idle;
          const busyPalette = busy.length === 0 ? DEFAULT_BUSY_PALETTE : busy;
          declarations.push('--dsh-beam-cool-stops: ' + motionStops(motionStyle, idlePalette) + ';');
          declarations.push('--dsh-beam-busy-stops: ' + motionStops(motionStyle, busyPalette) + ';');
        } else {
          if (idle.length === 1) {
            // A single idle colour keeps the two-tone ring it has always produced.
            declarations.push('--dsh-beam-cool-a: ' + idle[0] + ';');
            declarations.push('--dsh-beam-cool-b: ' + shiftColor(idle[0], 13.4, 1, 1.7) + ';');
          } else if (idle.length > 1) {
            declarations.push('--dsh-beam-cool-stops: ' + ringStops(idle) + ';');
          }
          if (busy.length > 0) {
            // The busy ring shows exactly the chosen colours; one colour is a flat
            // single hue instead of the derived multi-hue palette.
            declarations.push('--dsh-beam-busy-stops: ' + ringStops(busy) + ';');
          }
        }
        if (idle.length > 0 && !(motionStyle === 'classic' && idle.length === 1)) {
          declarations.push('--dsh-beam-cool-a: ' + idle[0] + ';');
        }
        const palette = declarations.join(' ');
        parts.push('[data-composer-card] [data-dsh-composer-beam] { ' + palette + ' }');
        // Sent-message marquees take the same idle and busy palettes.
        parts.push('[data-dsh-beam-msg-marquee] { ' + palette + ' }');
      }
      if (glowStrength <= 0) {
        // Zero hides the glow completely; the ring is untouched.
        parts.push('[data-dsh-composer-beam] > .dsh-beam-glow { display: none; }');
      } else if (glowStrength !== 0.3) {
        parts.push('[data-dsh-composer-beam] { --dsh-composer-beam-glow-strength: ' + glowStrength + '; }');
      }
      if (!geometryDefault) {
        parts.push('[data-dsh-composer-beam] { '
          + '--dsh-composer-beam-glow-alpha-x: ' + (sideSize / 100) + '; '
          + '--dsh-composer-beam-glow-fade-x: ' + sideLength + 'px; '
          + '--dsh-composer-beam-glow-alpha-y: ' + (verticalSize / 100) + '; '
          + '--dsh-composer-beam-glow-fade: ' + verticalLength + 'px; }');
      }
      if (!glassEnabled) {
        parts.push('[data-composer-card] { --dsh-beam-glass-opacity: 100%; --dsh-beam-glass-filter: none; --dsh-beam-glass-sheen: 0; }');
      } else if (!glassDefault) {
        const glassParts = [];
        if (glassOpacity !== 60) glassParts.push('--dsh-beam-glass-opacity: ' + glassOpacity + '%;');
        if (glassBlur !== 18) glassParts.push('--dsh-beam-glass-blur: ' + glassBlur + 'px;');
        if (glassSaturation !== 145) glassParts.push('--dsh-beam-glass-saturation: ' + glassSaturation + '%;');
        parts.push('[data-composer-card] { ' + glassParts.join(' ') + ' }');
      }
      return parts.join(' ');
    }

    function useFormSnapshot(form) {
      const [snapshot, setSnapshot] = React.useState(() => form.getSnapshot());
      React.useEffect(() => {
        setSnapshot(form.getSnapshot());
        return form.subscribe(() => setSnapshot(form.getSnapshot()));
      }, [form]);
      return snapshot;
    }

    function useDirectorySnapshot(store) {
      const [snapshot, setSnapshot] = React.useState(() => store ? store.getSnapshot() : null);
      React.useEffect(() => {
        if (!store) {
          setSnapshot(null);
          return undefined;
        }
        setSnapshot(store.getSnapshot());
        return store.subscribe(() => setSnapshot(store.getSnapshot()));
      }, [store]);
      return snapshot;
    }
    function getDocumentPortal(props) {
      if (props && typeof props.useDocumentPortal === 'function') return props.useDocumentPortal();
      // Older DSH clients did not expose the document portal hook. Both
      // consumers are position:fixed and live inside a backdrop-filtered card,
      // so an inline fallback would be trapped by that containing block.
      return (portalProps) => {
        const children = portalProps && portalProps.children !== undefined ? portalProps.children : null;
        if (ReactDOM && typeof ReactDOM.createPortal === 'function'
          && typeof document !== 'undefined' && document.body && children !== null) {
          return ReactDOM.createPortal(children, document.body);
        }
        return children;
      };
    }
    const STYLE_ATTR = 'data-dsh-composer-beam-style';
    /** Each border accepts at most seven colours. */
    const MAX_COLORS = 7;
    // Complete one-click appearance presets: colors plus glow geometry and glass.
    const GALLERY_THEMES = [
      { id: 'aurora-comet', label: '极光 · 彗星', note: '青绿到蓝紫的带尾亮弧', idle: ['#3ed6c4', '#6f8cff'], busy: ['#5be0c4', '#59cfe8', '#5daeff', '#7c8aff', '#b07dff', '#e68ccf'], appearance: { glowOpacity: 0.36, glowSideSize: 70, glowSideLength: 16, glowVerticalSize: 84, glowVerticalLength: 18, glassOpacity: 58, glassBlur: 22, glassSaturation: 155 }, motionStyle: 'comet' },
      { id: 'dusk-comet', label: '暮紫 · 彗星', note: '紫到蜜桃，一颗扫过', idle: ['#b88cff', '#e392d0'], busy: ['#b48cff', '#c38cff', '#d58ff2', '#eb95df', '#ff9bc3', '#ffb08f'], appearance: { glowOpacity: 0.34, glowSideSize: 68, glowSideLength: 16, glowVerticalSize: 80, glowVerticalLength: 20, glassOpacity: 56, glassBlur: 22, glassSaturation: 150 }, motionStyle: 'comet' },
      { id: 'mist', label: '雾蓝', note: '低饱和蓝白，安静一点', idle: ['#86b8ff', '#a6c8ff'], busy: ['#86bcff', '#91c7ff', '#9fb6ff', '#aec1ff', '#c2d0ff', '#dbe4ff'], appearance: { glowOpacity: 0.26, glowSideSize: 58, glowSideLength: 18, glowVerticalSize: 72, glowVerticalLength: 22, glassOpacity: 52, glassBlur: 26, glassSaturation: 120 }, motionStyle: 'classic' },
      { id: 'midnight-comet', label: '暗夜 · 彗星', note: '蓝紫到玫红的夜行彗星', idle: ['#4f5cff', '#8a45ff'], busy: ['#4e6cff', '#5b53ff', '#7976ff', '#a343ef', '#d347c8', '#ff648d'], appearance: { glowOpacity: 0.42, glowSideSize: 74, glowSideLength: 16, glowVerticalSize: 88, glowVerticalLength: 20, glassOpacity: 66, glassBlur: 20, glassSaturation: 140 }, motionStyle: 'comet' },
      { id: 'salt', label: '海盐', note: '薄荷青到海水蓝', idle: ['#5eead4', '#38bdf8'], busy: ['#67e8f9', '#5eead4', '#60a5fa', '#818cf8', '#a78bfa', '#f0abfc'], appearance: { glowOpacity: 0.32, glowSideSize: 66, glowSideLength: 16, glowVerticalSize: 82, glowVerticalLength: 18, glassOpacity: 56, glassBlur: 22, glassSaturation: 150 }, motionStyle: 'aurora' },
      { id: 'ember', label: '余烬', note: '橙红余温，慢慢烧完', idle: ['#fb923c', '#fb7185'], busy: ['#f97316', '#fb923c', '#f472b6', '#e879f9', '#a78bfa', '#60a5fa'], appearance: { glowOpacity: 0.36, glowSideSize: 68, glowSideLength: 16, glowVerticalSize: 82, glowVerticalLength: 20, glassOpacity: 58, glassBlur: 20, glassSaturation: 150 }, motionStyle: 'classic' },
      { id: 'mint', label: '薄荷奶糖', note: '青绿到粉紫的甜一点', idle: ['#86efac', '#5eead4'], busy: ['#86efac', '#5eead4', '#67e8f9', '#60a5fa', '#a78bfa', '#f9a8d4'], appearance: { glowOpacity: 0.3, glowSideSize: 64, glowSideLength: 16, glowVerticalSize: 80, glowVerticalLength: 18, glassOpacity: 54, glassBlur: 24, glassSaturation: 150 }, motionStyle: 'aurora' },
      { id: 'starry', label: '星夜', note: '蓝紫到金橙的星河', idle: ['#818cf8', '#38bdf8'], busy: ['#93c5fd', '#818cf8', '#c084fc', '#e879f9', '#fb7185', '#fbbf24'], appearance: { glowOpacity: 0.4, glowSideSize: 72, glowSideLength: 16, glowVerticalSize: 86, glowVerticalLength: 20, glassOpacity: 62, glassBlur: 22, glassSaturation: 145 }, motionStyle: 'classic' },
    ];
    function extractPaletteFromPixels(data) {
      if (!data || typeof data.length !== 'number' || data.length < 4) return null;
      const clamp01 = (v, min, max) => Math.max(min, Math.min(max, v));
      const rgbToHsl = (r, g, b) => {
        const max = Math.max(r, g, b); const min = Math.min(r, g, b);
        let h = 0; let s = 0; const l = (max + min) / 2;
        if (max !== min) {
          const d = max - min;
          s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
          if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
          else if (max === g) h = (b - r) / d + 2;
          else h = (r - g) / d + 4;
          h *= 60;
        }
        return [h, s, l];
      };
      const bins = [];
      for (let i = 0; i < 24; i += 1) bins.push({ weight: 0, r: 0, g: 0, b: 0 });
      let sampled = 0;
      for (let j = 0; j + 3 < data.length; j += 4) {
        if (data[j + 3] < 128) continue;
        const r = data[j] / 255; const g = data[j + 1] / 255; const b = data[j + 2] / 255;
        const [h, s, l] = rgbToHsl(r, g, b);
        if (s < 0.1 || l < 0.08 || l > 0.94) continue;
        const bucket = bins[Math.min(23, Math.floor(h / 15))];
        const weight = 0.2 + s * (0.35 + (1 - Math.min(1, Math.abs(l - 0.56) * 1.3)) * 0.65);
        bucket.weight += weight; bucket.r += r * weight; bucket.g += g * weight; bucket.b += b * weight; sampled += 1;
      }
      if (sampled === 0) return null;
      const ranked = bins.filter((bin) => bin.weight > 0).map((bin) => ({
        weight: bin.weight, r: bin.r / bin.weight, g: bin.g / bin.weight, b: bin.b / bin.weight,
      })).sort((a, b) => b.weight - a.weight);
      const chosen = ranked.slice(0, 8).map((entry) => hslToHex(...rgbToHsl(entry.r, entry.g, entry.b)));
      while (chosen.length < 8) {
        const base = ranked[chosen.length % ranked.length];
        const baseHsl = rgbToHsl(base.r, base.g, base.b);
        const step = Math.floor(chosen.length / ranked.length);
        const light = step % 2 === 0 ? clamp01(baseHsl[2] + 0.14 * (step + 1), 0.18, 0.86) : clamp01(baseHsl[2] - 0.12 * (step + 1), 0.18, 0.86);
        chosen.push(hslToHex(baseHsl[0] + step * 18, baseHsl[1] + step * 0.05, light));
      }
      return { idle: chosen.slice(0, 2), busy: chosen.slice(2, 6) };
    }
    const APPEARANCE_DEFAULTS = {
      glowOpacity: 0.3, glowSideSize: 60, glowSideLength: 14, glowVerticalSize: 80, glowVerticalLength: 18,
      glowGeometryMode: 'separate', glass: true, glassOpacity: 60, glassBlur: 18, glassSaturation: 145,
    };
    const APPEARANCE_PRESETS = [
      { id: 'default', labelKey: 'presetDefault', idle: [], busy: [], appearance: { ...APPEARANCE_DEFAULTS } },
      { id: 'aurora', labelKey: 'presetAurora', idle: ['#3ed6c4', '#6f8cff'], busy: ['#5be0c4', '#59cfe8', '#5daeff', '#7c8aff', '#b07dff', '#e68ccf'],
        appearance: { ...APPEARANCE_DEFAULTS, glowOpacity: 0.36, glowSideSize: 70, glowSideLength: 16, glowVerticalSize: 84, glowVerticalLength: 18, glassOpacity: 58, glassBlur: 22, glassSaturation: 155 } },
      { id: 'mist', labelKey: 'presetMist', idle: ['#86b8ff', '#a6c8ff'], busy: ['#86bcff', '#91c7ff', '#9fb6ff', '#aec1ff', '#c2d0ff', '#dbe4ff'],
        appearance: { ...APPEARANCE_DEFAULTS, glowOpacity: 0.26, glowSideSize: 58, glowSideLength: 18, glowVerticalSize: 72, glowVerticalLength: 22, glassOpacity: 52, glassBlur: 26, glassSaturation: 120 } },
      { id: 'dusk', labelKey: 'presetDusk', idle: ['#b88cff', '#e392d0'], busy: ['#b48cff', '#c38cff', '#d58ff2', '#eb95df', '#ff9bc3', '#ffb08f'],
        appearance: { ...APPEARANCE_DEFAULTS, glowOpacity: 0.34, glowSideSize: 68, glowSideLength: 16, glowVerticalSize: 80, glowVerticalLength: 20, glassOpacity: 56, glassBlur: 22, glassSaturation: 150 } },
      { id: 'midnight', labelKey: 'presetMidnight', idle: ['#4f5cff', '#8a45ff'], busy: ['#4e6cff', '#5b53ff', '#7976ff', '#a343ef', '#d347c8', '#ff648d'],
        appearance: { ...APPEARANCE_DEFAULTS, glowOpacity: 0.42, glowSideSize: 74, glowSideLength: 16, glowVerticalSize: 88, glowVerticalLength: 20, glassOpacity: 66, glassBlur: 20, glassSaturation: 140 } },
      { id: 'rainbow', labelKey: 'presetRainbow', colorMode: 'thinking', idle: [], busy: ['#ff4d6d', '#ff9f43', '#ffe066', '#4ade80', '#22d3ee', '#5b8cff', '#c084fc'],
        appearance: { ...APPEARANCE_DEFAULTS, glowOpacity: 0.38, glowSideSize: 70, glowSideLength: 16, glowVerticalSize: 84, glowVerticalLength: 18, glassOpacity: 58, glassBlur: 20, glassSaturation: 150 } },
    ];
    function normalizePresetAppearance(raw) {
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
      const out = {
        glowOpacity: normalizeGlowStrength(raw.glowOpacity),
        glowGeometryMode: raw.glowGeometryMode === 'linked' ? 'linked' : 'separate',
        glass: normalizeGlassSetting('glass', raw.glass),
      };
      for (const key of Object.keys(GLOW_GEOMETRY_DEFAULTS)) out[key] = normalizeGlowGeometry(key, raw[key]);
      for (const key of Object.keys(GLASS_RANGES)) out[key] = normalizeGlassSetting(key, raw[key]);
      return out;
    }
    const MAX_CUSTOM_PRESETS = 8;
    const CUSTOM_PRESET_NAME_MAX = 16;
    function normalizeCustomPresets(raw) {
      let source = raw;
      if (typeof raw === 'string') {
        if (raw.trim() === '') return [];
        try { source = JSON.parse(raw); } catch { return []; }
      }
      if (!Array.isArray(source)) return [];
      const out = [];
      const seen = new Set();
      for (const item of source) {
        if (!item || typeof item !== 'object') continue;
        const id = typeof item.id === 'string' && /^[A-Za-z0-9_-]{1,60}$/.test(item.id) ? item.id : null;
        const name = typeof item.name === 'string' ? item.name.trim().slice(0, CUSTOM_PRESET_NAME_MAX) : '';
        const idle = parseColorList(Array.isArray(item.idle) ? item.idle.join(',') : item.idle);
        const busy = parseColorList(Array.isArray(item.busy) ? item.busy.join(',') : item.busy);
        const appearance = normalizePresetAppearance(item.appearance);
        if (!id || !name || seen.has(id) || (idle.length === 0 && busy.length === 0 && !appearance)) continue;
        seen.add(id);
        out.push({ id, name, idle, busy, ...(appearance ? { appearance } : {}) });
        if (out.length >= MAX_CUSTOM_PRESETS) break;
      }
      return out;
    }
    function serializeCustomPresets(list) {
      return JSON.stringify(list.map(item => ({ id: item.id, name: item.name, idle: item.idle.slice(), busy: item.busy.slice(), ...(item.appearance ? { appearance: item.appearance } : {}) })));
    }
    // Strict import path: stored config may be repaired/sanitized, but a user's
    // import must fail instead of silently dropping presets they expected to keep.
    function parseImportedCustomPresets(raw) {
      let source = raw;
      if (typeof raw === 'string') {
        if (raw.trim() === '') return [];
        try { source = JSON.parse(raw); } catch { return null; }
      }
      if (!Array.isArray(source) || source.length > MAX_CUSTOM_PRESETS) return null;
      const seen = new Set();
      for (const item of source) {
        if (!item || typeof item !== 'object' || Array.isArray(item)) return null;
        if (typeof item.id !== 'string' || !/^[A-Za-z0-9_-]{1,60}$/.test(item.id) || seen.has(item.id)) return null;
        if (typeof item.name !== 'string' || item.name.trim() === '') return null;
        const idle = parseColorList(Array.isArray(item.idle) ? item.idle.join(',') : item.idle);
        const busy = parseColorList(Array.isArray(item.busy) ? item.busy.join(',') : item.busy);
        if (item.appearance !== undefined
          && (!item.appearance || typeof item.appearance !== 'object' || Array.isArray(item.appearance))) return null;
        if (idle.length === 0 && busy.length === 0 && item.appearance === undefined) return null;
        seen.add(item.id);
      }
      return normalizeCustomPresets(source);
    }
    // theme-code:begin
    // Self-contained codec shared with the static playground and unit tests.
    // A code carries one shareable look, never toggles or any other settings.
    const THEME_CODE_PREFIX = 'dsh-beam:v1:';
    const THEME_MOTION_STYLES = ['classic', 'comet', 'twin', 'rainbow', 'aurora'];
    // Older clients only understand classic/comet. Keep `s` legacy-readable
    // and carry the newer style in an optional extension field `x`.
    const THEME_MOTION_FALLBACK = { twin: 'comet', rainbow: 'classic', aurora: 'classic' };
    /** Normalize user-supplied color text to lowercase #rrggbb; empty when invalid. */
    function normalizeHexColor(input) {
      if (typeof input !== 'string') return '';
      let value = input.trim().toLowerCase();
      if (value.startsWith('#')) value = value.slice(1);
      if (/^[0-9a-f]{3}$/.test(value)) value = value.split('').map(ch => ch + ch).join('');
      return /^[0-9a-f]{6}$/.test(value) ? '#' + value : '';
    }
    function encodeThemeCode(preset) {
      const payload = { v: 1, n: preset.name, i: preset.idle, b: preset.busy };
      if (preset.colorMode === 'thinking') payload.m = 'thinking';
      const motion = THEME_MOTION_STYLES.indexOf(preset.motionStyle) >= 0 ? preset.motionStyle : 'classic';
      payload.s = THEME_MOTION_FALLBACK[motion] || motion;
      if (THEME_MOTION_FALLBACK[motion]) payload.x = motion;
      if (preset.appearance) payload.a = preset.appearance;
      const bytes = new TextEncoder().encode(JSON.stringify(payload));
      let binary = '';
      for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
      const encoded = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      return THEME_CODE_PREFIX + encoded;
    }
    function normalizeThemeColors(value) {
      if (!Array.isArray(value) || value.length > 7) return null;
      const out = [];
      for (const entry of value) {
        if (typeof entry !== 'string') return null;
        const hex = normalizeHexColor(entry);
        if (hex === '') return null;
        out.push(hex);
      }
      return out;
    }
    function clampThemeNumber(value, min, max, round) {
      return Math.max(min, Math.min(max, Math.round(value * round) / round));
    }
    function parseThemeCode(input) {
      if (typeof input !== 'string' || input.length > 8192) return null;
      let text = input;
      let start = text.indexOf(THEME_CODE_PREFIX);
      if (start < 0) {
        // The playground's "复制分享链接" button percent-encodes the colon in
        // `#theme=dsh-beam:v1:…`; accept the whole link so it can be pasted
        // straight into the theme-code field instead of hand-extracting it.
        const hash = text.indexOf('#theme=');
        if (hash < 0) return null;
        try { text = decodeURIComponent(text.slice(hash + '#theme='.length)); } catch { return null; }
        start = text.indexOf(THEME_CODE_PREFIX);
        if (start < 0) return null;
      }
      const tail = text.slice(start + THEME_CODE_PREFIX.length).replace(/\s+/g, '');
      const raw = (tail.match(/^[A-Za-z0-9_-]+/) || [''])[0];
      if (raw === '') return null;
      try {
        const pad = '='.repeat((4 - raw.length % 4) % 4);
        const binary = atob(raw.replace(/-/g, '+').replace(/_/g, '/') + pad);
        const bytes = Uint8Array.from(binary, ch => ch.charCodeAt(0));
        const data = JSON.parse(new TextDecoder().decode(bytes));
        if (!data || typeof data !== 'object' || Array.isArray(data) || data.v !== 1) return null;
        const name = typeof data.n === 'string' ? data.n.trim().slice(0, 16) : '';
        const idle = normalizeThemeColors(data.i);
        const busy = normalizeThemeColors(data.b);
        if (!name || idle === null || busy === null) return null;
        if (data.m !== undefined && data.m !== 'custom' && data.m !== 'thinking') return null;
        if (data.s !== undefined && THEME_MOTION_STYLES.indexOf(data.s) < 0) return null;
        if (data.x !== undefined && data.x !== 'twin' && data.x !== 'rainbow' && data.x !== 'aurora') return null;
        let appearance;
        if (data.a !== undefined) {
          if (!data.a || typeof data.a !== 'object' || Array.isArray(data.a)) return null;
          const a = data.a;
          const numbers = ['glowOpacity', 'glowSideSize', 'glowSideLength', 'glowVerticalSize', 'glowVerticalLength', 'glassOpacity', 'glassBlur', 'glassSaturation'];
          if (numbers.some(key => typeof a[key] !== 'number' || !Number.isFinite(a[key]))) return null;
          if (typeof a.glass !== 'boolean' || (a.glowGeometryMode !== 'linked' && a.glowGeometryMode !== 'separate')) return null;
          appearance = {
            glowOpacity: clampThemeNumber(a.glowOpacity, 0, 1, 100),
            glowGeometryMode: a.glowGeometryMode,
            glass: a.glass,
            glowSideSize: clampThemeNumber(a.glowSideSize, 0, 100, 1),
            glowSideLength: clampThemeNumber(a.glowSideLength, 0, 48, 1),
            glowVerticalSize: clampThemeNumber(a.glowVerticalSize, 0, 100, 1),
            glowVerticalLength: clampThemeNumber(a.glowVerticalLength, 0, 48, 1),
            glassOpacity: clampThemeNumber(a.glassOpacity, 0, 100, 1),
            glassBlur: clampThemeNumber(a.glassBlur, 0, 40, 1),
            glassSaturation: clampThemeNumber(a.glassSaturation, 0, 200, 1),
          };
        }
        if (idle.length === 0 && busy.length === 0 && !appearance && data.m !== 'thinking') return null;
        const motionStyle = data.x === 'twin' || data.x === 'rainbow' || data.x === 'aurora' ? data.x
          : THEME_MOTION_STYLES.indexOf(data.s) >= 0 ? data.s : 'classic';
        return { name, idle, busy, colorMode: data.m === 'thinking' ? 'thinking' : 'custom', motionStyle, ...(appearance ? { appearance } : {}) };
      } catch {
        return null;
      }
    }
    // theme-code:end

    function readCustomPresets(snapshot) {
      const pendingValue = readPendingValue('customPresets', snapshot,
        s => (s.status === 'ready' && s.value ? s.value.customPresets : undefined),
        (stored, value) => (stored === undefined ? '' : stored) === value);
      if (pendingValue !== undefined) return normalizeCustomPresets(pendingValue);
      return normalizeCustomPresets(snapshot.status === 'ready' && snapshot.value ? snapshot.value.customPresets : undefined);
    }
    function setPendingCustomPresets(serialized) {
      return setPendingValue('customPresets', serialized);
    }
    /** Every attribute this plugin writes onto host markup, with its selector. */
    const DECORATIONS = [
      ['[data-dsh-model-logo]', 'data-dsh-model-logo'],
      ['[data-dsh-effort-level]', 'data-dsh-effort-level'],
      ['[data-dsh-native-effort-row]', 'data-dsh-native-effort-row'],
      ['[data-dsh-effort-text]', 'data-dsh-effort-text'],
      ['[data-dsh-beam-todo-active]', 'data-dsh-beam-todo-active'],
      ['[data-dsh-beam-todo-done]', 'data-dsh-beam-todo-done'],
      ['[data-dsh-beam-msg-marquee]', 'data-dsh-beam-msg-marquee'],
      ['[data-dsh-beam-msg-state]', 'data-dsh-beam-msg-state'],
    ];
    // Keep the busy (RGB) look up for at least this long once it appears, and
    // bridge short gaps between busy bursts so the colors do not flicker. Both
    // are deliberately short: a long floor made idle/busy switches feel stuck
    // for over a second after the model had already answered.
    const MIN_VISIBLE = 700;
    const LINGER = 260;

    function ComposerBeam(props) {
      const running = props.useSession(s => s.running === true);
      const sessionId = props.useSession(s => s.sessionId);
      const errorSig = props.useSession(s => s.lastAgentError || (s.promptError
        ? 'prompt:' + s.promptError.op + ':' + (s.promptError.error?.message || s.promptError.error?.code || '')
        : ''));
      // Most model failures end the turn with `turn/end { reason: error }`; DSH
      // exposes that failure as the conversationContinuation projection, not via
      // lastAgentError. Watch both signals so real request failures get feedback.
      const failureSeq = props.useProjection ? props.useProjection('conversationContinuation') : null;
      const anchorRef = React.useRef(null);
      const syncRef = React.useRef(null);
      const sessionResetRef = React.useRef(null);
      const mountedSessionRef = React.useRef(sessionId);
      const feedbackRef = React.useRef(null);
      const feedbackStateRef = React.useRef(null);
      const successTimerRef = React.useRef(0);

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
        // Two glow layers, one per ring, each locked to its ring's own spin
        // duration. Switching state only cross-fades opacity, so the highlight
        // never re-phases.
        const glowIdle = document.createElement('span');
        glowIdle.className = 'dsh-beam-glow dsh-beam-glow-idle';
        glowIdle.setAttribute('aria-hidden', 'true');
        const glowBusy = document.createElement('span');
        glowBusy.className = 'dsh-beam-glow dsh-beam-glow-busy';
        glowBusy.setAttribute('aria-hidden', 'true');
        beam.appendChild(glowIdle);
        beam.appendChild(glowBusy);
        const feedbackSuccess = document.createElement('span');
        feedbackSuccess.className = 'dsh-beam-feedback dsh-beam-feedback-success';
        feedbackSuccess.setAttribute('aria-hidden', 'true');
        const feedbackError = document.createElement('span');
        feedbackError.className = 'dsh-beam-feedback dsh-beam-feedback-error';
        feedbackError.setAttribute('aria-hidden', 'true');
        beam.appendChild(cool);
        beam.appendChild(rgb);
        beam.appendChild(feedbackSuccess);
        beam.appendChild(feedbackError);
        const existing = card.querySelector(':scope > [data-dsh-composer-beam]');
        if (existing !== null) existing.remove();
        beam.style.setProperty('--dsh-beam-thinking-hue', activeThinkingHue);
        card.appendChild(beam);
        // Completion / failure pulse (success green, error rose). The attribute
        // is removed after the fade by this timer, then re-added on the next
        // event after a reflow so CSS restarts the same animation.
        let feedbackTimer = 0;
        feedbackRef.current = (kind) => {
          if (feedbackTimer !== 0) { window.clearTimeout(feedbackTimer); feedbackTimer = 0; }
          beam.removeAttribute('data-dsh-beam-feedback');
          void beam.offsetWidth;
          beam.setAttribute('data-dsh-beam-feedback', kind);
          feedbackTimer = window.setTimeout(() => {
            feedbackTimer = 0;
            beam.removeAttribute('data-dsh-beam-feedback');
          }, kind === 'error' ? 1600 : 1400);
        };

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

        const SWEEP_MS = 320;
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
          const reduced = prefersReducedMotion();
          const g = geometry();
          if (g === null || reduced) { setReveal(toDeg); sweepRaf = 0; return false; }
          const total = sweepTotal(g);
          if (total <= 0) { setReveal(toDeg); sweepRaf = 0; return false; }
          const c = g.r * Math.PI / 2;
          const origin = originAngleOf(g);
          const fromP = fromDeg / 360;
          const toP = toDeg / 360;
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
              const s = c / 2 + p * total;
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
        let deepTimer1 = 0;
        let deepTimer2 = 0;
        let leaving = false;
        let pendingBusy = false;
        const clearDeepTimers = () => {
          if (deepTimer1 !== 0) { clearTimeout(deepTimer1); deepTimer1 = 0; }
          if (deepTimer2 !== 0) { clearTimeout(deepTimer2); deepTimer2 = 0; }
          beam.removeAttribute('data-dsh-beam-deep');
        };
        const scheduleDeepTimers = () => {
          clearDeepTimers();
          if (typeof setTimeout !== 'function') return;
          deepTimer1 = setTimeout(() => {
            deepTimer1 = 0;
            if (active && !leaving) beam.setAttribute('data-dsh-beam-deep', '1');
          }, 15000);
          if (deepTimer1 && typeof deepTimer1.unref === 'function') deepTimer1.unref();
          deepTimer2 = setTimeout(() => {
            deepTimer2 = 0;
            if (active && !leaving) beam.setAttribute('data-dsh-beam-deep', '2');
          }, 40000);
          if (deepTimer2 && typeof deepTimer2.unref === 'function') deepTimer2.unref();
        };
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
            scheduleDeepTimers();
            startSweep();
          }
        };
        const applyState = (on) => {
          if (on) {
            if (beam.getAttribute('data-state') === 'starting') setReveal(0);
            leaving = false;
            pendingBusy = false;
            beam.setAttribute('data-state', 'busy');
            scheduleDeepTimers();
            startSweep();
            return;
          }
          if (leaving) return;
          leaving = true;
          pendingBusy = false;
          clearDeepTimers();
          // Stop the rainbow spin so the retract reads as one clean sweep backwards.
          beam.setAttribute('data-state', 'leaving');
          startReverse(finishLeave);
        };
        let sendFallbackTimer = 0;
        const sync = (busy, optimistic) => {
          const now = performance.now();
          if (!optimistic && sendFallbackTimer !== 0) { clearTimeout(sendFallbackTimer); sendFallbackTimer = 0; }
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

        let typingTimer = 0;
        let pasteTimer = 0;
        let pasteSyncTimer = 0;
        const isSendButton = (target) => {
          const btn = target && typeof target.closest === 'function' ? target.closest('button') : null;
          if (!btn || btn.disabled) return false;
          const label = ((btn.getAttribute('aria-label') || '') + ' ' + (btn.getAttribute('title') || '') + ' ' + (btn.textContent || '')).toLowerCase();
          return btn.type === 'submit' || /send|发送|提交|↑/.test(label);
        };
        const getDraftText = () => {
          const field = typeof card.querySelector === 'function' ? card.querySelector('textarea, [contenteditable="true"]') : null;
          if (!field) return '';
          return typeof field.value === 'string' ? field.value : (field.textContent || '');
        };
        const hasDraftText = () => getDraftText().trim().length > 0;
        const syncDraftFlag = () => {
          if (hasDraftText()) { if (typeof card.setAttribute === 'function') card.setAttribute('data-dsh-beam-has-draft', '1'); }
          else {
            if (typeof card.removeAttribute === 'function') card.removeAttribute('data-dsh-beam-has-draft');
            beam.removeAttribute('data-dsh-beam-armed');
          }
        };
        const igniteOnSend = () => {
          if (active || !hasDraftText()) return;
          beam.removeAttribute('data-dsh-beam-armed');
          if (typeof card.removeAttribute === 'function') card.removeAttribute('data-dsh-beam-has-draft');
          sync(true, true);
          if (sendFallbackTimer !== 0) clearTimeout(sendFallbackTimer);
          sendFallbackTimer = typeof setTimeout === 'function' ? setTimeout(() => {
            sendFallbackTimer = 0;
            sync(false, true);
          }, 650) : 0;
        };
        let sessionDraftTimer = 0;
        sessionResetRef.current = (isRunning) => {
          reverseToken += 1;
          if (sweepRaf !== 0) { cancelAnimationFrame(sweepRaf); sweepRaf = 0; }
          if (offTimer !== 0) { clearTimeout(offTimer); offTimer = 0; }
          if (sendFallbackTimer !== 0) { clearTimeout(sendFallbackTimer); sendFallbackTimer = 0; }
          if (feedbackTimer !== 0) { window.clearTimeout(feedbackTimer); feedbackTimer = 0; }
          if (sessionDraftTimer !== 0) { clearTimeout(sessionDraftTimer); sessionDraftTimer = 0; }
          clearDeepTimers();
          leaving = false;
          pendingBusy = false;
          beam.removeAttribute('data-dsh-beam-feedback');
          beam.removeAttribute('data-dsh-beam-armed');
          beam.removeAttribute('data-dsh-beam-typing');
          beam.removeAttribute('data-dsh-beam-paste');
          if (isRunning) {
            const now = performance.now();
            active = true;
            shownAt = now;
            lastSeen = now;
            beam.setAttribute('data-state', 'busy');
            setReveal(360);
            scheduleDeepTimers();
          } else {
            active = false;
            beam.setAttribute('data-state', 'idle');
            setReveal(0);
          }
          syncDraftFlag();
          if (typeof setTimeout === 'function') {
            sessionDraftTimer = setTimeout(() => { sessionDraftTimer = 0; syncDraftFlag(); }, 0);
          }
        };
        const triggerTypingPulse = () => {
          beam.setAttribute('data-dsh-beam-typing', '1');
          if (typingTimer !== 0) clearTimeout(typingTimer);
          typingTimer = typeof setTimeout === 'function' ? setTimeout(() => { typingTimer = 0; beam.removeAttribute('data-dsh-beam-typing'); }, 220) : 0;
        };
        const onCardInput = () => {
          syncDraftFlag();
          triggerTypingPulse();
        };
        const onCardKeyDown = (event) => {
          if (!event) return;
          if (event.key === 'Enter' && !event.shiftKey && !event.ctrlKey && !event.metaKey && !event.altKey && !event.isComposing && event.keyCode !== 229 && !event.defaultPrevented) {
            const target = event.target;
            if (target && typeof target.matches === 'function' && target.matches('textarea, [contenteditable="true"]')) {
              igniteOnSend();
            }
            return;
          }
          if (!event.ctrlKey && !event.metaKey && !event.altKey && (event.key === 'Backspace' || event.key === 'Delete' || (typeof event.key === 'string' && event.key.length === 1))) {
            triggerTypingPulse();
          }
        };
        const onCardClick = (event) => {
          if (isSendButton(event && event.target)) {
            beam.removeAttribute('data-dsh-beam-armed');
            igniteOnSend();
          }
        };
        const onCardPointerOver = (event) => {
          if (isSendButton(event && event.target) && hasDraftText()) beam.setAttribute('data-dsh-beam-armed', '1');
        };
        const onCardPointerOut = (event) => {
          const btn = event && event.target && typeof event.target.closest === 'function' ? event.target.closest('button') : null;
          if (btn && isSendButton(btn) && (!event.relatedTarget || !btn.contains(event.relatedTarget))) {
            beam.removeAttribute('data-dsh-beam-armed');
          }
        };
        const onCardPaste = () => {
          beam.removeAttribute('data-dsh-beam-paste');
          if (typeof beam.offsetWidth === 'number') void beam.offsetWidth;
          beam.setAttribute('data-dsh-beam-paste', '1');
          if (pasteTimer !== 0) clearTimeout(pasteTimer);
          pasteTimer = typeof setTimeout === 'function' ? setTimeout(() => { pasteTimer = 0; beam.removeAttribute('data-dsh-beam-paste'); }, 480) : 0;
          if (pasteSyncTimer !== 0) clearTimeout(pasteSyncTimer);
          pasteSyncTimer = typeof setTimeout === 'function' ? setTimeout(() => { pasteSyncTimer = 0; syncDraftFlag(); }, 0) : 0;
        };
        syncDraftFlag();
        if (typeof card.addEventListener === 'function') {
          card.addEventListener('input', onCardInput, true);
          card.addEventListener('paste', onCardPaste, true);
          card.addEventListener('keydown', onCardKeyDown, true);
          card.addEventListener('click', onCardClick, true);
          card.addEventListener('pointerover', onCardPointerOver);
          card.addEventListener('pointerout', onCardPointerOut);
        }

        return () => {
          reverseToken += 1;
          syncRef.current = null;
          sessionResetRef.current = null;
          feedbackRef.current = null;
          if (typeof card.removeEventListener === 'function') {
            card.removeEventListener('input', onCardInput, true);
            card.removeEventListener('paste', onCardPaste, true);
            card.removeEventListener('keydown', onCardKeyDown, true);
            card.removeEventListener('click', onCardClick, true);
            card.removeEventListener('pointerover', onCardPointerOver);
            card.removeEventListener('pointerout', onCardPointerOut);
          }
          if (typingTimer !== 0) clearTimeout(typingTimer);
          if (pasteTimer !== 0) clearTimeout(pasteTimer);
          if (pasteSyncTimer !== 0) clearTimeout(pasteSyncTimer);
          if (sessionDraftTimer !== 0) clearTimeout(sessionDraftTimer);
          if (sendFallbackTimer !== 0) clearTimeout(sendFallbackTimer);
          clearDeepTimers();
          beam.removeAttribute('data-dsh-beam-typing');
          beam.removeAttribute('data-dsh-beam-paste');
          beam.removeAttribute('data-dsh-beam-armed');
          if (typeof card.removeAttribute === 'function') card.removeAttribute('data-dsh-beam-has-draft');
          if (resize !== null) resize.disconnect();
          if (sweepRaf !== 0) cancelAnimationFrame(sweepRaf);
          if (offTimer !== 0) clearTimeout(offTimer);
          if (feedbackTimer !== 0) clearTimeout(feedbackTimer);
          if (successTimerRef.current !== 0) { window.clearTimeout(successTimerRef.current); successTimerRef.current = 0; }
          beam.remove();
        };
      }, []);

      React.useEffect(() => {
        if (mountedSessionRef.current === sessionId) return;
        mountedSessionRef.current = sessionId;
        if (sessionResetRef.current !== null) sessionResetRef.current(running);
      }, [sessionId]);

      React.useEffect(() => {
        if (syncRef.current !== null) syncRef.current(running);
      }, [running]);

      React.useEffect(() => {
        const prev = feedbackStateRef.current;
        const sig = errorSig || '';
        if (prev === null || prev.sessionId !== sessionId) {
          if (successTimerRef.current !== 0) { window.clearTimeout(successTimerRef.current); successTimerRef.current = 0; }
          feedbackStateRef.current = { sessionId, wasRunning: running, errorSig: sig, failureSeq, runError: false };
          return;
        }
        let newError = false;
        if (sig !== prev.errorSig) {
          prev.errorSig = sig;
          if (sig !== '') { prev.runError = true; newError = true; }
        }
        if (failureSeq !== prev.failureSeq) {
          prev.failureSeq = failureSeq;
          if (failureSeq != null) { prev.runError = true; newError = true; }
        }
        if (running && !prev.wasRunning) {
          prev.runError = false;
          if (successTimerRef.current !== 0) { window.clearTimeout(successTimerRef.current); successTimerRef.current = 0; }
        }
        if (newError) {
          if (successTimerRef.current !== 0) { window.clearTimeout(successTimerRef.current); successTimerRef.current = 0; }
          if (feedbackRef.current !== null) feedbackRef.current('error');
        }
        if (prev.wasRunning && !running && !prev.runError) {
          if (successTimerRef.current !== 0) window.clearTimeout(successTimerRef.current);
          successTimerRef.current = window.setTimeout(() => {
            successTimerRef.current = 0;
            if (feedbackRef.current !== null) feedbackRef.current('success');
          }, 160);
        }
        prev.wasRunning = running;
      }, [running, sessionId, errorSig, failureSeq]);

      return h('span', { ref: anchorRef, hidden: true, 'aria-hidden': 'true' });
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        ctx.effect(() => {
          const style = document.createElement('style');
          style.setAttribute(STYLE_ATTR, '');
          style.textContent = CSS + '\n' + EFFORT_PANEL_CSS + '\n' + MESSAGE_MARQUEE_CSS + '\n' + CIRCADIAN_TINT_CSS + '\n' + MODEL_ACCENT_CSS + '\n' + TODO_GLOW_CSS;
          document.head.appendChild(style);
          return () => style.remove();
        });
        ctx.effect(() => {
          const style = document.createElement('style');
          style.setAttribute(LOGO_STYLE_ATTR, '');
          style.textContent = modelLogoStyle;
          document.head.appendChild(style);
          return () => style.remove();
        });
        ctx.effect(() => {
          const style = document.createElement('style');
          style.setAttribute(EFFORT_STYLE_ATTR, '');
          style.textContent = effortStyle;
          document.head.appendChild(style);
          return () => style.remove();
        });
        ctx.effect(() => {
          let raf = 0;
          const schedule = () => {
            if (raf !== 0) return;
            raf = requestAnimationFrame(() => { raf = 0; decorateModelLogos(); decorateEfforts(); syncModelAccent(); decorateTodoState(); decorateMessageMarquees(); });
          };
          // Only bubbles currently intersecting the viewport keep the marquee
          // running; scrolled-away history pauses so long chats stay cheap.
          if (typeof IntersectionObserver === 'function') {
            messageVisibility = new IntersectionObserver((entries) => {
              const look = composerMessageLook();
              for (const entry of entries) {
                const node = entry.target;
                if (!messageMarqueeEnabled || !node.hasAttribute('data-dsh-beam-msg-marquee')
                  || !node.hasAttribute('data-message-bubble')
                  || node.closest('[data-pending-steering], [data-submission-echo]') !== null) continue;
                if (entry.isIntersecting) {
                  node.setAttribute('data-dsh-beam-msg-marquee', 'run');
                  // Coming back on screen restarts the ring, so it needs the
                  // phase again; going off screen leaves nothing to align.
                  requestMessageMarqueeSync(node, look);
                } else if (node.getAttribute('data-dsh-beam-msg-marquee') !== '') {
                  node.setAttribute('data-dsh-beam-msg-marquee', '');
                }
              }
            }, { rootMargin: '120px 0px' });
          }
          decorateModelLogos();
          decorateEfforts();
          syncModelAccent();
          decorateTodoState();
          decorateMessageMarquees();
          const relevantCharacterData = (node) => {
            const el = node && node.nodeType === 1 ? node : (node && node.parentElement);
            return Boolean(el && typeof el.closest === 'function'
              && el.closest('[data-testid="todo-panel"], [data-model-id], [data-model-menu], [class*="trigger"]'));
          };
          const onMutate = (records) => {
            if (!Array.isArray(records) || records.length === 0) { schedule(); return; }
            for (const rec of records) {
              if (rec.type !== 'characterData' || relevantCharacterData(rec.target)) {
                schedule();
                return;
              }
            }
          };
          const observer = typeof MutationObserver === 'function'
            ? new MutationObserver(onMutate) : null;
          if (observer !== null) {
            observer.observe(document.body, {
              subtree: true, childList: true, characterData: true,
              attributes: true, attributeFilter: ['data-model-id', 'data-provider-id', 'data-pending-steering', 'data-submission-echo', 'data-message-bubble', 'data-state'],
            });
          }
          return () => {
            if (observer !== null) observer.disconnect();
            if (messageVisibility !== null) { messageVisibility.disconnect(); messageVisibility = null; }
            observedMessageBubbles.clear();
            marqueePhaseLocks = new WeakMap();
            messageMarqueeEnabled = true;
            if (raf !== 0) cancelAnimationFrame(raf);
            // Strip every attribute this plugin added so the host markup returns
            // to exactly what it looked like before the plugin mounted.
            for (const node of document.querySelectorAll('[data-dsh-native-effort-row]')) {
              const wasDisabled = node.getAttribute('data-dsh-native-effort-was-disabled') === '1';
              node.disabled = wasDisabled;
              node.removeAttribute('data-dsh-native-effort-row');
              node.removeAttribute('data-dsh-native-effort-was-disabled');
            }
            for (const [selector, attribute] of DECORATIONS) {
              for (const node of document.querySelectorAll(selector)) node.removeAttribute(attribute);
            }
            // The thinking hue is an inline style on the bubbles, not a
            // decoration attribute, so strip it here as well.
            for (const bubble of document.querySelectorAll('[data-message-bubble]')) {
              bubble.style.removeProperty('--dsh-beam-thinking-hue');
            }
          };
        });
        ctx.slots.inject('conversation.input.overlay', () => ctx.slots.register({
          name: 'conversation.input.overlay',
          id: 'dsh-composer-beam',
          order: 100,
        }, ComposerBeam));

        ctx.inject(['locale', 'configForms'], (scope) => {
          const form = scope.configForms.get('dsh-composer-beam');
          const t = scope.locale.bind(SETTINGS_NS);
          scope.effect(() => scope.locale.register(SETTINGS_NS, SETTINGS_LOCALES), 'dsh-composer-beam: dictionaries');
          scope.effect(() => {
            let checked = false;
            let disposed = false;
            const migrateLegacyGlow = () => {
              if (checked || disposed) return;
              const snapshot = form.getSnapshot();
              if (snapshot.status !== 'ready' || snapshot.writable !== true) return;
              const value = snapshot.value && typeof snapshot.value === 'object' ? snapshot.value : null;
              if (!value) { checked = true; return; }
              checked = true;
              const user = snapshot.user && typeof snapshot.user === 'object' ? snapshot.user : null;
              if (!user || Object.prototype.hasOwnProperty.call(user, 'glowOpacity') || value.glow !== false) return;
              const hasNewGeometry = ['glowSideSize', 'glowSideLength', 'glowVerticalSize', 'glowVerticalLength']
                .some(key => Object.prototype.hasOwnProperty.call(user, key) && typeof user[key] === 'number');
              // A profile that already moved one of the numeric glow controls
              // was using the 0.30 default. Persist that so the old false can't
              // switch its glow back off after this update.
              if (!hasNewGeometry) return;
              try { Promise.resolve(form.set('glowOpacity', 0.3)).catch(() => {}); } catch { /* best-effort legacy fallback */}
            };
            migrateLegacyGlow();
            const unsubscribeMigration = form.subscribe(migrateLegacyGlow);
            return () => { disposed = true; if (typeof unsubscribeMigration === 'function') unsubscribeMigration(); };
          }, 'dsh-composer-beam: legacy glow migration');
          scope.effect(() => {
            const style = document.createElement('style');
            style.setAttribute(COLOR_STYLE_ATTR, '');
            document.head.appendChild(style);
            const applyColors = () => {
              const snapshot = form.getSnapshot();
              const root = document.documentElement || null;
              // Composer beam master switch: default off until explicitly enabled.
              // The root-level off switch hides only the live beam, never the
              // settings preview, and drops stale message-ring phase locks when
              // the beam is shown or hidden.
              const beamEnabled = snapshot.status === 'ready' ? readComposerBeam(snapshot) : composerBeamEnabled;
              if (root !== null) {
                if (beamEnabled) root.removeAttribute('data-dsh-beam-composer-off');
                else root.setAttribute('data-dsh-beam-composer-off', '');
              }
              if (beamEnabled !== composerBeamEnabled) {
                composerBeamEnabled = beamEnabled;
                marqueePhaseLocks = new WeakMap();
                decorateMessageMarquees();
              }
              // Mirror the sent-message marquee switch. It shares this effect
              // because both the form snapshot and optimistic listeners notify
              // here, so the rings appear/disappear with the click and roll
              // back automatically when the save fails.
              const enabled = snapshot.status === 'ready' ? readMessageMarquee(snapshot) : messageMarqueeEnabled;
              if (enabled !== messageMarqueeEnabled) {
                messageMarqueeEnabled = enabled;
                decorateMessageMarquees();
              }
              if (snapshot.status !== 'ready') {
                style.textContent = '';
                modelAccentEnabled = false;
                circadianTintEnabled = false;
                activeMotionStyle = 'classic';
                activeFlowSpeed = 'normal';
                if (root !== null) {
                  root.removeAttribute('data-dsh-beam-motion-style');
                  root.removeAttribute('data-dsh-beam-flow-speed');
                  root.removeAttribute('data-dsh-beam-reduced-motion');
                  root.removeAttribute('data-dsh-beam-low-performance');
                  root.removeAttribute('data-dsh-beam-typing-pulse');
                  root.removeAttribute('data-dsh-beam-circadian');
                  root.removeAttribute('data-dsh-beam-model');
                }
                return;
              }
              const mode = readColorMode(snapshot) === 'thinking' ? 'thinking' : 'custom';
              const nextMotionStyle = readMotionStyle(snapshot);
              const nextFlowSpeed = readFlowSpeed(snapshot);
              if (root !== null) {
                if (readLowMotion(snapshot)) root.setAttribute('data-dsh-beam-reduced-motion', '');
                else root.removeAttribute('data-dsh-beam-reduced-motion');
                if (readLowPerformance(snapshot)) root.setAttribute('data-dsh-beam-low-performance', '');
                else root.removeAttribute('data-dsh-beam-low-performance');
                if (readTypingPulse(snapshot)) root.setAttribute('data-dsh-beam-typing-pulse', '');
                else root.removeAttribute('data-dsh-beam-typing-pulse');
                root.setAttribute('data-dsh-beam-motion-style', nextMotionStyle);
                if (nextFlowSpeed !== 'normal') root.setAttribute('data-dsh-beam-flow-speed', nextFlowSpeed);
                else root.removeAttribute('data-dsh-beam-flow-speed');
              }
              const defaultIdle = mode === 'custom' && parseColorList(snapshot.value && snapshot.value.idleColor).length === 0;
              modelAccentEnabled = readModelAccent(snapshot) && defaultIdle;
              circadianTintEnabled = readCircadianTint(snapshot) && defaultIdle;
              syncCircadianTint();
              syncModelAccent();
              const effective = Object.assign({}, snapshot.value, {
                colorMode: mode,
                motionStyle: nextMotionStyle,
                glowOpacity: readGlowStrength(snapshot),
                ...readGlowGeometry(snapshot),
                ...readGlassSettings(snapshot),
              });
              style.textContent = beamColorCss(effective);
              if (nextMotionStyle !== activeMotionStyle || nextFlowSpeed !== activeFlowSpeed) {
                activeMotionStyle = nextMotionStyle;
                activeFlowSpeed = nextFlowSpeed;
                marqueePhaseLocks = new WeakMap();
                decorateMessageMarquees();
              }
            };
            const unsubscribe = form.subscribe(applyColors);
            colorModeListeners.add(applyColors);
            applyColors();
            const circadianTimer = typeof setInterval === 'function' ? setInterval(syncCircadianTint, 600000) : 0;
            if (circadianTimer && typeof circadianTimer.unref === 'function') circadianTimer.unref();
            const syncWindowBlur = (blurred) => {
              const root = document.documentElement || null;
              if (root === null) return;
              if (blurred) root.setAttribute('data-dsh-beam-window-blurred', '');
              else root.removeAttribute('data-dsh-beam-window-blurred');
            };
            const onWindowBlur = () => syncWindowBlur(true);
            const onWindowFocus = () => syncWindowBlur(Boolean(typeof document !== 'undefined' && document.hidden));
            const onVisibilityChange = () => syncWindowBlur(Boolean(typeof document !== 'undefined' && document.hidden));
            if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
              window.addEventListener('blur', onWindowBlur);
              window.addEventListener('focus', onWindowFocus);
            }
            if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
              document.addEventListener('visibilitychange', onVisibilityChange);
            }
            return () => {
              if (circadianTimer) clearInterval(circadianTimer);
              if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
                window.removeEventListener('blur', onWindowBlur);
                window.removeEventListener('focus', onWindowFocus);
              }
              if (typeof document !== 'undefined' && typeof document.removeEventListener === 'function') {
                document.removeEventListener('visibilitychange', onVisibilityChange);
              }
              unsubscribe(); colorModeListeners.delete(applyColors); style.remove();
              modelAccentEnabled = false;
              circadianTintEnabled = false;
              composerBeamEnabled = false;
              activeMotionStyle = 'classic';
              activeFlowSpeed = 'normal';
              const root = document.documentElement || null;
              if (root !== null) {
                root.removeAttribute('data-dsh-beam-composer-off');
                root.removeAttribute('data-dsh-beam-motion-style');
                root.removeAttribute('data-dsh-beam-flow-speed');
                root.removeAttribute('data-dsh-beam-reduced-motion');
                root.removeAttribute('data-dsh-beam-low-performance');
                root.removeAttribute('data-dsh-beam-typing-pulse');
                root.removeAttribute('data-dsh-beam-circadian');
                root.removeAttribute('data-dsh-beam-model');
                root.removeAttribute('data-dsh-beam-window-blurred');
              }
            };
          }, 'dsh-composer-beam: color config');

          function SettingsSection(props) {
            const tr = typeof props.t === 'function' ? props.t : t;
            const snapshot = useFormSnapshot(form);
            const ready = snapshot.status === 'ready';
            const value = ready && snapshot.value && typeof snapshot.value === 'object' ? snapshot.value : {};
            const idleList = parseColorList(value.idleColor);
            const busyList = parseColorList(value.busyColor);
            const [idleColors, setIdleColors] = React.useState(idleList);
            const [busyColors, setBusyColors] = React.useState(busyList);
            const [idleText, setIdleText] = React.useState(joinColorList(idleList));
            const [busyText, setBusyText] = React.useState(joinColorList(busyList));
            const [failure, setFailure] = React.useState('');
            const [notice, setNotice] = React.useState('');
            const [themePanel, setThemePanel] = React.useState(null);
            const [themeCodeDraft, setThemeCodeDraft] = React.useState('');
            const [reducedMotionActive, setReducedMotionActive] = React.useState(() => prefersReducedMotion());
            const [presetNaming, setPresetNaming] = React.useState(false);
            const [presetNameDraft, setPresetNameDraft] = React.useState('');
            const [undoReset, setUndoReset] = React.useState(null);
            const [presetManaging, setPresetManaging] = React.useState(false);
            const [presetRenamingId, setPresetRenamingId] = React.useState(null);
            const [presetRenameDraft, setPresetRenameDraft] = React.useState('');
            const [previewThemeOverride, setPreviewThemeOverride] = React.useState(null);
            const importInputRef = React.useRef(null);
            const imageInputRef = React.useRef(null);
            const undoTimerRef = React.useRef(0);
            const previewFeedbackTimerRef = React.useRef(0);
            const colorEscapeRef = React.useRef(false);
            const colorWriteSeq = React.useRef({ idleColor: 0, busyColor: 0 });
            const mountedRef = React.useRef(true);
            const undoEpochRef = React.useRef(0);
            const imageSeqRef = React.useRef(0);
            const focusLater = (id) => {
              if (typeof window === 'undefined' || typeof document === 'undefined' || typeof document.getElementById !== 'function') return;
              window.setTimeout(() => {
                const element = document.getElementById(id);
                if (element && typeof element.focus === 'function') element.focus();
              }, 0);
            };
            const timer = React.useRef({ idleColor: 0, busyColor: 0 });
            const pending = React.useRef({ idleColor: null, busyColor: null });
            React.useEffect(() => () => {
              mountedRef.current = false;
              if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
              if (previewFeedbackTimerRef.current) window.clearTimeout(previewFeedbackTimerRef.current);
            }, []);
            React.useEffect(() => { if (failure !== '') setNotice(''); }, [failure]);
            React.useEffect(() => {
              if (typeof window === 'undefined') return undefined;
              const media = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
              const syncMotion = () => setReducedMotionActive(prefersReducedMotion());
              if (media) {
                if (typeof media.addEventListener === 'function') media.addEventListener('change', syncMotion);
                else if (typeof media.addListener === 'function') media.addListener(syncMotion);
              }
              const observer = typeof MutationObserver === 'function' && typeof document !== 'undefined' && document.documentElement
                ? new MutationObserver(syncMotion) : null;
              if (observer) observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-dsh-beam-reduced-motion'] });
              syncMotion();
              return () => {
                if (media) {
                  if (typeof media.removeEventListener === 'function') media.removeEventListener('change', syncMotion);
                  else if (typeof media.removeListener === 'function') media.removeListener(syncMotion);
                }
                if (observer) observer.disconnect();
              };
            }, []);
            // The colour text this component is trying to persist, per field. The
            // mirror effect below skips a persisted value that is still stale so the
            // swatches never bounce backwards before the debounced write lands.
            const intent = React.useRef({ idleColor: null, busyColor: null });
            // Mirror the persisted value into local state; `intent` decides when that
            // is safe. Declared before the effects below so the closures see it.
            const idleKey = ready ? joinColorList(idleList) : null;
            const busyKey = ready ? joinColorList(busyList) : null;
            const clearPending = (field) => {
              const fields = field ? [field] : ['idleColor', 'busyColor'];
              for (const f of fields) {
                if (timer.current[f] !== 0) { window.clearTimeout(timer.current[f]); timer.current[f] = 0; }
                pending.current[f] = null;
              }
            };
            const restoreColorFromStored = (field) => {
              const snapshotNow = form.getSnapshot();
              const stored = snapshotNow.status === 'ready' && snapshotNow.value
                ? parseColorList(snapshotNow.value[field]) : [];
              const joined = joinColorList(stored);
              intent.current[field] = null;
              if (field === 'idleColor') setIdleColors(stored); else setBusyColors(stored);
              setDraft(field, joined);
            };
            const cancelUndo = () => {
              undoEpochRef.current += 1;
              if (undoTimerRef.current) { window.clearTimeout(undoTimerRef.current); undoTimerRef.current = 0; }
              setUndoReset(null);
            };
            const writeColor = (field, color) => {
              cancelUndo();
              setFailure('');
              intent.current[field] = color;
              const seq = ++colorWriteSeq.current[field];
              const failed = () => {
                if (!mountedRef.current) return;
                setFailure(tr('saveFailed'));
                if (colorWriteSeq.current[field] !== seq) return;
                if (pending.current[field] !== null) return;
                // The save was rejected: drop the optimistic intent and mirror the
                // value that is actually persisted instead of leaving the UI stale.
                restoreColorFromStored(field);
              };
              try {
                const result = color === '' ? form.unset(field) : form.set(field, color);
                Promise.resolve(result).then(ok => { if (!ok) failed(); }).catch(failed);
              } catch { failed(); }
            };
            const flushPending = () => {
              for (const field of ['idleColor', 'busyColor']) {
                if (timer.current[field] !== 0) { window.clearTimeout(timer.current[field]); timer.current[field] = 0; }
                const color = pending.current[field];
                pending.current[field] = null;
                if (color !== null) writeColor(field, color);
              }
            };
            React.useEffect(() => () => flushPending(), []);
            const queueColor = (field, color) => {
              pending.current[field] = color;
              if (timer.current[field] !== 0) window.clearTimeout(timer.current[field]);
              timer.current[field] = window.setTimeout(() => {
                timer.current[field] = 0;
                const nextColor = pending.current[field];
                pending.current[field] = null;
                if (nextColor !== null) writeColor(field, nextColor);
              }, 180);
            };
            // Both colour fields behave identically apart from which list they own.
            const readList = (field) => (field === 'idleColor' ? idleColors : busyColors);
            const setDraft = (field, value) => {
              if (field === 'idleColor') setIdleText(value); else setBusyText(value);
            };
            // Pull the persisted text into the swatches, but never fight a write this
            // component just started. `queueColor` debounces by 180ms, so the stored
            // value still holds the previous text for a moment; mirroring it then
            // would snap the swatches back and forward again, which looks like lag.
            const mirror = (field, key, current) => {
              if (key === null) return;
              if (intent.current[field] !== null) {
                if (key === intent.current[field]) intent.current[field] = null;
                else return;
              }
              if (key === joinColorList(current)) return;
              const next = parseColorList(key);
              if (field === 'idleColor') setIdleColors(next); else setBusyColors(next);
              setDraft(field, joinColorList(next));
            };
            React.useEffect(() => { mirror('idleColor', idleKey, idleColors); }, [idleKey]);
            React.useEffect(() => { mirror('busyColor', busyKey, busyColors); }, [busyKey]);
            const applyList = (field, list) => {
              const joined = joinColorList(list);
              intent.current[field] = joined;
              if (field === 'idleColor') setIdleColors(list); else setBusyColors(list);
              setDraft(field, joined);
              queueColor(field, joined);
            };
            const pickColor = (field, index, color) => {
              clearPending();
              setFailure('');
              const list = readList(field).slice();
              list[index] = color;
              applyList(field, list);
            };
            const addColor = (field) => {
              clearPending();
              setFailure('');
              const list = readList(field);
              if (list.length >= MAX_COLORS) return;
              const seed = list.length > 0 ? shiftColor(list[list.length - 1], 13.4, 1, 1.7) : '#4176e6';
              applyList(field, list.concat(seed));
            };
            const removeColor = (field, index) => {
              clearPending();
              setFailure('');
              const list = readList(field).slice();
              list.splice(index, 1);
              if (list.length === 0) {
                if (field === 'idleColor') setIdleColors([]); else setBusyColors([]);
                setDraft(field, '');
                writeColor(field, '');
                return;
              }
              applyList(field, list);
            };
            const resetColor = (field) => {
              clearPending();
              setFailure('');
              if (field === 'idleColor') setIdleColors([]); else setBusyColors([]);
              setDraft(field, '');
              writeColor(field, '');
            };
            const commitText = (field, draft, current) => {
              const text = draft.trim();
              if (text === '') {
                clearPending();
                if (current !== '') {
                  if (field === 'idleColor') setIdleColors([]); else setBusyColors([]);
                  writeColor(field, '');
                }
                return;
              }
              const list = parseColorList(text);
              if (list.length === 0) { setFailure(tr('invalidHex')); return; }
              const joined = joinColorList(list);
              clearPending();
              if (field === 'idleColor') setIdleColors(list); else setBusyColors(list);
              setDraft(field, joined);
              if (joined !== current) writeColor(field, joined);
            };
            const disabled = !ready || !snapshot.writable;
            // Optimistic writes share one path: acknowledge the pending token on
            // success; on failure roll back only that token (a newer click is
            // never cleared by an older rejected write) and surface the error.
            const persistFormSetting = (key, value, token) => {
              const failed = () => {
                // Only a failure that still owns the pending value rolls the
                // control back; a superseded older write must not clear the
                // newer click's pending value or blame that click with an error.
                if (clearPendingToken(token)) setFailure(tr('saveFailed'));
              };
              try {
                const result = form.set(key, value);
                Promise.resolve(result).then(ok => {
                  if (ok) acknowledgePendingTokens([token]);
                  else failed();
                }).catch(failed);
              } catch (error) {
                failed();
              }
            };
            // Numeric glow strength; absent means the original soft-halo value.
            const glowStrength = readGlowStrength(snapshot);
            const glowGeometry = readGlowGeometry(snapshot);
            const setGlowStrength = (next) => {
              cancelUndo();
              setFailure('');
              const clamped = normalizeGlowStrength(next);
              const token = setPendingGlowStrength(clamped);
              persistFormSetting('glowOpacity', clamped, token);
            };
            const setGlowGeometry = (key, next) => {
              cancelUndo();
              setFailure('');
              const clamped = normalizeGlowGeometry(key, next);
              persistGlowGeometrySetting(key, clamped);
            };
            function persistGlowGeometrySetting(key, clamped) {
              const token = setPendingGlowGeometry(key, clamped);
              persistFormSetting(key, clamped, token);
            }
            // Linked mode: one size and one length drive both axes. Write both
            // keys so the four stored values stay the single source of truth
            // for beamColorCss; switching back to separate keeps these values.
            const setGlowGeometryLinked = (keys, next) => {
              cancelUndo();
              setFailure('');
              for (const key of keys) {
                const clamped = normalizeGlowGeometry(key, next);
                persistGlowGeometrySetting(key, clamped);
              }
            };
            const renderGlowGeometryRow = (slot, labelKey, val, max, suffix, onSlide, rowDisabled = false) => {
              const id = 'dsh-beam-settings-' + slot;
              return h('div', { className: 'dsh-beam-settings-row' + (rowDisabled ? ' is-disabled' : ''), key: slot },
                h('div', { className: 'dsh-beam-settings-copy' },
                  h('label', { className: 'dsh-beam-settings-label', htmlFor: id }, tr(labelKey)),
                ),
                h('div', { className: 'dsh-beam-settings-controls' },
                  h('input', {
                    id, type: 'range', min: 0, max, step: 1,
                    className: 'dsh-beam-settings-glow-range',
                    value: val,
                    disabled: disabled || rowDisabled,
                    'aria-label': tr(labelKey),
                    'aria-valuetext': val + suffix,
                    onChange: (event) => onSlide(Number(event.target.value)),
                  }),
                  h('output', { htmlFor: id, className: 'dsh-beam-settings-glow-value' }, val + suffix),
                ),
              );
            };
            const glowGeometryMode = readGlowGeometryMode(snapshot);
            const glowGeometryLinked = glowGeometryMode === 'linked';
            const setGlowGeometryMode = (next) => {
              cancelUndo();
              setFailure('');
              const mode = next === 'linked' ? 'linked' : 'separate';
              const token = setPendingGlowGeometryMode(mode);
              if (mode === 'linked') {
                // Flatten both axes to the average of the values on screen, so
                // the two shared sliders match the glow immediately. Do it
                // synchronously: the mode write below is async, and a drag
                // right after the switch must not be overwritten by stale
                // averages when that promise settles.
                const current = readGlowGeometry(form.getSnapshot());
                const size = Math.round((current.glowSideSize + current.glowVerticalSize) / 2);
                const length = Math.round((current.glowSideLength + current.glowVerticalLength) / 2);
                setGlowGeometryLinked(GLOW_SIZE_KEYS, size);
                setGlowGeometryLinked(GLOW_LENGTH_KEYS, length);
              }
              persistFormSetting('glowGeometryMode', mode, token);
            };
            const glassSettings = readGlassSettings(snapshot);
            const setGlassSetting = (key, next) => {
              cancelUndo();
              setFailure('');
              setNotice('');
              const normalized = normalizeGlassSetting(key, next);
              const token = setPendingGlass(key, normalized);
              persistFormSetting(key, normalized, token);
            };
            const lowMotion = readLowMotion(snapshot);
            const setLowMotion = (next) => {
              cancelUndo();
              setFailure('');
              setNotice('');
              const value = next === true;
              const token = setPendingLowMotion(value);
              persistFormSetting('lowMotion', value, token);
            };
            const lowPerformance = readLowPerformance(snapshot);
            const setLowPerformance = (next) => {
              cancelUndo();
              setFailure('');
              setNotice('');
              const value = next === true;
              const token = setPendingLowPerformance(value);
              persistFormSetting('lowPerformance', value, token);
            };
            const modelAccent = readModelAccent(snapshot);
            const setModelAccent = (next) => {
              cancelUndo();
              setFailure('');
              setNotice('');
              const value = next === true;
              const token = setPendingModelAccent(value);
              persistFormSetting('modelAccent', value, token);
            };
            const typingPulse = readTypingPulse(snapshot);
            const setTypingPulse = (next) => {
              cancelUndo();
              setFailure('');
              setNotice('');
              const value = next === true;
              const token = setPendingTypingPulse(value);
              persistFormSetting('typingPulse', value, token);
            };
            const circadianTint = readCircadianTint(snapshot);
            const setCircadianTint = (next) => {
              cancelUndo();
              setFailure('');
              setNotice('');
              const value = next === true;
              const token = setPendingCircadianTint(value);
              persistFormSetting('circadianTint', value, token);
            };
            const messageMarquee = readMessageMarquee(snapshot);
            const setMessageMarquee = (next) => {
              cancelUndo();
              setFailure('');
              setNotice('');
              const value = next === true;
              const token = setPendingMessageMarquee(value);
              persistFormSetting('messageMarquee', value, token);
            };
            const composerBeam = readComposerBeam(snapshot);
            const setComposerBeam = (next) => {
              cancelUndo();
              setFailure('');
              setNotice('');
              const value = next === true;
              const token = setPendingComposerBeam(value);
              persistFormSetting('composerBeam', value, token);
            };
            const motionStyle = readMotionStyle(snapshot);
            const setMotionStyle = (next) => {
              cancelUndo();
              setFailure('');
              setNotice('');
              const value = normalizeMotionStyle(next);
              const token = setPendingMotionStyle(value);
              persistFormSetting('motionStyle', value, token);
            };
            const flowSpeed = readFlowSpeed(snapshot);
            const setFlowSpeed = (next) => {
              cancelUndo();
              setFailure('');
              setNotice('');
              const value = normalizeFlowSpeed(next);
              const token = setPendingFlowSpeed(value);
              persistFormSetting('flowSpeed', value, token);
            };
            // 'custom' uses the two colour rows; 'thinking' follows the
            // reasoning effort hue and disables those rows.
            const colorMode = readColorMode(snapshot);
            const customMode = colorMode === 'custom';
            // Re-render when the optimistic mode is set elsewhere (the CSS
            // style element and this component share the same pending state).
            const [, bumpColorMode] = React.useState(0);
            React.useEffect(() => {
              const listener = () => bumpColorMode(n => n + 1);
              colorModeListeners.add(listener);
              return () => { colorModeListeners.delete(listener); };
            }, []);
            const setColorMode = (next) => {
              cancelUndo();
              setFailure('');
              const mode = next === 'thinking' ? 'thinking' : 'custom';
              const token = setPendingColorMode(mode);
              persistFormSetting('colorMode', mode, token);
            };

            const applyAppearance = (appearance) => {
              if (!appearance) return;
              if (appearance.glowOpacity !== undefined) setGlowStrength(appearance.glowOpacity);
              for (const key of Object.keys(GLOW_GEOMETRY_DEFAULTS)) {
                if (appearance[key] !== undefined) setGlowGeometry(key, appearance[key]);
              }
              if (appearance.glowGeometryMode !== undefined) setGlowGeometryMode(appearance.glowGeometryMode);
              if (appearance.glass !== undefined) setGlassSetting('glass', appearance.glass);
              for (const key of Object.keys(GLASS_RANGES)) {
                if (appearance[key] !== undefined) setGlassSetting(key, appearance[key]);
              }
            };
            const radioGroupKeyDown = (values, currentValue, change) => (event) => {
              const key = event.key;
              if (key !== 'ArrowLeft' && key !== 'ArrowRight' && key !== 'ArrowUp' && key !== 'ArrowDown'
                && key !== 'Home' && key !== 'End') return;
              event.preventDefault();
              const current = Math.max(0, values.indexOf(currentValue));
              let next = current;
              if (key === 'Home') next = 0;
              else if (key === 'End') next = values.length - 1;
              else if (key === 'ArrowRight' || key === 'ArrowDown') next = (current + 1) % values.length;
              else next = (current - 1 + values.length) % values.length;
              change(values[next]);
              const buttons = event.currentTarget.querySelectorAll('[role="radio"]');
              if (buttons[next]) buttons[next].focus();
            };
            const customPresets = readCustomPresets(snapshot);
            const presetTargetColorMode = (preset) => preset.colorMode === 'thinking' ? 'thinking' : 'custom';
            const presetActive = (preset) => {
              const targetMode = presetTargetColorMode(preset);
              if (targetMode === 'thinking') {
                if (colorMode !== 'thinking') return false;
              } else {
                if (!customMode) return false;
                if (joinColorList(idleColors) !== joinColorList(preset.idle)) return false;
              }
              if (joinColorList(busyColors) !== joinColorList(preset.busy)) return false;
              if (!preset.appearance) return true;
              const a = preset.appearance;
              return a.glowOpacity === glowStrength && a.glowGeometryMode === glowGeometryMode
                && a.glowSideSize === glowGeometry.glowSideSize && a.glowSideLength === glowGeometry.glowSideLength
                && a.glowVerticalSize === glowGeometry.glowVerticalSize && a.glowVerticalLength === glowGeometry.glowVerticalLength
                && a.glass === glassSettings.glass && a.glassOpacity === glassSettings.glassOpacity
                && a.glassBlur === glassSettings.glassBlur && a.glassSaturation === glassSettings.glassSaturation;
            };
            const presetSwatch = (preset) => {
              if (presetTargetColorMode(preset) === 'thinking') {
                const busy = preset.busy.length ? preset.busy : ['#6ea8fe'];
                return 'conic-gradient(from 210deg, ' + ringStops(busy) + ')';
              }
              const idle = preset.idle.length ? preset.idle : ['#4176e6', '#3b82f6'];
              const busy = preset.busy.length ? preset.busy.slice(0, 4) : ['#86bcff', '#8fa8ff', '#b08fff', '#cfa0ea'];
              return 'conic-gradient(from 210deg, ' + ringStops(idle.concat(busy)) + ')';
            };
            const presetSummary = (preset) => {
              const a = preset.appearance;
              if (!a) return tr('presetColorsOnly');
              const geometry = a.glowGeometryMode === 'linked'
                ? tr('presetGlowMerged') + ' · ' + Math.round((a.glowSideSize + a.glowVerticalSize) / 2) + '% / ' + Math.round((a.glowSideLength + a.glowVerticalLength) / 2) + 'px'
                : a.glowSideSize + '% / ' + a.glowSideLength + 'px · ' + a.glowVerticalSize + '% / ' + a.glowVerticalLength + 'px';
              const glow = tr('presetGlowShort') + ' ' + a.glowOpacity.toFixed(2) + ' · ' + geometry;
              const glass = tr('presetGlassShort') + ' ' + (a.glass
                ? a.glassOpacity + '% / ' + a.glassBlur + 'px / ' + a.glassSaturation + '%'
                : tr('presetGlassOff'));
              return glow + ' · ' + glass;
            };
            const presetTitle = (preset, name) => name + (preset.appearance ? '\n' + presetSummary(preset) : '');
            const applyPreset = (preset) => {
              if (disabled || presetActive(preset)) return;
              cancelUndo();
              clearPending();
              setFailure('');
              const nextIdle = preset.idle.slice();
              const nextBusy = preset.busy.slice();
              const idleJoined = joinColorList(nextIdle);
              const busyJoined = joinColorList(nextBusy);
              intent.current.idleColor = idleJoined;
              intent.current.busyColor = busyJoined;
              setIdleColors(nextIdle);
              setBusyColors(nextBusy);
              setIdleText(idleJoined);
              setBusyText(busyJoined);
              writeColor('idleColor', idleJoined);
              writeColor('busyColor', busyJoined);
              const targetColorMode = presetTargetColorMode(preset);
              if (colorMode !== targetColorMode) setColorMode(targetColorMode);
              if (preset.appearance) applyAppearance(preset.appearance);
            };
            const shuffleInspirationPalette = () => {
              if (disabled) return;
              cancelUndo();
              clearPending();
              setFailure('');
              const hostDark = typeof document !== 'undefined' && document.body && typeof document.body.hasAttribute === 'function' ? document.body.hasAttribute('data-ds-dark-theme') : true;
              const isLight = previewThemeOverride === 'light' || (previewThemeOverride === null && !hostDark);
              const lBase = isLight ? 48 : 62;
              const baseHue = Math.floor(Math.random() * 360);
              const busyHue = (baseHue + 135 + Math.floor(Math.random() * 65)) % 360;
              const nextIdle = [
                hslToHex(baseHue, (74 + Math.floor(Math.random() * 12)) / 100, (lBase + Math.floor(Math.random() * 8)) / 100),
                hslToHex(baseHue + 26 + Math.floor(Math.random() * 18), (78 + Math.floor(Math.random() * 10)) / 100, (lBase + 4 + Math.floor(Math.random() * 8)) / 100),
              ];
              const nextBusy = [
                hslToHex(busyHue, (82 + Math.floor(Math.random() * 10)) / 100, (lBase + 2 + Math.floor(Math.random() * 8)) / 100),
                hslToHex(busyHue + 38 + Math.floor(Math.random() * 22), (84 + Math.floor(Math.random() * 10)) / 100, (lBase + 5 + Math.floor(Math.random() * 7)) / 100),
                hslToHex(busyHue + 78 + Math.floor(Math.random() * 28), (80 + Math.floor(Math.random() * 10)) / 100, (lBase + 3 + Math.floor(Math.random() * 8)) / 100),
              ];
              const idleJoined = joinColorList(nextIdle);
              const busyJoined = joinColorList(nextBusy);
              intent.current.idleColor = idleJoined;
              intent.current.busyColor = busyJoined;
              setIdleColors(nextIdle);
              setBusyColors(nextBusy);
              setIdleText(idleJoined);
              setBusyText(busyJoined);
              writeColor('idleColor', idleJoined);
              writeColor('busyColor', busyJoined);
              if (colorMode !== 'custom') setColorMode('custom');
              setNotice(tr('presetShuffled'));
            };
            const applyGalleryTheme = (theme) => {
              if (disabled) return;
              cancelUndo();
              clearPending();
              setFailure('');
              const nextIdle = theme.idle.slice();
              const nextBusy = theme.busy.slice();
              const idleJoined = joinColorList(nextIdle);
              const busyJoined = joinColorList(nextBusy);
              intent.current.idleColor = idleJoined;
              intent.current.busyColor = busyJoined;
              setIdleColors(nextIdle);
              setBusyColors(nextBusy);
              setIdleText(idleJoined);
              setBusyText(busyJoined);
              writeColor('idleColor', idleJoined);
              writeColor('busyColor', busyJoined);
              if (colorMode !== 'custom') setColorMode('custom');
              if (theme.appearance) applyAppearance(theme.appearance);
              if (theme.motionStyle && theme.motionStyle !== motionStyle) setMotionStyle(theme.motionStyle);
              setNotice(tr('galleryApplied') + theme.label);
            };
            const applyImageFile = (file) => {
              if (disabled || !file || typeof Image === 'undefined' || typeof document === 'undefined') return;
              if (file.type && file.type.indexOf('image/') !== 0) { setFailure(tr('presetImageFailed')); return; }
              const seq = ++imageSeqRef.current;
              const useObjectUrl = typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function';
              const decodeSrc = (src, revoke) => {
                const img = new Image();
                const done = () => { if (revoke) { try { URL.revokeObjectURL(src); } catch { /* ignore */ } } };
                img.onload = () => {
                  done();
                  if (!mountedRef.current || imageSeqRef.current !== seq) return;
                  try {
                    const canvas = document.createElement('canvas');
                    canvas.width = 48;
                    canvas.height = 48;
                    const ctx = canvas.getContext('2d');
                    if (!ctx) { setFailure(tr('presetImageFailed')); return; }
                    ctx.drawImage(img, 0, 0, 48, 48);
                    const extracted = extractPaletteFromPixels(ctx.getImageData(0, 0, 48, 48).data);
                    if (!extracted) { setFailure(tr('presetImageFailed')); return; }
                    cancelUndo();
                    clearPending();
                    setFailure('');
                    const idleJoined = joinColorList(extracted.idle);
                    const busyJoined = joinColorList(extracted.busy);
                    intent.current.idleColor = idleJoined;
                    intent.current.busyColor = busyJoined;
                    setIdleColors(extracted.idle);
                    setBusyColors(extracted.busy);
                    setIdleText(idleJoined);
                    setBusyText(busyJoined);
                    writeColor('idleColor', idleJoined);
                    writeColor('busyColor', busyJoined);
                    if (readColorMode(form.getSnapshot()) !== 'custom') setColorMode('custom');
                    setNotice(tr('presetImageApplied'));
                  } catch {
                    setFailure(tr('presetImageFailed'));
                  }
                };
                img.onerror = () => {
                  done();
                  if (mountedRef.current && imageSeqRef.current === seq) setFailure(tr('presetImageFailed'));
                };
                img.src = src;
              };
              if (useObjectUrl) {
                decodeSrc(URL.createObjectURL(file), true);
              } else if (typeof FileReader !== 'undefined') {
                const reader = new FileReader();
                reader.onload = () => {
                  if (!mountedRef.current || imageSeqRef.current !== seq) return;
                  decodeSrc(typeof reader.result === 'string' ? reader.result : '', false);
                };
                reader.onerror = () => {
                  if (mountedRef.current && imageSeqRef.current === seq) setFailure(tr('presetImageFailed'));
                };
                reader.readAsDataURL(file);
              }
            };
            const saveCustomPresets = (list) => {
              cancelUndo();
              const serialized = serializeCustomPresets(list);
              const token = setPendingCustomPresets(serialized);
              persistFormSetting('customPresets', serialized, token);
            };
            const addCustomPreset = () => {
              if (disabled) return;
              const name = presetNameDraft.trim().slice(0, CUSTOM_PRESET_NAME_MAX);
              if (name === '') { setFailure(tr('presetNameRequired')); return; }
              if (customPresets.length >= MAX_CUSTOM_PRESETS) { setFailure(tr('presetLimit')); return; }
              setFailure('');
              const preset = {
                id: 'custom-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6),
                name,
                idle: idleColors.slice(),
                busy: busyColors.slice(),
                appearance: {
                  glowOpacity: glowStrength, ...glowGeometry, glowGeometryMode,
                  glass: glassSettings.glass, glassOpacity: glassSettings.glassOpacity,
                  glassBlur: glassSettings.glassBlur, glassSaturation: glassSettings.glassSaturation,
                },
              };
              saveCustomPresets(customPresets.concat(preset));
              setPresetNaming(false);
              setPresetNameDraft('');
              setNotice(tr('presetSaved'));
              focusLater('dsh-beam-settings-preset-add');
            };
            const removeCustomPreset = (id) => {
              if (disabled) return;
              setFailure('');
              setNotice('');
              const index = customPresets.findIndex(preset => preset.id === id);
              const nextFocus = presetManaging && customPresets.length > 1
                ? (customPresets[index + 1] || customPresets[index - 1])
                : null;
              if (presetRenamingId === id) { setPresetRenamingId(null); setPresetRenameDraft(''); }
              if (customPresets.length <= 1) setPresetManaging(false);
              saveCustomPresets(customPresets.filter(preset => preset.id !== id));
              focusLater(nextFocus ? 'dsh-beam-settings-preset-rename-' + nextFocus.id
                : (presetManaging && customPresets.length > 1 ? 'dsh-beam-settings-preset-manage' : 'dsh-beam-settings-preset-add'));
            };
            const beginRenameCustomPreset = (preset) => {
              if (disabled) return;
              setFailure('');
              setNotice('');
              setPresetRenamingId(preset.id);
              setPresetRenameDraft(preset.name);
            };
            const cancelRenameCustomPreset = () => {
              const id = presetRenamingId;
              setFailure('');
              setPresetRenamingId(null);
              setPresetRenameDraft('');
              if (id !== null) focusLater('dsh-beam-settings-preset-rename-' + id);
            };
            const commitRenameCustomPreset = () => {
              if (disabled || presetRenamingId === null) return;
              const name = presetRenameDraft.trim().slice(0, CUSTOM_PRESET_NAME_MAX);
              if (name === '') { setFailure(tr('presetNameRequired')); return; }
              setFailure('');
              setNotice('');
              const id = presetRenamingId;
              saveCustomPresets(customPresets.map(preset => preset.id === id ? { ...preset, name } : preset));
              setPresetRenamingId(null);
              setPresetRenameDraft('');
              focusLater('dsh-beam-settings-preset-rename-' + id);
            };
            const moveCustomPreset = (id, delta) => {
              if (disabled) return;
              const index = customPresets.findIndex(preset => preset.id === id);
              const target = index + delta;
              if (index < 0 || target < 0 || target >= customPresets.length) return;
              const next = customPresets.slice();
              const moved = next.splice(index, 1)[0];
              next.splice(target, 0, moved);
              setFailure('');
              setNotice('');
              saveCustomPresets(next);
            };
            const duplicateCustomPreset = (id) => {
              if (disabled) return;
              const source = customPresets.find(preset => preset.id === id);
              if (!source) return;
              if (customPresets.length >= MAX_CUSTOM_PRESETS) { setFailure(tr('presetLimit')); return; }
              setFailure('');
              setNotice('');
              const copy = {
                id: 'custom-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6),
                name: (() => {
                  const suffix = ' ' + tr('presetCopySuffix');
                  return (source.name.slice(0, Math.max(0, CUSTOM_PRESET_NAME_MAX - suffix.length)) + suffix).slice(0, CUSTOM_PRESET_NAME_MAX);
                })(),
                idle: source.idle.slice(),
                busy: source.busy.slice(),
              };
              if (source.appearance) copy.appearance = { ...source.appearance };
              saveCustomPresets(customPresets.concat(copy));
            };
            const writeThemeClipboard = (text) => {
              try {
                if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
                  const result = navigator.clipboard.writeText(text);
                  return result && typeof result.then === 'function' ? result.then(() => true, () => false) : Promise.resolve(true);
                }
              } catch { /* clipboard unavailable: the visible textarea is the fallback */ }
              return Promise.resolve(false);
            };
            const shareCurrentTheme = () => {
              if (disabled) return;
              setFailure('');
              setNotice('');
              const active = APPEARANCE_PRESETS.concat(customPresets).find(presetActive);
              const name = active ? (active.labelKey ? tr(active.labelKey) : active.name) : tr('themeCodeDefaultName');
              const code = encodeThemeCode({
                name,
                idle: idleColors.slice(),
                busy: busyColors.slice(),
                colorMode,
                motionStyle,
                appearance: {
                  glowOpacity: glowStrength, ...glowGeometry, glowGeometryMode,
                  glass: glassSettings.glass, glassOpacity: glassSettings.glassOpacity,
                  glassBlur: glassSettings.glassBlur, glassSaturation: glassSettings.glassSaturation,
                },
              });
              setThemeCodeDraft(code);
              setThemePanel('share');
              writeThemeClipboard(code).then(ok => { setNotice(ok ? tr('themeCodeCopied') : tr('themeCodeManualCopy')); });
            };
            const copyThemeAgain = () => {
              if (disabled) return;
              writeThemeClipboard(themeCodeDraft).then(ok => { setFailure(''); setNotice(ok ? tr('themeCodeCopied') : tr('themeCodeManualCopy')); });
            };
            const openThemeImport = () => {
              if (disabled) return;
              setFailure('');
              setNotice('');
              setThemeCodeDraft('');
              setThemePanel('import');
              focusLater('dsh-beam-settings-theme-code');
            };
            const closeThemePanel = () => {
              setThemePanel(null);
              setThemeCodeDraft('');
              setFailure('');
            };
            const importThemeCode = () => {
              if (disabled) return;
              const imported = parseThemeCode(themeCodeDraft);
              if (imported === null) { setFailure(tr('themeCodeInvalid')); return; }
              if (customPresets.length >= MAX_CUSTOM_PRESETS) { setFailure(tr('presetLimit')); return; }
              let name = imported.name;
              if (customPresets.some(preset => preset.name === name)) {
                const suffix = ' ' + tr('presetCopySuffix');
                name = name.slice(0, Math.max(0, CUSTOM_PRESET_NAME_MAX - suffix.length)) + suffix;
              }
              const preset = {
                id: 'shared-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6),
                name, idle: imported.idle.slice(), busy: imported.busy.slice(),
                ...(imported.colorMode === 'thinking' ? { colorMode: 'thinking' } : {}),
              };
              if (imported.appearance) preset.appearance = { ...imported.appearance };
              setFailure('');
              saveCustomPresets(customPresets.concat(preset));
              applyPreset(preset);
              if (imported.motionStyle) setMotionStyle(imported.motionStyle);
              setThemePanel(null);
              setThemeCodeDraft('');
              setNotice(tr('themeCodeImported'));
            };
            const renderPresetManager = () => {
              if (!presetManaging || customPresets.length === 0) return null;
              return h('div', { className: 'dsh-beam-settings-preset-manager', role: 'group', 'aria-label': tr('presetManagerLabel') },
                customPresets.map((preset, index) => {
                  const editing = presetRenamingId === preset.id;
                  const actions = [];
                  if (editing) {
                    actions.push(h('button', {
                      key: 'save', type: 'button', className: 'dsh-beam-settings-reset',
                      disabled, onClick: commitRenameCustomPreset,
                    }, tr('presetSave')));
                    actions.push(h('button', {
                      key: 'cancel', type: 'button', className: 'dsh-beam-settings-reset',
                      disabled, onClick: cancelRenameCustomPreset,
                    }, tr('presetCancel')));
                  } else {
                    actions.push(h('button', {
                      key: 'rename', id: 'dsh-beam-settings-preset-rename-' + preset.id, type: 'button', className: 'dsh-beam-settings-preset-manage-icon',
                      disabled, title: tr('presetRename') + ': ' + preset.name, 'aria-label': tr('presetRename') + ': ' + preset.name,
                      onClick: () => beginRenameCustomPreset(preset),
                    }, '✎'));
                    if (index > 0) actions.push(h('button', {
                      key: 'up', type: 'button', className: 'dsh-beam-settings-preset-manage-icon',
                      disabled, title: tr('presetMoveUp') + ': ' + preset.name, 'aria-label': tr('presetMoveUp') + ': ' + preset.name,
                      onClick: () => moveCustomPreset(preset.id, -1),
                    }, '↑'));
                    if (index < customPresets.length - 1) actions.push(h('button', {
                      key: 'down', type: 'button', className: 'dsh-beam-settings-preset-manage-icon',
                      disabled, title: tr('presetMoveDown') + ': ' + preset.name, 'aria-label': tr('presetMoveDown') + ': ' + preset.name,
                      onClick: () => moveCustomPreset(preset.id, 1),
                    }, '↓'));
                    if (customPresets.length < MAX_CUSTOM_PRESETS) actions.push(h('button', {
                      key: 'duplicate', type: 'button', className: 'dsh-beam-settings-preset-manage-icon',
                      disabled, title: tr('presetDuplicate') + ': ' + preset.name, 'aria-label': tr('presetDuplicate') + ': ' + preset.name,
                      onClick: () => duplicateCustomPreset(preset.id),
                    }, '⧉'));
                    actions.push(h('button', {
                      key: 'remove', type: 'button', className: 'dsh-beam-settings-preset-manage-icon',
                      disabled, title: tr('removePreset') + ': ' + preset.name, 'aria-label': tr('removePreset') + ': ' + preset.name,
                      onClick: () => removeCustomPreset(preset.id),
                    }, '×'));
                  }
                  return h('div', { key: preset.id, className: 'dsh-beam-settings-preset-manage-row' },
                    h('span', { className: 'dsh-beam-settings-preset-swatch', 'aria-hidden': 'true', style: { backgroundImage: presetSwatch(preset) } }),
                    editing ? h('input', {
                      type: 'text', className: 'dsh-beam-settings-preset-name dsh-beam-settings-preset-manage-input',
                      value: presetRenameDraft, maxLength: CUSTOM_PRESET_NAME_MAX,
                      placeholder: tr('presetNamePlaceholder'), 'aria-label': tr('presetRename') + ': ' + preset.name,
                      autoFocus: true, spellCheck: false, disabled,
                      onChange: event => { setFailure(''); setPresetRenameDraft(event.target.value); },
                      onKeyDown: event => {
                        if (event.key === 'Enter') { event.preventDefault(); event.stopPropagation(); commitRenameCustomPreset(); }
                        else if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); cancelRenameCustomPreset(); }
                      },
                    }) : h('span', { className: 'dsh-beam-settings-preset-manage-name', title: presetTitle(preset, preset.name) }, preset.name),
                    editing ? null : h('span', { className: 'dsh-beam-settings-preset-manage-meta', title: presetSummary(preset) }, presetSummary(preset)),
                    h('div', { className: 'dsh-beam-settings-preset-manage-actions' }, actions),
                  );
                }),
              );
            };

            const importPayload = (raw) => {
              if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
              if (raw.plugin !== undefined && raw.plugin !== 'dsh-composer-beam') return null;
              const settings = raw.settings && typeof raw.settings === 'object' && !Array.isArray(raw.settings)
                ? raw.settings : raw;
              const has = (key) => Object.prototype.hasOwnProperty.call(settings, key);
              const out = {};
              let any = false;
              for (const field of ['idleColor', 'busyColor']) {
                if (!has(field)) continue;
                const list = parseStrictColorList(settings[field]);
                if (list === null) return null;
                out[field] = list;
                any = true;
              }
              if (has('colorMode')) {
                if (settings.colorMode !== 'thinking' && settings.colorMode !== 'custom') return null;
                out.colorMode = settings.colorMode;
                any = true;
              }
              if (has('motionStyle')) {
                if (MOTION_STYLES.indexOf(settings.motionStyle) < 0) return null;
                out.motionStyle = settings.motionStyle;
                any = true;
              }
              if (has('flowSpeed')) {
                if (FLOW_SPEEDS.indexOf(settings.flowSpeed) < 0) return null;
                out.flowSpeed = settings.flowSpeed;
                any = true;
              }
              if (has('glowOpacity')) {
                if (typeof settings.glowOpacity !== 'number' || !Number.isFinite(settings.glowOpacity)) return null;
                out.glowOpacity = normalizeGlowStrength(settings.glowOpacity);
                any = true;
              }
              for (const key of Object.keys(GLOW_GEOMETRY_DEFAULTS)) {
                if (!has(key)) continue;
                if (typeof settings[key] !== 'number' || !Number.isFinite(settings[key])) return null;
                out[key] = normalizeGlowGeometry(key, settings[key]);
                any = true;
              }
              if (has('glowGeometryMode')) {
                if (settings.glowGeometryMode !== 'linked' && settings.glowGeometryMode !== 'separate') return null;
                out.glowGeometryMode = settings.glowGeometryMode;
                any = true;
              }
              if (has('glass')) {
                if (typeof settings.glass !== 'boolean') return null;
                out.glass = settings.glass;
                any = true;
              }
              for (const key of Object.keys(GLASS_RANGES)) {
                if (!has(key)) continue;
                if (typeof settings[key] !== 'number' || !Number.isFinite(settings[key])) return null;
                out[key] = normalizeGlassSetting(key, settings[key]);
                any = true;
              }
              if (has('customPresets')) {
                const parsedCustomPresets = parseImportedCustomPresets(settings.customPresets);
                if (parsedCustomPresets === null) return null;
                out.customPresets = parsedCustomPresets;
                any = true;
              }
              for (const key of ['lowMotion', 'modelAccent', 'typingPulse', 'circadianTint', 'lowPerformance', 'messageMarquee', 'composerBeam']) {
                if (!has(key)) continue;
                if (typeof settings[key] !== 'boolean') return null;
                out[key] = settings[key];
                any = true;
              }
              return any ? out : null;
            };
            const clearOtherPendingSettings = () => {
              for (const flag of pendingFlags) flag.reset();
              pendingStore.clear();
              for (const listener of colorModeListeners) listener();
            };
            const applyImportedSettings = (next, doneLabel = 'importDone') => {
              if (undoTimerRef.current) { window.clearTimeout(undoTimerRef.current); undoTimerRef.current = 0; }
              setUndoReset(null);
              setPresetManaging(false);
              setPresetRenamingId(null);
              setPresetRenameDraft('');
              clearPending();
              setThemePanel(null);
              setThemeCodeDraft('');
              setFailure('');
              setNotice('');
              const ops = [];
              const pendingTokens = [];
              const colorSeqs = {};
              for (const field of ['idleColor', 'busyColor']) {
                if (next[field] === undefined) continue;
                const list = next[field];
                const joined = joinColorList(list);
                intent.current[field] = joined;
                colorSeqs[field] = ++colorWriteSeq.current[field];
                if (field === 'idleColor') { setIdleColors(list); setIdleText(joined); }
                else { setBusyColors(list); setBusyText(joined); }
                ops.push(joined === '' ? { op: 'unset', path: [field] } : { op: 'set', path: [field], value: joined });
              }
              if (next.glowOpacity !== undefined) {
                const value = normalizeGlowStrength(next.glowOpacity);
                pendingTokens.push(setPendingGlowStrength(value));
                ops.push({ op: 'set', path: ['glowOpacity'], value });
              }
              for (const key of Object.keys(GLOW_GEOMETRY_DEFAULTS)) {
                if (next[key] === undefined) continue;
                const value = normalizeGlowGeometry(key, next[key]);
                pendingTokens.push(setPendingGlowGeometry(key, value));
                ops.push({ op: 'set', path: [key], value });
              }
              if (next.glowGeometryMode !== undefined) {
                const mode = next.glowGeometryMode === 'linked' ? 'linked' : 'separate';
                pendingTokens.push(setPendingGlowGeometryMode(mode));
                ops.push({ op: 'set', path: ['glowGeometryMode'], value: mode });
              }
              if (next.glass !== undefined) {
                const value = normalizeGlassSetting('glass', next.glass);
                pendingTokens.push(setPendingGlass('glass', value));
                ops.push({ op: 'set', path: ['glass'], value });
              }
              for (const key of Object.keys(GLASS_RANGES)) {
                if (next[key] === undefined) continue;
                const value = normalizeGlassSetting(key, next[key]);
                pendingTokens.push(setPendingGlass(key, value));
                ops.push({ op: 'set', path: [key], value });
              }
              if (Array.isArray(next.customPresets)) {
                const serialized = serializeCustomPresets(next.customPresets);
                pendingTokens.push(setPendingCustomPresets(serialized));
                ops.push({ op: 'set', path: ['customPresets'], value: serialized });
              }
              if (next.colorMode !== undefined) {
                const mode = next.colorMode === 'thinking' ? 'thinking' : 'custom';
                pendingTokens.push(setPendingColorMode(mode));
                ops.push({ op: 'set', path: ['colorMode'], value: mode });
              }
              if (next.motionStyle !== undefined) {
                const value = normalizeMotionStyle(next.motionStyle);
                pendingTokens.push(setPendingMotionStyle(value));
                ops.push({ op: 'set', path: ['motionStyle'], value });
              }
              if (next.flowSpeed !== undefined) {
                const value = normalizeFlowSpeed(next.flowSpeed);
                pendingTokens.push(setPendingFlowSpeed(value));
                ops.push({ op: 'set', path: ['flowSpeed'], value });
              }
              if (next.lowMotion !== undefined) {
                const value = next.lowMotion === true;
                pendingTokens.push(setPendingLowMotion(value));
                ops.push({ op: 'set', path: ['lowMotion'], value });
              }
              if (next.lowPerformance !== undefined) {
                const value = next.lowPerformance === true;
                pendingTokens.push(setPendingLowPerformance(value));
                ops.push({ op: 'set', path: ['lowPerformance'], value });
              }
              if (next.composerBeam !== undefined) {
                const value = next.composerBeam === true;
                pendingTokens.push(setPendingComposerBeam(value));
                ops.push({ op: 'set', path: ['composerBeam'], value });
              }
              if (next.modelAccent !== undefined) {
                const value = next.modelAccent === true;
                pendingTokens.push(setPendingModelAccent(value));
                ops.push({ op: 'set', path: ['modelAccent'], value });
              }
              if (next.typingPulse !== undefined) {
                const value = next.typingPulse === true;
                pendingTokens.push(setPendingTypingPulse(value));
                ops.push({ op: 'set', path: ['typingPulse'], value });
              }
              if (next.circadianTint !== undefined) {
                const value = next.circadianTint === true;
                pendingTokens.push(setPendingCircadianTint(value));
                ops.push({ op: 'set', path: ['circadianTint'], value });
              }
              if (next.messageMarquee !== undefined) {
                const value = next.messageMarquee === true;
                pendingTokens.push(setPendingMessageMarquee(value));
                ops.push({ op: 'set', path: ['messageMarquee'], value });
              }
              const failed = () => {
                if (!mountedRef.current) return;
                setFailure(tr('saveFailed'));
                setNotice('');
                for (const token of pendingTokens) clearPendingToken(token);
                for (const field of ['idleColor', 'busyColor']) {
                  if (colorSeqs[field] !== undefined && colorWriteSeq.current[field] === colorSeqs[field] && pending.current[field] === null) {
                    restoreColorFromStored(field);
                  }
                }
              };
              if (ops.length === 0) { setNotice(tr(doneLabel)); return Promise.resolve(true); }
              try {
                // One namespace mutation: all-or-nothing, with one revision fence.
                const result = form.mutate(ops);
                return Promise.resolve(result).then(ok => {
                  if (ok) {
                    acknowledgePendingTokens(pendingTokens);
                    setNotice(tr(doneLabel));
                    return true;
                  }
                  failed();
                  return false;
                }).catch(() => { failed(); return false; });
              } catch {
                failed();
                return Promise.resolve(false);
              }
            };
            const resetAllSettings = () => {
              if (disabled) return;
              const before = {
                idleColor: idleColors.slice(), busyColor: busyColors.slice(), colorMode,
                glowOpacity: glowStrength, ...glowGeometry, glowGeometryMode,
                ...glassSettings, customPresets: customPresets.slice(), lowMotion, lowPerformance, modelAccent, typingPulse, circadianTint,
                messageMarquee, composerBeam, motionStyle, flowSpeed,
              };
              setPresetNaming(false);
              setPresetNameDraft('');
              const epoch = undoEpochRef.current + 1;
              undoEpochRef.current = epoch;
              const result = applyImportedSettings({
                idleColor: [], busyColor: [], colorMode: 'custom', glowOpacity: 0.3,
                glowSideSize: 60, glowSideLength: 14, glowVerticalSize: 80, glowVerticalLength: 18,
                glowGeometryMode: 'separate', glass: true, glassOpacity: 60, glassBlur: 18,
                glassSaturation: 145, customPresets: [], lowMotion: false, lowPerformance: false, modelAccent: false, typingPulse: true, circadianTint: false,
                messageMarquee: true, composerBeam: false, motionStyle: 'classic', flowSpeed: 'normal',
              }, 'resetDone');
              Promise.resolve(result).then(ok => {
                if (!ok || !mountedRef.current || undoEpochRef.current !== epoch) return;
                setUndoReset(before);
                if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
                undoTimerRef.current = window.setTimeout(() => { undoTimerRef.current = 0; if (mountedRef.current) setUndoReset(null); }, 8000);
              });
            };
            const undoResetSettings = () => {
              if (!undoReset || disabled) return;
              const before = undoReset;
              if (undoTimerRef.current) { window.clearTimeout(undoTimerRef.current); undoTimerRef.current = 0; }
              applyImportedSettings(before, 'undoDone');
              setUndoReset(null);
            };
            const exportSettings = () => {
              if (disabled) return;
              setFailure('');
              setNotice('');
              const payload = {
                plugin: 'dsh-composer-beam', format: 1, exportedAt: new Date().toISOString(),
                settings: {
                  idleColor: joinColorList(idleColors), busyColor: joinColorList(busyColors),
                  colorMode, glowOpacity: glowStrength, ...glowGeometry, glowGeometryMode, ...glassSettings,
                  customPresets, lowMotion, lowPerformance, modelAccent, typingPulse, circadianTint, messageMarquee, composerBeam, motionStyle, flowSpeed,
                },
              };
              try {
                const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
                const href = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = href;
                link.download = 'dsh-composer-beam-settings.json';
                document.body.appendChild(link);
                link.click();
                link.remove();
                window.setTimeout(() => URL.revokeObjectURL(href), 1000);
                setNotice(tr('exportDone'));
              } catch {
                setFailure(tr('exportFailed'));
              }
            };
            const handleImportFile = (event) => {
              if (disabled) return;
              const input = event.currentTarget;
              const file = input.files && input.files[0];
              if (!file) return;
              const clearInput = () => { try { input.value = ''; } catch { /* ignore unavailable input */} };
              setFailure('');
              setNotice('');
              const reader = new FileReader();
              reader.onload = () => {
                try {
                  const raw = JSON.parse(String(reader.result));
                  const next = importPayload(raw);
                  if (next === null) { setFailure(tr('importInvalid')); clearInput(); return; }
                  applyImportedSettings(next);
                } catch { setFailure(tr('importInvalid')); }
                clearInput();
              };
              reader.onerror = () => { setFailure(tr('importInvalid')); clearInput(); };
              reader.readAsText(file);
            };

            const playPreviewFeedback = (kind) => {
              if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
              const beams = document.querySelectorAll('.dsh-beam-settings-preview-card [data-dsh-composer-beam]');
              for (const beam of beams) {
                beam.removeAttribute('data-dsh-beam-feedback');
                void beam.offsetWidth;
                beam.setAttribute('data-dsh-beam-feedback', kind);
              }
              if (previewFeedbackTimerRef.current) window.clearTimeout(previewFeedbackTimerRef.current);
              previewFeedbackTimerRef.current = window.setTimeout(() => {
                previewFeedbackTimerRef.current = 0;
                for (const beam of beams) beam.removeAttribute('data-dsh-beam-feedback');
              }, kind === 'error' ? 1600 : 1400);
            };
            const renderPreview = (state, labelKey, style) => h('div', { className: 'dsh-beam-settings-preview-item', key: state },
              h('div', { className: 'dsh-beam-settings-preview-card', 'data-composer-card': '' },
                h('span', { className: 'dsh-beam-settings-preview-text' }, tr('previewText')),
                h('div', { 'data-dsh-composer-beam': '', 'data-state': state, 'aria-hidden': 'true', style },
                  h('span', { className: 'dsh-beam-glow dsh-beam-glow-idle', 'aria-hidden': 'true' }),
                  h('span', { className: 'dsh-beam-glow dsh-beam-glow-busy', 'aria-hidden': 'true' }),
                  h('span', { className: 'dsh-beam-cool', 'aria-hidden': 'true' }),
                  h('span', { className: 'dsh-beam-rgb', 'aria-hidden': 'true' }),
                  h('span', { className: 'dsh-beam-feedback dsh-beam-feedback-success', 'aria-hidden': 'true' }),
                  h('span', { className: 'dsh-beam-feedback dsh-beam-feedback-error', 'aria-hidden': 'true' }),
                ),
              ),
              h('div', { className: 'dsh-beam-settings-preview-label' }, tr(labelKey)),
            );

            // Colour swatches, then the add button, then the hex field and reset.
            const renderRow = ({ field, labelKey, text, current, fallback, rowDisabled }) => h('div', {
              className: 'dsh-beam-settings-row' + (rowDisabled ? ' is-disabled' : ''), key: field,
            },
              h('div', { className: 'dsh-beam-settings-copy' },
                h('label', { className: 'dsh-beam-settings-label', htmlFor: 'dsh-beam-settings-' + field }, tr(labelKey)),
              ),
              h('div', { className: 'dsh-beam-settings-controls' },
                h('div', { className: 'dsh-beam-settings-colors' },
                  current.map((color, index) => h('span', {
                    key: field + '-' + index,
                    className: 'dsh-beam-settings-slot',
                  },
                    h('input', {
                      type: 'color', className: 'dsh-beam-settings-swatch',
                      value: color,
                      disabled: disabled || rowDisabled, 'aria-label': tr(labelKey) + ' ' + (index + 1),
                      onChange: event => pickColor(field, index, event.target.value),
                    }),
                    // One colour is the floor; extra slots can be removed.
                    current.length > 1 ? h('button', {
                      type: 'button', className: 'dsh-beam-settings-remove',
                      disabled: disabled || rowDisabled, title: tr('removeColor'), 'aria-label': tr('removeColor') + ' ' + (index + 1) + ' — ' + tr(labelKey),
                      onClick: () => removeColor(field, index),
                    }, h('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' },
                      h('path', { d: 'M4 7h16' }),
                      h('path', { d: 'M10 11v6' }),
                      h('path', { d: 'M14 11v6' }),
                      h('path', { d: 'M6 7l1 12a2 2 0 002 2h6a2 2 0 002-2l1-12' }),
                      h('path', { d: 'M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2' }),
                    )) : null,
                  )),
                  current.length < MAX_COLORS ? h('button', {
                    type: 'button', className: 'dsh-beam-settings-add',
                    disabled: disabled || rowDisabled, title: tr('addColor'), 'aria-label': tr('addColor') + ' — ' + tr(labelKey),
                    onClick: () => addColor(field),
                  }, '+') : null,
                ),
                h('input', {
                  id: 'dsh-beam-settings-' + field, type: 'text', className: 'dsh-beam-settings-hex',
                  value: text, placeholder: current.length > 0 ? joinColorList(current) : fallback,
                  disabled: disabled || rowDisabled, spellCheck: false, autoComplete: 'off',
                  onChange: event => { setFailure(''); setDraft(field, event.target.value); },
                  onBlur: () => {
                    if (colorEscapeRef.current) { colorEscapeRef.current = false; return; }
                    commitText(field, text, joinColorList(current));
                  },
                  onKeyDown: event => {
                    if (event.key === 'Enter') { event.preventDefault(); event.currentTarget.blur(); }
                    else if (event.key === 'Escape') {
                      event.preventDefault();
                      colorEscapeRef.current = true;
                      setFailure('');
                      setDraft(field, joinColorList(readList(field)));
                      event.currentTarget.blur();
                    }
                  },
                }),
                current.length > 0 ? h('button', {
                  type: 'button', className: 'dsh-beam-settings-reset',
                  disabled: disabled || rowDisabled, onClick: () => resetColor(field),
                }, tr('reset')) : null,
              ),
            );

            const renderPresetChoice = (preset, label, title, trailing = null) => h('span', {
              key: preset.id, className: 'dsh-beam-settings-preset-wrap',
            },
              h('button', {
                type: 'button',
                disabled,
                className: 'dsh-beam-settings-preset' + (presetActive(preset) ? ' is-active' : ''),
                'aria-pressed': presetActive(preset) ? 'true' : 'false',
                title,
                onClick: () => applyPreset(preset),
              },
                h('span', { className: 'dsh-beam-settings-preset-swatch', 'aria-hidden': 'true', style: { backgroundImage: presetSwatch(preset) } }),
                h('span', null, label),
              ),
              trailing,
            );

            return h('div', { className: 'dsh-beam-settings' },
              h('h2', { className: 'dsh-beam-settings-title' }, tr('title')),
              h('p', { className: 'dsh-beam-settings-lede' }, tr('description')),
              reducedMotionActive ? h('p', { className: 'dsh-beam-settings-motion-notice', role: 'status' }, tr('motionNotice')) : null,
              h('div', { className: 'dsh-beam-settings-preview-stack' },
                h('div', { className: 'dsh-beam-settings-preview-row' + (previewThemeOverride === 'light' ? ' is-light-preview' : previewThemeOverride === 'dark' ? ' is-dark-preview' : '') },
                  renderPreview('idle', 'previewIdle'),
                  renderPreview('busy', 'previewBusy', { '--dsh-composer-beam-reveal': '360deg' }),
                ),
                h('div', { className: 'dsh-beam-settings-feedback-row', role: 'group', 'aria-label': tr('feedbackTestLabel') },
                  h('span', { className: 'dsh-beam-settings-muted' }, tr('feedbackTestLabel')),
                  h('button', {
                    type: 'button', id: 'dsh-beam-settings-feedback-success', className: 'dsh-beam-settings-reset',
                    disabled, onClick: () => playPreviewFeedback('success'),
                  }, tr('feedbackTestSuccess')),
                  h('button', {
                    type: 'button', id: 'dsh-beam-settings-feedback-error', className: 'dsh-beam-settings-reset',
                    disabled, onClick: () => playPreviewFeedback('error'),
                  }, tr('feedbackTestError')),
                  h('button', {
                    type: 'button', id: 'dsh-beam-settings-preview-theme', className: 'dsh-beam-settings-reset',
                    style: { marginLeft: 'auto' },
                    onClick: () => {
                      const hostDark = typeof document !== 'undefined' && document.body && typeof document.body.hasAttribute === 'function' ? document.body.hasAttribute('data-ds-dark-theme') : true;
                      const currentLight = previewThemeOverride === 'light' || (previewThemeOverride === null && !hostDark);
                      setPreviewThemeOverride(currentLight ? 'dark' : 'light');
                    },
                  }, (previewThemeOverride === 'light' || (previewThemeOverride === null && typeof document !== 'undefined' && document.body && typeof document.body.hasAttribute === 'function' && !document.body.hasAttribute('data-ds-dark-theme'))) ? tr('previewThemeDark') : tr('previewThemeLight')),
                ),
              ),
              h('div', { className: 'dsh-beam-settings-card' },
                h('div', { className: 'dsh-beam-settings-row' },
                  h('div', { className: 'dsh-beam-settings-copy' },
                    h('label', { className: 'dsh-beam-settings-label', id: 'dsh-beam-settings-composer-beam-label' }, tr('composerBeamLabel')),
                    h('span', { className: 'dsh-beam-settings-muted', id: 'dsh-beam-settings-composer-beam-hint' }, tr('composerBeamHint')),
                  ),
                  h('div', { className: 'dsh-beam-settings-controls' },
                    h('button', {
                      type: 'button', role: 'switch',
                      id: 'dsh-beam-settings-composer-beam-switch',
                      className: 'dsh-beam-settings-switch',
                      'aria-labelledby': 'dsh-beam-settings-composer-beam-label',
                      'aria-describedby': 'dsh-beam-settings-composer-beam-hint',
                      'aria-checked': composerBeam ? 'true' : 'false',
                      disabled,
                      onClick: () => setComposerBeam(!composerBeam),
                    }),
                  ),
                ),
                h('div', { className: 'dsh-beam-settings-row' },
                  h('div', { className: 'dsh-beam-settings-copy' },
                    h('label', { className: 'dsh-beam-settings-label dsh-beam-settings-preset-label' }, tr('presetLabel')),
                  ),
                  h('div', { className: 'dsh-beam-settings-controls dsh-beam-settings-preset-controls' },
                    h('div', { className: 'dsh-beam-settings-presets', role: 'group', 'aria-label': tr('presetLabel') },
                      APPEARANCE_PRESETS.map(preset => renderPresetChoice(
                        preset, tr(preset.labelKey), presetTitle(preset, tr(preset.labelKey)),
                      )),
                      customPresets.map(preset => renderPresetChoice(
                        preset, preset.name, presetTitle(preset, preset.name),
                        h('button', {
                          type: 'button',
                          className: 'dsh-beam-settings-preset-remove',
                          disabled,
                          title: tr('removePreset') + ': ' + preset.name,
                          'aria-label': tr('removePreset') + ': ' + preset.name,
                          onClick: () => removeCustomPreset(preset.id),
                        }, '×'),
                      )),
                      !presetNaming ? h('button', {
                        type: 'button',
                        id: 'dsh-beam-settings-preset-shuffle',
                        className: 'dsh-beam-settings-preset-add',
                        disabled,
                        title: tr('presetShuffle'),
                        onClick: shuffleInspirationPalette,
                      }, '🎲 ' + tr('presetShuffle')) : null,
                      !presetNaming ? h('button', {
                        type: 'button',
                        id: 'dsh-beam-settings-preset-image',
                        className: 'dsh-beam-settings-preset-add',
                        disabled,
                        title: tr('presetImagePick'),
                        onClick: () => { if (imageInputRef.current) { imageInputRef.current.value = ''; imageInputRef.current.click(); } },
                        onDragOver: (event) => { event.preventDefault(); },
                        onDrop: (event) => {
                          event.preventDefault();
                          const file = event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0];
                          if (file) applyImageFile(file);
                        },
                      }, '🖼️ ' + tr('presetImagePick')) : null,
                      h('input', {
                        ref: imageInputRef,
                        type: 'file',
                        accept: 'image/*',
                        style: { display: 'none' },
                        onChange: (event) => {
                          const file = event.target && event.target.files && event.target.files[0];
                          if (file) applyImageFile(file);
                        },
                      }),
                      !presetNaming && customPresets.length < MAX_CUSTOM_PRESETS ? h('button', {
                        type: 'button',
                        id: 'dsh-beam-settings-preset-add',
                        className: 'dsh-beam-settings-preset-add',
                        disabled,
                        title: tr('presetSaveCurrent'),
                        onClick: () => { setPresetNaming(true); setPresetNameDraft(''); setFailure(''); setNotice(''); },
                      }, '+ ' + tr('presetSaveCurrent')) : null,
                      !presetNaming && customPresets.length > 0 ? h('button', {
                        type: 'button', id: 'dsh-beam-settings-preset-manage', className: 'dsh-beam-settings-preset-add',
                        disabled,
                        'aria-expanded': presetManaging ? 'true' : 'false',
                        onClick: () => {
                          setPresetManaging(value => !value);
                          setPresetRenamingId(null);
                          setPresetRenameDraft('');
                          setFailure('');
                          setNotice('');
                        },
                      }, presetManaging ? tr('presetManageDone') : tr('presetManage')) : null,
                    ),
                    presetNaming ? h('div', { className: 'dsh-beam-settings-preset-namer' },
                      h('input', {
                        type: 'text', className: 'dsh-beam-settings-preset-name',
                        value: presetNameDraft, maxLength: CUSTOM_PRESET_NAME_MAX,
                        placeholder: tr('presetNamePlaceholder'), 'aria-label': tr('presetNamePlaceholder'),
                        autoFocus: true, spellCheck: false, disabled,
                        onChange: event => { setFailure(''); setPresetNameDraft(event.target.value); },
                        onKeyDown: event => {
                          if (event.key === 'Enter') { event.preventDefault(); event.stopPropagation(); addCustomPreset(); }
                          else if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); setFailure(''); setPresetNameDraft(''); setPresetNaming(false); focusLater('dsh-beam-settings-preset-add'); }
                        },
                      }),
                      h('button', {
                        type: 'button', className: 'dsh-beam-settings-reset',
                        disabled: disabled || presetNameDraft.trim() === '',
                        onClick: addCustomPreset,
                      }, tr('presetSave')),
                      h('button', {
                        type: 'button', className: 'dsh-beam-settings-reset',
                        disabled,
                        onClick: () => { setPresetNaming(false); setPresetNameDraft(''); setFailure(''); focusLater('dsh-beam-settings-preset-add'); },
                      }, tr('presetCancel')),
                    ) : null,
                  ),
                ),
                presetManaging ? renderPresetManager() : null,
                h('div', { className: 'dsh-beam-settings-row' },
                  h('div', { className: 'dsh-beam-settings-copy' },
                    h('label', { className: 'dsh-beam-settings-label' }, tr('colorModeLabel')),
                    colorMode === 'thinking' ? h('span', { className: 'dsh-beam-settings-muted' }, tr('colorModeThinkingHint')) : null,
                  ),
                  h('div', { className: 'dsh-beam-settings-controls' },
                    h('div', {
                      className: 'dsh-beam-settings-segment', role: 'radiogroup', 'aria-label': tr('colorModeLabel'),
                      'aria-orientation': 'horizontal',
                      onKeyDown: radioGroupKeyDown(['thinking', 'custom'], colorMode, setColorMode),
                    },
                      h('button', {
                        type: 'button', role: 'radio',
                        className: 'dsh-beam-settings-segment-button' + (colorMode === 'thinking' ? ' is-active' : ''),
                        'aria-checked': colorMode === 'thinking' ? 'true' : 'false',
                        tabIndex: colorMode === 'thinking' ? 0 : -1,
                        disabled,
                        onClick: () => setColorMode('thinking'),
                      }, tr('colorModeThinking')),
                      h('button', {
                        type: 'button', role: 'radio',
                        className: 'dsh-beam-settings-segment-button' + (customMode ? ' is-active' : ''),
                        'aria-checked': customMode ? 'true' : 'false',
                        tabIndex: customMode ? 0 : -1,
                        disabled,
                        onClick: () => setColorMode('custom'),
                      }, tr('colorModeCustom')),
                    ),
                  ),
                ),
                customMode ? renderRow({ field: 'idleColor', labelKey: 'idleLabel', text: idleText, current: idleColors, fallback: '#4176e6', rowDisabled: false }) : null,
                // Reasoning-level mode only overrides idle; the busy palette
                // stays editable so custom / preset busy colours still apply.
                renderRow({ field: 'busyColor', labelKey: 'busyLabel', text: busyText, current: busyColors, fallback: '#86bcff', rowDisabled: false }),
                // The motion style only matters when at least one ring is visible.
                (composerBeam || messageMarquee) ? h('div', { className: 'dsh-beam-settings-row' },
                  h('div', { className: 'dsh-beam-settings-copy' },
                    h('label', { className: 'dsh-beam-settings-label', id: 'dsh-beam-settings-motion-label' }, tr('motionStyleLabel')),
                    h('span', { className: 'dsh-beam-settings-muted', id: 'dsh-beam-settings-motion-hint' }, tr('motionStyleHint')),
                  ),
                  h('div', { className: 'dsh-beam-settings-controls' },
                    h('div', {
                      className: 'dsh-beam-settings-segment dsh-beam-settings-motion-segment', role: 'radiogroup', 'aria-label': tr('motionStyleLabel'),
                      'aria-orientation': 'horizontal',
                      onKeyDown: radioGroupKeyDown(MOTION_STYLES, motionStyle, setMotionStyle),
                    },
                      ...MOTION_STYLE_OPTIONS.map(option => h('button', {
                        key: option.id,
                        type: 'button', role: 'radio', id: 'dsh-beam-settings-motion-' + option.id,
                        className: 'dsh-beam-settings-segment-button' + (motionStyle === option.id ? ' is-active' : ''),
                        'aria-checked': motionStyle === option.id ? 'true' : 'false',
                        tabIndex: motionStyle === option.id ? 0 : -1,
                        disabled,
                        onClick: () => setMotionStyle(option.id),
                      }, tr(option.labelKey))),
                    ),
                  ),
                ) : null,
                // Glow is composer-beam-only; hide its controls while the master switch is off,
                // and hide the geometry controls while glow strength is 0.
                h('details', { className: 'dsh-beam-settings-group' },
                  h('summary', null, tr('galleryGroupTitle')),
                  h('div', { className: 'dsh-beam-settings-gallery' },
                    GALLERY_THEMES.map((theme) => h('button', {
                      key: theme.id,
                      type: 'button',
                      className: 'dsh-beam-settings-gallery-card',
                      disabled,
                      onClick: () => applyGalleryTheme(theme),
                    },
                      h('span', {
                        className: 'dsh-beam-settings-gallery-swatch',
                        'aria-hidden': 'true',
                        style: { backgroundImage: 'conic-gradient(from 210deg, ' + ringStops(theme.idle.concat(theme.busy).slice(0, 8)) + ')' },
                      }),
                      h('span', { className: 'dsh-beam-settings-gallery-meta' },
                        h('span', { className: 'dsh-beam-settings-gallery-title' }, theme.label),
                        h('span', { className: 'dsh-beam-settings-gallery-note' }, theme.note),
                      ),
                    )),
                  ),
                ),
                h('details', { className: 'dsh-beam-settings-group' },
                  h('summary', null, tr('groupSurface')),
                  h('div', { className: 'dsh-beam-settings-group-body' },
                (composerBeam || messageMarquee) && !lowMotion && !reducedMotionActive ? h('div', { className: 'dsh-beam-settings-row' },
                  h('div', { className: 'dsh-beam-settings-copy' },
                    h('label', { className: 'dsh-beam-settings-label' }, tr('flowSpeedLabel')),
                  ),
                  h('div', { className: 'dsh-beam-settings-controls' },
                    h('div', {
                      className: 'dsh-beam-settings-segment', role: 'radiogroup', 'aria-label': tr('flowSpeedLabel'),
                      'aria-orientation': 'horizontal',
                      onKeyDown: radioGroupKeyDown(FLOW_SPEEDS, flowSpeed, setFlowSpeed),
                    },
                      FLOW_SPEED_OPTIONS.map((option) => h('button', {
                        key: option.id,
                        type: 'button', role: 'radio',
                        className: 'dsh-beam-settings-segment-button' + (flowSpeed === option.id ? ' is-active' : ''),
                        'aria-checked': flowSpeed === option.id ? 'true' : 'false',
                        tabIndex: flowSpeed === option.id ? 0 : -1,
                        disabled,
                        onClick: () => setFlowSpeed(option.id),
                      }, tr(option.labelKey))),
                    ),
                  ),
                ) : null,
                composerBeam ? h(React.Fragment, null,
                h('div', { className: 'dsh-beam-settings-row' },
                  h('div', { className: 'dsh-beam-settings-copy' },
                    h('label', { className: 'dsh-beam-settings-label', htmlFor: 'dsh-beam-settings-glow-opacity' }, tr('glowLabel')),
                  ),
                  h('div', { className: 'dsh-beam-settings-controls' },
                    h('input', {
                      id: 'dsh-beam-settings-glow-opacity', type: 'range', min: 0, max: 1, step: 0.05,
                      className: 'dsh-beam-settings-glow-range',
                      value: glowStrength,
                      disabled,
                      'aria-label': tr('glowLabel'),
                      'aria-valuetext': glowStrength.toFixed(2),
                      onChange: (event) => setGlowStrength(Number(event.target.value)),
                    }),
                    h('output', { htmlFor: 'dsh-beam-settings-glow-opacity', className: 'dsh-beam-settings-glow-value' }, glowStrength.toFixed(2)),
                  ),
                ),
                glowStrength > 0 ? h(React.Fragment, null,
                h('div', { className: 'dsh-beam-settings-row' },
                  h('div', { className: 'dsh-beam-settings-copy' },
                    h('label', { className: 'dsh-beam-settings-label' }, tr('glowGeometryModeLabel')),
                  ),
                  h('div', { className: 'dsh-beam-settings-controls' },
                    h('div', {
                      className: 'dsh-beam-settings-segment', role: 'radiogroup', 'aria-label': tr('glowGeometryModeLabel'),
                      'aria-orientation': 'horizontal',
                      onKeyDown: radioGroupKeyDown(['linked', 'separate'], glowGeometryLinked ? 'linked' : 'separate', setGlowGeometryMode),
                    },
                      h('button', {
                        type: 'button', role: 'radio',
                        className: 'dsh-beam-settings-segment-button' + (glowGeometryLinked ? ' is-active' : ''),
                        'aria-checked': glowGeometryLinked ? 'true' : 'false',
                        tabIndex: glowGeometryLinked ? 0 : -1,
                        disabled,
                        onClick: () => setGlowGeometryMode('linked'),
                      }, tr('glowGeometryModeLinked')),
                      h('button', {
                        type: 'button', role: 'radio',
                        className: 'dsh-beam-settings-segment-button' + (glowGeometryLinked ? '' : ' is-active'),
                        'aria-checked': glowGeometryLinked ? 'false' : 'true',
                        tabIndex: glowGeometryLinked ? -1 : 0,
                        disabled,
                        onClick: () => setGlowGeometryMode('separate'),
                      }, tr('glowGeometryModeSeparate')),
                    ),
                  ),
                ),
                glowGeometryLinked
                  ? h('div', { key: 'linked' },
                    renderGlowGeometryRow('glowSize', 'glowSize',
                      Math.round((glowGeometry.glowSideSize + glowGeometry.glowVerticalSize) / 2), 100, '%',
                      (v) => setGlowGeometryLinked(GLOW_SIZE_KEYS, v)),
                    renderGlowGeometryRow('glowLength', 'glowLength',
                      Math.round((glowGeometry.glowSideLength + glowGeometry.glowVerticalLength) / 2), 48, 'px',
                      (v) => setGlowGeometryLinked(GLOW_LENGTH_KEYS, v)),
                  )
                  : h('div', { key: 'separate' },
                    renderGlowGeometryRow('glowSideSize', 'glowSideSize', glowGeometry.glowSideSize, 100, '%',
                      (v) => setGlowGeometry('glowSideSize', v)),
                    renderGlowGeometryRow('glowSideLength', 'glowSideLength', glowGeometry.glowSideLength, 48, 'px',
                      (v) => setGlowGeometry('glowSideLength', v)),
                    renderGlowGeometryRow('glowVerticalSize', 'glowVerticalSize', glowGeometry.glowVerticalSize, 100, '%',
                      (v) => setGlowGeometry('glowVerticalSize', v)),
                    renderGlowGeometryRow('glowVerticalLength', 'glowVerticalLength', glowGeometry.glowVerticalLength, 48, 'px',
                      (v) => setGlowGeometry('glowVerticalLength', v)),
                  ),
                ) : null,
                ) : null,
                h('div', { className: 'dsh-beam-settings-row' },
                  h('div', { className: 'dsh-beam-settings-copy' },
                    h('label', { className: 'dsh-beam-settings-label' }, tr('glassLabel')),
                  ),
                  h('div', { className: 'dsh-beam-settings-controls' },
                    h('button', {
                      type: 'button', role: 'switch',
                      className: 'dsh-beam-settings-switch',
                      'aria-label': tr('glassLabel'),
                      'aria-checked': glassSettings.glass ? 'true' : 'false',
                      disabled,
                      onClick: () => setGlassSetting('glass', !glassSettings.glass),
                    }),
                  ),
                ),
                // Inapplicable rows are hidden, never rendered greyed out (see AGENTS.md).
                glassSettings.glass ? renderGlowGeometryRow('glassOpacity', 'glassOpacity', glassSettings.glassOpacity, 100, '%',
                  (v) => setGlassSetting('glassOpacity', v)) : null,
                glassSettings.glass ? renderGlowGeometryRow('glassBlur', 'glassBlur', glassSettings.glassBlur, 40, 'px',
                  (v) => setGlassSetting('glassBlur', v)) : null,
                glassSettings.glass ? renderGlowGeometryRow('glassSaturation', 'glassSaturation', glassSettings.glassSaturation, 200, '%',
                  (v) => setGlassSetting('glassSaturation', v)) : null,
                  ),
                ),
                h('details', { className: 'dsh-beam-settings-group', open: themePanel !== null ? true : undefined },
                  h('summary', null, tr('groupAdvanced')),
                  h('div', { className: 'dsh-beam-settings-group-body' },
                h('div', { className: 'dsh-beam-settings-row' },
                  h('div', { className: 'dsh-beam-settings-copy' },
                    h('span', { className: 'dsh-beam-settings-label', id: 'dsh-beam-settings-theme-code-label' }, tr('themeCodeLabel')),
                    h('span', { className: 'dsh-beam-settings-muted', id: 'dsh-beam-settings-theme-code-hint' }, tr('themeCodeHint')),
                  ),
                  h('div', { className: 'dsh-beam-settings-controls' },
                    h('button', {
                      type: 'button', id: 'dsh-beam-settings-theme-share', className: 'dsh-beam-settings-reset',
                      disabled, 'aria-describedby': 'dsh-beam-settings-theme-code-hint',
                      onClick: shareCurrentTheme,
                    }, tr('themeCodeCopy')),
                    h('button', {
                      type: 'button', id: 'dsh-beam-settings-theme-import-toggle', className: 'dsh-beam-settings-reset',
                      disabled, 'aria-describedby': 'dsh-beam-settings-theme-code-hint',
                      onClick: openThemeImport,
                    }, tr('themeCodeImport')),
                  ),
                ),
                themePanel !== null ? h('div', { className: 'dsh-beam-settings-theme-panel' },
                  h('textarea', {
                    id: 'dsh-beam-settings-theme-code', className: 'dsh-beam-settings-theme-code',
                    value: themeCodeDraft, rows: 3, spellCheck: false, disabled,
                    readOnly: themePanel === 'share',
                    placeholder: themePanel === 'import' ? tr('themeCodePlaceholder') : '',
                    'aria-label': tr('themeCodeLabel'),
                    onChange: event => setThemeCodeDraft(event.target.value),
                    onFocus: event => { if (themePanel === 'share') { try { event.currentTarget.select(); } catch { /* selection is a convenience */ } } },
                  }),
                  h('div', { className: 'dsh-beam-settings-theme-actions' },
                    themePanel === 'share'
                      ? h('button', {
                        type: 'button', id: 'dsh-beam-settings-theme-copy-again', className: 'dsh-beam-settings-reset',
                        disabled, onClick: copyThemeAgain,
                      }, tr('themeCodeCopyAgain'))
                      : h('button', {
                        type: 'button', id: 'dsh-beam-settings-theme-confirm', className: 'dsh-beam-settings-reset',
                        disabled, onClick: importThemeCode,
                      }, tr('themeCodeConfirm')),
                    h('button', {
                      type: 'button', id: 'dsh-beam-settings-theme-cancel', className: 'dsh-beam-settings-reset',
                      disabled, onClick: closeThemePanel,
                    }, tr('presetCancel')),
                  ),
                ) : null,
                h('div', { className: 'dsh-beam-settings-row' },
                  h('div', { className: 'dsh-beam-settings-copy' },
                    h('label', { className: 'dsh-beam-settings-label', id: 'dsh-beam-settings-low-motion-label' }, tr('lowMotion')),
                    h('span', { className: 'dsh-beam-settings-muted', id: 'dsh-beam-settings-low-motion-hint' }, tr('lowMotionHint')),
                  ),
                  h('div', { className: 'dsh-beam-settings-controls' },
                    h('button', {
                      type: 'button', role: 'switch',
                      id: 'dsh-beam-settings-low-motion-switch',
                      className: 'dsh-beam-settings-switch',
                      'aria-labelledby': 'dsh-beam-settings-low-motion-label',
                      'aria-describedby': 'dsh-beam-settings-low-motion-hint',
                      'aria-checked': lowMotion ? 'true' : 'false',
                      disabled,
                      onClick: () => setLowMotion(!lowMotion),
                    }),
                  ),
                ),
                h('div', { className: 'dsh-beam-settings-row' },
                  h('div', { className: 'dsh-beam-settings-copy' },
                    h('label', { className: 'dsh-beam-settings-label', id: 'dsh-beam-settings-low-performance-label' }, tr('lowPerformance')),
                    h('span', { className: 'dsh-beam-settings-muted', id: 'dsh-beam-settings-low-performance-hint' }, tr('lowPerformanceHint')),
                  ),
                  h('div', { className: 'dsh-beam-settings-controls' },
                    h('button', {
                      type: 'button', role: 'switch',
                      id: 'dsh-beam-settings-low-performance-switch',
                      className: 'dsh-beam-settings-switch',
                      'aria-labelledby': 'dsh-beam-settings-low-performance-label',
                      'aria-describedby': 'dsh-beam-settings-low-performance-hint',
                      'aria-checked': lowPerformance ? 'true' : 'false',
                      disabled,
                      onClick: () => setLowPerformance(!lowPerformance),
                    }),
                  ),
                ),
                composerBeam && !lowMotion && !lowPerformance && !reducedMotionActive ? h('div', { className: 'dsh-beam-settings-row' },
                  h('div', { className: 'dsh-beam-settings-copy' },
                    h('label', { className: 'dsh-beam-settings-label', id: 'dsh-beam-settings-typing-pulse-label' }, tr('typingPulse')),
                    h('span', { className: 'dsh-beam-settings-muted', id: 'dsh-beam-settings-typing-pulse-hint' }, tr('typingPulseHint')),
                  ),
                  h('div', { className: 'dsh-beam-settings-controls' },
                    h('button', {
                      type: 'button', role: 'switch',
                      id: 'dsh-beam-settings-typing-pulse-switch',
                      className: 'dsh-beam-settings-switch',
                      'aria-labelledby': 'dsh-beam-settings-typing-pulse-label',
                      'aria-describedby': 'dsh-beam-settings-typing-pulse-hint',
                      'aria-checked': typingPulse ? 'true' : 'false',
                      disabled,
                      onClick: () => setTypingPulse(!typingPulse),
                    }),
                  ),
                ) : null,
                (composerBeam || messageMarquee) && customMode && idleColors.length === 0 ? h('div', { className: 'dsh-beam-settings-row' },
                  h('div', { className: 'dsh-beam-settings-copy' },
                    h('label', { className: 'dsh-beam-settings-label', id: 'dsh-beam-settings-circadian-tint-label' }, tr('circadianTint')),
                    h('span', { className: 'dsh-beam-settings-muted', id: 'dsh-beam-settings-circadian-tint-hint' }, tr('circadianTintHint')),
                  ),
                  h('div', { className: 'dsh-beam-settings-controls' },
                    h('button', {
                      type: 'button', role: 'switch',
                      id: 'dsh-beam-settings-circadian-tint-switch',
                      className: 'dsh-beam-settings-switch',
                      'aria-labelledby': 'dsh-beam-settings-circadian-tint-label',
                      'aria-describedby': 'dsh-beam-settings-circadian-tint-hint',
                      'aria-checked': circadianTint ? 'true' : 'false',
                      disabled,
                      onClick: () => setCircadianTint(!circadianTint),
                    }),
                  ),
                ) : null,
                (composerBeam || messageMarquee) && customMode && idleColors.length === 0 ? h('div', { className: 'dsh-beam-settings-row' },
                  h('div', { className: 'dsh-beam-settings-copy' },
                    h('label', { className: 'dsh-beam-settings-label', id: 'dsh-beam-settings-model-accent-label' }, tr('modelAccent')),
                    h('span', { className: 'dsh-beam-settings-muted', id: 'dsh-beam-settings-model-accent-hint' }, tr('modelAccentHint')),
                  ),
                  h('div', { className: 'dsh-beam-settings-controls' },
                    h('button', {
                      type: 'button', role: 'switch',
                      id: 'dsh-beam-settings-model-accent-switch',
                      className: 'dsh-beam-settings-switch',
                      'aria-labelledby': 'dsh-beam-settings-model-accent-label',
                      'aria-describedby': 'dsh-beam-settings-model-accent-hint',
                      'aria-checked': modelAccent ? 'true' : 'false',
                      disabled,
                      onClick: () => setModelAccent(!modelAccent),
                    }),
                  ),
                ) : null,
                // Sent-message ring switch: independent of the composer ring,
                // only shows/hides the rings on already-sent bubbles.
                h('div', { className: 'dsh-beam-settings-row' },
                  h('div', { className: 'dsh-beam-settings-copy' },
                    h('label', { className: 'dsh-beam-settings-label', id: 'dsh-beam-settings-message-marquee-label' }, tr('messageMarqueeLabel')),
                    h('span', { className: 'dsh-beam-settings-muted', id: 'dsh-beam-settings-message-marquee-hint' }, tr('messageMarqueeHint')),
                  ),
                  h('div', { className: 'dsh-beam-settings-controls' },
                    h('button', {
                      type: 'button', role: 'switch',
                      id: 'dsh-beam-settings-message-marquee-switch',
                      className: 'dsh-beam-settings-switch',
                      'aria-labelledby': 'dsh-beam-settings-message-marquee-label',
                      'aria-describedby': 'dsh-beam-settings-message-marquee-hint',
                      'aria-checked': messageMarquee ? 'true' : 'false',
                      disabled,
                      onClick: () => setMessageMarquee(!messageMarquee),
                    }),
                  ),
                ),
                h('div', { className: 'dsh-beam-settings-row' },
                  h('div', { className: 'dsh-beam-settings-copy' },
                    h('span', { className: 'dsh-beam-settings-label' }, tr('backupLabel')),
                  ),
                  h('div', { className: 'dsh-beam-settings-controls' },
                    h('button', {
                      type: 'button', className: 'dsh-beam-settings-reset',
                      disabled, onClick: resetAllSettings,
                    }, tr('resetAll')),
                    h('button', {
                      type: 'button', className: 'dsh-beam-settings-reset',
                      disabled, onClick: exportSettings,
                    }, tr('exportSettings')),
                    h('button', {
                      type: 'button', className: 'dsh-beam-settings-reset',
                      disabled,
                      onClick: () => { if (importInputRef.current) importInputRef.current.click(); },
                    }, tr('importSettings')),
                    h('input', {
                      ref: importInputRef, type: 'file', accept: '.json,application/json',
                      style: { display: 'none' }, onChange: handleImportFile,
                    }),
                  ),
                ),
                  ),
                ),
              ),
              failure !== '' ? h('p', { className: 'dsh-beam-settings-error', role: 'alert' }, failure) : null,
              notice !== '' || undoReset !== null ? h('div', { className: 'dsh-beam-settings-notice-row', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' },
                notice !== '' ? h('span', { className: 'dsh-beam-settings-muted' }, notice) : null,
                undoReset !== null ? h('button', { type: 'button', className: 'dsh-beam-settings-undo', disabled, onClick: undoResetSettings }, tr('undo')) : null,
              ) : null,
              !ready ? h('p', { className: 'dsh-beam-settings-muted' }, tr(snapshot.status === 'unavailable' ? 'unavailable' : 'loading')) : null,
              ready && !snapshot.writable ? h('p', { className: 'dsh-beam-settings-muted' }, tr('readOnly')) : null,
            );
          }

          scope.effect(() => scope.configForms.whileServed(['dsh-composer-beam'], () => scope.slots.inject('settings.section', () => scope.slots.register({
            name: 'settings.section',
            id: 'dsh-composer-beam',
            order: 80,
            label: () => t('title'),
            locale: SETTINGS_NS,
          }, SettingsSection))), 'dsh-composer-beam: settings page');

          scope.inject(['modelDirectories', 'sessions'], (modelScope) => {
            const modelDirectories = modelScope.modelDirectories;
            const sessions = modelScope.sessions;
            const EFFORT_INFO_KEYS = {
              default: { desc: 'effortDescDefault', budget: 'effortBudgetDefault' },
              off: { desc: 'effortDescOff', budget: 'effortBudgetOff' },
              minimal: { desc: 'effortDescMinimal', budget: 'effortBudgetMinimal' },
              low: { desc: 'effortDescLow', budget: 'effortBudgetLow' },
              medium: { desc: 'effortDescMedium', budget: 'effortBudgetMedium' },
              high: { desc: 'effortDescHigh', budget: 'effortBudgetHigh' },
              xhigh: { desc: 'effortDescXhigh', budget: 'effortBudgetXhigh' },
              max: { desc: 'effortDescMax', budget: 'effortBudgetMax' },
              auto: { desc: 'effortDescAuto', budget: 'effortBudgetAuto' },
            };

            function effortInfoKey(choice) {
              if (!choice) return null;
              if (choice.defaultChoice) return 'default';
              const id = (choice.id || '').toLowerCase();
              const hay = ((choice.name || '') + ' ' + id).toLowerCase();
              if (id === 'none' || id === 'disabled') return 'off';
              if (id === 'auto') return 'auto';
              if (/minimal|\bmin\b/.test(hay)) return 'minimal';
              const level = effortLevelOf(choice.name) || effortLevelOf(choice.id);
              switch (level) {
                case 'default': return 'default';
                case 'off': return 'off';
                case 'low': return 'low';
                case 'medium': return 'medium';
                case 'high': return 'high';
                case 'xhigh': return 'xhigh';
                case 'max': return 'max';
                default: return null;
              }
            }

            function sliderChoices(state, tr) {
              if (!state || !state.current) return null;
              const current = state.current;
              const groups = Array.isArray(state.groups) ? state.groups : [];
              const group = groups.find(entry => entry.id === current.provider);
              const model = group && Array.isArray(group.models)
                ? group.models.find(entry => entry.id === current.model) : undefined;
              const reasoning = model && model.reasoning ? model.reasoning : null;
              if (!reasoning || !Array.isArray(reasoning.efforts) || reasoning.efforts.length === 0) return null;
              const hidesOff = current.provider === 'deepseek-account' || current.provider === 'deepseek-official';
              const offered = hidesOff
                ? reasoning.efforts.filter(effort => effort.id !== 'off' || effort.id === reasoning.defaultEffort)
                : reasoning.efforts.slice();
              const choices = [];
              let activeIndex = -1;
              if (reasoning.defaultEffort === undefined) {
                choices.push({ defaultChoice: true, id: '', name: tr('effortDefault'), description: '' });
                for (const effort of offered) choices.push({ id: effort.id, name: effort.name, description: effort.description || '' });
                const target = current.reasoningEffort;
                activeIndex = target === undefined ? 0 : choices.findIndex(choice => !choice.defaultChoice && choice.id === target);
              } else {
                for (const effort of offered) choices.push({ id: effort.id, name: effort.name, description: effort.description || '' });
                const target = current.reasoningEffort === undefined ? reasoning.defaultEffort : current.reasoningEffort;
                activeIndex = choices.findIndex(choice => choice.id === target);
              }
              if (choices.length < 2 || activeIndex < 0) return null;
              return { current, choices, activeIndex };
            }

            function choiceDescription(choice, tr) {
              if (!choice) return '';
              const key = effortInfoKey(choice);
              if (key && EFFORT_INFO_KEYS[key]) return tr(EFFORT_INFO_KEYS[key].desc);
              return choice.description || tr('effortDescFallback');
            }

            function EffortPanel(props) {
              const tr = typeof props.t === 'function' ? props.t : t;
              const state = useDirectorySnapshot(props.directory);
              const data = props.available === false ? null : sliderChoices(state, tr);
              const [open, setOpen] = React.useState(false);
              const [draft, setDraft] = React.useState(null);
              const [hoverIndex, setHoverIndex] = React.useState(null);
              const [failed, setFailed] = React.useState(false);
              const [place, setPlace] = React.useState(null);
              const [dragging, setDragging] = React.useState(false);
              const [canvasSizeVersion, setCanvasSizeVersion] = React.useState(0);
              const [reducedMotion, setReducedMotion] = React.useState(() => prefersReducedMotion());
              const [lowPerformanceMode, setLowPerformanceMode] = React.useState(() => typeof document !== 'undefined' && !!document.documentElement && document.documentElement.hasAttribute('data-dsh-beam-low-performance'));
              const draggingRef = React.useRef(false);
              const dragRatioRef = React.useRef(null);
              const dragRectRef = React.useRef(null);
              const settlingRef = React.useRef(null);
              const settleTimerRef = React.useRef(0);
              const canvasWakeRef = React.useRef(null);
              const liveHueRef = React.useRef('#6ea8fe');
              const lastRawMoveAtRef = React.useRef(0);
              const dragPointerIdRef = React.useRef(null);
              const triggerRef = React.useRef(null);
              const panelRef = React.useRef(null);
              const trackRef = React.useRef(null);
              const railRef = React.useRef(null);
              const canvasRef = React.useRef(null);
              const timer = React.useRef(0);
              const pending = React.useRef(null);
              const sequence = React.useRef(0);
              const latest = React.useRef(null);
              const wheelAccumRef = React.useRef(0);
              const wheelActionRef = React.useRef(null);
              const flushRef = React.useRef(null);
              const Portal = getDocumentPortal(props);
              latest.current = { data, select: props.select, locked: props.locked === true };
              const activeIndex = data ? data.activeIndex : 0;
              const modelKey = data ? data.current.provider + '/' + data.current.model : '';
              const hasData = data !== null;
              const hasPlace = place !== null;
              React.useEffect(() => {
                setDraft(null);
                setHoverIndex(null);
              }, [activeIndex, modelKey]);
              React.useEffect(() => {
                if (!hasData && open) setOpen(false);
              }, [hasData, open]);
              React.useEffect(() => {
                if (open) return;
                // Escape or an outside click can close the panel in the middle
                // of a drag/settle. Reset that state no matter which path closed
                // it so reopening never lands in a stuck is-dragging state.
                draggingRef.current = false;
                dragPointerIdRef.current = null;
                lastRawMoveAtRef.current = 0;
                dragRatioRef.current = null;
                dragRectRef.current = null;
                settlingRef.current = null;
                if (settleTimerRef.current !== 0) { window.clearTimeout(settleTimerRef.current); settleTimerRef.current = 0; }
                if (timer.current !== 0) { window.clearTimeout(timer.current); timer.current = 0; }
                pending.current = null;
                wheelAccumRef.current = 0;
                setDraft(null);
                setHoverIndex(null);
                setDragging(false);
              }, [open]);
              // Wheel over the rail steps through levels; the native listener's
              // passive:false is required so the page doesn't scroll as well.
              React.useEffect(() => {
                if (!open || !hasPlace) return undefined;
                const track = trackRef.current;
                if (!track) return undefined;
                const onWheel = (event) => {
                  if (event.ctrlKey) return;
                  if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
                  if (event.deltaY === 0) return;
                  event.preventDefault();
                  if (wheelActionRef.current) wheelActionRef.current(event.deltaY);
                };
                track.addEventListener('wheel', onWheel, { passive: false });
                return () => track.removeEventListener('wheel', onWheel);
              }, [open, hasPlace]);
              // pointermove is coalesced to the frame rate, so the rAF draw can
              // consume a ratio that is already one frame old. pointerrawupdate
              // feeds the SAME dragRatioRef with the mouse's raw samples, but
              // never draws or updates DOM per event: the Canvas rAF still does
              // all rendering once per frame. pointermove remains the fallback.
              React.useEffect(() => {
                if (!dragging || typeof window === 'undefined' || !('onpointerrawupdate' in window)) return undefined;
                const onRawPointer = (event) => {
                  if (!draggingRef.current || dragRatioRef.current === null) return;
                  if (dragPointerIdRef.current !== null && event.pointerId !== dragPointerIdRef.current) return;
                  const rect = dragRectRef.current || (railRef.current ? railRef.current.getBoundingClientRect() : null);
                  if (!rect || rect.width <= 0) return;
                  dragRectRef.current = rect;
                  dragRatioRef.current = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
                  lastRawMoveAtRef.current = performance.now();
                };
                window.addEventListener('pointerrawupdate', onRawPointer, { passive: true });
                return () => window.removeEventListener('pointerrawupdate', onRawPointer);
              }, [dragging]);
              React.useEffect(() => {
                if (!failed) return undefined;
                const id = window.setTimeout(() => setFailed(false), 3200);
                return () => window.clearTimeout(id);
              }, [failed]);
              React.useEffect(() => {
                if (!open) return undefined;
                const onPointerDown = (event) => {
                  const panel = panelRef.current;
                  const trigger = triggerRef.current;
                  if (panel && panel.contains(event.target)) return;
                  if (trigger && trigger.contains(event.target)) return;
                  setOpen(false);
                };
                const onKeyDown = (event) => {
                  if (event.key !== 'Escape') return;
                  event.preventDefault();
                  event.stopPropagation();
                  setOpen(false);
                  if (triggerRef.current) triggerRef.current.focus();
                };
                document.addEventListener('pointerdown', onPointerDown, true);
                document.addEventListener('keydown', onKeyDown, true);
                return () => {
                  document.removeEventListener('pointerdown', onPointerDown, true);
                  document.removeEventListener('keydown', onKeyDown, true);
                };
              }, [open]);
              React.useLayoutEffect(() => {
                if (!open) {
                  setPlace(null);
                  return undefined;
                }
                const update = () => {
                  const trigger = triggerRef.current;
                  const panel = panelRef.current;
                  if (!trigger || !panel) return;
                  const rect = trigger.getBoundingClientRect();
                  const width = panel.offsetWidth;
                  const height = panel.offsetHeight;
                  const viewportWidth = window.innerWidth;
                  const viewportHeight = window.innerHeight;
                  let left = rect.right - width;
                  left = Math.max(8, Math.min(left, viewportWidth - width - 8));
                  const above = rect.top - height - 8 >= 8;
                  const top = above
                    ? Math.min(rect.top - 8, viewportHeight - 8)
                    : Math.min(rect.bottom + 8, Math.max(8, viewportHeight - height - 8));
                  setPlace(prev => (prev && Math.abs(prev.left - left) < 0.5 && Math.abs(prev.top - top) < 0.5 && prev.above === above) ? prev : { left, top, above });
                };
                update();
                window.addEventListener('resize', update);
                window.addEventListener('scroll', update, true);
                return () => {
                  window.removeEventListener('resize', update);
                  window.removeEventListener('scroll', update, true);
                };
              }, [open]);
              React.useEffect(() => {
                if (!open || !hasPlace) return;
                if (trackRef.current) trackRef.current.focus({ preventScroll: true });
              }, [open, hasPlace]);
              React.useEffect(() => {
                if (typeof window === 'undefined') return undefined;
                const media = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
                const syncMotion = () => {
                  setReducedMotion(prefersReducedMotion());
                  setLowPerformanceMode(typeof document !== 'undefined' && !!document.documentElement && document.documentElement.hasAttribute('data-dsh-beam-low-performance'));
                };
                if (media) {
                  if (typeof media.addEventListener === 'function') media.addEventListener('change', syncMotion);
                  else if (typeof media.addListener === 'function') media.addListener(syncMotion);
                }
                const motionObserver = typeof MutationObserver === 'function' && document.documentElement && document.body
                  ? new MutationObserver(syncMotion) : null;
                if (motionObserver && document.documentElement) motionObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-dsh-beam-reduced-motion', 'data-dsh-beam-low-performance'] });
                syncMotion();
                return () => {
                  if (media) {
                    if (typeof media.removeEventListener === 'function') media.removeEventListener('change', syncMotion);
                    else if (typeof media.removeListener === 'function') media.removeListener(syncMotion);
                  }
                  if (motionObserver) motionObserver.disconnect();
                };
              }, []);
              React.useEffect(() => {
                if (!open || !hasPlace) return undefined;
                const canvas = canvasRef.current;
                if (!canvas) return undefined;
                const context = canvas.getContext('2d');
                if (!context) return undefined;
                const reduce = reducedMotion;
                const calmAmbient = reduce || lowPerformanceMode;
                const width = canvas.clientWidth || 288;
                const height = canvas.clientHeight || 28;
                const ratio = Math.min(window.devicePixelRatio || 1, 2);
                canvas.width = Math.max(1, Math.round(width * ratio));
                canvas.height = Math.max(1, Math.round(height * ratio));
                context.setTransform(ratio, 0, 0, ratio, 0, 0);
                const stars = [];
                for (let index = 0; index < 28; index += 1) {
                  stars.push({
                    x: Math.random() * width,
                    y: 3 + Math.random() * (height - 6),
                    radius: Math.random() < 0.22 ? 1.25 : 0.45 + Math.random() * 0.55,
                    alpha: 0.3 + Math.random() * 0.55,
                    phase: Math.random() * Math.PI * 2,
                    drift: 0.04 + Math.random() * 0.15,
                    tint: index % 5 === 0 ? '183,160,255' : index % 7 === 0 ? '134,188,255' : '255,255,255',
                  });
                }
                for (const star of stars) star.fill = 'rgb(' + star.tint + ')';
                // These two ambient gradients are constant for the panel's lifetime;
                // keep them out of the per-frame draw to avoid rebuilding them at 60fps.
                const cool = context.createRadialGradient(width * 0.22, height * 0.45, 0, width * 0.22, height * 0.45, width * 0.46);
                cool.addColorStop(0, 'rgba(167, 139, 250, 0.20)');
                cool.addColorStop(1, 'rgba(167, 139, 250, 0)');
                const sky = context.createRadialGradient(width * 0.78, height * 0.52, 0, width * 0.78, height * 0.52, width * 0.42);
                sky.addColorStop(0, 'rgba(134, 188, 255, 0.16)');
                sky.addColorStop(1, 'rgba(134, 188, 255, 0)');
                const rgbOf = (hex) => {
                  let h = String(hex || '').replace('#', '').trim();
                  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
                  if (!/^[0-9a-f]{6}$/i.test(h)) h = '6ea8fe';
                  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
                };
                const rgba = (hex, alpha) => {
                  const c = rgbOf(hex);
                  return 'rgba(' + c[0] + ', ' + c[1] + ', ' + c[2] + ', ' + alpha + ')';
                };
                const blend = (hex, target, amount) => {
                  const a = rgbOf(hex); const b = rgbOf(target);
                  return 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * amount)).join(', ') + ')';
                };
                const STAR_PATH = typeof Path2D === 'function'
                  ? new Path2D('M12 2.4c.55 5.2 2.35 7 7.6 7.6-5.25.6-7.05 2.4-7.6 7.6-.55-5.2-2.35-7-7.6-7.6 5.25-.6 7.05-2.4 7.6-7.6Z')
                  : null;
                const SMALL_STAR_PATH = typeof Path2D === 'function'
                  ? new Path2D('M19.3 16.1c.22 2.05 1.02 2.85 3.1 3.1-2.08.25-2.88 1.05-3.1 3.1-.22-2.05-1.02-2.85-3.1-3.1 2.08-.25 2.88-1.05 3.1-3.1Z')
                  : null;
                const makeLayer = (layerWidth, layerHeight) => {
                  try {
                    const layer = document.createElement('canvas');
                    layer.width = Math.max(1, Math.round(layerWidth * ratio));
                    layer.height = Math.max(1, Math.round(layerHeight * ratio));
                    const layerContext = layer.getContext('2d');
                    if (!layerContext) return null;
                    layerContext.setTransform(ratio, 0, 0, ratio, 0, 0);
                    return { canvas: layer, context: layerContext };
                  } catch { return null; }
                };
                // Static star layer for reduced motion / low-performance idle: one drawImage instead of 28 arcs. During dragging the stars must keep animating.
                const starLayer = (() => {
                  const layer = makeLayer(width, height);
                  if (!layer) return null;
                  for (const star of stars) {
                    layer.context.fillStyle = star.fill;
                    layer.context.globalAlpha = star.alpha;
                    layer.context.beginPath();
                    layer.context.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
                    layer.context.fill();
                  }
                  layer.context.globalAlpha = 1;
                  return layer.canvas;
                })();
                // The thumb's gradients / glow / star used to be rebuilt every frame.
                // Render it once per hue at device resolution, then blit it per frame.
                const drawThumbDirect = (ctx, x, cy, hueNow) => {
                  const glow = ctx.createRadialGradient(x, cy, 4, x, cy, 30);
                  glow.addColorStop(0, rgba(hueNow, 0.48));
                  glow.addColorStop(0.62, rgba(hueNow, 0.23));
                  glow.addColorStop(1, rgba(hueNow, 0));
                  ctx.fillStyle = glow;
                  ctx.beginPath();
                  ctx.arc(x, cy, 30, 0, Math.PI * 2);
                  ctx.fill();
                  const orb = ctx.createRadialGradient(x - 5, cy - 6, 0, x, cy, 16);
                  orb.addColorStop(0, '#ffffff');
                  orb.addColorStop(0.28, blend(hueNow, '#ffffff', 0.65));
                  orb.addColorStop(0.78, hueNow);
                  orb.addColorStop(1, blend(hueNow, '#000000', 0.4));
                  ctx.beginPath();
                  ctx.arc(x, cy, 15, 0, Math.PI * 2);
                  ctx.fillStyle = orb;
                  ctx.fill();
                  ctx.lineWidth = 2;
                  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
                  ctx.stroke();
                  if (STAR_PATH) {
                    ctx.save();
                    ctx.translate(x - 7, cy - 7);
                    ctx.scale(14 / 24, 14 / 24);
                    ctx.fillStyle = '#ffffff';
                    ctx.fill(STAR_PATH);
                    if (SMALL_STAR_PATH) { ctx.globalAlpha = 0.8; ctx.fill(SMALL_STAR_PATH); }
                    ctx.restore();
                  }
                };
                const thumbSprites = new Map();
                const getThumbSprite = (hueNow) => {
                  if (thumbSprites.has(hueNow)) return thumbSprites.get(hueNow);
                  const layer = makeLayer(60, 60);
                  const sprite = layer ? layer.canvas : null;
                  if (layer) drawThumbDirect(layer.context, 30, 30, hueNow);
                  thumbSprites.set(hueNow, sprite);
                  return sprite;
                };
                const hueFills = new Map();
                const getHueFill = (hueNow) => {
                  if (hueFills.has(hueNow)) return hueFills.get(hueNow);
                  const fill = context.createLinearGradient(0, 0, width, 0);
                  fill.addColorStop(0, rgba(hueNow, 0.14));
                  fill.addColorStop(1, rgba(hueNow, 0.34));
                  hueFills.set(hueNow, fill);
                  return fill;
                };
                let frame = 0;
                let alive = true;
                const draw = (time) => {
                  frame = 0;
                  if (!alive) return;
                  const draggingNow = draggingRef.current && dragRatioRef.current !== null;
                  let ratioOnCanvas = draggingNow ? dragRatioRef.current : null;
                  const settle = draggingNow ? null : settlingRef.current;
                  if (settle) {
                    const t = Math.max(0, Math.min(1, (time - settle.start) / 190));
                    const u = t - 1;
                    const eased = 1 + 2.70158 * u * u * u + 1.70158 * u * u;
                    ratioOnCanvas = Math.max(0, Math.min(1, settle.from + (settle.to - settle.from) * eased));
                  }
                  context.clearRect(0, 0, width, height);
                  context.fillStyle = cool;
                  context.fillRect(0, 0, width, height);
                  context.fillStyle = sky;
                  context.fillRect(0, 0, width, height);
                  const starsStill = reduce || (lowPerformanceMode && ratioOnCanvas === null);
                  if (starsStill && starLayer) {
                    context.drawImage(starLayer, 0, 0, width, height);
                  } else {
                    for (const star of stars) {
                      context.globalAlpha = starsStill ? star.alpha : star.alpha * (0.55 + 0.45 * Math.sin(time * 0.0013 + star.phase));
                      context.fillStyle = star.fill;
                      context.beginPath();
                      context.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
                      context.fill();
                    }
                    context.globalAlpha = 1;
                  }
                  // The dragged thumb is drawn here instead of moving DOM nodes;
                  // all of its layers repaint in a single rAF pass.
                  if (ratioOnCanvas !== null) {
                    const hueNow = liveHueRef.current || '#6ea8fe';
                    const inset = 15;
                    const span = Math.max(1, width - inset * 2);
                    const x = inset + ratioOnCanvas * span;
                    const cy = height / 2;
                    const fillW = Math.max(0, Math.min(width, x + 14));
                    if (fillW > 0) {
                      context.fillStyle = getHueFill(hueNow);
                      context.beginPath();
                      if (typeof context.roundRect === 'function') context.roundRect(0, 0, fillW, height, Math.min(height / 2, fillW / 2));
                      else context.rect(0, 0, fillW, height);
                      context.fill();
                    }
                    const currentData = latest.current && latest.current.data;
                    const tickCount = currentData && currentData.choices ? currentData.choices.length : 0;
                    if (tickCount > 1) {
                      const activeIndex = draggingNow ? pending.current : settle.index;
                      const activeCount = activeIndex === null || activeIndex === undefined ? 0 : Math.max(0, Math.min(tickCount, activeIndex + 1));
                      for (let phase = 0; phase < 2; phase += 1) {
                        context.beginPath();
                        context.fillStyle = phase === 0 ? 'rgba(255,255,255,0.94)' : 'rgba(255,255,255,0.32)';
                        const from = phase === 0 ? 0 : activeCount;
                        const to = phase === 0 ? activeCount : tickCount;
                        for (let i = from; i < to; i += 1) {
                          const tickX = inset + (i / (tickCount - 1)) * span;
                          context.moveTo(tickX + 1.5, cy);
                          context.arc(tickX, cy, 1.5, 0, Math.PI * 2);
                        }
                        context.fill();
                      }
                    }
                    const thumbSprite = getThumbSprite(hueNow);
                    if (thumbSprite) context.drawImage(thumbSprite, x - 30, cy - 30, 60, 60);
                    else drawThumbDirect(context, x, cy, hueNow);
                  }
                  if (!reduce) {
                    for (const star of stars) {
                      star.x += star.drift;
                      if (star.x > width + 2) star.x = -2;
                    }
                  }
                  if (!calmAmbient || draggingRef.current || settlingRef.current) frame = window.requestAnimationFrame(draw);
                };
                const wake = () => {
                  if (alive && frame === 0 && !document.hidden) frame = window.requestAnimationFrame(draw);
                };
                canvasWakeRef.current = wake;
                draw(0);
                return () => {
                  alive = false;
                  if (frame !== 0) window.cancelAnimationFrame(frame);
                  if (canvasWakeRef.current === wake) canvasWakeRef.current = null;
                };
              }, [open, hasPlace, canvasSizeVersion, reducedMotion, lowPerformanceMode]);
              React.useEffect(() => {
                const canvas = canvasRef.current;
                if (!open || !hasPlace || !canvas || typeof ResizeObserver !== 'function') return undefined;
                let lastWidth = canvas.clientWidth;
                const observer = new ResizeObserver(() => {
                  const nextWidth = canvas.clientWidth;
                  if (nextWidth !== lastWidth) { lastWidth = nextWidth; setCanvasSizeVersion(value => value + 1); }
                });
                observer.observe(canvas);
                return () => observer.disconnect();
              }, [open, hasPlace]);
              React.useEffect(() => () => {
                if (flushRef.current) flushRef.current();
                if (timer.current !== 0) { window.clearTimeout(timer.current); timer.current = 0; }
                pending.current = null;
                dragRatioRef.current = null;
                dragRectRef.current = null;
                settlingRef.current = null;
                if (settleTimerRef.current !== 0) { window.clearTimeout(settleTimerRef.current); settleTimerRef.current = 0; }
              }, []);
              React.useEffect(() => {
                if (!dragging) return undefined;
                const invalidateDragRect = () => { dragRectRef.current = null; };
                window.addEventListener('resize', invalidateDragRect);
                window.addEventListener('scroll', invalidateDragRect, true);
                return () => {
                  window.removeEventListener('resize', invalidateDragRect);
                  window.removeEventListener('scroll', invalidateDragRect, true);
                };
              }, [dragging]);
              // Publish the current reasoning effort hue so the composer beam can
              // follow it when colorMode is 'thinking'. The fallback is the
              // slider's own default blue for models without a reasoning level.
              // A parent rerender can happen mid-drag (streaming, directory
              // updates). In that case React must render the same level that
              // the direct DOM updates are showing, not the drag-start draft.
              const liveDragIndex = draggingRef.current && pending.current !== null ? pending.current : null;
              // Hovering a level label previews that level without committing it.
              const hoverPreviewIndex = hoverIndex !== null && data && hoverIndex >= 0 && hoverIndex < data.choices.length
                ? hoverIndex
                : null;
              const previewIndex = liveDragIndex !== null && data && liveDragIndex >= 0 && liveDragIndex < data.choices.length
                ? liveDragIndex
                : hoverPreviewIndex !== null
                  ? hoverPreviewIndex
                  : draft !== null && draft >= 0 && data && draft < data.choices.length
                    ? draft
                    : (data ? data.activeIndex : 0);
              const previewChoice = data ? (data.choices[previewIndex] || data.choices[data.activeIndex]) : null;
              const previewLevel = previewChoice
                ? (effortLevelOf(previewChoice.name) || effortLevelOf(previewChoice.id))
                : null;
              const previewHue = previewLevel ? EFFORT_HUES[previewLevel] : '#6ea8fe';
              liveHueRef.current = previewHue;
              // Hover previews only repaint the panel. The composer beam follows the
              // committed (or optimistically drafted) level, so sweeping the labels
              // does not re-rasterise the whole conic halo on every change.
              const committedIndexForHue = data && draft !== null && draft >= 0 && draft < data.choices.length ? draft : (data ? data.activeIndex : 0);
              const committedChoiceForHue = data ? (data.choices[committedIndexForHue] || data.choices[data.activeIndex]) : null;
              const committedLevelForHue = committedChoiceForHue
                ? (effortLevelOf(committedChoiceForHue.name) || effortLevelOf(committedChoiceForHue.id))
                : null;
              const committedHue = committedLevelForHue ? EFFORT_HUES[committedLevelForHue] : '#6ea8fe';
              React.useEffect(() => {
                // Keep the hue variable scoped to the actual beam element(s).
                // Writing it on documentElement invalidates inherited styles for
                // the entire DSH document on every level switch.
                activeThinkingHue = committedHue;
                const beams = document.querySelectorAll('[data-dsh-composer-beam]');
                for (const beam of beams) beam.style.setProperty('--dsh-beam-thinking-hue', committedHue);
                for (const card of document.querySelectorAll('[data-composer-card]')) card.style.setProperty('--dsh-beam-thinking-hue', committedHue);
                // Sent-message rings follow the same committed hue in thinking mode.
                for (const bubble of document.querySelectorAll('[data-dsh-beam-msg-marquee]')) {
                  bubble.style.setProperty('--dsh-beam-thinking-hue', committedHue);
                }
                return () => {
                  if (activeThinkingHue === committedHue) {
                    activeThinkingHue = '#6ea8fe';
                    for (const beam of document.querySelectorAll('[data-dsh-composer-beam]')) beam.style.removeProperty('--dsh-beam-thinking-hue');
                    for (const card of document.querySelectorAll('[data-composer-card]')) card.style.removeProperty('--dsh-beam-thinking-hue');
                    for (const bubble of document.querySelectorAll('[data-dsh-beam-msg-marquee]')) {
                      bubble.style.removeProperty('--dsh-beam-thinking-hue');
                    }
                  }
                };
              }, [committedHue]);
              if (!data || props.available === false) return null;
              const choices = data.choices;
              const shownIndex = liveDragIndex !== null && liveDragIndex >= 0 && liveDragIndex < choices.length
                ? liveDragIndex
                : hoverPreviewIndex !== null
                  ? hoverPreviewIndex
                  : draft !== null && draft >= 0 && draft < choices.length ? draft : data.activeIndex;
              const committedIndex = draft !== null && draft >= 0 && draft < choices.length ? draft : data.activeIndex;
              const activeChoice = choices[shownIndex] || choices[data.activeIndex];
              const currentName = activeChoice ? activeChoice.name : '';
              const committedChoice = choices[committedIndex] || choices[data.activeIndex];
              const committedName = committedChoice ? committedChoice.name : '';
              const currentDescription = choiceDescription(activeChoice, tr);
              const infoKey = effortInfoKey(activeChoice);
              const currentBudget = infoKey && EFFORT_INFO_KEYS[infoKey] ? tr(EFFORT_INFO_KEYS[infoKey].budget) : '';
              const barsLit = choices.length <= 1 ? 0 : Math.round((shownIndex / (choices.length - 1)) * 4);
              const hue = previewHue;
              const fillWidth = choices.length <= 1 ? 0 : (shownIndex / (choices.length - 1)) * 100;
              const dragRatio = dragRatioRef.current;
              const dragPercent = dragRatio !== null ? dragRatio * 100 : null;
              // The dragged thumb/fill are drawn on the track canvas; these DOM
              // values only matter for the non-drag state and the final handoff.
              const thumbPercent = dragPercent !== null ? dragPercent : fillWidth;
              const fillPercent = dragPercent !== null ? dragPercent : fillWidth;
              const fillAtMax = dragRatio !== null ? dragRatio >= 0.999 : shownIndex === choices.length - 1;
              const fillStyleWidth = fillAtMax
                ? 'calc(100% + var(--dsh-beam-effort-inset, 15px) + var(--dsh-beam-effort-inset, 15px))'
                : 'calc(var(--dsh-beam-effort-inset, 15px) + ' + fillPercent.toFixed(1) + '% + 14px)';
              const disabled = props.locked === true;
              const percentFor = (index) => choices.length <= 1 ? 0 : (index / (choices.length - 1)) * 100;
              const commit = (index) => {
                const source = latest.current;
                if (!source || !source.data || source.locked) return;
                if (index === source.data.activeIndex) { setDraft(null); return; }
                const choice = source.data.choices[index];
                if (!choice) return;
                const current = source.data.current;
                const selection = { provider: current.provider, model: current.model };
                if (!choice.defaultChoice) selection.reasoningEffort = choice.id;
                const token = ++sequence.current;
                setFailed(false);
                Promise.resolve(source.select(selection)).then(result => {
                  if (token !== sequence.current) return;
                  if (result && result.ok === false) {
                    setFailed(true);
                    if (pending.current === null) setDraft(null);
                  }
                }).catch(() => {
                  if (token !== sequence.current) return;
                  setFailed(true);
                  if (pending.current === null) setDraft(null);
                });
              };
              const flush = () => {
                if (timer.current !== 0) { window.clearTimeout(timer.current); timer.current = 0; }
                const index = pending.current;
                pending.current = null;
                if (index !== null) commit(index);
              };
              flushRef.current = flush;
              const choose = (index) => {
                if (disabled || index < 0 || index >= choices.length) return;
                if (index === data.activeIndex && draft === null) return;
                setHoverIndex(null);
                if (timer.current !== 0) { window.clearTimeout(timer.current); timer.current = 0; }
                pending.current = null;
                setFailed(false);
                setDraft(index);
                commit(index);
                if (trackRef.current) trackRef.current.focus({ preventScroll: true });
              };
              const scheduleCommit = (index) => {
                setFailed(false);
                setDraft(index);
                pending.current = index;
                if (timer.current !== 0) window.clearTimeout(timer.current);
                timer.current = window.setTimeout(() => {
                  timer.current = 0;
                  const target = pending.current;
                  pending.current = null;
                  if (target !== null) commit(target);
                }, 130);
              };
              const ratioForClientX = (clientX) => {
                const rail = railRef.current || trackRef.current;
                const rect = dragRectRef.current || (rail ? rail.getBoundingClientRect() : null);
                if (rect && draggingRef.current) dragRectRef.current = rect;
                if (!rect) return shownIndex / Math.max(1, choices.length - 1);
                if (rect.width <= 0) return 0;
                return Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
              };
              // Reflect the nearest level while the pointer is moving. These are
              // the same nodes React renders, updated in place so a fast drag
              // does not schedule a reconcile per pointer event.
              const applyLiveChoice = (index) => {
                const panel = panelRef.current;
                const choice = choices[index];
                if (!panel || !choice) return;
                const nextHue = EFFORT_HUES[effortLevelOf(choice.name) || effortLevelOf(choice.id)] || '#6ea8fe';
                const nameEl = panel.querySelector('.dsh-beam-effort-panel-value');
                if (nameEl) nameEl.textContent = choice.name;
                const descEl = panel.querySelector('.dsh-beam-effort-telemetry-desc');
                if (descEl) descEl.textContent = choiceDescription(choice, tr);
                const budgetEl = panel.querySelector('.dsh-beam-effort-panel-budget');
                if (budgetEl) {
                  const key = effortInfoKey(choice);
                  const nextBudget = key && EFFORT_INFO_KEYS[key] ? tr(EFFORT_INFO_KEYS[key].budget) : '';
                  budgetEl.textContent = nextBudget;
                  budgetEl.hidden = nextBudget === '';
                }
                const lit = choices.length <= 1 ? 0 : Math.round((index / (choices.length - 1)) * 4);
                const bars = panel.querySelectorAll('.dsh-beam-effort-depth > i');
                for (const [slot, bar] of bars.entries()) bar.toggleAttribute('data-on', slot < lit);
                const ticks = panel.querySelectorAll('.dsh-beam-effort-panel-tick');
                for (const [tickIndex, tick] of ticks.entries()) tick.toggleAttribute('data-active', tickIndex <= index);
                const labels = panel.querySelectorAll('.dsh-beam-effort-panel-level');
                for (const [labelIndex, label] of labels.entries()) label.toggleAttribute('data-active', labelIndex === index);
                liveHueRef.current = nextHue;
                panel.style.setProperty('--dsh-beam-effort-hue', nextHue);
                // The trigger label lives in the composer toolbar. Rewriting its text
                // mid-drag forces a large composer relayout (~86ms measured), so it
                // updates with the normal React render on release instead. The
                // composer beam follows the committed level only; live samples only
                // repaint the panel (its local hue variable).
                const track = trackRef.current;
                if (track) {
                  track.setAttribute('aria-valuenow', String(index));
                  track.setAttribute('aria-valuetext', choice.name);
                }
              };
              const indexForRatio = (ratio) => Math.max(0, Math.min(choices.length - 1, Math.round(ratio * (choices.length - 1))));
              const handlePointerDown = (event) => {
                if (disabled) return;
                if (typeof event.button === 'number' && event.button !== 0) return;
                const track = trackRef.current;
                if (!track) return;
                event.preventDefault();
                if (hoverIndex !== null) setHoverIndex(null);
                wheelAccumRef.current = 0;
                if (typeof track.setPointerCapture === 'function' && typeof event.pointerId === 'number') {
                  try { track.setPointerCapture(event.pointerId); } catch { /* pointer capture is optional */}
                }
                if (timer.current !== 0) { window.clearTimeout(timer.current); timer.current = 0; }
                if (settleTimerRef.current !== 0) { window.clearTimeout(settleTimerRef.current); settleTimerRef.current = 0; }
                settlingRef.current = null;
                const rail = railRef.current || track;
                dragRectRef.current = rail.getBoundingClientRect();
                draggingRef.current = true;
                dragPointerIdRef.current = typeof event.pointerId === 'number' ? event.pointerId : null;
                lastRawMoveAtRef.current = 0;
                setDragging(true);
                setFailed(false);
                const ratio = ratioForClientX(event.clientX);
                dragRatioRef.current = ratio;
                const index = indexForRatio(ratio);
                setDraft(index);
                pending.current = index;
                if (typeof canvasWakeRef.current === 'function') canvasWakeRef.current();
              };
              const handlePointerMove = (event) => {
                if (!draggingRef.current || disabled) return;
                if (dragPointerIdRef.current !== null && typeof event.pointerId === 'number' && event.pointerId !== dragPointerIdRef.current) return;
                const rawFresh = performance.now() - lastRawMoveAtRef.current < 60;
                const ratio = rawFresh && dragRatioRef.current !== null ? dragRatioRef.current : ratioForClientX(event.clientX);
                if (!rawFresh) dragRatioRef.current = ratio;
                const index = indexForRatio(ratio);
                if (pending.current === index) return;
                // No React re-render during the drag: the Canvas loop reads
                // dragRatioRef on the next frame, and the readout nodes update
                // in place whenever the pointer crosses a level.
                pending.current = index;
                applyLiveChoice(index);
              };
              const handlePointerUp = (event) => {
                if (!draggingRef.current) return;
                if (dragPointerIdRef.current !== null && event && typeof event.pointerId === 'number' && event.pointerId !== dragPointerIdRef.current) return;
                const track = trackRef.current;
                if (track && typeof track.releasePointerCapture === 'function' && typeof event.pointerId === 'number') {
                  try { track.releasePointerCapture(event.pointerId); } catch { /* pointer capture may already be released */}
                }
                const finishRatio = dragRatioRef.current;
                const targetIndex = pending.current !== null ? pending.current : shownIndex;
                const targetRatio = choices.length <= 1 ? 0 : targetIndex / (choices.length - 1);
                const reduceMotion = prefersReducedMotion();
                dragRatioRef.current = null;
                dragRectRef.current = null;
                draggingRef.current = false;
                dragPointerIdRef.current = null;
                lastRawMoveAtRef.current = 0;
                if (disabled) {
                  pending.current = null;
                  setDraft(null);
                } else {
                  if (pending.current !== null) setDraft(pending.current);
                  flush();
                }
                if (!reduceMotion && finishRatio !== null && choices.length > 1) {
                  const settle = { start: performance.now(), from: finishRatio, to: targetRatio, index: targetIndex };
                  settlingRef.current = settle;
                  if (settleTimerRef.current !== 0) window.clearTimeout(settleTimerRef.current);
                  settleTimerRef.current = window.setTimeout(() => {
                    settleTimerRef.current = 0;
                    if (settlingRef.current !== settle) return;
                    settlingRef.current = null;
                    setDragging(false);
                  }, 195);
                } else {
                  settlingRef.current = null;
                  setDragging(false);
                }
                if (track) track.focus({ preventScroll: true });
              };
              const handleKeyDown = (event) => {
                if (disabled) return;
                setHoverIndex(null);
                let next = null;
                const key = event.key;
                if (key === 'ArrowLeft' || key === 'ArrowDown') next = committedIndex - 1;
                else if (key === 'ArrowRight' || key === 'ArrowUp') next = committedIndex + 1;
                else if (key === 'Home' || key === 'PageDown') next = 0;
                else if (key === 'End' || key === 'PageUp') next = choices.length - 1;
                if (next === null) return;
                event.preventDefault();
                const clamped = Math.max(0, Math.min(choices.length - 1, next));
                if (clamped === committedIndex) return;
                scheduleCommit(clamped);
              };
              // One wheel detent per ~32px; trackpads emit many tiny deltas, so
              // accumulate them instead of committing every pixel.
              wheelActionRef.current = (delta) => {
                if (disabled || draggingRef.current) return;
                wheelAccumRef.current += delta;
                if (Math.abs(wheelAccumRef.current) < 32) return;
                const direction = wheelAccumRef.current > 0 ? -1 : 1;
                wheelAccumRef.current = 0;
                const next = Math.max(0, Math.min(choices.length - 1, committedIndex + direction));
                if (next === committedIndex) return;
                if (hoverIndex !== null) setHoverIndex(null);
                scheduleCommit(next);
              };
              const toggleOpen = (event) => {
                if (disabled) return;
                if (event && event.shiftKey) {
                  event.preventDefault();
                  event.stopPropagation();
                  choose((committedIndex + 1) % choices.length);
                  return;
                }
                if (open) {
                  flush();
                  setOpen(false);
                  setDraft(null);
                  setHoverIndex(null);
                  wheelAccumRef.current = 0;
                  setFailed(false);
                  draggingRef.current = false;
                  dragRatioRef.current = null;
                  dragRectRef.current = null;
                  settlingRef.current = null;
                  if (settleTimerRef.current !== 0) { window.clearTimeout(settleTimerRef.current); settleTimerRef.current = 0; }
                  setDragging(false);
                  pending.current = null;
                  if (timer.current !== 0) { window.clearTimeout(timer.current); timer.current = 0; }
                } else {
                  setPlace(null);
                  setOpen(true);
                }
              };
              const tickKey = (choice, index) => (choice.defaultChoice ? 'default' : choice.id) + ':' + index;
              const panel = open ? h(Portal, null,
                h('div', {
                  ref: panelRef,
                  className: 'dsh-beam-effort-panel',
                  role: 'dialog',
                  'aria-label': tr('effortLabel'),
                  style: {
                    visibility: hasPlace ? 'visible' : 'hidden',
                    left: (hasPlace ? place.left : -9999) + 'px',
                    top: (hasPlace ? place.top : -9999) + 'px',
                    transform: hasPlace && place.above ? 'translateY(-100%)' : undefined,
                    '--dsh-beam-effort-hue': hue,
                  },
                },
                  h('div', { className: 'dsh-beam-effort-panel-inner' },
                    h('div', { className: 'dsh-beam-effort-panel-head' },
                      h('div', { className: 'dsh-beam-effort-panel-title-group' },
                        h('span', { className: 'dsh-beam-effort-panel-title' }, tr('effortLabel')),
                        h('span', { className: 'dsh-beam-effort-panel-value' }, currentName),
                        h('span', { className: 'dsh-beam-effort-panel-budget', hidden: currentBudget === '' }, currentBudget),
                      ),
                    ),
                    h('div', { className: 'dsh-beam-effort-telemetry' },
                      h('span', { className: 'dsh-beam-effort-telemetry-dot', 'aria-hidden': 'true' }),
                      h('span', { className: 'dsh-beam-effort-telemetry-desc' }, currentDescription),
                      h('span', { className: 'dsh-beam-effort-depth', 'aria-hidden': 'true' },
                        [0, 1, 2, 3].map(slot => h('i', { key: slot, 'data-on': slot < barsLit ? '' : undefined })),
                      ),
                    ),
                    h('div', { className: 'dsh-beam-effort-panel-scale' },
                      h('span', null, tr('effortFaster')),
                      h('span', null, tr('effortSmarter')),
                    ),
                    h('div', {
                      ref: trackRef,
                      className: 'dsh-beam-effort-panel-track' + (dragging ? ' is-dragging' : '') + (disabled ? ' is-disabled' : ''),
                      role: 'slider',
                      tabIndex: disabled ? -1 : 0,
                      'aria-label': tr('effortLabel'),
                      'aria-valuemin': 0,
                      'aria-valuemax': choices.length - 1,
                      'aria-valuenow': shownIndex,
                      'aria-valuetext': currentName,
                      'aria-disabled': disabled ? 'true' : undefined,
                      title: tr('effortWheelHint'),
                      onPointerDown: handlePointerDown,
                      onPointerMove: handlePointerMove,
                      onPointerUp: handlePointerUp,
                      onPointerCancel: handlePointerUp,
                      onLostPointerCapture: handlePointerUp,
                      onKeyDown: handleKeyDown,
                      onKeyUp: flush,
                      onBlur: flush,
                    },
                      h('canvas', { ref: canvasRef, className: 'dsh-beam-effort-panel-canvas', 'aria-hidden': 'true' }),
                      h('div', { ref: railRef, className: 'dsh-beam-effort-panel-rail' },
                        h('div', { className: 'dsh-beam-effort-panel-fill', 'aria-hidden': 'true', style: { width: fillStyleWidth } }),
                        choices.map((choice, index) => h('span', {
                          key: tickKey(choice, index),
                          className: 'dsh-beam-effort-panel-tick',
                          'aria-hidden': 'true',
                          style: { left: percentFor(index).toFixed(1) + '%' },
                          'data-active': index <= shownIndex ? '' : undefined,
                        })),
                        h('div', {
                          className: 'dsh-beam-effort-panel-thumb',
                          'aria-hidden': 'true',
                          style: { left: thumbPercent.toFixed(1) + '%' },
                        },
                          dragging ? null : h('span', { key: 'ripple-' + committedIndex, className: 'dsh-beam-effort-panel-thumb-ripple', 'aria-hidden': 'true' }),
                          h('span', { key: 'core-' + committedIndex, className: 'dsh-beam-effort-panel-thumb-core' },
                            h('svg', { className: 'dsh-beam-effort-panel-thumb-icon', viewBox: '0 0 24 24', focusable: 'false' },
                              h('path', { d: 'M12 2.4c.55 5.2 2.35 7 7.6 7.6-5.25.6-7.05 2.4-7.6 7.6-.55-5.2-2.35-7-7.6-7.6 5.25-.6 7.05-2.4 7.6-7.6Z', fill: 'currentColor' }),
                              h('path', { d: 'M19.3 16.1c.22 2.05 1.02 2.85 3.1 3.1-2.08.25-2.88 1.05-3.1 3.1-.22-2.05-1.02-2.85-3.1-3.1 2.08-.25 2.88-1.05 3.1-3.1Z', fill: 'currentColor', opacity: 0.8 }),
                            ),
                          ),
                        ),
                      ),
                    ),
                    h('div', {
                      className: 'dsh-beam-effort-panel-labels',
                      onMouseLeave: () => setHoverIndex(null),
                    },
                      choices.map((choice, index) => h('button', {
                        key: tickKey(choice, index),
                        type: 'button',
                        tabIndex: -1,
                        disabled,
                        className: 'dsh-beam-effort-panel-level',
                        'data-active': index === shownIndex ? '' : undefined,
                        style: { left: percentFor(index).toFixed(1) + '%' },
                        onMouseEnter: () => { if (!disabled) setHoverIndex(index); },
                        onClick: () => choose(index),
                      }, choice.name)),
                    ),
                    failed ? h('p', { className: 'dsh-beam-effort-panel-error', role: 'alert' }, tr('effortFailed')) : null,
                  ),
                ),
              ) : null;
              return h(React.Fragment, null,
                h('button', {
                  ref: triggerRef,
                  type: 'button',
                  className: 'dsh-beam-effort-trigger',
                  'data-dsh-beam-effort-trigger': '',
                  // Hover previews only repaint the panel. The toolbar trigger
                  // keeps the committed (or optimistically drafted) level, so its
                  // label width never changes while the pointer sweeps the labels
                  // (each text change forced the whole composer row to reflow).
                  style: { '--dsh-beam-effort-hue': committedHue },
                  disabled,
                  'aria-haspopup': 'dialog',
                  'aria-expanded': open ? 'true' : 'false',
                  'aria-label': tr('effortLabel') + ': ' + committedName,
                  title: tr('effortLabel') + ': ' + committedName,
                  onClick: toggleOpen,
                },
                  h('span', { className: 'dsh-beam-effort-trigger-dot', 'aria-hidden': 'true' }),
                  h('span', { className: 'dsh-beam-effort-trigger-text', 'data-dsh-effort-text': committedName },
                    h('span', { className: 'dsh-beam-effort-trigger-value' }, committedName),
                  ),
                  h('svg', { className: 'dsh-beam-effort-trigger-chevron', viewBox: '0 0 12 12', 'aria-hidden': 'true' },
                    h('path', { d: 'M3 4.5l3 3 3-3', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' }),
                  ),
                ),
                panel,
              );
            }

            // DSH 0.3.0-rc.5 registers its VoiceInput into the single
            // conversation.input.activity slot (and wins the tie when it loads
            // before this plugin), so contributing there silently hid the
            // custom effort trigger and left only the host's native effort UI.
            // conversation.input.right is a list slot rendered inside the
            // composer's standard controls; using it keeps the custom trigger
            // visible beside the model selector on both old and new hosts.
            modelScope.slots.inject('conversation.input.right', () => modelScope.slots.register({
              name: 'conversation.input.right',
              id: 'dsh-composer-beam-effort',
              order: 30,
              locale: SETTINGS_NS,
              inject: (sessionId) => {
                let address;
                try { address = sessions.subagentAddress(sessionId); } catch { address = undefined; }
                let controller = null;
                try { controller = modelDirectories.directoryFor(sessionId); } catch { controller = null; }
                if (controller === null) return { available: false };
                return {
                  available: address === undefined || address.mode === 'continuable',
                  directory: controller.store,
                  select: (selection) => controller.select(selection),
                };
              },
            }, EffortPanel));
          });

          scope.inject(['sessionPanelActivities'], (activityScope) => {
            const activityService = activityScope.sessionPanelActivities;

            function ActivityHint(props) {
              const items = useDirectorySnapshot(activityService.items);
              const registered = useDirectorySnapshot(activityService.registeredActivities);
              const [place, setPlace] = React.useState(null);
              const hintRef = React.useRef(null);
              const Portal = getDocumentPortal(props);
              const sessionId = props.sessionId;
              const parts = [];
              if (sessionId !== undefined && items && registered) {
                const bySession = items.get(sessionId);
                if (bySession) {
                  for (const activity of registered) {
                    if (!activity || activity.showOnIsland === false) continue;
                    const list = bySession.get(activity.id);
                    if (!list) continue;
                    let running = 0;
                    for (const item of list) {
                      if (item.status === 'running' || item.status === 'attention') running += 1;
                    }
                    if (running === 0) continue;
                    let title = '';
                    try { title = activity.title(); } catch { title = activity.id; }
                    parts.push(activity.uncounted === true ? title : title + ' ' + running);
                  }
                }
              }
              const hintText = parts.join(' · ');
              const active = hintText !== '';
              React.useEffect(() => {
                if (!active) return undefined;
                const root = document.documentElement;
                if (!root) return undefined;
                activeActivityHintCount += 1;
                root.setAttribute('data-dsh-beam-activity-hint', '');
                return () => {
                  activeActivityHintCount = Math.max(0, activeActivityHintCount - 1);
                  if (activeActivityHintCount === 0) root.removeAttribute('data-dsh-beam-activity-hint');
                };
              }, [active]);
              React.useEffect(() => {
                if (sessionId === undefined || typeof activityService.hold !== 'function') return undefined;
                try { return activityService.hold(sessionId); } catch { return undefined; }
              }, [sessionId]);
              const activityMeasureRef = React.useRef(null);
              React.useLayoutEffect(() => {
                if (!active) { activityMeasureRef.current = null; setPlace(null); return undefined; }
                let observer = null;
                let observedCard = null;
                let queued = 0;
                let queuedMode = '';
                let interval = 0;
                let last = null;
                const update = () => {
                  if (typeof document !== 'undefined' && document.hidden === true) return;
                  const hint = hintRef.current;
                  if (!hint) return;
                  let card = null;
                  let cardRect = null;
                  for (const item of document.querySelectorAll('[data-composer-card]:not(.dsh-beam-settings-preview-card)')) {
                    const rect = item.getBoundingClientRect();
                    if (rect.width > 0 && rect.height > 0) { card = item; cardRect = rect; }
                  }
                  if (!card || !cardRect) {
                    if (observer !== null && observedCard !== null) { observer.disconnect(); observedCard = null; }
                    if (last !== null) { last = null; setPlace(null); }
                    return;
                  }
                  if (observer !== null && observedCard !== card) {
                    observer.disconnect();
                    observer.observe(card);
                    observedCard = card;
                  }
                  const width = hint.offsetWidth;
                  const height = hint.offsetHeight;
                  let left = cardRect.right - width - 22;
                  left = Math.max(8, Math.min(left, window.innerWidth - width - 8));
                  const top = Math.max(8, Math.min(cardRect.top - height / 2, window.innerHeight - height - 8));
                  if (last !== null && Math.abs(last.left - left) < 0.5 && Math.abs(last.top - top) < 0.5) return;
                  last = { left, top };
                  setPlace({ left, top });
                };
                // The hint used to poll every animation frame (and query the
                // composer cards each time). Layout events schedule a single
                // coalesced measurement instead; a low-frequency heartbeat
                // still catches a replaced card or an unexpected layout shift.
                const scheduledUpdate = () => {
                  if (queued !== 0) return;
                  if (typeof requestAnimationFrame === 'function') {
                    queuedMode = 'raf';
                    queued = requestAnimationFrame(() => { queued = 0; queuedMode = ''; update(); });
                  } else {
                    queuedMode = 'timeout';
                    queued = setTimeout(() => { queued = 0; queuedMode = ''; update(); }, 0);
                  }
                };
                activityMeasureRef.current = scheduledUpdate;
                window.addEventListener('resize', scheduledUpdate);
                window.addEventListener('scroll', scheduledUpdate, true);
                if (typeof ResizeObserver === 'function') observer = new ResizeObserver(scheduledUpdate);
                update();
                if (typeof setInterval === 'function') {
                  interval = setInterval(() => {
                    if (document.hidden !== true) scheduledUpdate();
                  }, 250);
                }
                return () => {
                  activityMeasureRef.current = null;
                  if (queued !== 0) {
                    if (queuedMode === 'raf' && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(queued);
                    else clearTimeout(queued);
                  }
                  if (interval !== 0) clearInterval(interval);
                  window.removeEventListener('resize', scheduledUpdate);
                  window.removeEventListener('scroll', scheduledUpdate, true);
                  if (observer !== null) observer.disconnect();
                };
              }, [active]);
              React.useLayoutEffect(() => {
                if (active && activityMeasureRef.current) activityMeasureRef.current();
              }, [active, hintText, sessionId]);
              if (!active) return null;
              const openSessionPanel = () => {
                let toggle = null;
                for (const candidate of document.querySelectorAll('[data-session-panel-toggle]')) {
                  const rect = candidate.getBoundingClientRect();
                  if (rect.width > 0 && rect.height > 0) toggle = candidate;
                }
                if (toggle) toggle.click();
              };
              return h(Portal, null,
                h('button', {
                  ref: hintRef,
                  type: 'button',
                  className: 'dsh-beam-activity-hint',
                  title: hintText,
                  'aria-label': hintText,
                  onClick: (event) => {
                    event.stopPropagation();
                    openSessionPanel();
                  },
                  style: {
                    visibility: place ? 'visible' : 'hidden',
                    left: (place ? place.left : -9999) + 'px',
                    top: (place ? place.top : -9999) + 'px',
                  },
                },
                  h('span', { className: 'dsh-beam-activity-hint-dot' }),
                  h('span', { className: 'dsh-beam-activity-hint-text' }, hintText),
                ),
              );
            }

            scope.slots.inject('conversation.input.right', () => scope.slots.register({
              name: 'conversation.input.right',
              id: 'dsh-composer-beam-activity-hint',
              order: 20,
            }, ActivityHint));
          });
        });
      },
    };
  },
});
