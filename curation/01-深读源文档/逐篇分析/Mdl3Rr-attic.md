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

## 简介

一个阁楼体积光场景 shader。它把房间几何用 raycast 处理，把触手用局部 SDF raymarch 处理，再沿视线采样体积散射并为每步投射阴影，得到天窗强光穿过房间的电影感画面。

## 视觉理解

截图是一个暗紫色阁楼/房间，顶部天窗射入强烈白光，椅子、墙体、灯和黑色框架形成高反差剪影。画面最显著的是天窗下的体积光柱和尘埃感。

## 代码理解与教学拆解

### 当前代码阅读

作者说明很准确：触手是 raymarched distance field，其余房间物体是 raycast。`sdTentacle` 用 cone、sphere、plane 裁切和动画弯曲做出细长触手；`tentacle` 先与包围盒相交，再在局部盒内做 24 步距离场追踪。`roof`、`monsterBox`、`ship` 等函数则用解析几何/box intersection 处理房间和物件。

`inscatter` 是体积光核心：它沿视线在可见体积中分步采样，每步再向光源方向调用 `intersect` 做阴影判断，并乘 `transmittance` 与粒子项。`surface` 先求场景命中和直接光，再叠加 `inscatter`，所以截图中天窗光柱和遮挡阴影都成立。

### 教学拆解建议

- 教学书中和 Storm 的密度积分对照：attic 是有界体积光，Storm 是云密度场。
- 可补“camera ray steps + shadow ray per step”的体积光流程图。
- 前端标签建议补 hybrid-raycast-sdf、volumetric-inscatter、cc-by-sa-reference。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：SDF 基元、布尔组合与 Raymarching、相机射线与解析几何求交、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。

学习说明：

一个阁楼体积光场景 shader。它把房间几何用 raycast 处理，把触手用局部 SDF raymarch 处理，再沿视线采样体积散射并为每步投射阴影，得到天窗强光穿过房间的电影感画面。

学习要点：
- 混合渲染很实用：简单建筑用解析 raycast，复杂有机体才用 SDF。
- 对 SDF 子物体先做包围盒相交，可大幅减少无效 raymarch。
- 体积光可用“视线步进 + 每步 shadow ray”获得可信遮挡。
- 给体积采样起点加噪声可以减轻条带。
- `inscatter` 的成本来自每个体积步都要向光源方向再调用一次场景相交。
- 它的主角是天窗体积光与室内遮挡剪影，触手只是局部 SDF 子物体。

练习方向：
- 第一阶段写解析 raycast 房间。地板、墙、屋顶斜面、box、sphere、家具和飞船等物件都用统一 `intersect` 汇总，输出命中物体 id、深度、法线和材质色。先把室内剪影和天窗方向建立起来。
- 第二阶段加入局部 SDF 触手。触手先做包围盒 near/far 相交，射线不进盒子就跳过；进入后只在局部做固定步数 `sdTentacle` raymarch。对比全场 SDF 和局部 SDF 的步数成本，理解混合渲染为什么实用。
- 第三阶段先完成 surface。关闭体积光，只做直接光、阴影、材质、触手动画、暗部颜色和 Sherlock 风格调色，确认房间本身在无雾状态下也能读出遮挡和构图。
- 第四阶段实现有界 `inscatter`。把视线变换到光源空间，在光体积内沿相机 ray 步进；每一步朝天窗方向发 shadow ray，并输出 transmittance、particles、shadow mask 和单步贡献。这个阶段要看清体积光成本来自“每步再求遮挡”。
- 第五阶段处理采样质量。给体积采样起点加噪声，比较无噪声条带、加噪声颗粒、AA 下减少步数、不同 `INSCATTER_STEPS` 和不同 shadow ray 成本下的光柱质量。保留截图说明 banding/noise 的取舍。
- 第六阶段写授权和适用边界。把它定位为 hybrid raycast + local SDF + volumetric inscatter，不是全场 SDF 触手 demo；源码 CC BY-SA 3.0 且含多个来源片段，复用需要保留同协议与来源。
- 增加 hybrid intersection tree。把 floor、roof、box、ship、monsterBox、tentacle bbox、local SDF 分成解析求交与局部 raymarch 两组，显示每条 ray 的最近命中来源。
- 做触手局部追踪面板。包围盒 near/far、局部坐标、`sdTentacle` 步数、cone/sphere/plane clip、动画弯曲和跳过条件逐项显示。
- 建 `inscatter` 光柱 debugger。相机 ray 采样点、向天窗 shadow ray、transmittance、particles、shadow mask、单步贡献和累计体积光曲线同屏显示。
- 做采样质量矩阵。INSCATTER_STEPS、起点噪声、AA 模式、shadow ray 开关、banding/noise 和耗时估计并排比较。
- 前端展示建议：提供 hybrid-raycast/SDF callgraph、tentacle-bbox stepper、volumetric-inscatter path viewer、sampling-quality matrix、CC BY-SA provenance badge 和“阁楼体积光为主/触手为局部子物体”提示。

## 其他信息

### 可复用技巧

- 混合渲染很实用：简单建筑用解析 raycast，复杂有机体才用 SDF。
- 对 SDF 子物体先做包围盒相交，可大幅减少无效 raymarch。
- 体积光可用“视线步进 + 每步 shadow ray”获得可信遮挡。
- 给体积采样起点加噪声可以减轻条带。

### 局限

- 源码标注 CC BY-SA 3.0，并说明包含 IQ、Simon Green 等片段。
- 画面为此镜头构图调参，换相机后很多硬编码位置需要重调。
- 触手部分在当前截图不显眼，后续可用交互相机单独复查。

### 二次复查记录

attic 是“解析 raycast 房间 + 局部 SDF 触手 + 体积光散射”的经典混合渲染样本。它的画面重点是天窗体积光和室内剪影，不是纯 SDF 全场景。教学时应放在 volumetric lighting / hybrid raycast，而不是普通 raymarch 物体。

场景求交由 `intersect` 汇总，绝大多数物件用解析交：box、sphere、floor、roof、monsterBox、ship。触手才进入局部 SDF：`tentacle` 先用 `box` 和包围盒求 near/far，若射线不进包围盒直接跳过；进入后只做 24 步 `sdTentacle`。`sdTentacle` 用 cone、plane clip、sphere tip 和 `animateTentacle` 的弯曲、ripples、whiplash 做出有机动作。这种“复杂子物体局部 raymarch”比全场 SDF 更划算。

体积光是核心技术。`inscatter` 先把视线变换到光源空间，用一个大 box 限定可见体积；如果视线命中场景前没有进入光体积就返回 0。否则沿视线分 `INSCATTER_STEPS` 采样，每一步调用 `intersect(pos, lightDir)` 判断到天窗方向是否被遮挡，再乘 `transmittance(pos)` 和 `particles(pos)` 累积光。起点加噪声减少 banding，AA 配置下减少步数但增大噪声幅度。

`surface` 先求主场景命中和直接光，再把 `inscatter` 加上去，并用 Sherlock 风格的 smoothstep 做色彩校正。这个 shader 很适合解释体积光的成本：每个像素不只是一次相机射线，还要每个体积步发一条 shadow ray，所以画面可信但开销高。源码 CC BY-SA 3.0，并声明包含 IQ、Simon Green 等片段，复用需要保留同协议与来源。

### 质量审计记录

审计结论：这篇应归入 hybrid raycast + local SDF + volumetric inscatter。它的视觉主体是天窗体积光与室内遮挡剪影，触手只是一个局部 SDF 子物体，不应把整篇误归成“触手 raymarcher”。

教学手册中建议拆成两条管线：`intersect` 用解析 box/sphere/roof/ship 处理房间和物件，`tentacle` 先做包围盒相交后只在局部区域 24 步追踪 `sdTentacle`；`inscatter` 在有界光体积内沿相机射线步进，每步调用 `intersect(pos, lightDir)` 发 shadow ray，再乘 `transmittance` 和 `particles` 累积尘埃光柱。这样能清楚说明可信体积光的成本来自“每个体积步再求遮挡”。

质量边界：源码为 CC BY-SA 3.0，并声明包含 IQ、Simon Green 等片段，复用需要保留同协议与来源。画面为单镜头强调参，换相机或改变房间结构时硬编码会明显暴露。
