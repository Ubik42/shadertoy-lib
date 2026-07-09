# galaxy spirals: ellipmod +Perlin

```yaml
id: Ms3czX
name: galaxy spirals: ellipmod +Perlin
author: FabriceNeyret2
source_url: https://www.shadertoy.com/view/Ms3czX
local_folder: assets/love-top-1000/000116-Ms3czX-galaxy_spirals_ellipmod_Perlin
thumbnail: assets/love-top-1000/000116-Ms3czX-galaxy_spirals_ellipmod_Perlin/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_galaxy_spiral_elliptic_density
draft_source: curation/generated/shaders/Ms3czX-galaxy_spirals_ellipmod_Perlin.md
```

## 视觉判断

这是一个程序化星系旋臂/密度波 shader。缩略图呈现灰度银河旋臂结构，主体是由多层倾斜椭圆壳和噪声扰动形成的星系密度分布，不是水体、烟雾、行星表面或真实流体模拟。

原始标签包括：galaxy, quadratic, ellipse, short, form。

原始描述线索：Theory of density wave as tilted bounding ellipses. cf [url]https://www.shadertoy.com/view/4dcyzX[/url] Playing with procedural noise. M: multiplicative vs additive Perlin noise. SPACE: signed, unsigned, abs, 1.-abs change density in exp(-O/d)

学习分类建议：主视觉归入“宇宙与科幻 / 星系与银河”，技术重点归入“解析几何密度场 / 椭圆二次型 / 程序噪声调制 / 键盘状态 buffer”。

## 代码理解

代码结构是轻量 keyboard-state buffer + image，复杂度为 medium。Buffer A 只保存两个 UI 模式值，Image pass 才是真正的星系生成逻辑：逐层构造椭圆壳，沿椭圆局部坐标读取噪声纹理，用 `smoothstep()` 和指数衰减形成柔和的旋臂密度。

- GLSL 行数：86
- GLSL 字节数：3135
- 主要函数名：`T`, `mainImage`, `t`

- bufferReads: 3
- textureSamples: 1
- loops: 1
- noiseMentions: 7
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png<br>3:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 3:keyboard /presets/tex00.jpg<br>0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

## 重写简介

galaxy spirals: ellipmod +Perlin 用“倾斜椭圆边界 + 噪声调制”生成星系旋臂。它的核心想法很教学化：把星系亮带理解成一组缩放、旋转、变形的椭圆壳，每一层在自己的局部坐标里采样噪声，噪声再扰动密度和亮度。最终通过指数映射把密度累积变成柔和星系图案。

这条适合放在“解析几何生成自然图案”的章节里，作为不依赖 raymarch、粒子或三维模拟也能生成宇宙尺度图像的例子。

## 可复用技巧

- 用椭圆二次型 `dot(V,V)` 判断像素到某一层椭圆壳的距离。
- 用 `smoothstep(e, 0., abs(sqrt(d)-l))` 把亮度集中在壳边附近，形成银河旋臂的窄带结构。
- 在椭圆局部坐标中读取外部噪声纹理，让旋臂有碎裂和颗粒感。
- 用乘法噪声强化局部结构，用加法噪声得到更平滑的密度变化。
- Buffer A 只保存键盘模式：Space 切换四种纹理解释方式，M 键切换 additive / multiplicative noise。

## 局限

- 这是二维解析密度图案，不是三维星云体积、真实 N-body 星系模拟或流体求解。
- 标题写 Perlin，但源码实际依赖外部 value/noise texture；复用时要确认噪声资源和采样模式。
- Buffer A 只保存键盘 UI 模式，不代表时间反馈模拟。
- 旋臂结构服务视觉和教学，不能用来解释真实天体动力学或物理尺度。

## 质量审计记录

复查日期：2026-07-08

- 旧摘要把它写成水体/海面，是明显误判；当前按星系旋臂处理。
- 它没有真正的时间反馈模拟，buffer 只保存键盘状态。
- 标题里写 Perlin，但源码注释说明使用的是 value noise texture，并非真正 Perlin 函数。
- 技术主线是解析几何密度场，不是体积 raymarch 或流体模拟。

## 二次复查记录

复查日期：2026-07-03

这是一个程序星系密度波 shader，核心是用一组倾斜椭圆壳和噪声调制生成旋臂。它不是水体、烟雾或真实流体模拟；Buffer A 也不是画面反馈模拟，而是很小的键盘状态存储，用来切换纹理模式和噪声混合方式。

源码关键路径：

- Buffer A 把键盘状态写进 buffer：`O.x` 存 `TEX` 模式，`O.y` 存 `MUL` 模式。
- Space 会循环切换四种纹理解释方式，M 键切换 additive / multiplicative 噪声组合。
- Image pass 中的主循环从 `l=.1` 到 `l<3.` 逐层生成椭圆壳，每层都有局部旋转、半径和噪声扰动。
- 椭圆坐标里通过 `dot(V,V)` 得到壳层距离，再用 `smoothstep()` 把密度集中在壳边附近，形成星系旋臂的亮带。
- 噪声来自外部 noise texture，源码注释也提示它并不是真正的 Perlin，而是纹理噪声在椭圆局部坐标中的重复使用。
- 最终用 `exp(-O/2)` 或 `exp(-O/8)` 映射密度，让累积亮度带有星云/银河的柔和衰减。

可学习点：

- 可以把星系理解成“多层椭圆密度场 + 局部噪声扰动”，不需要 raymarch 或粒子系统。
- 键盘状态 buffer 是很轻量的 UI 状态保存方式，适合学习 Shadertoy 中跨帧保存模式开关。
- multiplicative noise 会强化局部结构，additive noise 更平滑，适合对比学习程序纹理的组合方式。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/Ms3czX-galaxy_spirals_ellipmod_Perlin.md`
- Local folder: `assets/love-top-1000/000116-Ms3czX-galaxy_spirals_ellipmod_Perlin`
- Thumbnail: `assets/love-top-1000/000116-Ms3czX-galaxy_spirals_ellipmod_Perlin/thumbnail.jpg`
