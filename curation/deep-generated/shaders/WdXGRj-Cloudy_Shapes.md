# Cloudy Shapes

```yaml
id: WdXGRj
name: Cloudy Shapes
author: kaneta
source_url: https://www.shadertoy.com/view/WdXGRj
local_folder: assets/love-top-1000/000217-WdXGRj-Cloudy_Shapes
render_sample: artifacts/render-samples/WdXGRj-Cloudy_Shapes.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是蓝天中的一圈厚云，像被雕成环状的柔软体积。画面简单直接，边缘有体积噪声的毛糙，内部有蓝色环境光和黄白色太阳光。

## 代码理解

这是单 pass 体积 raymarch。开头实现 hash/noise/fbm，并注明 volume raycasting 参考 XT95、体积 march 参考 Shaderbits。`map` 把 fbm 密度和几个形状场混合：椭球、竖向体、torus，以及多个移动球体用 `smin` 平滑合并。`stepUp` 按时间在这些形状之间切换，所以云会从一种体积形态 morph 到另一种。

`cloudMarch` 固定走 `MAX_STEPS 48`，每步采样 density；命中密度后沿 light 方向再走 `SHADOW_STEPS 8` 估算遮光。颜色累积用 `sum.a` 作为剩余透射率，太阳光偏暖，来自上方的二次采样偏蓝。主函数设置绕场相机、jitter 起点、天空渐变和 sun dot。

## 重写简介

一个程序化体积云形态实验。它用 fbm 密度塑造球、竖向体、环和多 blob 混合体，并在体积 raymarch 中加入简化光照/阴影，让云团在蓝天中呈现可动画变形的厚度。

## 可复用技巧

- 体积云的 `map` 可以不是自然云场，也可以由 SDF 形状控制宏观轮廓。
- jitter 起点能减少固定步长的层状纹理。
- `sum.a` 作为剩余透射率，是前向体积累积的清晰写法。

## 局限

- 未见明确授权条款，先作为个人理解和技术索引资料保留。
- 画面依赖动画切换形态，静帧只展示其中一种云形。

## 二次复查记录

这条应归到“形状驱动的体积云”，和自然天气云层区分开。它的宏观轮廓不是靠气象场模拟出来的，而是把椭球、竖向体、torus、多 blob 平滑并集等 SDF 风格形状转成 density，再叠加 fbm 打毛边。因此它更适合讲“如何让体积材质服从一个设计形状”，比如云环、云柱、云雕塑，而不是讲大气云层生成。

`map` 的结构很适合教学：先用 `stepUp` 做时间相位，再在几个形状密度之间平滑切换。读者可以看到同一套 `cloudMarch` 不变，只要替换 density field，就能得到完全不同的体积对象。`cloudMarch` 里 `sum.a` 表示剩余透射率，每遇到密度就减少透射并加入太阳光/环境光，这比把 alpha 当“已累积不透明度”更利于理解前向体积合成。

它的独特点在“雕塑感”而非真实感。体积阴影只用少量 light steps 估计，噪声也比较直接，但宏观 SDF 形状让云团具有可设计、可动画的轮廓。学习上适合作为普通 volume raymarch 之后的进阶：先会渲染体积，再学习如何用 SDF 控制体积的外形。

## 后续复查重点

- 标签建议：形状驱动体积、体积云、SDF density、torus cloud、density morph、前向体积合成。
- 教学中可与自然云海、烟雾、爆炸体积区分，强调“可控轮廓”。
- 可加入练习：固定 march/lighting，只替换 `map` 里的宏观形状。

## 质量审计记录

审计结论：这篇应归入 shape-driven volumetric clouds / SDF-density morph / single-pass cloud sculpture。它不是自然天气云层，而是把可设计的 SDF 宏观形状转成体积密度。

教学手册中建议讲“体积外形从 density field 来”：`map` 用 `stepUp` 在椭球、竖向体、torus 和多 blob 之间切换，再叠加 fbm 毛边；`cloudMarch` 固定 48 步采样密度，遇到云密度后用 8 步 light march 估遮光，并以 `sum.a` 表示剩余透射率做前向合成。这个案例适合在学会普通 volume raymarch 后，用来讲如何把云雕塑成特定轮廓。

质量边界：源码未见明确许可证，注释引用 XT95 和 Shaderbits 体积资料。静态截图只是一种形态，前端最好支持播放形态 morph 才能体现学习价值。
