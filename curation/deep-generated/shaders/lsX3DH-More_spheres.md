# More spheres

```yaml
id: lsX3DH
name: More spheres
author: reinder
source_url: https://www.shadertoy.com/view/lsX3DH
local_folder: assets/love-top-1000/000187-lsX3DH-More_spheres
render_sample: artifacts/render-samples/lsX3DH-More_spheres.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是明亮白色空间里大量彩色球体散落和漂浮，近处球体有柔和阴影，远处有明显景深模糊和采样噪声。画面是 path tracing 教学风格：简单几何、多彩材质、运动模糊和 DOF 都清楚可见。

球的数量很多，但主体不是 SDF，而是显式球/平面求交和随机采样的 path tracer。

## 代码理解

单 Image pass，无外部资源。`intersectPlane` 和 `intersectUnitSphere` 做解析求交，`getSpherePosition`/`getMovingSpherePosition` 在网格中生成静态和运动球，`getSphereColor` 给每个格子随机颜色。`trace` 遍历网格附近候选球，返回最近命中、法线、距离和材质。

`mainImage` 中多 sample 构造随机相机射线，包含 depth of field；命中后用 `cosWeightedRandomHemisphereDirection2` 进行半球重要性采样，多次 bounce 累积路径追踪颜色。运动球位置随时间采样，因此可呈现 motion blur。

## 重写简介

一个简单但完整的彩球 path tracer。它用解析球/平面求交生成大量随机球体，结合 DOF、motion blur、余弦半球采样和多次反弹，展示 path tracing 基础效果。

## 可复用技巧

- 对球和平面，解析求交比 raymarch 更简单也更准确。
- 网格分区可减少需要测试的球数量，是大量随机球体的基础优化。
- DOF 通过镜头孔径随机偏移射线实现，motion blur 通过时间随机采样实现。
- 余弦加权半球采样是 diffuse path tracing 的基础模板。

## 局限

- 单 pass 没有跨帧累积，截图噪声明显。
- 场景几何简单，重点在采样算法而非复杂材质。
- 权利标记含 creative commons/commercial restriction，公开用途要过滤。

## 二次复查记录

这条应放在“解析求交 path tracing 入门”章节，不能归成 SDF 球群。它用 `intersectPlane` 和 `intersectUnitSphere` 做精确几何求交，`trace` 在空间网格中遍历候选 cell，每个 cell 测一个静态球和一个随时间下落的运动球。这样大量球体不需要全量遍历，而是沿 ray 的网格路径逐格测试。

采样部分很完整。`SAMPLES=8` 控制每像素多次随机采样，`PATHDEPTH=4` 控制最多反弹次数；`MOTIONBLUR` 通过每个 sample 使用略微不同的 `time` 实现，`DEPTHOFFIELD` 通过镜头孔径随机偏移 ray origin 并重新瞄准焦平面实现。每次 diffuse bounce 用余弦加权半球采样更新方向，颜色以 throughput 形式连乘。

教学时应强调它展示的是 path tracing 的骨架：解析求交、空间加速、DOF、motion blur、随机半球反弹、有限 samples 带来的噪声。它没有跨帧累积，所以单帧会粗糙，但这恰好适合说明采样数和噪声的关系。源码为 Creative Commons Attribution-NonCommercial-ShareAlike 4.0，复用和发布要受 NC-SA 约束。

## 后续复查重点

- 标签建议：path tracing、解析球求交、空间网格、DOF、motion blur、cosine hemisphere、NC-SA。
- 手册中应与 SDF raymarch 章节分开，突出“解析交点一次求准”和“距离场逐步逼近”的差异。
- 可补一张路径示意：camera ray、lens jitter、first hit、diffuse bounce、sky miss。

## 质量审计记录

审计结论：这篇应归入 CC BY-NC-SA analytic-intersection path tracer / DOF-motion-blur sampling / grid-pruned sphere field。它不是 SDF 球群，而是一个解析求交 path tracing 入门样本。

教学手册中建议按采样链路讲：`intersectPlane` 与 `intersectUnitSphere` 直接求精确交点；`trace` 沿空间网格路径只测试附近 cell 的静态球和运动球，避免全场遍历。`SAMPLES=8` 做每像素多样本，`PATHDEPTH=4` 做有限反弹；`MOTIONBLUR` 通过每个 sample 使用不同 `time`，`DEPTHOFFIELD` 通过随机镜头孔径偏移 ray origin 并重新瞄准焦平面。diffuse bounce 用 `cosWeightedRandomHemisphereDirection2`，颜色作为 throughput 连乘。

质量边界：源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 4.0。它没有跨帧累积，单帧噪声明显；学习重点是随机采样、解析求交和有限 path depth 的关系，复用或公开发布要遵守 NC-SA。
