# Smooth Noise Contours

```yaml
id: ldscWH
name: Smooth Noise Contours
author: Shane
source_url: https://www.shadertoy.com/view/ldscWH
local_folder: assets/love-top-1000/000184-ldscWH-Smooth_Noise_Contours
render_sample: artifacts/render-samples/ldscWH-Smooth_Noise_Contours.png
deep_status: reviewed_visual_and_code
```

## 简介

一个单 pass 的抗锯齿噪声等高线 shader。它不是靠多重采样硬堆画质，而是用 `fwidth` 构造 smooth fract / smooth floor，让量化噪声的分界线自然变软，再叠加偏移采样形成线条高光和纸片感。

## 视觉理解

截图是一张橙红、暗红和蓝灰色组成的程序化等高线图。大块 smooth noise 区域被黑色和蓝灰色线条切分，边缘带轻微高光，看起来像抗锯齿后的地形等高线、纸板切片或抽象地图。

画面没有时间反馈和外部纹理依赖，单帧就能代表主要效果。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass。作者的目标是不用超采样也得到接近抗锯齿的 contour line。关键函数是 `sFract`：它用 `fwidth(x)` 估计屏幕空间变化宽度，再把普通 `fract` 变成边界平滑的 fractional value；`sFloor` 则由 `x - sFract(x)` 得到平滑 floor。

噪声部分使用 `hash33`、`r2` 和 `tetraNoise` 生成类似 simplex 的三维噪声。`func` 把噪声值做轻微量化/锥形处理，`mainImage` 在原点周围取四个偏移采样，用差值推导边缘和高光，再通过 `rotHue` 和多段混色得到当前的暖色等高线外观。

### 教学拆解建议

- 标签建议：fwidth、smooth fract、smooth floor、contour AA、程序等高线、Shane noise。
- 手册中可补一个 `fract` 跳变与 `sFract` 平滑边界的曲线图。
- 应与 raymarch cone AA 区分：本条过滤的是 2D/函数域 discontinuity。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：Hash、随机、噪声与 fBM、Bloom、景深、运动模糊、色调映射与风格化后期。难度 3，定位：教程样本。

学习说明：

一个单 pass 的抗锯齿噪声等高线 shader。它不是靠多重采样硬堆画质，而是用 `fwidth` 构造 smooth fract / smooth floor，让量化噪声的分界线自然变软，再叠加偏移采样形成线条高光和纸片感。

学习要点：
- fwidth 可以用来给程序化阶梯、fract、floor、grid line 做屏幕空间抗锯齿。
- 等高线效果应把“噪声值生成”和“值域量化/线条提取”分开写，便于替换噪声源。
- 用几次邻域采样估计边缘高光，成本比完整法线/光照低。
- 颜色映射可放在最后，先保证 contour mask 本身稳定。

练习方向：
- 第一阶段先制造未过滤问题。用普通 `fract`/`floor` 对连续噪声值做分层等高线，改变缩放、旋转和时间，观察边界锯齿、闪烁、台阶 alias 和远景线条消失；把这些问题截图作为 `fwidth` 过滤前的基线。
- 第二阶段实现 `sFract`。用 `fwidth(x)` 估计当前像素 footprint，在 0/1 跳变附近做平滑过渡，并单独显示 footprint 大小、平滑区域和原始 fractional value；学习重点是导数告诉 shader “一个像素覆盖了多宽的函数区间”。
- 第三阶段构造 `sFloor = x - sFract`。用平滑后的 fractional value 得到平滑量化层级，对比普通 floor、smooth floor、硬阈值线条三种版本；观察边缘宽度和层级稳定性如何随屏幕尺度自动变化。
- 第四阶段把算法拆成四个 debug 视图：噪声生成、值域量化、contour mask、最终颜色映射。这样能明确问题是来自噪声频率、量化阈值、AA 宽度还是调色。
- 第五阶段加入纸片切层感。用四个邻域采样提取暗边/高光，单独显示 edge darkening、blue highlight 和 base bands；学习如何用低成本邻域差分模拟层叠纸板的方向性光照。
- 第六阶段做极端缩放测试。把画面缩到很小、放到很大、快速移动和非均匀拉伸，记录导数 AA 稳定区间；这篇适合说明 `fwidth` 强大但并不等于任何情况下完美抗锯齿。
- 第七阶段替换噪声源。用 value noise、simplex-like noise、图像灰度、距离场值分别作为输入，保持 contour 逻辑不变；强调该技巧的核心是过滤函数域 discontinuity，而不是某一种噪声本身。
- 最后在手册中和 raymarch cone AA 区分：本条解决 2D/程序函数的阶梯、fract、floor、grid line 过滤，不直接解决三维表面求交 aliasing 或几何轮廓采样不足。

### 学习拆解与前端展示补充

- 学习入口应放在“函数域断点过滤”而不是“噪声图案”。这篇的重点不是生成一张好看的 noise contour，而是说明 `fract/floor` 这种不连续函数在屏幕像素 footprint 内会如何闪烁，以及 `fwidth` 如何把跳变区域变成可控宽度的软边。
- 前端适合做一组曲线/条带对照：普通 `fract`、`sFract`、普通 `floor`、`sFloor`、最终 contour mask。每个视图旁边显示当前像素的 `fwidth(x)`，让学习者看到 AA 宽度会跟随缩放和旋转自动变化。
- 管线拆解建议按 `tetraNoise -> 值域量化 -> contour line -> 邻域高光 -> palette` 展示。这样能把“噪声负责连续高度”“smooth floor 负责分层”“邻域采样负责纸片切边”分开，不会把所有视觉结果都笼统归因于噪声。
- 可交互参数建议包括噪声缩放、band 数量、AA multiplier、邻域采样偏移、暗线强度、蓝灰高光强度和色相旋转。最有教学价值的开关是“一键退回普通 fract/floor”，因为对比后锯齿和闪烁会非常直观。
- 前端展示建议：详情页增加“AA 对照”标签页，默认显示最终图；切到教学模式后用 2x3 小图展示 raw fract、smooth fract、raw floor、smooth floor、contour mask、final color，并提供缩放滑杆观察导数过滤的稳定区间。

## 其他信息

### 可复用技巧

- `fwidth` 可以用来给程序化阶梯、fract、floor、grid line 做屏幕空间抗锯齿。
- 等高线效果应把“噪声值生成”和“值域量化/线条提取”分开写，便于替换噪声源。
- 用几次邻域采样估计边缘高光，成本比完整法线/光照低。
- 颜色映射可放在最后，先保证 contour mask 本身稳定。

### 局限

- 抗锯齿质量依赖导数函数，极端缩放或非标准渲染管线下可能变化。
- 它是视觉化等高线，不是带真实高度单位的地形数据。
- 大部分技巧服务于 2D 程序纹理，不能直接解决 3D raymarch 表面的 aliasing。

### 二次复查记录

这条应放进“程序纹理的屏幕空间抗锯齿”章节。`sFract` 是核心：它把普通 `fract(x)` 包装成带导数宽度的平滑版本，用 `fwidth(x)` 得到当前像素内 `x` 的变化量，再在接近 0/1 边界处压平跳变。`sFloor(x)=x-sFract(x,1)` 由此得到平滑量化层级。

噪声部分使用 tetrahedral/simplex-like 3D noise，并在 `func` 中把噪声值转换成有限数量的 palette band。由于 band 的边界已经通过 smooth fract/floor 过滤，后续叠黑色边线和高光时不会像普通 `floor/fract` 那样产生强烈 jaggy。`mainImage` 额外对 `func(u±e)` 做邻域采样，提取边缘强度，让等高线有纸板切片或压痕感。

教学中应把它和普通“先生成噪声再 smoothstep 画线”的做法区分开：这里是在生成离散层级时就考虑像素 footprint。这个方法适合 grid、contour、stripe、cell band 等程序图案，是 shader 里最实用的 anti-aliasing 思路之一。

### 质量审计记录

审计结论：这篇应归入 fwidth-based contour anti-aliasing / smooth fract-floor quantization / procedural 2D bands。它是函数域 discontinuity 的屏幕空间过滤案例，不是真实地形等高线系统。

教学手册中建议把 `sFract` 当主角：普通 `fract` 在 0/1 边界跳变，`sFract(x,sm)` 用 `fwidth(x)` 估计当前像素 footprint，并在边界附近把 fractional value 压成平滑过渡；`sFloor=x-sFract` 因此得到平滑量化层级。`func` 先生成 tetra/simplex-like noise，再量化到有限 palette band；`mainImage` 取四个邻域采样提取暗边和蓝色高光，让抽象等高线有纸板切片感。

质量边界：源码未见整体明确许可证，代码注释中包含 Hoskins hash 的 Creative Commons Attribution-ShareAlike 4.0 说明和多个参考来源。`sFract` 作者也提示未经充分测试；它依赖 GPU 导数和屏幕尺度，极端缩放、动态分支或非标准渲染路径下可能不稳定。
