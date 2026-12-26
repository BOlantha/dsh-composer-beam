# Gemini 改动同步（未发布 / main）

> 更新时间：2026-12-26 13:32（Asia/Shanghai）
> 源码仓库：`D:/interface plugin/github-repo`
> 本地 DSH 开发副本：`D:/interface plugin/dsh-composer-beam`（已同步）
> 版本状态：`package.json` 保持 `1.5.5`，未触碰已发布版本与 tag。

---

## 本轮改动总览

### 1. 光晕与「进入思考」动效打磨（`client.js`、`site/beam.css`、`site/style.css`）
- **双向对称包抄合拢**：空闲 ↔ 忙碌的描边遮罩改为从发送键（`--origin`）向顺/逆时针双向对称张开、带柔和羽化前缘并在对角合拢（收回时反向裂开归位）；光晕层保持 `mask-image: none`，避免外光晕被 border-box 裁切。
- **思考态呼吸与立体质感**：
  - 忙碌光晕改为连续平滑的 `dsh-beam-think-breathe`（3.2s 呼吸脉动，无两段衔接停顿）；
  - 忙碌描边进入时叠加 640ms `dsh-beam-edge-spark` 点亮微芒；
  - 输入框卡片新增 1px 顶缘玻璃高光线（深色 `rgba(255,255,255,0.11)`，浅色 `0.72`）与忙碌态中性微浮起阴影（百搭所有配色不串色）；
  - 聚焦输入框（`:focus-within`）时光晕增益同步轻柔唤醒（深色 `1.7 → 1.95`，浅色 `1.2 → 1.38`）。
- **光晕层次收敛**：模糊下限 `max(4px, ...)` 防止小长度变硬边；收紧内光晕 `0.38`、外光晕 `0.36` / `opacity: 0.52`；浅色主题光晕增益收至 `1.2`。

### 2. 完成 / 出错双态反馈升级（`client.js`、`site/beam.css`）
- **完成绿光**：专属 `dsh-beam-feedback-settle`（亮起 → 停驻半拍 → 轻柔消散）+ 整圈翡翠青绿与玉白高光渐变 + 双层柔光晕 + `cubic-bezier(0.22, 1, 0.36, 1)` 缓出旋转。
- **出错红光**：整圈绯红珊瑚高光渐变 + 双层柔光晕 + 顺滑缓出双脉冲（1450ms）。

### 3. 设置页精简与可见性收口（`client.js`）
- **信息层级精简**：主区域保留高频 4 项（输入框流光总开关、外观预设、空闲/忙碌配色、动效风格），将「光晕与毛玻璃」与「主题码、性能与备份」收进两段默认折叠的 `<details class="dsh-beam-settings-group">` 分组，不删减任何功能。
- **不可用项隐藏（遵循 `AGENTS.md`）**：光晕强度为 `0` 时隐藏光晕调节方式与几何滑条；输入框流光与已发送消息流光同时关闭时隐藏「按模型联动配色」。

### 4. 输入框底栏排版微调（`client.js`、`tests/settings-render.test.mjs`、`tests/effort-preview-contract.test.mjs`）
- 放宽底栏内边距（`4px 10px 8px`）与列间距（`8px`），放宽推理强度入口内部间距（`gap: 4px; padding: 0 5px`），保持无胶囊底框的清爽外观。

### 5. 在线试色台增强（`site/index.html`、`site/style.css`、`site/app.js`、`tests/site-gallery.test.mjs`）
- 预览区新增「深色 / 浅色」画布切换；
- 主题码导入框同步支持粘贴完整 `#theme=` 分享链接（含 URL 编码与前后文字）；
- 补齐对应回归测试断言。

---

## 验证状态
- 完整 `npm test`（含 `SETTINGS_RENDER_OK` ×2、`SIM_OK`、`SIM_REDUCED_MOTION_OK`、`SIM_COMET_OK`、`EFFORT_INTERACTIONS_OK`、`EFFORT_PREVIEW_CONTRACT_OK`、`MESSAGE_MARQUEE_CONTRACT_OK`、`THEME_CODE_OK`、`SITE_IMAGE_PALETTE_OK`、`SITE_GALLERY_OK`）全部通过。
