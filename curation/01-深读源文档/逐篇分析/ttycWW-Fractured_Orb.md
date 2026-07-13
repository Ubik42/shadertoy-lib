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

## 简介

一个碎裂透明球体 shader。它用二十面体/十二面体顶点关系生成 buckyball 式碎片壳，再对不同波长做多次反射折射追踪，最后用景深和 tonemap 放大玻璃色散与摄影感。

## 视觉理解

截图是一枚浅色背景上的透明碎裂球体。球体表面由五边形、六边形或类似足球壳片的碎片组成，边缘有青紫色折射色散和轻微噪点，像玻璃球在爆裂前后的一帧。

## 代码理解与教学拆解

### 当前代码阅读

Buffer A 负责主渲染。`map` 先把空间缩放和旋转，再用 `icosahedronVertex` 与 `dodecahedronVertex` 找到最近的多面体顶点/面片关系，构造类似 buckyball 的碎片壳。循环中会对最近的几个 fragment 做偏移和动画，使球面看起来裂开、错位或爆散。

渲染部分先 `march` 命中外层，再对不同波长做 `MAX_DISPERSE` 次采样；每个波长在多次 bounce 中交替反射和折射，IOR 随 `wavelength` 变化，产生色散边缘。Image pass 再执行 golden-angle depth of field、曝光和 filmic tonemap，让玻璃碎片看起来更像摄影作品。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：SDF 基元、布尔组合与 Raymarching、Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：进阶样本。

学习说明：

一个碎裂透明球体 shader。它用二十面体/十二面体顶点关系生成 buckyball 式碎片壳，再对不同波长做多次反射折射追踪，最后用景深和 tonemap 放大玻璃色散与摄影感。

学习要点：
- 这条结合了多面体碎片壳、透明 bounce、波长色散和后期景深，不是通用破碎仿真。
- `icosahedronVertex` 与 `dodecahedronVertex` 的最近顶点/面关系生成 buckyball 式碎片壳，避免手写碎片列表。
- 每个 wavelength 使用不同 IOR，在多次 reflect/refract/march 中累积，再由 `spectrum` 混合出青紫色散边缘。
- 透明路径中的翻转、反射和折射是视觉启发式，目标是玻璃碎片观感而不是严格能量守恒。
- Image pass 的 golden-angle DOF、曝光和 filmic tonemap 会显著放大摄影感与采样噪声。

练习方向：
- 第一阶段用二十面体/十二面体关系生成球面碎片分区，只输出 fragment ID 调试色。先确认 buckyball 式片区拓扑稳定，再开始做透明材质。
- 第二阶段给碎片壳加入偏移和动画，观察表面如何产生裂开、错位或爆散感。偏移要跟 fragment id 绑定，保证每个碎片有稳定运动，而不是表面噪声在滑动。
- 第三阶段实现三段 wavelength 或 RGB IOR 采样，对比无色散、弱色散、强色散边缘。色散的学习重点是“同一几何用不同折射率采样多次”，不是简单给边缘加彩色描边。
- 第四阶段将透明 bounce 次数从 1、2、4 逐级增加，记录玻璃层次、穿透路径和噪点成本。bounce 越多越有内部层次，但采样噪声和性能会快速上升。
- 第五阶段在 Buffer A 中单独输出第一命中距离、法线、fragment id、wavelength 色散贡献四类调试图，帮助拆开几何、法线和光学路径。
- 第六阶段比较启发式透明路径和简单单次 refract 的结果。这个对照能说明本例追求破碎玻璃观感，而不是严格能量守恒。
- 第七阶段单独打开/关闭 golden-angle DOF、曝光和 filmic tonemap，区分几何/光学主体与摄影后期贡献。DOF 能显著提升成片感，也会放大采样噪点。
- 第八阶段写边界说明：它是色散近似、透明 bounce 和多面体碎片壳组合，不是通用破碎仿真或严格光谱玻璃模拟。
- 增加多面体碎片拓扑面板。显示最近 icosahedron vertex、dodecahedron vertex、fragment id、片区边界和偏移动画，解释碎片壳来自几何关系而不是手写碎片表。
- 做 wavelength path inspector。每个 wavelength 显示 IOR、反射/折射方向、bounce 次数、贡献颜色和 `spectrum` 权重，帮助读者理解色散不是简单彩边后期。
- 建透明路径成本表。比较 `MAX_DISPERSE` 与 bounce 数对采样成本、噪点、内部层次和色散强度的影响。
- 做后期贡献剥离。Buffer A 原始透明球、DOF、曝光、filmic tonemap、最终图和噪点差值并排显示，区分玻璃主体和摄影感包装。
- 前端展示建议：提供 fragment topology、dispersion wavelength table、bounce path view、DOF toggle、noise/settle warning 和“非通用破碎仿真”提示。

## 其他信息

### 可复用技巧

- 多面体碎片可从“最近顶点/最近面”的几何关系推导，而不是手写碎片列表。
- 色散可以用多次不同 IOR 的波长采样近似。
- 折射体适合把主 raymarch 和 DOF 后期拆成两个 pass。
- golden-angle blur 是实现单 pass 景深的好办法。

### 局限

- 折射/色散采样成本高，且画面噪点明显。
- 几何围绕球形多面体设计，不是通用破碎系统。
- 透明效果依赖启发式 bounce 和色散权重，不是严格物理玻璃。

### 二次复查记录

- 复查日期：2026-07-03
- 入库理由：高优先级，原因包括 Top 200 深读、复杂技术和 多 pass 反馈；需要把多面体碎片、色散采样和 DOF 后期分开记录。
- Pass / 状态结构：Buffer A 读取 blue-noise texture，执行透明碎裂球体主渲染；Image 读取 Buffer A，做 golden-angle depth of field、曝光和 filmic 输出。没有模型、视频、musicstream、sound、volume 或 keyboard。
- 核心算法：`icosahedronVertex()` 与 `dodecahedronVertex()` 找最近顶点/面关系，`map()` 由 spherical pentakis dodecahedron / buckyball 片段关系生成碎裂壳。`march()` 命中后，对 `MAX_DISPERSE` 个 wavelength 分层采样，IOR 由 `mix(1.2,1.8,wavelength)` 变化，多次反射/折射并用 `spectrum()` 合成色散边缘。
- 资源判断：blue-noise texture 只服务随机/抗噪；几何与材质是程序生成。没有真实破碎模型或玻璃物理仿真。
- 当前预览状态：静态截图能表达主效果，但色散和 DOF 都有采样噪声；高质量截图需要更长 settle 或更多采样。
- 知识库用途：适合作为“polyhedral fractured shell”“wavelength dispersion approximation”“transparent bounce heuristic”“golden-angle DOF 后期”的案例。

### 质量审计记录

审计结论：这篇应归入透明折射/色散与多面体碎片壳的高级案例。截图里透明球壳、足球状碎片、青紫边缘和噪点，分别对应多面体顶点关系建壳、多 wavelength 采样、启发式反射/折射 bounce 和后期 DOF。

教学手册里建议拆成两条线：几何线由 `icosahedronVertex`、`dodecahedronVertex` 和最近面片关系生成 buckyball/fractured shell，不需要手工碎片列表；光学线在 `MAX_DISPERSE` 个 wavelength 上改变 IOR，反复 `march`、`reflect`、`refract`，再用 `spectrum` 混合出色散。Image pass 的 golden-angle DOF 和 filmic tonemap 则负责摄影质感。

质量边界：它不是严格物理玻璃模拟，`invert *= -1` 这类处理是视觉启发式；采样少时噪点明显，截图质量依赖 settle。作为教学案例非常适合讲“色散近似 + 透明 bounce + DOF 后期”的组合，但不应被描述成通用破碎仿真。
