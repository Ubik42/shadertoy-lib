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

## 简介

一个 Fourier epicycle 方波/三角波构造示意 shader。它叠加奇次谐波圆周运动，用 `1/i` 半径形成方波、`1/i^2` 半径形成三角波，并把串联圆运动的末端轨迹延伸成右侧的波形曲线，展示方波近似与振铃。

## 视觉理解

截图是 Fourier/epicycle 风格的方波构造可视化。左侧有大圆和小圆/连杆，蓝色轨迹从圆周运动延伸到右侧，右边形成带 Gibbs 振铃的方波。红色线段和淡红虚线显示当前连接关系。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，短代码。`circle` 负责画一个半径为 `rr`、旋转由 `cc/ss` 决定的圆/半圆轨迹，同时返回不同通道用于线条和辅助部分。`ima` 是主图形构造：循环奇次谐波 `i=1,3,5...`，对每个谐波根据 `1/i` 得到方波 epicycle 半径，或根据 `1/i^2` 得到三角波半径，再用 `lerpy` 在二者之间过渡。

每个谐波都会把局部 `uv` 按圆周增量更新，相当于串联 epicycle；末尾根据最终位置画出向右传播的波形轨迹。`mainImage` 做 4 次轻量 motion blur 时间采样，让线条更柔。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：坐标系统、时间驱动与调色、Bloom、景深、运动模糊、色调映射与风格化后期。难度 2，定位：教程样本。

学习说明：

一个 Fourier epicycle 方波/三角波构造示意 shader。它叠加奇次谐波圆周运动，用 `1/i` 半径形成方波、`1/i^2` 半径形成三角波，并把串联圆运动的末端轨迹延伸成右侧的波形曲线，展示方波近似与振铃。

学习要点：
- Fourier series 可以用一串 epicycle 圆直观可视化。
- 奇次谐波半径 1/i 对应方波，1/i^2 对应三角波。
- 画教学动态图时，局部坐标逐步被每个谐波“消费/移动”很适合短代码表达。
- 少量 temporal sample 就能让线条演示更顺滑。

练习方向：
- 第一阶段用奇次谐波 `1/i` 半径串联 epicycle，逐个画出圆、连杆和当前端点轨迹。先只画 1、3、5 阶，让圆链关系足够可读。
- 第二阶段把谐波数量从 1、3、9、25 逐步提高，观察方波轮廓如何收敛以及边缘处 Gibbs 振铃如何保留。振铃不是绘制错误，而是有限级数特征。
- 第三阶段把半径改成 `1/i^2` 并在方波/三角波之间插值，记录频谱衰减改变波形尖锐度的过程。衰减越快，高频越少，波形越圆滑。
- 第四阶段把每个谐波的角速度、半径和端点坐标显示出来，并用同色连到右侧波形。这样能把抽象 Fourier 系数和屏幕上的圆半径建立一一对应。
- 第五阶段加入少量 temporal sample 或 motion trail，让连杆动画更平滑，同时保持当前数学状态可读。拖影只用于辅助连续感，不能遮住圆链结构。
- 第六阶段做静态频谱柱状图，把每个奇次谐波的振幅画出来，和左侧 epicycle 圆半径对应。频谱图能解释为什么方波需要更多高频，而三角波更容易平滑。
- 第七阶段和真实音频 oscillator 做概念区分：这里展示 Fourier series 的几何构造，不处理采样率、bandlimit、alias 或扬声器输出。它可以放在音频 shader 前的数学桥梁位置。
- 第八阶段把它归入数学/信号可视化，重点学习如何用 fragment shader 画出公式的构造过程，而不是追求复杂美术效果。

### 学习拆解与前端展示补充

- 增加 epicycle-chain inspector。逐个显示奇次谐波编号、角速度、半径、当前端点、连杆和下一个圆如何挂在前一个端点上。
- 做 waveform-convergence panel。用 1/3/9/25 阶对比右侧波形、方波边缘、Gibbs 振铃和有限级数误差。
- 建 square-vs-triangle spectrum lab。切换 `1/i` 与 `1/i^2` 半径衰减，显示 `lerpy` 插值、频谱柱状图和波形尖锐度变化。
- 做 teaching-animation controls。控制时间采样、motion trail、辅助虚线、圆链透明度和当前数学状态标注，保证动态图服务公式解释。
- 前端展示建议：提供 harmonic count slider、epicycle radius labels、square/triangle interpolation、Gibbs ringing annotation、spectrum bar chart、motion-blur toggle、license-unknown badge 和“Fourier 数学可视化非音频方波生成器”提示。

## 其他信息

### 可复用技巧

- Fourier series 可以用一串 epicycle 圆直观可视化。
- 奇次谐波半径 `1/i` 对应方波，`1/i^2` 对应三角波。
- 画教学动态图时，局部坐标逐步被每个谐波“消费/移动”很适合短代码表达。
- 少量 temporal sample 就能让线条演示更顺滑。

### 局限

- 这是数学演示，不是音频方波生成器。
- 谐波数量固定为 25，放大后仍能看到 Gibbs 现象和有限级数误差。
- 画面信息量高，后续可配独立说明图解释每个圆的意义。

### 二次复查记录

这篇适合放在“数学/信号可视化 shader”的章节。它不像多数 Shadertoy 那样追求材质或场景，而是在一个片元程序里把 Fourier 级数的构造过程画成动态教学图。对学习者来说，它的价值是说明 shader 可以直接作为讲解工具：左侧展示谐波 epicycle，右侧展示由末端轨迹扫出的波形。

`circle(uv, rr, cc, ss)` 负责画当前谐波圆和连接线，`ima(uv, th0)` 负责把所有奇次谐波串起来。循环中 `i=1,3,5...`，方波半径使用 `1/i`，三角波半径使用 `1/i^2`，`lerpy` 控制二者过渡。每处理一个谐波，局部坐标会减去该圆当前端点，相当于把下一个圆挂在上一个圆的末端。

右侧波形并不是单独用函数画出来，而是从 epicycle 最终端点延伸出去：圆周运动的 y 值被横向复制成一条随时间推进的轨迹。因为谐波数量有限，方波边缘附近会出现 Gibbs 振铃，这个“缺陷”反而是教学内容的一部分。

`mainImage()` 做 4 次时间采样 motion blur，让快速旋转的小圆和连杆不至于闪烁。手册中可以把它作为“如何把公式变成可读动画”的案例：公式层是奇次谐波，结构层是串联圆，表现层是线条、辅助虚线和 temporal smoothing。

### 质量审计记录

这篇应归入“数学/信号可视化”，不是音频方波生成器。它用 fragment shader 画出 Fourier epicycle 如何逐步构造方波和三角波，左侧是谐波圆链，右侧是端点轨迹形成的波形。

`ima()` 循环奇次谐波 `i=1,3,5...`，方波半径使用 `1/i`，三角波半径使用 `1/i^2`，`lerpy` 在二者之间过渡。每次调用 `circle()` 画当前谐波圆后，局部 `uv` 被当前端点偏移，相当于把下一个圆挂到上一个圆末端。

右侧波形来自最终 epicycle 端点的横向延展，因此有限谐波数量造成的 Gibbs 振铃会自然出现。`mainImage()` 的 4 次时间采样不是物理 motion blur，而是让小圆和连杆在动画中更平滑。

源码未发现标准许可声明。教材应把它作为“公式 -> 动画解释”的小型样本，适合放在噪声/波形/音频章节前的数学可视化支线。
