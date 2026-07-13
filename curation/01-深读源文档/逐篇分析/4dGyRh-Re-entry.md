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
```

## 简介

一个单 pass 的重返大气体积火球。它把可 raymarch 的燃烧核心、主尾焰体积、粒子体积和星空背景叠在同一条射线路径上，适合学习“几何命中距离如何限制体积合成”的写法。

## 视觉理解

画面是太空中高速重返大气的火球/陨石：前方是紫白色核心，后方拖着橙红色体积火焰和粒子尾迹，背景有星空。它属于体积渲染、噪声火焰和几何交互结合的单 pass 场景。

原始标签包括：space, particles, volumetric, stars。原始描述说明它是 multi-layer volumetric rendering and geometry interaction，并询问全屏 60fps 的 GPU 表现。

## 代码理解与教学拆解

### 当前代码阅读

这是单 Image pass。源码声明 CC BY-NC-SA 3.0，内部使用了 Dave Hoskins 的 MIT hash。

实体核心由 `map()` 定义：把点送入 `objmov()` 做随时间旋转，再以球体距离 `length(p)-1` 为基础，叠加 `trids(p*1.2)*.7` 的三角格噪声凹凸，形成燃烧核心表面。`march()` 对这个几何体做最多 `ITR=35` 步的 raymarch，`normal()` 和 `curv()` 用距离场差分求法线与曲率，用于强调发热边缘。

体积层有两套。`mapVol()` 是主火球/尾焰体积，使用 `triNoise3d()`、`gradm()` 和 y/xz 的形状窗口控制密度；`marchVol()` 沿射线 25 步前向合成，颜色在橙红和蓝白之间根据局部梯度变化，并用几何 hit distance `mt` 做遮挡。`mapVol2()`/`marchVol2()` 是粒子/碎屑层，密度更尖、更短，增强尾部颗粒感。

`stars()` 用多尺度 hash 在远处生成星点。`mainImage()` 固定鼠标视角，先 march 几何，再按几何距离决定体积最大步进范围；如果击中核心，会用 normal、curvature、friction-like dot 和 triNoise 给核心着色，再叠加主火焰与粒子体积。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

### 教学拆解建议

- 与火焰、星空和体积云条目交叉引用，标注 `tri-noise volume`。
- 前端可截图分层说明：stars、core geometry、main volume、particle volume。
- 如果本地 renderer 支持分帧调试，可单独打开/关闭 `marchVol` 与 `marchVol2` 对比。
- 教学书中应把它和纯 2D 火焰、纯体积云区分，归为“几何交互体积特效”。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：云、雾、烟与体积积分、星空、星云、行星与宇宙尺度、SDF 基元、布尔组合与 Raymarching。难度 4，定位：核心样本。

学习说明：

一个单 pass 的重返大气体积火球。它把可 raymarch 的燃烧核心、主尾焰体积、粒子体积和星空背景叠在同一条射线路径上，适合学习“几何命中距离如何限制体积合成”的写法。

学习要点：
- 它的空间关系来自“先几何、后体积”：先 `march` 燃烧核心得到 hit distance，再用这个距离限制尾焰体积合成范围。
- `map()` 用运动变换后的球体距离叠加三角噪声凹凸，生成有实体边界的炽热核心，而不是只有一团屏幕噪声。
- `curv()` 曲率和法线着色能强化核心边缘，让硬壳和高温表面从体积火焰里读出来。
- `mapVol/marchVol` 是主火球和尾焰，`mapVol2/marchVol2` 是更尖更短的碎屑粒子层，多层体积的密度和颜色应分开调。
- 星空背景、核心几何、主尾焰和粒子尾迹共享同一相机射线，适合学习几何/体积/背景的合成顺序。

练习方向：
- 第一阶段先建立实体核心。写球体/变形球 SDF 和星空背景，输出核心距离、命中点、法线和 hit distance；确认实体核能正确遮挡后方颜色。
- 第二阶段加入核心表面噪声。用 `triNoise3d` 或普通 value noise 给核心表面加凹凸，比较普通噪声、三角噪声和无噪声下的边缘破裂、火焰锐度和高频闪烁。
- 第三阶段让几何限制体积。加入沿运动方向拉长的主尾焰密度，用几何 hit distance 截断体积积分，保存不截断/截断两版；理解体积特效和实体几何共享同一条射线的重要性。
- 第四阶段拆主尾焰与粒子层。`mapVol/marchVol` 做连续火球和尾焰，`mapVol2/marchVol2` 做尖短碎屑层；分别截图连续火球、碎屑尾迹和二者叠加的贡献。
- 第五阶段加入曲率高温边。单独输出 `curv()` 调试图，再把曲率用于核心边缘发光、硬壳高光和高温颜色；对比只用法线、法线+曲率、法线+曲率+噪声三版读感。
- 第六阶段调合成顺序。按背景星空、主尾焰、粒子层、实体核心、glow 后期的顺序开关，观察遮挡和亮度叠加是否稳定；避免纯屏幕火焰盖住实体。
- 第七阶段做运动方向变体。改变速度方向、尾焰长度、密度窗口、颜色 ramp 和粒子层强度，记录从再入火球到普通流星/爆燃核心的变化。
- 最后记录 CC BY-NC-SA 许可，并把它归为几何交互体积特效：关键是先几何 hit，再按 hit distance 合成体积，不是纯屏幕火焰。

- 增加几何/体积射线顺序面板。显示星空背景、核心 `march` hit distance、主尾焰 `marchVol` 最大范围、粒子层 `marchVol2` 和最终遮挡合成顺序。
- 做燃烧核心 inspector。分别展示 `objmov` 变换、球体基础距离、`trids` 三角噪声凹凸、法线、曲率 `curv()`、高温边缘和核心材质。
- 建主火焰/碎屑体积分层。显示 `mapVol` 密度、梯度颜色、形状窗口、25 步合成、`mapVol2` 粒子密度、碎屑尾迹和二者单独贡献。
- 做 hit-distance 截断对照。比较体积不被几何截断、被几何距离限制、核心覆盖体积、粒子层叠加四版，突出“几何交互体积特效”的关键。
- 前端展示建议：提供 core-geometry viewer、main/particle volume tabs、ray-order compositing diagram、curvature heat shell、hit-distance clipping comparison、CC BY-NC-SA badge 和“几何核心驱动的重返体积火焰非纯屏幕火”提示。

## 其他信息

### 可复用技巧

- 几何核心和体积尾焰可以共享同一射线，先求几何距离，再限定体积 marching 的终点。
- 三角噪声 `triNoise3d()` 比普通 value noise 更锐利，适合火焰、等离子、碎屑尾迹。
- 用曲率 `curv()` 调亮几何边缘，可以强化炽热外壳。
- 多层体积可拆成主火焰和粒子层，颜色、密度和步长分别控制。

### 局限

- 单 pass 中体积和几何都较重，低端设备可能无法稳定 60fps。
- 视角在源码里基本固定，鼠标输入被常量覆盖，交互性有限。
- 授权为 CC BY-NC-SA 3.0，复用时要遵守署名、非商业、相同方式共享。

### 二次复查记录

Re-entry 是“几何核心 + 多层体积火焰”的优秀案例，适合放在体积渲染章节。它不是只画一团噪声火，而是先有一个可 raymarch 的燃烧核心，再把主尾焰体积和粒子体积限制在同一射线路径上。画面里的空间关系来自几何距离和体积合成互相遮挡。

`map` 定义核心：点先经过 `objmov` 的旋转/运动变换，再以球体距离为基础，叠加 `trids` 三角噪声凹凸。`march` 找到几何核心距离，`normal` 与 `curv` 用差分求法线和曲率。曲率在着色中很重要，能把燃烧外壳边缘打亮，产生“炽热硬壳”的感觉。

体积有两套。`mapVol` 使用 `triNoise3d`、`gradm`、形状窗口和 y/xz 控制主火球/尾焰密度；`marchVol` 前向合成 25 步，颜色从橙红到蓝白根据局部梯度变化，并用几何 hit distance `mt` 防止火焰穿透核心。`mapVol2/marchVol2` 更短、更尖，用来做碎屑粒子和尾迹火星。最后 `stars` 提供多尺度 hash 星点背景。

教学上最应该强调的是顺序：先 `march` 几何得到 `rz`，再根据 `rz` 决定体积的最大合成范围；如果几何命中，再用几何材质覆盖/调制体积；最后叠加粒子体积。这个顺序能让体积“绕着物体”而不是漂在屏幕上。

### 质量审计记录

- 分类确认：应放在自然火焰/体积能量的几何交互进阶案例。它不是纯体积云，也不是单独 SDF 物体，而是核心几何与多层尾焰互相遮挡。
- 技术可信度：现有分析准确说明几何核心、三角噪声凹凸、法线/曲率、主尾焰体积、粒子层、星空和 hit distance 限制体积范围。需保留 CC BY-NC-SA 3.0 许可提示。
- 学习价值：适合讲体积特效的层级顺序：先求实体可见性，再让体积围绕实体合成，最后叠加粒子和背景。
- 对照关系：可与 `Promethean`、普通火焰、体积云和星空粒子案例对照；本例负责说明“体积和几何共享同一条射线”的做法。
