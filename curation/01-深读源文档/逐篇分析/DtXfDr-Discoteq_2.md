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

## 简介

一个 18 行的极简发光线条 shader。它用 smoothstep 绘制细线，并用正弦函数沿 x 方向扰动 y 位置，循环叠加多条不同速度和颜色的曲线，形成黑底上的舞池灯光/示波器式交叉轨迹。

## 视觉理解

截图是黑底上的几条柔和发光曲线，橙金和蓝紫线条互相交叉，左右两侧有水平拖尾模糊。它像极简音频可视化或舞池灯光轨迹，效果靠少量线条叠加而不是复杂场景。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，只有 18 行。`Line` 接收 UV、速度、高度和颜色，先用 `smoothstep` 让靠近中心的 x 区域发生随时间和 x 变化的正弦位移，再用另一层 `smoothstep` 在 `abs(uv.y)` 附近画出极细曲线。线条强度还乘上随 `abs(uv.x)` 变化的衰减，因此两端会拖成柔光。

`mainImage` 把屏幕坐标中心化后循环 6 次，每次给 `Line` 传入略不同的速度、高度和颜色，把多条相位不同的曲线加法混合成最终画面。它是“短代码发光曲线”的纯粹例子。

### 教学拆解建议

- 在教学书中归入 2D glow curve/code-golf 小节，作为 smoothstep 画线的最短案例。
- 可和 UI noise halo、Total Noob 对照，形成“线、环、halo”的入门 UI 形状组。
- 前端标签建议增加 smoothstep-line、minimal-glow、procedural-curve。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：火焰、极光、闪电、等离子与能量线、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 1，定位：教程样本。

学习说明：

一个 18 行的极简发光线条 shader。它用 smoothstep 绘制细线，并用正弦函数沿 x 方向扰动 y 位置，循环叠加多条不同速度和颜色的曲线，形成黑底上的舞池灯光/示波器式交叉轨迹。

学习要点：
- `smoothstep(width, 0, abs(distance))` 是画发光细线的核心模式，距离可以来自直线、曲线或时间扰动后的中心线。
- 线条的位移幅度可以按 `abs(x)` 衰减，制造中心清晰、两端拖尾的镜头感。
- 多条同构曲线只需改变 `speed/height/color`，就能快速得到复杂叠加。
- 它没有真实音频输入，但结构很适合把音量、FFT 或节拍接到振幅、线宽和颜色上。
- 很适合做 UI 背景、示波器占位、loading 轨迹或代码高尔夫示例。

练习方向：
- 先写一条 y=0 的发光线，用 `smoothstep(width, 0, abs(distance))` 控制线宽和软边。调试时分别显示距离值、线条 mask 和最终颜色，确认发光线本质上是“离中心线越近越亮”的一维距离场。
- 让线的 y 坐标随 `sin(x*freq + time*speed)` 偏移，得到一条时间驱动曲线。先固定频率只调速度，再固定速度只调频率，观察曲线是像示波器、舞台灯轨还是普通波浪。
- 让振幅、线宽和亮度随 `abs(x)` 衰减，对比是否出现左右拖尾和中心聚焦。这个衰减层很重要，它让同一条数学曲线从“均匀线段”变成更像镜头中的柔光轨迹。
- 循环生成 6 条曲线，只改变速度、振幅和颜色，观察复杂感如何来自参数实例化。练习时保持 `Line()` 函数不变，只改实例参数，理解小函数重复调用如何替代一堆散乱公式。
- 把曲线结果分成“主体细线”和“外扩 halo”两层，再做加法混合。这样可以体会极简发光图案里线宽、软边和颜色叠加的关系，而不是只靠一条高亮硬线。
- 把一个模拟音量值接到振幅或线宽上，形成最小 audio-reactive 版本，并标注原作本身不是音频输入。可选扩展是让低频控制整体振幅，高频控制细线宽度，用来理解真正音频响应应该接在哪些参数上。
- 增加 UI 背景测试。把同一线条效果放在按钮、标题、加载页和暗色仪表盘背后，检查亮度、对比度和文字可读性，避免发光线条抢走界面主体。
- 做参数实例化表。列出每条曲线的 speed、height、phase、color 和 width，说明多实例小函数比复制粘贴多段公式更适合维护。
- 做音频响应接口草案。定义 `bass -> amplitude`、`mid -> speed`、`treble -> halo width`、`beat -> color pulse`，为后续真实 musicstream/FFT 接入留清楚入口。

### 学习拆解与前端展示补充

- 增加 line-distance microscope。显示原始 uv、正弦扰动后的中心线、`abs(uv.y)-.004` 距离、smoothstep mask、横向衰减和最终发光颜色。
- 做 six-instance parameter table。列出每条线的 speed、height、color、phase proxy、width 变化和叠加贡献，说明复杂感来自同构函数实例化。
- 建 glow-layer comparison。对比硬线、软边线、横向拖尾、外扩 halo、多色加法和最终黑底发光轨迹。
- 做 audio-reactive extension sketch。用 synthetic bass/mid/treble 分别驱动 amplitude、speed、halo width 和 color pulse，明确原作当前只是时间驱动。
- 前端展示建议：提供 minimal-code view、distance/mask/color split、instance parameter table、glow toggle stack、synthetic audio mapping playground、license-unknown badge 和“极简 smoothstep 发光曲线非真实音频可视化”提示。

## 其他信息

### 可复用技巧

- `smoothstep(width, 0, abs(distance))` 是画发光细线的核心模式。
- 线条的位移幅度可以按 `abs(x)` 衰减，制造中心清晰、两端拖尾的镜头感。
- 多条同构曲线只需改变 speed/height/color，就能快速得到复杂叠加。
- 很适合做 UI 背景、音频可视化占位或代码高尔夫示例。

### 局限

- 没有真实音频输入，视觉只是时间驱动的正弦线。
- 没有几何/材质/交互，作为语料应归到“极简 2D 发光曲线”。
- 效果简单，独立文档价值主要在短代码技法，而不是复杂 shader 架构。

### 二次复查记录

Discoteq 2 是“极简线条 shader”的好教材。它只有一个 `Line` 函数和一个 6 次循环，却已经包含了曲线位移、线宽控制、横向衰减和多色叠加。手册里应把它放在 2D shaping/glow 入门，不要因为标题联想到真实 disco 灯光或音频系统。

`Line` 的核心是两次 `smoothstep`。第一层 `S(1., 0., abs(uv.x))` 让曲线位移只在画面中心更明显，两侧逐渐消失；第二层 `S(.06 * S(.2, .9, abs(uv.x)), 0., abs(uv.y) - .004)` 把距离 y=0 的窄区域转成亮线，同时让线宽也随 x 变化。最后再乘 `S(1., .3, abs(uv.x))`，获得柔和横向拖尾。

它的可迁移价值在于参数化同构曲线。循环中的 `speed`、`height`、`color` 按 `t=i/5` 改变，6 条简单曲线叠加后就足够形成复杂感。对于 UI 背景、示波器占位、低成本 loading 线条，这种“一个函数多次实例化”的写法比堆很多独立公式更清楚。

如果要接入真实音乐，可以把 `speed`、`height`、线宽或颜色替换成 FFT/音量输入；但当前版本没有任何音频采样，只是时间正弦。教学时应明确它是“视觉语言样本”，不是 audio-reactive shader。

### 质量审计记录

这篇应放在“2D smoothstep 发光曲线 / 极简视觉语法”。它没有音频输入，也没有复杂灯光系统；标题像 disco，但源码只是时间驱动的多条正弦曲线叠加。

`Line(uv,speed,height,col)` 是全部核心。它先用 `smoothstep` 让曲线位移在画面中心更明显，再用 `smoothstep(width,0,abs(uv.y)-.004)` 把距离 y=0 的窄区域变成发光线。线条强度继续乘横向衰减，因此左右两侧形成柔和拖尾。

主函数只循环 6 次，用不同 `speed`、`height` 和颜色实例化同一个线条函数。教材中可把它作为“一个小 shape 函数如何通过参数批量生成复杂感”的入门例子，适合 UI 背景、loading 轨迹、示波器占位和音乐视觉的基础线条。

源码未发现标准许可声明。若要接入真实音频，可把速度、振幅、线宽或颜色绑定 FFT/音量，但当前版本只应标注为程序曲线。
