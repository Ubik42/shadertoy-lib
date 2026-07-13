# Undulating Urchin

```yaml
id: 332XWd
name: Undulating Urchin
author: ChunderFPV
source_url: https://www.shadertoy.com/view/332XWd
local_folder: assets/love-top-1000/000264-332XWd-Undulating_Urchin
render_sample: artifacts/render-samples/332XWd-Undulating_Urchin.png
deep_status: reviewed_visual_and_code
```

## 简介

一个彩色极坐标管束 shader。它把空间转成角度和半径，按半径层生成随时间波动和旋转的细管，再用 raymarch 与彩虹相位着色渲染成发光、旋转、像海胆一样的有机刺球。

## 视觉理解

截图是一颗极其鲜艳的发光海胆或管状花冠。中央是黄橙绿色核心，向外铺开大量蓝紫青色刺状管束，每根刺末端有亮点，整体呈旋涡排列，像海洋生物、分形烟花和霓虹装置的混合体。

## 代码理解与教学拆解

### 当前代码阅读

核心 `map(vec3 u, float v)` 把 `u.xy` 转成极坐标：角度和半径成为管束排列的基础。循环中按半径层 `y` 进行量化，给每层加入随时间变化的角向偏移和 `z` 波，再用 `max(length(p.xy), -p.z - z*A)` 这类距离构造许多沿径向/螺旋排列的管状刺。

`mainImage` 从远处相机发射射线，用户鼠标控制视角；raymarch 命中后根据迭代距离、法线或局部参数着色。颜色宏 `H(a)` 用余弦相位生成彩虹 hue，配合强高光和阴影，让几何像发光的有机刺阵。它不是真实海胆模型，而是极坐标管束分形。

### 教学拆解建议

- 教学书中和 Phyllotaxes、Biological Particles、Magic Particles 对照，整理 radial organic pattern。
- 可补“polar layer quantization”示意，说明半径层如何变成刺阵。
- 前端标签建议增加 polar-tubes、radial-organic、cosine-palette。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：SDF 基元、布尔组合与 Raymarching、地形、山谷、沙漠与自然场景、坐标系统、时间驱动与调色。难度 3，定位：核心样本。

学习说明：

一个彩色极坐标管束 shader。它把空间转成角度和半径，按半径层生成随时间波动和旋转的细管，再用 raymarch 与彩虹相位着色渲染成发光、旋转、像海胆一样的有机刺球。

学习要点：
- 这篇的建模入口是 `u.xy -> angle/radius`，所有刺状管束都从极坐标层级组织出来。
- 半径量化得到一圈圈 layer，再让角度乘 layer id 并取局部扇区，可在没有实例数组的情况下生成密集螺旋刺阵。
- `z = cos(y*t*TAU)*.5+.5` 让每个半径层沿深度起伏，管束长度和节奏随时间波动。
- `max(length(p.xy), -p.z-z*A)` 把局部横截面和深度限制组合成管状/刺状距离。
- raymarch 中的 spherize 把平面极坐标图案推向近球面，余弦调色和 tip glow 再把它变成发光有机体。

练习方向：
- 第一阶段做 2D 极坐标调试。分别显示 angle、radius、半径 layer id、局部扇区坐标和中心尺度变化，检查极点附近是否出现过密或接缝。这个阶段只研究坐标组织，不做 raymarch 成品。
- 第二阶段实现单层刺管。用局部横截面距离和深度限制构造一圈管束，再加入角向重复，让刺围绕中心排列。单独调刺宽、长度、扇区数、横截面形状和扇区相位，确认一个 layer 可以独立控制。
- 第三阶段加入多层半径循环。写 5 层 layer，每层用 `cos(time)` 控制深度波动和管束长度，记录相位差、振幅、频率和层间遮挡。观察静态花冠如何变成起伏、呼吸感的海胆形体。
- 第四阶段训练球面/体积映射。把平面径向图案映射或压到近球面，再和纯平面图案、真正体积 raymarch 对照。重点理解 spherize 让图案有球形读感，但不是生物结构建模。
- 第五阶段做发光材质。用余弦调色、tip glow、march 累积光和鼠标相机完成原创径向有机体，保持层数、重复数、波幅、球面映射、曝光和色相参数可调。用低饱和和高饱和两版对照细节是否被压掉。
- 第六阶段写学习边界。标明它是 abstract radial organic pattern，可以迁移到花冠、能量球、海胆式 UI 或粒子场，不是准确的海胆/植物/生物建模。若工程化，需要拆出参数和曝光控制。
- 增加半径层剖面图。列出每一层的 layer id、角向重复数、时间相位、z 波动、管束长度和颜色相位，帮助学习者把最终密集海胆形体拆回少数径向规则。
- 做接缝和极点压力测试。放大中心、旋转角度跨越 `-pi/pi` 的接缝和外缘球面压缩区域，检查极坐标建模最容易出现的过密、断裂和闪烁。
- 做 spherize 开关对照。显示纯平面极坐标图案、轻度球面压缩、强球面压缩和真实 3D 管束近似四种版本，明确原作的球体读感来自映射技巧。
- 做 palette/exposure 控制表。用同一几何分别调低饱和自然色、霓虹高饱和、单色发光和暗背景 tip glow，记录颜色如何影响有机、生物、能量装置三种读法。
- 前端学习页建议提供极坐标调试、layer profile、spherize 对照和最终霓虹图四个同步视图；这条很适合教“2D polar pattern 如何变成 3D organic form”。

- 增加极坐标坐标系 inspector。同步显示 angle、radius、layer id、local sector coordinate、`-pi/pi` 接缝和中心极点过密区域，把“海胆刺阵”先还原成二维径向参数化。
- 做单层管束距离调试。单独显示一层刺管的横截面距离、深度截断、管束长度、扇区相位和 `max(length(p.xy), -p.z-z*A)` 组合结果，说明几何复杂度来自层重复而不是模型资源。
- 建球面映射对照。提供平面极坐标、轻度 spherize、强 spherize、近似 3D 管束四种视图，明确球形读感来自 raymarch 中的空间压缩与步长控制。
- 做动态层 profile。每一层展示 time phase、z 波动、角向重复数、颜色相位、tip glow 强度和当前可见贡献，让起伏节奏可被逐层学习。
- 前端展示建议：提供 polar-coordinate debugger、radial-layer profile、tube-distance solo mode、spherize comparison、cosine-palette/exposure panel 和“抽象径向有机体非真实海胆”提示。

### 学习拆解与前端展示补充

- 推荐学习定位：放在“极坐标层状建模生成有机形体”的核心样本。它适合帮助学习者从 2D angle/radius 参数化，过渡到 raymarch 中近球面、发光、有生命感的径向结构。
- 前端分层建议：分成 polar coordinate、radius layer quantization、tube distance、spherize mapping、cosine palette/tip glow 五层。标签应突出 radial-organic、polar tubes、layer profile，而不是把它当真实海胆模型。
- 关键运行展示：提供 angle/radius 调试、单层管束、5 层合成、spherize 开关、最终霓虹材质的并排视图。鼠标相机应保留，因为高密度刺阵需要从侧面检查层级和球面压缩。
- 参数实验建议：调半径层数、角向重复、时间相位、z 波幅、管束半径、球面映射强度、色相相位和曝光。重点观察中心过密、接缝闪烁、刺阵断裂和高饱和压细节。
- 前端展示建议：详情页增加 layer profile 表，显示每层重复数、波动相位、长度和颜色相位；同类案例应链接到 Phyllotaxis、Magic Particles、radial organic pattern，而不是自然生物复刻。

## 其他信息

### 可复用技巧

- 极坐标变换非常适合做放射状刺、花瓣、海胆和烟花结构。
- 半径层量化加角向旋转，可以制造螺旋排列而不需要实例数组。
- 余弦调色宏适合给周期结构快速生成连续彩虹色。
- 鼠标视角对高密度径向图案很有价值，可以检查中心和边缘结构。

### 局限

- 作品是抽象有机形态，不是生物学准确的海胆。
- 高饱和颜色和密集高光容易在截图中压缩细节。
- 几何控制来自少数宏和硬编码参数，局部编辑能力有限。

### 二次复查记录

Undulating Urchin 是“极坐标层状管束”生成有机形体的紧凑样本。它看起来像海胆、烟花或发光花冠，但机制上是把空间转成角度和半径后，按半径层生成一圈圈动态管状结构。教学时应放在 radial/polar modeling，而不是自然生物复刻。

`map` 先把 `u.xy` 转为 `(angle, radius)`，然后循环 5 层。每层把半径量化到 `y`，让角度乘以 `y` 后再按 `2pi` 取整回局部扇区；`z = cos(y*t*TAU)*.5+.5` 控制每一层沿 z 的波动和管束长短。`max(length(p.xy), -p.z-z*A)` 形成向外伸出的管状/刺状距离。

主 raymarch 里还有一个重要变形：根据半径 `r` 算 `z = abs(1-r*r)`，在球边缘附近缩小步长并做 spherize，让平面极坐标图案包到近球形表面上。颜色 `H(a)` 是余弦相位 hue，随层、z 和时间变化；同时在 marching 循环里累积 `exp(s/-.05)`，让刺边缘更柔软。

复用时可把它看成一类“二维极坐标图案 -> 球面/体积有机物”的模板。若要更可控，应把层数、角向重复、波幅、颜色相位和球面映射拆成参数，而不是只调宏 `A` 和时间。

### 质量审计记录

审计结论：这篇应归入极坐标层状建模/有机径向管束。截图像海胆或发光花冠，但源码核心是 `map` 把 `u.xy` 转为角度和半径后，按半径层量化、旋转和 z 波生成大量管状刺。

教学手册中可用它讲“二维极坐标图案如何包成三维有机体”：半径层决定刺阵行列，角向重复和时间偏移给出螺旋，raymarch 中的 spherize 把平面径向结构压到球面附近，`H(a)` 余弦调色和 tip glow 负责霓虹生命感。cubemap 是背景/反光辅助，不是模型资源。

质量边界：它不是真实海胆生物建模，局部可控性有限。若要工程化，建议把层数、角向重复、波幅、球面映射、颜色相位和鼠标视角拆成参数。
