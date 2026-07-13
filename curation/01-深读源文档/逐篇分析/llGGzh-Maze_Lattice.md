# Maze Lattice

```yaml
id: llGGzh
name: Maze Lattice
author: Shane
source_url: https://www.shadertoy.com/view/llGGzh
local_folder: assets/love-top-1000/000165-llGGzh-Maze_Lattice
render_sample: artifacts/render-samples/llGGzh-Maze_Lattice.png
deep_status: reviewed_visual_and_code
```

## 简介

一个迷宫 lattice 的表面化版本。它用极简随机方管 distance field 生成三维迷宫，再用边缘检测、hex Truchet 贴面、bump 和反射把结构包装成复杂纹理空间。

## 视觉理解

截图是迷宫状三维 lattice 的斜向飞行视角，表面覆盖复古的 hex Truchet 纹理，边缘有浅色描边和反光。画面像复杂建筑纹理，但底层几何非常规则。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass。`map` 来自 Fizzer 的 maze-like lattice 思路：空间按 cube 分块，使用最近 cube face 推导对应 octahedron 的唯一 ID，再把这个 ID hash 成随机数，决定每个 cell 中方形管道沿 x/y/z 哪个方向摆放。距离函数只需 `max(p.x,p.y)-.2` 一类表达式，就能得到无限迷宫格结构。

`trace` 做 72 步 raymarch，`refTrace` 用更少步数给反射使用。`normal` 同时做边缘检测：先用较大 epsilon 在六个方向测 distance 与中心 distance 的二阶差异，得到 sharp edge；再计算曲率，把内凹边去掉；最后用较小 epsilon 重新求精确法线。

表面纹理由 `hexTruchet` 生成。`texFaces` 根据主法线轴选择 2D 投影面，把 hex Truchet、2D noise 和蓝红配色贴到平面；`texEdges` 给边缘使用更亮更硬的材质。`bumpMap` 和 `bumpMap2` 分别给面和边做函数式 bump。主函数再叠加软阴影、AO、镜面、一次低成本反射、雾化背景和 vignette。

### 教学拆解建议

- 标签建议：maze lattice、cell hash、axis-aligned tube、edge detection、hex Truchet、procedural bump、cheap reflection。
- 手册中建议拆成“拓扑生成”和“表面包装”两张图。
- 可对比纯 SDF 结构条目，说明同样的几何复杂度如何被材质层次放大。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：空间重复、镜像、折叠与分形距离估计、Bloom、景深、运动模糊、色调映射与风格化后期、Hash、随机、噪声与 fBM。难度 4，定位：核心样本。

学习说明：

一个迷宫 lattice 的表面化版本。它用极简随机方管 distance field 生成三维迷宫，再用边缘检测、hex Truchet 贴面、bump 和反射把结构包装成复杂纹理空间。

学习要点：
- `map` 的几何很克制：空间先被分成 cube cell，再从最近 face / octahedral id 推导稳定 cell id，hash 后决定方管沿 x/y/z 哪个轴向摆放。
- 重复 cell 的拓扑不需要存储，只要 cell id 稳定，随机方管就能形成看起来连续的 maze lattice。
- `normal` 在求法线时先用较大 epsilon 做二阶差异得到 edge，再用曲率过滤内凹边，最后用小 epsilon 求精确法线。
- `texFaces` 依据主法线轴选择 2D 投影面，把 `hexTruchet` 稳定贴到不同朝向的方管面上。
- 这篇视觉复杂度主要来自表面包装：边缘材质、程序 bump、AO、soft shadow 和一次短程反射把简单 lattice 变成精细空间。

练习方向：
- 先做廉价拓扑层：从 cube cell、最近 face 和 octahedral id 推导稳定 id，用 hash 决定方管沿 x/y/z 哪个方向摆放；调试显示 cell id、轴向选择和断开/连接状态。
- 把 `map` 输出成纯白几何，不加贴面、反射和 bump，确认 lattice 本体其实很简单；记录几何复杂度主要来自重复 cell 与随机轴向，而不是大量独立模型。
- 在 normal 采样中加入较大 epsilon 的二阶差异边缘检测，再用小 epsilon 求精确法线；分离外边、内凹边和曲率噪声，理解边缘描边成本来自额外 distance tap。
- 用主法线轴选择 2D 投影面，先铺纯色 grid，再替换成 `hexTruchet`；观察不同朝向方管面上纹理是否稳定、是否翻转和是否在边缘跳变。
- 逐层加入边缘材质、程序 bump、AO、soft shadow 和 `refTrace`，每层单独截图，记录简单 lattice 如何被表面包装放大成复杂建筑空间。
- 做表面成本表。统计边缘检测、bump、AO、soft shadow、短程反射各自需要的额外 `map` 采样或循环成本。这个案例很适合说明“视觉复杂度来自表面层”的代价。
- 做拓扑变体。改变 hash 轴向选择规则、连接概率和 cell 尺寸，观察 maze lattice 从连续管网到断裂装饰的变化。底层规则太随机会失去迷宫连续感。
- 教学中和 Industrial Complex 对照：本例重在 cell hash 拓扑与贴面包装，后者重在走廊组织、Menger 细节和雾光氛围。文档要保留 Fizzer/Fabrice/mattz 等来源链路。

### 学习拆解与前端展示补充

- 学习入口应是“廉价拓扑如何被表面包装放大”。这篇底层 geometry 很克制，真正复杂的是边缘检测、Truchet 贴面、bump、AO、阴影和短反射共同包装出的质感。
- 前端应提供双层视图：拓扑层显示 cube cell、nearest face、octahedral id、hash 轴向和方管 distance；表面层显示 edge、curvature、主法线投影面、hex Truchet、bump、AO、shadow 和 reflection。
- 调试图建议包括纯白 lattice、cell id、axis direction、edge mask、face texture、edge texture、bump normal、reflection contribution 和 final。这样能让用户看到复杂画面并不等于复杂几何。
- 可交互参数建议包括 cell 尺寸、轴向 hash 规则、管道半径、edge epsilon、curvature filter、Truchet 缩放、bump 强度、反射步数和雾化强度。每个参数应归类到“拓扑”或“表面包装”。
- 前端展示建议：详情页做“拓扑生成 / 表面包装”两栏，默认显示纯几何与最终材质对照；点击表面层时显示额外采样成本，帮助学习者理解画质和性能的交换。

## 其他信息

### 可复用技巧

- 重复 cell 的随机朝向可以只由 cell ID hash 决定，不需要存储拓扑。
- 法线采样时顺便算二阶差异，是 shader 中做几何边缘描边的实用方法。
- 对 cuboid/管状结构，用主法线轴选择 2D 投影面可以稳定贴程序纹理。

### 局限

- 边缘检测和 bump 都要额外 distance/function tap，成本不低。
- 反射是短步近似，主要增加质感，不是严格几何可见性。

### 二次复查记录

这条应放进“重复晶格、随机拓扑与程序化贴面”章节。`map` 的核心不是复杂建模，而是把空间分成 cube cell，再从最近 cube face 推导一个稳定 cell id，用 hash 决定当前方管沿哪个轴向摆放。少量 SDF 表达式就能产生无限迷宫晶格。

表面处理比形体更值得细讲。`normal` 在求法线时先用较大 epsilon 做二阶差异得到 `edge`，再用曲率过滤掉不想要的内边，之后用小 epsilon 重新求精确法线。`texFaces` 按主法线轴选择 2D 投影面，铺上 `hexTruchet` 纹理；`texEdges`、`bumpMap` 和 `bumpMap2` 再把面和边分成不同材质层。

教学上它是“几何简单，表面复杂”的好案例：底层 lattice 只是随机朝向方管，但边缘检测、投影贴面、bump、AO、软阴影和一次短程反射让它看起来像精细建筑空间。手册中应强调这些细节是额外采样换来的，不是免费效果。

### 质量审计记录

审计结论：这是一个“廉价拓扑 + 昂贵表面包装”的优秀 SDF 案例。底层 maze lattice 来自 Fizzer 的隐式迷宫结构思路，源码中明确给出文章与相关 Truchet 参考，但没有统一 license 声明。

教学拆解应分两张图：第一张讲 `map` 如何从 cube cell、最近 face、octahedral id 和 hash 得到随机轴向方管；第二张讲 `normal` 中的二阶差异边缘检测、`texFaces` 的主法线投影、`hexTruchet` 贴面、`bumpMap/bumpMap2` 和低成本反射。这样才能说明“视觉复杂度主要来自表面层，而不只是 SDF 方管”。

质量边界：边缘检测、AO、bump 和反射都需要额外采样，性能成本不低；反射是短步近似。手册中应保留 Fizzer/FabriceNeyret2/mattz 等 provenance，避免把它写成单一作者从零生成的结构。
