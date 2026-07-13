# Path Tracing (Disney BSDF)

```yaml
id: Dtl3WS
name: Path Tracing (Disney BSDF)
author: XT95
source_url: https://www.shadertoy.com/view/Dtl3WS
local_folder: assets/love-top-1000/000147-Dtl3WS-Path_Tracing_Disney_BSDF_
thumbnail: assets/love-top-1000/000147-Dtl3WS-Path_Tracing_Disney_BSDF_/thumbnail.jpg
render_sample: artifacts/render-samples/Dtl3WS-Path_Tracing_Disney_BSDF_.png
deep_status: reviewed_visual_and_code_path_tracing_visual_only
```

## 简介

Disney BSDF 茶具 path tracing shader。它用 SDF 建模茶壶、玻璃杯、茶水和面光，在 Buffer A 中按 diffuse/specular/refraction lobe 采样 Disney 风格 BSDF，Buffer B 做帧累积和相机状态，Image pass 做 ACES 输出。

## 视觉理解

本地截图是室内茶具 path tracing 场景：木纹桌面上有白色茶壶、透明玻璃茶杯和深色茶水，右上角有明亮矩形面光，桌面上可以看到噪声尚未完全收敛的采样颗粒。玻璃杯边缘、茶水吸收、白瓷茶壶高光和木纹 bump 都可读，说明本地 renderer 已能跑出主要视觉；但由于依赖 keyboard/cubemap/buffer 反馈，当前仍标为 visual-only。

原始描述 Tea time!，源码注释说明这是为清晰度而写的 Disney BSDF path tracer，包含 diffuse、specular 和 transmittance 三部分。

## 代码理解与教学拆解

### 当前代码阅读

这是 Common + Buffer A + Buffer B + Image 的多 pass path tracer。

关键路径：

- Common 定义随机数、采样、Fresnel、Schlick、GTR/GGX、Smith geometry、GGX VNDF sampling、tri-planar bump、camera data IO 和 SDF scene。
- 场景几何由 `teapot()` / `teapot2()`、`bowl()`、`tea()`、`boxLight()` 和地面 `p.y` 组成，`map()` 返回最近距离。
- `tex3D()` / `bumpMapping()` 用木纹 texture 做桌面 tri-planar bump，`getMaterial()` 根据 `map()` 命中的对象分配白瓷、玻璃杯、茶水、面光和金属/粗糙地面材质。
- `sampleDisneyBSDF()` 根据 diffuse、specular reflection、specular refraction 的权重选择 lobe：diffuse 用 cosine hemisphere，反射/折射用 GGX VNDF 微表面法线。
- `pathtrace()` 最多 8 bounce，遇到天空时采样 cubemap，遇到 emissive box light 时累积面光；透明介质用 `State` 记录是否处于 refraction 内部，并做 Beer-style absorption。
- Buffer A 生成 raw path traced frame，同时写入 first depth。
- Buffer B 默认 `MODE 1` 做累积平均；也保留 MODE 2 temporal reprojection。它还读取 mouse/keyboard，W/S 控制缩放，space 或相机变化时刷新累积。
- Image pass 从 Buffer B 读取累积结果，做 ACES tonemapping、暗角和 gamma。

这个样本适合学习“在 Shadertoy buffer 体系内组织一个清晰的 PBR path tracer”：SDF 场景、BSDF 采样、介质吸收、相机状态、累积 buffer 和 tone mapping 都放在可拆分的位置。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer01.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 2:texture /media/a/1f7dca9c22f324751f2a5a59c9b181dfe3b5564a04b724c657732d0bf09c99db.jpg<br>3:cubemap /media/a/585f9546c092f53ded45332b343144396c0b2d70d9965f585ebc172080d8aa58.jpg<br>0:buffer /media/previz/buffer01.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 2:keyboard /presets/tex00.jpg<br>1:buffer /media/previz/buffer00.png<br>0:buffer /media/previz/buffer01.png | 0:XsXGR8 |

### 教学拆解建议

- 和 `GLSL smallpt`、`Path Tracer MIS (progressive)`、`Path tracing cornellbox with MIS` 做 path tracing 主题页。
- 把 `sampleDisneyBSDF()` 拆成 lobe 权重、采样方向、pdf 和 throughput 四段解释。
- 给 viewer 增加“累积帧数/重置累积”显示，便于这类 shader 学习。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、反射、折射、Fresnel 与玻璃/水/晶体、SDF 基元、布尔组合与 Raymarching。难度 5，定位：参考样本。

学习说明：

Disney BSDF 茶具 path tracing shader。它用 SDF 建模茶壶、玻璃杯、茶水和面光，在 Buffer A 中按 diffuse/specular/refraction lobe 采样 Disney 风格 BSDF，Buffer B 做帧累积和相机状态，Image pass 做 ACES 输出。

学习要点：
- 把 BSDF 公式、SDF 场景、pathtrace loop、累积 buffer 和 tonemapping 分 pass/模块管理，复杂度会低很多。
- 透明材质需要维护 refracted state 和 last IOR，否则玻璃/液体内外切换很容易错。
- 用 first depth 写进 alpha，可为 temporal reprojection 或深度 rejection 留接口。
- path tracer 场景适合先做小 SDF 物体，茶壶/茶杯比大场景更容易观察材质差异。

练习方向：
- 第一阶段只调场景 SDF。渲染茶壶、玻璃杯、茶水、桌面和 box light，用 material id 色检查 `map()` 与 `getMaterial()`，先不要打开复杂 BSDF。
- 第二阶段拆 Disney lobe。 在 `sampleDisneyBSDF()` 中分别实现 diffuse、specular reflection、specular refraction 三个 lobe 的权重、采样方向、pdf 和 throughput。
- 第三阶段验证 lobe 选择概率。输出每条路径选择的 lobe id、pdf、throughput 和 bounce 深度，检查高 roughness、金属、玻璃三类材质的采样是否合理。
- 第四阶段维护透明介质状态。为玻璃杯与茶水维护 `State`：inside/outside、last IOR、absorption，并测试进入玻璃、进入茶水、离开介质的路径。
- 第五阶段搭多 pass 累积。Buffer A 写 raw path traced frame 与 first depth，Buffer B 做 progressive accumulation，并比较默认累积和 temporal reprojection 分支。
- 第六阶段拆输出后期。Image pass 做 ACES、vignette、gamma，同时记录累积帧数不足时玻璃噪声、面光噪声和火点表现。
- 第七阶段写进阶定位。把它接在 smallpt、MIS Cornell Box 之后学习；它是 Disney 风格 BSDF 与透明状态练习，不是完整 Disney principled 生产实现。

### 学习拆解与前端展示补充

- 增加 BSDF-lobe inspector。逐 bounce 显示 diffuse、specular reflection、specular refraction 权重、随机选择、sample direction、pdf、throughput 和贡献。
- 做 transparent-state debugger。展示 glass/tea 的 inside-outside 状态、last IOR、enter/exit event、Beer absorption、surface normal flip 和折射失败/全反射分支。
- 建 SDF-tea-scene material atlas。按 teapot、glass cup、tea volume、wood table、box light、environment cubemap 输出 material id、roughness、IOR、albedo、emission 和 bump 来源。
- 做 accumulation-quality lab。对比 Buffer A raw、Buffer B progressive average、temporal reprojection branch、first-depth alpha、reset condition、1/16/128/512 帧噪声和 Image ACES 输出。
- 前端展示建议：提供 Common/BufferA/BufferB/Image pass split、BSDF lobe probability chart、per-bounce path table、transparent medium state overlay、accumulation frame counter、reset/reprojection controls、cubemap/texture/keyboard badges 和“Disney 风格 BSDF 教学实现非完整 principled renderer”提示。

## 其他信息

### 可复用技巧

- 把 BSDF 公式、SDF 场景、pathtrace loop、累积 buffer 和 tonemapping 分 pass/模块管理，复杂度会低很多。
- 透明材质需要维护 refracted state 和 last IOR，否则玻璃/液体内外切换很容易错。
- 用 first depth 写进 alpha，可为 temporal reprojection 或深度 rejection 留接口。
- path tracer 场景适合先做小 SDF 物体，茶壶/茶杯比大场景更容易观察材质差异。
- 自动截图要给累积 buffer 足够时间，否则会保留明显 Monte Carlo 噪声。

### 局限

- 本地源码没有明显许可声明，复用前需要回到原始页面确认授权。
- 当前 viewer 只做 visual-only 验证：cubemap、keyboard、mouse 和累积交互路径没有完整人工操作测试。
- 源码注释说明 BSDF 目前只覆盖 diffuse、specular 和 transmittance，不是完整 Disney principled model。
- 多 pass 累积依赖帧历史，相机或输入变化后需要刷新，否则会混入旧样本。

### 二次复查记录

- 复查日期：2026-07-03
- 入库理由：高优先级，原因包括复杂技术、交互审计、多 pass 反馈和预览能力缺口；需要把 Disney BSDF 采样、透明介质状态和累积 buffer 单独固化为知识点。
- Pass / 状态结构：Common 保存 teapot/bowl/tea/box light SDF、采样和材质工具。Buffer A 读取木纹 texture、cubemap 和历史 buffer，执行 raw path tracing 并写 first depth。Buffer B 读取 keyboard、raw frame 和自身历史，`MODE 1` 做累积，保留 `MODE 2` temporal reprojection；Image 做 ACES、vignette 和 gamma。
- 核心算法：`sampleDisneyBSDF()` 在 diffuse、specular reflection、specular refraction lobe 间采样，反射/折射用 GGX VNDF；`State` 记录 refraction 内外、IOR 和吸收，`pathtrace()` 最多 8 bounce，命中 area light 或 cubemap 环境时累积能量。W/S 控制缩放，space 或相机变化会刷新累积。
- 资源判断：没有模型、视频、musicstream、sound 或 volume；依赖 texture、cubemap、keyboard 和反馈 buffer。场景几何全部来自 SDF。
- 预览边界：静态截图仍有 Monte Carlo 噪声，不能代表高样本收敛结果；keyboard 交互、相机变化后的 reset 和 temporal reprojection 分支未被前端自动覆盖。
- 知识库用途：适合作为“Disney BSDF lobe sampling”“SDF 茶具 path tracer”“透明介质状态/Beer 吸收”“累积 buffer 与深度 rejection”的路径追踪教学案例。

### 质量审计记录

审计结论：这是 SDF 茶具场景中的 Disney 风格 BSDF 路径追踪与多 pass 累积案例，源码没有明确统一许可证。它应作为 path tracing 材质体系的高级样本，重点不是茶具造型，而是 lobe sampling、透明介质状态和累积 buffer 组织。

教学拆解应按 pass 与函数分层：Common 放 SDF、材质和 BSDF 工具，Buffer A 执行 raw path tracing 并写 first depth，Buffer B 做累积/重投影状态，Image 做 ACES 输出。`sampleDisneyBSDF` 需要拆成 diffuse、specular reflection、specular refraction 的权重、采样方向、pdf 和 throughput；`State` 则讲 refraction 内外、IOR 与 Beer 吸收。

质量边界：当前只是 visual-only 静态复查，keyboard/mouse/cubemap/累积重置没有完整交互覆盖；BSDF 也不是完整 Disney principled。手册中应把它与 smallpt、MIS Cornell Box、progressive path tracing 串成进阶路径。
