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

## 视觉判断

截图是明亮沙漠沙丘，远处有蓝色天空和尘雾，近处沙面有细密波纹。画面没有物体叙事，重点是低成本高度场、沙纹 bump 和空气透视共同产生的“无尽沙丘”质感。

## 代码理解

单 Image pass。地形不是物理沙丘模拟，而是 heightmap。`surfFunc` 把采样点缩放后叠加三层 2D noise：低频层给大起伏，中频层用三角函数制造 dune edge，小高频层补细节。`map` 返回 `p.y + (.5-sf)*2.`，相当于把 XZ 平面按高度场上下扰动。`trace` 是 96 步高度场 raymarch，远处命中阈值随 `t` 放宽。

沙纹由 `sand` 和 `sandL` 负责。`sandL` 先生成两组轻微旋转的重复 gradient lines，用 gradient noise 扰动线条，再用三角/平滑波形形成圆润条纹。两层条纹通过近似 screen blend 和底层函数混合。`sand` 再旋转 45 度、叠第二层更高频沙纹，并用全局 `gT` 按距离降低 bump 强度，减少远处 Moire。

`bumpSurf3D` 用 `surfFunc` 的局部梯度扰动沙纹 uv，让细纹跟随大地形；`doBumpMap` 对函数式 bump 做四 tap 梯度，修正到切平面后叠到法线上。光照包括 soft shadow、AO、diffuse、低指数 specular、Fresnel/Schlick、砂岩色 fBm、颗粒 hash 和天空反射。`getSky` 生成渐变天空、太阳和高空云层，`getMist` 沿视线采样 3D noise 生成尘雾，最终按距离混合天空并做 vignette 和 gamma。

相机沿 z 轴前进，`path(z)` 让路线左右摆动；`camSurfFunc` 估算地形高度和坡度，让相机随沙丘上下起伏并轻微 pitch。

## 重写简介

一个程序化沙漠地形 shader。它用噪声高度场生成大沙丘，用重复渐变线生成近景沙纹，再通过函数式 bump、尘雾和天空混合补足尺度感。

## 可复用技巧

- 远处 bump 强度按射线距离衰减，可以显著减轻细密周期纹理的 Moire。
- 沙纹可以由两组轻微交叉的 repeat gradient lines 混合得到，不一定需要昂贵 erosion。
- 相机高度用简化版地形函数跟随地面，能让飞行镜头更贴近地形运动。
- 函数式 bump 可先投影到切平面再叠加法线，避免直接扰动破坏整体地形法线方向。

## 局限

- 沙丘形态是视觉近似，没有风向、颗粒搬运或真实 dune physics。
- 近处沙纹成本不低，作者也在注释中提到可继续优化但会牺牲可读性。

## 二次复查记录

这条应放进“程序化地貌：高度场、微表面纹理与空气透视”章节。它的主体是 height-field raymarch：`surfFunc` 用低频噪声和三角形态叠出大沙丘，`trace` 沿视线找地表，远处命中阈值随距离放宽，避免为了地平线细节消耗过多步数。

独特亮点是沙纹不是贴图，而是函数式 bump 系统。`sandL` 生成两组轻微旋转的重复渐变线，`sand` 再旋转和叠频，`bumpSurf3D` 通过 `surfFunc` 的局部差分把沙纹坐标拖到大地形坡度上，`doBumpMap` 最后把函数梯度投到切平面修正法线。这样近处既有细密风纹，又不会完全脱离大沙丘结构。

环境层也很完整：`path` 和 `camSurfFunc` 让相机随沙丘起伏，`softShadow`、AO、Fresnel、天空反射、`getSky` 太阳/云和 `getMist` 尘雾共同提供尺度感。手册里可以把它作为“自然地貌不是只做高度场，还要同时管理微法线、远景衰减和空气颜色”的案例。

## 后续复查重点

- 标签建议：height-field raymarch、dune noise、procedural sand ripple、function bump、dust mist、camera path。
- 手册中应对比“地形高度法线”和“沙纹 bump 法线”两层法线来源。
- 可记录远处降低 bump 强度这一点，用于说明周期细纹的 Moire 控制。

## 质量审计记录

审计结论：这是一个程序化沙漠地貌综合案例，重点在 height-field raymarch、函数式沙纹 bump、远处 Moire 控制和尘雾空气透视。作者注释明确说明它不是沙丘物理模拟，而是为了视觉程序复杂度与可读性之间取平衡。

教学拆解应把大尺度地形和微表面分开：`surfFunc` 的噪声/三角层负责沙丘高度，`trace` 找到地表；`sandL/sand` 用两组轻微旋转的重复 gradient lines 生成细沙纹；`bumpSurf3D` 用地形梯度扭动沙纹坐标，`doBumpMap` 再把函数梯度投到切平面修正法线。远处用 `gT` 降低沙纹强度，是非常实用的抗 Moire 技巧。

质量边界：源码没有明确统一许可证，且内部保留大量教学性注释和备用实现；它适合手册深拆，不适合直接抽成最小化工程模块。分类上应归入自然地貌/沙丘与微表面纹理，而不是通用 terrain 或物理沙模拟。
