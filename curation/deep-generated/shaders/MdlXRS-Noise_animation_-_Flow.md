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
