# Gemini 改动同步（未发布 / main 工作区）

> 更新时间：2026-12-26 12:51（Asia/Shanghai）
> 源码仓库：`D:/interface plugin/github-repo`（基于 `9d97ff2`，尚未 commit / push）
> 本地 DSH 开发副本：`D:/interface plugin/dsh-composer-beam`（已通过 `release-followup.mjs --no-network` 同步）
> 版本状态：`package.json` 保持 `1.5.5`，未触碰已发布版本与 tag。

---

## 改动总览

共改动 7 个文件（含 `CHANGELOG.md` 与测试），涵盖**光晕视觉打磨**、**设置页可见性收口**与**在线试色台增强**：

### 1. 空闲 ↔ 忙碌衔接动画重构 + 光晕质感收敛（插件本体 + 试色台镜像）
- **文件**：`client.js`、`site/beam.css`、`site/style.css`
- **改动**：
  - **「进入思考」完整情绪闭环**：空闲→忙碌采用从发送按钮（`--origin`）双向对称包抄合拢（羽化前缘 + 光晕同步互补遮罩），叠加 `dsh-beam-think-enter`（520ms 先微收聚焦再轻亮合拢）并无缝衔接 `dsh-beam-think-breathe`（3.6s 缓慢深思呼吸脉动）；低动态 / 低性能模式下自动停用呼吸动画。
  - **完成 / 出错反馈质感统一升级**：`success` 使用专属 `dsh-beam-feedback-settle`（亮起 → 停驻半拍 → 轻柔消散）+ 整圈翡翠青绿高光渐变 + 双层柔光晕；`error` 同步改为整圈绯红珊瑚高光渐变 + 双层柔光晕 + 顺滑缓出双脉冲（两者均采用 `cubic-bezier(0.22, 1, 0.36, 1)` 缓出旋转）。
  - **模糊柔和下限**：`--dsh-beam-glow-blur` 从 `calc((fx + fy) / 2 * 0.28)` 调整为 `max(4px, calc((fx + fy) / 2 * 0.34))`，避免「光晕长度」调得很小时退化成生硬粗彩边。
  - **收紧内外光晕层次（改善流动散乱感）**：
    - 内光晕 `::before` 环宽系数：`0.45` → `0.38`，更紧贴流光主环、减少向文字区溢出；
    - 外光晕 `::after` 外扩系数：`0.45` → `0.36`，不透明度：`0.7` → `0.52`，减轻大光晕时四角偏尖，形成「主环亮核 → 柔和外散」的克制层次，并保持与 4 种动效的相位锁定。
  - **浅色主题增益收轻**：新增 `body:not([data-ds-dark-theme]) [data-dsh-composer-beam] > .dsh-beam-glow { --dsh-beam-glow-gain: 1.2; }`（深色保持 `1.7`），白底观感更干净；`site/style.css` 浅色画布同步应用。

### 2. 设置页可见性巡检收口（遵循 `AGENTS.md`）
- **文件**：`client.js`
- **改动**：
  - **光晕强度为 `0` 时隐藏几何控件**：当 `composerBeam` 开启但 `glowStrength <= 0` 时，隐藏「光晕调节方式（合并 / 分别）」及光晕大小 / 长度滑条；将强度拉回 `> 0` 自动恢复。
  - **「按模型联动配色」对齐流光开关**：显示条件从 `customMode && idleColors.length === 0` 收紧为 `(composerBeam || messageMarquee) && customMode && idleColors.length === 0`，与「动效风格」保持一致（两项流光均关闭时自动隐藏）。

### 3. 在线试色台增强（`site/`）
- **文件**：`site/index.html`、`site/style.css`、`site/app.js`、`tests/site-gallery.test.mjs`
- **改动**：
  - **预览区新增「深色 / 浅色」画布切换**：在预览顶栏「空闲 / 忙碌」旁增加「深色 / 浅色」分段按钮，切换 `.composer-stage.theme-light` 浅色画布，方便浅色主题用户直接查看流光、光晕与毛玻璃效果。
  - **导入框支持完整 `#theme=` 分享链接**：`site/app.js` 的 `decodeThemeCode` 与插件本体 `66b6c6b` 对齐，支持直接粘贴带 `#theme=` 的完整 URL（含 URL 编码与前后聊天文字），并更新导入区文案。
  - **测试补全**：在 `tests/site-gallery.test.mjs` 新增深浅画布切换与完整分享链接导入的回归断言。

### 4. 更新日志
- **文件**：`CHANGELOG.md`
- **改动**：在顶部 `## 未发布（main）` 下补充了上述 3 项用户可见改动。

---

## 验证状态

已运行完整 `npm test`（DSH 内置 Node），全部通过：
- `SETTINGS_RENDER_OK` ×2（默认 + reduced-motion）
- `SIM_OK` / `SIM_REDUCED_MOTION_OK` / `SIM_COMET_OK`
- `EFFORT_INTERACTIONS_OK` / `EFFORT_PREVIEW_CONTRACT_OK`
- `MESSAGE_MARQUEE_CONTRACT_OK`
- `THEME_CODE_OK`
- `SITE_IMAGE_PALETTE_OK`
- `SITE_GALLERY_OK`（含 `stageTheme: true`, `importShareLink: true`）

## 下一步建议
- 在 DSH 中重载插件，确认深色 / 浅色主题下新光晕的流动收敛效果与设置页可见性；
- 确认满意后可由任意一方 `git commit` 并推送到 `main`（不要 bump 版本号，除非明确决定发 `1.5.6`）。
