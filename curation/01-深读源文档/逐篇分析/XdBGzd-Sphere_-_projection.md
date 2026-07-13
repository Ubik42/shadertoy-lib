# Sphere - projection

```yaml
id: XdBGzd
name: Sphere - projection
author: iq
source_url: https://www.shadertoy.com/view/XdBGzd
local_folder: assets/love-top-1000/000150-XdBGzd-Sphere_-_projection
thumbnail: assets/love-top-1000/000150-XdBGzd-Sphere_-_projection/thumbnail.jpg
render_sample: artifacts/render-samples/XdBGzd-Sphere_-_projection.png
deep_status: reviewed_visual_and_code_mit
```

## 简介

Sphere - projection 是一个解析投影教学 shader：它同时渲染 3D 球体和该球体在屏幕上的椭圆投影，并给出屏幕像素覆盖面积。它适合作为 LOD、屏幕空间估算和几何调试可视化参考，而不是作为自然天体或 SDF 场景参考。

## 视觉理解

本地截图确认它是屏幕空间球体投影的解析几何教学 shader，不是天体视觉。画面中有地面网格、几个 3D 球体、红色投影椭圆、黄色椭圆轴线和白色像素面积数字。红色曲线展示世界空间球体投影到屏幕后得到的椭圆边界。

这个条目的学习价值在几何投影、LOD 估算和调试可视化。它适合归入 shader-fundamentals、patterns-geometry、lighting-materials，也可辅助理解“屏幕空间覆盖面积”如何用于对象简化、粒子/植被 LOD 或可见性估算。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，无外部输入。核心是 `projectSphere`，输入球体 `vec4(center,radius)`、相机矩阵和焦距，输出投影面积、中心、两条轴向量，以及隐式椭圆方程的 6 个系数。它先把球心变到 camera space，再根据球心位置、半径、焦距推导出屏幕椭圆的面积、中心和轴。

`iSphere` 做真实 ray-sphere intersection，用来绘制 3D 球体；`ssSphere` 做简化软阴影；`gridTextureGradBox` 用 `dFdx/dFdy` 生成抗锯齿地面网格；`SampleDigit` / `PrintInt` 在屏幕上画像素面积数字。

`mainImage` 构造绕原点旋转的相机和 view ray，先渲染地面/球体/光照，再对 3 个球体调用 `projectSphere`。随后用隐式椭圆方程 `a*x*x + b*x*y + c*y*y + d*x + e*y + f` 计算当前像素到投影边界的近似距离，叠加红色椭圆、黄色主轴/副轴、红色中心点和面积数字。`showMaths` 随时间淡入淡出，控制解析覆盖层显示强度。

### 教学拆解建议

- 补一页说明 camera space 下球心/半径如何推导屏幕椭圆。
- 把计算函数和 debug overlay 绘制拆开讲，便于工程复用。
- 与包围盒投影、屏幕空间 AABB、粒子 impostor 做对照。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 相机射线与解析几何求交。辅助关联：2D 形状函数、mask 与抗锯齿、Bloom、景深、运动模糊、色调映射与风格化后期。难度 3，定位：教程样本。

学习说明：

Sphere - projection 是一个解析投影教学 shader：它同时渲染 3D 球体和该球体在屏幕上的椭圆投影，并给出屏幕像素覆盖面积。它适合作为 LOD、屏幕空间估算和几何调试可视化参考，而不是作为自然天体或 SDF 场景参考。

学习要点：
- 用 camera-space 球心和半径直接推导屏幕椭圆，比对物体采样或包围盒估算更精确。
- 把解析结果转成隐式椭圆方程，片元里可直接画出投影边界。
- 同时画中心点、两条轴和面积数字，能让数学推导变成可检查的 debug overlay。
- dFdx/dFdy 可用于程序网格抗锯齿，不需要贴图。

练习方向：
- 先实现真实 `iSphere()` 和地面网格渲染，建立可以和投影公式对照的 3D 场景。地面网格建议用 `dFdx/dFdy` 抗锯齿，顺便学习解析调试画面如何保持清晰。
- 单独调用 `projectSphere()`，把屏幕面积、中心、主轴/副轴和隐式椭圆 6 个系数输出成调试表或颜色编码。先验证数据随球体远近、半径和视角变化的趋势，再画 overlay。
- 用隐式椭圆方程在片元里画红色投影边界，并叠加黄色轴线、中心点和像素面积数字。把 overlay 强度做成时间或键盘开关，方便在真实球体和数学结果之间切换。
- 比较解析投影椭圆与真实 ray-sphere 命中轮廓，特别检查远近、不同半径、画面边缘和强透视情况下的误差。这个练习能直接说明解析估算为什么适合 LOD 和调试。
- 把 `projectSphere` 的计算函数和 overlay 绘制函数拆成两个模块，做一个只返回面积和屏幕椭圆的工程版。这样后续可用于粒子 impostor、屏幕空间标签、可见性估算或屏幕占比 LOD。
- 做一组 LOD 决策实验。根据解析面积切换高模、低模、billboard 或直接剔除，再和用包围盒屏幕 AABB 的估算对比。这个练习能把数学推导连接到真实工程用途。
- 增加数值保护测试：近裁剪面、球体穿过相机、半径过大、画面边缘和焦距变化都要跑一遍。每个异常都记录返回值应该 clamp、丢弃还是降级。
- 最后整理适用边界：公式专用于球体，非均匀缩放、mesh 物体、拉长 capsule 和复杂实例不能直接套用。把这些写成测试清单，避免把教学公式误用到任意对象。

## 其他信息

### 可复用技巧

- 用 camera-space 球心和半径直接推导屏幕椭圆，比对物体采样或包围盒估算更精确。
- 把解析结果转成隐式椭圆方程，片元里可直接画出投影边界。
- 同时画中心点、两条轴和面积数字，能让数学推导变成可检查的 debug overlay。
- `dFdx/dFdy` 可用于程序网格抗锯齿，不需要贴图。
- 在完整场景上叠加解析可视化，有助于检查投影公式和真实 ray hit 是否一致。

### 局限

- 这是球体投影专用公式，不能直接套到任意 mesh 或非均匀缩放物体。
- 代码包含不少调试绘制函数，移植时要把“计算投影”和“可视化 overlay”拆开。
- 当球体接近相机或穿过近裁剪面时，公式边界需要额外工程保护。
- 本条目已完成源码和本地截图复核，源码声明 MIT 许可证。

### 复核证据

- 本地截图：`artifacts/render-samples/XdBGzd-Sphere_-_projection.png`
- 本地源码：`assets/love-top-1000/000150-XdBGzd-Sphere_-_projection/image.glsl`
- Pass：single image pass，无外部输入。

### 二次复查记录

这篇是“解析投影/屏幕空间估算”的核心教学样本。它不只是把 3D 球画出来，而是同时展示球在相机平面上的投影椭圆、中心、轴向和像素面积。学习它时应把 `projectSphere` 的输出理解成调试数据：面积可服务 LOD，椭圆可服务遮挡/覆盖范围，中心和轴可服务屏幕空间标注或 impostor。

它的好处在于把数学结果落回画面验证。`iSphere` 负责真实 ray-sphere 命中，`projectSphere` 负责解析覆盖，主函数再把隐式椭圆方程、主轴副轴和数字面积覆盖到同一张图上。读者可以直接比较红色椭圆是否包住真实球体，这比单纯列公式更适合学习。

边界也要讲清楚：这是球体专用解析式，接近相机或跨过近裁剪面时需要额外保护；对 mesh、非均匀缩放体或凹形物体不能直接套用。它适合放在相机、投影、LOD 与调试可视化章节，而不是自然天体分类。

### 质量审计记录

审计结论：这是解析球体屏幕投影与调试可视化教学样本，源码为 MIT。它应放在相机/投影/LOD 章节，而不是球体外观或自然天体分类。

教学拆解应把 `projectSphere` 和 overlay 分开：前者在 camera space 中由球心、半径和焦距推导屏幕椭圆、面积、中心、轴和隐式方程；后者用真实 ray-sphere 命中、红色椭圆、黄色轴线和面积数字验证公式。这样读者能看到数学估算如何落到调试画面。

质量边界：公式专用于球体，近裁剪面和相机附近需要保护，不能直接推广到 mesh 或非均匀缩放体。手册中应与屏幕 AABB、包围盒投影和 impostor LOD 做对照。
