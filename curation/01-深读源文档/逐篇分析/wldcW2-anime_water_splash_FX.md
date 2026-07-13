# anime water splash FX

```yaml
id: wldcW2
name: anime water splash FX
author: morimea
source_url: https://www.shadertoy.com/view/wldcW2
local_folder: assets/love-top-1000/000115-wldcW2-anime_water_splash_FX
thumbnail: assets/love-top-1000/000115-wldcW2-anime_water_splash_FX/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_anime_splash_camera_state
manual_focus: stylized_anime_water_splash
```

## 简介

anime water splash FX 是一个动漫风格水花构造案例。它用平面承载水面图案，用圆柱表现上冲水柱，用球体/局部 SDF 近似水团和水雾，再用 Voronoi、噪声和极坐标环线做出白色破碎边、同心扩散圈和图形化泡沫。Buffer A 的主要价值是交互相机模板，而不是流体反馈模拟。

它适合放在教学手册的“风格化水体特效”章节：学习目标不是求解水动力，而是把水花拆成平面纹理、水柱贴花、水雾体积感和清晰的图形轮廓。

## 视觉理解

这是一个风格化动漫水花特效场景。缩略图是青蓝背景上的水面平台，中间有竖直水柱，落点周围扩散出白色泡沫、破碎水花和同心环线。视觉重点是“动画/漫画语言里的水花形状”，不是开放海面、真实流体、天空大气或粒子模拟。

原始标签包括：water, anime, splash。

原始描述线索：just following video Tutorial: Advanced anime water splash FX in blender [url]https://youtu.be/zZsfr5f273c[/url] control - [b]Mouse left click[/b] to rotate camera, [b]Keyboard arrows[/b] to move camera

学习分类建议：主视觉归入“水体 / 水花 / 风格化溅射”，技术重点归入“解析几何相交 / Voronoi 破碎纹理 / 极坐标环线 / 交互相机状态 buffer”。

## 代码理解与教学拆解

### 当前代码阅读

代码结构是 camera-state buffer + analytic scene image，复杂度为 medium。Buffer A 只持久化相机位置、鼠标角度、键盘输入和分辨率状态；真正的水花图形都在 Image pass 中通过平面、圆柱、球体解析相交和程序纹理生成。

- GLSL 行数：719
- GLSL 字节数：20139
- 主要函数名：`CameraDirInput`, `Collision_floor`, `CylinderIntersect`, `CylinderIntersectMin`, `GroundIntersectMin`, `KeyboardInput`, `PlaneIntersect`, `SetCamera`, `SphereIntersect`, `SphereIntersectMin`, `ToPolar`, `fbm`, `get_colorCylinder`, `get_colorSphere`, `get_color_floor`, `get_rings`, `get_voronoi_texture`, `hash13`, `hash22`, `key`, `load`, `mainImage`, `materialCloud`, `minDist`, `noise2`, `noise3`, `render`, `sdf`, `store`, `voronoi`

- bufferReads: 1
- textureSamples: 0
- loops: 6
- noiseMentions: 15
- raymarchMentions: 0
- sdfMentions: 4
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 3:keyboard /presets/tex00.jpg<br>0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Shader 内应用、小游戏、GUI 与文字系统、Hash、随机、噪声与 fBM、相机射线与解析几何求交。难度 4，定位：核心样本。

学习说明：

anime water splash FX 是一个动漫风格水花构造案例。它用平面承载水面图案，用圆柱表现上冲水柱，用球体/局部 SDF 近似水团和水雾，再用 Voronoi、噪声和极坐标环线做出白色破碎边、同心扩散圈和图形化泡沫。Buffer A 的主要价值是交互相机模板，而不是流体反馈模拟。

它适合放在教学手册的“风格化水体特效”章节：学习目标不是求解水动力，而是把水花拆成平面纹理、水柱贴花、水雾体积感和清晰的图形轮廓。

学习要点：
- get_voronoi_texture() 把极坐标、双层 Voronoi 和环形噪声混在一起，适合做漫画水花的破碎白边。
- get_rings() 用 length(p)、mod() 和噪声扰动生成扩散环线，比直接画圆更有水面冲击感。
- 水柱不是体积模拟，而是圆柱解析相交加包裹 Voronoi 纹理；两套 180 度旋转 UV 用来减轻接缝。
- get_colorSphere() 在简化 SDF 内做少量步进和颜色混合，给中心水团一点体积/云雾感。
- Buffer A 是交互相机状态，不是水花模拟状态；键鼠只改变观察方式，不改变水花形态。
- 这个作品的学习目标是动漫 FX 图形语言：清晰轮廓、破碎白边、环线节奏和色块组织，而不是真实流体。

练习方向：
- 第一阶段画冲击环。先在平面上用极坐标画同心扩散环，加入噪声扰动、断裂阈值、透明衰减和时间扩张，把纯圆环、破碎环、水面图案三版并排。目标是建立动漫水花的“图形节奏”，不是模拟流体。
- 第二阶段做 Voronoi 白边。写黑白 Voronoi 破碎 mask，调节 cell 大小、边缘宽度、双层 Voronoi 叠加、噪声扰动和阈值硬度，得到漫画 FX 常见的白色碎边。单独输出 mask，避免被蓝色水体材质掩盖。
- 第三阶段制作竖直水柱。用圆柱解析相交得到水柱几何，把 Voronoi 纹理包到柱面 UV 上，并使用两套 180 度旋转 UV 或等价方法检查接缝位置。水柱成立的关键是轮廓、贴花方向和接缝处理。
- 第四阶段制作中心水团。用球体或局部 SDF 加少量步进的云雾材质，和纯实体球、纯透明球、纯噪声球对比，训练“简单几何 + 局部体积感”表达水团、水雾和飞溅泡沫。
- 第五阶段建立三层合成。分别显示地面水纹、水柱、水团/水雾、边缘白线、局部阴影和最终合成，确认风格化水体来自图形轮廓、破碎白边、色块组织和少量体积感共同作用。
- 第六阶段研究色彩与轮廓。测试纯蓝、青白、漫画高对比、低饱和水墨四种配色，并分别调整白边厚度、暗部阴影和透明度。动漫 FX 的可读性通常比物理透明度更重要。
- 第七阶段复用相机状态。用 Buffer A 的 4x3 状态表做相机模板，录制默认视角、近景、水柱侧面和鼠标旋转四组教学预览。这个 buffer 的价值是交互相机，不是水花模拟。
- 第八阶段写类型边界。键鼠只改变观察方式，不改变水花形态；本条是动漫水花图形语言和解析几何贴花组合，不是真实流体解算、SPH、Navier-Stokes 或粒子飞溅模拟。

### 教学拆解建议

- 如果补录本地动图，优先录默认视角、水柱近景、鼠标旋转视角三段。
- 可拆出“Voronoi 水花边缘”“极坐标冲击环”“水柱 UV 接缝处理”“4x3 buffer 相机状态”四个教学小节。

## 其他信息

### 可复用技巧

- `get_voronoi_texture()` 把极坐标、双层 Voronoi 和环形噪声混在一起，适合做漫画水花的破碎白边。
- `get_rings()` 用 `length(p)`、`mod()` 和噪声扰动生成扩散环线，比直接画圆更有水面冲击感。
- 水柱不是体积模拟，而是圆柱解析相交加包裹 Voronoi 纹理；两套 180 度旋转 UV 用来减轻接缝。
- `get_colorSphere()` 在简化 SDF 内做少量步进和颜色混合，给中心水团一点体积/云雾感。
- Buffer A 只写 4x3 像素的小状态表，保存 `POSITION`、`TARGET`、`VMOUSE`、`PMOUSE` 等相机变量，是轻量交互相机模板。

### 局限

- 这是风格化动漫水花，不是物理水动力、SPH、FLIP 或真实粒子溅射模拟。
- Buffer A 是相机状态，不保存水花状态；键鼠只改变观察方式，不改变特效形态。
- 圆柱、球体和局部 SDF 只是水柱/水雾的图形近似，近距离或自由视角下会暴露简化。
- 当前没有本地样张；若用于前端教学，最好补录默认视角、近景和旋转视角。

### 质量审计记录

复查日期：2026-07-08

- 审计结论：本条目已完成视觉和源码质量审计，可作为风格化水花/动漫 FX 教学案例进入手册。
- 运行定位：当前没有本地样张，预览能力仍是 visual-only；但源码无缺失媒体输入，静态缩略图已足够判断主体视觉。
- 分类修正：旧草稿中的 cloud/atmosphere、audio-reactive 和真实 fluid 线索是机器误判；源码没有音频输入，也没有水动力模拟。
- 交互说明：键盘和鼠标只控制相机视角，不改变水花形态本身；前端教学说明应把它标成“可移动观察”的效果参考。

### 二次复查记录

复查日期：2026-07-03

这是一个风格化动画水花场景，不是普通水面 shader。Buffer A 的职责主要是持久化相机状态；真正的视觉主体在 Image pass：地面水纹、环形水花、圆柱/球体/体积状水雾通过解析相交和程序纹理组合出来。

源码关键路径：

- Common 提供 `ToPolar`、`hash22`、`voronoi`、`noise2`、`noise3`、`fbm` 等基础程序纹理函数。
- Buffer A 存 `POSITION`、`TARGET`、`VMOUSE`、`PMOUSE`、`RES_LAST` 等相机和输入状态。
- 键盘箭头 / WASD 控制相机移动，鼠标拖动会影响观察方向，因此交互重点是视角控制。
- Image pass 用 `get_voronoi_texture()` 和 `get_rings()` 生成偏漫画风的水面纹理、环形溅射线条和地面图案。
- 场景几何由 `PlaneIntersect`、`SphereIntersect`、`CylinderIntersect` 等解析相交函数构成，中心水花/水团再结合 `sdf` 和 `materialCloud` 做体积感。
- `get_color_floor`、`get_colorCylinder`、`get_colorSphere` 分别负责地面、水柱和水球/水雾的色彩风格。

可学习点：

- 适合学习“动漫水花”的图形语言：极简色块、Voronoi 破碎边、极坐标环线、局部阴影。
- Buffer 不是都等于模拟；本条 Buffer A 是相机状态机，值得作为 Shadertoy 交互相机模板收藏。
- 与真实流体相比，本条更适合做效果参考：用解析几何和纹理规律模拟水花观感，而不是做物理水解算。
