<div align="center">

# dsh-composer-beam

给 DeepSeek Harness 的输入框加一圈会呼吸的流光。空闲蓝、忙碌蓝紫扫入，推理强度、待处理事项和任务进度也各有光效。

[![npm version](https://img.shields.io/npm/v/dsh-composer-beam?style=flat-square&label=version&color=4D6BFE)](https://www.npmjs.com/package/dsh-composer-beam)
[![DSH Plugin Market](https://img.shields.io/badge/DSH%20Plugin%20Market-listed-0EA5E9?style=flat-square)](https://awesome-dsh-plugin.com/p/BOlantha/dsh-composer-beam/)
[![License](https://img.shields.io/badge/license-GPL--3.0--or--later-blue?style=flat-square)](LICENSE)
[![CI](https://github.com/BOlantha/dsh-composer-beam/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/BOlantha/dsh-composer-beam/actions/workflows/ci.yml)
[![npm downloads](https://img.shields.io/npm/dm/dsh-composer-beam?style=flat-square&label=npm%20downloads&color=F59E0B)](https://www.npmjs.com/package/dsh-composer-beam)

[在线试玩](https://bolantha.github.io/dsh-composer-beam/) · [安装](#安装) · [功能](#功能) · [设置](#设置) · [兼容与边界](#兼容与边界) · [常见问题](#常见问题) · [更新日志](CHANGELOG.md)

<br />

<img src="assets/demo-motion-v2.gif" alt="dsh-composer-beam 真实动态演示：空闲蓝、忙碌蓝紫与推理强度面板（描边旋转）" width="900" />

<sub>真实界面截图 + 插件实际流光 CSS 的 9 秒循环动效 · 空闲 → 忙碌 → 推理强度面板</sub>

**当前版本：v1.5.5 · DSH Web UI 插件 · GPL-3.0-or-later · 纯前端 · 不联网 / 无遥测**

```sh
dsh plugin add dsh-composer-beam
```

<sub><strong>输入框流光默认关闭</strong>：安装后到「设置 → 输入框流光描边」打开「输入框流光」。</sub>

</div>

---

## 功能

- **输入框流光**：空闲蓝色慢环，模型工作时蓝紫扫入，结束后反向收回。
- **动效风格**：经典整圈流光、彗星（单段带拖尾的亮弧）、双星（两段对称拖尾亮弧）或瀑布彩虹（彩虹色带从左向右流动）；同时作用于已发送消息的跑马灯。
- **推理强度面板**：可拖拽的星轨滑轨，支持悬停预览、滚轮、键盘和 `Shift + 点击`；松手才提交。
- **六套外观 + 自定义预设**：默认 / 极光 / 雾蓝 / 暮紫 / 暗夜 / 七彩一键套用；其中「七彩」专用于空闲跟随推理等级颜色（空闲用档位色相，忙碌用七色彩虹），套用时自动切到「推理等级颜色」模式。支持自定义 1–7 色、毛玻璃、光晕，并保存最多 8 套预设。
- **已发送消息流光**：用户气泡也有同状态、同配色、同相位的跑马灯描边，可独立开关（默认开启）。
- **其它细节**：模型 Logo、待处理卡片琥珀流光、活动提示胶囊、任务条扫光、设置导入导出。
- **主题码与分享链接**：把当前外观压成一段 `dsh-beam:v1:…` 主题码发给朋友，或粘贴导入为预设并应用；试色台也能生成 `#theme=…` 分享链接，打开即还原。插件设置的主题码导入框现在也能直接粘贴整条 `#theme=` 分享链接。
- **在线试色台**：不安装也能在 [网页里试色](https://bolantha.github.io/dsh-composer-beam/)：8 套精选主题、颜色、光晕、毛玻璃与动效实时预览，复制主题码或分享链接；还能上传一张图片，在本地提取主色生成自定义主题（图片不会上传），在「推理等级颜色」模式下切换 Low–Max 档位查看对应的空闲环色相，以及点「完成 / 出错」预览两种结束反馈。
- **结束反馈**：开启输入框流光后，一轮工作正常完成会闪一圈绿色流光，出现错误会闪玫红色流光；设置页可直接点按钮试播两种反馈。
- **性能与适配**：低动态 / 低性能模式、系统减弱动态效果、`forced-colors` 高对比度；活动提示按布局事件更新而非逐帧轮询；纯 Web UI，无网络请求、无遥测。

<img src="assets/preset-gallery-v2.png" alt="五套内置外观：默认、极光、雾蓝、暮紫、暗夜" width="920" />

<sub>内置外观预设配色示意（截图为默认、极光、雾蓝、暮紫、暗夜五套基础款；设置页另有新增的「七彩」）。</sub>

## 安装

**v1.5.5** 已发布到 GitHub Release 和 npm。

```sh
dsh plugin add dsh-composer-beam
```

- 指定版本：`dsh plugin add dsh-composer-beam@1.5.5`
- GitHub Release 安装：`dsh plugin add https://github.com/BOlantha/dsh-composer-beam/releases/download/v1.5.5/dsh-composer-beam-1.5.5.tgz`
- 最新开发版：`dsh plugin add github:BOlantha/dsh-composer-beam`

## 设置

打开 **设置 → 输入框流光描边**。

| 设置 | 作用 |
| --- | --- |
| 输入框流光 | **默认关闭**；开启后才显示输入框描边与光晕，光晕控件也会随之显示 |
| 空闲边框颜色 | 跟随推理等级颜色（仅空闲描边跟随档位色相，忙碌沿用自身配色），或自定义空闲 / 忙碌各 1–7 色 |
| 外观预设 | 6 套内置（默认 / 极光 / 雾蓝 / 暮紫 / 暗夜 / 七彩）+ 最多 8 套自定义，支持管理、导入导出 |
| 动效风格 | 经典整圈 / 彗星单弧 / 双星对向双弧 / 瀑布彩虹（色带从左向右流动） |
| 光晕 | 强度 0–1；大小与长度可合并或分别调节 |
| 毛玻璃 | 不透明度、模糊强度、饱和度 |
| 低动态 / 低性能 | 停掉动画，或降低模糊与外发光开销 |
| 已发送消息的流光 | 独立开关，**默认开启** |
| 主题码 | 复制当前外观给朋友；粘贴主题码导入为预设并立即应用；包含动效风格 |
| 设置备份 | JSON 导入 / 导出；恢复默认后约 8 秒内可撤销 |

## 兼容与边界

- 支持 DSH Web UI `0.2.3-alpha.4+`（0.2.x）与 `0.3.0-rc.2+`，当前在 `0.3.0-rc.5` 验证。
- 使用宿主主题变量与圆角；卸载时清理注入的样式与属性。
- 纯 Web UI：不注册工具或服务、不发起网络请求、不上传数据。
- 旧版布尔 `glow` 开关仍兼容。
- 双星 / 瀑布彩虹主题码使用兼容字段：1.5.4 会分别降级为彗星 / 经典显示；更早版本不识别动效字段，只载入配色与光效。新版客户端恢复完整动效。

## 开发

```sh
npm test
```

CI 在 Node 22 / 24 上运行。发版使用 `node scripts/release.mjs <版本号>`，支持 `--dry-run`、`--no-push` 与 `--prerelease`；详见 [scripts/release.mjs](scripts/release.mjs)。

发版后运行 `node scripts/release-followup.mjs` 同步本地开发副本，并检查 npm / GitHub Release / 市场状态；完整步骤见 [RELEASING.md](RELEASING.md)。

## 常见问题

**安装后没有流光？** 输入框流光默认关闭，请到设置页打开「输入框流光」。

**看不到扫入 / 收回动画？** 系统开启了“减弱动态效果”，或插件开启了“低动态模式”。

**从市场安装报 `VERIFY_LEAF_SIGNATURE`？** 通常是本地 GitHub 加速器替换了 HTTPS 证书；临时关闭后重试，或下载 Release 的 tgz 本地安装。

## 许可证

本项目以 [GNU GPL v3.0 or later](LICENSE) 发布；此前的发行版本仍按 MIT 发布。第三方归属与许可见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

模型标志来自 @lobehub/icons（MIT）与 simple-icons（CC0，Gemini）。

本项目授权 [DSH Plugin](https://dsh-plugin.org/) 收录本仓库并展示插件信息。

This project authorizes [DSH Plugin](https://dsh-plugin.org/) to list this repository and display its plugin information.
