# Lens Flare Example

```yaml
id: 4sX3Rs
name: Lens Flare Example
author: mu6k
source_url: https://www.shadertoy.com/view/4sX3Rs
local_folder: assets/love-top-1000/000255-4sX3Rs-Lens_Flare_Example
render_sample: artifacts/render-samples/4sX3Rs-Lens_Flare_Example.png
deep_status: reviewed_visual_and_code
```

## 简介

一个可复用的程序化镜头光斑 shader。它根据光源屏幕位置生成多层 ghost、星芒和径向眩光，并加入噪声与色彩校正，适合学习如何在纯 fragment shader 中合成电影式强光镜头缺陷。

## 视觉理解

截图是一个暗暖色背景上的镜头光斑演示：主光源在右上，周围有放射状 streak、淡淡的圆形 ghost、横向眩光和轻微彩色偏移。效果非常适合叠加到太阳、车灯、爆炸高光等强光源上。

## 代码理解与教学拆解

### 当前代码阅读

核心函数 `lensflare(uv, pos)` 以像素相对光源的位置为输入，先计算距离、角度和噪声，再生成多个沿光源轴线分布的 flare 分量。不同分量有不同半径、衰减、偏移和颜色通道权重，因此会出现大圆斑、小 ghost、星芒和横向拖尾。

`mainImage` 中光源位置可以由鼠标控制，也可以按时间自动移动。最终颜色经过暖色调乘法、噪声压暗和 `cc` 色彩校正，使 flare 不只是白色叠加，而有胶片感的亮部偏色。

### 教学拆解建议

- 教学书中和 bloom、anamorphic flare、lens dirt、starburst 分层讲。
- 可拆出一页“screen-space light position -> ghosts along axis”的示意。
- 前端标签建议补 lens-flare、screen-space-postprocess、public-domain-template。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：坐标系统、时间驱动与调色。难度 2，定位：参考样本。

学习说明：

一个可复用的程序化镜头光斑 shader。它根据光源屏幕位置生成多层 ghost、星芒和径向眩光，并加入噪声与色彩校正，适合学习如何在纯 fragment shader 中合成电影式强光镜头缺陷。

学习要点：
- 输入只有屏幕空间光源位置和当前 uv，所有 flare 都是沿光源到画面中心轴线构造的经验分量。
- 主光斑、halo、streak、ghost 和小圆斑分别由不同距离函数、偏移系数和幂次衰减组成，组合后才像镜头瑕疵。
- RGB 通道轻微错位和不同强度权重能模拟色散感，让 flare 不只是白色圆斑叠加。
- 噪声、角度函数和色彩校正负责打散过于干净的数学形状，带来胶片式强光质感。
- 实际工程需要把它接入 HDR、遮挡可见性、bloom 和 tone mapping；这篇主要提供纯程序 flare 的分层模板。

练习方向：
- 第一阶段建立屏幕空间轴线。输入光源屏幕坐标和当前 uv，画出光源到画面中心的轴线、反向轴线、距离场和每个 ghost 分量的位置权重。
- 第二阶段拆 flare 分量。分别实现主光斑、halo、streak、小圆斑、轴向 ghost 和角向 starburst，每层单独开关，确认 flare 是多个经验分量叠加。
- 第三阶段把光源从画面中心拖到边缘和画面外，观察 ghost 沿轴线的移动、截断和强度变化。Lens flare 的核心输入是屏幕空间光源位置，而不是三维场景中的真实灯泡。
- 第四阶段加入色散。给 RGB 通道使用轻微不同的位置、半径和强度，比较白色圆斑、弱色散、过度色散三种镜头瑕疵读感。
- 第五阶段打散数学感。加入噪声、角度函数、局部脏污和 `cc` 色彩校正，记录噪声过弱、适中、过强时从干净后期到脏污镜头的变化。
- 第六阶段接真实后期管线。加入遮挡/可见性参数、HDR 亮度、bloom、tone mapping 和 lens dirt 输入，对比孤立 shader 与真实场景后期中的 lens flare。
- 第七阶段做场景误用测试：把光源放在墙后、屏幕外和低亮度区域，观察没有可见性控制时的违和感。这个练习能说明工程中必须有遮挡和亮度门控。
- 第八阶段写模块边界。与 bloom、anamorphic flare、lens dirt、starburst 分开归档；本条是 public-domain 取向的 screen-space flare 分层模板，不是真实光学追迹。
- 增加 flare-axis inspector。显示屏幕光源位置、画面中心轴线、反向轴线、`uv-pos`、`uvd` 和每个 ghost 分量的坐标。
- 做 flare-component mixer。分别开关主光斑、halo、streak、小圆斑、轴向 ghost、starburst、噪声和色彩校正。
- 建 RGB chromatic panel。显示 RGB 通道错位、不同半径/强度、弱/中/强色散和过度色散问题。
- 做工程接入诊断。展示 HDR 亮度门控、遮挡可见性、bloom、lens dirt、tonemap、光源被遮挡/屏幕外/低亮度三种误用场景。
- 前端展示建议：提供 screen-space flare axis viewer、component-layer toggles、chromatic-offset controls、visibility/HDR gate demo、bloom/lens-dirt integration checklist 和“屏幕空间经验镜头光斑非真实光学追迹”提示。

## 其他信息

### 可复用技巧

- 镜头 ghost 可以沿 `uv - lightPos` 的反方向多次取点并设置不同衰减。
- 角度函数、径向距离和噪声相乘，可以生成不规则星芒。
- 彩色通道用略不同的强度和位置叠加，可得到自然的色散感。
- 鼠标控制光源位置很适合做调参预览。

### 局限

- 作者注释给出 Unlicense/public domain 取向，但复用时仍建议保留来源说明。
- 这是屏幕空间后期效果，不包含真实镜头光学模拟。
- 需要和场景亮部配合使用，孤立观看时只是 flare 样例。

### 二次复查记录

Lens Flare Example 是“屏幕空间镜头瑕疵叠加”的可复用模板。它不模拟真实镜片组，也不追踪光线反射；输入只有当前像素 `uv` 和光源屏幕位置 `pos`，然后沿光源到画面中心的轴线放置多个 ghost、halo、streak 和中心亮斑。教学时应放在 post-processing lens effects，而不是光照或物理相机模拟。

`lensflare` 先得到 `main = uv-pos` 和径向扭曲坐标 `uvd = uv*length(uv)`，再用角度 `ang`、距离 `dist` 和噪声纹理生成主光斑 `f0`。之后的 `f1`、`f2/f22/f23`、`f4/f42/f43`、`f5/f52/f53`、`f6/f62/f63` 是不同位置和大小的经验分量：有些沿 `uv + k*pos` 出现在光源反方向，有些沿 `uvx - k*pos` 形成另一侧鬼影，RGB 通道略微错位产生色散感。

这个 shader 的亮点在于“组件化假光学”。每个 flare 分量只是一个距离函数和幂次衰减，但组合后有主太阳、彩色鬼影、柔和边缘、微弱噪声和暗角。`cc` 函数把颜色按总亮度混向灰度，主函数再用鼠标或时间驱动光源位置。由于源码采用公共领域/Unlicense 风格声明，它是这批里最适合直接拆成工程后处理模块的例子之一。

复用边界也要讲明：实际游戏里需要结合 HDR 曝光、bloom、遮挡查询、太阳可见性、镜头污渍和色调映射。单独叠加这段公式会很抢眼，但如果没有场景亮度和遮挡配合，就容易出现“光源被墙挡住但 flare 还在”的问题。

### 质量审计记录

审计结论：这篇应归入屏幕空间镜头光斑后处理模板。它不做真实光学追迹，而是根据光源屏幕坐标 `pos`，用一组经验距离函数生成主光斑、ghost、streak、噪声扰动和 RGB 轻微错位。

教学手册中建议把 `lensflare(uv,pos)` 拆成“主光源衰减 `f0`、轴向 ghost `f1/f2/f4/f5/f6`、颜色通道错位、噪声调制、`cc` 色彩校正”五层。学习者可以清楚看到后期特效如何由多个简单分量叠加，而不是寻找一个复杂物理公式。

质量边界：源码声明 public domain / Unlicense 取向，是较适合拆成工程模块的条目。实际项目里还需要 HDR 亮度、遮挡查询、bloom、lens dirt 和 tonemap 配合，否则会出现强光被遮挡但 flare 仍然存在的违和问题。
