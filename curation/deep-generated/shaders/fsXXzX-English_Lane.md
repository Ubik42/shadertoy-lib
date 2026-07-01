# English Lane

```yaml
id: fsXXzX
name: English Lane
author: blackjero
source_url: https://www.shadertoy.com/view/fsXXzX
local_folder: assets/love-top-1000/000353-fsXXzX-English_Lane
render_sample: artifacts/render-samples/fsXXzX-English_Lane.png
deep_status: reviewed_visual_and_code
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

