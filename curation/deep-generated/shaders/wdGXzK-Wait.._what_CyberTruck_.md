# Wait.. what? CyberTruck!

```yaml
id: wdGXzK
name: Wait.. what? CyberTruck!
author: BigWIngs
source_url: https://www.shadertoy.com/view/wdGXzK
local_folder: assets/love-top-1000/000198-wdGXzK-Wait.._what_CyberTruck_
render_sample: artifacts/render-samples/wdGXzK-Wait.._what_CyberTruck_.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa_3
```

## 视觉判断

截图是一辆粉紫色霓虹灯下的 Cybertruck，车身低多边形、轮胎和玻璃都清晰可见，地面有粗糙反射，天空有强烈激光束/灯管。整体是音乐驱动的赛博舞台展示，不是写实汽车广告。

## 代码理解

代码声明为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，并带一个 SoundCloud musicstream。Common 放基础 SDF、噪声、线段距离、ACES tone mapping 等工具。Image 是主要内容：`sdCar` 用大量平面半空间和 smooth boolean 手工切出 Cybertruck 的楔形车身、玻璃、车斗百叶、灯、门缝、把手和轮拱；`sdWheel` 单独建模轮胎、胎纹和 7 辐轮毂。

`GetDist` 在车身、轮子和地面之间取最近距离，并可用多层 smooth noise 给地面做位移。玻璃材质比较特殊：命中玻璃后 `RenderCab` 会再次 raymarch 车舱内部，包含座椅、中控、屏幕等简化 SDF。霓虹光束由 `beamStart/beamEnd` 两点线段构成，颜色和位置按时间/音乐节奏跳变；材质里通过 `TubeInfo` 计算表面对光束和反射光束的距离，得到霓虹高光。最后加头灯、尾灯、体积线束、ACES 和暗角。

## 重写简介

一个手工 SDF 建模的 Cybertruck 霓虹展示。车身由大量平面裁切和材质 ID 组成，轮胎与内饰单独建模，玻璃命中后再追踪车舱；音乐驱动的霓虹线段作为移动光源和反射源，在粉紫色地面与车身上制造赛博舞台效果。

## 可复用技巧

- 低多边形硬表面物体适合用半空间平面组合，尤其是 Cybertruck 这种棱角车身。
- 对玻璃/窗口可以二次 raymarch 内部空间，比一次性把内外全部合并更容易调。
- 移动霓虹线段可同时作为可见光束、表面高光和反射源。

## 局限

- 许可证是 CC BY-NC-SA 3.0，不能当作自由商用素材。
- 手工半空间参数很多，形体复用成本高，但作为复杂 SDF 建模案例很有价值。

## 二次复查记录

复查日期：2026-07-03

复查后确认：这是复杂硬表面 SDF 建模 + 霓虹线段光照案例。它带 `musicstream`，但源码没有采样 FFT 纹理；主要只用 `iChannelTime[0]` 在 35 到 52 秒间提高 `climax`，让霓虹 beam 的节奏变快。因此它更准确地说是“配乐时间轴驱动”，不是实时音频频谱可视化。

补充源码依据：

- `sdCar()` 用大量半空间平面和 smooth boolean 切出 Cybertruck 外壳、窗户、灯、门缝、轮拱、车斗百叶。
- `sdWheel()` 建模轮胎、胎纹和 7 辐轮毂。
- `GetDist()` 在车身、轮子和带 noise displacement 的地面之间取最近距离，并返回材质 ID。
- `RenderCab()` 在玻璃材质命中后对车舱内部再次 raymarch，渲染座椅、中控和屏幕。
- `TubeInfo()` 把移动线段光源同时用于可见光束、表面漫反射近似和反射高光。
- `Tonemap_ACES()` 和暗角负责最终赛博霓虹的高对比输出。

学习价值：

- 适合作为“低多边形硬表面 SDF 建模”的高复杂度参考。
- 对玻璃外壳和内部空间分两次 raymarch 的结构值得单独索引。
- 复用时要保留 CC BY-NC-SA 3.0 授权约束说明。

## 质量审计记录

审计结论：这篇应归入 complex hard-surface SDF vehicle / glass-interior second raymarch / CC BY-NC-SA neon showcase。它是复杂手工 SDF 建模案例，音频输入主要提供配乐时间轴，不是实时 FFT 可视化。

教学手册中建议按“车身、内饰、霓虹线光”三条拆：`sdCar` 用大量半空间平面、smooth boolean 和材质 ID 切出 Cybertruck 楔形车身、玻璃、灯、门缝、把手、轮拱和车斗百叶；`sdWheel` 独立建轮胎、胎纹和 7 辐轮毂，`GetDist` 在车身、轮子和带 noise displacement 的地面之间取最近距离。命中玻璃后 `RenderCab` 会发起第二个 raymarch，在车舱里渲染座椅、中控和屏幕。`TubeInfo` 把移动线段 `beamStart/beamEnd` 同时作为可见光束、表面近似漫反射和反射高光来源，`iChannelTime[0]` 在 35 到 52 秒间提高 `climax`，让 beam 节奏变快，最后用 ACES 和暗角输出赛博舞台感。

质量边界：源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，且涉及现实品牌/车型造型。学习书中应把它作为硬表面 SDF 与镜头展示工程案例，保留授权约束和“配乐时间轴驱动”说明，不应当作自由车辆资产或音频频谱案例。
