# Supernova remnant

```yaml
id: MdKXzc
name: Supernova remnant
author: Duke
source_url: https://www.shadertoy.com/view/MdKXzc
local_folder: assets/love-top-1000/000358-MdKXzc-Supernova_remnant
render_sample: artifacts/render-samples/MdKXzc-Supernova_remnant.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa_sphere_nebula_supernova_remnant_quality
```

## 简介

一个超新星残骸体积云渲染器。它在球形体积内叠加盘状密度、fbm 和螺旋噪声，沿射线累积橙红色发光尘埃与亮核，再通过半径调色和 filmic tone mapping 表现爆炸后残留的丝状星云。

## 视觉理解

截图是黑色星空中的橙红色超新星残骸。中心有明亮白橙光核，周围是破碎火焰状丝状云，外缘有暗红尘埃和大量微弱星点。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass 的球形体积云。`RaySphereIntersect` 先把采样限制在一个大球体内，避免全空间无效 march。密度由 `NebulaNoise` 产生：它把一个盘状衰减项、fbm 纹理噪声和 `SpiralNoiseC` 螺旋噪声叠加，形成残骸的丝状、卷曲、放射结构。

主循环沿射线在球内步进，采样 `map` 得到密度，并用 `computeColor` 按密度和半径给介质上色：中心偏亮白，外缘偏橙红/暗尘。代码还从键盘输入读取几个键值调整相机距离，并在末尾做 filmic tonemapping。描述中提到它基于 Dusty nebula 4，并额外给 filaments 加 emission light。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：云、雾、烟与体积积分、Hash、随机、噪声与 fBM。难度 4，定位：核心样本。

学习说明：

一个超新星残骸体积云渲染器。它在球形体积内叠加盘状密度、fbm 和螺旋噪声，沿射线累积橙红色发光尘埃与亮核，再通过半径调色和 filmic tone mapping 表现爆炸后残留的丝状星云。

学习要点：
- 超新星残骸在这里是艺术化球形体积云，不是冲击波物理模拟；学习目标是球形边界、丝状密度和发光调色。
- `RaySphereIntersect` 先限定有效 march 区间，避免在球外浪费步数，是星云/云团类 shader 的基础优化。
- `NebulaNoise` 把盘状衰减、fbm 和螺旋噪声叠加，让残骸出现丝状、旋卷和放射形态。
- 密度和半径应共同决定颜色：中心亮核偏白橙，外缘尘埃偏红暗，丝状高密度区域可额外发光。
- 键盘/交互只改变视距和缩放，视觉主体仍是程序体积星云；衍生来源和 CC BY-NC-SA 许可要单独标注。

练习方向：
- 第一阶段写最小球形体积 march，用 `RaySphereIntersect` 或等价几何求出射线进入/离开球体的区间，只在球内累积常量密度；单独输出入口距离、出口距离、步数和 alpha。
- 第二阶段在密度里加入径向衰减、盘状压扁项和中心亮核，让体积先具备“中心厚、外缘薄、局部像爆炸残骸”的大形；这一版不要加复杂噪声。
- 第三阶段叠加 fBM 与 `SpiralNoiseC` 类螺旋噪声，分别控制尘埃颗粒、卷曲丝状结构和放射感；分三张灰度图输出盘状项、fBM 项和螺旋项。
- 第四阶段用半径和密度共同驱动双色/三色 palette：核心白橙、外缘暗红、filament 高密度区域额外发光；对比“只按密度调色”和“密度+半径调色”。
- 第五阶段加入背景星点、filmic tonemap、曝光控制和键盘缩放调试，记录不同视距下体积厚度与亮度是否仍然稳定。
- 第六阶段做步数/步长实验：低步数、高步数、抖动起点和固定起点四版，观察体积条带、噪点和丝状结构保留程度。
- 第七阶段和 Dusty Nebula、Star Nest、Magnetismic 做结构对照，区分球形边界、螺旋噪声、发光核心和背景星点各自代表的星云组织方式。
- 第八阶段保留衍生来源和 CC BY-NC-SA 许可约束，并明确这不是物理冲击波模拟，而是艺术化球形体积云。
- 做球体采样区间图：显示 ray 与 bounding sphere 的入口/出口、实际步进段和球外跳过段。星云体积优化第一步是把采样限制在有效体积内。
- 建立密度分量图：径向衰减、盘状项、fBM、SpiralNoiseC、filament emission 和最终 density 分开输出。超新星残骸的丝状感来自多种密度项合成。
- 做半径/密度调色表：同样的 density 分别按密度、按半径、按密度+半径三种方式着色，观察中心亮核、外缘红尘和暗部尘埃如何被区分。
- 测试键盘视距状态：1/2/3 缩放下记录体积厚度、曝光、星点密度和步数需求。交互虽然简单，但会影响观测尺度。
- 前端学习页建议提供“density 分量、球内采样、颜色半径映射、final”四种视图，并把衍生来源和 NC-SA 许可放在条目显眼位置。

### 学习拆解与前端展示补充

- 这篇应作为球形体积星云案例，而不是物理超新星模拟。前端第一屏要显示 bounding sphere、ray 入口/出口、球外跳过区间和球内实际 march 步数。
- 密度分量必须拆开：径向衰减、盘状压扁、纹理 fBM、`SpiralNoiseC`、filament emission、最终 density。用户需要看到丝状残骸是多层密度叠加出来的。
- 调色要用二维表解释：横轴 radius、纵轴 density，显示中心白橙亮核、外缘暗红尘埃和高密度发光丝的映射区别。
- 交互视距应进入学习流程：键盘 1/2/3 对体积厚度、曝光、星点密度和步数预算的影响要做对照截图。
- 前端展示建议：做成“Supernova Remnant 球形星云实验台”，包含球内采样区间、density 分量、半径/密度调色表、步数质量对照、键盘视距状态、Dusty Nebula 衍生关系和 CC BY-NC-SA 授权提示。

## 其他信息

### 可复用技巧

- 用球相交限定体积 march 范围，是星云/云团类 shader 的基础优化。
- 螺旋噪声适合制造丝状、旋卷、放射的 nebula 结构。
- 密度和半径双变量调色能区分核心、外缘和暗尘。

### 局限

- 不是物理超新星残骸模拟，缺少真实冲击波和光谱模型。
- 基于其他 nebula shader 改造，后续应在数据库里标注衍生来源。
- 动画较弱，作者描述也提到还在思考如何 animate。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 Top 200 深读、复杂技术、交互审计和预览能力缺口；需要标注它与 Dusty nebula 4 的衍生关系和键盘预览边界。
- Pass / 状态结构：单 Image pass，输入两张 texture 和 keyboard。没有 buffer、模型、视频、musicstream、sound 或 volume。
- 核心算法：`RaySphereIntersect()` 限定球形采样区间；`NebulaNoise()` 组合 texture/fbm 与 `SpiralNoiseC()` 生成丝状残骸密度；`map()` 返回体积密度，主循环沿射线累积颜色/alpha；`computeColor(density,radius)` 给中心白橙亮核、外缘红尘和 filament emission 分配颜色，最后走 Hable filmic curve。键盘 1/2/3 改变相机距离/缩放。
- 资源判断：texture 是噪声/细节源；keyboard 只用于视距控制。视觉主体是程序体积星云，不依赖真实天文数据。
- 预览边界：静态截图没有覆盖键盘缩放状态，也不能展示作者提到的未来动画方向；它是艺术化 remnant，不是物理冲击波模拟。
- 知识库用途：适合作为“sphere-bounded nebula raymarch”“spiral noise filaments”“emissive supernova remnant coloring”“衍生 shader 标注”的案例。

### 质量审计记录

这篇应归到“球形体积星云 / 超新星残骸 / 螺旋噪声丝状结构”。本地样张显示黑色星空中的橙红发光残骸、中心亮核和破碎丝状边缘；视觉主体是程序体积云，不是真实天文数据或物理冲击波模拟。

源码先用 `RaySphereIntersect()` 限定 raymarch 区间，避免在球外无效采样；`NebulaNoise()` 组合盘状密度、纹理 fbm 和 `SpiralNoiseC()`，`map()` 返回体积密度；主循环在球内累计颜色和 alpha，`computeColor(density, radius)` 用密度和半径区分白橙亮核、红尘和外缘，末尾可走 Hable filmic curve。`iChannel1` 是 keyboard，只控制 1/2/3 缩放视距。

教学上它适合和 Dusty Nebula、Star Nest、Magnetismic 对照，说明“星云体积”可以有球形边界、螺旋噪声、发光核心和背景星点等不同组织方式。源码明确基于多篇 shader，并标注 CC BY-NC-SA 3.0；手册里应保留衍生关系和非商用相同方式限制。
