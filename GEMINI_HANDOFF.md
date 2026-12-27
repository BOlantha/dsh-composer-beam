# dsh-composer-beam × Gemini 交接

> 最后更新：2026-12-26 12:35（Asia/Shanghai）
> 源码仓库：D:/interface plugin/github-repo
> 当前 main：66b6c6b（已推送，工作区干净）
> 最新已发布：v1.5.5（tag v1.5.5 → a2f823d，npm latest = 1.5.5）
> v1.5.5 之后 main 上已有未发布改动，见下方“最近改动”。

## 0. 给 Gemini 的话

先读本交接，再读 README.md、AGENTS.md，以及 CHANGELOG.md 顶部的“未发布（main）”。
这是一个真实发布中的 DSH 插件，不是 demo。请保留现有实现和用户已接受的界面决策：小步改、跑测试、更新未发布 changelog、再汇报，不要回退未确认的改动。
用户说“整个插件”时指 DSH 插件本体（client.js / index.js / 设置页），不包括 site/ 试色台；最近特意强调过两者区别。

## 1. 项目是干什么的

dsh-composer-beam 是给 DeepSeek Harness（DSH）Web UI 增加流光边框与推理强度面板的纯前端插件。

- 给 composer 输入框画会呼吸 / 旋转的流光、光晕、毛玻璃；输入框流光默认关闭。
- 给已发送的用户消息气泡画同相位跑马灯环。
- 把推理强度做成可拖拽的 Canvas 星轨面板（EffortPanel，悬停预览、松手回弹）。
- 推理档位着色、模型 logo / 活动提示 / 待办 / 任务条装饰。
- 设置页：外观预设、颜色、光晕、毛玻璃、低动态 / 低性能、按模型联动、设置备份、自定义预设、主题码导入导出。
- site/ 是纯静态在线试色台（GitHub Pages）：调参、主题码 / 分享链接、从本地图片取色。

边界：纯 Web UI，不注册工具或服务，不发起网络请求，没有遥测，没有构建步骤。
常用地址：GitHub https://github.com/BOlantha/dsh-composer-beam ；npm https://www.npmjs.com/package/dsh-composer-beam ；试色台 https://bolantha.github.io/dsh-composer-beam/ 。

## 2. 环境和仓库地图

- Windows；源码仓库 D:/interface plugin/github-repo。
- 本地 DSH 开发副本 D:/interface plugin/dsh-composer-beam，desktop profile 通过 link: 指向它；改完源码要同步并重载 DSH。
- 当前安装的 DSH 约 0.3.0-rc.5。
- D:/interface plugin/tools、backups/ 里是调试截图、临时脚本、备份，不是源码；不要当成交付物。
- 根目录忽略了几个本地 .tgz 发布包，不要误提交。

| 路径 | 作用 |
| --- | --- |
| index.js | 宿主半端，约 50 行：schemastery Config、所有 volatile 字段；apply 只注册 settings auto:false。新增配置先加这里。 |
| client.js | 插件主体，约 6063 行、无构建：插槽注册、注入 CSS、DOM 装饰、设置页、主题码 codec、动画、优化、中英字典。 |
| site/ | 纯静态试色台：index.html、app.js、style.css、beam.css、palette.js。beam.css 是插件视觉 CSS 的镜像，改视觉规则时通常要同步核对。 |
| tests/ | 手写轻量 DOM/React fixture 测试（无 jsdom）：theme-code、site-gallery、site-image、settings-render、simulate-client 等。 |
| scripts/ | release.mjs、release-followup.mjs。 |
| README.md | 功能、设置、兼容性、安装说明、截图。 |
| CHANGELOG.md | 顶部当前是未发布（main），下面是 1.5.5 等历史版本。 |
| AGENTS.md | 用户界面约定，尤其“不可用设置直接隐藏，不要放灰色禁用态”。 |
| RELEASING.md | 正式发版 / 发版后收尾 / 市场更新的官方步骤。 |
| dsh-market-catalog.json、locale/*.json | 市场 / 插件描述元数据。 |
| .github/workflows/ | ci.yml、pages.yml、release.yml。 |

平时小改：源码仓库改 → 测试 → commit → push main（CI 自动跑）；site/ 改动会触发 Pages。
同步本地 DSH 副本：运行 node scripts/release-followup.mjs --no-network 。gh 检查在沙箱里偶尔 EPERM，但不影响文件同步。
正式发版看 RELEASING.md；node scripts/release.mjs x.y.z 会改 package/README/CHANGELOG/catalog、测试、commit 并打 vx.y.z tag。用户没有明确说发版时不要 bump 版本或发 npm。
发布 tag 后 GitHub Release workflow 通过 Trusted Publishing 发 npm 并产 tarball；不要用失效的本机 npm token 手动发布。
Git push 偶尔 Connection reset，需要重试。lead 用过显式 token URL 加 -c credential.helper= 和 HTTP/1.1 成功推送；gh CLI 在 D:/interface plugin/tools/gh/bin/gh.exe，GH_CONFIG_DIR=D:/interface plugin/tools/gh-config。

## 3. 关键实现概念（动代码前先懂）

### DSH 槽位
- conversation.input.overlay：ComposerBeam 组件，id dsh-composer-beam，order 100；自行 DOM 注入光束节点并同步状态。
- conversation.input.right：EffortPanel，id dsh-composer-beam-effort，order 30。
- conversation.input.right：ActivityHint，id dsh-composer-beam-activity-hint，order 20。
- settings.section：SettingsSection，id dsh-composer-beam，order 80。

rc.5 兼容坑：voice input 占用 conversation.input.activity 单槽，所以 EffortPanel 迁到 input.right；它在 standardControls 里靠 CSS order:50 排到模型选择器之后。已知未解决：DOM / 键盘 Tab 顺序仍是推理强度在模型前，视觉却是模型→推理强度。别误删 order 规则；彻底修需要宿主给模型后的 list slot。

### 状态 / 推理颜色 / 动效
- 设置走 configForms；很多设置用 pendingStore + 写入 token 乐观更新，处理快速连点、旧快照回滚。改保存逻辑要慎重；这块缺直接单测，是加固候选。
- colorMode 有 custom 或 thinking。thinking 模式下推理档位色只染空闲环；忙碌环用自己配色（自定义 / 预设 / 默认蓝紫）。不要再把忙碌也染成 efforthue。
- EFFORT_HUES：low #34d399、medium #60a5fa、high #a78bfa、xhigh #f59e0b、max #fb7185（另有 off/default 灰色）。EffortPanel 会把 --dsh-beam-thinking-hue 写到 beam 与消息气泡。
- MOTION_STYLES：classic / comet / twin / rainbow。设置页动效控件有 4 项；site 按钮也支持。

### 主题码 v1
字段：v、n、i（idle 色数组）、b（busy 色数组）、a（glow/glass）、m（thinking/custom）、s（classic/comet 旧值）、x（twin/rainbow 扩展）。解析器在 client.js 的 theme-code:begin 到 theme-code:end 之间；测试会抽这段执行，保留 markers。
兼容策略：新动效编码时 s 保持旧版可读（twin→comet、rainbow→classic），x 放新值；新版解析器优先 x。不要破坏。
2026-12-26 新增：插件主题码导入框也接受完整分享链接（含 percent-encoded #theme=...），例如 https://bolantha.github.io/dsh-composer-beam/#theme=dsh-beam%3Av1%3A...；也允许链接前后有聊天文字；非法链接仍拒绝。commit 66b6c6b，测试在 tests/theme-code.test.mjs。
site 的 copyThemeLink 对 code 做 encodeURIComponent；插件 parseThemeCode 先找原串，没有再解析 #theme= 的 decodeURIComponent 内容。

### 设置页 UI 约定
先读 AGENTS.md：不可用设置直接隐藏，不要灰色禁用（全局只读等可保留 disabled）。设置 UI 很多 tr(...) 的 zh/en 文案；改文案要中英同步并尽量补 tests。改设置相关逻辑后跑完整 scripts.test。

## 4. 最近改动（接手前已经发生的）

### 已发布 v1.5.5（a2f823d，tag v1.5.5）
包含 PR #7 与之后的 review 修复：
- 输入框流光总开关真正生效（隐藏规则移出 prefers-reduced-motion）；关闭时 opacity:.002 预热，首次开启不卡顿。
- pending store 改为 token 独立确认，修快速连点回弹。
- 推理档位色只染空闲环；忙碌用自己配色。
- 新动效 twin / rainbow；新“七彩”预设（colorMode:thinking + 7 色 busy）；内置预设 6 套。
- DSH 0.3.0-rc.5 适配：EffortPanel 迁到 conversation.input.right；模型菜单导航 cell 不再误禁。
- 设置页状态反馈试播等。
发布时 npm latest=1.5.5，GitHub Release + 两个 tarball（4,362,211 字节）成功。

### v1.5.5 之后（未发布，main 顶部）
- a0c0fce 试色台从本地图片取色（site/palette.js、tests/site-image.test.mjs；纯 Canvas 本地取色不上传；空闲 2 色 / 忙碌 6 色；灰度拒绝）。
- 6560dfe 试色台点“瀑布彩虹 / 七彩”若当前是空闲预览，toast 提示切到忙碌。
- 9e06ab8 8 张 CURATED THEMES 从编辑器下方挪到编辑器上方（intro 之后、studio 之前），并加 page-order 测试断言。
- b9dd59d 平衡布局：把主题名称 / 复制分享 / 主题码 / 导入从右栏拆成全宽 theme-share 卡片；studio align-items:stretch，preview-panel flex、composer-stage flex:1；修右侧很长、左侧下方大块空白。小屏 theme-share 单列。
- 12b42ae 试色台推理等级色相预览：thinking 模式显示 Low/Medium/High/XHigh/Max 档位，空闲环与“推理 High” chip 动态跟随 hue；忙碌仍自己配色；不写入主题码。
- b9e3b39 收紧推理档位胶囊尺寸，Max 不再单独换行。
- 66b6c6b 插件主题码导入接受试色台分享链接；zh/en hint 和 placeholder 同步更新。
- 早先 review 修复：35168bb 恢复 CHANGELOG 未发布（main）、README 验证 rc5、site preset-grid；8c999fd / d7fd9b4 旧版主题码 s/x 兼容、site thinkingMode 与隐藏空闲行等。

当前 package.json 仍是 1.5.5；CHANGELOG 顶部是未发布（main）。下次发版自然应 1.5.6（不要擅自 bump）。

### 已交付 site 结构
- 页面顺序：intro → CURATED gallery（8 cards）→ studio（preview/control）→ theme-share 通栏 → howto → footnote。
- studio 两栏等高；preview-panel flex column，composer-stage flex:1；theme-share 是 studio 的 grid-column:1/-1 子元素，含 share-controls / share-code 两列；小屏 grid-template-columns:1fr。
- preset-grid 宽屏 6 列，≤560px 3 列。
- app.js 有 state、paint/sync、theme codec、readImagePalette、renderEffortChoices 等。

## 5. 测试和验证

最后一次完整测试通过（66b6c6b 附近）：SETTINGS_RENDER_OK x2、SIM_OK、SIM_REDUCED_MOTION_OK、SIM_COMET_OK、EFFORT_INTERACTIONS_OK、EFFORT_PREVIEW_CONTRACT_OK、MESSAGE_MARQUEE_CONTRACT_OK、THEME_CODE_OK、SITE_IMAGE_PALETTE_OK、SITE_GALLERY_OK。

PowerShell（用 DSH 自带 Node，系统 PATH 不一定有 node/npm）：
~~~powershell
$env:PATH='C:/Users/Administrator/AppData/Local/Programs/DeepSeek Harness/resources/runtime/primary-runtime/dependencies/node/bin;'+$env:PATH
$pkg = Get-Content 'D:/interface plugin/github-repo/package.json' -Raw | ConvertFrom-Json
cmd.exe /d /s /c $pkg.scripts.test
~~~

单测：node tests/theme-code.test.mjs、node tests/site-gallery.test.mjs、node tests/site-image.test.mjs；site/app.js 与 palette.js 的 node --check 已在 test 脚本里。
当前 main 最后 CI（66b6c6b）通过；最新 site 的 Pages 部署来自 b9e3b39，正常。
真实验证过：Edge 新窗口看 site 布局、七彩 / 瀑布彩虹 / 切忙碌、上传测试 PNG、切 Low 档色相；测试窗口已关。
浏览器有缓存时，改 site/app.js 后要 Ctrl+F5 硬刷新才能看到；仅 URL 加 query 不一定刷到 JS。

## 6. 已知遗留 / 可继续打磨（不是必须）

- rc.5 EffortPanel 视觉顺序与 Tab 顺序不一致（见上文）；需宿主提供模型选择器后的 list slot 或复杂方案，不要盲目改。
- pendingStore token 快速连点 / 延迟快照只有实际回归，无仓库内直接单测；可补。
- 旧版 DSH（0.2.x / 0.3.0-rc.4 等）未真正实测；README / engines 声明范围较宽。
- 2026-12-26 凌晨 DSH 偶发启动慢：调查约 0.4s 的 plugin apply gap 有几次变成约 17s；用户说先别急当没发生，目前搁置。不要主动重新打开。
- README 截图 / 演示 GIF 可能较旧（未必有最新六预设 / 四动效 / 状态测试）；更新需真实截图，不要伪造。
- site 的 thinking 档位只是预览：档位不写入主题码；site 不能写回 DSH effort 设置。
- 测试是手写 fixture / 轻量 Node DOM stub；能覆盖逻辑但不等同真实 DSH/Electron；UI 改动仍应在真实 Edge/DSH 验。

## 7. 和 lead 协作

- 接手先跑 git status --short --branch、git log -5 --oneline --decorate。
- 分工前先说准备碰哪一块（plugin client vs site/ vs release），避免和 lead 同时改同一文件。
- 改完：更新 CHANGELOG 顶部未发布条目（用户可见变化）、跑完整测试 / CI、小步 commit。不要 force push / rebase 已推送提交，不要反转已有 review 决定。
- 用户说话简短，喜欢我们直接动手加简短中文汇报；发版、回滚、大规模改动前要确认。公开版本前一定问，不要擅自 bump 版本。
- 不改用户正在用的窗口；测试 site 可在新 Edge 窗口，测试完关闭。
- 不把临时文件 / tools 调试脚本 / tgz 当源码提交；提交前看 git diff --stat。

## 8. 快速状态卡

- 项目：dsh-composer-beam，纯前端 DSH 插件 + 静态试色台
- 源码：D:/interface plugin/github-repo（main = 66b6c6b，clean）
- 最新发布：1.5.5 @ a2f823d（npm latest 1.5.5）
- 未发布内容：site 图片取色 / 布局整理 / effort hue preview + 插件 theme import full-link 支持
- 下一版本：未 bump（如果发，很可能是 1.5.6）
- 最该读：AGENTS.md、README.md、CHANGELOG.md 顶、RELEASING.md
