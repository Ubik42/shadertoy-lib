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

## 简介

一个河流地形与水流渲染器。它用 fbm 高度场生成河谷，用 meander 函数挖出弯曲河床，再根据河道梯度和深度计算水流速度、泡沫和 advected normal，最终把水面反射、透射、地形和远雾合成为一条延伸到远方的程序河流。

## 视觉理解

截图是宽阔河面向远处峡谷延伸，水面有密集波纹和高光，远处两岸是灰蓝色丘陵。整体偏冷色，河面占画面大部分，强调流动水体而不是植被或建筑。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass 但接近完整水景渲染器。`GetRiverMeander` 定义河道中心随 x 方向摆动，`GetRiverBedOffset` 按河道宽度/深度从地形高度中挖出河床。`GetTerrainHeight` 使用 fbm 地形减去河床，`RaymarchScene` 用高度场距离 march 地表。

水体是平面相交 `TraceWater`，但水面法线和泡沫来自 flow/advection。`GetFlowRate` 根据河道基础流、河床距离、梯度、深度计算局部流速和泡沫量。`SampleFlowingNormal` 用两套时间错开的流动 normal 交叉淡入，避免纹理循环跳变。最终 `GetSceneColour` 合成地形、水面反射/折射、阴影、天空和雾。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面。辅助关联：地形、山谷、沙漠与自然场景、Hash、随机、噪声与 fBM、反射、折射、Fresnel 与玻璃/水/晶体。难度 4，定位：核心样本。

学习说明：

一个河流地形与水流渲染器。它用 fbm 高度场生成河谷，用 meander 函数挖出弯曲河床，再根据河道梯度和深度计算水流速度、泡沫和 advected normal，最终把水面反射、透射、地形和远雾合成为一条延伸到远方的程序河流。

学习要点：
- 河道不是贴在地形上的蓝色条带，而是通过 `GetTerrainHeight = fbmTerrain - riverBedOffset` 从高度场里实际挖出低洼通道。
- `GetRiverMeander` 定义中心线，`GetRiverMeanderDx` 给出局部方向，河道弯曲会继续影响基础流向和远景构图。
- `GetFlowRate` 把基础流、河床梯度、深度、障碍背流和距离衰减混在一起，展示了非模拟方式也能推导局部水流。
- `SampleFlowingNormal` 用两组半周期错开的流动 normal 交叉淡入，解决普通滚动法线循环跳变的问题。
- 水面几何仍是平面，真实感主要来自河床折射、泡沫、Fresnel 反射、远雾和地形关系；学习时应把“河流系统”看成多环节合成。

练习方向：
- 第一阶段先做河床，不做水面。实现 `meander(x)` 中心线和导数，在 fBM 地形中按到中心线距离挖出河槽，显示原地形、挖槽后高度、河床 offset 和河岸距离。目标是理解河流先由地形决定。
- 第二阶段建立高度场追踪。用 `RaymarchScene()` 或简化 cone stepping 命中地表，输出地面距离、坡度估计、步数和法线。先保证地形和河槽可稳定追踪，再进入水面材质。
- 第三阶段推导 flow field。用河道方向、局部梯度、河床深度、障碍背流和距离衰减生成二维流速，显示箭头图、方向颜色图和 foam 强度图。这个阶段说明水流可以由几何实时推导，不一定来自 buffer 流体模拟。
- 第四阶段写流动 normal。实现两套半周期错开的流动 normal，用 `fract(time)` 和 `fract(time+0.5)` 交叉淡入；和单套滚动法线对照循环跳变、重复感、泡沫方向和速度一致性。
- 第五阶段合成水面。水面几何仍是 y=0 平面，但要让折射 ray 查询河床颜色，再逐步加入水体 extinction、inscatter、foam blend、Fresnel 反射、环境反射、岸边湿润过渡和远雾。每层都提供开关，证明真实感来自系统合成。
- 第六阶段整理边界和扩展。标注它不是完整水动力模拟，几何起伏主要来自 normal 与折射；高质量模式被注释时是性能/质量折中。后续可扩展真实几何波浪、流体状态、岩石/植被岸线和更完整的水下散射。
- 增加河床生成仪表盘。显示 `GetRiverMeander` 中心线、导数、到河心距离、riverBedOffset、原地形和挖槽后高度。
- 做 flow field viewer。基础流向、河床梯度、深度、障碍背流、foam 强度和最终流速箭头图同屏显示。
- 建水面 normal 循环诊断。单套滚动 normal、双套半周期交叉 normal、blend 权重、循环接缝和泡沫方向对比。
- 做水面/地形合成剥离。TraceWater 命中、河床折射颜色、extinction、inscatter、foam、Fresnel、environment reflection、fog 分层输出。
- 前端展示建议：提供 riverbed cross-section viewer、flow-vector overlay、normal-loop compare、water-layer peel、terrain/water hit compare 和“平面水 + 系统合成”提示。

## 其他信息

### 可复用技巧

- 河道可以通过“地形高度 - 河床 offset”得到，而不是单独建 mesh。
- 流速应来自河道方向、深度和梯度，泡沫可随障碍/浅滩增强。
- 两组错相流动 normal 混合，是隐藏水纹循环的实用方法。

### 局限

- 水面仍是平面，真实起伏主要来自 normal，而非几何波浪。
- 单 pass 代码很长，后续应拆成河床、flow field、水面 shading 三类。
- 高质量模式被注释，当前截图是性能与质量折中。

### 二次复查记录

这篇适合放在“程序河流系统”的中高级章节。它不是简单水面 shader，也不是完整水动力模拟，而是把河道形状、地形挖槽、局部流速、泡沫、水面法线、反射折射和远雾都写进一条可读的流水线。学习时应先理解“河床决定水流”，再看水面材质。

河道由 `GetRiverMeander(x)` 和 `GetRiverMeanderDx(x)` 定义中心线及其导数；`GetRiverBedOffset(pos)` 按河道宽度、深度和到中心线距离算出挖槽量；`GetTerrainHeight()` 先生成 fbm 地形，再减去这个河床 offset。这样河不是贴在地形上的蓝色带，而是实际从高度场中挖出来的低洼通道。`RaymarchScene()` 用高度场距离 march 地面，并有 cone stepping 估计最大坡度来加快步进。

水流不是物理模拟状态，而是每点即时计算。`GetBaseFlow()` 让基础流向沿 x 方向并跟随 meander 斜率；`GetGradient()` 从简化地形高度求河床梯度；`GetFlowRate()` 把基础流、梯度、深度、障碍背流和距离衰减混在一起，输出二维 flow 和 foam 强度。这个设计很适合教学：河流速度可以不来自 buffer simulation，也可以由河道几何和地形梯度实时推导。

水面本体仍是 `TraceWater()` 的 y=0 平面，但 `SampleFlowingNormal()` 用两套错半周期的流动 normal 交叉混合：`t0=fract(time)` 和 `t1=fract(time+0.5)` 对应两个随机偏移的噪声相位，用 `abs(t0-0.5)*2.0` 做权重，隐藏 normal 贴图循环跳变。`GetSceneColour()` 再比较水面和地面命中距离，水面更近时走折射 ray 查询河床颜色，加水体 extinction、inscatter、foam blend、Fresnel 反射和环境反射；否则按湿地地表着色。它的独特亮点是“平面水 + 复杂 flow normal + 河床折射”组合得很完整，适合作为从普通水面进入河流系统的桥梁。

### 质量审计记录

这篇应归到“程序河流系统 / 河床驱动水流 / 水面折射反射”。本地样张能看见被地形夹出的宽河道、远处丘陵、近景细密水纹和浅水河床颜色；它不是普通海面平铺 shader，也不是全物理水动力模拟。

源码主线比较完整：`GetRiverMeander()`/`GetRiverMeanderDx()` 定义弯曲河道中心线，`GetRiverBedOffset()` 根据河道距离挖出河槽，`GetTerrainHeight()` 把 fbm 地形和河床偏移合成高度场，`RaymarchScene()` 负责地面命中。水流由 `GetBaseFlow()`、`GetGradient()`、`GetFlowRate()` 即时推导，`SampleFlowingNormal()` 用两套错相流动法线隐藏循环，`TraceWater()` 则仍是 y=0 平面。

教学上最值得强调“河床几何决定水流表现”：水面几何不复杂，真实感主要来自地形挖槽、流向推导、泡沫强度、折射查询河床、Fresnel 反射和远雾的组合。源码中未见明确标准许可证；知识库可作为本地学习拆解，不宜默认当作可复用开源模块。
