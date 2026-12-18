/** Host half of the bundle; the Client module owns the visual decoration. */
import z from '@deepseek-ai/schemastery'

/** Live appearance preferences; the browser receives these through its synced Config. */
export const Config = z.object({
  /** Custom idle border color as #RRGGBB; empty follows the host theme. */
  idleColor: z.string().default('').volatile(),
  /** Custom working border color as #RRGGBB; empty keeps the default blue-violet gradient. */
  busyColor: z.string().default('').volatile(),
  /** Draw the soft inward glow that follows the border beam. */
  glow: z.boolean().default(true).volatile(),
  /** Where the border colours come from: 'custom' uses idleColor/busyColor, 'thinking' follows the reasoning effort hue. */
  colorMode: z.string().default('custom').volatile(),
})

/** Register the settings presentation policy; the Client renders the page. */
export function apply(ctx) {
  ctx.inject(['settings'], (child) => {
    child.effect(() => child.settings.configure({ auto: false }, ctx.fiber))
  })
}
