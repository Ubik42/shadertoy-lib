# Mandelbulb - derivative

```yaml
id: ltfSWn
name: Mandelbulb - derivative
author: iq
source_url: https://www.shadertoy.com/view/ltfSWn
local_folder: assets/love-top-1000/000126-ltfSWn-Mandelbulb_-_derivative
thumbnail: assets/love-top-1000/000126-ltfSWn-Mandelbulb_-_derivative/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_restricted
```

## 简介

Mandelbulb - derivative 是一个经典 Mandelbulb 分形 distance estimator 样本。它通过解析导数追踪幂迭代的距离估计，用包围球裁剪 raymarch 区间，再用 orbit trap、软阴影和多项光照把分形渲染成雕塑般的复杂有机形体。它非常适合学习 Mandelbulb DE 的结构，但受源码使用限制，只应作为教育分析条目保留。

## 视觉理解

Mandelbulb - derivative 是一个写实材质感很强的 Mandelbulb 分形雕塑。缩略图里主体像棕橙色树枝/珊瑚/岩层混合形成的复杂块体，表面覆盖大量重复小“球簇”和孔洞，几何层级极密。背景简单灰蓝，光照强调分形表面上的凹凸、遮挡和高光。

原始标签包括：3d, raymarching, fractal, distancefield。

原始描述线索：作者强调两个技巧：一是 Mandelbulb 幂运算不用普通复数 `pow()` 路线，而是用代数/三角展开；二是 distance estimator 是 analytic，不依赖数值梯度。

## 代码理解与教学拆解

### 当前代码阅读

代码结构为单 Image pass，无外部输入，复杂度 medium。源码头部有非常严格的使用限制，包括不能托管、分发、改作、商用/非商用项目使用、NFT 和 AI 训练；本文档只作为本地学习笔记和链接引用。

主要技术归类为：restricted educational reference、Mandelbulb fractal、analytic distance estimator、sphere-traced fractal、orbit trap coloring、SDF normal estimation、soft shadow、multi-term lighting。

- GLSL 行数：279
- GLSL 字节数：7697
- 主要函数名：`isphere`, `map`, `calcNormal`, `softshadow`, `raycast`, `refVector`, `render`, `mainImage`

- bufferReads: 0
- textureSamples: 0
- loops: 5
- noiseMentions: 0
- raymarchMentions: 2
- sdfMentions: 2
- lightingMentions: 0
- derivativeMentions: 1

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

核心链路：

- `isphere(vec4(0,0,0,1.25), ro, rd)` 先和包围球求交，只在分形可能存在的区间内 march。
- `map(p, resColor)` 是 Mandelbulb distance estimator。它维护当前迭代点 `w`、半径平方 `m`、导数尺度 `dz` 和 orbit trap `trap`。
- 当前启用的是三角版本：`r=length(w)`，`b=8*acos(w.y/r)`，`a=8*atan(w.x,w.z)`，再计算 `w = p + pow(r,8)*...`。文件中保留了一个关闭的 polynomial version 注释。
- `dz = 8.0*pow(m,3.5)*dz + 1.0` 跟踪幂映射导数，最终返回 `0.25*log(m)*sqrt(m)/dz`，这是基于 Hubbard-Douady potential 的距离估计。
- `trap = min(trap, vec4(abs(w),m))` 记录迭代过程中靠近坐标轴和半径的程度，后续用于颜色混合。
- `raycast` 在包围球内部最多 128 步，阈值 `th = 0.25*px*t` 会随像素尺寸和距离变大，减少远处过采样。
- `calcNormal` 用四面体偏移法对 `map` 做有限差分估计法线。
- `softshadow` 沿主光方向再次 march 分形距离场，使用 `res = min(res, k*h/t)` 近似软阴影。
- `render` 命中后用 orbit trap 混合蓝、棕、橙色基色，再组合主光、bounce、sky、occ、fresnel-like edge 和 specular。
- `mainImage` 让相机围绕原点缓慢旋转，并按 `AA` 做 1x 或 2x 抗锯齿。

### 教学拆解建议

- 检索系统应把它标成 restricted，只允许总结机制，不输出可复制源码片段。
- 可和 Mandelbrot distance、Julia quaternion、Menger/Apollonian 类分形条目建立关联。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照。难度 5，定位：参考样本。

学习说明：

Mandelbulb - derivative 是一个经典 Mandelbulb 分形 distance estimator 样本。它通过解析导数追踪幂迭代的距离估计，用包围球裁剪 raymarch 区间，再用 orbit trap、软阴影和多项光照把分形渲染成雕塑般的复杂有机形体。它非常适合学习 Mandelbulb DE 的结构，但受源码使用限制，只应作为教育分析条目保留。

学习要点：
- 这篇受源码使用限制，应作为 Mandelbulb distance estimator 的机制笔记阅读：讲思想、伪代码和变量关系，不把源码当模板复用。
- `isphere` 先用包围球裁剪 raymarch 区间，让后续 128 步只花在分形可能存在的空间内。
- `map` 的四个核心量是 `w` 当前迭代点、`m` 半径平方、`dz` 导数尺度、`trap` orbit trap 调色记忆。
- 距离估计来自势函数和解析导数尺度的组合，和普通显式 SDF 基元拼接不同。
- `raycast` 的命中阈值会随 pixel footprint 和距离变化，配合 orbit trap、软阴影和多项光照得到雕塑感。

练习方向：
- 第一阶段只写机制伪代码。画出 `w/m/dz/trap` 在 Mandelbulb 一次迭代中的更新关系，说明当前点、半径平方、导数尺度和 orbit trap 各自职责；不抄写受限源码。
- 第二阶段做包围球裁剪练习。用原创代码在球交区间内 march 一个简单 SDF，显示 near/far、跳过空背景的步数和最大步数预算；先理解 `isphere` 的工程价值。
- 第三阶段找可授权 Mandelbulb 实现做调试图。单独输出 iteration count、`dz`、distance estimate、orbit trap 四张图，观察导数尺度和调色记忆如何分工。
- 第四阶段比较距离估计与法线职责。用解析 DE 负责步进距离，法线仍用有限差分；再与完全数值差分/错误 DE 对比，记录稳定步进、表面细节和计算成本。
- 第五阶段复现像素相关命中阈值。比较固定阈值、距离相关阈值、pixel footprint 阈值在远景噪声、近景细节和边缘闪烁上的差异。
- 第六阶段拆光照层。用可授权实现添加 orbit trap 调色、软阴影、sky/bounce/specular 和雾，确认“雕塑感”来自 DE 几何和光照共同作用。
- 第七阶段做授权分层笔记。把受限教育参考、可复用实现、原创练习三类资料分开放进学习库，并在前端/索引中标出该条不是代码模板。
- 最后把它作为 Mandelbulb analytic distance estimator 机制笔记：讲思想、变量关系和调试路径，不输出可复制源码片段。

### 学习拆解与前端展示补充

- 这篇应作为受限授权的 Mandelbulb distance estimator 机制笔记。前端要把它标成“讲思想和变量关系，不作为代码模板”，避免用户直接复制或训练使用。
- 教学可视化应围绕四个变量：`w` 当前迭代点、`m` 半径平方、`dz` 导数尺度、`trap` orbit trap 调色记忆。建议用伪代码卡片和变量流图解释，而不是展示完整源码。
- 包围球裁剪和像素相关阈值适合做工程层调试：near/far、步数节省、固定阈值/距离阈值/pixel footprint 阈值对比。这样能把分形数学和 raymarch 工程分开学。
- orbit trap 与光照也应分层：iteration count、distance estimate、trap color、normal、soft shadow、sky/bounce/specular。前端若要做实操，应链接到另行可授权的 Mandelbulb 实现。
- 前端展示建议：做成“受限 Mandelbulb DE 机制卡”，包含授权警示、`w/m/dz/trap` 变量流、包围球裁剪示意、DE/normal/shadow 分层、可授权练习入口和禁止复用/训练标记。

## 其他信息

### 可复用技巧

- 分形 raymarch 前先用包围球裁剪，能显著减少空背景步数。
- distance estimator 中同步维护导数尺度 `dz`，比单纯数值梯度更适合稳定 marching。
- orbit trap 不只用于调色，还能把迭代历史转成可解释的材质分区。
- marching 命中阈值可随像素 footprint 和距离调整，兼顾远景速度和近景细节。
- 四面体法线采样比简单 xyz 中心差分更均衡，适合复杂距离场。

### 局限

- 源码头部明确限制托管、展示、分发、改作、商用/非商用产品使用、NFT 和 AI 训练；知识库只保留机制分析、链接和本地学习摘要。
- 分形参数高度专用，改成其他形态需要重新调 orbit trap、颜色和步进阈值。
- 光照是艺术化组合，不是物理材质模型。
- 高细节分形对步数、AA 和设备性能敏感，低性能下可能噪声或 aliasing 明显。
- no external media dependency detected

### 二次复查记录

### 学习定位

这个条目应作为 Mandelbulb distance estimator 的机制学习样本保留，同时在教学手册中明确其受限属性。它适合讲解析导数、包围体裁剪、orbit trap 调色和分形 raymarch 的关系，不适合作为可直接移植的代码模板。

### 源码确认

源码开头有明确版权与使用限制。机制上，`isphere` 先把 raymarch 限制在半径 1.25 的包围球内；`map` 在幂迭代中维护 `w`、`m`、`dz` 和 `trap`，并用 `0.25*log(m)*sqrt(m)/dz` 返回距离估计。`raycast` 根据像素 footprint 调整命中阈值，`calcNormal`、`softshadow` 和 `render` 再把 orbit trap 色彩、主光、bounce、sky、specular、雾和 gamma 组合成雕塑感画面。

### 和相邻案例的区别

它和普通 SDF 几何不同，距离不是由显式几何拼接得到，而是来自分形迭代的距离估计。它和 `Ray Marching Experiment 43` 的球壳也不同：球壳是明确的厚壳距离场加纹理位移，Mandelbulb 的细节来自迭代轨道和导数尺度。

### 学习建议

学习时先只理解四个量：`w` 是当前迭代点，`m` 是半径平方，`dz` 是导数尺度，`trap` 是调色记忆。教学文档可以用伪代码解释，不放可复制实现。练习方向建议选择开源/可复用的 Mandelbulb 实现另行实验，本条目只用来帮助读懂思想。

### 质量审计记录

审计结论：这是受限授权的 Mandelbulb analytic distance estimator 机制样本，应放在 geometry.space-repetition-folding / fractal distance estimator 节点。它非常适合讲 `w/m/dz/trap` 四个核心量，但不应作为可复用代码模板。

教学拆解应保留在伪代码层：先用包围球限制 raymarch 区间；`map()` 在 Mandelbulb 幂迭代中维护当前点 `w`、半径平方 `m`、导数尺度 `dz` 和 orbit trap `trap`；距离估计来自势函数与导数尺度的组合，orbit trap 用于后续材质色；`raycast()` 根据像素 footprint 调整阈值，命中后再用法线、软阴影、sky/bounce/specular 和雾渲染雕塑感。

质量边界：源码头部限制托管、分发、改作、产品使用、NFT 和 AI 训练。手册中应只总结机制，不输出可复制源码片段；练习应指向另行可授权的 Mandelbulb 实现。
