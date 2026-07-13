# Analytical Motionblur 3D

```yaml
id: MdB3Dw
name: Analytical Motionblur 3D
author: iq
source_url: https://www.shadertoy.com/view/MdB3Dw
local_folder: assets/love-top-1000/000145-MdB3Dw-Analytical_Motionblur_3D
thumbnail: assets/love-top-1000/000145-MdB3Dw-Analytical_Motionblur_3D/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_mit
```

## 简介

Analytical Motionblur 3D 可作为“无需时间超采样的几何运动模糊”模板。它最适合用于球体、胶囊、线性移动简单体等可写解析求交的对象；对复杂 mesh 或 SDF 场景则需要近似或回到多采样。

## 视觉理解

Analytical Motionblur 3D 是一个教学型 motion blur 示例：灰色背景中一颗球沿曲线高速运动，球体不是多次采样叠出来的拖影，而是用解析覆盖率直接混合出的连续模糊形状。

原始标签包括：3d, blur, motionblur, motion, analytic。

原始描述线索：Analytic motion blur. A sphere is checked for intersection while moving linearly. The resulting equation is a quadratic in two parameters (distance and time), and returns the time coverage of the swept disk over the aperture of the camera for a given ray

它的重点不是后处理，也不是 SDF 场景，而是“移动球体 vs 相机射线”的时空解析求交。这个条目适合归入 analytic motion blur / ray intersection 教学案例。

## 代码理解与教学拆解

### 当前代码阅读

代码结构是单 image pass 的解析运动模糊，复杂度为 medium，许可证为 MIT。

主要技术归类为：lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；simulation: simulation / iterative state；postprocess: postprocess / screen filter。

- GLSL 行数：156
- GLSL 字节数：5274
- 主要函数名：`getPosition`, `getVelocity`, `iSphere`, `mainImage`

- bufferReads: 0
- textureSamples: 0
- loops: 2
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

核心链路：

- `getPosition(time)` 和 `getVelocity(time)` 定义球中心的线性近似运动；主路径里把速度缩放到一帧时间 `ve/24.0`。
- 移动球求交函数 `iSphere(ro, rd, sp, ve, out nor)` 把距离 `t` 和快门时间 `s` 放在同一个方程中求解，得到命中时段 `[ta,tb]` 的覆盖率。
- 代码用命中区间中点重新求一次球面交点和 normal，再用 `res.y` 作为球体颜色与背景的混合权重。
- 文件保留了 `#else` brute force 分支：对 32 个时间样本逐次做静态球求交，可用于和解析版本对照。
- 最终只做简单 diffuse / ambient 和 gamma，没有 temporal buffer，也没有屏幕空间 blur kernel。

### 教学拆解建议

- 可抽取 `iSphere` 为“moving sphere intersection”参考片段。
- 前端源码入口应标出 `USE_ANALYTICAL_MBLUR` 和 brute force 对照分支。
- 如果做教学页面，建议并排展示解析覆盖率和 32 samples 结果。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：相机射线与解析几何求交。难度 3，定位：教程样本。

学习说明：

Analytical Motionblur 3D 可作为“无需时间超采样的几何运动模糊”模板。它最适合用于球体、胶囊、线性移动简单体等可写解析求交的对象；对复杂 mesh 或 SDF 场景则需要近似或回到多采样。

学习要点：
- 对可解析几何，直接求快门时间覆盖率通常比屏幕后处理 blur 更稳定。
- 用解析结果返回 coverage，再对背景和物体色混合，可以避免大量时间采样。
- 保留 brute force 分支做视觉对照，是写教学 shader 时很有价值的结构。
- 单次着色取时间区间中点，能把成本压低到近似普通 raytrace。

练习方向：
- 第一阶段只保留静止球体。确认普通 `iSphere` 返回距离、normal、命中深度和背景混合，再把球心改成 `getPosition(time)` 控制的线性运动，先关闭模糊。
- 第二阶段推导移动球覆盖率。把快门时间 `s` 作为变量带入球心位置和 ray-sphere 二次方程，求命中时间区间 `[ta,tb]` 与 coverage。
- 第三阶段输出解析调试图。把 coverage、`ta/tb`、区间中点、命中深度和球面 normal 分别显示成灰度/伪彩，确保公式结果能被直接检查。
- 第四阶段打开 brute force 对照。用 32 个时间样本累积普通静态球结果，和解析覆盖率在轮廓、高速运动、低速运动、相机近距下做左右分屏。
- 第五阶段调快门参数。把快门时间、中点着色、速度缩放和球半径做成可调参数，观察拖影长度、亮度覆盖率和物体光照 normal 之间的误差。
- 第六阶段测试遮挡局限。扩展到两个互相穿越或一前一后遮挡的移动球，记录 coverage 组合、深度排序和半透明混合出现的问题。
- 第七阶段和其它模糊方法对比。用同一运动轨迹比较解析 coverage、时间超采样、velocity buffer 后处理三种方法，说明质量、成本和适用场景。
- 第八阶段写边界说明。它不是屏幕空间通用 motion blur；优势只在可解析线性运动几何上，核心学习点是在求交方程里同时解空间和快门时间。
- 增加时空求交仪表盘。显示 ray 参数 `t`、快门时间 `s`、移动球中心、二次方程系数、命中区间 `[ta,tb]` 和 coverage，把运动模糊从“拖影”还原成几何覆盖问题。
- 做解析/brute-force 差值图。并排显示解析 coverage、32 次时间采样平均、二者差值和中点 normal 着色误差，解释解析版轮廓准但光照未完整积分。
- 建快门参数面板。控制快门长度、球速、半径、时间区间中点/多点着色，观察拖影长度、亮度和法线变化之间的关系。
- 做遮挡失败示例。两个移动球、移动球穿过静止墙、前后交错三种场景，标出 coverage 混合和深度排序为何不再简单。
- 前端展示建议：提供 analytical/bruteforce toggle、coverage heatmap、coefficient table、shutter slider、occlusion caveats 和 MIT 许可提示。

## 其他信息

### 可复用技巧

- 对可解析几何，直接求快门时间覆盖率通常比屏幕后处理 blur 更稳定。
- 用解析结果返回 coverage，再对背景和物体色混合，可以避免大量时间采样。
- 保留 brute force 分支做视觉对照，是写教学 shader 时很有价值的结构。
- 单次着色取时间区间中点，能把成本压低到近似普通 raytrace。

### 局限

- 示例只覆盖线性移动球体；旋转物体、形变物体、遮挡排序复杂场景不能直接套用。
- 只在区间中点着色，和 32 次 brute force 的外观会有差异，尤其是光照和 normal 在快门内变化较大时。
- 这不是屏幕空间通用 motion blur，不能拿来直接模糊任意已有帧。
- no external media dependency detected

### 二次复查记录

Analytical Motionblur 3D 的教学价值在于它把运动模糊从“后处理拖影”拉回到几何求交问题。普通 ray-sphere intersection 只求沿射线距离 `t`；这里球心还随快门时间 `s` 线性移动，于是问题变成“射线在快门区间 [0,1] 内有多少时间被扫过的球覆盖”。`iSphere(ro, rd, sp, ve, nor)` 返回的 `res.y` 就是这个覆盖率。

函数内部把球心速度 `ve`、相机到球心向量 `rc`、射线方向 `rd` 组合成若干点积：`A/B` 是静态球求交的常见项，`C/D/E` 描述速度和射线/相对位置的关系。求出命中时间区间 `[ta,tb]` 后，代码取区间中点重新计算一次距离和 normal，只着色一次，再用覆盖率把物体色与背景混合。

源码保留 brute force 分支是手册里最该展示的部分。关闭 `USE_ANALYTICAL_MBLUR` 后，它会采 32 个快门时间点逐个做静态球求交再平均；解析版本则用一个方程直接得到覆盖率。两者差异主要来自解析版本只在中点着色，所以轮廓覆盖很准，但快门期内光照/法线变化不会完整积分。

迁移时可以把它作为“可解析形体的廉价运动模糊”模板：球、胶囊、圆盘、线段、粒子光斑等对象很适合；复杂 mesh、SDF 组合、相互遮挡或旋转形变则很难直接套。它和屏幕空间 velocity blur 的定位不同，前者知道几何扫掠体，适合少量关键快速物体；后者适合整帧已有图像的统一后处理。

### 质量审计记录

审计结论：这是 MIT 许可的解析几何运动模糊教学样本，适合放在 ray intersection / motion blur 章节。它的核心不是后处理拖影，而是移动球体与相机 ray 在快门时间内的覆盖率。

教学拆解应围绕 `iSphere(ro, rd, sp, ve)`：普通 ray-sphere 求交只解距离 `t`，这里把球心线性速度和快门时间 `s` 纳入同一方程，求出命中时间区间 `[ta,tb]` 与 coverage；随后取区间中点重新求 normal 和 shading，再用 coverage 混合背景。`#else` brute force 32 samples 分支应作为解析法对照。

质量边界：只适合线性移动可解析几何；旋转、形变、复杂遮挡、SDF 场景和全屏任意图像不能直接套用。手册中应把它与 velocity buffer blur、时间超采样 blur 做方法对比。
