# Fast edge detection

```yaml
id: 4s2XRd
name: Fast edge detection
author: nimitz
source_url: https://www.shadertoy.com/view/4s2XRd
local_folder: assets/love-top-1000/000153-4s2XRd-Fast_edge_detection
render_sample: artifacts/render-samples/4s2XRd-Fast_edge_detection.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa
```

## 视觉判断

截图是俯视角的随机几何体场景，圆球/盒子混合分布在灰绿色背景上。物体边缘有黑色描边和 toon shading，橙色物体与灰色物体的轮廓都很清楚。

## 代码理解

单 Image pass。场景由周期网格中的随机物体组成：`map` 先把空间按 6 单位重复，hash cell id 后旋转局部坐标，再在 box SDF 和 shell sphere SDF 之间按随机值混合，返回距离和材质 id。

关键在 `march` 的边缘检测。普通 raymarch 记录当前步长 `h` 和总距离 `d.x`，同时维护最小距离 `md`。当 `h < EDGE_SIZE` 且当前真实距离开始变大时，说明 ray 刚越过一个距离场“折返/近切”的区域，代码把这一段标记为 edge distance `d.y`。最后如果触发了 edge，就用 `smoothstep` 把 `md` 转为描边强度；否则 edge 强度为 1。

着色部分仍然是常规 raymarch：命中后算四面体差分法线、漫反射、specular、fresnel、雾和暗角。最终 `col *= mix(rz.z,1.,smoothstep(30.,40.,rz.y))` 把边缘强度乘到颜色上，且远处描边逐渐随雾消失。

## 重写简介

一个基于 raymarch 步进历史的快速描边技术 demo。它不做屏幕空间 Sobel，而是在 march 时观察最小距离和步长变化，检测射线擦过 SDF 表面的地方，直接输出 toon 风格边缘。

## 可复用技巧

- 在 raymarch 循环里记录最小距离，可低成本捕捉轮廓/折线边缘。
- 描边距离与雾混合，可以避免远处黑线过密。
- 材质 id 可以直接来自 cell hash，配合周期场景快速形成大量随机物体。

## 局限

- 作者提醒该方法对退化或不连续 SDF 敏感，可能出现 false positive。
- `EDGE_SIZE` 和 `SMOOTH` 与场景尺度绑定，换场景需要调参。
- 对严格真实几何边缘和接触阴影没有区分，本质是风格化检测。

## 二次复查记录

这篇是“raymarch 内部插桩”的经典小案例。它的描边不是后处理 Sobel，也不是显式法线夹角检测，而是在 sphere tracing 过程中记录最小距离 `md`、上一轮步长 `h` 和当前距离 `res.x` 的变化。射线擦过表面或穿过 SDF 折返区域时，即使没有真正命中，也会留下一个足够小的最小距离，代码就把它解释成轮廓线。

教学时最值得强调的是：SDF raymarch 的循环不仅能输出命中点，还能输出“过程中观察到的近似信息”。`march` 返回的 `vec4(d, md, id)` 把深度、边缘强度和材质 id 一起带出，使描边和场景渲染共享一次 march。这样比屏幕空间边缘检测更贴近几何，但也更依赖距离场连续性和步进尺度。

它的局限也正是教学重点。`EDGE_SIZE` 和 `SMOOTH` 是场景尺度参数，物体太小、SDF 不连续或布尔折叠太激烈时都会出假边。学习者可以把它理解成“低成本 toon edge 的启发式方法”，适合风格化 SDF 场景，不适合严肃 CAD 或真实几何轮廓判定。

## 后续复查重点

- 做一页对比：march 内部 edge、法线夹角 edge、深度/法线 Sobel edge。
- 在示意图里标出 `h < EDGE_SIZE && h < res.x` 为什么表示擦边/折返。
- 记录参数调节经验：场景尺度、最大步数、雾化远处描边的关系。

## 质量审计记录

审计结论：这是 raymarch 过程内边缘检测案例，源码标注 CC BY-NC-SA 3.0。它适合放在 toon/outline 章节，但要明确它不是屏幕空间 Sobel，而是利用 sphere tracing 过程中的最小距离和步长变化。

教学拆解应围绕 `march` 返回值讲：主距离决定命中，最小距离 `md` 记录擦边程度，材质 id 跟随 cell hash 输出。`h < EDGE_SIZE` 且距离开始变大时，可被解释为射线靠近过表面但离开了，最终转成描边强度并随雾淡出。

质量边界：这是风格化启发式方法，参数与场景尺度绑定，对不连续或退化 SDF 敏感。手册中应安排它与法线夹角、深度/法线 Sobel 做对照。
