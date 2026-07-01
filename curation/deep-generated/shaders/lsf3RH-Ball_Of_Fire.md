# Ball Of Fire

```yaml
id: lsf3RH
name: Ball Of Fire
author: Trisomie21
source_url: https://www.shadertoy.com/view/lsf3RH
local_folder: assets/love-top-1000/000211-lsf3RH-Ball_Of_Fire
render_sample: artifacts/render-samples/lsf3RH-Ball_Of_Fire.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑底中央一团高亮火球，核心接近白色，外侧逐渐过渡到黄、橙、红。边界不是清晰球面，而是被噪声撕裂成火焰/日冕感，像一个程序化 plasma corona。

## 代码理解

这是单 pass 纯公式火球。`snoise(vec3 uv, float res)` 并不是完整 Perlin，而是把三维坐标量化到网格，通过 `fract(sin(...))` 生成格点随机值，再对 xyz 做三线性平滑插值，返回 -1 到 1 的值噪声。主函数把屏幕坐标转为以中心为原点的平面坐标，用半径生成基础亮度 `3.0 - 3.0*length(2*p)`，再把二维平面映射成 `(angle, radius, constant)` 的 3D 噪声坐标。

循环叠加 7 个 octave，频率每层翻倍、幅度递减，噪声沿半径/时间方向缓慢流动。最终颜色不是调色板，而是把同一个 `color` 分别取一次、平方、立方放进 RGB，因此中心会爆白，边缘呈现红橙衰减。

## 重写简介

一个紧凑的程序火球/日冕 shader。它把屏幕坐标转换成角度和半径，用多 octave 值噪声扰动径向亮度，再通过不同幂次映射到 RGB，形成黑底上的高亮橙红火球。

## 可复用技巧

- 对圆形物体，把噪声坐标设为 angle + radius，比直接用 xy 更容易得到环绕火焰感。
- 用同一标量亮度的 1/2/3 次幂映射 RGB，是快速生成火焰色阶的老派技巧。
- 这种火球没有体积 raymarch，成本极低，适合做远景、sprite 或教学样例。

## 局限

- 没有真实体积吸收、散射或表面几何，近看会暴露为 2D 径向噪声。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。
