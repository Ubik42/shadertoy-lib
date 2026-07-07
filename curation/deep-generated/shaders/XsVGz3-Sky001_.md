# Sky001 

```yaml
id: XsVGz3
name: Sky001 
author: candycat
source_url: https://www.shadertoy.com/view/XsVGz3
local_folder: assets/love-top-1000/000122-XsVGz3-Sky001_
thumbnail: assets/love-top-1000/000122-XsVGz3-Sky001_/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_single_pass_volume_cloud_sky_deep
draft_source: curation/generated/shaders/XsVGz3-Sky001_.md
```

## 视觉判断

画面是一个从地面仰视的柔和天空：上方有灰蓝和暖白混合的云层，下方是淡灰绿色的大气背景，右侧有温暖太阳光。整体没有复杂地形，主要展示低成本体积云在天空中的层次、透明度和受光。

它适合作为“体积云最小可用实现”的学习案例：单 pass、一个噪声纹理、固定高度云层、40 步前向 alpha 混合，就能得到可读的天空。

原始标签包括：raymarching, noise。

原始描述线索：first try to render the sky.

## 代码理解

这是 single image pass，依赖 1 张噪声纹理输入。代码不是 SDF 表面 raymarch，而是沿视线在云层高度范围内做体积密度积分。

- GLSL 行数：134
- GLSL 字节数：3489
- 主要函数名：`noise`, `fractal_noise`, `density`, `planeIntersect`, `raymarching`, `setCamera`, `mainImage`
- 关键技术：纹理驱动 3D 噪声、fbm、云层密度函数、前向 alpha 混合、单散射近似、鼠标相机

### 云层空间

代码用 `MIN_HEIGHT = 2.0` 和 `MAX_HEIGHT = 4.5` 把云限制在一段水平高度带中。相机在 y=0 附近，先用 `planeIntersect` 求视线与云层底部的交点，再从这个位置开始体积采样。

这种结构很适合入门：不需要考虑整片大气，只需要把云当作一个有限厚度的半透明 slab。

### 噪声纹理如何伪装成 3D 噪声

`noise(vec3 x)` 用 `floor(x)` 和 `fract(x)` 得到 3D 栅格坐标，但真正随机值来自 2D 纹理。它把 xz 平面坐标和 y 层偏移组合成纹理 UV，再取两个通道，并按 y 方向插值。

同时，`p.xz` 会加上 `WIND * iTime`，所以云纹会缓慢漂移。`fractal_noise` 叠加 5 个 octave，形成从大团块到小卷曲的云形细节。

### 密度函数

`density(pos)` 由三部分组成：

- `3.0 * fractal_noise(pos * 0.3)`：噪声主体。
- `-2.0 + (pos.y - MIN_HEIGHT)`：控制云在高度方向上的基本出现范围。
- `edge = 1.0 - smoothstep(MIN_HEIGHT, MAX_HEIGHT, pos.y)`：越靠近顶部越淡，并平方强化边缘衰减。

最终密度 clamp 到 0 到 1。这样云会在底部附近形成主体，向高处逐渐消散。

### 体积采样和混合

`raymarching` 最多走 40 步，并使用 front-to-back alpha 混合：

- 如果累计 alpha 超过 0.99 就提前退出。
- 如果采样点离开云层上下边界也退出。
- 每步采样 `density(pos)`。
- 密度足够高时计算颜色和透明度，再按剩余透光率叠加。

步长随距离增加：近处最小步长 0.05，远处按 `0.02 * t` 增大。这能让近处云边更细、远处更省。

### 光照近似

云的受光不是完整散射。代码用一个很便宜的方向差分：比较当前位置密度和沿太阳方向偏移后的密度，估计“太阳方向是否更空”。这个值会让云边缘变暖、亮面更黄，背面偏蓝灰。

背景天空本身是简单渐变，加上太阳方向的高次幂高光。体积云最终再和背景按 alpha 混合。

## 重写简介

Sky001 是一个单 pass 体积云入门 shader。它把天空问题缩小成一个水平云层：用噪声纹理构造 3D fbm 密度，沿视线从云底开始采样，按 alpha 前向合成颜色，再用方向密度差分模拟太阳照亮云边。它的优点是结构清晰，适合学习体积渲染的第一套管线。

## 教学拆解

1. 先定义云层高度范围，而不是在无限空间里盲目采样。
2. 用 2D 噪声纹理拼出可动画的 3D 噪声。
3. 用 fbm 叠加大中小尺度云形。
4. 把噪声和高度衰减组合成密度函数。
5. 从云底交点开始 raymarch，使用 front-to-back alpha 混合。
6. 用太阳方向的密度差分制造简单明暗和暖色云边。

## 可复用技巧

- 体积云入门可以先做固定高度 slab，再扩展到球形大气或地平线云海。
- 2D 纹理也能通过层偏移和插值构造伪 3D 噪声。
- 前向 alpha 合成配合早退条件，是实时体积渲染的基础结构。
- 方向密度差分是非常便宜的假自阴影/散射近似。
- 云层步长可以随距离增长，平衡近景质量和远景成本。

## 局限

- 这不是物理大气散射模型，没有多重散射、地平线厚度和真实云阴影。
- 云被限制在简单水平 slab 内，镜头低头或穿越云层时会暴露结构简化。
- 密度依赖噪声纹理；纹理分辨率和采样方式会影响云块重复感。
- 40 步足够做轻量天空，但复杂厚云会显得层次不足。
