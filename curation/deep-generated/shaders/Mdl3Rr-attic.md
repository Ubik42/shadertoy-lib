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

## 二次复查记录

attic 是“解析 raycast 房间 + 局部 SDF 触手 + 体积光散射”的经典混合渲染样本。它的画面重点是天窗体积光和室内剪影，不是纯 SDF 全场景。教学时应放在 volumetric lighting / hybrid raycast，而不是普通 raymarch 物体。

场景求交由 `intersect` 汇总，绝大多数物件用解析交：box、sphere、floor、roof、monsterBox、ship。触手才进入局部 SDF：`tentacle` 先用 `box` 和包围盒求 near/far，若射线不进包围盒直接跳过；进入后只做 24 步 `sdTentacle`。`sdTentacle` 用 cone、plane clip、sphere tip 和 `animateTentacle` 的弯曲、ripples、whiplash 做出有机动作。这种“复杂子物体局部 raymarch”比全场 SDF 更划算。

体积光是核心技术。`inscatter` 先把视线变换到光源空间，用一个大 box 限定可见体积；如果视线命中场景前没有进入光体积就返回 0。否则沿视线分 `INSCATTER_STEPS` 采样，每一步调用 `intersect(pos, lightDir)` 判断到天窗方向是否被遮挡，再乘 `transmittance(pos)` 和 `particles(pos)` 累积光。起点加噪声减少 banding，AA 配置下减少步数但增大噪声幅度。

`surface` 先求主场景命中和直接光，再把 `inscatter` 加上去，并用 Sherlock 风格的 smoothstep 做色彩校正。这个 shader 很适合解释体积光的成本：每个像素不只是一次相机射线，还要每个体积步发一条 shadow ray，所以画面可信但开销高。源码 CC BY-SA 3.0，并声明包含 IQ、Simon Green 等片段，复用需要保留同协议与来源。

## 后续复查重点

- 教学书中和 Storm 的密度积分对照：attic 是有界体积光，Storm 是云密度场。
- 可补“camera ray steps + shadow ray per step”的体积光流程图。
- 前端标签建议补 hybrid-raycast-sdf、volumetric-inscatter、cc-by-sa-reference。

## 质量审计记录

审计结论：这篇应归入 hybrid raycast + local SDF + volumetric inscatter。它的视觉主体是天窗体积光与室内遮挡剪影，触手只是一个局部 SDF 子物体，不应把整篇误归成“触手 raymarcher”。

教学手册中建议拆成两条管线：`intersect` 用解析 box/sphere/roof/ship 处理房间和物件，`tentacle` 先做包围盒相交后只在局部区域 24 步追踪 `sdTentacle`；`inscatter` 在有界光体积内沿相机射线步进，每步调用 `intersect(pos, lightDir)` 发 shadow ray，再乘 `transmittance` 和 `particles` 累积尘埃光柱。这样能清楚说明可信体积光的成本来自“每个体积步再求遮挡”。

质量边界：源码为 CC BY-SA 3.0，并声明包含 IQ、Simon Green 等片段，复用需要保留同协议与来源。画面为单镜头强调参，换相机或改变房间结构时硬编码会明显暴露。
