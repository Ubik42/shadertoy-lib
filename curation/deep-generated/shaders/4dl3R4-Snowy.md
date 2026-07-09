# Snowy

```yaml
id: 4dl3R4
name: Snowy
author: HeGu
source_url: https://www.shadertoy.com/view/4dl3R4
local_folder: assets/love-top-1000/000118-4dl3R4-Snowy
thumbnail: assets/love-top-1000/000118-4dl3R4-Snowy/thumbnail.png
render_sample:
deep_status: reviewed_visual_and_code_worley_snow_slope_moon_deep
draft_source: manual_code_visual_review
```

## 视觉判断

画面是一个 2D 雪景氛围 shader：左上角有一个被虚化的月亮或太阳光斑，下方是一条斜向雪坡，前景和远景都有不同大小、不同速度的飘雪。整体色彩偏冷蓝灰，亮部被压成接近白色，画面重点不是真实地形建模，而是“冬天快结束前的雪坡与降雪感”。

这个案例的价值在于它用很少的结构做出了多层空间：背景光源负责大面积亮度，`fbm` 负责雪坡轮廓和表面起伏，五层 Worley/cellular 点负责飘雪。没有 3D 相机、没有体积散射、没有贴图，但通过层级尺度、速度和阈值差异，让观众读到近处大雪粒、远处小雪粒和被光照照亮的坡面。

它适合放在“2D 自然氛围与程序粒子”章节，而不是水体或地形 raymarch 章节。学习时应关注它如何把噪声、距离渐变和颜色 ramp 组合成一个完整气氛画面。

它没有外部媒体依赖。

## 代码理解

代码分三层：噪声工具函数、背景雪坡、飘雪粒子。工具部分包含 stegu 风格 `snoise`、`fbm` 和一个简化的 `cellular2x2`。`snoise` 用来做连续坡面扰动，`cellular2x2` 用来生成离散点状雪花。

背景先把屏幕坐标归一化，并修正横纵比：

```glsl
vec2 uv = fragCoord.xy / iResolution.xy;
uv.x *= (iResolution.x / iResolution.y);
```

左上方光源由 `distance(uv, suncent)` 得到圆形亮度，再用 `smoothstep` 提取中心高亮：

```glsl
vec2 suncent = vec2(0.3, 0.9);
float suns = (1.0 - distance(uv, suncent));
float sunsh = smoothstep(0.85, 0.95, suns);
```

雪坡不是几何体，而是一个屏幕空间斜线 mask：

```glsl
slope = 0.8 + uv.x - (uv.y * 2.3);
slope = 1.0 - smoothstep(0.55, 0.0, slope);
```

之后 `fbm(uv*1.5)` 参与坡面强度，让边界和亮度不那么机械。这里的 `fbm` 是 5 octave simplex noise，权重逐层减半，适合生成软起伏，而不是硬颗粒。

飘雪部分是核心。`GA` 是全局风向/位移，随着时间向左下或右上漂移。每层都调用一次 cellular：

```glsl
F1 = 1.0 - cellular2x2((uv + (GA * 0.1)) * 8.0);
N1 = smoothstep(0.998, 1.0, F1) * 1.0 * A1;
```

`cellular2x2` 返回最近点距离，`1.0 - distance` 把中心点变成高值。`smoothstep(0.998, 1.0, F1)` 是非常窄的阈值，只留下接近 cell center 的白点。五层 `F1` 到 `F5` 的区别在于采样尺度、时间速度和亮度权重：尺度越高，雪点越密越小；权重越低，越像远处或虚化层。

`A = uv.x - uv.y*0.3` 是一个屏幕空间衰减，控制不同区域雪点强度。最后颜色不是材质光照，而是把坡面、光源和五层雪点直接加成：

```glsl
Snowout = 0.35 + (slope * (suns + 0.3)) + (sunsh * 0.6)
        + N1 + N2 + N3 + N4 + N5;
fragColor = vec4(Snowout * 0.9, Snowout, Snowout * 1.1, 1.0);
```

蓝通道略高、红通道略低，形成冷色雪景。

## 重写简介

一个纯程序 2D 雪景 shader。它用距离场圆形光斑制造虚化月亮，用斜线 mask 加 simplex fbm 做雪坡，用五组 Worley/cellular 点状层生成不同尺度和速度的飘雪；最后把雪坡、光源和雪粒直接加成成冷蓝白色调。它的重点不是物理真实，而是用少量屏幕空间层次快速建立冬季氛围。

在学习地图里，它是“低成本自然氛围”的案例。它说明许多自然场景并不一定先从 3D 建模开始，2D mask、噪声和分层点也能建立可读空间。

## 教学拆解

建议按五步读：

1. 先看 `suncent/suns/sunsh`，理解左上角大光斑如何被距离函数做出来。
2. 再看 `slope`，理解一条屏幕空间斜线如何变成雪坡。
3. 再看 `fbm` 对坡面的扰动，区分连续噪声和离散雪点的职责。
4. 再看五层 `cellular2x2`，比较采样尺度、速度、阈值和权重。
5. 最后看 `Snowout` 加成，理解这种插画式 shader 如何用亮度叠加完成画面。

练习时可以先只保留 `N1` 一层，看单层雪点；再逐层打开 `N2` 到 `N5`，观察空间深度如何增加。也可以把 `smoothstep` 阈值从 `0.998` 放宽到 `0.99`，比较雪粒从稀疏点变成团状噪声的变化。

## 可复用技巧

- 用 Worley/cellular 的 cell center 作为“随机粒子点”，比手写粒子系统更适合静态片元 shader。
- 多层不同尺度和速度的点状噪声可以模拟景深、前后景和风向。
- 屏幕空间斜线 mask 加低频 fbm，可以快速得到雪坡、沙丘、雾线等自然轮廓。
- 颜色通道轻微偏移能快速建立冷暖气氛。
- 背景光、坡面和雪粒直接加成，适合插画式氛围画，不适合作为物理材质。

## 局限

- `vec2 GA;` 在源码中没有显式初始化，随后用 `GA.x -= ...` 和 `GA.y += ...`，严格 GLSL 语义下属于未定义读取；移植时应改成 `vec2 GA = vec2(0.0);`。
- 雪花没有真实景深卷积，大小差异主要来自 cellular 尺度和亮度权重。
- 坡面只是屏幕空间 mask，不会随相机产生真实视差。
- 画面靠加色叠亮，分辨率和 tone mapping 不同会明显影响雪点亮度。

## 二次复查记录

这条适合放在“2D 自然氛围的分层做法”章节。它没有 3D 地形和粒子系统，画面由三类屏幕空间信号合成：左上角距离光斑、斜线雪坡 mask、五层 cellular 雪点。教学重点是怎样用简单层次让观众读到空间，而不是追求物理降雪。

雪花层是最值得拆的部分。`cellular2x2` 给出最近 cell 点距离，`1.0 - cellular` 把 cell center 变成高值，再用非常窄的 `smoothstep(0.998,1.0,...)` 只留下点状雪粒。五层 `F1..F5` 用不同采样尺度、`GA` 位移倍率、阈值和强度权重，模拟近景大亮点与远景小碎点的差异。

坡面和光源是氛围稳定器。`slope=0.8+uv.x-uv.y*2.3` 做出斜坡，`fbm` 让坡面边界和亮度有自然起伏，`suncent/sunsh` 提供大面积背光。教学练习可以逐层打开 N1 到 N5，再把 `GA` 显式初始化并改风向，理解“低成本自然场景”主要靠层级尺度、运动方向和颜色通道偏移建立。

## 质量审计记录

- 分类确认：应放在自然氛围/2D 程序粒子与插画式场景章节。它不是 3D 地形或体积降雪，而是屏幕空间层次合成。
- 技术可信度：现有分析准确覆盖光斑、斜线雪坡、fbm 坡面、五层 cellular 雪点、GA 风向和冷色通道偏移。需要保留 `GA` 未初始化的移植修正。
- 学习价值：适合讲低成本自然氛围搭建。读者能学到尺度、速度、阈值和亮度权重如何制造前后景层次。
- 对照关系：可与 smoke rings、Haunted Forest、体积雪/雨、程序粒子系统对照；本例代表 2D mask + cellular 点的插画式自然画面。
