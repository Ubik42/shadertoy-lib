# [Inércia 2022] Glowing Fibers

```yaml
id: md2GWW
name: "[Inércia 2022] Glowing Fibers"
author: Kamoshika
source_url: https://www.shadertoy.com/view/md2GWW
local_folder: assets/love-top-1000/000184-md2GWW-_In_rcia_2022_Glowing_Fibers
render_sample: artifacts/render-samples/md2GWW-_In_rcia_2022_Glowing_Fibers.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑白灰的发光纤维场：大量细管状线条在画面中心交错、伸展和散焦，亮部像霓虹丝线或高速摄影下的光纤束。画面带明显颗粒、运动模糊和景深采样痕迹，符合 live coding / demoparty shader 的审美。

## 代码理解

Image pass 引入 music 输入，但主图像代码主要使用 `iTime`、BPM 修正时间和随机种子驱动，没有直接采样音频频谱。`hash12`、`perlin1d`、`stepNoise` 和 `fiberShape` 负责生成纤维沿长度方向的周期性弯曲轮廓。

核心循环分两层：外层 `nS` 次采样用于 motion blur 和 DOF，内层最多 50 次把空间切成一系列纤维平面并做 raycasting。命中后根据 `fiberShape` 的梯度调整法线，用视线、伪光照、随机 ID 和沿线滚动的亮点叠加强发光。`common.glsl` 中保留了相近的 live coding 版本，`image.glsl` 是整理后的主实现。

## 重写简介

一个 live coding 风格的发光纤维 raycasting shader。它把空间中的许多局部平面当作纤维截面，沿时间函数弯曲纤维曲线，并用多次时间/焦距采样制造运动模糊和景深，最终得到灰阶发光丝束。

## 可复用技巧

- 纤维/管线不一定要建真实圆柱，可以用“平面命中 + 曲线截面”近似。
- 把 motion blur 与 DOF 放在同一个外层采样循环里，适合 demoscene 快速出效果。
- 用曲线函数差分得到局部梯度，可为非 SDF 形状补一个可用法线。
- live coding 作品整理时应区分 common 中的草稿/备份和 image 中的最终主逻辑。

## 局限

- 50 个平面乘多次采样成本较高，画质强依赖采样数。
- 图像 pass 虽有 music 输入元数据，但当前源码没有明确 FFT 驱动，不能当作音频响应 shader 归类。
- 灰阶强噪声是风格的一部分，批量截图的单帧不一定代表动效最佳时刻。

## 二次复查记录

这条应放在“live coding 光纤 / 平面求交近似管线”章节。主实现没有真正采样 `iChannel0` 音频频谱，音乐关系主要体现在注释、BPM=128 的时间校正和原始演出语境。前端可以显示 music 输入，但教学分类不应把它当作频谱响应案例。

核心技巧是用 50 个水平平面近似很多纤维截面。对每个平面先解 `t = -(ros.y+i*0.05)/rds.y`，得到 ray 与该平面的交点，再把 xz 坐标旋转、平铺、按 ID 加随机偏移，用 `fiberShape(p.y,time)` 让纤维中心线沿长度方向弯曲。命中条件只是 `abs(p.x) < width`，所以几何成本比真实圆柱求交低。

画质来自外层 `nS=8` 采样：同一循环同时做 motion blur、DOF 镜头抖动和随机曝光。命中后法线先按圆截面估算，再用 `fiberShape` 的梯度和纤维旋转角修正；流动亮点、闪烁亮点和黑雾衰减叠在一起形成 demoparty 风格的发光丝束。`common.glsl` 保留了法线错误的原版注释，`image.glsl` 是修正后的版本。

## 后续复查重点

- 标签建议：live coding、平面求交、光纤、motion blur、DOF、BPM 时间、非频谱音乐语境。
- 手册中应说明“音频元数据存在”和“代码未直接 FFT 响应”的区别。
- 可补一张截面图，说明平面交点如何被 `fiberShape` 转成弯曲细管。

## 质量审计记录

审计结论：这篇应归入 livecoding fiber raycasting / plane-intersection tube approximation / BPM-timed motion-DOF sampling。它带 `music` 元数据和演出语境，但主图像源码未直接采样 FFT/音频纹理。

教学手册中建议按“近似几何”讲：外层 `nS=8` 同时做 motion blur 和 DOF；内层 50 个水平平面先求 `t = -(ros.y+i*0.05)/rds.y`，把 ray 与每个平面相交，再把 xz 坐标旋转、平铺、随机偏移。`fiberShape(p.y,time)` 用 1D Perlin 曲线弯曲纤维中心线，命中条件只是 `abs(p.x)<width`，因此用平面截面近似很多细管。命中后用圆截面法线加 `fiberShape` 梯度修正，叠加流动亮点、随机闪烁和黑雾衰减。

质量边界：源码未见明确许可证。metadata 有 `music`，注释有 BPM 和外部音乐语境，但 image pass 没有读取 `iChannel0`；前端应区分“音乐语境/BPM 时间”与“实际音频响应”。`common.glsl` 是原版/错误法线记录，主教学应以 `image.glsl` 的 corrected normal 版本为准。
