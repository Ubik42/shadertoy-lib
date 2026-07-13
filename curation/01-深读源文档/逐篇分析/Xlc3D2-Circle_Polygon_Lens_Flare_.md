# Circle & Polygon Lens Flare 

```yaml
id: Xlc3D2
name: Circle & Polygon Lens Flare 
author: Yusef28
source_url: https://www.shadertoy.com/view/Xlc3D2
local_folder: assets/love-top-1000/000133-Xlc3D2-Circle_Polygon_Lens_Flare_
thumbnail: assets/love-top-1000/000133-Xlc3D2-Circle_Polygon_Lens_Flare_/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code
```

## 简介

Circle & Polygon Lens Flare 是一个纯 screen-space 程序镜头光晕 shader。`sun` 生成主光源径向亮斑和角向 frill，`circle` 叠加 glow、ring、小亮点和多边形鬼影，`regShape` 生成正多边形光圈形状，主循环沿屏幕中心到光源的轴线放置 flare ghost。它适合学习无场景输入的 lens flare 构造，接入真实 3D 场景时还需要光源投影和遮挡检测。

## 视觉理解

这是一个纯 screen-space 程序镜头光晕 shader，核心是从光源屏幕位置生成径向亮斑、ring、多边形光圈 ghost 和 flare 轴线。它应作为 procedural lens flare / 后处理叠加层学习，不是音频响应，也不包含真实遮挡检测或物理镜头模型。

原始标签包括：sun, lens, lighting, light, flare, lensflare。

原始描述线索：Inspired by Mu6ks and Nimitz's awesome lens flares and pics online I tried and came out with this. Feedback welcome. Interesting is the function for making polygons which can make any regular polygon. I left a link in a comment above that function.

## 代码理解与教学拆解

### 当前代码阅读

代码结构初判为 single image pass，复杂度为 medium。

主要技术归类为：basic-fragment-shader: 基础片元着色。

- GLSL 行数：110
- GLSL 字节数：3678
- 主要函数名：`circle`, `mainImage`, `regShape`, `rnd`, `sun`

- bufferReads: 0
- textureSamples: 0
- loops: 1
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:musicstream https://soundcloud.com/zongo-1/09-hitori-bocchi-1b?in=zongo-1/sets/serial-experiments-lain-bootleg | 0:4dfGRr |

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：火焰、极光、闪电、等离子与能量线、音频、鼠标、键盘与交互控制。难度 2，定位：案例样本。

学习说明：

Circle & Polygon Lens Flare 是一个纯 screen-space 程序镜头光晕 shader。`sun` 生成主光源径向亮斑和角向 frill，`circle` 叠加 glow、ring、小亮点和多边形鬼影，`regShape` 生成正多边形光圈形状，主循环沿屏幕中心到光源的轴线放置 flare ghost。它适合学习无场景输入的 lens flare 构造，接入真实 3D 场景时还需要光源投影和遮挡检测。

学习要点：
- `sun`、`circle` 和 `regShape` 分别负责主光源、ghost/ring 和多边形光圈形状。
- Flare ghost 沿屏幕中心到光源位置的轴线排列，不需要 3D 场景输入。
- 鼠标可作为光源屏幕位置调试入口；接入真实 3D 场景时需要额外提供光源投影和遮挡 mask。
- Bloom、景深、运动模糊、色调映射与风格化后期：理解最终画面如何通过后处理获得摄影感、复古感或插画感。
- 该效果是纯 screen-space 叠加层，鼠标只是调试光源位置，不代表音频或场景状态输入。

练习方向：
- 先写 `circle()` 和 `sun()` 两个纯屏幕空间函数，分别输出主光源 glow、ring、中心亮斑和角向 frill；每个分量单独可视化，避免一开始就把所有 flare 层叠成不可调的白块。
- 实现 `regShape(vec2 p, int N)`，把 ghost 从圆形切换到三角形、六边形、八边形，观察光圈叶片数如何改变 ghost 轮廓；同时记录旋转角度和边缘 smoothstep 对“摄影镜头感”的影响。
- 沿屏幕中心到光源位置的轴线复制 5 到 10 个 flare ghost，每个 ghost 单独调位置比例、大小、颜色、透明度和形状；建议做一张轴线调试图，把中心点、光源点和 ghost 分布标出来。
- 把主光源和 ghost 分成 HDR 强度层与最终 tone mapping 层：先在高动态范围中累计，再通过曝光和 clamp 输出。这样可以理解 lens flare 为什么通常依赖 bloom/tone mapping，而不是简单 alpha 叠加。
- 用鼠标控制光源位置，再改成从 3D 光源投影坐标输入；记录从 demo 到真实场景接入需要的三个数据：屏幕坐标、光源可见性、光源亮度或颜色。
- 增加一个 visibility mask，手动遮挡光源时降低 flare 强度；扩展时可以用深度测试或 occlusion query 近似可见性，补上纯叠加 lens flare 最缺的场景遮挡环节。
- 做一个失败案例：让光源在屏幕外、中心附近、边缘附近各跑一次，观察 ghost 是否过强或穿帮；程序 flare 的可用性很依赖屏幕边界和强度衰减策略。
- 最后总结为“无场景输入的 procedural lens flare 构造”：适合学习 glow/ring/polygon ghost 的屏幕空间排列，真实项目中必须由场景提供光源投影、遮挡和 HDR 曝光信息。

## 其他信息

### 可复用技巧

- `regShape()` 用角度分区生成正多边形光圈，适合模拟多边形 aperture ghost。
- Flare ghost 可以沿屏幕中心到光源位置的轴线排列，不需要 3D 场景输入。
- 将主光源 glow、ring、小亮点和 polygon ghost 分开，有助于单独调每层强度。
- 鼠标驱动光源位置便于调参；接入真实场景时应改为 3D 光源投影坐标。
- 该方法没有遮挡检测和 HDR 输入，工程化时需要额外 visibility mask。

### 局限

- 本地预览需要正确处理 `musicstream` 通道；若源码未实际采样，应在文档中把它和核心视觉链路区分开。

### 二次复查记录

复查日期：2026-07-03

这是一个纯程序 screen-space lens flare。虽然 metadata 里有 `musicstream`，源码视觉逻辑没有采样音频通道，因此应归为“程序镜头光晕 / polygon aperture / bokeh flare”，不应当作为音频响应案例。

源码关键路径：

- 单 Image pass，没有真实 buffer feedback。
- `regShape(vec2 p, int N)` 根据角度分区生成正多边形遮罩，可用来模拟光圈叶片形状。
- `circle()` 同时叠加 glow circle、ring、小亮点和 `regShape(..., 6)` 六边形鬼影。
- `sun()` 生成中心光源的强烈径向亮部和角向 frill。
- 主函数中如果鼠标按下就以鼠标为光源位置，否则用 sin/cos 做自动运动。
- 循环生成约 10 个 flare ghost，并沿屏幕中心到光源的轴线分布。

可学习点：

- 适合学习不依赖场景几何的镜头光晕：只需要屏幕坐标、光源位置和一组沿轴线复制的形状。
- `regShape()` 是可复用的小函数，能快速把圆形 flare 换成六边形、八边形等多边形光圈。
- 如果要和真实 3D 场景结合，后续可以把光源屏幕位置作为输入，把这条当作后处理叠加层。

### 质量审计记录

审计结论：这是纯 screen-space 程序镜头光晕案例，源码没有明确统一许可证；metadata 中 musicstream 不参与视觉逻辑。它应放在 material.postprocess-color / procedural lens flare 节点，而不是音频响应。

教学拆解应围绕光源屏幕位置：`sun` 生成主光源径向亮斑和角向 frill，`circle` 叠加 glow、ring、小亮点和多边形鬼影，`regShape` 根据角度分区生成正多边形光圈形状；主循环沿屏幕中心到光源的轴线放置约 10 个 flare ghost。鼠标可指定光源位置，否则用时间自动移动。

质量边界：没有遮挡检测、HDR 场景输入或真实镜头模型，只是程序叠加层。手册中应把它作为“给已有场景叠加 flare 的屏幕空间方法”，后续接入真实场景时需由 3D 光源投影提供屏幕坐标和可见性。
