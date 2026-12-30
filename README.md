<div align="center">

# ✨ dsh-composer-beam

### 把 DeepSeek Harness 的输入框，变成一件会呼吸的液态玻璃艺术品

<sub>A living liquid-glass border beam, 5-engine fluid motion system, and starfield reasoning rail for DeepSeek Harness — pure frontend, zero network, zero telemetry.</sub>

<br />

[![Live Playground](https://img.shields.io/badge/🌐_在线试色台_·_先调再装-Live_Playground-4D6BFE?style=for-the-badge)](https://bolantha.github.io/dsh-composer-beam/)
[![DSH Plugin Market](https://img.shields.io/badge/🧩_DSH_插件市场-已收录-0EA5E9?style=for-the-badge)](https://awesome-dsh-plugin.com/p/BOlantha/dsh-composer-beam/)

<br />

[![npm version](https://img.shields.io/npm/v/dsh-composer-beam?style=flat-square&label=npm&color=4D6BFE)](https://www.npmjs.com/package/dsh-composer-beam)
[![DSH Compatibility](https://img.shields.io/badge/DSH-0.2.x_~_0.4.0+-3B82F6?style=flat-square)](#兼容与隐私边界)
[![CI](https://github.com/BOlantha/dsh-composer-beam/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/BOlantha/dsh-composer-beam/actions/workflows/ci.yml)
[![npm downloads](https://img.shields.io/npm/dm/dsh-composer-beam?style=flat-square&label=downloads&color=F59E0B)](https://www.npmjs.com/package/dsh-composer-beam)
[![Zero Telemetry](https://img.shields.io/badge/telemetry-zero-10B981?style=flat-square)](#兼容与隐私边界)
[![License](https://img.shields.io/badge/license-GPL--3.0--or--later-6366F1?style=flat-square)](LICENSE)

<br />

[✨ 核心体验](#为什么装它) · [🎨 动效与预设](#动效与预设) · [⚡ 生命周期光效](#生命周期光效) · [🚀 一行安装](#快速安装) · [⚙️ 设置速查](#设置速查) · [📝 更新日志](CHANGELOG.md)

<br />

<img src="assets/demo-motion-v2.gif" alt="dsh-composer-beam 实装动效预览：空闲行波、忙碌行波高光、极光流体单向平流、待处理卡片左侧琥珀光柱" width="860" />

<sub>实装 CSS 录制 · 空闲余弦行波（6.5s） · 忙碌行波高光（2.5s） · 极光流体单向平流 · 待处理卡片左侧琥珀光柱</sub>

<br />

**当前版本：v1.6.3 · DSH Web UI 插件 · GPL-3.0-or-later · 纯前端 · 不联网 / 无遥测**

</div>

```sh
dsh plugin add dsh-composer-beam
```

> [!TIP]
> **零打扰设计**：输入框流光默认关闭，安装后前往 **「设置 → 输入框流光描边」** 打开 **「输入框流光」** 即可唤醒；顶部预览栏支持毛玻璃吸顶常驻与深浅底色一键切换，边调边看。

---

## 为什么装它？

<table>
  <tr>
    <td width="33%" valign="top">
      <h3>🌊 会呼吸的五引擎流光</h3>
      告别死板静态边框。内置<b>经典余弦行波</b>、<b>彗星单弧</b>、<b>双星对向</b>、<b>瀑布彩虹</b>与<b>极光流体（无折返单向平流）</b>，搭配<b>舒缓 / 标准 / 灵动</b>三档流速，同步驱动已发送消息同相位跑马灯。
    </td>
    <td width="33%" valign="top">
      <h3>🧊 全界面液态玻璃统一</h3>
      不止输入框——用户消息气泡、推理星轨面板、待处理卡片（左侧 <code>3px</code> 单向流淌琥珀光柱）、活动提示胶囊与队列任务条统一 <b>1px 光学玻璃高光</b>与主题色环境漫反射，深浅主题皆通透。
    </td>
    <td width="33%" valign="top">
      <h3>🎨 拖图取色 · 一键分享</h3>
      拖入任意壁纸，本地 Canvas 即时提取专属配色；内置 <b>🎲 灵感配色盲盒</b>与 <b>8 套精选主题画廊</b>。调完一键导出 <code>dsh-beam:v1:</code> 主题码或<a href="https://bolantha.github.io/dsh-composer-beam/">在线试色台</a>分享链接。
    </td>
  </tr>
  <tr>
    <td width="33%" valign="top">
      <h3>⚡ 0ms 抢跑触感交互</h3>
      敲字柔和微亮、有草稿时发送键泛起主题色微光、悬停轻微预热、按下回车 <b>0ms 抢跑点燃</b>双向合拢；持续深思 15s / 40s 平稳加深光感，完成绿光落定、出错单峰玫红不闪眼。
    </td>
    <td width="33%" valign="top">
      <h3>🪐 推理强度星轨面板</h3>
      专属 Canvas 星轨滑轨，支持拖拽、滚轮、键盘与 <code>Shift + 点击</code>（悬停实时预览、松手精准提交）；支持空闲色跟随推理档位、按模型自动联动色相，以及可选<b>昼夜氛围色温</b>。
    </td>
    <td width="33%" valign="top">
      <h3>🔋 极致克制的后台功耗</h3>
      窗口失焦自动暂停全界面动画休眠省电；已发送消息离屏自动暂停；内置<b>低动态</b>与<b>低性能模式</b>并尊重系统减弱动态偏好，流式输出期间零多余 DOM 扫描。
    </td>
  </tr>
</table>

---

## 动效与预设

<div align="center">
  <img src="assets/preset-gallery-v2.png" alt="内置外观预设配色示意：默认、极光、雾蓝、暮紫、暗夜" width="900" />
  <br />
  <sub>6 套内置基础预设（含「七彩」推理色专属预设）+ 8 套精选主题画廊 + 最多 8 套自定义预设</sub>
</div>

<br />

| 动效风格 | 视觉气质 | 推荐搭配 |
| --- | --- | --- |
| **经典** (`classic`) | 整圈连续渐变 + 余弦明暗行波旋转 | 日常耐看，任意单色 / 多色通吃 |
| **彗星** (`comet`) | 单段高亮弧线伴自然衰减拖尾 | 科技聚焦、低视觉干扰 |
| **双星** (`twin`) | 两段 180° 对称拖尾亮弧同步巡航 | 平衡对称、节奏利落 |
| **瀑布彩虹** (`rainbow`) | 多色彩虹色带自左向右平滑奔流 | 搭配「七彩」预设或鲜明色板 |
| **极光流体** (`aurora`) | 双周期无缝渐变带单向平流（零折返顿挫） | 柔和氛围感、无机械旋转感 |

---

## 生命周期光效

| 阶段 | 实时光效语言 |
| --- | --- |
| **空闲 & 输入** | 主环以 `6.5s` 柔和行波流转；敲字平滑微亮（停手 `220ms` 利落回落），有内容时发送键亮起主题色微光，粘贴触发清亮微闪 |
| **发送 & 思考中** | 回车或点击发送 `0ms` 抢跑从按钮双向包抄，以 `2.5s` 行波高光流动；深思超过 **15s / 40s** 平稳加深亮度与饱和度 |
| **待处理卡片** | 审批 / 提问 / 计划确认卡片以纯 GPU 丝滑上浮，亮起左侧 `3px` 单向流淌琥珀光柱 + 液态玻璃顶棱与暖色漫反射 |
| **完成 / 出错** | 正常结束流过一圈翡翠绿光落定；出错时平滑单峰亮起玫红提示（不闪眼），设置页支持随时一键试播 |
| **窗口失焦** | 切去其他软件或最小化时，同步暂停输入框、消息跑马灯、队列条、活动胶囊、推理扫光与待处理光柱动画，切回 DSH 柔和唤醒 |

---

## 快速安装

**v1.6.3** 已发布到 GitHub Release 和 npm。

```sh
# 推荐：从 npm 安装最新版
dsh plugin add dsh-composer-beam
```

> 不想先装？直接打开 **[🌐 在线试色台](https://bolantha.github.io/dsh-composer-beam/)** 调一套满意的配色，复制主题码或分享链接，装好插件后一键导入即可。

<details>
<summary><b>其他安装方式（指定版本 / GitHub Release 离线包 / 开发版）</b></summary>

- **指定版本**：
  ```sh
  dsh plugin add dsh-composer-beam@1.6.3
  ```
- **GitHub Release 离线包**：
  ```sh
  dsh plugin add https://github.com/BOlantha/dsh-composer-beam/releases/download/v1.6.3/dsh-composer-beam-1.6.3.tgz
  ```
- **最新开发版（`main` 分支）**：
  ```sh
  dsh plugin add github:BOlantha/dsh-composer-beam
  ```

</details>

---

## 设置速查

前往 **设置 → 输入框流光描边**，顶部预览栏会随滚动毛玻璃吸顶常驻，支持 **☀️ 浅色 / 🌙 深色预览**一键切换。

<details>
<summary><b>展开查看全部设置项说明（核心外观 / 光晕与毛玻璃 / 主题码与性能）</b></summary>

<br />

| 分组 | 设置项 | 说明 |
| --- | --- | --- |
| **核心外观** | 输入框流光 | **默认关闭**；开启后显示输入框描边与光晕（不影响毛玻璃、推理面板与消息流光） |
| **核心外观** | 外观预设 / 🎲 灵感配色 / 🖼️ 拖图取色 | 6 套内置预设 + 最多 8 套自定义；支持深浅自适配随机配色与点击/拖入图片本地取色 |
| **核心外观** | 精选主题画廊（8 套） | 默认折叠；极光·彗星、暮紫·彗星、雾蓝、暗夜·彗星、海盐、余烬、薄荷奶糖、星夜一键试穿 |
| **核心外观** | 边框颜色 & 动效风格 | 支持「推理等级颜色」或自定义空闲 / 忙碌各 1–7 色；五种动效风格即时切换 |
| **光晕与毛玻璃** | 流速节奏 | **舒缓 / 标准 / 灵动**三档调节，统一缩放五种动效与已发送消息跑马灯 |
| **光晕与毛玻璃** | 光晕强度 / 大小 / 长度 | 强度 `0–1`（调为 `0` 自动隐藏几何滑条）；支持合并调节或横纵分轴微调 |
| **光晕与毛玻璃** | 毛玻璃材质 | 独立开关；支持不透明度、模糊强度与饱和度调节（关闭时自动隐藏子项） |
| **主题码、性能与备份** | 打字微律动 / 昼夜色温 / 模型联动 | 按需开关；低动态或低性能模式下自动停用并隐藏无效项 |
| **主题码、性能与备份** | 已发送消息的流光 | 独立开关（**默认开启**），用户消息气泡保持同配色、同相位跑马灯 |
| **主题码、性能与备份** | 低动态 / 低性能模式 | 停用动画或降低模糊与外发光渲染开销，同步尊重系统减弱动态效果 |
| **主题码、性能与备份** | 主题码 & JSON 备份 | 支持复制/导入 `dsh-beam:v1:…` 与完整 `#theme=` 分享链接；恢复默认 8 秒内可撤销 |

</details>

---

## 兼容与隐私边界

- **宿主兼容**：支持 DSH Web UI `0.2.3-alpha.4+`（0.2.x）、`0.3.0-rc.2+` 与 `0.4.0+`（已在 `0.4.0-rc.1` 完整验证）。
- **零侵入 & 零联网**：纯前端 Web UI 插件，不注册工具或后台服务，不发起任何网络请求，无遥测上报；拖图取色完全在本地 Canvas 完成，图片不会离开本机；卸载自动还原全部注入样式与 DOM 属性。

<details>
<summary><b>常见问题（安装后不显示 / 看不到动画 / 证书报错）</b></summary>

<br />

- **安装后输入框没有出现流光？** 输入框流光默认关闭，避免打扰现有界面。请前往 **设置 → 输入框流光描边** 打开「输入框流光」。
- **看不到扫入 / 收回或微律动动画？** 请检查操作系统是否开启了「减弱动态效果」，或插件设置中是否开启了「低动态模式 / 低性能模式」。
- **从市场安装时报 `VERIFY_LEAF_SIGNATURE`？** 通常是本地 GitHub 加速器或代理工具替换了 HTTPS 证书所致。临时关闭加速器后重试，或下载 GitHub Release `.tgz` 包本地安装即可。

</details>

<details>
<summary><b>开发与发版说明</b></summary>

<br />

```sh
npm test
```

- CI 在 Node 22 / 24 上运行全量校验（插件渲染、动效状态机、推理面板交互、主题码编解码与试色台测试）。
- 发版使用 `node scripts/release.mjs <版本号>`（支持 `--dry-run`、`--no-push`、`--prerelease`），详见 [scripts/release.mjs](scripts/release.mjs)；发版后执行 `node scripts/release-followup.mjs` 同步本地开发副本并核对全渠道状态，完整清单见 [RELEASING.md](RELEASING.md)。

</details>
