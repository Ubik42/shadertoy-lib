# when voxels wed pixels

```yaml
id: MsKfRw
name: when voxels wed pixels
author: flockaroo
source_url: https://www.shadertoy.com/view/MsKfRw
local_folder: assets/love-top-1000/000159-MsKfRw-when_voxels_wed_pixels
render_sample: artifacts/render-samples/MsKfRw-when_voxels_wed_pixels.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa
```

## 简介

一个把 SDF、体素 DDA 和图像排线结合的 shader。第一 pass 同时追踪光滑 torus SDF 与体素化版本，第二 pass 根据亮度和图像梯度叠加轮廓、纸张噪声和多方向 crosshatch。

## 视觉理解

截图像一张铅笔/钢笔素描：中心是由体素块和光滑 SDF 混合出的环状雕塑，表面有交叉排线、纸张噪声和深色轮廓。既能看出 3D 体积，又故意保留像素/体素颗粒。

## 代码理解与教学拆解

### 当前代码阅读

两 pass 结构。Buffer A 渲染 3D 物体和基础灰度明暗，Image pass 把它变成手绘排线风格。

Buffer A 的几何来自一组扭转/旋转的 torus SDF。`distTor` 使用 quaternion 辅助构造两个噪声扰动的环面，随机纹理在多个尺度上扰动距离场。场景同时提供连续 SDF march 和体素 DDA：`gridStep` 以 `GRID=.05` 穿过体素格，`checkSolid` 在体素中心采样 SDF 判断占用；`march` 则做传统连续 raymarch。

`stepAny` 是标题里 voxels wed pixels 的关键。它分别跑体素版本和连续版本，并通过 `distGradX` 让两者的半径略有差异，返回背景、平滑 SDF 或体素命中中更近的结果。这样同一个物体既有连续曲面，又有局部块状截面。阴影也调用 `stepAny`，AO 可以用真实随机半球采样或简化的 fake voxel AO。

Image pass 读取 Buffer A，并用随机纹理扰动采样位置。`getGrad` 从图像亮度估计边缘梯度，三层 outline 根据梯度强度逐步压暗。排线部分准备 5 个方向的 hatch pattern，根据亮度阈值逐层启用，再叠加纸张噪声和 vignette，得到铅笔素描感。

### 教学拆解建议

- 标签建议：SDF voxel hybrid、DDA voxelization、crosshatch、screen-space outline、stylized rendering、CC BY-NC-SA。
- 手册中建议画出 Buffer A 几何混合与 Image pass 排线后处理两张图。
- 可和 Minecraft 对比：Minecraft 是原生整数体素，本条是 SDF 派生体素化。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：体素、网格遍历与离散空间、SDF 基元、布尔组合与 Raymarching、风格化插画、海报、笔触与非真实感渲染。难度 5，定位：核心样本。

学习说明：

一个把 SDF、体素 DDA 和图像排线结合的 shader。第一 pass 同时追踪光滑 torus SDF 与体素化版本，第二 pass 根据亮度和图像梯度叠加轮廓、纸张噪声和多方向 crosshatch。

学习要点：
- 同一距离场可同时用于连续 raymarch 和体素占用测试，形成混合材质。
- stepAny 这类统一命中接口可以让阴影/AO 同时兼容两种几何表达。
- 后处理排线不必知道 3D 几何，只需要亮度、梯度和随机纹理。
- 多层不同尺度 outline 能模拟手绘描边的不均匀感。

练习方向：
- 第一阶段用同一 SDF 做两种表达。连续 raymarch 得到光滑 torus，体素路径在 cell 中心采样同一 `distTor` 得到占用格，二者并排显示。先理解体素不是独立模型，而是 SDF 派生的离散化版本。
- 第二阶段实现 DDA 体素遍历。写 `gridStep/checkSolid`，输出当前 cell、边界 crossing、命中距离和体素 normal。调试 GRID 尺寸，观察离散占用如何改变边缘、法线和 AO。
- 第三阶段抽统一命中接口。把 `stepAny` 一类函数作为可见性、阴影、AO 和轮廓采样的入口，让连续表面与体素格共享照明管线。用开关强制只走连续/只走体素/混合三种路径。
- 第四阶段单独训练 crosshatch。暂时只用屏幕空间亮度和梯度生成排线，逐层加入五方向 hatch、outline、多尺度线条、纸张噪声和 vignette。让风格化后期和 3D 几何混合分开学习。
- 第五阶段做边界问题记录。测试体素边界断裂、闪烁、法线突变、AO 污染和屏幕空间排线贴屏感，并记录哪些来自几何离散化，哪些来自 Image pass 后处理。
- 第六阶段和纯方案对照。制作纯 Minecraft 体素、纯 SDF 雕塑、SDF 派生体素混合三张图，说明本例重点是“混用几何表达并用风格层统一画面”，不是传统整数体素世界。
- 给 `stepAny` 做命中追踪面板。记录每条射线的连续 SDF 命中距离、体素 DDA 命中距离、最终选择类型和阴影/AO 是否复用同一结果，帮助学习者理解统一接口的价值。
- 做体素法线与连续法线对照。分别显示 smooth SDF normal、voxel face normal、混合边界 normal 和最终 hatching 方向，说明为什么体素边缘会带来素描线条的结构感。
- 拆 Image pass 的阈值表。把 5 个 hatch 方向对应的亮度阈值、线密度、方向角和叠加顺序列出来，再逐层截图，避免把排线误解成普通噪声纹理。
- 做 AO 成本实验。比较真实半球随机 AO、fake voxel AO、无 AO 三档，在体素边界、光滑曲面和交界处记录视觉收益与采样成本。
- 前端学习页建议分成 Buffer A 几何混合与 Image 风格化两个区域：上半部看连续/体素/混合命中，下半部看 outline、hatch、paper noise、final，保持两阶段教学清晰。

### 学习拆解与前端展示补充

- 推荐学习定位：它适合作为“几何表达混合 + 风格化后处理”的核心样本，前置知识包括 SDF raymarch、DDA 体素遍历、屏幕空间梯度和 hatch 图案。
- 两阶段拆解：Buffer A 讲同一 `distTor` 如何同时派生连续表面和体素占用，Image pass 讲亮度梯度、outline、crosshatch 和纸张噪声。
- 前端可视化重点：提供连续 SDF、体素 DDA、混合命中、AO、outline、五方向排线、paper noise、final 八个层级开关，避免把所有效果混成一张图。
- 教学对照价值：可以和纯体素、纯 SDF、纯后处理排线并列，让用户理解本例独特处是多种表达在同一画面中互相服务。
- 前端展示建议：做成上下分区学习页，上半区显示几何命中类型和法线，下半区显示 Image pass 的排线叠加链路。

## 其他信息

### 可复用技巧

- 同一距离场可同时用于连续 raymarch 和体素占用测试，形成混合材质。
- `stepAny` 这类统一命中接口可以让阴影/AO 同时兼容两种几何表达。
- 后处理排线不必知道 3D 几何，只需要亮度、梯度和随机纹理。
- 多层不同尺度 outline 能模拟手绘描边的不均匀感。

### 局限

- 真实 AO 采样较贵，复杂场景需要控制采样数。
- 排线来自屏幕空间，物体移动时可能出现贴屏感。
- 体素和连续 SDF 的边界关系依赖参数微调。

### 二次复查记录

这条应放进“混合表达与风格化后处理：连续 SDF、体素 DDA 与 crosshatch”章节。Buffer A 的同一个 `distTor` 距离场被两套方式消费：连续 `march` 得到光滑 torus，`checkSolid` 在体素中心采样同一距离场，`gridStep` 以 `GRID=.05` 做体素 DDA，得到块状版本。

`stepAny` 是统一接口。它先走体素路径，再把 `distGradX` 改为不同值走连续 SDF 路径，最后按命中距离返回背景、光滑命中或体素命中。阴影、AO 和主可见性都调用这个接口，因此两种几何表达能共用照明管线，而不是两套完全分离的 renderer。

Image pass 则完全转成屏幕空间风格化：`getGrad` 从 Buffer A 亮度估计轮廓，几层 outline 按梯度压暗，5 个方向的 hatch pattern 按亮度阈值逐层启用，再叠纸张噪声和 vignette。手册中应强调“几何混合”和“图像风格化”是两个阶段。

### 质量审计记录

审计结论：这是 CC BY-NC-SA 3.0 授权的混合几何与风格化后处理案例。它的核心是同一 SDF 同时被连续 raymarch 和体素 DDA 消费，再由 Image pass 转成 crosshatch 手绘风格。

教学拆解应分两阶段：Buffer A 讲 `distTor`、连续 `march`、体素 `gridStep/checkSolid` 和统一命中接口 `stepAny`；Image pass 讲亮度梯度 outline、五方向 hatch pattern、纸张噪声和 vignette。这样读者能区分“几何表达混合”和“屏幕空间风格化”。

质量边界：屏幕空间排线会有贴屏感，体素/连续边界依赖参数；真实 AO 采样较贵。手册中应和 Minecraft、Rounded Voxels 对照，说明三者的体素来源完全不同。
