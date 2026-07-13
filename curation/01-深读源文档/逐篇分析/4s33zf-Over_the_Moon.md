# Over the Moon

```yaml
id: 4s33zf
name: Over the Moon
author: BigWIngs
source_url: https://www.shadertoy.com/view/4s33zf
local_folder: assets/love-top-1000/000152-4s33zf-Over_the_Moon
render_sample: artifacts/render-samples/4s33zf-Over_the_Moon.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa
```

## 简介

一个纯 2D 月夜冬林 shader。它用倾斜矩形拼松树，用多层正弦地形和 hash 树高堆出森林深度，再叠加月亮、星星和月光雾。

## 视觉理解

截图是月夜冬季树林。远处有白色月亮和雾状山林，前景是深色树影，整体冷蓝灰色、层次清晰。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，外部有 SoundCloud musicstream 输入但图像逻辑不依赖采样。画面完全由 2D SDF/shape composition 构成。`skewbox` 用四条 smoothstep 组成倾斜矩形，`pine` 叠多个 skewbox 画松树树冠和树干，并额外画几段 shadow。

`landscape` 是层级森林生成器。它用 `getheight` 的多频 sin 得到地平线高度，再按 x 分段 hash 生成树的位置和高度，在每一层中把地形 silhouette 与松树 alpha 合成。主函数循环 10 层，从远到近逐步改变 `dist` 和 `height`，每层颜色按月光和深度混合，形成雪林纵深。

背景由 `gradient`、`moon`、`moonglow` 和 `stars` 组成。月亮用两个圆相减做缺口，星星用高次 hash 亮点和 twinkle。最后加前景大 silhouettes，把月夜场景压出景深。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染。辅助关联：2D 形状函数、mask 与抗锯齿、星空、星云、行星与宇宙尺度。难度 2，定位：核心样本。

学习说明：

一个纯 2D 月夜冬林 shader。它用倾斜矩形拼松树，用多层正弦地形和 hash 树高堆出森林深度，再叠加月亮、星星和月光雾。

学习要点：
- 2D 树可由几层 skewed box 构成，比贴图更轻，也方便按树高、阴影和距离统一调色。
- 多层 `landscape` 从远到近 alpha 合成，是快速做森林纵深的有效方式；每层只需地形线、hash 树位和颜色深度。
- 月亮缺口可以通过两个圆形 mask 相减完成，月光雾和前景黑影负责把画面焦点压向中心。
- 星星用高幂 hash 值能得到稀疏亮点，twinkle 只需要轻微时间扰动。
- 页面音乐不参与图像逻辑，这篇应作为纯 2D 插画构图学习，不归入音频响应。

练习方向：
- 第一阶段调 `skewbox`。用 4 条 `smoothstep` 组成倾斜矩形，调宽度、倾斜量和软边，再把 5 到 7 个 skewbox 叠成松树树冠。
- 第二阶段写 `pine` 分层。`pine(pos,height,shade)` 分别输出树冠、树干、地面阴影和整体剪影，检查树高变化不会破坏比例。
- 第三阶段建立单层 `landscape`。用 `getheight` 多频正弦生成地平线，用分段 hash 决定树位置、高度和缺失概率，先只渲染一层森林。
- 第四阶段调远近层参数。从远到近叠 8 到 10 层，每层设置 `dist`、`height`、alpha、雾化强度和冷蓝灰调色，观察同一树函数如何形成纵深。
- 第五阶段加入月亮和星空。用两个圆相减做月亮缺口，加入径向 moon glow、hash 星点和轻微 twinkle，输出月亮核心、月晕、星点三张 mask。
- 第六阶段加入前景压暗。放置前景大剪影和暗角，测试关闭前景压暗、远景雾、月晕后焦点如何变化，理解插画构图里的视线引导。
- 第七阶段做色彩版本。分别尝试冷蓝月夜、紫色童话、灰白雪夜三套调色，观察同一 2D shape 结构如何换情绪。
- 第八阶段写 2D 插画边界。标注所有对象都是平面剪影，SoundCloud 是配乐不驱动画面；它是少量 2D shape 完成插画的高性价比样本。
- 增加 landscape 层级检查器。逐层显示第 1 到第 10 层的地平线、高度、树密度、alpha 和颜色，帮助学习者看到森林纵深不是透视几何，而是多层平面剪影叠加。
- 做松树构件表。列出每个 skewbox 树冠的高度、宽度、倾斜、软边和相对偏移，再分别输出树冠、树干、阴影和整体 mask。
- 做月光构图实验。固定森林，分别调月亮位置、月晕半径、前景黑影和远景雾，记录画面焦点如何从月亮、树线、前景之间转移。
- 做音乐元数据核查卡。标注 SoundCloud 输入、源码未采样、画面完全由时间和 2D shape 生成，避免后续把它误归入音频响应。
- 前端学习页建议按“tree primitive / landscape layers / moon-sky masks / depth composition / final poster”组织，适合作为 2D 剪影插画教学样本。
- 增加 tree-primitive inspector。显示 `skewbox` 四条边、松树树冠层、树干、阴影、树高参数和最终 `pine` mask。
- 做 landscape layer stack。逐层展示 10 层森林的地平线高度、hash 树位、树高、颜色、alpha、雾化和从远到近的合成顺序。
- 建 moon/sky mask 面板。分别显示月亮两个圆形 mask、月亮缺口、moon glow、gradient、stars、twinkle 和前景黑影。
- 做构图焦点实验。提供月亮位置、月晕半径、前景暗度、远景雾、冷蓝/紫色/灰白调色预设，观察视线如何被引导。
- 前端展示建议：提供 skewbox/pine builder、landscape-layer stack viewer、moon-star mask toggles、composition-focus controls、music-metadata note、CC BY-NC-SA badge 和“2D 剪影插画非音频响应/真实体积森林”提示。

## 其他信息

### 可复用技巧

- 2D 树可由几层 skewed box 构成，比贴图更轻。
- 多层 `landscape` 从远到近 alpha 合成，是快速做森林纵深的有效方式。
- 月亮缺口可以通过两个圆形 mask 相减完成。
- 星星用高幂 hash 值能得到稀疏亮点。

### 局限

- 树和山都是平面剪影，没有真实透视或体积。
- 音乐输入只作为作品附带素材，图像没有音频响应。
- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，并引用外部音乐，复用需核对两类授权。

### 二次复查记录

复查日期：2026-07-03

复查确认：这是纯 2D shape composition 月夜树林，不依赖音频。metadata 中的 SoundCloud `musicstream` 只是页面配乐；源码没有使用 `iChannel0`、FFT 或 `iChannelTime[0]` 控制画面。

补充源码依据：

- `skewbox()` 用 smoothstep 拼倾斜矩形，是松树构件的基础。
- `pine()` 叠多段 skewbox 画树冠、树干和阴影。
- `getheight()` 用多频正弦生成地形高度。
- `landscape()` 按 x 分段 hash 出树的位置和高度，再把地形 silhouette 与松树 alpha 合成。
- 主函数循环 10 层 landscape，逐层降低 `dist` 和 `height`，从远到近叠出森林纵深。
- `moon()` 用两个圆 mask 相减做月亮缺口，`stars()` 用高次 hash 和 twinkle 生成稀疏星点。

学习价值：

- 这是 2D 场景构图的高性价比参考：剪影、分层、月光渐变和前景压暗都很清晰。
- 可作为“无贴图森林/雪夜/月夜”生成的基础模板。
- 复用时同样要保留 CC BY-NC-SA 3.0 授权注意。

### 质量审计记录

审计结论：这是纯 2D shape composition 的月夜森林插画案例，源码标注 CC BY-NC-SA 3.0，页面音乐输入不参与画面逻辑。它应放在 2D 场景构图/剪影分层章节，而不是音频交互分类。

教学拆解应从树的最小构件讲起：`skewbox` 拼出松树树冠，`pine` 组合树、树干和阴影，`landscape` 再用多频正弦地形和 hash 树高生成一层森林。主函数从远到近叠 10 层 landscape，配合月亮、星星、月光渐变和前景黑影建立纵深。

质量边界：所有对象都是平面剪影，没有真实体积或透视；SoundCloud 输入是配乐。手册中应把它作为“少量 2D shape 做完整插画”的高性价比样本。
