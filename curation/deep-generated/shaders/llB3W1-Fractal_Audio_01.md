# Fractal Audio 01

```yaml
id: llB3W1
name: Fractal Audio 01
author: relampago2048
source_url: https://www.shadertoy.com/view/llB3W1
local_folder: assets/love-top-1000/000114-llB3W1-Fractal_Audio_01
thumbnail: assets/love-top-1000/000114-llB3W1-Fractal_Audio_01/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_mic_julia_audio_reactive_deep
draft_source: manual_code_visual_review
```

## 视觉判断

画面是一个黑底的音频反应式 Julia 分形。中心有近似黑色空洞，周围是蓝紫色裂边、绿色环线和细碎噪点般的逃逸边界。缩略图里最明显的不是普通 Mandelbrot 的单个主体，而是由多个 Julia 结果叠加出来的镜像结构：中央大洞、上下小洞和两侧弧形亮线一起形成像声场图谱一样的构图。

它的动态重点来自麦克风输入。音量或频谱变化不是简单控制亮度，而是进入 Julia seed 参数和径向纹理调制路径，因此声音会改变分形边界的形态、局部颜色强度和环状纹理。学习时要把它看成“音频驱动参数空间”的例子，而不是只看作分形着色。

这个 shader 适合放在“音频输入驱动分形形体”章节。它展示了一个很小的思路：只要把音频纹理采样值接到分形迭代常数上，静态数学图形就会变成对声音敏感的形态系统。

依赖输入：`iChannel0` 是 `mic`，原始资源是 `/presets/mic.png`。没有实时麦克风时，本地预览通常只能看到默认或静态输入下的形态。

## 代码理解

核心函数 `fractal(vec2 p, vec2 point)` 做逃逸时间迭代。`point` 先被映射到一个小偏移 `so`，再加到固定 seed 上：

```glsl
vec2 so = (-1.0 + 2.0 * point) * 0.4;
vec2 seed = vec2(0.098386255 + so.x, 0.6387662 + so.y);
```

迭代体不是最常见的二次 Julia，而是先计算 `p^2`，再和原始 `r` 相乘，相当于复数形式里接近 `p = p^3 + seed` 的三次 Julia 迭代：

```glsl
vec2 r = p;
p = vec2(p.x * p.x - p.y * p.y, 2.0* p.x * p.y);
p = vec2(p.x * r.x - p.y * r.y + seed.x,
         r.x * p.y + p.x * r.y + seed.y);
```

如果 `length(p)>2.0`，函数返回逃逸所需迭代次数；如果 150 次都没有逃逸，则返回 0。这个整数再进入 `color(int i)`，用多个不同频率的 `sin` 映射成蓝、绿、紫等颜色。

音频路径有两层。第一层是 `sampleMusicA()`，它固定采样麦克风纹理的两个位置，平均后得到 `pulse`：

```glsl
float pulse = 0.5 + sampleMusicA() * 1.8;
```

`pulse` 被塞进三个 Julia seed 的 y 分量，所以声音会改变分形常数，进而改变逃逸边界。第二层是径向采样：

```glsl
vec4 t3 = texture(iChannel0, vec2(length(position)/2.0, 0.1));
```

这里用屏幕点到中心的距离作为音频纹理 x 坐标，把一维音频数据映射成同心半径上的调制值。最后的混合很激进：

```glsl
salida = fract01 / t3 + fract01 * t3 + vec4(invFract,0.6) + vec4(fract4,0.3);
```

同一个分形颜色既除以音频纹理又乘以音频纹理，形成暗部被拉开、亮部被强化的高对比外观。`invFract` 使用翻转坐标，`fract4` 使用缩放坐标，它们和主分形叠加，制造出中心附近的多瓣结构。

## 重写简介

一个麦克风驱动的三次 Julia 分形。它把实时音频采样值接入 Julia seed，让声音改变分形拓扑；又用半径采样音频纹理，把声音映射成环状强度调制。最终画面由原始坐标、翻转坐标和缩放坐标下的三层 Julia 结果叠加而成，因此既有逃逸分形边缘，又有声波图谱式的圆环。

在学习地图里，它可以作为“音频不是只能控制颜色，也能控制数学参数”的入门案例。它的代码短，但能说明音频纹理、分形迭代、坐标镜像和高对比混合四件事如何组合。

## 教学拆解

建议按五步读：

1. 先读 `fractal`。确认它是逃逸时间法，返回的是迭代次数。
2. 再读三次 Julia 的复数乘法。理解为什么 seed 变化会改变整体形态。
3. 再读 `sampleMusicA` 和 `pulse`。这是麦克风输入进入形体参数的入口。
4. 再读 `t3` 的径向音频采样。它把一维声音数据转成同心圆调制。
5. 最后读 `salida` 混合。除法、乘法和多层分形叠加共同制造强烈光边。

练习时可以先把 `pulse` 固定为常数，观察静态 Julia；再恢复音频输入，看形体如何被声音推开；最后只保留 `fract01 * t3` 或 `fract01 / t3`，比较两种音频调制的视觉差别。

## 可复用技巧

- 音频输入可以驱动分形 seed，而不只是驱动亮度。
- 用 `length(position)` 采样音频纹理，可以快速得到环状音频反应结构。
- 同一分形在翻转坐标、缩放坐标和原始坐标下叠加，能形成更复杂的主体。
- 逃逸迭代次数配合正弦调色，是低成本生成电光边缘的常见方法。

## 局限

- 麦克风输入缺失时，本地画面不能代表真实互动状态。
- 150 次迭代在高分辨率下有一定成本，且没有自适应提前优化。
- `fract01 / t3` 对接近 0 的音频值很敏感，容易造成过曝或不稳定亮度。
- 声音采样位置是手工固定的，不是完整频谱分析或节拍检测。
