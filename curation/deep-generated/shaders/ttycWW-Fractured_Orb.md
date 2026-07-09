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

## 二次复查记录

- 复查日期：2026-07-03
- 队列原因：P1 来自 top-200 audit、complex-technique 和 multi-pass feedback；需要把多面体碎片、色散采样和 DOF 后期分开记录。
- Pass / 状态结构：Buffer A 读取 blue-noise texture，执行透明碎裂球体主渲染；Image 读取 Buffer A，做 golden-angle depth of field、曝光和 filmic 输出。没有模型、视频、musicstream、sound、volume 或 keyboard。
- 核心算法：`icosahedronVertex()` 与 `dodecahedronVertex()` 找最近顶点/面关系，`map()` 由 spherical pentakis dodecahedron / buckyball 片段关系生成碎裂壳。`march()` 命中后，对 `MAX_DISPERSE` 个 wavelength 分层采样，IOR 由 `mix(1.2,1.8,wavelength)` 变化，多次反射/折射并用 `spectrum()` 合成色散边缘。
- 资源判断：blue-noise texture 只服务随机/抗噪；几何与材质是程序生成。没有真实破碎模型或玻璃物理仿真。
- 当前预览状态：静态截图能表达主效果，但色散和 DOF 都有采样噪声；高质量截图需要更长 settle 或更多采样。
- 知识库用途：适合作为“polyhedral fractured shell”“wavelength dispersion approximation”“transparent bounce heuristic”“golden-angle DOF 后期”的案例。

## 质量审计记录

审计结论：这篇应归入透明折射/色散与多面体碎片壳的高级案例。截图里透明球壳、足球状碎片、青紫边缘和噪点，分别对应多面体顶点关系建壳、多 wavelength 采样、启发式反射/折射 bounce 和后期 DOF。

教学手册里建议拆成两条线：几何线由 `icosahedronVertex`、`dodecahedronVertex` 和最近面片关系生成 buckyball/fractured shell，不需要手工碎片列表；光学线在 `MAX_DISPERSE` 个 wavelength 上改变 IOR，反复 `march`、`reflect`、`refract`，再用 `spectrum` 混合出色散。Image pass 的 golden-angle DOF 和 filmic tonemap 则负责摄影质感。

质量边界：它不是严格物理玻璃模拟，`invert *= -1` 这类处理是视觉启发式；采样少时噪点明显，截图质量依赖 settle。作为教学案例非常适合讲“色散近似 + 透明 bounce + DOF 后期”的组合，但不应被描述成通用破碎仿真。
