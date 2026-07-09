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

## 二次复查记录

这篇适合放在“程序地形 / 方向性侵蚀噪声”的章节。它不是实时水力侵蚀模拟，而是把基础高度噪声、坡向、方向性 erosion noise 和材质着色组合成一个可观察的地形截块。截图里的侧面层理非常有教学价值，因为它把高度场从“远景地貌”变成了可以读结构的模型切片。

Buffer B 先生成基础噪声，Buffer A 的 `Heightmap()` 才是重点。它先用多 octave `noised()` 得到基础高度和导数，再用高度导数构造沿坡向的 `dir`。`Erosion(p,dir)` 不是粒子水流，而是在邻域随机点上根据 `dot(pp,dir)` 生成带方向性的 cos/sin 噪声，并返回高度扰动和导数。多层 erosion 会不断把上一层导数加入方向，使山脊和沟槽更像被同一坡向组织过。

Image pass 对预计算 heightmap 做高度场 march。`map()` 从 Buffer A 读取高度、法线压缩通道和 erosion 值；`march()` 先和地形盒子求交，再最多 32 步沿射线前进，发现 `pos.y < height` 后用减半步长回退细化。侧面命中会改成 `M_STRATA`，顶部按高度、坡度、侵蚀和水位分成岩石、草地、水和沉积层。

着色层也值得保留在手册里。Common 中包含 sky、Rayleigh/Mie 相函数、GGX/Burley 风格材质和 ACES tonemap；`GetReflection()` 给水面和湿润区域提供环境反射。也就是说，最终可信地形不是 heightmap 单独完成的，而是高度、导数、材质分区、大气和 tone mapping 合作出来的。

手册中应把它定位为“侵蚀外观噪声”而非“侵蚀模拟”。如果学习目标是做可控程序地形，这篇很适合；如果目标是物理水力侵蚀，需要另看粒子/流量/沉积模型。可复用的主线是：预计算高度与导数，主 pass 只做采样、求交和材质分类。

## 质量审计记录

审计结论：这篇应归入 multi-pass terrain heightfield / directional erosion-noise appearance / terrain-slab teaching view。它不是水力侵蚀模拟，而是把带方向性的侵蚀噪声预计算成高度、法线和材质 mask。

教学手册中建议按 buffer pipeline 讲：Buffer B 生成补充噪声纹理；Buffer A 的 `Heightmap` 先用 `noised` 的高度和导数得到基础地形，再用导数构造下坡方向 `dir`，多 octave 调用 `Erosion(p, dir + h.zy * ...)` 生成带坡向组织的沟槽/山脊，输出 `height, normal.xz, erosionMask`。Image pass 用 `GetChannel0` 读取高度图，`march` 在地形盒内最多 32 步求交，并在穿过高度后减半步长回退细化；侧面命中标为 `M_STRATA` 画沉积层，顶部按高度、坡度、erosion、breakup 和水位区分岩石、草、水、雪/沙。最后 `GetReflection`、Rayleigh/Mie、大气步进和 ACES 负责成片感。

质量边界：源码包含 MIT 风格主授权，同时 Buffer A 注明 `Erosion` 改编自 guil 的 Gavoronoise，许可为 CC BY-NC-SA 3.0。学习书中应标为“混合授权、复用需逐段保留来源”；技术定位是侵蚀外观噪声，不是物理侵蚀。
