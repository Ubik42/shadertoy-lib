# CineShader Lava

```yaml
id: 3sySRK
name: CineShader Lava
author: edankwan
source_url: https://www.shadertoy.com/view/3sySRK
local_folder: assets/love-top-1000/000430-3sySRK-CineShader_Lava
render_sample: artifacts/render-samples/3sySRK-CineShader_Lava.png
deep_status: reviewed_visual_and_code_cineshader_smooth_union_blob_alpha_quality
```

## 视觉判断

截图是蓝紫色背景上的一团软质熔岩/泡状团块，多个圆球被平滑融合成不规则 blob。颜色偏青蓝紫，而不是传统红橙熔岩；它更像 CineShader 的 alpha/thickness 模板展示。

## 代码理解

单 Image pass，代码非常短。`map` 循环 16 次，每次用伪随机相位控制一个移动球体的位置和半径，然后用 `opSmoothUnion` 把所有球体融合成一个软 blob。射线是正交的：从屏幕平面 `z=3` 向 `-z` march。

命中后用四点差分 `calcNormal` 算法线，颜色由 `cos((b + iTime*3.0) + uv.xyx*2.0 + vec3(0,2,4))` 产生随时间变化的彩色带，并乘以深度衰减。alpha 通道记录厚度，注释说明最大厚度是 2m。

## 重写简介

一个简洁的 CineShader raymarch 模板。它用 16 个随时间漂移的球体通过 smooth union 融合成软质 blob，正交 raymarch 得到表面和厚度，再用法线亮度、余弦调色和深度衰减输出可用于合成的彩色熔岩团。

## 可复用技巧

- 多球 smooth union 是生成软体、熔岩、细胞团的基础套路。
- 正交 raymarch 适合屏幕合成资产和体积贴片。
- alpha 输出厚度对后续合成/透明混合很有用。

## 局限

- 视觉较模板化，缺少真实熔岩纹理和发光裂缝。
- 不含复杂光照、阴影或环境反射。
- 适合归为“smooth union blob / CineShader template”，不要只按标题归为火山熔岩。

## 二次复查记录

这篇适合放在“smooth union 软体 / 合成用 raymarch 模板”的短案例。标题叫 Lava，但教学重点不是火山材质，而是 16 个运动球体如何通过平滑并集融合成一个可输出 alpha 厚度的软 blob。

`map(p)` 从 `d=2.0` 开始，循环 16 次。每个球体的位置由 `sin(time + fi*vec3(...))` 控制，半径由伪随机 `fract(fi*...)` 在 0.5 到 1.0 之间变化；`opSmoothUnion()` 用 `k=0.4` 把球体融合，消除硬交线，形成胶状团块。

相机是正交的。`rayOri` 从屏幕平面映射到 6m x 6m 的区域，z=3，`rayDir=(0,0,-1)`，march 最多 64 步。这种设计很像生成一张可合成资产，而不是在完整 3D 世界里自由游览。

命中后 `calcNormal()` 用四点法线，颜色由法线亮度 `b`、时间和 `uv` 的余弦调色生成，再乘 `exp(-depth*.15)` 做深度衰减。alpha 写 `1 - (depth-.5)/2.0`，注释说明最大厚度约 2m；这对后续 compositor 很有用，因为透明度能表达穿过 blob 的厚度。

手册中可把它作为 smooth union 的最小实践：先会用 sphere + smooth union 做软体，再加厚度 alpha 和正交投影，就能得到很多 UI/视频合成用的程序形体。真实熔岩裂缝、发光流纹和热辐射是另一类问题。

## 后续复查重点

- 与有机细胞、metaball、液态玻璃 blob 条目建立 smooth union 对照。
- 可补 alpha 厚度输出在合成中的用途说明。
- 前端源码重点跳转 `opSmoothUnion()`、`map()`、alpha 输出行。

## 质量审计记录

这篇应归到“smooth union 软 blob / CineShader 合成模板”。标题里的 Lava 容易误导：本地样张是蓝紫软体团块，没有熔岩裂缝、热发光或流体流动。真正值得学的是多个运动 sphere 如何合并为一个可输出 alpha 厚度的合成资产。

源码只有单 Image pass。`map()` 循环 16 次，用 `sin(time + fi*vec3(...))` 给每个 sphere 动态位置，用 `fract(fi*...)` 给半径变化，再用 `opSmoothUnion(..., k=0.4)` 平滑融合。相机是正交投影：`rayOri` 从屏幕映射到 6m x 6m 平面，`rayDir=vec3(0,0,-1)`，最多 64 步 march。

命中后 `calcNormal()` 负责表面亮度，余弦 palette 产生蓝紫渐变，`exp(-depth*.15)` 做深度衰减；alpha 写入 `1.0 - (depth - 0.5) / 2.0`，注释说明最大厚度约 2m。源码未见标准许可证声明，教学中应学习 smooth union、正交资产渲染和厚度 alpha，不应按“真实熔岩材质”误分类。
