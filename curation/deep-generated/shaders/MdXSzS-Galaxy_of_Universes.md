# Galaxy of Universes

```yaml
id: MdXSzS
name: Galaxy of Universes
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/MdXSzS
local_folder: assets/love-top-1000/000294-MdXSzS-Galaxy_of_Universes
render_sample: artifacts/render-samples/MdXSzS-Galaxy_of_Universes.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个明亮的旋涡星系，中心接近白色过曝，外侧有蓝、绿、棕红色星尘臂。星点沿旋转方向拉成细碎流线，整体像从远处看一个正在旋转的发光星云。

## 代码理解

Image pass 只有几十行，Buffer A 只是输出固定蓝色，并不承担主要视觉逻辑。真正的画面来自 Image 中的分形累积：每个像素先转成以屏幕中心为原点的 `uv`，时间和到中心的距离共同决定旋转角 `t`，再用 2D 旋转矩阵制造旋涡透视。

主循环走 90 层深度。每层把 `s * vec3(uv,0)` 作为采样点，叠加旋转和 z 偏移，然后执行 8 次 `p = abs(p) / dot(p,p) - 0.659`。这是典型的反演/折叠分形公式，会把空间拉成密集的星尘纹理。`v1/v2/v3` 分别累积不同频率和颜色通道的能量，最后用 `smoothstep` 做中心衰减和颜色压缩。

## 重写简介

一个极简的分形星系 shader：它沿屏幕射线模拟 90 层深度，在每层反复执行绝对值折叠和球面反演式公式，把分形密度累积成星尘，并用随时间旋转的矩阵和径向透视让整个星云形成旋涡。

## 可复用技巧

- 反演分形公式可以在很少代码里产生大量星尘细节。
- 用 `1 / (length(uv)+bias)` 影响旋转时间，能制造中心附近更强的旋涡透视。
- 多个累积通道可以分别控制亮核、星臂和外侧星点颜色。
- 即便没有真实 ray direction，也能用分层 `s` 伪造体积感。

## 局限

- 几乎没有物理天体结构，星系是分形密度和颜色调参的视觉结果。
- Buffer A 对最终画面帮助很小，可能只是历史遗留通道。
- 代码短而依赖经验参数，想做可控星系分类需要重新暴露核心参数。

