# Where the River Goes

```yaml
id: Xl2XRW
name: Where the River Goes
author: P_Malin
source_url: https://www.shadertoy.com/view/Xl2XRW
local_folder: assets/love-top-1000/000399-Xl2XRW-Where_the_River_Goes
render_sample: artifacts/render-samples/Xl2XRW-Where_the_River_Goes.png
deep_status: reviewed_visual_and_code_procedural_river_flow_water_shading_quality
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

## 二次复查记录

这篇适合放在“程序河流系统”的中高级章节。它不是简单水面 shader，也不是完整水动力模拟，而是把河道形状、地形挖槽、局部流速、泡沫、水面法线、反射折射和远雾都写进一条可读的流水线。学习时应先理解“河床决定水流”，再看水面材质。

河道由 `GetRiverMeander(x)` 和 `GetRiverMeanderDx(x)` 定义中心线及其导数；`GetRiverBedOffset(pos)` 按河道宽度、深度和到中心线距离算出挖槽量；`GetTerrainHeight()` 先生成 fbm 地形，再减去这个河床 offset。这样河不是贴在地形上的蓝色带，而是实际从高度场中挖出来的低洼通道。`RaymarchScene()` 用高度场距离 march 地面，并有 cone stepping 估计最大坡度来加快步进。

水流不是物理模拟状态，而是每点即时计算。`GetBaseFlow()` 让基础流向沿 x 方向并跟随 meander 斜率；`GetGradient()` 从简化地形高度求河床梯度；`GetFlowRate()` 把基础流、梯度、深度、障碍背流和距离衰减混在一起，输出二维 flow 和 foam 强度。这个设计很适合教学：河流速度可以不来自 buffer simulation，也可以由河道几何和地形梯度实时推导。

水面本体仍是 `TraceWater()` 的 y=0 平面，但 `SampleFlowingNormal()` 用两套错半周期的流动 normal 交叉混合：`t0=fract(time)` 和 `t1=fract(time+0.5)` 对应两个随机偏移的噪声相位，用 `abs(t0-0.5)*2.0` 做权重，隐藏 normal 贴图循环跳变。`GetSceneColour()` 再比较水面和地面命中距离，水面更近时走折射 ray 查询河床颜色，加水体 extinction、inscatter、foam blend、Fresnel 反射和环境反射；否则按湿地地表着色。它的独特亮点是“平面水 + 复杂 flow normal + 河床折射”组合得很完整，适合作为从普通水面进入河流系统的桥梁。

## 质量审计记录

这篇应归到“程序河流系统 / 河床驱动水流 / 水面折射反射”。本地样张能看见被地形夹出的宽河道、远处丘陵、近景细密水纹和浅水河床颜色；它不是普通海面平铺 shader，也不是全物理水动力模拟。

源码主线比较完整：`GetRiverMeander()`/`GetRiverMeanderDx()` 定义弯曲河道中心线，`GetRiverBedOffset()` 根据河道距离挖出河槽，`GetTerrainHeight()` 把 fbm 地形和河床偏移合成高度场，`RaymarchScene()` 负责地面命中。水流由 `GetBaseFlow()`、`GetGradient()`、`GetFlowRate()` 即时推导，`SampleFlowingNormal()` 用两套错相流动法线隐藏循环，`TraceWater()` 则仍是 y=0 平面。

教学上最值得强调“河床几何决定水流表现”：水面几何不复杂，真实感主要来自地形挖槽、流向推导、泡沫强度、折射查询河床、Fresnel 反射和远雾的组合。源码中未见明确标准许可证；知识库可作为本地学习拆解，不宜默认当作可复用开源模块。
