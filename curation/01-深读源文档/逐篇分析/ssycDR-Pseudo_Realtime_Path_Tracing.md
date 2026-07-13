# Pseudo Realtime Path Tracing

```yaml
id: ssycDR
name: Pseudo Realtime Path Tracing
author: Shane
source_url: https://www.shadertoy.com/view/ssycDR
local_folder: assets/love-top-1000/000143-ssycDR-Pseudo_Realtime_Path_Tracing
thumbnail: assets/love-top-1000/000143-ssycDR-Pseudo_Realtime_Path_Tracing/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_texture_input
```

## 简介

Pseudo Realtime Path Tracing 可作为“少样本伪路径追踪”的工程参考。它牺牲物理严谨性，用窄 cone 反射、低分辨率渲染、时间混合、随机发光 tile 和 bloom 换取实时可看的彩色 GI。

## 视觉理解

Pseudo Realtime Path Tracing 是一个彩色发光瓷砖房间里的伪实时路径追踪场景：中央黑色反射球、墙面/地面方块网格、随机发光色块和柔和多次反弹共同形成 demo scene 风格的全局照明。

原始标签包括：global, illumination, tracing, realtime, path, quad, faux, emissive。

原始描述线索：Using a pseudo path tracing technique to produce a simple realtime scene lit up with multiple emitters.

它应归类为 realtime path tracing / emissive tiled room，而不是未归类效果。外部纹理用于给发光格子取色和 bloom jitter，但几何主要由程序化球体、盒体相交和格子距离场生成。

## 代码理解与教学拆解

### 当前代码阅读

代码结构是 path tracing accumulation buffer + presentation/bloom image，复杂度为 medium-high。

主要技术归类为：sdf-distance-field: SDF / distance field；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：694
- GLSL 字节数：24367
- 主要函数名：`boxIntersect`, `cosDir`, `distField`, `getNorm`, `hash21`, `hash22`, `hash23`, `intersect`, `mainImage`, `rot`, `rot2`, `sBox`, `sBoxS`, `sphereIntersect`, `sphereNorm`

- bufferReads: 1
- textureSamples: 5
- loops: 4
- noiseMentions: 4
- raymarchMentions: 0
- sdfMentions: 5
- lightingMentions: 9
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png<br>1:texture /media/a/cb49c003b454385aa9975733aff4571c62182ccdda480aaba9a8d250014f00ec.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 1:texture /media/a/92d7758c402f0927011ca8d0a7e40251439fba3a1dac26f5b8b62026323501aa.jpg<br>0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

核心链路：

- `Buffer A` 限制最大渲染高度为 540，再由 `Image` upsample，降低路径追踪成本。
- 场景交点只有两类：`sphereIntersect` 命中中央球，`boxIntersect` 命中房间墙/地/顶；`intersect` 返回最近距离和对象 ID。
- 球面和墙面都用方块 grid SDF 生成瓷砖边界，墙面通过 `distField` 做错行、随机 subdivision 和 rounded square。
- 发光格子颜色来自 `iChannel1` 纹理采样；球面按经纬方格随机点亮，墙面按 cell ID 和高度筛选，形成多 emitter 照明。
- 每像素每帧 `sampNum=16`，每样本最多 4 bounce。反弹方向不是完整半球随机，而是 `rd = normalize(ref + rrd*rough)`，即围绕理想反射方向的窄 cone，减少收敛噪声。
- 结果与上一帧按 `blendNum=4` 混合，没有 reprojection，因此质量更平滑但会有 ghosting。`Image` pass 追加廉价硬件 bloom、`tanh` tone 和 gamma。

### 教学拆解建议

- 前端源码入口应优先跳到 `buffer_a.glsl` 的 `intersect`、`distField` 和 bounce loop。
- 可抽取“narrow-cone reflection path tracing”与“emissive tile room”两个技术点。
- 本地预览需检查两个 texture 是否都已拉取并能被 renderer 采样。
- 教学书里应明确它与无偏 path tracing、screen-space bloom、temporal accumulation 的区别。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、SDF 基元、布尔组合与 Raymarching。难度 5，定位：参考样本。

学习说明：

Pseudo Realtime Path Tracing 可作为“少样本伪路径追踪”的工程参考。它牺牲物理严谨性，用窄 cone 反射、低分辨率渲染、时间混合、随机发光 tile 和 bloom 换取实时可看的彩色 GI。

学习要点：
- 场景几何刻意限制为解析球和盒体，复杂视觉主要来自 emissive tile pattern 与多 bounce 反弹。
- 对 demo 级 GI，可以让反弹围绕镜面方向小范围随机，而不是全半球随机，以显著降低噪声。
- 发光体不一定要真实灯具，tile pattern 的 emissive cell 可以制造丰富色彩反弹。
- 低分辨率 path trace + presentation pass 上采样，是实时 shader 常见性能策略。

练习方向：
- 第一阶段先建立低成本渲染框架。Buffer A 只渲染较低高度或较低分辨率，Image pass 负责上采样、tone mapping 和 gamma；在还没有多 bounce 前先记录帧率、噪声和边缘锯齿，作为后面所有效果取舍的基线。
- 第二阶段只做解析几何求交。保留球、盒、墙面三类命中，输出 hit distance、normal、material id 和 surface color 的 debug 图；这一步要确认 pseudo path tracer 的复杂度不是来自几何，而是来自发光 tile 和反弹策略。
- 第三阶段拆解 `distField()` 的图案系统。在墙面或球面上单独显示 cell id、随机值、emissive mask、纹理取色和最终发光强度；学习目标是把“程序化灯箱墙”看成可控光源布置，而不是普通贴图。
- 第四阶段实现最小 bounce loop。每次命中时先累加 `emissive * throughput`，再用 `throughput *= surfaceColor` 带走表面颜色，最后更新 ray origin/direction；分别关闭 emissive、surface tint、多 bounce，看彩色 GI 是在哪一步出现的。
- 第五阶段对比采样策略。实现一个全半球 diffuse 版本，再实现 `normalize(ref + randomDir * rough)` 的窄 cone 版本，固定 sample 数比较噪声、能量分布和镜面方向保留程度；结论要写清楚：它用偏向反射方向的采样换取 demo 里更干净的画面。
- 第六阶段加入 temporal accumulation。先做简单上一帧混合，再故意移动相机或改变灯格，观察 ghosting、拖影和收敛速度；这篇适合用来说明“实时好看”和“物理/时序严格”不是同一个目标。
- 第七阶段整理 presentation pass。依次打开硬件 bloom、jitter、`tanh` 压亮和 gamma，记录每个后处理对“看起来像实时路径追踪”的贡献；避免把 bloom 强化后的视觉误认为真实全局光照精度。
- 最后把这个案例改写成学习模板：保留低分辨率 trace、多 bounce 框架、emissive tile、窄 cone 采样四个核心，删除依赖具体纹理的装饰项，形成一个可复用的“伪实时 GI 房间”实验。

### 学习拆解与前端展示补充

- 推荐学习定位：放在“实时视觉策略里的伪路径追踪”参考样本。它不适合作为物理正确 path tracing 入门公式，而适合讲 Shadertoy 如何用低分辨率、多 bounce 框架、发光格子和后处理做出近似 GI 观感。
- 前端分层建议：将 Buffer A 标成低分辨率 trace/accumulation，Image 标成上采样、bloom、tone mapping。学习标签中核心应是 narrow-cone reflection、emissive tile room、temporal accumulation，纹理输入只作为颜色随机源与 bloom jitter。
- 关键运行展示：提供关闭 bloom、关闭 temporal blend、单 bounce、多 bounce、半球采样与窄 cone 采样的对照截图。学习者需要看到“看起来干净”来自采样方向和后期取舍，不是无偏收敛。
- 参数实验建议：调每帧 sample 数、bounce 数、rough cone 半径、blendNum、低分辨率渲染高度、emissive cell 强度。重点记录噪声、拖影、过曝、彩色反弹和帧率的关系。
- 前端展示建议：详情页应给出 texture dependency 与 pseudo boundary，源码快捷入口优先跳到 `intersect`、`distField`、bounce loop 和 Image bloom 段；同类案例应和 reservoir、path tracing accumulation、postprocess bloom 做横向对照。

## 其他信息

### 可复用技巧

- 对 demo 级 GI，可以让反弹围绕镜面方向小范围随机，而不是全半球随机，以显著降低噪声。
- 发光体不一定要真实灯具，tile pattern 的 emissive cell 可以制造丰富色彩反弹。
- 低分辨率 path trace + presentation pass 上采样，是实时 shader 常见性能策略。
- 时间混合能提升样本质量，但没有 reprojection 时要接受动态 ghosting。
- 外部纹理可以作为颜色随机源，而不是最终贴图主体。

### 局限

- 作者明确称为 pseudo path tracing，结果不应当作物理正确参考。
- 依赖两个本地纹理输入；素材缺失时发光格子的颜色和 bloom jitter 会变化。
- 时间混合无 reprojection，摄像机或灯光快速变化会拖影。

### 二次复查记录

Pseudo Realtime Path Tracing 是理解“为什么很多 Shadertoy path tracing 叫 pseudo”的好案例。它确实有 path loop、throughput、emissive contribution 和多 bounce，但它并不追求严格能量守恒或无偏采样。作者明确采用窄 cone 反射、低分辨率 buffer、固定混合和廉价 bloom，让少样本也能实时可看。

Buffer A 的几何只有中央球和房间盒体，全部用解析相交。复杂感来自表面 pattern：`distField` 把墙面划成错行、随机细分、圆角方块，部分 cell 从纹理取色后变成 emissive tile；球面也用类似网格随机点亮。路径循环每帧 16 samples、最多 4 bounce，命中后先累加 `emissive * through`，再用 `through *= oCol` 把表面颜色带给后续反弹。

它的关键近似是反弹方向：不是对半球 BRDF 做完整采样，而是 `rd = normalize(ref + rrd * rough)`，围绕理想反射方向加一点随机扰动。这样更像“模糊反射 cone tracing”，噪声比漫反射半球采样低，画面也更亮、更 demo scene，但物理意义弱。教学上要把它当作实时视觉策略，而不是严谨 path tracing 公式。

Image pass 进一步说明这种工程取舍：Buffer A 限制渲染高度，再由 Image 上采样；硬件 bloom 用随机纹理和 mip 采样扩散亮部；`tanh` tone 和 gamma 让发光 tile 的高动态范围更容易看。它适合教“实时小场景 GI 的拼装思维”：几何要简单，光源要程序化，采样要集中，后期要补足。

### 质量审计记录

审计结论：这是 demo 取向的伪实时路径追踪/发光 tile 房间案例，源码没有明确统一许可证且依赖纹理。它应放在 PBR/path tracing 章节的“实时视觉策略”分支，而不是无偏 path tracing。

教学拆解应按取舍讲：Buffer A 限制高度降低成本，场景只有解析球和盒体，复杂度来自 `distField` 的 emissive tile pattern；每帧 16 samples、最多 4 bounce，命中后累加 emissive 并更新 throughput；反弹方向用 `normalize(ref + rrd*rough)` 围绕镜面方向窄 cone 采样，牺牲物理严谨性换低噪声。Image pass 再上采样、硬件 bloom、tanh tone 和 gamma。

质量边界：作者明确称 pseudo，时间混合无 reprojection，会 ghosting；发光格颜色和 bloom jitter 受纹理影响。手册中应和无偏 path tracing、screen-space bloom、temporal accumulation 分别对照。
