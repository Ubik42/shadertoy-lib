# Neon Lit Hexagons

```yaml
id: MsVfz1
name: Neon Lit Hexagons
author: Shane
source_url: https://www.shadertoy.com/view/MsVfz1
local_folder: assets/love-top-1000/000325-MsVfz1-Neon_Lit_Hexagons
render_sample: artifacts/render-samples/MsVfz1-Neon_Lit_Hexagons.png
deep_status: reviewed_visual_and_code_hex_sdf_neon_glow_hardsurface_quality
```

## 简介

一个实时 raymarch 的霓虹六边形科幻地面。它用重复 hex cell 生成不同高度的金属柱体和嵌入式发光薄层，在主 raymarch 中累积发光距离场，再用软阴影、AO、纹理 bump、环境光和雾化做出低视角的赛博地面镜头。

## 视觉理解

截图是一片低视角的科幻六边形地面。厚重的金属 hex tile 高低错落，缝隙里有紫色和粉色霓虹光，表面有粗糙污迹、边缘磨损和远处雾化。它是典型的 raymarched techno floor，但完成度很高。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，约 1000 行。`path` 给相机沿 z 方向移动时提供横向 sinusoid 路径。`hex`、`hexPylon`、`sdHexagon` 和 `opExtrusion` 构建六边形柱体；`objDist` 同时返回主 hex pylon 和靠近顶面的薄霓虹 slab，并通过材质 id 标记发光部分。`getHex` 是关键优化：它一次计算两组错位 hex 网格中心，比较邻近候选，避免 raymarch 时漏掉相邻 cell。

`trace` 是主 raymarch，并在每步接近发光对象时累积 `glow`，用便宜的体积感补足霓虹。`softShadow`、`calcAO`、`texBump`、`envMap` 和 `doColor` 负责金属表面、粗糙纹理、阴影和高光；作者还保留了反射 `traceRef` 的思路但注释掉，说明最终版本为了性能放弃了真正反射。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：空间重复、镜像、折叠与分形距离估计、火焰、极光、闪电、等离子与能量线、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。

学习说明：

一个实时 raymarch 的霓虹六边形科幻地面。它用重复 hex cell 生成不同高度的金属柱体和嵌入式发光薄层，在主 raymarch 中累积发光距离场，再用软阴影、AO、纹理 bump、环境光和雾化做出低视角的赛博地面镜头。

学习要点：
- Raymarch 重复 hex 网格时要同时检查错位候选 cell，否则容易跨 cell 漏检。
- 发光对象可以作为距离场的一部分，同时输出材质 id 给 glow 累积和表面着色使用。
- 对发光缝隙，廉价体积 glow 往往比真实反射更划算。
- 高度随机化 + 少量脏污 bump 能避免规则 hex 地面显得过于程序化。

练习方向：
- 第一阶段实现 hex 候选搜索。写 `getHex()` 同时检查两套错位 hex 网格和邻近 cell，输出候选 id、最近距离、cell 边界和被选中的网格类型。这个阶段解决边界漏检问题，是重复硬表面 raymarch 的基础。
- 第二阶段建金属柱体灰模。用 `sdHexagon` 和 `opExtrusion` 做有厚度的 hex pylon，用 hash 给每个 cell 高度、磨损、倒角或材质差异。先关闭发光，只用 normal/id/高度色检查地面是否有真实几何高度。
- 第三阶段把发光层并入距离场。在 `objDist()` 中同时返回主几何距离、neon slab 距离、材质 id 和发光距离，让发光缝隙成为可查询对象，而不是最终颜色里随手画一条线。用单独的 glow distance 调试图确认薄层连续。
- 第四阶段实现 march-time glow。`trace()` 每一步根据接近 neon slab 的程度累积廉价体积辉光，比较无 glow、廉价 glow、真实局部光照/反射三种版本。重点写清：当前方案强化“冒光空气感”，但没有严格让霓虹照亮金属。
- 第五阶段补硬表面 shading。逐层加入 tex bump、脏污、AO、soft shadow、伪 envMap、低视角雾化和色调映射，记录每层对金属厚度、尺度和赛博地面气氛的贡献。
- 第六阶段整理成可复用模块。把 hex 候选搜索、柱体距离场、neon slab、glow 累积和硬表面 shading 拆开说明。它适合科幻地面、走廊、面板和仪表盘；若要真实 PBR，需要另补反射、局部照明和能量一致性。
- 增加 hex candidate search viewer。显示两套错位网格、邻近 cell 候选、每个候选距离、主几何距离、neon slab 距离和最终选择。
- 做 geometry/emission 分流图。hex pylon、顶部薄层、缝隙 neon、材质 id、glow distance 和表面命中材质分别显示。
- 建 march-time glow 曲线。每步距离、接近 neon 的权重、累计 glow、主命中距离和最终雾化同屏显示，解释廉价体积感。
- 做硬表面层剥离。高度随机、倒角、tex bump、脏污、AO、soft shadow、envMap、雾、tone mapping 和最终图逐层开关。
- 前端展示建议：提供 hex-neighbor search debugger、emissive-distance layer view、glow-accumulation graph、hard-surface shading peel、reflection-disabled note 和“霓虹不等于真实局部照明”提示。

## 其他信息

### 可复用技巧

- Raymarch 重复 hex 网格时要同时检查错位候选 cell，否则容易跨 cell 漏检。
- 发光对象可以作为距离场的一部分，同时输出材质 id 给 glow 累积和表面着色使用。
- 对发光缝隙，廉价体积 glow 往往比真实反射更划算。
- 高度随机化 + 少量脏污 bump 能避免规则 hex 地面显得过于程序化。

### 局限

- 作者明确为视觉效果牺牲了反射，霓虹不会真正照亮或反射到金属表面。
- 代码内含大量注释和可选宏，后续复用前需要裁剪。
- 它是硬表面地面/走廊范式，不适合直接迁移到自由形状几何。

### 二次复查记录

这篇适合放在“重复硬表面 SDF + 发光距离场”的章节。它不是简单六边形贴图，而是用 raymarch 生成有高度、厚度和材质 ID 的 hex pylon，再在 march 过程中累积靠近发光层的 glow。教学重点是：重复网格的距离场不能只看当前 cell，要检查相邻候选，发光也可以作为距离场的一部分参与追踪。

`getHex()` 是核心优化。它根据当前位置计算两套错位 hex 网格候选，比较四个邻近 cell 的 `objDist()`，返回最近的主几何距离和发光层信息。`hexPylon()` / `sdHexagon()` / `opExtrusion()` 负责把二维六边形挤出成柱体；`objDist()` 同时构造金属 hex 主体和靠近顶部/缝隙的薄 neon slab，并通过材质 ID 标记发光区域。

`trace()` 在 sphere tracing 的每一步接近发光对象时更新全局 `glow`，这是一种便宜体积感：没有真正让霓虹照亮金属，也没有二次反射，但画面会有缝隙里“冒光”的感觉。`doColor()` 再用 `texBump()` 加脏污 bump，`softShadow()`、`calcAO()`、`envMap()` 和雾化塑造金属地面。反射 `traceRef()` 保留但最终弱化/注释，说明作者把性能和画面冲击放在真实反射之前。

复用时应把它拆成三层：hex tiling 候选搜索、柱体/发光层距离场、发光累积和硬表面 shading。用在科幻地面、走廊、仪表盘时很有效；如果要真实 PBR 反射或动态灯光，需要额外补屏幕/环境反射和局部照明。

### 质量审计记录

这篇是“重复硬表面 SDF + 发光距离场”的高质量案例。它不是贴图六边形地板，而是 raymarch 出有高度的 hex pylon、发光薄层、脏污金属材质和廉价体积 glow；学习价值在重复网格的空间查询和发光对象如何进入距离场。

`getHex()` 是核心工程点：重复 hex 网格时不能只看当前 cell，它会同时比较错位网格和邻近候选，避免 raymarch 在 cell 边界附近漏检。`objDist()` 则把主 hex 柱体和 neon slab 放在同一个距离查询里，并通过材质 id 区分金属与发光层。

发光处理是本篇的取舍重点。`trace()` 在每一步接近发光对象时累积 `glow`，形成缝隙冒光和空气辉光；但作者也明确牺牲了真实反射，霓虹并不会严格照亮金属表面。教材里应把它作为实时效果取舍案例，而不是 PBR 灯光范式。

源码未发现标准许可声明，且依赖纹理通道做表面细节。复用建议抽出 hex 候选搜索、柱体距离场、glow 累积和硬表面 shading 四个模块。
