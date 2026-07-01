# Where the River Goes

```yaml
id: Xl2XRW
name: Where the River Goes
author: P_Malin
source_url: https://www.shadertoy.com/view/Xl2XRW
local_folder: assets/love-top-1000/000399-Xl2XRW-Where_the_River_Goes
render_sample: artifacts/render-samples/Xl2XRW-Where_the_River_Goes.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是宽阔河面向远处峡谷延伸，水面有密集波纹和高光，远处两岸是灰蓝色丘陵。整体偏冷色，河面占画面大部分，强调流动水体而不是植被或建筑。

## 代码理解

单 Image pass 但接近完整水景渲染器。`GetRiverMeander` 定义河道中心随 x 方向摆动，`GetRiverBedOffset` 按河道宽度/深度从地形高度中挖出河床。`GetTerrainHeight` 使用 fbm 地形减去河床，`RaymarchScene` 用高度场距离 march 地表。

水体是平面相交 `TraceWater`，但水面法线和泡沫来自 flow/advection。`GetFlowRate` 根据河道基础流、河床距离、梯度、深度计算局部流速和泡沫量。`SampleFlowingNormal` 用两套时间错开的流动 normal 交叉淡入，避免纹理循环跳变。最终 `GetSceneColour` 合成地形、水面反射/折射、阴影、天空和雾。

## 重写简介

一个河流地形与水流渲染器。它用 fbm 高度场生成河谷，用 meander 函数挖出弯曲河床，再根据河道梯度和深度计算水流速度、泡沫和 advected normal，最终把水面反射、透射、地形和远雾合成为一条延伸到远方的程序河流。

## 可复用技巧

- 河道可以通过“地形高度 - 河床 offset”得到，而不是单独建 mesh。
- 流速应来自河道方向、深度和梯度，泡沫可随障碍/浅滩增强。
- 两组错相流动 normal 混合，是隐藏水纹循环的实用方法。

## 局限

- 水面仍是平面，真实起伏主要来自 normal，而非几何波浪。
- 单 pass 代码很长，后续应拆成河床、flow field、水面 shading 三类。
- 高质量模式被注释，当前截图是性能与质量折中。

