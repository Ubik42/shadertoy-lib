# Toon Cloud

```yaml
id: 4t23RR
name: Toon Cloud
author: AntoineC
source_url: https://www.shadertoy.com/view/4t23RR
local_folder: assets/love-top-1000/000169-4t23RR-Toon_Cloud
render_sample: artifacts/render-samples/4t23RR-Toon_Cloud.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是明亮的卡通云层：蓝色背景上叠着多层圆润云朵，从远处青蓝到近处接近白色。没有体积积分，完全是 2D 图形合成。

## 代码理解

单 Image pass。`Func(pX)` 用三组不同频率的 sin 生成每层云的中心曲线；`FuncR(pX)` 用 `sin(mod(40*pX,TAU))` 给每个圆盘一个变化半径。`Layer(pQ,pT)` 把坐标放大并随时间平移，先用 `step(Qt.y,Func(Qt.x))` 得到基础云带，再检查当前、前一个、后一个 cell 的圆盘距离，取最小距离作为这一层云的形状。

主函数循环 `J=0..1`，步长 0.2，共 6 层。每层根据 `J` 计算不同速度、垂直偏移和 blur 宽度，用 `smoothstep` 把距离场转成 alpha，再把 `CloudColor` 混到白色的层色覆盖到当前颜色上。近处层更白、形状更大，远处层更蓝。

## 重写简介

一个纯 2D 卡通云 shader。它用正弦曲线和重复圆盘构造云边界，再叠加多层不同速度和颜色的云带，得到平面动画云海。

## 可复用技巧

- 圆盘只检查当前/相邻 cell，就能保证平铺云边连续。
- 多层云按速度和颜色分级，是简单有效的视差动画。
- 距离场加 `smoothstep` blur 可以直接控制卡通边缘软硬。
- 不需要 noise 也能做稳定、风格化的云。

## 局限

- 这是 2D 图案，没有透视、体积厚度或真实光照。
- 云形由几组正弦控制，长时间观看会暴露周期性。
- 层数和 blur 都是固定调参，适配不同画幅时需重看构图。

## 二次复查记录

这条应放进“2D 风格化云层：曲线、圆盘和视差层”章节。它完全不依赖 noise 或体积积分，而是用 `Func(x)` 生成云带中心曲线，用 `FuncR(x)` 给每个重复圆盘一个半径。`Layer` 先用 `step(Qt.y, Func(Qt.x))` 得到底部云带，再检查当前、前一个、后一个 cell 的圆盘距离，保证圆润云边在 cell 边界处连续。

多层结构很适合教学。主函数让 `J` 从 0 到 1 每 0.2 递增，共 6 层；每层有不同时间速度、垂直偏移、blur 宽度和颜色。`mix(CloudColor, vec3(1), J)` 让远层偏青蓝、近层偏白，速度差制造简单视差。

它适合提醒学习者：卡通云可以先从稳定的 2D 形状函数做起，不必一开始就做 3D density 和 scattering。手册中可把它放在体积云章节前面，作为风格化云的轻量路径。

## 后续复查重点

- 标签建议：2D toon cloud、正弦云带、重复圆盘、parallax layers、smoothstep 边缘。
- 手册中应画出 `Func baseline + neighbor disks -> Layer alpha -> multi-layer color`。
- 可与体积云区分：本条是平面图形合成，适合 UI/插画背景。

## 质量审计记录

审计结论：这是一个 CC BY-NC-SA 4.0 授权的 2D toon cloud 案例，重点不是噪声体积或真实散射，而是用可控圆片、波形基线和多层横向位移做风格化云团。

教学拆解可按 `Func` 的云带基线、`FuncR` 的半径变化、`Layer` 对当前/前后格圆片的覆盖关系展开，再解释六层 `J` 叠加如何制造简单的纵深和云层厚度。它很适合作为“云的视觉轮廓先行”材料，帮助学习者在进入体积云前理解云边缘、层次和色块节奏。

质量边界：没有真实 3D 体积、噪声密度场、光照积分或阴影；周期性和圆片结构在静态观察下比较明显。前端与手册中应把它标注为风格化 2D 云，而不是体积云或物理天空。
