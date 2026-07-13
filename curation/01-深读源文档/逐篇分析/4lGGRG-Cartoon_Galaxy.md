# Cartoon Galaxy

```yaml
id: 4lGGRG
name: Cartoon Galaxy
author: iapafoto
source_url: https://www.shadertoy.com/view/4lGGRG
local_folder: assets/love-top-1000/000164-4lGGRG-Cartoon_Galaxy
render_sample: artifacts/render-samples/4lGGRG-Cartoon_Galaxy.png
deep_status: reviewed_visual_and_code
```

## 简介

一个可调参数的体积卡通星系。它用 slider buffer 存交互参数，用螺旋臂距离场和噪声 dust 做体积 raymarch，生成可旋转、可调厚度和模糊风格的星系盘。

## 视觉理解

截图是黑底上的卡通星系盘，中央黄色星核明亮，外侧蓝灰旋臂呈烟雾状。右上角可见四个 slider 控件，说明原作允许交互调整旋臂厚度、噪声比例、噪声量和视角旋转。

## 代码理解与教学拆解

### 当前代码阅读

两 pass。Buffer A 只做 slider 管理：`sliderVal` 默认存四个参数，`SLIDER_init` 从 self-feedback 的 `(0,0)` 像素恢复旧值，并在鼠标落入右上控件区域时更新对应 slider。`SLIDER_drawAll` 负责绘制四条竖向 slider，并把 slider 值写回首像素。

Image pass 读取 Buffer A 到 `sliderVal`，如果当前像素在 slider 区域则叠加 UI。星系主体基于 Duke 的 Dusty nebula 思路。`spiralArm` 在 xz 平面计算角度、半径、对数半径，用 `fract(.5*(a-lr*loop)/pi)` 形成螺旋臂距离，再用 `fbmdust` 从噪声纹理中扰动径向 blur。`dfGalaxy` 取两组互相旋转的 spiral arm 的最小距离。

主函数构造相机，先求 ray 与球体和薄盒的交区，只在星系体积内 march。循环最多 100 步，`map` 返回距离和 id；距离小于阈值时根据 `h-d` 计算局部密度，`computeColor` 按密度、半径和 id 给星核、边缘和尘埃上色，并用 alpha 累积。中心点光按距离平方衰减叠加，最后加背景 vignette 和 slider overlay。

### 教学拆解建议

- 标签建议：feedback slider、interactive shader、spiral galaxy、volume march、dust noise、alpha compositing。
- 手册中建议画出 Buffer A 状态回读与 Image pass 参数消费关系。
- 前端可标注“交互依赖 Buffer A feedback”，便于排查本地预览能力。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：Shader 内应用、小游戏、GUI 与文字系统、多 Pass 管线、反馈 Buffer 与时间累积、云、雾、烟与体积积分。难度 4，定位：核心样本。

学习说明：

一个可调参数的体积卡通星系。它用 slider buffer 存交互参数，用螺旋臂距离场和噪声 dust 做体积 raymarch，生成可旋转、可调厚度和模糊风格的星系盘。

学习要点：
- 简单 UI 状态可以存在 feedback buffer 的首像素，Image pass 再读取控制渲染参数，这是 Shadertoy 内建小工具界面的典型做法。
- 螺旋星系适合用角度减对数半径的周期函数生成旋臂距离，再用噪声 dust 扰动边缘，避免旋臂过于机械。
- 星系体积先求 ray 与包围球/薄盒的交区，再在有效区间内 march，能减少空域采样并保持盘面厚度可控。
- `computeColor` 按密度、半径和 id 区分星核、旋臂、尘埃和边缘色，说明体积效果也需要明确的分层调色。

练习方向：
- 第一阶段先做 Buffer A slider。把 4 个参数写入反馈纹理首像素，让 Image pass 读回并控制画面；同时在屏幕上显示默认值、鼠标拖动区域、当前参数值和 reset 状态。这个 UI 状态链路本身就是本案例的一半学习价值。
- 第二阶段实现螺旋臂距离场。用 `angle - log(radius) * loop` 或类似公式构造单条螺旋臂距离，再复制旋转得到双臂或多臂星系。单独输出臂距灰度图、臂 id 和半径衰减，确认螺旋结构不是普通圆形噪声。
- 第三阶段加入 dust noise 和体积边界。用包围球和薄盒求出有效 march 区间，只在星系盘体积内累积 alpha；分别调厚度、噪声比例、尘埃量和视角旋转，观察参数如何改变卡通星系的体积感。
- 第四阶段拆颜色层。给不同半径、密度和 id 写色板，分别输出星核、旋臂、尘埃、边缘雾和中心点光，再合成最终图。这样能看清卡通风格来自分层调色，而不是单个密度值直接映射颜色。
- 第五阶段测试交互降级。关闭 feedback slider 或模拟前端不能拖动的情况，使用 fallback 默认参数，并在文档中解释四个参数的来源和当前视觉状态。这样静态预览也能被理解，不会因为交互缺失变成黑盒。
- 最后写清定位：这是交互参数化的视觉星系体积，重点是 slider 状态、螺旋臂距离场、dust 扰动和 alpha 合成；不模拟真实星系动力学、物理散射或三维天体运动。前端应显示 Buffer A feedback 依赖。
- 增加 Buffer A 状态流图。显示默认 slider 值、反馈首像素、鼠标命中区域、写回值和 Image pass 读取值，完整解释交互参数链路。
- 做螺旋臂距离场 viewer。输出 angle、radius、log radius、arm distance、双臂合成、dust 扰动和最终 `dfGalaxy`，让星系结构可被分解。
- 建体积 march 区间调试。显示包围球交点、薄盒交点、有效 march 起止点、步数、密度和 alpha 累积曲线。
- 做颜色层剥离。星核、旋臂、尘埃、边缘雾、中心点光、背景 vignette 和 slider overlay 独立开关。
- 前端展示建议：提供 slider-feedback state diagram、spiral-arm field viewer、volume-interval debugger、galaxy-color layer peel、interaction fallback panel 和“视觉星系非天体物理模拟”提示。

## 其他信息

### 可复用技巧

- 简单 UI 状态可以存在 feedback buffer 的首像素，Image pass 再读取控制渲染参数。
- 螺旋星系适合用角度减对数半径的周期函数生成旋臂距离。
- 先求 ray 与包围球/薄盒交区，再在体积内 march，能减少空域采样。

### 局限

- slider 交互在本地截图中只显示默认值，没有系统验证鼠标拖动。
- 体积密度是视觉模型，不模拟真实星系动力学或物理散射。

### 二次复查记录

这条应放进“交互式体积场：参数 buffer、螺旋臂距离与 alpha 累积”章节。Buffer A 是完整教学点：`sliderVal` 默认存四个参数，`SLIDER_init` 从反馈首像素恢复状态，鼠标拖动时更新对应分量，Image pass 再从 `iChannel2` 读取这些参数控制星系厚度、噪声比例、噪声量和视角旋转。

星系主体由距离场和体积累积组成。`spiralArm` 用角度、半径和对数半径构造螺旋臂距离，`fbmdust` 给径向 blur 增加尘埃扰动，`dfGalaxy` 合并两组旋转的 spiral arm。`map` 用 slider 参数调节这些项，`computeColor` 再按密度、半径和 id 区分星核、旋臂和尘埃颜色。

渲染上它先求射线与包围球、薄盒的有效区间，只在星系体积内 march；命中密度后按 alpha 累积，并叠加中心点光。手册中应把它作为“可调体积效果”的案例：重点不是天体物理，而是怎样把 UI 状态、距离场、噪声尘埃和体积合成接起来。

### 质量审计记录

审计结论：这是 CC BY-NC-SA 3.0 授权的交互式体积星系案例。它的教学价值一半在 slider feedback buffer，一半在螺旋臂距离场与 alpha 累积体积渲染。

教学拆解应先讲 Buffer A：四个 slider 值写在反馈纹理首像素，并通过鼠标区域更新；Image pass 从 `iChannel2` 读回参数。星系本体再讲 `spiralArm` 的角度/对数半径周期公式、`fbmdust` 的尘埃扰动、`dfGalaxy` 两组旋臂合成，以及只在包围球/薄盒交区内 march 的优化。

质量边界：slider 交互依赖 feedback 能力；体积密度是美术模型，不是天体物理。前端预览如果不能拖动 slider，也仍应显示四个参数默认值和 UI 状态来源。
