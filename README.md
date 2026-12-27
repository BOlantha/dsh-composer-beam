<div align="center">

# ✨ dsh-composer-beam

### 给 DeepSeek Harness 装上一圈会呼吸的流光

<sub>空闲沉静、忙碌点燃、深思渐进；集五种动效引擎、拖图取色、液态玻璃与推理星轨于一体的纯前端 Web UI 插件。</sub>

<br />

[![npm version](https://img.shields.io/npm/v/dsh-composer-beam?style=flat-square&label=version&color=4D6BFE)](https://www.npmjs.com/package/dsh-composer-beam)
[![DSH Plugin Market](https://img.shields.io/badge/DSH%20Plugin%20Market-listed-0EA5E9?style=flat-square)](https://awesome-dsh-plugin.com/p/BOlantha/dsh-composer-beam/)
[![CI](https://github.com/BOlantha/dsh-composer-beam/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/BOlantha/dsh-composer-beam/actions/workflows/ci.yml)
[![npm downloads](https://img.shields.io/npm/dm/dsh-composer-beam?style=flat-square&label=downloads&color=F59E0B)](https://www.npmjs.com/package/dsh-composer-beam)
[![License](https://img.shields.io/badge/license-GPL--3.0--or--later-6366F1?style=flat-square)](LICENSE)
[![Zero Telemetry](https://img.shields.io/badge/telemetry-none-10B981?style=flat-square)](#兼容与隐私边界)

<br />

[🌐 在线试色台](https://bolantha.github.io/dsh-composer-beam/) · [✨ 核心亮点](#核心亮点) · [🎨 动效与状态](#动效与状态) · [🚀 快速安装](#快速安装) · [⚙️ 设置速查](#设置速查) · [❓ 常见问题](#常见问题) · [📝 更新日志](CHANGELOG.md)

<br />

<img src="assets/demo-motion-v2.gif" alt="dsh-composer-beam 真实动态演示：空闲蓝、忙碌蓝紫与推理强度面板（描边旋转）" width="900" />

<sub>真实 DSH 界面截图 + 插件实装流光 CSS 录制的 9 秒循环演示 · 空闲 → 忙碌 → 推理强度星轨面板</sub>

<br />

**当前版本：v1.6.1 · DSH Web UI 插件 · GPL-3.0-or-later · 纯前端 · 不联网 / 无遥测**

</div>

```sh
dsh plugin add dsh-composer-beam
```

> [!TIP]
> **输入框流光默认关闭**：安装后请前往 **「设置 → 输入框流光描边」** 开启 **「输入框流光」**，顶部预览栏支持毛玻璃吸顶常驻，边调边看。

---

## 核心亮点

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>🌊 五种动效引擎</h3>
      支持 <b>经典整圈</b>、<b>彗星单弧</b>、<b>双星对向</b>、<b>瀑布彩虹</b> 与全新 <b>极光流体（Aurora）</b>，无断层渐变与独立漂移节奏，并同步作用于已发送消息的跑马灯描边。
    </td>
    <td width="50%" valign="top">
      <h3>⚡ 全链路触感微交互</h3>
      发送 <b>0ms 抢跑点燃</b>、按钮悬停预热、零频闪打字微律动、粘贴微闪、<b>窗口失焦自动休眠省电</b>，以及持续思考 15s / 40s 后的<b>深度思考渐进呼吸</b>。
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>🖼️ 拖图取色 · 灵感盲盒 · 画廊</h3>
      在设置页直接点击或<b>拖入壁纸/图片</b>，本地 Canvas 实时提取专属空闲 + 忙碌配色；内置 <b>🎲 灵感配色</b> 和谐随机生成器与 <b>8 套精选主题画廊</b>，支持保存最多 8 套自定义预设。
    </td>
    <td width="50%" valign="top">
      <h3>🧊 液态玻璃与吸顶沉浸预览</h3>
      输入框与推理强度面板统一 1px 玻璃顶缘高光（深/浅主题自适应），毛玻璃不透明度、模糊与饱和度自由调节；设置页顶部预览栏自动<b>毛玻璃吸顶常驻</b>，滚动调参所见即所得。
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>🪐 推理强度星轨 & 模型联动</h3>
      可拖拽的星轨滑轨，支持悬停实时预览、滚轮、键盘与 <code>Shift + 点击</code>（松手提交）；支持空闲色跟随推理档位、按模型自动联动色相，以及可选的<b>昼夜氛围色温</b>。
    </td>
    <td width="50%" valign="top">
      <h3>🔗 主题码与在线试色台</h3>
      一键将当前配色、光晕、毛玻璃与动效压成 <code>dsh-beam:v1:…</code> 主题码，或直接粘贴 <a href="https://bolantha.github.io/dsh-composer-beam/">在线试色台</a> 的完整 <code>#theme=…</code> 分享链接一键还原。
    </td>
  </tr>
</table>

---

## 动效与状态

<div align="center">
  <img src="assets/preset-gallery-v2.png" alt="内置外观预设配色示意：默认、极光、雾蓝、暮紫、暗夜" width="920" />
  <br />
  <sub>内置基础预设示意（设置页另含「七彩」推理色专属预设，以及可折叠展开的 8 套精选主题画廊）</sub>
</div>

<br />

### 五种动效风格

| 风格 | 视觉特征 | 适用场景 |
| --- | --- | --- |
| **经典** (`classic`) | 整圈连续渐变旋转，柔和稳定 | 日常耐看、全配色通吃 |
| **彗星** (`comet`) | 单段高亮弧线带自然衰减拖尾 | 科技感、低干扰聚焦 |
| **双星** (`twin`) | 两段对称 180° 拖尾亮弧同步巡航 | 平衡对称、节奏感强 |
| **瀑布彩虹** (`rainbow`) | 多色彩虹色带自左向右平滑流动 | 搭配「七彩」预设或鲜艳色板 |
| **极光流体** (`aurora`) | 300% 宽幅连续色带缓慢有机往复漂移 | 柔和氛围感、无机械旋转感 |

### 生命周期光效反馈

| 状态 | 表现 |
| --- | --- |
| **空闲 & 输入** | 柔和主环慢速流转；打字时平滑微亮（停手 `220ms` 利落回落），粘贴瞬间触发清亮微闪，悬停发送键轻微预热 |
| **发送 & 思考中** | 按回车或点击发送 `0ms` 抢跑从按钮双向包抄合拢；持续思考超过 **15s / 40s** 自动切入更沉稳深厚的二阶呼吸 |
| **完成 / 出错** | 正常结束流过一圈翡翠绿光落定；出错时平滑单峰亮起玫红提示（不闪眼），设置页支持随时试播 |
| **窗口失焦** | 切去其他软件或最小化时，空闲流光平滑降暗并暂停三层旋转动画省电；切回 DSH 瞬间柔和唤醒 |

---

## 快速安装

**v1.6.1** 已发布到 GitHub Release 和 npm。

```sh
# 推荐：从 npm 安装最新版
dsh plugin add dsh-composer-beam
```

<details>
<summary>其他安装方式（指定版本 / GitHub Release 离线包 / 开发版）</summary>

- **指定版本**：
  ```sh
  dsh plugin add dsh-composer-beam@1.6.1
  ```
- **GitHub Release 离线包**：
  ```sh
  dsh plugin add https://github.com/BOlantha/dsh-composer-beam/releases/download/v1.6.1/dsh-composer-beam-1.6.1.tgz
  ```
- **最新开发版（`main` 分支）**：
  ```sh
  dsh plugin add github:BOlantha/dsh-composer-beam
  ```

</details>

---

## 设置速查

打开 **设置 → 输入框流光描边**，顶部预览区会随页面滚动自动吸顶常驻。

| 分组 | 设置项 | 说明 |
| --- | --- | --- |
| **核心外观** | 输入框流光 | **默认关闭**；开启后显示输入框描边与光晕（不影响毛玻璃、推理面板与消息流光） |
| **核心外观** | 外观预设 / 🎲 灵感配色 / 🖼️ 拖图取色 | 6 套内置预设 + 最多 8 套自定义；支持和谐随机配色与点击/拖入图片本地取色 |
| **核心外观** | 精选主题画廊（8 套） | 默认折叠；内含极光·彗星、暮紫·彗星、雾蓝、暗夜·彗星、海盐、余烬、薄荷奶糖、星夜一键试穿 |
| **核心外观** | 边框颜色 & 动效风格 | 支持「推理等级颜色」或自定义空闲 / 忙碌各 1–7 色；五种动效风格即时切换 |
| **光晕与毛玻璃** | 光晕强度 / 大小 / 长度 | 强度 `0–1`（调为 `0` 自动隐藏几何滑条）；支持合并调节或横纵分轴微调 |
| **光晕与毛玻璃** | 毛玻璃材质 | 独立开关；支持不透明度、模糊强度与饱和度调节（关闭时自动隐藏子项） |
| **主题码、性能与备份** | 打字微律动 / 昼夜色温 / 模型联动 | 按需开关；低动态或低性能模式下自动停用附加动效 |
| **主题码、性能与备份** | 已发送消息的流光 | 独立开关（**默认开启**），用户消息气泡保持同配色、同相位跑马灯 |
| **主题码、性能与备份** | 低动态 / 低性能模式 | 停用动画或降低模糊与外发光渲染开销，同步尊重系统减弱动态效果 |
| **主题码、性能与备份** | 主题码 & JSON 备份 | 支持复制/导入 `dsh-beam:v1:…` 与完整 `#theme=` 分享链接；恢复默认 8 秒内可撤销 |

---

## 兼容与隐私边界

- **宿主兼容**：支持 DSH Web UI `0.2.3-alpha.4+`（0.2.x）、`0.3.0-rc.2+` 与 `0.4.0+`（已在 `0.4.0-rc.1` 完整验证）。
- **零侵入 & 零联网**：纯 Web UI 插件，不注册工具或后台服务，不发起任何网络请求，无遥测与数据上报；拖图取色完全在本地 Canvas 完成，图片不会离开本机；卸载时自动清理所有注入样式与 DOM 属性。
- **向下兼容**：旧版布尔 `glow` 开关持续兼容；新版动效主题码带有兼容降级字段，旧客户端可平滑降级载入配色与光效。

---

## 常见问题

<details>
<summary><b>安装后输入框没有出现流光？</b></summary>
<br />
输入框流光默认关闭，避免初次安装打扰现有界面。请前往 <b>设置 → 输入框流光描边</b> 打开「输入框流光」。
</details>

<details>
<summary><b>看不到扫入 / 收回或微律动动画？</b></summary>
<br />
请检查操作系统是否开启了「减弱动态效果」，或插件设置中是否开启了「低动态模式 / 低性能模式」。
</details>

<details>
<summary><b>从市场安装时报 <code>VERIFY_LEAF_SIGNATURE</code>？</b></summary>
<br />
通常是本地 GitHub 加速器或代理工具替换了 HTTPS 证书所致。临时关闭加速器后重试，或直接下载 GitHub Release 的 <code>.tgz</code> 包本地安装即可。
</details>

---

## 开发与发版

```sh
npm test
```

- CI 在 Node 22 / 24 上运行全量校验（包含插件渲染、动效状态机、推理面板交互、主题码编解码与试色台测试）。
- 发版使用 `node scripts/release.mjs <版本号>`（支持 `--dry-run`、`--no-push`、`--prerelease`），详见 [scripts/release.mjs](scripts/release.mjs)。
- 发版后执行 `node scripts/release-followup.mjs` 同步本地开发副本并核对 npm / GitHub Release / 市场状态，完整清单见 [RELEASING.md](RELEASING.md)。

---

## 许可证与致谢

- 本项目以 [GNU GPL v3.0 or later](LICENSE) 发布（早期发行版本仍按 MIT 发布）。第三方归属与许可见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
- 模型图标来自 `@lobehub/icons`（MIT）与 `simple-icons`（CC0，Gemini）。
- 本项目授权 [DSH Plugin](https://dsh-plugin.org/) 收录本仓库并展示插件信息。
- This project authorizes [DSH Plugin](https://dsh-plugin.org/) to list this repository and display its plugin information.
