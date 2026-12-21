<div align="center">

# dsh-composer-beam

### 输入框流光描边

**为 DeepSeek Harness 的输入框加上一圈会呼吸、会思考、也会提醒你「该确认了」的流光。**

空闲、忙碌、推理档位、待处理事项各有自己的光效，不只是换个颜色。

[![npm version](https://img.shields.io/npm/v/dsh-composer-beam?style=flat-square&label=version&color=4D6BFE)](https://www.npmjs.com/package/dsh-composer-beam)
[![DSH Plugin](https://img.shields.io/badge/DSH-Web%20UI%20Plugin-22C55E?style=flat-square)](#兼容与边界)
[![DSH Plugin Market](https://img.shields.io/badge/DSH%20Plugin%20Market-listed-0EA5E9?style=flat-square)](https://awesome-dsh-plugin.com/p/BOlantha/dsh-composer-beam/)
[![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)](LICENSE)
[![CI](https://github.com/BOlantha/dsh-composer-beam/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/BOlantha/dsh-composer-beam/actions/workflows/ci.yml)
[![npm downloads](https://img.shields.io/npm/dm/dsh-composer-beam?style=flat-square&label=npm%20downloads&color=F59E0B)](https://www.npmjs.com/package/dsh-composer-beam)

[安装](#安装) · [效果预览](#效果预览) · [为什么值得一试](#为什么值得一试) · [设置里能调什么](#设置里能调什么) · [常见问题](#常见问题) · [更新日志](CHANGELOG.md)

<br />

<img src="assets/screenshot-effort.png" alt="dsh-composer-beam 预览：输入框流光边框与推理强度面板" width="820" />

<sub>真实 DSH 界面截图 · 推理强度面板（High 档）与输入框流光</sub>

**当前版本：v1.4.10-fix1 · DSH Web UI 插件 · MIT · 纯前端 · 不联网 / 无遥测**

</div>

---

为 DeepSeek Harness 的消息输入框加一圈会呼吸、会思考、也会提醒你「该确认了」的流光。空闲、忙碌、推理档位、待处理事项各有自己的光效，不只是换个颜色。

## 效果预览

| 忙碌态 · 蓝紫流光 | 空闲态 · 蓝色渐变环 |
| :---: | :---: |
| ![忙碌状态的输入框流光](assets/screenshot-busy.png) | ![空闲状态的蓝色渐变环](assets/screenshot-idle.png) |
| 模型思考 / 输出 / 调用工具时的忙碌态 | 空闲态 |

<sub>截图为真实 DSH 界面（预览图已清理对话背景，仅保留输入框与面板）。</sub>

## 为什么值得一试

- **边框有戏，忙闲一眼可辨**：空闲是一圈缓慢流动的蓝色渐变；模型开始思考、输出或调用工具时，蓝紫流光从右下角扫入，结束后反向收回。出现、忙碌、结束的衔接都做了动画，不是生硬的开关。忙碌层在空闲时就已预先绘制好，第一次从空闲切到忙碌也不会临时创建图层而卡一下；当前不可见的光束层会暂停旋转，只保留预绘图层，不空转。
- **推理强度，拉一下就到位**：模型选择器旁是 `● High ⌄` 入口。点开是玻璃质感的强度面板：当前档位、预算、清楚说明、更快 / 更强、刻度与星点滑轨。拖手、填充、刻度和星点都在同一块 Canvas 里逐帧绘制，拖动跟手，松手还有一点轻微回弹。面板底色常驻为无模糊的 93% 半透明底色，拖动时不会再切换背景外观。悬停 Low / High / Max 标签会先在面板内预览对应档位的名称、预算、说明和色相，顶栏入口与输入框流光保持当前档位，点击、滚轮、键盘或松手提交后才一起切换；在滑轨上滚动鼠标滚轮可以逐档切换。也支持点击轨道和档位标签、方向键、Home / End；`Shift + 点击`入口可快速切档。
- **拖动时，信息也不掉队**：跨过档位时，面板内的档位名、预算、说明、强度格和色相会立即刷新；输入框旁的档位入口在松手后统一更新，避免工具栏重排拖慢拖动。这也是把一次跨档处理从约 95ms 压到约 9ms 的关键优化。
- **推理等级不再灰扑扑**：Off / Low / Medium / High / XHigh / Max 各有自己的颜色和扫光，触发入口、菜单当前值和选项行使用同一套配色。模型选择菜单里重复的原生「推理等级」行已收起，把位置留给输入框的滑轨。
- **待处理事项会发光**：权限审批、问题选择、计划待审卡出现时，琥珀金描边从左往右扫入，带着轻微回弹的放大动画；扫入后光沿边框继续流动，提醒「这里在等你」。
- **有活在干，不用猜**：后台任务、自动电脑操作等运行中活动的 `标题 + 数量` 会显示在输入框上沿的小胶囊里。点击胶囊等同右上角会话面板按钮，可开关同一个面板；小胶囊自带冷色细流光和弹出动画。
- **可调毛玻璃与可调光晕**：输入框卡片使用半透明底色、背景模糊和柔和顶部高光，并可在设置里开关，调整不透明度、模糊强度与饱和度。光晕的总强度、大小与长度也可调；边框还能选择跟随推理等级颜色或自定义 1–7 个颜色。
- **任务清单也有流光**：输入框上方的任务条在**有进行中任务**时，会沿圆角外框循环扫过蓝紫冷光。全部完成时，蓝紫流光先淡出，再用绿色描边从左到右填满外框，接上更慢、更暗的绿色高光；全是待处理时保持普通样式。收起或展开都有效，亮光不挡点击、不改变布局。
- **键盘也顺手**：「推理等级颜色 / 自定义」与「合并调节 / 分别调节」支持 ← / →、↑ / ↓、Home / End 切换，只有当前项在 Tab 顺序里；编辑器有清晰的焦点环，保存 / 撤销 / 导入状态通过 `aria-live` 播报。
- **细节也照顾到了**：模型名前的 13px 品牌小标志、排队消息条与任务条的无缝冷色扫光、原生按钮与提示流光互不打扰；开启「减弱动态效果」或「低动态模式」时会自动停用动画。

## 设置里能调什么

打开 **设置 → 输入框流光描边**：

<p align="center">
  <img src="assets/screenshot-settings.png" alt="设置页：外观预设与自定义外观" width="760" />
  <br />
  <img src="assets/screenshot-settings-motion.png" alt="设置页：毛玻璃、低动态模式与模型联动" width="760" />
</p>

- **边框配色**：`推理等级颜色` 或 `自定义`。选择推理等级颜色时，手工颜色行会隐藏；自定义时空闲 / 忙碌各支持 1–7 个颜色，可用取色器、色块或逗号分隔的 `#RRGGBB` 输入。
- **外观预设**：一键套用「默认」「极光」「雾蓝」「暮紫」「暗夜」的完整外观：空闲 / 忙碌颜色、光晕强度与大小 / 长度、光晕调节模式和毛玻璃参数。套用后会切到自定义配色并立即生效，之后仍可继续手动微调；选「默认」会恢复默认外观（并清空自定义颜色覆盖）。
- **自定义外观预设**：点击「+ 保存当前外观」，给当前外观起个名字即可保存（最多 8 个），会同时记住颜色、光晕和毛玻璃参数；点击「管理」可以重命名、上移 / 下移排序、复制一份或删除，悬停预设名会显示保存的光晕 / 毛玻璃摘要。自定义预设随设置备份一起导出 / 导入；旧版只保存颜色的自定义预设仍可继续使用。
- **光晕**：0–1 的光晕总强度（默认 `0.30`），以及光晕的**大小**（边缘强度 0–100%）与**长度**（渐隐距离 0–48px）。「光晕调节」可选**分别调节**（左右 / 上下各调大小与长度；默认，左右 14px / 60%，上下 18px / 80%）或**合并调节**（一个「光晕大小」+ 一个「光晕长度」同时驱动左右和上下；切换时取当前两轴平均值，切回分别调节保留已合并的值）。光晕从输入框的真实圆角轮廓向内外扩散（原有内光晕，加一层 70% 强度的外向渐变色带形成整圈外流光）：沿用宿主的 `border-radius` 与 `corner-shape`（DSH 的 `superellipse(1.5)` 平滑圆角），直边与圆角都走同一条原生曲线，不再用圆形近似；光晕大小与长度分别控制两轴。
- **毛玻璃**：可以开关，并分别调整**不透明度**（0–100%，默认 60%）、**模糊强度**（0–40px，默认 18px）和**饱和度**（0–200%，默认 145%）。关闭后输入框回到不透明底色并移除背景模糊，这三条滑条也会一起隐藏。
- **低动态模式**：可以独立于系统的「减弱动态效果」手动开启，停掉旋转光束、待处理环、队列 / 活动 / 任务条扫光、拖手涟漪和回弹，保留静态描边。
- **低性能模式**：面向核显或高刷高分屏的手动省性能开关：关闭外发光 blur 并暂停其动画、把毛玻璃模糊上限压到 4px、移除/暂停队列、活动提示、待处理卡片、原生努力度描边和推理触发器扫光等装饰动画；主边框旋转流光和 Todo 流光继续保留。滑轨画布在待机时暂停环境星点刷新，但拖动 / 回弹期间仍逐帧绘制，星点照常闪烁、漂移。可与「低动态模式」同时开启，后者优先让所有动画静止。
- **按模型联动配色**：默认关闭。开启后，在自定义配色模式且未设置自定义空闲颜色时，空闲描边会随当前模型家族（DeepSeek / OpenAI / Claude / Gemini 等）带上对应色调；自定义空闲颜色优先。
- **设置备份**：把配色模式、空闲 / 忙碌颜色、光晕、毛玻璃、低动态模式、低性能模式、模型联动等当前设置导出为 `dsh-composer-beam-settings.json`；自定义外观预设也会一起导出。导入时校验字段后立即应用。文件只在本地读写，不会上传。
- **恢复全部默认**：设置页的「恢复全部默认」会一次重置颜色、配色模式、光晕、毛玻璃、自定义预设、低动态模式、低性能模式与模型联动。重置后会显示约 8 秒的「撤销」按钮，可完整恢复重置前的设置。
- **浅色主题与高对比度**：浅色主题下自动加深默认的忙碌配色、队列 / 任务条流光和待处理卡片的琥珀色描边；在系统 `forced-colors` 高对比度模式下会隐藏装饰描边，选中状态改用系统高亮轮廓。
- 所有更改立即生效并保存到当前配置档；将光晕总强度设为 `0` 即可关闭。

## 安装

**v1.4.10-fix1** 已发布到 GitHub Release 和 npm，下面这些功能都包含在其中。

- 从 npm 安装（推荐国内网络）：`dsh plugin add dsh-composer-beam@1.4.10-fix1`
- 从 GitHub Release 安装（备用）：`dsh plugin add https://github.com/BOlantha/dsh-composer-beam/releases/download/v1.4.10-fix1/dsh-composer-beam-1.4.10-fix1.tgz`
- 从 GitHub `main` 安装（最新开发版）：`dsh plugin add github:BOlantha/dsh-composer-beam`
- 从本地目录：把插件包目录作为 bundle 目录加入 DSH 配置档，或通过 `plugin_manager` 的 `install_bundle` 安装。

## 兼容与边界

- 纯 Web UI 装饰：不注册工具或服务、不发起网络请求、不上传数据。
- 使用宿主主题变量与圆角；动画遵循系统的「减弱动态效果」设置，也可以在插件设置里手动开启「低动态模式」。
- 每张输入框卡片只保留一层光束；插件卸载时会清理注入的样式和属性。
- 旧版布尔 `glow` 开关仍兼容：没有保存过数值 `glowOpacity` 且仍留有 `glow:false` 的配置会按 `0`（关闭）处理，并可在设置里重新调亮。
- **DSH 版本**：支持 `0.2.3-alpha.4` 起的 0.2.x 与 `0.3.0-rc.2` 起的新版本（当前 `0.3.0-rc.4` 已验证）。更早的 0.2.2 及以前不再支持。旧版下核心流光保留；缺少可选服务时，对应的高级面板不会注册。

详细版本记录见 [CHANGELOG.md](CHANGELOG.md)。

## 开发与测试

```sh
npm test
```

测试覆盖设置页渲染与减少动态效果提示、客户端注册和状态机扫入 / 收回动画、以及内外两层 `::before` / `::after` 光带的暂停与降级规则、减少动态效果下的状态直达、真实 `EffortPanel` 的悬停 / 移出 / 点击交互，以及 effort 悬停隔离的源码契约；GitHub Actions 在 Node 22 和 24 上运行。推送 `v*` tag 后，`.github/workflows/release.yml` 会校验版本、跑测试、执行 `npm pack`；再通过 npm Trusted Publishing（OIDC，无长期 token）执行 `npm publish --provenance` 发布到 npm，并把带版本号的包和稳定别名 `dsh-composer-beam.tgz` 一起上传到 GitHub Release。插件市场使用 `releases/latest/download/dsh-composer-beam.tgz` 检查并安装最新正式版，因此每次发版必须保留这个稳定别名。

### 发版

先在 `CHANGELOG.md` 的 `## 未发布（main）` 写下变更，再执行：

```sh
node scripts/release.mjs <新版本号>
```

首次运行前确认 Git 提交身份已配置（`git config user.name` / `git config user.email`）。
脚本会校验版本高于当前版本、更新 `package.json` / README / 市场目录 / CHANGELOG 日期，跑完整测试，然后提交、打对应的 `v<新版本号>` tag 并推送；推送 tag 会触发 Trusted Publishing 发布 npm 与 GitHub Release。`--dry-run` 只打印计划，`--no-push` 停在本地提交和 tag。

预发布或同核心热修标签（如稳定版后的 `-fix1`）需要额外加 `--prerelease`；脚本会提示其 semver 优先级可能使 dsh-market 不视为正式升级。

## 常见问题

### 为什么看不到扫入 / 收回的衔接动画？

插件遵循系统的「减少动态效果」设置，开启后或本页「低动态模式」开启时，不会播放扫入 / 收回衔接动画；设置页顶部会显示提示。Windows 可在 **设置 → 辅助功能 → 视觉效果 → 动画效果** 打开系统动画。

### 从插件市场安装时报 `VERIFY_LEAF_SIGNATURE` 怎么办？

这通常不是插件包或 Release 地址有问题。Steam++ / Watt Toolkit 等 GitHub 加速工具会通过本地代理并替换 HTTPS 证书，而 Node 默认不信任它的根证书。可先临时关闭加速或代理再重试；也可以从浏览器手动下载 Release 的 tgz 后本地安装。若网络环境需要，可让 DSH 使用的 Node 加载系统证书（如 `NODE_OPTIONS=--use-system-ca`）。
## 致谢与许可

- 光效气质参考 Gemini 的雾感「neural expressive」设计；不使用 Gemini 的品牌色或素材。
- 模型品牌标志来自 MIT 许可的 @lobehub/icons 静态集与 CC0 的 simple-icons（Gemini）。
- 本项目以 [MIT License](LICENSE) 发布。
