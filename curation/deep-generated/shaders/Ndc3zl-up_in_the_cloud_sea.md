# up in the cloud sea

```yaml
id: Ndc3zl
name: up in the cloud sea
author: mdb
source_url: https://www.shadertoy.com/view/Ndc3zl
local_folder: assets/love-top-1000/000561-Ndc3zl-up_in_the_cloud_sea
render_sample: artifacts/render-samples/Ndc3zl-up_in_the_cloud_sea.png
deep_status: reviewed_visual_and_code_layered_cloud_sea_illustration_quality
```

## 视觉判断

本地截图可信。画面是扁平插画风云海：橙红云层占满天空，下方有桥/列车剪影，前景白雾横向飘过。它更像分层动画海报，不是 3D 体积云。

## 代码理解

Buffer A 负责完整绘制，Image 只是输出。`noise`、`fbm` 和 `fbm2` 生成云层边界；`layer(dh,v)` 宏把同一条云轮廓按不同高度阈值填成多层颜色，形成插画块面。`background` 画多组远景云层，颜色从深红到浅橙；`foreground` 画近景雾云。

主函数先取背景，再用多次时间偏移平均前景，实现一种廉价 motion blur/柔化。随后用 `box` 画桥、车厢、烟囱和列车元素，最后再叠前景雾。标题里的 parallax 来自背景/前景使用不同 uv、时间和层级偏移，而不是相机穿行。

## 重写简介

一个分层插画云海 shader。它用 fbm 生成多条水平云轮廓，通过阈值分层填色做出橙红云海，再用简单 box 几何画桥和列车，并以前景雾层制造视差和运动感。适合学习非写实云层、程序插画、有限形状绘制和 parallax layer compositing。

## 可复用技巧

- 同一 fbm 高度轮廓用多个阈值填色，可以快速得到插画块面。
- 背景、前景分开时间偏移，能制造云海视差。
- 简单矩形组合足够画远景桥梁和列车剪影。
- 多次采样前景层平均，可以得到柔和雾/运动模糊。

## 局限

- 不是体积云，云层只有 2D 轮廓和分层颜色。
- 列车/桥梁是硬编码图形，不能自由换模型。
- 画面依赖固定横向构图和橙红配色。

## 二次复查记录

up in the cloud sea 是“程序插画”而不是物理渲染。它的云不是由体积密度积分得来，而是把 `fbm` 生成的高度轮廓当作一条横向云边，再用 `layer(dh,v)` 宏按多个阈值直接返回不同颜色。每一层云都有自己的 `midlevel`、`disp`、`dist` 和 uv 偏移，所以整体像手绘动画背景里的分层赛璐璐云片。

这个 shader 的亮点是层次组织非常明确。`background` 从 c12 到 c1 堆了多组远景云，不同 `dist` 让时间平移速度不同，产生远近视差；`foreground` 只在画面下半部采样，并用 5 次小时间偏移平均，制造近景雾的柔化和运动模糊。它没有真实相机，但通过“层数、速度、颜色、遮挡顺序”建立了空间感。

火车和桥梁也不是模型，而是 2D procedural shape。车厢用 `fract(uv*9.0)` 重复，车轮用圆形距离阈值，桥梁用抛物线、竖条和若干 `smoothstep/step` 条件组合。它展示了 shader 里做插画时另一套思路：不追求三维正确，而是用少量几何规则直接构图。

迁移时应把它归为“分层云海海报/横版背景”的模板。适合做菜单背景、音乐可视化封面、游戏远景、列车/桥梁剪影场景；如果要换题材，可以保留 background/foreground/硬编码剪影/最终 vignette 的层次结构，把颜色表和剪影函数替换掉。它不适合承担可自由移动相机的 3D 云系统。

## 质量审计记录

本轮复核把它稳定归入“分层插画 / 云海海报”。样张是大面积橙红色云层、桥梁和列车剪影；源码用 Buffer A 绘制整幅画，Image 只做输出和暗角，不存在 3D raymarch 体积云。

它的学习价值是 2D 层级组织：`background()` 和 `foreground()` 分别堆叠多组 fbm 云轮廓，`layer(dh,v)` 用阈值把同一条噪声高度线填成多级色块；前景雾用 5 次时间偏移平均形成柔化，桥梁、车厢和烟囱用 `box()`、圆形距离和抛物线条件组合。它适合作为“程序插画如何建立空间感”的案例。

本地源码未见明确开源许可文本；知识库中按分析和学习分类记录。复用方向应是层级结构、速度差和剪影组织，而不是直接搬运完整画面。
