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

## 视觉判断

截图是一条穿过英式乡间绿篱的小路。前景有浅色碎石路和白色石墙，周围是圆润灌木、树篱、远处田地和柔和云天。画面很像可步行/飞行的无限乡村场景，而不是单张背景图。

## 代码理解

这是大型多 pass 工程。Image、Buffer A、Buffer B 只是宏入口，几乎所有逻辑都在近 3000 行 Common 中。它采用双 buffer 的重投影模式：Buffer A 按子像素象限渲染当前帧局部，Buffer B 保存相机数据，Image 用最近几帧重投影合成，降低完整场景 raymarch 的成本。

场景结构由路径系统驱动。`wavyLaneFuncAndDerivative` 生成每条 lane 的曲线和导数，`sdWavyLane`/`EvalClosestPath` 找到当前点到最近小路/地块边界的距离。`AddContributionPath` 添加地面小路并沿曲线局部坐标做位移；`AddContributionGrass` 加草地；`AddContributionTrees` 在网格点和路径带附近放置树、松树和灌木。`pine_tree_cross_section`/`sdRevolutionPine` 用旋转截面生成松树形体。

天空不是简单渐变，`cloudDensity` 在球壳高度带中定义云密度，`traceClouds` 预烘/采样云层。`walkAndFlyCamera` 让相机沿 lane 行走，再在一个约 50 秒循环中飞起并切换到下一条 lane。`mainScene` 统一做视线、阴影 pass、材质、天空和后处理。

## 重写简介

一个无限英式乡间小路场景系统。它用可导的蜿蜒 lane 曲线生成道路和地块边界，在路径周围程序放置草、树篱、灌木、松树和墙体，并通过行走到飞行的相机循环、球壳云层、阴影和多帧重投影合成出可漫游的乡村景观。

## 可复用技巧

- 场景可以围绕“曲线路径距离场”组织，路、墙、草、树都从同一套最近路径关系派生。
- 多帧/子像素重投影能让超重场景在 Shadertoy 限制下保持可运行。
- 行走/飞行相机不仅移动位置，还要混合路径切线、高度和鼠标观察，才能保持舒服的漫游感。

## 局限

- 源码采用 CC BY-NC-SA；适合作本地学习分析，公开复用或训练分发需要按授权处理。
- Common 极大且宏很多，后续应拆成路径系统、植被系统、云层、重投影四个独立文档。
- 本地截图是某一时刻，不能完整展示 50 秒行走到飞行再切 lane 的循环。

## 二次复查记录

这篇应作为“路径驱动的大型程序场景系统”来学习。核心不是某一棵树或某堵墙，而是 `wavyLaneFuncAndDerivative` 提供曲线和导数，`sdWavyLane` 找到点到曲线的最近关系，`EvalClosestPath` 同时评估横向和纵向 lane，生成路径距离、最近点向量、局部曲线参数和 patch id。道路、草地、树篱、墙、农舍、相机移动都从这套路径关系派生，因此场景看起来像一个可延展的乡村网络。

植被和对象系统围绕 patch/路径带组织。`AddContributionTrees` 在路径周围或地块内部用网格候选点放树，按 patch hash 决定是否填满或只沿边界生长；树和松树使用不同 SDF，其中 `sdRevolutionPine` 用旋转截面构造松树外形。`AddContributionGrass` 根据离路径的距离抬高草面，`AddContributionPath` 则最后写入小路并用局部曲线坐标做碎石位移。读代码时应按“路径评价 -> 地块 id -> 对象贡献 -> 材质/位移”的顺序拆。

性能策略同样重要。它使用 2x2 子像素和历史重投影：Buffer B 存每个子像素偏移对应的相机矩阵，Buffer A 只写当前象限或复制旧数据，Image 将当前帧和前三个子像素历史按世界点重投影合成。`reprojected` 会把当前世界点投到旧相机，手动双线性读取旧象限，过滤无效样本。这个设计让极重的乡村场景能在 Shadertoy 里运行，但也会带来模糊、边缘失效和时间归零依赖。手册中它适合作为“大场景用重投影换性能”的高级章节。

## 质量审计记录

这篇应归到“路径驱动大型程序场景 / 乡村植被系统 / 多帧重投影性能策略”。本地样张是沿小路穿过英式绿篱、石墙、田地和云天的低空视角，说明它不是单张背景，而是围绕曲线路径组织的可漫游场景。

源码主要在 Common：`wavyLaneFuncAndDerivative()`/`sdWavyLane()`/`EvalClosestPath()` 负责路径曲线和最近路径关系，`AddContributionPath()`、`AddContributionGrass()`、`AddContributionTrees()`、`AddContributionBushes()`、`AddContributionFarms()` 依次把路、草、树篱、灌木、农舍等贡献到同一场景评价；`traceClouds()` 处理球壳云层；`walkAndFlyCamera()` 在行走和飞行模式之间切换。Buffer B 写相机数据，Buffer A 写当前子像素象限，Image 用 `reprojected()` 合成多帧历史。

教学上它是“场景系统”而不是单技巧：路径距离场、patch id、植被放置、云层、相机和重投影应分章讲。源码标注 CC BY-NC-SA 3.0，Common 中还含 David Hoskins MIT hash 片段；学习引用时应同时保留主授权和局部来源。
