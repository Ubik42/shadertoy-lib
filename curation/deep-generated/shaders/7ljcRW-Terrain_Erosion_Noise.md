# Terrain Erosion Noise

```yaml
id: 7ljcRW
name: Terrain Erosion Noise
author: Fewes
source_url: https://www.shadertoy.com/view/7ljcRW
local_folder: assets/love-top-1000/000191-7ljcRW-Terrain_Erosion_Noise
render_sample: artifacts/render-samples/7ljcRW-Terrain_Erosion_Noise.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

本地截图是一块被切开的程序地形：顶部有山脊、绿色植被、湖水和灰色岩面，侧面露出水平沉积层。它不是简单 height noise 平面，而是把侵蚀纹理预计算后用于高度场、材质和调试展示。

截图还保留了一个 slab 视角，便于观察高度场整体结构，这对“学习地形噪声”很有价值。

## 代码理解

这是 Buffer A、Buffer B、Common、Image 四段结构。Common 定义 `noised`、相机、天空、BRDF、Rayleigh/Mie 相函数和 ACES tonemap。Buffer B 生成基础多 octave 噪声；Buffer A 的 `Erosion` 在邻域采样中沿方向累积分支侵蚀，`Heightmap` 同时返回高度和梯度/派生量。

Image pass 用 `GetChannel0/1` 读取预计算纹理，`march` 对高度场做 32 步求交，命中后根据高度、坡度和 breakup texture 区分水、岩石、草地、雪/沉积层。最终通过 `Shade`、`GetReflection`、大气散射和 `Tonemap_ACES` 完成自然光照。

## 重写简介

一个多 pass 地形侵蚀噪声示例。它先在 buffer 中预计算基础噪声和方向性侵蚀高度图，再在 Image pass 里对高度场 raymarch，并用坡度、反射、天空散射和 ACES 色调映射生成完整地貌截块。

## 可复用技巧

- 把昂贵的地形噪声和侵蚀放到 buffer，主图像 pass 只负责采样和着色。
- Heightmap 同时输出高度与导数，可直接服务法线、坡度材质和侵蚀方向。
- 地形展示用切块侧面能解释高度场层理，比单纯飞行视角更适合知识库。
- 程序地形要把 sky/tonemap 纳入整理，否则颜色判断会误导高度算法理解。

## 局限

- 多 buffer 依赖 previz 输入和纹理通道，本地自动截图只能覆盖默认状态。
- 侵蚀是噪声式近似，不是水力/热力侵蚀模拟。
- 代码量大且参数耦合强，重用时应先抽出 heightmap pipeline。
