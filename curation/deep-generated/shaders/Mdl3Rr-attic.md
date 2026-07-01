# attic

```yaml
id: Mdl3Rr
name: attic
author: robertcupisz
source_url: https://www.shadertoy.com/view/Mdl3Rr
local_folder: assets/love-top-1000/000239-Mdl3Rr-attic
render_sample: artifacts/render-samples/Mdl3Rr-attic.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个暗紫色阁楼/房间，顶部天窗射入强烈白光，椅子、墙体、灯和黑色框架形成高反差剪影。画面最显著的是天窗下的体积光柱和尘埃感。

## 代码理解

作者说明很准确：触手是 raymarched distance field，其余房间物体是 raycast。`sdTentacle` 用 cone、sphere、plane 裁切和动画弯曲做出细长触手；`tentacle` 先与包围盒相交，再在局部盒内做 24 步距离场追踪。`roof`、`monsterBox`、`ship` 等函数则用解析几何/box intersection 处理房间和物件。

`inscatter` 是体积光核心：它沿视线在可见体积中分步采样，每步再向光源方向调用 `intersect` 做阴影判断，并乘 `transmittance` 与粒子项。`surface` 先求场景命中和直接光，再叠加 `inscatter`，所以截图中天窗光柱和遮挡阴影都成立。

## 重写简介

一个阁楼体积光场景 shader。它把房间几何用 raycast 处理，把触手用局部 SDF raymarch 处理，再沿视线采样体积散射并为每步投射阴影，得到天窗强光穿过房间的电影感画面。

## 可复用技巧

- 混合渲染很实用：简单建筑用解析 raycast，复杂有机体才用 SDF。
- 对 SDF 子物体先做包围盒相交，可大幅减少无效 raymarch。
- 体积光可用“视线步进 + 每步 shadow ray”获得可信遮挡。
- 给体积采样起点加噪声可以减轻条带。

## 局限

- 源码标注 CC BY-SA 3.0，并说明包含 IQ、Simon Green 等片段。
- 画面为此镜头构图调参，换相机后很多硬编码位置需要重调。
- 触手部分在当前截图不显眼，后续可用交互相机单独复查。
