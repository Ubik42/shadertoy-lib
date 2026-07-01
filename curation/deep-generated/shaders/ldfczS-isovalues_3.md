# isovalues 3

```yaml
id: ldfczS
name: isovalues 3
author: FabriceNeyret2
source_url: https://www.shadertoy.com/view/ldfczS
local_folder: assets/love-top-1000/000349-ldfczS-isovalues_3
render_sample: artifacts/render-samples/ldfczS-isovalues_3.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是彩虹色的噪声等值线图。色带沿不规则岛状区域一圈圈堆叠，黑色背景让每条等值线看起来像发光的地形切片。

## 代码理解

两 pass。Image pass 只把 Buffer A 贴到屏幕。Buffer A 用短代码生成动画等值线：`noise3` 是三维伪 Perlin 噪声，输入的 z 轴是时间，`n = noise(vec3(U*8/R.y, .1*iTime))` 得到连续标量场。

等值线来自 `v = sin(2*pi*10*n)`，也就是在噪声值上重复 10 个周期。`fwidth(v)` 被用来把 `abs(v)` 附近的零交叉抗锯齿化，得到细线 mask。输出时混合上一帧贴图的轻微衰减/偏移和当前彩色线条，于是线条有残影和流动感。

## 重写简介

一个短小的噪声等值线反馈 shader。它在三维噪声场中取时间切片，用正弦周期把噪声值分成多层等值线，再用 `fwidth` 抗锯齿并混合历史帧，形成彩色发光 contour 的流动残影。

## 可复用技巧

- `sin(k * scalarField)` 的零交叉可以快速生成等值线。
- `fwidth` 是屏幕空间等值线抗锯齿的关键。
- 给上一帧做轻微偏移和衰减，可以让纯函数线条产生拖尾感。

## 局限

- 只输出 2D 等值线纹理，没有对应的地形或几何表面。
- 颜色是噪声值调色，不代表真实高度分类。
- 代码很短，适合作为 contour 技巧样本，不是完整可交互工具。

