# Exit the Matrix

```yaml
id: NlsXDH
name: Exit the Matrix
author: Kali
source_url: https://www.shadertoy.com/view/NlsXDH
local_folder: assets/love-top-1000/000283-NlsXDH-Exit_the_Matrix
render_sample: artifacts/render-samples/NlsXDH-Exit_the_Matrix.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是绿色 Matrix 风格的透明分形空间，中央有一个橙色线框/体积立方体，周围像玻璃电路、代码流和折叠建筑。画面有强烈的绿色辉光和纵深，橙色立方体是视觉焦点。

## 代码理解

单 Image pass。`path` 定义相机穿过空间的轨迹。`de` 中先构造一个旋转透明盒 `b`，然后把空间减去路径偏移，做镜像折叠和多次旋转：`p=abs(p)-1` 重复 5 次，得到 KIFS 风格的电路/建筑结构。盒子和分形距离取 min，并用 `boxhit` 标记命中的是中央盒还是背景结构。

`march` 不只是找表面，它沿 raymarch 过程持续累积 glow。每一步计算 `fractal(p.xy)+fractal(p.xz)+fractal(p.yz)`，把二维电路线条投射到不同平面；如果当前接近 box，则用橙色通道累计，否则用绿色通道累计。噪声扰动距离让画面更闪烁。

## 重写简介

一个 Matrix 风格的 KIFS 体积空间 shader。背景通过路径局部坐标、镜像折叠和旋转生成绿色电路分形，中央放置一个旋转透明立方体；raymarch 过程中持续累积绿色/橙色 glow，而不是只在命中表面时着色。

## 可复用技巧

- KIFS 折叠结构很适合做数字空间、城市内部和电路通道。
- 用 `boxhit` 这类标记区分特殊主体和背景分形，可以在同一次 march 中累计不同颜色。
- glow 可以在每个步进点累积，形成体积代码流，而不必真实命中表面。
- 路径函数让分形空间有“正在逃离/穿越”的叙事感。

## 局限

- 结构主要是视觉分形，不包含真实 Matrix 字符或数据语义。
- 颜色和主题高度绑定，改成其他风格需要重调 `fractal` 累积与 palette。
- 没有单独的透明材质模型，中央盒更像发光体积线框。

## 二次复查记录

Exit the Matrix 是“KIFS 折叠空间 + 步进过程 glow 积累”的短而完整样本。它的视觉不像传统表面 raymarch，只靠命中点 shading；更多亮度来自沿射线每一步对二维 fractal 投影的累计，因此看起来像绿色代码流和透明结构填满空间。

`de` 中有两套对象。中央旋转盒 `b` 由 `box(p2, vec3(1.))` 得到，并通过 `boxhit` 标记；背景空间先减去 `path(p.z).xy`，再做 `p.y=-abs(p.y)-3`、`p.z=mod(p.z,20)-10` 和 5 次 `abs(p)-1` 加旋转，形成 KIFS 式折叠通道。`min(f,b)` 把中央盒和背景结构放到同一个距离场里。

`march` 的重点是每步都算 `fractal(p.xy)+fractal(p.xz)+fractal(p.yz)`。这些 2D fractal 被投射到三个坐标平面，再按距离、行进深度和 `boxhit` 分别累计绿色背景 glow 或橙色盒子 glow。即使命中条件没有立刻结束，沿途能量也会逐步叠起来，形成体积感。

复用时应把它看成风格化体积场，而不是透明材质模板。若要真实透明玻璃，需要折射、排序或体积吸收模型；这篇更适合做数字空间、HUD 背景、代码流隧道和音乐/数据场景的视觉参考。

## 后续复查重点

- 教学书中和 Full Spectrum Cyber、Digital Brain 组成“数字空间/赛博通道”组。
- 可补“surface hit shading vs marching accumulation glow”的对照。
- 前端标签建议增加 KIFS-space、march-accumulation、matrix-glow。

## 质量审计记录

审计结论：这篇应归入 KIFS 数字空间/步进累积发光，而不是透明材质渲染。截图中的绿色代码流、透明建筑感和橙色中心盒，主要来自 raymarch 过程中持续累积的平面 fractal 投影，而不是最终表面一次着色。

教学重点是“marching 过程本身也能产出图像”。`de` 提供中央盒与折叠背景结构，`march` 每一步都把 `xy/xz/yz` 三个平面的 fractal 信号累加到颜色里；`boxhit` 决定能量进入绿色背景还是橙色主体。这样即使几何只是粗略距离场，也能得到丰富的体积层次。

复用时适合做数字空间、通道背景、数据流或音乐可视化，不适合作为玻璃/半透明材质模板。若需要真实透明体，应另做折射、吸收、厚度或排序；这篇的价值是风格化体积能量的组织方式。
