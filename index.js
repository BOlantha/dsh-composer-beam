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
  /** Per-axis glow edge strength (%) and glow fade length (px, inward and outward). */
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
  /** Where the border colours come from: 'custom' uses idleColor/busyColor, 'thinking' follows the reasoning effort hue. */
  colorMode: z.string().default('custom').volatile(),
  /** Show the sent-message marquee ring around user bubbles. Off removes the rings entirely. */
  messageMarquee: z.boolean().default(true).volatile(),
})

/** Register the settings presentation policy; the Client renders the page. */
export function apply(ctx) {
  ctx.inject(['settings'], (child) => {
    child.effect(() => child.settings.configure({ auto: false }, ctx.fiber))
  })
}
