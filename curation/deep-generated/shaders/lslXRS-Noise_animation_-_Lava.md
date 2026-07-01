# Noise animation - Lava

```yaml
id: lslXRS
name: Noise animation - Lava
author: nimitz
source_url: https://www.shadertoy.com/view/lslXRS
local_folder: assets/love-top-1000/000228-lslXRS-Noise_animation_-_Lava
render_sample: artifacts/render-samples/lslXRS-Noise_animation_-_Lava.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是暗红到橙黄的熔岩噪声纹理。亮部像裂开的岩浆缝隙，暗部是卷曲的黑红烟状结构，整体是平面纹理动画而不是 3D 火焰体。

## 代码理解

这是 nimitz 的 flow noise 实验之一。`gradn` 通过纹理噪声的差分估计二维梯度，`flow` 在 6 个 octave 中分别推进坐标：主坐标 `p` 慢速流动，基础坐标 `bp` 以另一速度移动，再用旋转后的梯度场 `gr` 对 `p` 做位移。每个 octave 的噪声被 `sin(noise(p)*7.)` 变成 ridged/火焰状亮暗，再按 `1/z` 累加。

关键是注释里的 blend factor：`p = mix(bp,p,.77)` 把被位移的系统和基础系统混回去，等价于控制 advection 强度。最后 `vec3(.2,.07,.01)/rz` 和 pow 调色把高值/低值映射成暗红熔岩纹理。

## 重写简介

一个基于 flow noise 的二维熔岩动画。它用噪声梯度构造旋转位移场，让每个 octave 独立漂移和被平流，再用 ridged 噪声与红橙调色生成翻滚的暗色熔岩表面。

## 可复用技巧

- 用噪声梯度而不是随机向量场做位移，流动方向会更贴近纹理自身结构。
- 每个 octave 使用不同主/次速度，可以避免噪声层同步滑动。
- `mix(bp,p,advection)` 是控制 flow noise 粘性和方向感的关键旋钮。
- 倒数调色 `base/rz` 很适合把暗底噪声变成发光裂缝。

## 局限

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 这是 2D 纹理动画，不是真实体积熔岩。
- 与 `MdlXRS` 是同一系列，应在后续分类中合并为 flow-noise animation 技法组。
