# Re-entry

```yaml
id: 4dGyRh
name: Re-entry
author: nimitz
source_url: https://www.shadertoy.com/view/4dGyRh
local_folder: assets/love-top-1000/000121-4dGyRh-Re-entry
thumbnail: assets/love-top-1000/000121-4dGyRh-Re-entry/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_reentry_volume_cc_by_nc_sa
draft_source: curation/generated/shaders/4dGyRh-Re-entry.md
```

## 视觉判断

画面是太空中高速重返大气的火球/陨石：前方是紫白色核心，后方拖着橙红色体积火焰和粒子尾迹，背景有星空。它属于体积渲染、噪声火焰和几何交互结合的单 pass 场景。

原始标签包括：space, particles, volumetric, stars。原始描述说明它是 multi-layer volumetric rendering and geometry interaction，并询问全屏 60fps 的 GPU 表现。

## 代码理解

这是单 Image pass。源码声明 CC BY-NC-SA 3.0，内部使用了 Dave Hoskins 的 MIT hash。

实体核心由 `map()` 定义：把点送入 `objmov()` 做随时间旋转，再以球体距离 `length(p)-1` 为基础，叠加 `trids(p*1.2)*.7` 的三角格噪声凹凸，形成燃烧核心表面。`march()` 对这个几何体做最多 `ITR=35` 步的 raymarch，`normal()` 和 `curv()` 用距离场差分求法线与曲率，用于强调发热边缘。

体积层有两套。`mapVol()` 是主火球/尾焰体积，使用 `triNoise3d()`、`gradm()` 和 y/xz 的形状窗口控制密度；`marchVol()` 沿射线 25 步前向合成，颜色在橙红和蓝白之间根据局部梯度变化，并用几何 hit distance `mt` 做遮挡。`mapVol2()`/`marchVol2()` 是粒子/碎屑层，密度更尖、更短，增强尾部颗粒感。

`stars()` 用多尺度 hash 在远处生成星点。`mainImage()` 固定鼠标视角，先 march 几何，再按几何距离决定体积最大步进范围；如果击中核心，会用 normal、curvature、friction-like dot 和 triNoise 给核心着色，再叠加主火焰与粒子体积。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

一个单 pass 的重返大气体积火球。它把可 raymarch 的燃烧核心、主尾焰体积、粒子体积和星空背景叠在同一条射线路径上，适合学习“几何命中距离如何限制体积合成”的写法。

## 可复用技巧

- 几何核心和体积尾焰可以共享同一射线，先求几何距离，再限定体积 marching 的终点。
- 三角噪声 `triNoise3d()` 比普通 value noise 更锐利，适合火焰、等离子、碎屑尾迹。
- 用曲率 `curv()` 调亮几何边缘，可以强化炽热外壳。
- 多层体积可拆成主火焰和粒子层，颜色、密度和步长分别控制。

## 局限

- 单 pass 中体积和几何都较重，低端设备可能无法稳定 60fps。
- 视角在源码里基本固定，鼠标输入被常量覆盖，交互性有限。
- 授权为 CC BY-NC-SA 3.0，复用时要遵守署名、非商业、相同方式共享。

## 二次复查记录

Re-entry 是“几何核心 + 多层体积火焰”的优秀案例，适合放在体积渲染章节。它不是只画一团噪声火，而是先有一个可 raymarch 的燃烧核心，再把主尾焰体积和粒子体积限制在同一射线路径上。画面里的空间关系来自几何距离和体积合成互相遮挡。

`map` 定义核心：点先经过 `objmov` 的旋转/运动变换，再以球体距离为基础，叠加 `trids` 三角噪声凹凸。`march` 找到几何核心距离，`normal` 与 `curv` 用差分求法线和曲率。曲率在着色中很重要，能把燃烧外壳边缘打亮，产生“炽热硬壳”的感觉。

体积有两套。`mapVol` 使用 `triNoise3d`、`gradm`、形状窗口和 y/xz 控制主火球/尾焰密度；`marchVol` 前向合成 25 步，颜色从橙红到蓝白根据局部梯度变化，并用几何 hit distance `mt` 防止火焰穿透核心。`mapVol2/marchVol2` 更短、更尖，用来做碎屑粒子和尾迹火星。最后 `stars` 提供多尺度 hash 星点背景。

教学上最应该强调的是顺序：先 `march` 几何得到 `rz`，再根据 `rz` 决定体积的最大合成范围；如果几何命中，再用几何材质覆盖/调制体积；最后叠加粒子体积。这个顺序能让体积“绕着物体”而不是漂在屏幕上。

## 后续复查重点

- 与火焰、星空和体积云条目交叉引用，标注 `tri-noise volume`。
- 前端可截图分层说明：stars、core geometry、main volume、particle volume。
- 如果本地 renderer 支持分帧调试，可单独打开/关闭 `marchVol` 与 `marchVol2` 对比。
- 教学书中应把它和纯 2D 火焰、纯体积云区分，归为“几何交互体积特效”。

## 质量审计记录

- 分类确认：应放在自然火焰/体积能量的几何交互进阶案例。它不是纯体积云，也不是单独 SDF 物体，而是核心几何与多层尾焰互相遮挡。
- 技术可信度：现有分析准确说明几何核心、三角噪声凹凸、法线/曲率、主尾焰体积、粒子层、星空和 hit distance 限制体积范围。需保留 CC BY-NC-SA 3.0 许可提示。
- 学习价值：适合讲体积特效的层级顺序：先求实体可见性，再让体积围绕实体合成，最后叠加粒子和背景。
- 对照关系：可与 `Promethean`、普通火焰、体积云和星空粒子案例对照；本例负责说明“体积和几何共享同一条射线”的做法。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4dGyRh-Re-entry.md`
- Local folder: `assets/love-top-1000/000121-4dGyRh-Re-entry`
- Thumbnail: `assets/love-top-1000/000121-4dGyRh-Re-entry/thumbnail.jpg`
