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

## 视觉判断

截图是一张橙红、暗红和蓝灰色组成的程序化等高线图。大块 smooth noise 区域被黑色和蓝灰色线条切分，边缘带轻微高光，看起来像抗锯齿后的地形等高线、纸板切片或抽象地图。

画面没有时间反馈和外部纹理依赖，单帧就能代表主要效果。

## 代码理解

单 Image pass。作者的目标是不用超采样也得到接近抗锯齿的 contour line。关键函数是 `sFract`：它用 `fwidth(x)` 估计屏幕空间变化宽度，再把普通 `fract` 变成边界平滑的 fractional value；`sFloor` 则由 `x - sFract(x)` 得到平滑 floor。

噪声部分使用 `hash33`、`r2` 和 `tetraNoise` 生成类似 simplex 的三维噪声。`func` 把噪声值做轻微量化/锥形处理，`mainImage` 在原点周围取四个偏移采样，用差值推导边缘和高光，再通过 `rotHue` 和多段混色得到当前的暖色等高线外观。

## 重写简介

一个单 pass 的抗锯齿噪声等高线 shader。它不是靠多重采样硬堆画质，而是用 `fwidth` 构造 smooth fract / smooth floor，让量化噪声的分界线自然变软，再叠加偏移采样形成线条高光和纸片感。

## 可复用技巧

- `fwidth` 可以用来给程序化阶梯、fract、floor、grid line 做屏幕空间抗锯齿。
- 等高线效果应把“噪声值生成”和“值域量化/线条提取”分开写，便于替换噪声源。
- 用几次邻域采样估计边缘高光，成本比完整法线/光照低。
- 颜色映射可放在最后，先保证 contour mask 本身稳定。

## 局限

- 抗锯齿质量依赖导数函数，极端缩放或非标准渲染管线下可能变化。
- 它是视觉化等高线，不是带真实高度单位的地形数据。
- 大部分技巧服务于 2D 程序纹理，不能直接解决 3D raymarch 表面的 aliasing。

## 二次复查记录

这条应放进“程序纹理的屏幕空间抗锯齿”章节。`sFract` 是核心：它把普通 `fract(x)` 包装成带导数宽度的平滑版本，用 `fwidth(x)` 得到当前像素内 `x` 的变化量，再在接近 0/1 边界处压平跳变。`sFloor(x)=x-sFract(x,1)` 由此得到平滑量化层级。

噪声部分使用 tetrahedral/simplex-like 3D noise，并在 `func` 中把噪声值转换成有限数量的 palette band。由于 band 的边界已经通过 smooth fract/floor 过滤，后续叠黑色边线和高光时不会像普通 `floor/fract` 那样产生强烈 jaggy。`mainImage` 额外对 `func(u±e)` 做邻域采样，提取边缘强度，让等高线有纸板切片或压痕感。

教学中应把它和普通“先生成噪声再 smoothstep 画线”的做法区分开：这里是在生成离散层级时就考虑像素 footprint。这个方法适合 grid、contour、stripe、cell band 等程序图案，是 shader 里最实用的 anti-aliasing 思路之一。

## 后续复查重点

- 标签建议：fwidth、smooth fract、smooth floor、contour AA、程序等高线、Shane noise。
- 手册中可补一个 `fract` 跳变与 `sFract` 平滑边界的曲线图。
- 应与 raymarch cone AA 区分：本条过滤的是 2D/函数域 discontinuity。

## 质量审计记录

审计结论：这篇应归入 fwidth-based contour anti-aliasing / smooth fract-floor quantization / procedural 2D bands。它是函数域 discontinuity 的屏幕空间过滤案例，不是真实地形等高线系统。

教学手册中建议把 `sFract` 当主角：普通 `fract` 在 0/1 边界跳变，`sFract(x,sm)` 用 `fwidth(x)` 估计当前像素 footprint，并在边界附近把 fractional value 压成平滑过渡；`sFloor=x-sFract` 因此得到平滑量化层级。`func` 先生成 tetra/simplex-like noise，再量化到有限 palette band；`mainImage` 取四个邻域采样提取暗边和蓝色高光，让抽象等高线有纸板切片感。

质量边界：源码未见整体明确许可证，代码注释中包含 Hoskins hash 的 Creative Commons Attribution-ShareAlike 4.0 说明和多个参考来源。`sFract` 作者也提示未经充分测试；它依赖 GPU 导数和屏幕尺度，极端缩放、动态分支或非标准渲染路径下可能不稳定。
