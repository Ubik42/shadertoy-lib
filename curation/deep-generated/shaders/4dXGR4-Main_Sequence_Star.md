# Main Sequence Star

```yaml
id: 4dXGR4
name: Main Sequence Star
author: flight404
source_url: https://www.shadertoy.com/view/4dXGR4
local_folder: assets/love-top-1000/000482-4dXGR4-Main_Sequence_Star
render_sample: artifacts/render-samples/4dXGR4-Main_Sequence_Star.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个正面恒星球体：中心是橙黄色发光圆盘，表面有颗粒状流动纹理，外缘有厚重日冕和向外扩散的暗橙色光雾。它不是几何 raymarch 球，而是二维屏幕空间里把径向坐标、噪声和贴图合成成“恒星”的视觉。

画面可信的关键是边缘。中心纹理很简单，但日冕用多频噪声把圆形轮廓打散，让恒星看起来在燃烧和脉动。

## 代码理解

代码只有一个 Image pass。`snoise` 是一个简化 3D value noise，主函数从音乐通道读取几个频段，得到 `brightness`，再让半径、噪声速度和星体亮度随音乐变化。

核心坐标是 `angle + dist + time`：把屏幕点转成极坐标，然后沿角度和半径采样噪声，生成两层 `fVal`。这两层噪声被平方、乘以径向衰减，变成日冕。圆盘内部再用 `iChannel0` 纹理采样，结合球面近似映射，让中心有表面纹理的错觉。

## 重写简介

一个音乐响应的程序化恒星。它不做真实体积或球体求交，而是在屏幕空间用极坐标噪声生成日冕，用纹理扰动填充星体表面，再把音乐频段映射到亮度和半径上，形成一颗会随声音轻微呼吸的主序星。

## 可复用技巧

- 用极坐标噪声制作火球、星云、能量盾等圆形发光体。
- 用音频频段驱动半径和噪声强度，可以很低成本获得“活着”的感觉。
- 圆盘内部的纹理加径向遮罩，比直接画纯色圆更容易读成球面。

## 局限

- 结构主要是 2D 合成，不能自由移动相机观察恒星侧面。
- 需要纹理和音乐输入；没有音乐时仍可渲染，但动态表现会弱一些。
- 恒星物理不精确，适合视觉素材，不适合天体物理模拟。

