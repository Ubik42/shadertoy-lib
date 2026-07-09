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

## 二次复查记录

Noise animation - Lava 是 nimitz flow noise 系列中很干净的“二维流动熔岩纹理”范例。它没有 raymarch、没有体积积分、没有真实流体求解，而是用噪声梯度驱动多 octave 坐标平流，再用倒数调色得到红橙发光裂缝。教学定位应是 flow noise / animated procedural texture。

`gradn` 通过对 `iChannel0` 噪声纹理做中心差分，得到局部梯度向量。`flow` 中每个 octave 都有两套坐标：`p` 是被位移的当前系统，`bp` 是基础系统。`p += time*.6` 和 `bp += time*1.9` 让主流动和感知流速不同步；`gr = gradn(i*p*.34+time)` 再经过 `makem2(time*6.-(...))` 旋转，成为随位置和时间变化的位移场。

关键旋钮是 `p = mix(bp,p,.77)`。它把被扰动的坐标和基础坐标混合，等价于控制平流强度：值低时纹理更像普通滑动噪声，值高时纹理更像被粘稠流场拖拽。每层 `rz += (sin(noise(p)*7.)*.5+.5)/z` 使用 sinus ridged fBm，产生亮暗裂缝；`z *= 1.4`、`p *= 2.`、`bp *= 1.9` 控制层级尺度。

最后的 `vec3(.2,.07,.01)/rz` 不是常规“值越大越亮”，而是用倒数把某些低值区域变成高亮裂缝，再 `pow(col, vec3(1.4))` 加强暗红对比。源码标注 CC BY-NC-SA 3.0，教学书应提示复用需要遵守非商业和相同方式共享。

## 后续复查重点

- 教学书中和 `MdlXRS-Noise_animation_-_Flow` 合并成 flow-noise 系列章节。
- 可补 `mix(bp,p,advection)` 的动图或参数说明，帮助理解“粘性/流向”。
- 前端标签建议补 flow-noise、lava-texture、gradient-advection、cc-by-nc-sa。
## 质量审计记录

审计结论：这篇应归入 nimitz flow-noise series / gradient advection lava texture。它是纯 2D 程序纹理，不是体积火焰或真实熔岩流体；学习价值在“噪声梯度如何变成流动方向”。

教学手册中建议和 `MdlXRS-Noise_animation_-_Flow` 成对讲：本篇用 `gradn` 对噪声纹理做中心差分，再把梯度经 `makem2` 旋转后位移当前 octave 坐标；`p += time*.6` 与 `bp += time*1.9` 分开控制主坐标和感知流速；`p=mix(bp,p,.77)` 是平流强度旋钮；`sin(noise(p)*7.)` 形成 ridged 亮暗，`vec3(.2,.07,.01)/rz` 把暗底变成亮裂缝。

质量边界：源码为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。前端分类应标为 animated procedural texture / flow-noise，而不是 fire-volume。
