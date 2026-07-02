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
draft_source: curation/generated/shaders/XdBGzd-Sphere_-_projection.md
```

## 视觉判断

本地截图确认它是屏幕空间球体投影的解析几何教学 shader，不是天体视觉。画面中有地面网格、几个 3D 球体、红色投影椭圆、黄色椭圆轴线和白色像素面积数字。红色曲线展示世界空间球体投影到屏幕后得到的椭圆边界。

这个条目的学习价值在几何投影、LOD 估算和调试可视化。它适合归入 shader-fundamentals、patterns-geometry、lighting-materials，也可辅助理解“屏幕空间覆盖面积”如何用于对象简化、粒子/植被 LOD 或可见性估算。

## 代码理解

单 Image pass，无外部输入。核心是 `projectSphere`，输入球体 `vec4(center,radius)`、相机矩阵和焦距，输出投影面积、中心、两条轴向量，以及隐式椭圆方程的 6 个系数。它先把球心变到 camera space，再根据球心位置、半径、焦距推导出屏幕椭圆的面积、中心和轴。

`iSphere` 做真实 ray-sphere intersection，用来绘制 3D 球体；`ssSphere` 做简化软阴影；`gridTextureGradBox` 用 `dFdx/dFdy` 生成抗锯齿地面网格；`SampleDigit` / `PrintInt` 在屏幕上画像素面积数字。

`mainImage` 构造绕原点旋转的相机和 view ray，先渲染地面/球体/光照，再对 3 个球体调用 `projectSphere`。随后用隐式椭圆方程 `a*x*x + b*x*y + c*y*y + d*x + e*y + f` 计算当前像素到投影边界的近似距离，叠加红色椭圆、黄色主轴/副轴、红色中心点和面积数字。`showMaths` 随时间淡入淡出，控制解析覆盖层显示强度。

## 重写简介

Sphere - projection 是一个解析投影教学 shader：它同时渲染 3D 球体和该球体在屏幕上的椭圆投影，并给出屏幕像素覆盖面积。它适合作为 LOD、屏幕空间估算和几何调试可视化参考，而不是作为自然天体或 SDF 场景参考。

## 可复用技巧

- 用 camera-space 球心和半径直接推导屏幕椭圆，比对物体采样或包围盒估算更精确。
- 把解析结果转成隐式椭圆方程，片元里可直接画出投影边界。
- 同时画中心点、两条轴和面积数字，能让数学推导变成可检查的 debug overlay。
- `dFdx/dFdy` 可用于程序网格抗锯齿，不需要贴图。
- 在完整场景上叠加解析可视化，有助于检查投影公式和真实 ray hit 是否一致。

## 局限

- 这是球体投影专用公式，不能直接套到任意 mesh 或非均匀缩放物体。
- 代码包含不少调试绘制函数，移植时要把“计算投影”和“可视化 overlay”拆开。
- 当球体接近相机或穿过近裁剪面时，公式边界需要额外工程保护。
- 本条目已完成源码和本地截图复核，源码声明 MIT 许可证。

## 复核证据

- 本地截图：`artifacts/render-samples/XdBGzd-Sphere_-_projection.png`
- 本地源码：`assets/love-top-1000/000150-XdBGzd-Sphere_-_projection/image.glsl`
- Pass：single image pass，无外部输入。
