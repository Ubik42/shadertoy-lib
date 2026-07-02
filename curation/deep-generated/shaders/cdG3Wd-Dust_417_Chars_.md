# Dust [417 Chars]

```yaml
id: cdG3Wd
name: Dust [417 Chars]
author: Xor
source_url: https://www.shadertoy.com/view/cdG3Wd
local_folder: assets/love-top-1000/000294-cdG3Wd-Dust_417_Chars_
render_sample: artifacts/render-samples/cdG3Wd-Dust_417_Chars_.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是高反差、带强噪点和色散的黑白场景，像从阴影里看一片废墟、室内空间或低清摄影。画面左侧过曝，右侧压黑，细小彩色像素和抖动让它有“尘埃/胶片/体积光”的粗粝质感。

## 代码理解

这个 shader 的重点是极限压缩。Common 定义了旋转矩阵宏 `R`、缩写版 `mainImage` 宏 `M` 和贴图读取宏 `T`。Image pass 只负责把 Buffer A 的结果输出出来，真正的体积效果在 Buffer A。

Buffer A 用很短的代码做 raymarch。它从相机位置和方向出发，外层循环约 100 步；内层用逐级缩小的尺度 `i *= .4` 和 `mod`/`abs` 构造重复盒子距离场。第一次循环时会从 `iChannel1` 的噪声里取一个随机值，把采样点拉向相机，用来制造尘埃分布；后续每步累加距离/亮度。最后还把通道错位，形成轻微色差。

## 重写简介

一个把体积光、重复盒分形、随机尘埃采样和色散压缩进极短代码的 shader。Buffer A 负责在重复盒距离场中 raymarch 并累积尘埃亮度，Image pass 只是显示反馈结果，因此画面像一张高噪点的体积光废墟照片。

## 可复用技巧

- 在极简 shader 里，宏可以把 `mainImage`、resolution、texture sample 全部缩成短符号。
- 用 `mod` 和 `abs` 重复折叠空间，可以用很少代码生成复杂建筑/盒体结构。
- 第一次 march 中用随机贴图把点拉回相机方向，是一种低成本的尘埃体积分布技巧。
- 反馈 buffer 可以承接主要渲染结果，Image pass 只做显示和轻量后处理。

## 局限

- 为了字符数牺牲了可读性，很多变量语义只能靠执行路径和注释反推。
- 画面是高度风格化的噪声/体积光，不适合需要稳定几何语义的场景。
- 本地截图有强烈低清颗粒感，这是作品风格的一部分，不是渲染错误。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 Top 200、musicstream 缺口、Buffer A feedback 和 417 字符 code-golf 技术价值；需要区分音频缺口与核心渲染资源。
- Pass / 状态结构：Common 用宏缩短 `mainImage`、resolution 和 texture 读取；Buffer A 是主体，读取自身 feedback 和 ch1 噪声纹理，在重复盒分形场中做短代码 raymarch、尘埃采样、亮度累积和色差；Image pass 只显示 Buffer A，musicstream 挂在 Image ch1 但源码没有读取。
- 资源判断：没有模型资源；ch1 是 2D 噪声纹理，ch0 是 feedback buffer。SoundCloud musicstream 是伴随音乐，不参与当前 GLSL 计算。
- 当前预览问题：截图可作为风格样本；由于是 code-golf 和 feedback 结构，短 settle 下噪声/颗粒会更明显，但这不等于渲染失败。
- 后续排查动作：拆“code-golf 宏压缩模式”“重复盒分形体积感”“噪声贴图拉回相机方向制造 dust”三个条目；预览端可增加多帧累积对比。
