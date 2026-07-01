# Power (Chainsaw Man)

```yaml
id: cljGR3
name: Power (Chainsaw Man)
author: panna_pudi
source_url: https://www.shadertoy.com/view/cljGR3
local_folder: assets/love-top-1000/000257-cljGR3-Power_Chainsaw_Man_
render_sample: artifacts/render-samples/cljGR3-Power_Chainsaw_Man_.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个高完成度的 2D 动漫角色肖像：红色皮肤、浅紫头发、尖牙、绿色背景和滴落的绿色液体都由硬边色块与黑色描边构成。整体不像贴图照片，而是程序化矢量插画，边缘有轻微噪声和帧间抖动。

## 代码理解

Common pass 提供了一套 2D SDF 插画工具箱，包括圆、盒、线段、二次 Bezier、描边、遮罩和 alpha 合成。Image pass 再按“身体、后发、头部、嘴、牙齿、前发、血液/液滴、背景”的顺序分层绘制，每层先生成局部距离场，再用填充色、描边色和 mask 合成。

角色五官和头发不是模型数据。嘴部由 Bezier 曲线和三角形牙齿距离场组合，头发由大量圆形、胶囊和遮罩切出卷曲形状，血滴则由细线段与圆端点生成。背景使用 fbm 噪声扰动，让绿色底色和角色轮廓有一点手绘式不稳定。

## 重写简介

一个用 2D SDF 分层绘制的 Power 角色肖像 shader。它把动漫头像拆成头发、脸、嘴、牙齿、身体和液滴等矢量层，通过 Bezier 距离场、遮罩和 alpha 合成还原粗黑描边的手绘插画效果。

## 可复用技巧

- 用 Common pass 封装 2D SDF 图形 primitives，可以把 shader 当作矢量插画系统使用。
- 复杂角色不一定需要纹理或模型，可由局部坐标、圆/胶囊/Bezier/mask 分层拼出。
- 黑色描边可通过同一距离场的 fill 区和 stroke 区分别着色实现。
- fbm 用在背景和坐标微扰上，能让硬边插画少一点机械感。

## 局限

- 这是对既有动漫角色的 fan art，本地理解可以，公开复用需注意角色 IP。
- 源码标注 CC BY-NC-SA 3.0，不能当作可商用训练素材处理。
- 技法偏 2D 插画构图，不是通用角色动画或骨骼系统。
