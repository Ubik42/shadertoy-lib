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

## 结构化初稿来源

- Generated card: `curation/generated/shaders/ltfXzj-_SIG15_sigmoids_n_sines.md`
- Local folder: `assets/love-top-1000/000130-ltfXzj-_SIG15_sigmoids_n_sines`
- Thumbnail: `assets/love-top-1000/000130-ltfXzj-_SIG15_sigmoids_n_sines/thumbnail.jpg`
