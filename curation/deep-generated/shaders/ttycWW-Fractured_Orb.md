# Fractured Orb

```yaml
id: ttycWW
name: Fractured Orb
author: tdhooper
source_url: https://www.shadertoy.com/view/ttycWW
local_folder: assets/love-top-1000/000268-ttycWW-Fractured_Orb
render_sample: artifacts/render-samples/ttycWW-Fractured_Orb.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一枚浅色背景上的透明碎裂球体。球体表面由五边形、六边形或类似足球壳片的碎片组成，边缘有青紫色折射色散和轻微噪点，像玻璃球在爆裂前后的一帧。

## 代码理解

Buffer A 负责主渲染。`map` 先把空间缩放和旋转，再用 `icosahedronVertex` 与 `dodecahedronVertex` 找到最近的多面体顶点/面片关系，构造类似 buckyball 的碎片壳。循环中会对最近的几个 fragment 做偏移和动画，使球面看起来裂开、错位或爆散。

渲染部分先 `march` 命中外层，再对不同波长做 `MAX_DISPERSE` 次采样；每个波长在多次 bounce 中交替反射和折射，IOR 随 `wavelength` 变化，产生色散边缘。Image pass 再执行 golden-angle depth of field、曝光和 filmic tonemap，让玻璃碎片看起来更像摄影作品。

## 重写简介

一个碎裂透明球体 shader。它用二十面体/十二面体顶点关系生成 buckyball 式碎片壳，再对不同波长做多次反射折射追踪，最后用景深和 tonemap 放大玻璃色散与摄影感。

## 可复用技巧

- 多面体碎片可从“最近顶点/最近面”的几何关系推导，而不是手写碎片列表。
- 色散可以用多次不同 IOR 的波长采样近似。
- 折射体适合把主 raymarch 和 DOF 后期拆成两个 pass。
- golden-angle blur 是实现单 pass 景深的好办法。

## 局限

- 折射/色散采样成本高，且画面噪点明显。
- 几何围绕球形多面体设计，不是通用破碎系统。
- 透明效果依赖启发式 bounce 和色散权重，不是严格物理玻璃。

