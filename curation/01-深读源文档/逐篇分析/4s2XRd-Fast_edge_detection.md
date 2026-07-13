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

## 简介

一个基于 raymarch 步进历史的快速描边技术 demo。它不做屏幕空间 Sobel，而是在 march 时观察最小距离和步长变化，检测射线擦过 SDF 表面的地方，直接输出 toon 风格边缘。

## 视觉理解

截图是俯视角的随机几何体场景，圆球/盒子混合分布在灰绿色背景上。物体边缘有黑色描边和 toon shading，橙色物体与灰色物体的轮廓都很清楚。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass。场景由周期网格中的随机物体组成：`map` 先把空间按 6 单位重复，hash cell id 后旋转局部坐标，再在 box SDF 和 shell sphere SDF 之间按随机值混合，返回距离和材质 id。

关键在 `march` 的边缘检测。普通 raymarch 记录当前步长 `h` 和总距离 `d.x`，同时维护最小距离 `md`。当 `h < EDGE_SIZE` 且当前真实距离开始变大时，说明 ray 刚越过一个距离场“折返/近切”的区域，代码把这一段标记为 edge distance `d.y`。最后如果触发了 edge，就用 `smoothstep` 把 `md` 转为描边强度；否则 edge 强度为 1。

着色部分仍然是常规 raymarch：命中后算四面体差分法线、漫反射、specular、fresnel、雾和暗角。最终 `col *= mix(rz.z,1.,smoothstep(30.,40.,rz.y))` 把边缘强度乘到颜色上，且远处描边逐渐随雾消失。

### 教学拆解建议

- 做一页对比：march 内部 edge、法线夹角 edge、深度/法线 Sobel edge。
- 在示意图里标出 `h < EDGE_SIZE && h < res.x` 为什么表示擦边/折返。
- 记录参数调节经验：场景尺度、最大步数、雾化远处描边的关系。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：SDF 基元、布尔组合与 Raymarching、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 3，定位：教程样本。

学习说明：

一个基于 raymarch 步进历史的快速描边技术 demo。它不做屏幕空间 Sobel，而是在 march 时观察最小距离和步长变化，检测射线擦过 SDF 表面的地方，直接输出 toon 风格边缘。

学习要点：
- 这篇的描边发生在 raymarch 循环内部，不是屏幕空间后处理；因此它能复用一次 march 同时拿到命中深度、材质 id 和擦边信息。
- `md` 记录射线全过程中的最小距离，`h` 与当前距离变化用于判断射线是否靠近过表面又离开；这是理解“擦边轮廓”的关键。
- `EDGE_SIZE`、`SMOOTH` 和场景尺度强绑定，描边稳定性来自参数与 SDF 尺寸的匹配，而不只是公式本身。
- 远处描边随雾淡出，可以避免大量重复物体在远景堆成黑线；这是 toon 风格场景中很实用的可读性处理。
- 周期网格、cell hash 和随机 SDF 混合只是演示场景，但它很好地展示了材质 id、重复空间和描边结果如何通过同一个 march 返回。

练习方向：
- 第一阶段建立简化场景。在只包含球和盒子的 SDF 场景里实现 `march` 返回 `depth/minDistance/materialId`，先把全过程最小距离 `md` 可视化成灰度图。
- 第二阶段检测擦边趋势。记录上一步 distance、当前 distance 和最小 distance，把“距离开始变大”的位置标红，确认它捕捉的是射线掠过物体边缘时的局部最小值。
- 第三阶段调描边尺度。调整 `EDGE_SIZE`、`SMOOTH` 与物体尺寸，保存过小、合适、过大三种结果，记录漏检、断线、边缘变粗和远景噪点。
- 第四阶段比较其它描边。做 raymarch 内部擦边检测、法线夹角描边、深度/法线 Sobel 后处理三组对照，比较接触边、轮廓边、远景重复物体和同材质交界。
- 第五阶段接回复杂场景。把随机 cell 场景、material id 和距离雾接回去，让描边强度随深度衰减，观察重复物体远景是否堆成黑线。
- 第六阶段测试退化 SDF。用非严格距离场、重复空间边界和 sharp boolean 测试描边稳定性，记录参数与场景尺度绑定的问题。
- 第七阶段做时间线调试。选一条固定屏幕射线，输出每一步的 `t`、distance、minDistance 和 edge trigger，画成折线或表格，帮助理解“擦过又离开”的边缘判定不是最终命中点判定。
- 第八阶段移植到自己的 SDF 小场景。把方法放进机器人、建筑或抽象雕塑里，记录需要重新调哪些常量；如果场景尺度变了但参数不变，描边会变成漏线或黑块。
- 第九阶段写方法边界。整理这类方法适合几何轮廓风格化，不适合精确屏幕后处理边缘或任意图像边缘检测。
- 增加 march-edge timeline。对单条 ray 显示每步 `t`、distance、previous h、minDistance、edge trigger、material id 和最终描边强度。
- 做 outline method compare。并排比较 march 内部擦边检测、法线夹角、深度 Sobel、法线 Sobel 和传统 toon outline 的接触边/轮廓边表现。
- 建尺度参数扫描。调 `EDGE_SIZE`、`SMOOTH`、物体尺寸、最大步数、雾距离和非严格 SDF，记录断线、假边、黑块和远景堆线。
- 做场景结构剥离。分别展示周期 cell、随机 box/sphere、材质 id、普通 shading、edge mask、雾化淡出和最终 toon 结果。
- 前端展示建议：提供 raymarch-step edge table、minDistance graph、outline-method comparison、EDGE_SIZE/SMOOTH sweeps、scene-layer toggles、CC BY-NC-SA badge 和“启发式 SDF 描边非通用图像边缘检测”提示。

## 其他信息

### 可复用技巧

- 在 raymarch 循环里记录最小距离，可低成本捕捉轮廓/折线边缘。
- 描边距离与雾混合，可以避免远处黑线过密。
- 材质 id 可以直接来自 cell hash，配合周期场景快速形成大量随机物体。

### 局限

- 作者提醒该方法对退化或不连续 SDF 敏感，可能出现 false positive。
- `EDGE_SIZE` 和 `SMOOTH` 与场景尺度绑定，换场景需要调参。
- 对严格真实几何边缘和接触阴影没有区分，本质是风格化检测。

### 二次复查记录

这篇是“raymarch 内部插桩”的经典小案例。它的描边不是后处理 Sobel，也不是显式法线夹角检测，而是在 sphere tracing 过程中记录最小距离 `md`、上一轮步长 `h` 和当前距离 `res.x` 的变化。射线擦过表面或穿过 SDF 折返区域时，即使没有真正命中，也会留下一个足够小的最小距离，代码就把它解释成轮廓线。

教学时最值得强调的是：SDF raymarch 的循环不仅能输出命中点，还能输出“过程中观察到的近似信息”。`march` 返回的 `vec4(d, md, id)` 把深度、边缘强度和材质 id 一起带出，使描边和场景渲染共享一次 march。这样比屏幕空间边缘检测更贴近几何，但也更依赖距离场连续性和步进尺度。

它的局限也正是教学重点。`EDGE_SIZE` 和 `SMOOTH` 是场景尺度参数，物体太小、SDF 不连续或布尔折叠太激烈时都会出假边。学习者可以把它理解成“低成本 toon edge 的启发式方法”，适合风格化 SDF 场景，不适合严肃 CAD 或真实几何轮廓判定。

### 质量审计记录

审计结论：这是 raymarch 过程内边缘检测案例，源码标注 CC BY-NC-SA 3.0。它适合放在 toon/outline 章节，但要明确它不是屏幕空间 Sobel，而是利用 sphere tracing 过程中的最小距离和步长变化。

教学拆解应围绕 `march` 返回值讲：主距离决定命中，最小距离 `md` 记录擦边程度，材质 id 跟随 cell hash 输出。`h < EDGE_SIZE` 且距离开始变大时，可被解释为射线靠近过表面但离开了，最终转成描边强度并随雾淡出。

质量边界：这是风格化启发式方法，参数与场景尺度绑定，对不连续或退化 SDF 敏感。手册中应安排它与法线夹角、深度/法线 Sobel 做对照。
