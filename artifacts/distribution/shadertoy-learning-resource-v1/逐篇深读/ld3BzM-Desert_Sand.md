# Desert Sand

```yaml
id: ld3BzM
name: Desert Sand
author: Shane
source_url: https://www.shadertoy.com/view/ld3BzM
local_folder: assets/love-top-1000/000165-ld3BzM-Desert_Sand
render_sample: artifacts/render-samples/ld3BzM-Desert_Sand.png
deep_status: reviewed_visual_and_code
```

## 简介

一个程序化沙漠地形 shader。它用噪声高度场生成大沙丘，用重复渐变线生成近景沙纹，再通过函数式 bump、尘雾和天空混合补足尺度感。

## 视觉理解

截图是明亮沙漠沙丘，远处有蓝色天空和尘雾，近处沙面有细密波纹。画面没有物体叙事，重点是低成本高度场、沙纹 bump 和空气透视共同产生的“无尽沙丘”质感。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass。地形不是物理沙丘模拟，而是 heightmap。`surfFunc` 把采样点缩放后叠加三层 2D noise：低频层给大起伏，中频层用三角函数制造 dune edge，小高频层补细节。`map` 返回 `p.y + (.5-sf)*2.`，相当于把 XZ 平面按高度场上下扰动。`trace` 是 96 步高度场 raymarch，远处命中阈值随 `t` 放宽。

沙纹由 `sand` 和 `sandL` 负责。`sandL` 先生成两组轻微旋转的重复 gradient lines，用 gradient noise 扰动线条，再用三角/平滑波形形成圆润条纹。两层条纹通过近似 screen blend 和底层函数混合。`sand` 再旋转 45 度、叠第二层更高频沙纹，并用全局 `gT` 按距离降低 bump 强度，减少远处 Moire。

`bumpSurf3D` 用 `surfFunc` 的局部梯度扰动沙纹 uv，让细纹跟随大地形；`doBumpMap` 对函数式 bump 做四 tap 梯度，修正到切平面后叠到法线上。光照包括 soft shadow、AO、diffuse、低指数 specular、Fresnel/Schlick、砂岩色 fBm、颗粒 hash 和天空反射。`getSky` 生成渐变天空、太阳和高空云层，`getMist` 沿视线采样 3D noise 生成尘雾，最终按距离混合天空并做 vignette 和 gamma。

相机沿 z 轴前进，`path(z)` 让路线左右摆动；`camSurfFunc` 估算地形高度和坡度，让相机随沙丘上下起伏并轻微 pitch。

### 教学拆解建议

- 标签建议：height-field raymarch、dune noise、procedural sand ripple、function bump、dust mist、camera path。
- 手册中应对比“地形高度法线”和“沙纹 bump 法线”两层法线来源。
- 可记录远处降低 bump 强度这一点，用于说明周期细纹的 Moire 控制。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景。辅助关联：Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。

学习说明：

一个程序化沙漠地形 shader。它用噪声高度场生成大沙丘，用重复渐变线生成近景沙纹，再通过函数式 bump、尘雾和天空混合补足尺度感。

学习要点：
- 它是视觉沙丘，不是沙粒物理模拟；主体由 height-field 地形、函数式沙纹 bump 和尘雾空气透视组成。
- `surfFunc` 用低频噪声、中频三角形态和高频细节生成大沙丘，`trace` 用距离相关阈值找地表。
- `sandL/sand` 用两组轻微旋转的 repeat gradient lines 生成细密风纹，不需要昂贵 erosion 或贴图。
- `bumpSurf3D` 用大地形局部梯度扭动沙纹坐标，`doBumpMap` 再把函数梯度投到切平面修正法线。
- 远处通过 `gT` 降低 bump 强度，配合尘雾和天空混合控制 Moire 与尺度感。

练习方向：
- 第一阶段先写 height-field 沙丘。只输出高度、命中距离、地形法线和高度雾，不加细沙纹；用低频噪声和三角形态建立大沙丘轮廓，确认自然场景尺度先成立。
- 第二阶段拆 `surfFunc`。分别显示低频起伏、中频三角形态、高频细节和最终高度；观察每层如何影响大坡面、沙丘脊线和远景轮廓。
- 第三阶段实现沙纹 mask。用两组轻微旋转的 repeat gradient lines 做 `sandL/sand`，调旋转角度、间距、扰动噪声和圆润程度；单独输出规则线条、扰动后线条和最终沙纹。
- 第四阶段把沙纹做成切平面 bump。比较直接扰动世界法线、只改颜色、把函数梯度投到切平面的三种方法；微表面纹理应跟随大地形坡度，而不是平贴屏幕。
- 第五阶段做远景抗 Moire。按距离衰减 bump 强度，专门观察远景周期纹理闪烁、屏幕分辨率变化和镜头运动；记录近景细节与远景稳定的平衡。
- 第六阶段补空气透视。加入尘雾、天空混合、低角度阳光和轻微暗角，比较只有高度场和完整沙漠镜头的尺度感差异。
- 第七阶段加入飞行相机。用 `camSurfFunc` 高度跟随和轻微 pitch 做贴地飞行，和固定高度相机对比沉浸感、穿地风险和沙纹闪烁。
- 最后明确它是视觉沙丘 height-field：核心是大尺度地形、函数式沙纹 bump、远处 Moire 控制和尘雾，不是风蚀、颗粒搬运或真实沙丘物理。
- 增加高度/微表面双法线面板。并排显示 height-field 法线、sand bump 法线、投影到切平面后的修正法线和最终光照，解释沙丘大坡面与近景沙纹的分工。
- 做 `surfFunc` 层级剖面。沿一条地形线输出低频起伏、中频脊线、高频细节和最终高度曲线，帮助读者把“沙丘轮廓”从噪声混合里拆出来。
- 建沙纹频率/距离矩阵。按近、中、远三段显示不同 bump 强度和线条频率下的 Moire、闪烁和可读性，用于前端调参教学。
- 做尘雾与天空贡献分解。分别输出裸地形、加天空反射、加 soft shadow/AO、加 mist、加 vignette/gamma 的画面，说明尺度感不是只来自高度场。
- 前端展示建议：提供 height layers、sand ripple mask、normal compare、Moire distance test、mist/sky stack 和相机贴地路径。

## 其他信息

### 可复用技巧

- 远处 bump 强度按射线距离衰减，可以显著减轻细密周期纹理的 Moire。
- 沙纹可以由两组轻微交叉的 repeat gradient lines 混合得到，不一定需要昂贵 erosion。
- 相机高度用简化版地形函数跟随地面，能让飞行镜头更贴近地形运动。
- 函数式 bump 可先投影到切平面再叠加法线，避免直接扰动破坏整体地形法线方向。

### 局限

- 沙丘形态是视觉近似，没有风向、颗粒搬运或真实 dune physics。
- 近处沙纹成本不低，作者也在注释中提到可继续优化但会牺牲可读性。

### 二次复查记录

这条应放进“程序化地貌：高度场、微表面纹理与空气透视”章节。它的主体是 height-field raymarch：`surfFunc` 用低频噪声和三角形态叠出大沙丘，`trace` 沿视线找地表，远处命中阈值随距离放宽，避免为了地平线细节消耗过多步数。

独特亮点是沙纹不是贴图，而是函数式 bump 系统。`sandL` 生成两组轻微旋转的重复渐变线，`sand` 再旋转和叠频，`bumpSurf3D` 通过 `surfFunc` 的局部差分把沙纹坐标拖到大地形坡度上，`doBumpMap` 最后把函数梯度投到切平面修正法线。这样近处既有细密风纹，又不会完全脱离大沙丘结构。

环境层也很完整：`path` 和 `camSurfFunc` 让相机随沙丘起伏，`softShadow`、AO、Fresnel、天空反射、`getSky` 太阳/云和 `getMist` 尘雾共同提供尺度感。手册里可以把它作为“自然地貌不是只做高度场，还要同时管理微法线、远景衰减和空气颜色”的案例。

### 质量审计记录

审计结论：这是一个程序化沙漠地貌综合案例，重点在 height-field raymarch、函数式沙纹 bump、远处 Moire 控制和尘雾空气透视。作者注释明确说明它不是沙丘物理模拟，而是为了视觉程序复杂度与可读性之间取平衡。

教学拆解应把大尺度地形和微表面分开：`surfFunc` 的噪声/三角层负责沙丘高度，`trace` 找到地表；`sandL/sand` 用两组轻微旋转的重复 gradient lines 生成细沙纹；`bumpSurf3D` 用地形梯度扭动沙纹坐标，`doBumpMap` 再把函数梯度投到切平面修正法线。远处用 `gT` 降低沙纹强度，是非常实用的抗 Moire 技巧。

质量边界：源码没有明确统一许可证，且内部保留大量教学性注释和备用实现；它适合手册深拆，不适合直接抽成最小化工程模块。分类上应归入自然地貌/沙丘与微表面纹理，而不是通用 terrain 或物理沙模拟。
