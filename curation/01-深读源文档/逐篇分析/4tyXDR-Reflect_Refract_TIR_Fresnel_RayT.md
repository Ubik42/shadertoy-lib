# Reflect Refract TIR Fresnel RayT

```yaml
id: 4tyXDR
name: Reflect Refract TIR Fresnel RayT
author: demofox
source_url: https://www.shadertoy.com/view/4tyXDR
local_folder: assets/love-top-1000/000116-4tyXDR-Reflect_Refract_TIR_Fresnel_RayT
thumbnail: assets/love-top-1000/000116-4tyXDR-Reflect_Refract_TIR_Fresnel_RayT/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_refraction_fresnel
```

## 简介

透明玻璃材质的反射折射与菲涅耳教学案例。它用 cubemap 作为环境、checkerboard 作为参照平面，主物体默认是玻璃球；相机光线命中玻璃后按 Fresnel 权重混合外部反射和内部折射路径，内部路径会多次反射并按距离累积吸收。适合作为透明材质光线追踪的入门范例。

## 视觉理解

缩略图是一个深蓝近黑的透明玻璃球，放在灰白棋盘平台上，背景是柔焦的 cubemap 环境。球体内部能看到环境和棋盘的扭曲反射/折射，球下有清晰接触阴影，边缘反射更强，中心区域透射更明显。这个画面非常适合作为玻璃、Fresnel、全反射和 Beer 吸收的基础教学案例。

它不是路径追踪噪声型作品，而是一个单 Image pass 的教育向 ray tracer。场景元素很少：一个主物体、一个棋盘盒/平台、一个环境 cubemap、一个方向光。少量对象让反射、折射、全内反射和吸收的职责非常清楚。

## 代码理解与教学拆解

### 当前代码阅读

这是一个解析几何 ray tracer。源码顶部用 `#define` 暴露参数：外部折射率 `1.00029`、内部折射率 `1.125`、物体类型、基础反射率、Beer 吸收系数、是否启用 refraction/reflection/Fresnel，以及 16 次 jittered SSAA。

核心函数分工如下：

- `RayIntersectSphere`、`RayIntersectBox`、`RayIntersectPlane` 做解析求交，返回命中距离和法线。主物体可在球、盒、几何宝石之间切换，缩略图使用球。
- `LightPixel` 做环境光、方向光、简单阴影和可选高光。棋盘平台的接触阴影通过从平台点朝光源方向再求交主物体实现。
- `FresnelReflectAmount` 使用 Schlick approximation。若光线从高折射率介质进入低折射率介质，会计算 `sinT2`；当 `sinT2 > 1.0` 时返回 1，表示 total internal reflection。
- `GetSceneRayColor` 表示“离开主物体后看到什么”：命中棋盘盒则返回带光照的 checkerboard，否则采样 cubemap。
- `GetObjectInternalRayColor` 是玻璃教学核心。光线进入物体后，在最多 `MAX_RAY_BOUNCES` 次循环中求内部交点，累积 Beer 吸收 `exp(-OBJECT_ABSORB * distance)`，按 Fresnel 权重把一部分光折射出物体采样外部场景，另一部分沿反射方向继续在物体内部弹射。
- `RayTracePixelColor` 从相机光线出发，先测试棋盘/平台，再测试主物体；命中主物体时分别计算反射方向和折射方向，把外部反射色与内部折射/全反射色混合。
- `mainImage` 做 orbit camera、鼠标控制和 4x4 jittered supersampling，最后进行 gamma correction。

这个 shader 的教学价值在于它把折射路径拆得很显性：第一次进入物体用外部到内部的折射率比，内部每次出射用内部到外部的折射率比；全反射不是单独画的特效，而是 Fresnel 函数返回 1 后让光线继续走 `reflect` 路径。

### 教学拆解

建议按五步学习：

1. 先读解析求交：球、盒、平面各自返回距离和法线，理解它和 SDF raymarching 的区别。
2. 再读 `FresnelReflectAmount`：Schlick 近似给出角度相关反射率，`sinT2 > 1` 就是全内反射触发条件。
3. 再读 `RayTracePixelColor`：表面第一次命中时同时产生 reflection 和 refraction 两条路径，分别取外部场景色和内部传播色。
4. 再读 `GetObjectInternalRayColor`：光线在玻璃内部一边尝试折射出射，一边沿反射路径继续，Beer 吸收让走得越远的光颜色越暗、越偏色。
5. 最后读 `mainImage` 的抗锯齿和鼠标 orbit，相机/采样部分与材质物理部分解耦，便于改成固定镜头或替换物体。

如果要让学生改 shader，可以优先改 `REFRACTIVE_INDEX_INSIDE`、`OBJECT_ABSORB`、`OBJECT_TYPE` 和 `MAX_RAY_BOUNCES`。这些参数能直观看到玻璃变水晶、变浓色球、变宝石形体或内部反射次数不足造成的差别。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：相机射线与解析几何求交、PBR、BRDF、粗糙度与金属度、纹理、Cubemap、视频与外部媒体。难度 4，定位：进阶样本。

学习说明：

透明玻璃材质的反射折射与菲涅耳教学案例。它用 cubemap 作为环境、checkerboard 作为参照平面，主物体默认是玻璃球；相机光线命中玻璃后按 Fresnel 权重混合外部反射和内部折射路径，内部路径会多次反射并按距离累积吸收。适合作为透明材质光线追踪的入门范例。

学习要点：
- 透明材质调试需要一个有高频参照的背景，checkerboard 和 cubemap 都能让折射扭曲变得可见。
- Fresnel 应同时影响反射和透射权重；边缘视角反射更强，正视角透射更强。
- 全内反射可以自然来自折射率和入射角判断，不需要手工画亮边。
- Beer absorption 应按光线在介质内走过的距离累积，不能只乘一个固定颜色。

练习方向：
- 先写最小解析求交框架：球、平面、盒子各自返回 hit distance、normal、material id，用棋盘平台和 cubemap 背景做折射参照；这一步不要急着加玻璃颜色，目标是确认射线方向、法线朝向、内外介质判断都稳定。
- 实现 `FresnelReflectAmount` 时把它拆成三张调试图：Schlick 反射率、折射方向是否有效、最终反射/透射权重。尤其要在从高折射率进入低折射率时计算 `sinT2`，让边缘高亮来自物理入射角，而不是额外描边。
- 专门做一次全反射练习：把相机放到玻璃体内部或让射线从玻璃射向空气，当 `sinT2 > 1.0` 时只走反射分支；截图对比普通 Fresnel、接近临界角、完全内反射三种状态，建立 TIR 的直觉。
- 玻璃内部路径不要写成一次 refract 后直接采样背景，而是循环求交、反射、再次出射；每次命中都更新当前介质、法线朝向和 ray origin 偏移，记录 bounce 序列，理解透明材质为什么比普通镜面更依赖路径状态。
- Beer absorption 用“实际内部路径长度”累计，先输出 path length，再输出 `exp(-absorbColor * length)`，最后再乘到透射颜色上；和固定蓝绿色 tint 版本做对照，说明厚处更深、薄边更亮的透明体积感来自路径长度差异。
- 把 SSAA、`MAX_RAY_BOUNCES`、对象数量拆成三个性能档位：教学档保持清晰路径，展示档提高采样，低配档减少内部反弹；透明材质 shader 很容易把抗锯齿和多次折反射混在一起，需要单独记录成本来源。
- 扩展练习可以加入 rough refraction、色散和 caustics 的伪实现，但文档中要标出它们不是本例核心；本例最适合学习解析 ray tracing 中透明材质的 Fresnel/TIR/Beer absorption 主链路。
- 最后写一个“和路径追踪的边界”小结：这里有多次确定性射线和 cubemap 背景，但没有随机采样、能量守恒的 BSDF 积分、真实焦散或粗糙微表面统计，所以它是透明材质教学 ray tracer，不是完整离线路径追踪器。

### 学习拆解与前端展示补充

- 增加 analytic-raytracing inspector。显示相机射线、球/盒/平面解析求交、命中法线、材质 ID、棋盘平台和 cubemap 环境采样。
- 做 Fresnel-TIR debugger。分别输出 Schlick 反射率、入射角、折射率比、`sinT2`、全内反射触发状态、反射权重和透射权重。
- 建 internal-bounce path viewer。逐 bounce 显示内部交点、法线翻转、反射方向、折射出射方向、ray origin 偏移、路径长度和是否继续在介质内弹射。
- 做 Beer-absorption lab。把内部 path length、`exp(-absorb*distance)`、固定 tint、真实距离吸收和不同 `MAX_RAY_BOUNCES` 结果并排比较。
- 前端展示建议：提供 ray path overlay、Fresnel/TIR charts、internal bounce table、Beer absorption controls、object-type switcher、SSAA/bounce performance presets、cubemap dependency badge 和“透明材质解析 ray tracer 教学样本非完整路径追踪器”提示。

## 其他信息

### 可复用技巧

- 透明材质调试需要一个有高频参照的背景，checkerboard 和 cubemap 都能让折射扭曲变得可见。
- Fresnel 应同时影响反射和透射权重；边缘视角反射更强，正视角透射更强。
- 全内反射可以自然来自折射率和入射角判断，不需要手工画亮边。
- Beer absorption 应按光线在介质内走过的距离累积，不能只乘一个固定颜色。
- 单 Image pass 也可以做教育向 ray tracer，只要对象数量少、求交解析、反弹次数有限。

### 局限

- 这不是完整物理路径追踪；没有 rough refraction、色散、能量严格守恒、多光源重要性采样或真实 caustics。
- 主物体和棋盘都是解析几何，没有模型资源；真实复杂玻璃模型需要另外的 mesh/ray intersection 或 SDF 表达。
- 透明效果依赖 cubemap，缺少环境贴图时折射/反射会失去大量可读信息。
- `MAX_RAY_BOUNCES` 和 16 次 SSAA 会增加成本，移动端或低性能 viewer 需要降级。
- 参数是教学向宏开关，适合实验，不适合直接当材质系统接口。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：优先级 96；这是反射/折射/Fresnel/TIR 教学链路中结构最清楚的解析 ray tracer 样本。
- 视觉复查：缩略图为透明深蓝玻璃球、棋盘平台、柔焦 cubemap 背景和接触阴影。边缘强反射、中心折射和内部暗色吸收都清晰可见。
- Pass / 状态结构：单 Image pass，输入 cubemap ch0；没有 buffer feedback。`mainImage` 负责 orbit camera 和 16 次 jittered SSAA。
- 源码关键点：`FresnelReflectAmount` 中的 Schlick 和 TIR 判断、`GetObjectInternalRayColor` 的多次内部反射与 Beer 吸收、`GetSceneRayColor` 的棋盘/环境分支、`RayTracePixelColor` 的反射折射混合是阅读主轴。
- 资源判断：没有模型资源；主物体、平台和阴影全由解析求交生成。外部资源是 cubemap 环境贴图。
- 后续可扩展笔记：拆成“Schlick Fresnel 与 TIR”“Beer absorption by path length”“analytic ray tracing vs SDF raymarching”“透明材质调试背景设计”四个教学条目。

### 质量审计记录

- 分类确认：应放在透明/折射/Fresnel/TIR 基础教程章节。它是解析 ray tracer 教学样本，不是 SDF 或路径追踪噪声型作品。
- 技术可信度：现有分析准确覆盖 Schlick Fresnel、TIR 判断、内部多 bounce、Beer 吸收、棋盘/环境调试背景和解析求交。需要保留“非完整物理路径追踪”的边界。
- 学习价值：适合作为透明材质学习链路的起点。读者能先理解折射率、内部/外部状态、全反射和吸收，再进入钻石、宝石、SDF 内部 march 等复杂案例。
- 对照关系：可与 simple refraction test、A lonely diamond、Creation Stone、Raytraced Quartic Surface 对照；本例负责最清晰的基础折射概念。
