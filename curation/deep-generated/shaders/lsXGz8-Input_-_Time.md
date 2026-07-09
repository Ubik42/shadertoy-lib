# Input - Time

```yaml
id: lsXGz8
name: Input - Time
author: iq
source_url: https://www.shadertoy.com/view/lsXGz8
local_folder: assets/love-top-1000/000129-lsXGz8-Input_-_Time
thumbnail: assets/love-top-1000/000129-lsXGz8-Input_-_Time/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_input_time_watch_restricted_deep
draft_source: manual_code_visual_review
```

## 视觉判断

缩略图是一只简洁的模拟钟表：白色背景、浅灰表盘、黑色刻度、黑色时针和分针、红色秒针，并有轻微阴影和抖动颗粒。它不是三维场景，也不是音频响应，而是 ShaderToy `iDate` 时间输入的教学示例。

这个 shader 的学习价值在于它区分了两种时间：`iTime` 是 shader 从启动到当前的运行时间，而 `iDate.w` 是一天中的真实秒数。钟表必须用真实时间，不能只用 `iTime`，否则页面刷新后就不是当前时间。

它适合放在“ShaderToy 输入 uniform”基础章节，和 `Input - Mouse`、keyboard、sound 等案例并列。

## 代码理解

源码开头有 iq 的教育用途限制说明，并列出其它输入教程。核心几何工具是 `sdLine` 和 `line`：`sdLine` 计算点到线段距离，`line` 用 `smoothstep` 和 `fwidth` 把距离变成抗锯齿线条，并支持颜色 alpha 混合。

时间读取在主函数开头：

```glsl
float mils = fract(iDate.w);
float secs = mod(floor(iDate.w), 60.0);
float mins = mod(floor(iDate.w/60.0), 60.0);
float hors = mod(floor(iDate.w/3600.0), 24.0);
secs += smoothstep(0.9, 1.0, mils);
```

`iDate.w` 的小数部分是当前秒内进度，整数部分拆成秒、分、时。`secs += smoothstep(...)` 让秒针在每秒末尾有一点平滑推进，而不是完全离散跳变。

坐标用 `min(iResolution.y,iResolution.x)` 做 aspect-corrected 归一化，`r=length(uv)` 是表盘半径，`a=atan(uv.y,uv.x)+pi` 是角度。表盘边缘用 `r-0.94` 和 `smoothstep` 画出浅灰圆面与外圈阴影。

刻度通过角度重复生成：

```glsl
f = abs(2.0*fract(0.5 + a*60.0/kTau)-1.0);
g = 1.0 - smoothstep(... a*12.0/kTau ...);
```

60 等分生成分钟刻度，12 等分的 `g` 会加粗整点刻度。再用半径范围限制它只出现在表盘外圈。

三根指针都用同一个模式：

```glsl
dir = vec2(sin(kTau*value/period), cos(kTau*value/period));
line(col, -dir*back, dir*front, uv, width, color);
```

秒针是红色且较细，分针和时针是黑色更粗。每根指针先画带偏移的半透明黑色阴影，再画本体，因此缩略图有轻微浮起感。中心圆同样用半径差和 `smoothstep` 画出按钮和描边。

最后 `hash3` 给颜色加 `1/255` 级别的噪声，减少纯色背景的 banding。

## 重写简介

一个用 ShaderToy `iDate.w` 绘制真实模拟钟表的输入教程。它把一天中的秒数拆成毫秒、秒、分、时，再把这些时间值映射到圆周角度；分钟刻度和整点刻度由角度重复函数生成，时针/分针/秒针由点到线段距离函数绘制，并用 `fwidth` 抗锯齿。它展示了真实时间输入、2D 极坐标和基础 UI 阴影如何结合。

在学习地图里，它是理解 `iDate` 的核心例子：当 shader 需要真实日期、时钟或日夜状态时，应使用 `iDate`，而不是只用 `iTime`。

## 教学拆解

建议按五步读：

1. 先读 `iDate.w` 拆秒、分、时的代码。
2. 再读角度刻度生成。60 份和 12 份来自同一个 `fract` 周期函数。
3. 再读 `sdLine` / `line`。指针本质上是有抗锯齿宽度的线段。
4. 再读指针方向 `sin/cos(kTau*value/period)`。时间值如何变成角度在这里完成。
5. 最后读阴影、中心圆和 dithering。它们把教学几何变成干净表盘。

练习时可以改成 24 小时表盘、数字倒计时或太阳角度指示器，重点是保持 `iDate` 与 `iTime` 的语义区别。

## 可复用技巧

- `iDate.w` 适合真实时间，`iTime` 适合相对运行时间。
- 周期刻度可以用角度 `fract` 重复生成，不需要循环画 60 条线。
- `fwidth` 能让线段和刻度在不同分辨率下保持清晰。
- 先画偏移阴影再画本体，是 2D UI 增加层次的低成本方法。

## 局限

- 作者源码声明为教育用途限制，不适合作为自由复用代码直接搬运。
- 时针只使用整小时 `hors/12`，没有把分钟折算进小时角度，严格钟表可继续改进。
- 它是输入 uniform 教程，不是完整 UI 组件库。

## 二次复查记录

### 学习定位

这个 shader 应该放在“Shadertoy 输入 uniform / iDate 真实时间”这一类。它最重要的学习点是区分 `iTime` 和 `iDate.w`：运行时动画用 `iTime`，真实时钟和日期语义要用 `iDate`。

### 源码确认

源码从 `iDate.w` 拆出 `mils`、`secs`、`mins` 和 `hors`。`secs += smoothstep(0.9,1.0,mils)` 给秒针一个接近每秒末尾的平滑推进。表盘刻度由极角 `a` 的 `fract` 周期生成，60 份和 12 份共用角度重复逻辑，只是整点刻度更粗。

`sdLine` 计算点到线段距离，`line` 用 `fwidth` 抗锯齿，并支持 alpha 混色。秒针、分针、时针都用 `sin/cos(kTau*value/period)` 转成方向，再画阴影和本体。最后 `hash3` 加 1/255 级别噪声减少纯色 banding。

### 和相邻案例的区别

它和 `Input - Keyboard` 都是输入教程，但这里演示的是时间 uniform，而不是 texture 输入。它也不同于纯时钟 UI 作品，因为重点在输入语义和最小绘制方法。

### 学习建议

复用时可以改成倒计时、日夜周期或真实日期状态，但要保留 `iDate` 与 `iTime` 的分工。若要做严格钟表，时针应加入分钟和秒的小数贡献。

## 质量审计记录

审计结论：这是 Shadertoy `iDate` 真实时间输入的基础教程，应放在 systems.shader-app-game-ui / input uniforms time 节点。它的价值不是钟表 UI 本身，而是明确区分 `iTime` 的运行时长和 `iDate.w` 的现实一天秒数。

教学拆解应先从时间语义开始：`iDate.w` 拆出毫秒、秒、分、时，秒针用小数部分做轻微平滑；极坐标 `atan/length` 负责表盘，60 份分钟刻度和 12 份整点刻度都来自角度 `fract` 重复；`sdLine/line` 用 `fwidth` 抗锯齿绘制三根指针与阴影；最后用微小 hash 噪声减少纯色 banding。它适合做倒计时、真实日期状态、日夜周期等输入示例的起点。

质量边界：作者源码声明为教育用途限制；严格钟表还应把分钟贡献加到时针角度。手册中应把它和 Mouse/Keyboard/Sound 输入教程并列，而不是归到普通 2D 图形。
