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

## 二次复查记录

这条应放在“低成本 2D plasma / 径向噪声火焰”的教学段落。它没有 sphere tracing，也没有体积 march；整个火球来自屏幕平面上的径向亮度和 angle-radius 噪声坐标。基础亮度 `3.0 - 3.0*length(2*p)` 给出中心白、边缘暗的圆形能量场，多 octave `snoise` 再沿半径和时间方向扰动，形成日冕撕裂感。

`coord = vec3(atan(p.x,p.y)/6.2832 + .5, length(p)*.4, .5)` 是最值得解释的部分。直接用 `p.xy` 采噪声会像平面云纹；改成角度和半径后，噪声自然围绕球心环绕，适合火球、太阳、魔法能量球这类圆形效果。7 层 octave 的频率翻倍、幅度按 `1.5/power` 衰减，成本很低。

颜色映射也很典型：同一个 `color` 写入红通道，平方后写绿通道，立方后写蓝通道并缩放。随着亮度提高，高次幂增长更快，于是核心趋近白黄，外缘保留红橙。这是老派但实用的 fire palette 技巧。

## 后续复查重点

- 标签建议：2D plasma、径向噪声、angle-radius 坐标、火球、octave value noise、低成本特效。
- 教学中应把它和体积火焰、流体火焰、粒子火焰分开。
- 可作为移动端/远景 sprite 火焰的基础例子。

## 质量审计记录

审计结论：这篇应归入 radial 2D plasma fireball / angle-radius value noise / low-cost fire sprite。它不是体积火焰，而是单 pass 平面径向噪声火球。

教学手册中建议重点讲坐标设计：基础亮度 `3.0 - 3.0*length(2*p)` 给中心能量场，`coord = vec3(atan(p.x,p.y)/6.2832+.5, length(p)*.4, .5)` 把屏幕点变成角度+半径+常数的噪声坐标，让噪声沿圆周环绕。7 层 octave 通过 `power=2^i` 提升频率、降低振幅，并随 `iTime` 沿半径/第三维漂移。颜色把同一个标量写入 R、平方写 G、立方写 B，快速得到红橙白火焰调色。

质量边界：源码未见明确许可证。教学书中应强调它是便宜的 2D plasma/sprite 技巧，不包含真实吸收散射、体积密度、流体速度场或可交互粒子。
