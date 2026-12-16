# 输入框流光描边

为 DSH 消息输入框卡片加上一圈柔和的流动光束描边，配色参考 Gemini 的雾感「neural expressive」光效；不使用 Gemini 的品牌色或素材。

![忙碌状态的输入框流光](assets/screenshot-busy.png)

![空闲状态的蓝色渐变环](assets/screenshot-idle.png)

（上：模型思考/输出/调用工具时的忙碌态；下：空闲态。截图为真实 DSH 界面。）

## 行为

- **空闲**：持续的蓝色渐变环（每圈 9 秒，不透明度 0.7），配两团柔和径向光晕缓慢呼吸（不透明度 0.3）。
- **启动**：空闲会话的输入框首次出现时，蓝色环与光晕从右下角顺时针扫入（0.5 秒，沿边框匀速），随后进入空闲状态。已经在运行的会话直接进入忙碌扫入。
- **忙碌**（模型思考、输出或调用工具，即会话的 `running` 标记）：蓝色环保持点亮，柔和的蓝紫渐变（天蓝 → 长春花蓝 → 紫 → 兰紫 → 玫瑰 → 天蓝）从右下角顺时针扫入，逐段替换蓝色，边框不会出现空白；同色系光晕同时淡入；光晕使用同一套蓝紫配色，不再与描边不同色。每圈变为 3.2 秒，环的不透明度升至 0.95。
- **结束**：忙碌外观至少保持 1.8 秒，会话空闲后再停留最多 0.9 秒以衔接短暂间隔。退出时状态进入 `leaving`：颜色停止旋转，显隐沿边框反向收回至右下角，蓝色环逐段填回，随后恢复空闲。若收回途中再次进入忙碌，先完成收回，再从原点重新扫入。
- **聚焦（空闲时）**：每圈 5.5 秒，环不透明度 0.95。
- **减弱动态效果**：停止扫入与呼吸动画，移除过渡和模糊，光晕减半。

## 推理等级

- 模型选择器的推理等级不再是单调的灰色文字：不同档位各有颜色（Off 灰、Low 绿、Medium 蓝、High 紫、XHigh 橙、Max 红），并带一个小圆点（静态、不再呼吸）；文字上叠加一条窄光带，黑色遮罩在 44%–56% 之间完全不透明、两侧渐隐到 38% 与 62%，高光层使用纯亮色；遮罩尺寸为 300%，亮带在循环首尾都完全移出文字之外（左端从文字左缘滑入、右端从右缘滑出），全程匀速无回跳（3.2 秒一轮）；触发器、菜单当前值和选项行统一使用同一套配色；系统开启“减弱动态效果”时不显示光带、只保留静态配色。

## 模型 LOGO

- 在输入框模型选择器的模型名前绘制一个小尺寸单色品牌标志（触发器与选项行；菜单顶部的“模型”当前值行因宽度有限不显示标志，以保证模型名完整），按模型或供应商 ID 匹配：DeepSeek、智谱/GLM、Qwen、Kimi、MiniMax、StepFun、混元、豆包、Grok、OpenAI/GPT、Claude/Anthropic、Gemini、Llama/Meta、Mistral、Yi、Spark、Baichuan；无法识别的模型回退为小星芒标记。
- 标志为 13px 内联遮罩 SVG，不联网，跟随宿主文字颜色，并随插件一起移除；未知模型回退到透明度更低的小星芒。
- 图标路径来自 MIT 许可的 @lobehub/icons 静态集与 CC0 的 simple-icons（Gemini），详见代码注释。

## 说明

- 纯 Web UI 装饰：不注册工具、服务，不发起网络请求，不保存数据。
- 使用宿主主题变量（`--dsw-alias-state-business-primary`、`--dsw-alias-trajectory-accent`），空闲环与光晕带字面量回退值，并继承输入框圆角。
- 每张输入框卡片仅一层光束；插件卸载时全部移除。

## 更新记录

见 [CHANGELOG.md](CHANGELOG.md)。

## 安装

- 从 GitHub Release（推荐，免构建）：`dsh plugin add https://github.com/BOlantha/dsh-composer-beam/releases/download/v1.2.4/dsh-composer-beam-1.2.4.tgz`
- 从 GitHub 仓库直接安装：`dsh plugin add github:BOlantha/dsh-composer-beam`（需要本机有构建条件）
- 从本地目录：在 DSH 配置档（Plugins → Add plugin）中把该包目录作为 bundle 安装，或把路径传给 `plugin_manager` 的 `install_bundle`。
- 从打包压缩包：同样方式安装 `dsh-composer-beam-1.2.4.tgz`。
