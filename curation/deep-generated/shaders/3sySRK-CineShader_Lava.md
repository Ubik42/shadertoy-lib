# CineShader Lava

```yaml
id: 3sySRK
name: CineShader Lava
author: edankwan
source_url: https://www.shadertoy.com/view/3sySRK
local_folder: assets/love-top-1000/000430-3sySRK-CineShader_Lava
render_sample: artifacts/render-samples/3sySRK-CineShader_Lava.png
deep_status: reviewed_visual_and_code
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

