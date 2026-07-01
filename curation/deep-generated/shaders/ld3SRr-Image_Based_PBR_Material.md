# Image Based PBR Material

```yaml
id: ld3SRr
name: Image Based PBR Material
author: Bers
source_url: https://www.shadertoy.com/view/ld3SRr
local_folder: assets/love-top-1000/000218-ld3SRr-Image_Based_PBR_Material
render_sample: artifacts/render-samples/ld3SRr-Image_Based_PBR_Material.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个高反射材质球放在模糊建筑环境中，球面有粗糙金属反射和划痕感，右上角还有四个竖向滑杆。它的重点不是几何，而是用 Shadertoy 的 cubemap/texture 限制去模拟游戏引擎里的 image based lighting。

## 代码理解

这是 Image + Buffer A + Buffer B。Buffer A 存滑杆状态并绘制 UI，滑杆控制 roughness、sky color、额外分析灯等参数。Buffer B 生成 roughness map：用噪声、scratch line、triplanar scratch 和类似 3D 噪声切片的方式产出材质表面变化。

Image pass 只渲染一个 SDF 球，但材质系统很完整。`PBR_Equation` 实现 IBL/ABL 共用的 Cook-Torrance 型方程，金属 Fresnel 用复折射率 `F_ALU_N/F_ALU_K`，dielectric 用 Schlick。因为 Shadertoy cubemap 没有可直接控制的模糊 mipmap，`PBR_visitSamples` 用 5 个随机样本和 15 个固定样本做 importance sampling，再在锐利/模糊 cubemap 间混合并做 HDR remap。

## 重写简介

一个 Shadertoy 版 image based PBR 材质实验。它用滑杆控制材质参数，用 buffer 生成 roughness/scratch 贴图，再通过 cubemap HDR 重映射、GGX/Schlick Fresnel 和 importance sampling 在一个金属球上模拟粗糙环境反射。

## 可复用技巧

- 没有预滤波 cubemap 时，可用 importance sampling 近似粗糙反射。
- 材质控制 UI 可以单独放在 buffer，并用第一个像素持久化滑杆值。
- roughness 不只是标量，和 triplanar scratch/noise 结合后材质可信度会明显提升。

## 局限

- 源码标注 Creative Commons Non-commercial license。
- 依赖两张 cubemap、噪声纹理和 roughness buffer；不是纯程序材质。
