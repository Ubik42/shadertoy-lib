# Spherical voronoi

```yaml
id: MtBGRD
name: Spherical voronoi
author: mattz
source_url: https://www.shadertoy.com/view/MtBGRD
local_folder: assets/love-top-1000/000180-MtBGRD-Spherical_voronoi
render_sample: artifacts/render-samples/MtBGRD-Spherical_voronoi.png
deep_status: reviewed_visual_and_code
```

## 简介

一个球面 Voronoi 分布算法可视化。它把均匀点先放在 cube faces 上，再用 tangent warp 映射到球面，并在每个命中点附近跨面搜索候选 cell，用球面距离和二等分线画出比普通 3D lattice 更均匀的 spherical Voronoi。

## 视觉理解

本地截图比较淡，几乎是白底上一个浅灰/白色的 cube-to-sphere 对象，细节不如源码描述丰富。它仍能确认是一个围绕球/立方体表面展开的可视化 demo，但颜色、点和边界可能受默认键盘状态或演示时间影响。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，目标是在球面上生成均匀 Voronoi。核心思路不是在 3D lattice 上直接取点，而是先在立方体六个面上均匀放点，再通过 tangent warp 投影到球面。`getPT` 根据当前位置选择最大轴，建立当前 cube face 的局部基；`warp`/`unwarp` 用 `tan(warp_theta*x)` 在 cube face 和 sphere 之间转换，`MAGIC_ANGLE` 用来让 projected square area 更均匀。

`gcolor` 是 Voronoi 着色核心。它把命中点转回 cube face UV，搜索附近 4x4 cell；`wrapCube` 处理跨 cube face 的邻居，`hash33` 给每个 cell 生成随机点和颜色，`sphereDist2` 用近似 great-circle distance 找最近/次近点，`bisectorDistance` 画 Voronoi 边界。场景几何本身只是一个 cube/sphere 混合 SDF，`castRay` 命中后调用 `gcolor`。键盘可切换 demo、sphere/cube、warp、randomization、points、grid、Voronoi edge、color scheme、texture 和点数量。

### 教学拆解建议

- 标签建议：spherical Voronoi、cube-map domain、tangent warp、face wrapping、keyboard demo、球面程序纹理。
- 前端应显示 keyboard 输入和 visual-only 预览状态，避免误判为渲染缺失。
- 可与 spherical Fibonacci 分布对比：本条使用 cube face 网格，后者使用全局点序列。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：SDF 基元、布尔组合与 Raymarching、Shader 内应用、小游戏、GUI 与文字系统。难度 3，定位：教程样本。

学习说明：

一个球面 Voronoi 分布算法可视化。它把均匀点先放在 cube faces 上，再用 tangent warp 映射到球面，并在每个命中点附近跨面搜索候选 cell，用球面距离和二等分线画出比普通 3D lattice 更均匀的 spherical Voronoi。

学习要点：
- 球面采样可借 cube map face 做局部二维索引，再处理 face wrap。
- getPT/wrapCube 是 cube-face 数据结构的关键，可复用于 cube-map procedural texture。
- Voronoi 边界不一定要保存 cell mesh，最近点/次近点加 spherical bisector 即可着色。
- 交互演示里把 sphere/cube、warp、randomization 都做成可切换项，有助于解释算法贡献。

练习方向：
- 先实现 `getPT`：根据最大轴选择 cube face，并把命中点转成该 face 的局部二维坐标；用六种颜色显示 face id 和局部 uv。
- 实现 `warp/unwarp` tangent 映射，比较 cube 表面直接采样和映射到 sphere 后的面积均匀性；用等面积测试点或网格密度图观察畸变。
- 写 `wrapCube` 跨面邻居处理，专门测试 cube face 边缘和角点附近的 Voronoi 是否连续；边界错误会立刻出现断裂 cell。
- 在当前 face 的 4x4 邻域搜索候选点，用球面距离找最近/次近 feature point；分别输出最近点 id、距离和次近距离。
- 用 spherical bisector 画 Voronoi 边界，并开关 sphere/cube、warp、randomization、points/grid 来解释每个模块的贡献。
- 与普通经纬度 Voronoi、3D lattice Voronoi、spherical Fibonacci 分布做对照，说明 cube-map face domain 的优势是和 cubemap 工作流自然兼容。
- 把 feature point 数据结构抽成“face id + cell id + random offset”，为后续球面行星纹理、护盾分区或星球国家边界做复用准备。
- 保留 CC BY 3.0 说明，并在教学中标注它依赖 keyboard 演示开关；默认画面偏淡不能代表算法失败。

### 学习拆解与前端展示补充

- 推荐学习定位：这是球面程序纹理数据结构样本，应放在基础 Voronoi 之后，用来讲 cube-map face domain、跨面 wrap 和球面距离。
- 前端应突出交互开关：sphere/cube、warp、randomization、points、grid、Voronoi edge、texture 和点数量都属于算法解释的一部分。
- 调试视图建议：显示 face id、局部 uv、warp/unwarp 前后点密度、4x4 邻域候选、最近/次近点和 bisector edge。
- 关键边界：当前本地截图偏淡不代表算法缺失；学习主要依赖源码和键盘 demo 状态。
- 前端展示建议：做成“球面 Voronoi 数据结构页”，用 cube face 展开图和球面预览联动解释跨面连续性。

## 其他信息

### 可复用技巧

- 球面采样可借 cube map face 做局部二维索引，再处理 face wrap。
- `getPT`/`wrapCube` 是 cube-face 数据结构的关键，可复用于 cube-map procedural texture。
- Voronoi 边界不一定要保存 cell mesh，最近点/次近点加 spherical bisector 即可着色。
- 交互演示里把 sphere/cube、warp、randomization 都做成可切换项，有助于解释算法贡献。

### 局限

- 当前本地截图细节较少，学习主要基于源码。
- `gcolor` 每点搜索 4x4 邻域，作为实时材质需要按目标 N 优化。
- `sphereDist2` 使用近似距离，适合视觉噪声，不是精确球面几何库。

### 二次复查记录

这条应作为“球面程序纹理数据结构”重点案例。它不是在 3D 空间直接撒点，而是把球面当作 cube map 六个 face 的局部二维域：`getPT` 根据最大轴选择当前 face 和切向基，`warp/unwarp` 用 tangent 映射在 cube face UV 与球面之间转换，`MAGIC_ANGLE` 用来让投影面积更均匀。

`gcolor` 是核心。命中点先转回当前 face 的 uv，再搜索周围 4x4 cell；`wrapCube` 处理跨 face 的邻居，让 Voronoi 在立方体边缘连续；`hash33` 给 cell 随机点和颜色，`sphereDist2` 找最近和次近点，`bisectorDistance` 用来画球面 Voronoi 边界。这样不需要真正构建球面 cell mesh，也能直接在 shader 中着色。

键盘开关是教学界面的一部分：D demo 自动演示，S/C/W/R/P/G/V/T/N/M 分别控制 cube/sphere、配色、warp、随机、点、网格、边界、纹理和点数。当前本地截图偏淡，不能代表完整交互状态，手册应主要基于源码解释该方法。

### 质量审计记录

审计结论：这篇应归入 CC BY spherical Voronoi texture / cube-map face domain / tangent-warp distribution demo。它是球面程序纹理数据结构示例，不是普通 3D lattice Voronoi。

教学手册中建议按 cube-map domain 讲：`getPT` 根据最大轴选择当前 face 和局部切向基，`warp/unwarp` 用 tangent 函数在 cube face UV 与球面之间变换，`MAGIC_ANGLE` 用来改善投影面积均匀性。`gcolor` 对当前 face 的 4x4 邻域搜索候选 cell，`wrapCube` 处理跨 face 连续，`sphereDist2` 找最近/次近球面点，`bisectorDistance` 画 Voronoi 边界。

质量边界：源码标注 Creative Commons Attribution 3.0，并依赖 keyboard 演示开关。当前本地图偏淡是默认演示状态问题；知识库应以源码机制为主，并把它和 spherical Fibonacci 区分：本条使用六面 cube grid，可自然兼容 cubemap 纹理工作流。
