# Umbrellar

```yaml
id: 4t2SRh
name: Umbrellar
author: candycat
source_url: https://www.shadertoy.com/view/4t2SRh
local_folder: assets/love-top-1000/000161-4t2SRh-Umbrellar
render_sample: artifacts/render-samples/4t2SRh-Umbrellar.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一把扁平插画风的雨伞。背景是浅暖色，伞面为青绿色，带黄色波纹条纹，下面有细长伞柄和弯钩。

## 代码理解

单 Image pass，完全是 2D SDF 插画。基础函数包括圆、椭圆、线段距离，以及 union/difference/intersection 三种布尔操作。`render(d,color,stroke)` 用 `fwidth(d)` 做抗锯齿，并可绘制深色描边。

伞面由两个椭圆相交得到：一个控制上部弧形，一个控制下边界，结果形成半圆伞盖。`layer1` 使用青绿色，并带描边。

条纹层在循环中绘制 10 条黄色带。代码先构造 `sinuv`，让 y 坐标随 x 的高频正弦轻微波动。每条带用两个椭圆做 difference 得到环形条，再与伞面 `b` 相交。`t=mod(iTime+0.3*i,3.0)*0.2` 让条纹随时间移动，形成伞面波纹动画。

伞柄由圆环差集、竖直线段和小圆端点 union 组成。最后背景用位置和 vignette 生成暖色渐变，按 layer alpha 依次混合手柄、伞面和条纹，并做 gamma 校正。

## 重写简介

一个 2D SDF 雨伞插画。它用椭圆相交做伞盖、椭圆差集做动态波纹条、线段和圆环做伞柄，最后用 fwidth 保持干净抗锯齿。

## 可复用技巧

- 复杂扁平插画可以拆成 SDF 图层，再按 alpha 从后往前混合。
- 对坐标做轻微正弦扰动，可以让规则条纹变得柔和、手绘。
- `fwidth` 描边函数能让 2D SDF 在不同分辨率下保持边缘稳定。

## 局限

- 只是正交 2D 插画，没有真实伞面厚度、阴影或材质。
- 条纹动画是装饰性位移，不模拟布料或雨水。

## 二次复查记录

这条应放进“2D SDF 插画：图层、布尔形状与 fwidth 描边”章节。它是很清楚的扁平插画案例：用椭圆相交形成伞盖，用线段、圆环差集和小圆端点构造手柄，再按图层 alpha 从后到前混合，完全不依赖纹理。

条纹层的做法适合教学。`sinuv` 对 y 坐标加入随 x 变化的正弦扰动，让条纹不像机械椭圆；循环 10 次用两个椭圆做差得到环状带，再与伞面范围相交。`mod(iTime+0.3*i,3.0)` 让每条带错相移动，形成轻微波纹动画。

`render(d,color,stroke)` 负责把 signed distance 转成抗锯齿颜色，`fwidth(d)` 同时服务边缘和描边宽度。手册中可把它作为“2D SDF 图层系统”的入门案例：先组合形状，再做描边，最后做背景渐变和 gamma。

## 后续复查重点

- 标签建议：2D SDF illustration、umbrella、ellipse boolean、fwidth stroke、animated stripes、layer compositing。
- 手册中建议列出伞面、条纹、伞柄三套 SDF 构造。
- 可和文字/logo SDF 对比：本条强调插画图层，TextCandy 强调时间轴和材质。

## 质量审计记录

审计结论：这是一个干净的 2D SDF 插画教程案例，源码没有明确统一许可证。它适合放在基础 shaping/插画图层章节，展示如何用少量布尔形状完成可读插画。

教学拆解应按图层讲：两个椭圆相交得到伞盖，椭圆差集与伞盖相交得到动态条纹，线段、圆环差集和圆端点构成伞柄。`render(d,color,stroke)` 用 `fwidth` 统一处理抗锯齿和描边，是本条最值得复用的函数。

质量边界：这是正交 2D 插画，没有布料厚度、真实阴影或雨水模拟。手册中应把它和 TextCandy、Waves 一起作为 2D SDF/信号图案的渐进学习材料。
