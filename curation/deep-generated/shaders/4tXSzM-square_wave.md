# square wave

```yaml
id: 4tXSzM
name: square wave
author: mmalex
source_url: https://www.shadertoy.com/view/4tXSzM
local_folder: assets/love-top-1000/000303-4tXSzM-square_wave
render_sample: artifacts/render-samples/4tXSzM-square_wave.png
deep_status: reviewed_visual_and_code_fourier_epicycle_square_wave_visualization_quality
```

## 视觉判断

截图是 Fourier/epicycle 风格的方波构造可视化。左侧有大圆和小圆/连杆，蓝色轨迹从圆周运动延伸到右侧，右边形成带 Gibbs 振铃的方波。红色线段和淡红虚线显示当前连接关系。

## 代码理解

单 Image pass，短代码。`circle` 负责画一个半径为 `rr`、旋转由 `cc/ss` 决定的圆/半圆轨迹，同时返回不同通道用于线条和辅助部分。`ima` 是主图形构造：循环奇次谐波 `i=1,3,5...`，对每个谐波根据 `1/i` 得到方波 epicycle 半径，或根据 `1/i^2` 得到三角波半径，再用 `lerpy` 在二者之间过渡。

每个谐波都会把局部 `uv` 按圆周增量更新，相当于串联 epicycle；末尾根据最终位置画出向右传播的波形轨迹。`mainImage` 做 4 次轻量 motion blur 时间采样，让线条更柔。

## 重写简介

一个 Fourier epicycle 方波/三角波构造示意 shader。它叠加奇次谐波圆周运动，用 `1/i` 半径形成方波、`1/i^2` 半径形成三角波，并把串联圆运动的末端轨迹延伸成右侧的波形曲线，展示方波近似与振铃。

## 可复用技巧

- Fourier series 可以用一串 epicycle 圆直观可视化。
- 奇次谐波半径 `1/i` 对应方波，`1/i^2` 对应三角波。
- 画教学动态图时，局部坐标逐步被每个谐波“消费/移动”很适合短代码表达。
- 少量 temporal sample 就能让线条演示更顺滑。

## 局限

- 这是数学演示，不是音频方波生成器。
- 谐波数量固定为 25，放大后仍能看到 Gibbs 现象和有限级数误差。
- 画面信息量高，后续可配独立说明图解释每个圆的意义。

## 二次复查记录

这篇适合放在“数学/信号可视化 shader”的章节。它不像多数 Shadertoy 那样追求材质或场景，而是在一个片元程序里把 Fourier 级数的构造过程画成动态教学图。对学习者来说，它的价值是说明 shader 可以直接作为讲解工具：左侧展示谐波 epicycle，右侧展示由末端轨迹扫出的波形。

`circle(uv, rr, cc, ss)` 负责画当前谐波圆和连接线，`ima(uv, th0)` 负责把所有奇次谐波串起来。循环中 `i=1,3,5...`，方波半径使用 `1/i`，三角波半径使用 `1/i^2`，`lerpy` 控制二者过渡。每处理一个谐波，局部坐标会减去该圆当前端点，相当于把下一个圆挂在上一个圆的末端。

右侧波形并不是单独用函数画出来，而是从 epicycle 最终端点延伸出去：圆周运动的 y 值被横向复制成一条随时间推进的轨迹。因为谐波数量有限，方波边缘附近会出现 Gibbs 振铃，这个“缺陷”反而是教学内容的一部分。

`mainImage()` 做 4 次时间采样 motion blur，让快速旋转的小圆和连杆不至于闪烁。手册中可以把它作为“如何把公式变成可读动画”的案例：公式层是奇次谐波，结构层是串联圆，表现层是线条、辅助虚线和 temporal smoothing。

## 质量审计记录

这篇应归入“数学/信号可视化”，不是音频方波生成器。它用 fragment shader 画出 Fourier epicycle 如何逐步构造方波和三角波，左侧是谐波圆链，右侧是端点轨迹形成的波形。

`ima()` 循环奇次谐波 `i=1,3,5...`，方波半径使用 `1/i`，三角波半径使用 `1/i^2`，`lerpy` 在二者之间过渡。每次调用 `circle()` 画当前谐波圆后，局部 `uv` 被当前端点偏移，相当于把下一个圆挂到上一个圆末端。

右侧波形来自最终 epicycle 端点的横向延展，因此有限谐波数量造成的 Gibbs 振铃会自然出现。`mainImage()` 的 4 次时间采样不是物理 motion blur，而是让小圆和连杆在动画中更平滑。

源码未发现标准许可声明。教材应把它作为“公式 -> 动画解释”的小型样本，适合放在噪声/波形/音频章节前的数学可视化支线。
