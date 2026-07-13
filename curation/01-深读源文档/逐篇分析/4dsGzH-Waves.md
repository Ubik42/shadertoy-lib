# Waves

```yaml
id: 4dsGzH
name: Waves
author: bonniem
source_url: https://www.shadertoy.com/view/4dsGzH
local_folder: assets/love-top-1000/000160-4dsGzH-Waves
render_sample: artifacts/render-samples/4dsGzH-Waves.png
deep_status: reviewed_visual_and_code
```

## 简介

一个极简发光波形 shader。它先生成红蓝网格背景，再反复用正弦扰动 y 坐标，并用 `1/abs(y)` 亮度函数叠加出粉紫色光带。

## 视觉理解

截图是粉紫色发光波带叠在红蓝网格背景上。波带从左下向右上穿过画面，中心非常亮，背景保留规则的竖向/横向色块。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，是本批最短的 2D 效果之一。

背景先使用归一化 `uv`。`BLOCK_WIDTH=.01`，`mod(uv.x, 2*BLOCK_WIDTH)` 和 `mod(uv.y, 2*BLOCK_WIDTH)` 经过 `step` 形成棋盘/网格开关。`bg_color = mix(uv.x*COLOR1, uv.y*COLOR2, c1*c2)`，所以不同格区会在深蓝和暗红渐变之间切换。

波形阶段把 uv 映射到 `[-1,1]`，并略微上移。循环 10 次，每次用 `uv.y += 0.07*sin(uv.x+i/7.+iTime)` 叠加相位不同的正弦扰动。随后 `wave_width = abs(1.0/(150.0*uv.y))`，当扰动后的 `uv.y` 接近 0 时会产生很高亮度，形成一条发光曲线。

每次循环把 `vec3(wave_width*1.9, wave_width, wave_width*1.5)` 加到波形颜色里，最终与背景相加输出。整体就是用多个正弦偏移把一条 `1/y` 亮线拉宽成带状光波。

### 教学拆解建议

- 标签建议：2D waves、mod grid、sine displacement、inverse-distance glow、minimal shader、no AA。
- 手册中建议展示 `uv.y` 被多次正弦偏移前后的曲线。
- 可和 Plasma Waves 对比：本条极简直接，Plasma Waves 有更完整的 fade/线束层次。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：火焰、极光、闪电、等离子与能量线、Bloom、景深、运动模糊、色调映射与风格化后期。难度 1，定位：案例样本。

学习说明：

一个极简发光波形 shader。它先生成红蓝网格背景，再反复用正弦扰动 y 坐标，并用 `1/abs(y)` 亮度函数叠加出粉紫色光带。

学习要点：
- 这是极简 2D 发光线样本：背景是 `mod + step` 网格，主体是正弦扰动后的 `1/abs(y)` 亮线。
- `1/abs(distanceToLine)` 是生成强光线的短路径，但对分辨率、过曝和 alias 很敏感。
- 多次相位不同的 `sin(uv.x + phase + time)` 加到 `uv.y`，能把单条线揉成有厚度的波带。
- 背景网格不依赖纹理，使用坐标渐变和棋盘开关就能提供对比和速度参照。
- 这类短代码适合教学“距离越小越亮”的直觉，但生产版本应补 `fwidth`、tonemap 或亮度 clamp。

练习方向：
- 第一阶段画静态发光线。实现 `1/abs(uv.y)`，加入 clamp、soft reciprocal 或最小距离保护，防止距离接近 0 时无限爆亮。先输出灰度亮度图。
- 第二阶段加入单层正弦扰动。先加一个 `sin(uv.x + time)` 改变零线位置，显示原始线、扰动线和距离场。确认波带来自距离到曲线，而不是贴图。
- 第三阶段扩展多层相位。加入多层不同相位、频率和速度的正弦扰动，分别输出每层曲线和最终叠加光带。多层相位让单线变成有厚度的波带。
- 第四阶段制作网格背景。用 `mod + step` 画红蓝网格，调整格子宽度、坐标渐变、背景亮度和移动速度，让背景提供对比和速度参照。
- 第五阶段比较画质处理。对比无抗锯齿、`fwidth` 线宽、亮度 clamp、soft tonemap、简单 bloom 预估五种版本，记录短代码发光线的画质边界。
- 第六阶段扩展成示波器。加入多个平行波带、不同颜色、相位延迟和振幅调制，模拟信号监视器或音乐背景，但仍保持 2D 图案结构。
- 第七阶段参数化用途。把波带颜色、速度、正弦层数、线宽、网格强度和背景渐变做成参数，尝试 UI 转场线束、标题背景和示波器风格图案。
- 第八阶段写类型边界。说明它是 2D 信号图案，不是物理波动、水面或透视场景；生产版本应补 AA、tone mapping 和动态范围控制。
- 增加反距离亮度曲线图。显示 `1/abs(y)`、带 epsilon 的 reciprocal、soft reciprocal 和 clamp 后曲线，帮助初学者理解为什么零线附近会瞬间爆亮。
- 做分辨率压力测试。不同分辨率下比较无 AA、`fwidth` 线宽、固定像素线宽和后期 bloom 版本，记录锯齿、闪烁和过曝差异。
- 做背景/主体分离实验。先只看红蓝 `mod + step` 网格，再只看波带，最后合成，说明背景网格提供的是速度参照和对比，不是波形本体。
- 做颜色空间和 tonemap 对照。比较直接相加、clamp、Reinhard、ACES-like 和简单 gamma，观察粉紫光带如何从“数学爆亮”变成可控视觉。
- 前端学习页建议提供最小代码视图、曲线调试视图和画质改进视图，适合作为初学者理解“距离场到发光线”的入口样本。
- 增加 wave-distance inspector。显示扰动前 `uv.y`、多层正弦扰动后的零线、到曲线距离、`1/abs(distance)` 亮度和最终粉紫颜色。
- 做背景网格剥离。单独展示 `mod + step` 横竖格子、坐标渐变、背景混色、波带加法层，说明画面不是贴图，而是两个短 2D shaping 结构相加。
- 建过曝/抗锯齿对照。比较无 AA、`fwidth` 线宽、epsilon reciprocal、亮度 clamp、soft tonemap 和 bloom 近似，记录高亮线的闪烁与锯齿。
- 做参数练习面板。开放正弦层数、振幅、频率、速度、线宽、网格宽度和颜色，让初学者从一条静态亮线逐步调成波形背景。
- 前端展示建议：提供 inverse-distance curve viewer、sine-layer toggles、grid/background peel、AA-tonemap compare、parameter playground 和“2D 信号图案非真实波浪/水面”提示。

## 其他信息

### 可复用技巧

- `1/abs(distanceToLine)` 是生成强发光线条的最短路径之一。
- 多次相位不同的正弦扰动能把单线变成有厚度的波带。
- 背景网格可用 `mod + step` 快速生成，不需要纹理。

### 局限

- 没有抗锯齿和 tonemapping，高亮区域可能随分辨率产生过曝或锯齿。
- 效果是纯 2D 数学图案，没有真实波动或透视。

### 二次复查记录

这条应放进“极简 2D 信号图案：网格背景、正弦位移与反距离发光”章节。背景部分用 `mod + step` 生成红蓝棋盘/网格，`mix(uv.x*COLOR1, uv.y*COLOR2, c1*c2)` 让格子同时带坐标渐变，而不是单纯平铺色块。

波带部分只有一个核心技巧：把 uv 映射到中心空间后，循环 10 次累加不同相位的 `sin(uv.x+i/7.+iTime)` 到 `uv.y`，再用 `abs(1/(150*uv.y))` 把“离 y=0 越近越亮”转成发光线。每层用粉紫色比例叠加，单条线被多次相位扰动拉成较厚光带。

教学上它很适合作为短代码发光线的例子。要同时指出它没有 `fwidth`、没有 tonemap，高亮依赖 `1/abs(distance)`，所以容易过曝或分辨率敏感；但作为理解反距离亮线、正弦扰动和背景网格的最小样例很清楚。

### 质量审计记录

审计结论：这是一个极简 2D 信号图案案例，源码没有明确统一许可证。它适合放在基础 shaping/短代码发光线章节，用来讲 `mod + step` 网格和 `1/abs(distance)` 发光线。

教学拆解应先讲背景网格：`BLOCK_WIDTH`、`mod` 和 `step` 生成红蓝坐标渐变棋盘。波带部分再讲循环中不断把相位不同的正弦扰动加到 `uv.y`，最后用 `abs(1/(150*uv.y))` 让靠近零线的位置爆亮。这个结构非常直接，适合初学者理解距离到线和亮度的关系。

质量边界：没有 `fwidth`、tonemap 或真实波动模型，高亮对分辨率和参数敏感。手册中应把它与 Plasma Waves 对照：本条讲最小技巧，Plasma Waves 讲完整线束层级。
