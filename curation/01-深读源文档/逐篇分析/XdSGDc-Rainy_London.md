# Rainy London

```yaml
id: XdSGDc
name: Rainy London
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/XdSGDc
local_folder: assets/love-top-1000/000124-XdSGDc-Rainy_London
thumbnail: assets/love-top-1000/000124-XdSGDc-Rainy_London/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code
```

## 简介

Rainy London 是一个单 pass 雨夜伦敦街景 shader。`MapToScene` 用手写 SDF/box 组合 pavement、bollard、fence、cab、bus、bus shelter 和 railings，`Render` 使用视角投影纹理模糊、多光源、湿地二次反射和 12 层 rain sheets 组成雨夜氛围。musicstream 更像雨声背景，核心学习价值是 SDF 城市模型、湿路反射、雨幕拾光和局部灯光组织。

## 视觉理解

这是一个单 pass 雨夜伦敦街景，核心是手写 SDF 城市模型、投影纹理、湿地二次反射、雨幕拾光和多光源叠加。它应归入 rainy urban SDF scene / 大型场景组织，而不是太空、云体积或抽象图案。

原始标签包括：3d, raymarch, rain, rainylondon, soundcloud, raining。

原始描述线索：Thanks to P_Malin for doing the model locations. I've re-used quite a lot of that code to start this, and added some furniture. Uses rain sheets that catch the light sources, note the orange rain when near the bollard. Plus distance blurring of texture.

## 代码理解与教学拆解

### 当前代码阅读

代码结构初判为 single image pass，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：356
- GLSL 字节数：11102
- 主要函数名：`GetCameraRay`, `GetCameraRayLookat`, `GetDistanceBox`, `Hash`, `MapToScene`, `Noise`, `Normal`, `Raymarch`, `Render`, `RotateY`, `RoundBox`, `mainImage`, `sMin`

- bufferReads: 0
- textureSamples: 6
- loops: 6
- noiseMentions: 10
- raymarchMentions: 3
- sdfMentions: 0
- lightingMentions: 11
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/8de3a3924cb95bd0e95a443fff0326c869f9d4979cd1d5b6e94e2a01f5be53e9.jpg<br>3:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png<br>1:musicstream https://soundcloud.com/j_lofi/rainy-night-in-london | 0:4dfGRr |

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：云、雾、烟与体积积分、音频、鼠标、键盘与交互控制、纹理、Cubemap、视频与外部媒体。难度 4，定位：核心样本。

学习说明：

Rainy London 是一个单 pass 雨夜伦敦街景 shader。`MapToScene` 用手写 SDF/box 组合 pavement、bollard、fence、cab、bus、bus shelter 和 railings，`Render` 使用视角投影纹理模糊、多光源、湿地二次反射和 12 层 rain sheets 组成雨夜氛围。musicstream 更像雨声背景，核心学习价值是 SDF 城市模型、湿路反射、雨幕拾光和局部灯光组织。

学习要点：
- `MapToScene` 将 pavement、bollard、fence、cab、bus shelter、railings 等街景对象拆成手写 SDF/box 模块。
- 湿地面通过二次 raymarch 反射和噪声扰动方向获得，不需要多 pass feedback。
- 12 层 rain sheets 沿视线叠加，让雨丝拾取路灯、车灯和 Underground 标志的彩色光。
- 视角投影 3x3 纹理模糊能补墙面/地面细节，同时避免近处纹理过硬。

练习方向：
- 先把 `MapToScene` 里的 pavement、bollard、fence、cab、bus shelter、railings 分别输出调试距离。大型 SDF 城市场景最怕所有物体混在一个 `min` 里看不清来源；逐对象输出能帮学习者确认每个模块的位置、尺度和边界。
- 做材质/对象 ID 调试色，确认街道模型、家具和车辆没有在距离场里互相抢命中。对象 ID 不只是为了上色，也关系到纹理投影、反射、灯光响应和材质粗糙度。复杂街景中，距离命中正确但 ID 错误会导致很隐蔽的材质错乱。
- 实现湿地二次 raymarch 反射，并用噪声扰动反射方向，对比干地、平滑湿地和破碎湿地。干地只依赖局部漫反射，平滑湿地会像镜面，破碎湿地通过噪声扰动反射方向得到雨后路面的斑驳感。这个层是雨夜氛围成立的关键。
- 单独显示 12 层 rain sheets 的累积结果，观察雨丝如何拾取路灯、车灯和 Underground 标志色光。雨幕不是简单白线，而是沿视线多层采样并混入场景灯色；把雨层单独输出，能看清它如何把局部灯光扩散成整幅画面的湿冷空气感。
- 复刻视角投影 3x3 纹理模糊，比较无纹理、硬纹理、距离模糊纹理三种墙面/地面细节。投影纹理能补足手写 SDF 的表面信息，3x3 模糊则避免近处纹理过硬或远处闪烁。它是大型单 pass 场景里常见的“几何简化 + 纹理补细节”策略。
- 标注 musicstream 更像雨声背景而非视觉驱动；缺音频不影响街景 SDF、湿地反射和雨幕光照学习。分类时应把它放在雨夜城市氛围和大型场景组织，而不是音频可视化。

## 其他信息

### 可复用技巧

- `MapToScene()` 将 pavement、bollard、fence、cab、bus shelter 等对象拆成手写 SDF 模块，适合学习街景组织。
- 地面朝上时发二次 raymarch 反射，再用噪声扰动方向，可低成本模拟湿路面。
- 12 层 rain sheets 沿视线叠加，让雨丝拾取路灯、车灯和标志色光。
- 视角投影 3x3 纹理模糊能给墙面/地面补细节，同时避免近处纹理过硬。
- musicstream 更像雨声背景，不是视觉驱动；场景价值在反射、雨幕和局部灯光。

### 局限

- 本地预览需要正确处理 `musicstream` 通道；若源码未实际采样，应在文档中把它和核心视觉链路区分开。

### 二次复查记录

复查日期：2026-07-03

- 结构确认：这是单 Image pass 的雨夜伦敦街景，不是太空或星云类效果。核心由 SDF/raymarch 城市模型、投影纹理、湿地反射、雨幕和多光源叠加组成。
- 关键实现：`MapToScene` 用 floor、建筑圆弧、bollard、fence、cab、bus、bus shelter、railings、pavement 等 SDF/box 组合出街道模型；`Raymarch` 最多 50 步求交，`Normal` 用中心差分估算法线，`Render` 做基于视角投影的 3x3 纹理模糊和 11 个灯光贡献。
- 雨与反射：命中地面且法线朝上时会反射二次 raymarch，并用 `Noise` 扰动反射方向模拟湿路面；随后沿原始视线叠加 12 层 rain sheets，使用噪声纹理生成雨丝，并让雨幕拾取路灯、车灯、Underground 标志和 bollard 附近的彩色光。
- 资源与预览：Image pass 需要两张纹理和一个 SoundCloud `musicstream`。源码没有把 musicstream 纳入主要视觉公式，雨声更像背景音；当前本地预览如果缺音频，仍可分析雨幕、灯光和反射主体。
- 学习价值：适合作为“低多边形城市 SDF + 纹理投影 + 雨幕光照”的案例。后续做雨夜街道、车灯湿路、城市橱窗反射时优先索引。

### 质量审计记录

审计结论：这是单 pass 雨夜伦敦街景案例，应放在 composition.large-scene-organization / rainy urban SDF scene 节点。机器初稿中的太空/云/抽象分类应被覆盖；核心是 SDF 城市模型、纹理投影、湿地二次反射、雨幕拾光和多光源叠加。

教学拆解应按场景层级讲：`MapToScene()` 用 box/round box 和若干对象函数组合 pavement、bollard、fence、cab、bus、bus shelter、railings 等街道模型；`Raymarch()` 找首交，`Render()` 使用视角投影 3x3 纹理模糊给墙面/地面补细节，并累积 11 个路灯/车灯贡献。地面朝上时会发二次 raymarch 反射，并用噪声扰动方向模拟湿路面；随后沿视线叠 12 层 rain sheets，让雨丝拾取路灯、车灯、Underground 标志和 bollard 的彩色光。

质量边界：musicstream 更像雨声背景，不是主要视觉驱动；模型和家具高度手写。手册中应把它作为“雨夜城市氛围如何由反射、雨幕和局部灯光组成”的案例。
