# [SIG15] sigmoids n sines

```yaml
id: ltfXzj
name: [SIG15] sigmoids n sines
author: victor_shepardson
source_url: https://www.shadertoy.com/view/ltfXzj
local_folder: assets/love-top-1000/000130-ltfXzj-_SIG15_sigmoids_n_sines
thumbnail: assets/love-top-1000/000130-ltfXzj-_SIG15_sigmoids_n_sines/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_sigmoids_sines_2d
draft_source: curation/generated/shaders/ltfXzj-_SIG15_sigmoids_n_sines.md
```

## 视觉判断

画面是强烈的 2D 迷幻抽象形变：绿色、白色、红色和黑色的连续带状区域像液体/人体轮廓一样扭曲，中心有高对比边缘。它不是反馈 buffer，而是纯程序数学函数反复组合出的单 pass 图案。

原始标签包括：procedural, 2d, psychedelic。原始描述说是即兴的 psychedelic nonsense，有 2001 和 Enter the Void 的感觉。

## 代码理解

这是单 Image pass，没有外部输入。代码很短，核心只有 `sigmoid()`、`iter()`、`scene()` 和 `mainImage()`。

`sigmoid(x)` 使用 `x/(1+abs(x))`，把任意值压到有限范围。`iter(p, a, wt, ws, t, m, stereo)` 构造四个 phase，使用时间频率 `wt`、空间频率 `ws`、角度 `a`、局部 zoom 和 stereo/pan 偏移生成四组 sine，再把它们求和后过 sigmoid。

`scene()` 不是循环写法，而是手工串起 `p0` 到 `p13`：反复把上一次的函数值当成下一次的 `m` 或除数，形成非线性反馈感。颜色由若干 `p` 值组合成 r/g/b，并用 `canary = min(abs(p1), abs(p2), ...)` 找接近零的边界，再用很陡的 sigmoid 把边界压暗/提边。`mainImage()` 对 `scene()` 采样 9 次，既做抗锯齿也做极小时间偏移的 motion blur。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

一个纯数学 2D procedural 条目。它的重点是用 sigmoid 限幅、sine 相位组、手写递归式变量依赖和多采样时间偏移，制造类似反馈/液体的迷幻结构，而不需要真正的 buffer feedback。

## 可复用技巧

- `x/(1+abs(x))` 是便宜稳定的软限幅函数，适合把激烈函数压回可显示范围。
- 多个 phase 错开的 sine 叠加，可以得到比单层 sin 更复杂的流动图案。
- 把前一步输出作为下一步参数，能在单 pass 内模拟“递归反馈”的视觉。
- 9 次轻微空间和时间偏移采样，可以同时处理抗锯齿和 motion blur。

## 局限

- 参数高度即兴，缺少可解释的场景语义，适合作视觉参考多于工程模板。
- 没有明确 license，知识库中按学习分析条目处理。
- 自动分类曾误判为 temporal feedback，需要在索引里区分“数学反馈感”和“真实 buffer feedback”。

## 后续复查重点

- 与真正 self-feedback shader 对比，整理“单 pass 非线性递归 vs 多 pass 历史反馈”。
- 归到 2D procedural / psychedelic / sigmoid-shaping 主题。
- 若做前端展示，可补充动态预览，因为静态缩略图很难表现时间流动。

## 二次复查记录

### 学习定位

这个条目适合放在“2D 数学形变与信号塑形”章节。它的价值不是可复用场景建模，而是展示单 pass 内如何通过软限幅、正弦相位组和手工变量依赖制造强烈的反馈感。对学习者来说，它是理解“数学递归感”和“真实历史 buffer feedback”差异的好反例。

### 源码确认

源码核心只有 `sigmoid`、`iter`、`scene` 和 `mainImage`。`iter` 用四组 phase、时间频率、空间频率、zoom 和 stereo/pan 偏移生成 sine 叠加，再用 `x/(1+abs(x))` 限幅。`scene` 手写串联 `p0` 到 `p13`，反复把前一层输出作为后一层的参数或除数。`mainImage` 采样 9 次，叠加轻微空间和时间偏移，兼做抗锯齿与 motion blur。

### 和相邻案例的区别

它看起来像反馈流体，但没有读写历史 buffer；所有结构都在当前帧函数链里完成。它和 `Brush Experiment 2` 都是 2D 程序效果，但笔刷有清晰几何距离语义，本条目更偏信号合成和视觉实验。

### 学习建议

教学时建议先把 `scene` 的 p 链缩短到三四层，观察图案如何从简单条纹变成复杂形变。练习可以替换 `sigmoid` 为 `tanh` 或 `clamp`，比较边界强度；再关闭 9 次采样，观察 motion blur 对迷幻图案稳定性的作用。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/ltfXzj-_SIG15_sigmoids_n_sines.md`
- Local folder: `assets/love-top-1000/000130-ltfXzj-_SIG15_sigmoids_n_sines`
- Thumbnail: `assets/love-top-1000/000130-ltfXzj-_SIG15_sigmoids_n_sines/thumbnail.jpg`

## 质量审计记录

审计结论：这是单 pass 2D 信号塑形与非线性递归感的案例，应放在 foundation.shaping-2d / nonlinear sine-sigmoid composition 节点。它看起来像反馈流体，但没有 buffer 历史，所有复杂性都来自当前帧函数链。

教学拆解应从 `sigmoid(x)=x/(1+abs(x))` 开始，它是便宜稳定的软限幅；`iter()` 用四组相位、时间频率、空间频率、缩放和 stereo/pan 偏移生成 sine 叠加；`scene()` 手写串联 `p0..p13`，让前一层输出成为后一层参数或除数，制造数学反馈感；`mainImage()` 9 次空间/时间偏移采样兼做抗锯齿和 motion blur。它最适合说明“反馈感”不等于“feedback buffer”。

质量边界：参数即兴且场景语义弱，源码未见明确 license。手册中应把它作为 2D procedural 信号实验和 shaping 函数练习，而不是工程模板。
