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

## 简介

一个简单但完整的彩球 path tracer。它用解析球/平面求交生成大量随机球体，结合 DOF、motion blur、余弦半球采样和多次反弹，展示 path tracing 基础效果。

## 视觉理解

截图是明亮白色空间里大量彩色球体散落和漂浮，近处球体有柔和阴影，远处有明显景深模糊和采样噪声。画面是 path tracing 教学风格：简单几何、多彩材质、运动模糊和 DOF 都清楚可见。

球的数量很多，但主体不是 SDF，而是显式球/平面求交和随机采样的 path tracer。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，无外部资源。`intersectPlane` 和 `intersectUnitSphere` 做解析求交，`getSpherePosition`/`getMovingSpherePosition` 在网格中生成静态和运动球，`getSphereColor` 给每个格子随机颜色。`trace` 遍历网格附近候选球，返回最近命中、法线、距离和材质。

`mainImage` 中多 sample 构造随机相机射线，包含 depth of field；命中后用 `cosWeightedRandomHemisphereDirection2` 进行半球重要性采样，多次 bounce 累积路径追踪颜色。运动球位置随时间采样，因此可呈现 motion blur。

### 教学拆解建议

- 标签建议：path tracing、解析球求交、空间网格、DOF、motion blur、cosine hemisphere、NC-SA。
- 手册中应与 SDF raymarch 章节分开，突出“解析交点一次求准”和“距离场逐步逼近”的差异。
- 可补一张路径示意：camera ray、lens jitter、first hit、diffuse bounce、sky miss。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 法线、阴影、AO 与基础光照。辅助关联：相机射线与解析几何求交、Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：核心样本。

学习说明：

一个简单但完整的彩球 path tracer。它用解析球/平面求交生成大量随机球体，结合 DOF、motion blur、余弦半球采样和多次反弹，展示 path tracing 基础效果。

学习要点：
- 对球和平面，解析求交比 raymarch 更简单也更准确。
- 网格分区可减少需要测试的球数量，是大量随机球体的基础优化。
- DOF 通过镜头孔径随机偏移射线实现，motion blur 通过时间随机采样实现。
- 余弦加权半球采样是 diffuse path tracing 的基础模板。

练习方向：
- 第一阶段先建立解析求交基线。实现 `intersectPlane` 与 `intersectUnitSphere`，只渲染一个地面和一个球，输出 hit distance、normal、albedo 和是否命中；这一步用于和 SDF raymarch 区分开：球和平面用解析公式更简单也更准确。
- 第二阶段加入随机球场。实现 `getSpherePosition` 和 `getMovingSpherePosition`，让每个 grid cell 里按 hash 生成球的位置、半径和颜色；先用 debug 视图显示 cell id 与球心，确认随机场是稳定的而不是每帧跳变。
- 第三阶段做网格候选遍历优化。让 ray 沿空间网格路径只测试附近 cell 的球，并和全量遍历比较求交次数；学习重点是大量解析物体可以靠空间分区降低成本，不必把一切改成距离场。
- 第四阶段分解相机随机采样。分别开启 per-pixel jitter、镜头孔径 jitter、焦平面重瞄和 per-sample time jitter，单独观察抗锯齿、景深和运动模糊各自从哪里来。
- 第五阶段实现 diffuse path tracing。将 path depth 设为 1、2、4，用 `cosWeightedRandomHemisphereDirection2` 生成半球反弹方向，并用 surface color 作为 throughput 连乘；比较间接光增强和噪声增长。
- 第六阶段测试采样成本。固定场景与 path depth，只改变 `SAMPLES`，记录单 pass 无跨帧累积时的噪声、细节、耗时和高光稳定性；这篇适合让学习者直观看到 Monte Carlo 采样的平方根收敛。
- 第七阶段加运动球体。用 per-sample time 采样运动球位置，对比静态球、整帧统一时间、每个 sample 随机时间三种版本；明确 motion blur 是时间域采样平均，不是后处理拖影。
- 最后把它整理成 analytic path tracing 入门模板：解析求交、空间网格裁剪、多样本相机、有限反弹、无跨帧累积五个模块都可以独立替换和教学演示。

### 学习拆解与前端展示补充

- 这篇要从 SDF 章节中明确区分出来：它用解析球/平面求交和 path tracing 采样，而不是 raymarch 距离场。前端分类和教学书都应把它归为 analytic intersection path tracer。
- 学习拆解建议沿着采样链路展示：相机 ray、pixel jitter、lens jitter、focus plane、first hit、diffuse bounce、sky miss、throughput 累乘。这样用户能从一条路径理解 DOF、motion blur 和多次反弹都是“对不同维度随机采样后求平均”。
- 空间网格优化值得可视化：当前 ray 经过哪些 grid cell、每个 cell 中的静态球/运动球候选、实际命中的最近球。这个视图能解释为什么大量球体不需要逐个全局测试。
- 噪声与成本应作为核心教学内容：`SAMPLES`、`PATHDEPTH`、DOF 半径和 motion blur 时间采样都会增加方差或成本。前端应能显示 1/2/4 bounce、不同 sample count 和有无跨帧累积的差异。
- 前端展示建议：做成“解析 path tracer 彩球实验台”，主视口旁放路径示意、grid traversal、采样参数、DOF/motion blur 开关和噪声对比；同时显示 NC-SA 授权边界，避免被误当作可自由商用模板。

## 其他信息

### 可复用技巧

- 对球和平面，解析求交比 raymarch 更简单也更准确。
- 网格分区可减少需要测试的球数量，是大量随机球体的基础优化。
- DOF 通过镜头孔径随机偏移射线实现，motion blur 通过时间随机采样实现。
- 余弦加权半球采样是 diffuse path tracing 的基础模板。

### 局限

- 单 pass 没有跨帧累积，截图噪声明显。
- 场景几何简单，重点在采样算法而非复杂材质。
- 权利标记含 creative commons/commercial restriction，公开用途要过滤。

### 二次复查记录

这条应放在“解析求交 path tracing 入门”章节，不能归成 SDF 球群。它用 `intersectPlane` 和 `intersectUnitSphere` 做精确几何求交，`trace` 在空间网格中遍历候选 cell，每个 cell 测一个静态球和一个随时间下落的运动球。这样大量球体不需要全量遍历，而是沿 ray 的网格路径逐格测试。

采样部分很完整。`SAMPLES=8` 控制每像素多次随机采样，`PATHDEPTH=4` 控制最多反弹次数；`MOTIONBLUR` 通过每个 sample 使用略微不同的 `time` 实现，`DEPTHOFFIELD` 通过镜头孔径随机偏移 ray origin 并重新瞄准焦平面实现。每次 diffuse bounce 用余弦加权半球采样更新方向，颜色以 throughput 形式连乘。

教学时应强调它展示的是 path tracing 的骨架：解析求交、空间加速、DOF、motion blur、随机半球反弹、有限 samples 带来的噪声。它没有跨帧累积，所以单帧会粗糙，但这恰好适合说明采样数和噪声的关系。源码为 Creative Commons Attribution-NonCommercial-ShareAlike 4.0，复用和发布要受 NC-SA 约束。

### 质量审计记录

审计结论：这篇应归入 CC BY-NC-SA analytic-intersection path tracer / DOF-motion-blur sampling / grid-pruned sphere field。它不是 SDF 球群，而是一个解析求交 path tracing 入门样本。

教学手册中建议按采样链路讲：`intersectPlane` 与 `intersectUnitSphere` 直接求精确交点；`trace` 沿空间网格路径只测试附近 cell 的静态球和运动球，避免全场遍历。`SAMPLES=8` 做每像素多样本，`PATHDEPTH=4` 做有限反弹；`MOTIONBLUR` 通过每个 sample 使用不同 `time`，`DEPTHOFFIELD` 通过随机镜头孔径偏移 ray origin 并重新瞄准焦平面。diffuse bounce 用 `cosWeightedRandomHemisphereDirection2`，颜色作为 throughput 连乘。

质量边界：源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 4.0。它没有跨帧累积，单帧噪声明显；学习重点是随机采样、解析求交和有限 path depth 的关系，复用或公开发布要遵守 NC-SA。
