# Discoteq 2

```yaml
id: DtXfDr
name: Discoteq 2
author: supah
source_url: https://www.shadertoy.com/view/DtXfDr
local_folder: assets/love-top-1000/000324-DtXfDr-Discoteq_2
render_sample: artifacts/render-samples/DtXfDr-Discoteq_2.png
deep_status: reviewed_visual_and_code_minimal_smoothstep_glow_curve_quality
```

## 视觉判断

截图是黑底上的几条柔和发光曲线，橙金和蓝紫线条互相交叉，左右两侧有水平拖尾模糊。它像极简音频可视化或舞池灯光轨迹，效果靠少量线条叠加而不是复杂场景。

## 代码理解

单 Image pass，只有 18 行。`Line` 接收 UV、速度、高度和颜色，先用 `smoothstep` 让靠近中心的 x 区域发生随时间和 x 变化的正弦位移，再用另一层 `smoothstep` 在 `abs(uv.y)` 附近画出极细曲线。线条强度还乘上随 `abs(uv.x)` 变化的衰减，因此两端会拖成柔光。

`mainImage` 把屏幕坐标中心化后循环 6 次，每次给 `Line` 传入略不同的速度、高度和颜色，把多条相位不同的曲线加法混合成最终画面。它是“短代码发光曲线”的纯粹例子。

## 重写简介

一个 18 行的极简发光线条 shader。它用 smoothstep 绘制细线，并用正弦函数沿 x 方向扰动 y 位置，循环叠加多条不同速度和颜色的曲线，形成黑底上的舞池灯光/示波器式交叉轨迹。

## 可复用技巧

- `smoothstep(width, 0, abs(distance))` 是画发光细线的核心模式。
- 线条的位移幅度可以按 `abs(x)` 衰减，制造中心清晰、两端拖尾的镜头感。
- 多条同构曲线只需改变 speed/height/color，就能快速得到复杂叠加。
- 很适合做 UI 背景、音频可视化占位或代码高尔夫示例。

## 局限

- 没有真实音频输入，视觉只是时间驱动的正弦线。
- 没有几何/材质/交互，作为语料应归到“极简 2D 发光曲线”。
- 效果简单，独立文档价值主要在短代码技法，而不是复杂 shader 架构。

## 二次复查记录

Discoteq 2 是“极简线条 shader”的好教材。它只有一个 `Line` 函数和一个 6 次循环，却已经包含了曲线位移、线宽控制、横向衰减和多色叠加。手册里应把它放在 2D shaping/glow 入门，不要因为标题联想到真实 disco 灯光或音频系统。

`Line` 的核心是两次 `smoothstep`。第一层 `S(1., 0., abs(uv.x))` 让曲线位移只在画面中心更明显，两侧逐渐消失；第二层 `S(.06 * S(.2, .9, abs(uv.x)), 0., abs(uv.y) - .004)` 把距离 y=0 的窄区域转成亮线，同时让线宽也随 x 变化。最后再乘 `S(1., .3, abs(uv.x))`，获得柔和横向拖尾。

它的可迁移价值在于参数化同构曲线。循环中的 `speed`、`height`、`color` 按 `t=i/5` 改变，6 条简单曲线叠加后就足够形成复杂感。对于 UI 背景、示波器占位、低成本 loading 线条，这种“一个函数多次实例化”的写法比堆很多独立公式更清楚。

如果要接入真实音乐，可以把 `speed`、`height`、线宽或颜色替换成 FFT/音量输入；但当前版本没有任何音频采样，只是时间正弦。教学时应明确它是“视觉语言样本”，不是 audio-reactive shader。

## 后续复查重点

- 在教学书中归入 2D glow curve/code-golf 小节，作为 smoothstep 画线的最短案例。
- 可和 UI noise halo、Total Noob 对照，形成“线、环、halo”的入门 UI 形状组。
- 前端标签建议增加 smoothstep-line、minimal-glow、procedural-curve。

## 质量审计记录

这篇应放在“2D smoothstep 发光曲线 / 极简视觉语法”。它没有音频输入，也没有复杂灯光系统；标题像 disco，但源码只是时间驱动的多条正弦曲线叠加。

`Line(uv,speed,height,col)` 是全部核心。它先用 `smoothstep` 让曲线位移在画面中心更明显，再用 `smoothstep(width,0,abs(uv.y)-.004)` 把距离 y=0 的窄区域变成发光线。线条强度继续乘横向衰减，因此左右两侧形成柔和拖尾。

主函数只循环 6 次，用不同 `speed`、`height` 和颜色实例化同一个线条函数。教材中可把它作为“一个小 shape 函数如何通过参数批量生成复杂感”的入门例子，适合 UI 背景、loading 轨迹、示波器占位和音乐视觉的基础线条。

源码未发现标准许可声明。若要接入真实音频，可把速度、振幅、线宽或颜色绑定 FFT/音量，但当前版本只应标注为程序曲线。
