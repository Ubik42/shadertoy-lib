# Warping - procedural 2

```yaml
id: lsl3RH
name: Warping - procedural 2
author: iq
source_url: https://www.shadertoy.com/view/lsl3RH
local_folder: assets/love-top-1000/000585-lsl3RH-Warping_-_procedural_2
render_sample: artifacts/render-samples/lsl3RH-Warping_-_procedural_2.png
deep_status: reviewed_visual_and_code_restricted_domain_warping_texture_quality
```

## 视觉判断

本地截图可信。画面是棕、灰、青绿色的流体/大理石纹理，局部像被旋涡拉伸的颜料。它没有粒子或反馈历史，而是纯程序域扭曲的静态场随时间缓慢变化。

## 代码理解

单 Image pass，无输入。`noise` 故意很简单，只是 `sin(p.x)*sin(p.y)`；复杂度来自多层 fbm 和 domain warping。`func` 先给坐标加轻微时间扰动，再用 `fbm4_2` 得到第一层 offset `o`，之后用 `fbm6_2(3.0*o)` 得到第二层扭曲 `n`，最后在 `1.8*q + 6.0*n` 上采样 fbm 并根据 `n.x` 调整对比度。

着色不是直接显示 f：它根据 f、`on.zw` 的长度和 `on.y` 混合多组颜色，再手动计算导数法线，用一盏斜向光给纹理加凹凸感，最后反相和平方增强柔和亮部。

## 重写简介

一个 IQ 的 domain warping 教学型 shader。它用多层 fbm 输出去扭曲下一层 fbm 的输入坐标，生成类似大理石、烟雾和流体颜料的连续纹理，再用手动导数法线做浅浮雕光照。适合学习程序纹理中“噪声驱动噪声”的域扭曲。

## 可复用技巧

- 简单噪声也能通过多级 domain warp 变复杂。
- 把中间 warp 向量保留下来，可以同时用于颜色分区和结构判断。
- 手动差分法线比直接 `dFdx/dFdy` 慢，但质量更稳定。
- 反相和平方可以把暗纹理变成柔和纸面/液体感。

## 局限

- 作者注释声明了严格教育用途限制，本地文档只用于理解。
- 不是真实流体模拟，不保存速度/压力状态。
- 输出是抽象纹理，语义对象弱。

## 二次复查记录

Warping - procedural 2 和 procedural 1 是同一个知识点的另一种极简化表达。这里的 `noise(p)` 甚至只是 `sin(p.x)*sin(p.y)`，说明复杂感并不一定来自高级随机噪声，而是来自多 octave、坐标旋转和二级 warp。对学习者来说，这是反直觉但很重要的一点：域扭曲能把简单周期函数加工成自然纹理。

源码把第一层 offset `o` 和第二层 warp `n` 一起塞进 `ron = vec4(o,n)`，后续调色直接读取 `on.zw` 的长度、`on.y` 和最终 `f`。相比 procedural 1，这个版本更紧凑，也更适合做课堂上的逐步拆解：先看裸 `sin*sin`，再加 fbm，再加 `o`，再加 `n`，最后加基于 warp 变量的颜色分区。

法线部分保留了一个非常有教学价值的对照：`#if 0` 里的 GPU derivative 速度快但质量差，实际使用的手工差分更慢但更稳定。这能自然引出“屏幕导数适合局部后处理，重新求函数适合高质量程序高度场”的取舍。这里的凹凸感完全来自 2D 标量场，不需要法线贴图。

迁移时，它比 procedural 1 更适合做“轻量表达式纹理”的参考：如果目标是用少量代码得到液态纸纹、烟雾底图、抽象背景或材质 mask，可以从这个版本开始；如果目标是更可控的 hash/value noise 纹理，再回到 procedural 1 的 hash noise 版本。两者放在手册里应作为一组阅读，而不是孤立条目。

## 质量审计记录

本轮复核把它稳定归入“域扭曲程序纹理”，不是流体模拟。样张呈现液态颜料和大理石纹，但源码没有速度、压力、反馈或粒子状态；复杂形态来自 `fbm4_2`、`fbm6_2` 和 `func()` 中的二级坐标扭曲。

教学上应与 `Warping - procedural 1` 成组讲解。这个版本故意使用 `sin(p.x)*sin(p.y)` 作为极简噪声，让学习者看到：复杂感主要来自多 octave、旋转矩阵和“噪声驱动下一层噪声坐标”，而不是来自某个高级随机函数。手工差分法线也是它的关键点，可引出程序高度场的凹凸光照。

授权边界非常明确：源码注释声明 iq 的严格教育用途限制，并明确禁止训练 AI 模型。知识库中只记录理解、分类和学习路径，不把源码作为可改写复用素材。
