# English Lane

```yaml
id: fsXXzX
name: English Lane
author: blackjero
source_url: https://www.shadertoy.com/view/fsXXzX
local_folder: assets/love-top-1000/000353-fsXXzX-English_Lane
render_sample: artifacts/render-samples/fsXXzX-English_Lane.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa_path_driven_large_scene_reprojection_quality
```

## 简介

一个无限英式乡间小路场景系统。它用可导的蜿蜒 lane 曲线生成道路和地块边界，在路径周围程序放置草、树篱、灌木、松树和墙体，并通过行走到飞行的相机循环、球壳云层、阴影和多帧重投影合成出可漫游的乡村景观。

## 视觉理解

截图是一条穿过英式乡间绿篱的小路。前景有浅色碎石路和白色石墙，周围是圆润灌木、树篱、远处田地和柔和云天。画面很像可步行/飞行的无限乡村场景，而不是单张背景图。

## 代码理解与教学拆解

### 当前代码阅读

这是大型多 pass 工程。Image、Buffer A、Buffer B 只是宏入口，几乎所有逻辑都在近 3000 行 Common 中。它采用双 buffer 的重投影模式：Buffer A 按子像素象限渲染当前帧局部，Buffer B 保存相机数据，Image 用最近几帧重投影合成，降低完整场景 raymarch 的成本。

场景结构由路径系统驱动。`wavyLaneFuncAndDerivative` 生成每条 lane 的曲线和导数，`sdWavyLane`/`EvalClosestPath` 找到当前点到最近小路/地块边界的距离。`AddContributionPath` 添加地面小路并沿曲线局部坐标做位移；`AddContributionGrass` 加草地；`AddContributionTrees` 在网格点和路径带附近放置树、松树和灌木。`pine_tree_cross_section`/`sdRevolutionPine` 用旋转截面生成松树形体。

天空不是简单渐变，`cloudDensity` 在球壳高度带中定义云密度，`traceClouds` 预烘/采样云层。`walkAndFlyCamera` 让相机沿 lane 行走，再在一个约 50 秒循环中飞起并切换到下一条 lane。`mainScene` 统一做视线、阴影 pass、材质、天空和后处理。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：地形、山谷、沙漠与自然场景、多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：综合案例。

学习说明：

一个无限英式乡间小路场景系统。它用可导的蜿蜒 lane 曲线生成道路和地块边界，在路径周围程序放置草、树篱、灌木、松树和墙体，并通过行走到飞行的相机循环、球壳云层、阴影和多帧重投影合成出可漫游的乡村景观。

学习要点：
- 场景可以围绕“曲线路径距离场”组织，路、墙、草、树都从同一套最近路径关系派生。
- 多帧/子像素重投影能让超重场景在 Shadertoy 限制下保持可运行。
- 行走/飞行相机不仅移动位置，还要混合路径切线、高度和鼠标观察，才能保持舒服的漫游感。
- path、patch id、植被放置、云层、相机和重投影应分层学习；它是场景系统，不是单一技巧。
- Buffer B 存相机数据，Buffer A 写当前子像素象限，Image 重投影合成历史，是性能策略的核心。
- 源码 CC BY-NC-SA，Common 内还含 MIT hash 片段，学习记录要保留主授权和局部来源。

练习方向：
- 第一阶段先画系统图。把路径评价、patch id、道路/草/树/墙/农舍贡献、云层、相机、重投影、最终合成拆成模块，并标注每个模块读写的数据。这个条目必须先按系统理解，不能从 3000 行 Common 逐行硬读。
- 第二阶段实现简化路径核心。写 `wavyLaneFuncAndDerivative` 和 `sdWavyLane` 的小版本，输出最近路径距离、切线、法线方向、局部曲线参数、曲率和 patch id 调试色。先证明一条可导曲线能组织场景。
- 第三阶段让场景元素都服从路径。用同一套 path 信息依次生成道路宽度、草地边界、树篱/墙体候选点、树木分布和相机行走线。每加一个系统都显示它对路径距离和 patch id 的依赖，学习“大场景不是随机堆对象，而是统一空间关系派生”。
- 第四阶段拆植被和对象贡献。分别做 `AddContributionPath`、`AddContributionGrass`、`AddContributionTrees/Bushes/Farms` 的简化版，比较路径边界生长、地块内部填充和 hash 稀疏分布。把树、松树、灌木、石墙按独立贡献函数组织。
- 第五阶段实现 2x2 子像素历史重投影。保存旧相机矩阵，把当前世界点投回历史帧，手动读取旧象限并过滤无效样本。用调试图显示有效样本、失效样本、边缘模糊和鬼影，理解它如何用时间换性能。
- 第六阶段按镜头段落审阅。导出行走段、飞行段、切 lane 段三段截图或短视频，确认 50 秒循环不是静态风景。最后把路径系统、植被系统、云层和重投影拆成四份笔记，并保留 CC BY-NC-SA 主授权和局部 MIT hash 来源。
- 增加 path-system callgraph。显示 `wavyLaneFuncAndDerivative`、`sdWavyLane`、`EvalClosestPath`、patch id、局部曲线坐标和所有对象贡献函数的依赖关系。
- 做路径距离场 viewer。最近 lane 距离、切线/法线、曲率、patch id、道路宽度、墙/树篱候选带和草地边界逐层显示。
- 建植被/对象贡献面板。Path、Grass、Trees、Bushes、Farms、Stone wall、Pine cross-section、Mushroom/细节元素各自输出距离、材质和 hash 来源。
- 做重投影调试。Buffer B 相机矩阵、Buffer A 当前子像素象限、旧帧投影坐标、有效历史样本、失效边缘、鬼影/模糊风险和最终 Image 合成可视化。
- 前端展示建议：提供 lane-distance field explorer、patch/object placement debugger、vegetation contribution tabs、walk/fly/cut-lane timeline、reprojection validity heatmap 和 CC BY-NC-SA provenance badge。

## 其他信息

### 可复用技巧

- 场景可以围绕“曲线路径距离场”组织，路、墙、草、树都从同一套最近路径关系派生。
- 多帧/子像素重投影能让超重场景在 Shadertoy 限制下保持可运行。
- 行走/飞行相机不仅移动位置，还要混合路径切线、高度和鼠标观察，才能保持舒服的漫游感。

### 局限

- 源码采用 CC BY-NC-SA；适合作本地学习分析，公开复用或训练分发需要按授权处理。
- Common 极大且宏很多，后续应拆成路径系统、植被系统、云层、重投影四个独立文档。
- 本地截图是某一时刻，不能完整展示 50 秒行走到飞行再切 lane 的循环。

### 二次复查记录

这篇应作为“路径驱动的大型程序场景系统”来学习。核心不是某一棵树或某堵墙，而是 `wavyLaneFuncAndDerivative` 提供曲线和导数，`sdWavyLane` 找到点到曲线的最近关系，`EvalClosestPath` 同时评估横向和纵向 lane，生成路径距离、最近点向量、局部曲线参数和 patch id。道路、草地、树篱、墙、农舍、相机移动都从这套路径关系派生，因此场景看起来像一个可延展的乡村网络。

植被和对象系统围绕 patch/路径带组织。`AddContributionTrees` 在路径周围或地块内部用网格候选点放树，按 patch hash 决定是否填满或只沿边界生长；树和松树使用不同 SDF，其中 `sdRevolutionPine` 用旋转截面构造松树外形。`AddContributionGrass` 根据离路径的距离抬高草面，`AddContributionPath` 则最后写入小路并用局部曲线坐标做碎石位移。读代码时应按“路径评价 -> 地块 id -> 对象贡献 -> 材质/位移”的顺序拆。

性能策略同样重要。它使用 2x2 子像素和历史重投影：Buffer B 存每个子像素偏移对应的相机矩阵，Buffer A 只写当前象限或复制旧数据，Image 将当前帧和前三个子像素历史按世界点重投影合成。`reprojected` 会把当前世界点投到旧相机，手动双线性读取旧象限，过滤无效样本。这个设计让极重的乡村场景能在 Shadertoy 里运行，但也会带来模糊、边缘失效和时间归零依赖。手册中它适合作为“大场景用重投影换性能”的高级章节。

### 质量审计记录

这篇应归到“路径驱动大型程序场景 / 乡村植被系统 / 多帧重投影性能策略”。本地样张是沿小路穿过英式绿篱、石墙、田地和云天的低空视角，说明它不是单张背景，而是围绕曲线路径组织的可漫游场景。

源码主要在 Common：`wavyLaneFuncAndDerivative()`/`sdWavyLane()`/`EvalClosestPath()` 负责路径曲线和最近路径关系，`AddContributionPath()`、`AddContributionGrass()`、`AddContributionTrees()`、`AddContributionBushes()`、`AddContributionFarms()` 依次把路、草、树篱、灌木、农舍等贡献到同一场景评价；`traceClouds()` 处理球壳云层；`walkAndFlyCamera()` 在行走和飞行模式之间切换。Buffer B 写相机数据，Buffer A 写当前子像素象限，Image 用 `reprojected()` 合成多帧历史。

教学上它是“场景系统”而不是单技巧：路径距离场、patch id、植被放置、云层、相机和重投影应分章讲。源码标注 CC BY-NC-SA 3.0，Common 中还含 David Hoskins MIT hash 片段；学习引用时应同时保留主授权和局部来源。
