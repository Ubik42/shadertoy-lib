# Star Nursery

```yaml
id: XsfGzH
name: Star Nursery
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/XsfGzH
local_folder: assets/love-top-1000/000224-XsfGzH-Star_Nursery
render_sample: artifacts/render-samples/XsfGzH-Star_Nursery.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是红紫色星云带和发光星点，左下到中部有厚重暗红云团，右上有强烈粉白光照，背景里散布细小蓝白星点。它更像 Hubble 风格的星云育星区，而不是普通 2D 星空。

## 代码理解

源码说明它从 IQ 的 `Clouds` 基础改成 Star Nursery。`fbm` 用 3D noise 叠加多层云密度，`map` 把 `0.01-p.y` 与 fBm 结合成体密度，并把颜色在暖橙和深紫之间混合，再用 `pow(abs(.95-f),26.)` 制造亮星/高密度发光点。

`raymarch` 沿相机射线最多 130 步累积体积颜色和 alpha，步长随距离增加，提前在 alpha 足够或超出 y 范围时停止。主函数再生成背景天色、太阳方向高光和星点，最后把体积云按 alpha 混入背景。整体是“云层体积 march + 星点背景 + 强调色”的星云改写。

## 重写简介

一个基于 IQ Clouds 的星云育星区 shader。它用 3D fBm 噪声构造红紫体积云，在 raymarch 中累积密度与颜色，再叠加背景星点和太阳方向高光，形成 Hubble 风格的发光星云。

## 可复用技巧

- 云体积算法可以通过调色和星点后期转成星云视觉。
- `pow(abs(target-noise), high)` 能从连续噪声中提取稀疏亮点。
- 体积 march 的 alpha early exit 对厚云/星云非常有效。
- 背景星点最好在射线方向空间生成，避免随屏幕固定。

## 局限

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 明确基于 IQ 的 Clouds，需要保留派生来源。
- 物理上不是真实恒星形成模拟，主要是艺术化体积云。
