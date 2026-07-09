# Noise animation - Flow

```yaml
id: MdlXRS
name: Noise animation - Flow
author: nimitz
source_url: https://www.shadertoy.com/view/MdlXRS
local_folder: assets/love-top-1000/000225-MdlXRS-Noise_animation_-_Flow
render_sample: artifacts/render-samples/MdlXRS-Noise_animation_-_Flow.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是暗红熔岩噪声背景上叠加一条明亮黄色螺旋曲线，中心向外卷出 S 形。相比 Lava 版本，这个更强调旋涡和曲线结构。

## 代码理解

这个版本同样是 flow noise，但它用 `grid(p)=sin(p.x)*cos(p.y)` 构造一个简单二维向量场，而不是用噪声梯度。`flow` 里把两个 grid 采样组成向量 `gr`，然后做 `normalize(gr)*0.4`，注释也提醒 normalization 会制造 swirls，但不总是适合所有噪声。这个归一化方向场再经过旋转矩阵和多 octave 累加，得到强旋转流动。

`spiral` 使用 `log(r)` 和角度 `atan` 构造对数螺旋遮罩，主函数把 flow 结果乘以 `(6.-spiral(p,3.))`，因此画面中出现明亮的螺旋火线。它和 `lslXRS` 属同一系列：一个偏标准梯度平流，一个偏归一化向量场旋涡。

## 重写简介

一个归一化向量场驱动的 flow-noise 螺旋火焰 shader。它用简单 grid 场生成旋转位移，让多层噪声形成强烈漩涡，再叠加对数螺旋遮罩得到明亮的火焰曲线。

## 可复用技巧

- 归一化位移向量会强化旋涡方向，但也可能牺牲噪声自然性。
- 对数螺旋遮罩可以把普通流动纹理变成明确的图形主题。
- 与 Lava 版本对照时，可以学习 flow noise 中“梯度场”和“归一化 grid 场”的差异。
- 使用同一调色公式可以让一组噪声实验形成系列感。

## 局限

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 这是 2D 程序纹理，不是体积火焰。
- 后续分类应与 `lslXRS` 合并到 nimitz flow-noise animation 系列。

## 二次复查记录

Noise animation - Flow 是 nimitz flow-noise 系列里偏“旋涡图形化”的版本。它和 Lava 使用相近的 ridged fBm 与红橙倒数调色，但位移场不是噪声梯度，而是 `grid(p)=sin(p.x)*cos(p.y)` 组成的简单方向场，并且主动 `normalize(gr)` 来强化 swirl。教学时应和 Lava 成对讲：同一 flow-noise 框架如何因为位移场选择而变成不同气质。

`flow` 中每个 octave 都先让基础坐标 `bp += time*1.5`，再构造 `gr = vec2(grid(p*3.-time*2.), grid(p*3.+4.-time*2.))*0.4`。这两个 grid 采样相当于一个人造二维向量场，`normalize(gr)*0.4` 会把方向信息保留、幅度统一，导致纹理更容易形成卷涡而不是自然湍流。随后 `gr` 还会被位置和时间驱动的旋转矩阵扭转。

噪声本体仍来自 `texture(iChannel0, x*.01).x`，每层用 `sin(noise(p)*8.)*.5+.5` 变成 ridged 亮暗，再按 `1/z` 累加。`p = mix(bp,p,.5)` 比 Lava 的 0.77 更弱，说明这个版本虽然有强方向场，但每层会更快回到基础坐标，避免完全失控。尺度上 `p *= 2.5` 和矩阵 `m2` 让细节持续旋转放大。

主函数额外加入 `spiral(p,3.)`：用 `log(r)` 和 `atan` 构造对数螺旋距离，再乘到 `rz` 上，形成画面中明亮的螺旋火线。独特亮点是“把无主题的 flow noise 变成明确图形主体”。源码为 CC BY-NC-SA 3.0，教学书应把它归入 animated procedural texture 而不是 3D fire。

## 后续复查重点

- 教学书中建立 nimitz flow-noise 小节，对照 gradient advection、normalized grid swirl、spiral mask 三个要素。
- 可补参数对照表：Lava 的 `.77` 平流强度 vs Flow 的 `.5` 和 normalize。
- 前端标签建议补 flow-noise-series、normalized-vector-field、spiral-mask、cc-by-nc-sa。
## 质量审计记录

审计结论：这篇应归入 nimitz flow-noise series / normalized vector-field swirl / spiral mask。它和 Lava 是同一系列，但通过归一化 grid 向量场和对数螺旋遮罩，把普通流动纹理变成强主题图形。

教学手册中建议和 Lava 做参数对照：本篇 `grid(p)=sin(p.x)*cos(p.y)` 产生人造方向场，`normalize(gr)*0.4` 牺牲幅度信息以强化旋涡；`p=mix(bp,p,.5)` 比 Lava 的 `.77` 更弱，避免方向场完全拖垮纹理；`spiral` 用 `log(r)` 与 `atan` 构造对数螺旋距离，最终 `rz *= (6.-spiral(p,3.))*.9` 叠出亮火线。它是“把程序纹理加一个几何主题”的好例子。

质量边界：源码为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。前端应与 Lava 合并到 flow-noise 教学组，并标注 normalized vector field 不是通用最佳做法，而是偏视觉化的选择。
