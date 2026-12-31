/** Host half of the bundle; the Client module owns the visual decoration. */
import z from '@deepseek-ai/schemastery'

/** Live appearance preferences; the browser receives these through its synced Config. */
export const Config = z.object({
  /** Custom idle border color as #RRGGBB; empty follows the host theme. */
  idleColor: z.string().default('').volatile(),
  /** Custom working border color as #RRGGBB; empty keeps the default blue-violet gradient. */
  busyColor: z.string().default('').volatile(),
  /** Legacy on/off glow flag kept so profiles written by PR #2 stay valid; the UI now uses glowOpacity. */
  glow: z.boolean().default(true).volatile(),
  /** Glow opacity 0–1. Default 0.3 matches the original soft halo strength. */
  glowOpacity: z.number().min(0).max(1).default(0.3).volatile(),
  /** Per-axis glow edge strength (%) and inward fade length (px). */
  glowSideSize: z.number().min(0).max(100).default(60).volatile(),
  glowSideLength: z.number().min(0).max(48).default(14).volatile(),
  glowVerticalSize: z.number().min(0).max(100).default(80).volatile(),
  glowVerticalLength: z.number().min(0).max(48).default(18).volatile(),
  /** Glow geometry controls: 'separate' keeps per-axis size/length; 'linked' uses one size and one length for both axes. */
  glowGeometryMode: z.string().default('separate').volatile(),
  /** Frosted-glass composer controls. Defaults match the original 60% / 18px / 145% look. */
  glass: z.boolean().default(true).volatile(),
  glassOpacity: z.number().min(0).max(100).default(60).volatile(),
  glassBlur: z.number().min(0).max(40).default(18).volatile(),
  glassSaturation: z.number().min(0).max(200).default(145).volatile(),
  /** User-saved color presets as a JSON string (up to 8 small labelled idle/busy palettes). */
  customPresets: z.string().default('').volatile(),
  /** Manually reduce decorative motion, independently of the OS preference. */
  lowMotion: z.boolean().default(false).volatile(),
  /** Cut GPU-heavy decoration (blurred halo, glass blur, ambient animation) while keeping the core border flow. */
  lowPerformance: z.boolean().default(false).volatile(),
  /** Tint the idle border by the active model's brand color when no custom idle palette is set. */
  modelAccent: z.boolean().default(false).volatile(),
  /** Where the border colours come from: 'custom' uses idleColor/busyColor, 'thinking' follows the reasoning effort hue. */
  colorMode: z.string().default('custom').volatile(),
  /** Show the sent-message marquee ring around user bubbles. Off removes the rings entirely. */
  messageMarquee: z.boolean().default(true).volatile(),
  /** Master switch for the moving composer border. Off by default; other effects stay independent. */
  composerBeam: z.boolean().default(false).volatile(),
  /** Motion personality for the border: 'classic' full ring, 'comet' trailing arc, 'twin' opposite arcs, 'rainbow' waterfall bands, or 'aurora' drifting fluid mesh. */
  motionStyle: z.string().default('classic').volatile(),
  /** Animation flow speed preset: 'slow', 'normal', or 'brisk'. */
  flowSpeed: z.string().default('normal').volatile(),
  /** Gently pulse the idle glow while typing in the composer. */
  typingPulse: z.boolean().default(true).volatile(),
  /** Shift the default idle hue softly across dawn / day / dusk / night. */
  circadianTint: z.boolean().default(false).volatile(),
})

/** Register the settings presentation policy; the Client renders the page. */
export function apply(ctx) {
  ctx.inject(['settings'], (child) => {
    child.effect(() => child.settings.configure({ auto: false }, ctx.fiber))
  })
}
