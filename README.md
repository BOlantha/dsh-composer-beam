# Composer border beam

Adds a soft flowing border-beam highlight around the DSH message composer card. Colors are tuned after Gemini's misted "neural expressive" glow; no Gemini brand colors or assets are used.

## Behaviour

- **Idle**: a continuous blue gradient ring (9 s per lap, opacity 0.7) with two soft radial glows that breathe gently (opacity 0.3).
- **Startup**: when the composer first appears in an idle session, the blue ring and glow sweep in clockwise from the bottom-right corner (0.5 s, constant perimeter speed), then settle into the idle look. A session that is already running skips straight to the busy sweep.
- **Busy** (model thinking, streaming, or calling tools — the session `running` flag): the blue ring stays lit underneath while a soft multi-hue gradient (periwinkle → violet → orchid → rose → peach → mint → sky) sweeps in clockwise from the bottom-right corner and replaces the blue segment by segment, so the border is never blank; a matching colored halo fades in alongside. The lap becomes 3.2 s and the ring reaches opacity 0.95.
- **Exit**: the busy look stays at least 1.8 s and lingers up to 0.9 s after the session goes idle, bridging short gaps. On exit the state enters `leaving`: the colors stop spinning and the reveal plays backwards along the border toward the bottom-right corner while the blue ring refills segment by segment, then the beam returns to idle. Becoming busy mid-retract lets the retract finish first, then sweeps forward from the origin again.
- **Focus (while idle)**: 5.5 s per lap, ring opacity 0.95.
- **Reduced motion**: sweep and breathing animations stop, transitions and blur are removed, halo is halved.

## Model logos

- A small monochrome brand mark is drawn before the model name in the composer model picker (trigger, current value and option rows), matched by model/provider id: DeepSeek, Zhipu/GLM, Qwen, Kimi, MiniMax, StepFun, Hunyuan, Doubao, Grok, OpenAI/GPT, Claude/Anthropic, Gemini, Llama/Meta, Mistral, Yi, Spark, Baichuan; unknown models fall back to a small sparkle mark.
- The marks are inline masked SVGs (no network), follow the host text color, and are removed together with the plugin.

## Notes

- Pure Web UI decoration: no tools, services, network requests, or stored data.
- Uses host theme tokens (`--dsw-alias-state-business-primary`, `--dsw-alias-trajectory-accent`) with literal fallbacks for the idle ring/glow and inherits the composer radius.
- One beam layer per composer card; everything is removed when the plugin unloads.

## Install

- From a local folder: install this package directory as a bundle in the DSH profile (Plugins → Add plugin), or pass its path to `plugin_manager` `install_bundle`.
- From the packaged tarball: install `dsh-composer-beam-1.0.0.tgz` the same way.
