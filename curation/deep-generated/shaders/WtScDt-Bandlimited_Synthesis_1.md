# Bandlimited Synthesis 1

```yaml
id: WtScDt
name: Bandlimited Synthesis 1
author: iq
source_url: https://www.shadertoy.com/view/WtScDt
local_folder: assets/love-top-1000/000186-WtScDt-Bandlimited_Synthesis_1
render_sample: artifacts/render-samples/WtScDt-Bandlimited_Synthesis_1.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图左右分屏对比明显：左侧密集图案出现强烈摩尔纹和混叠，右侧同样的极坐标/网格图案更平滑，中心收束区没有那么刺眼。底部还有一条横向调色带作为频率合成结果。

这是一张算法演示图，不是艺术场景；主题是对余弦调色函数做带限过滤。

## 代码理解

单 Image pass，无外部资源。`fcos` 实现 box-filtered cosine：`cos(x) * sin(0.5*w)/(0.5*w)`，当一个像素内振荡频率过高时衰减该频率。`mcos` 根据鼠标/模式选择 raw cosine 或 filtered cosine。

`getColor` 把多个不同频率的 cosine 分量叠加成调色函数。`mainImage` 用扭曲坐标生成大量高频线网，左/右区域分别展示 naive 与 band-limited 结果。

## 重写简介

一个余弦调色函数的带限合成示例。它把 `cos(x)` 在像素宽度内做盒过滤，高频项随着像素覆盖宽度增大而衰减，从而减少密集程序图案中的混叠。

## 可复用技巧

- 对周期函数，先对函数本身带限，往往比渲染后模糊更干净。
- `sin(w/2)/(w/2)` 是 box-filtered cosine 的核心衰减因子。
- 可以把带限看成频率 LOD：像素下不可分辨的频率逐步关掉。
- 这类演示图应保留 naive/filtered 对比，便于学习者直观看差异。

## 局限

- 示例只覆盖 cosine 合成，对任意程序纹理需要推导对应过滤公式。
- 鼠标模式会影响分屏/对比，截图只记录当前默认状态。
- 高级过滤概念需要配合公式解释，单看画面容易误认为普通模糊。
