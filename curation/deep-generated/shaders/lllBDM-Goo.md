# Goo

```yaml
id: lllBDM
name: Goo
author: noby
source_url: https://www.shadertoy.com/view/lllBDM
local_folder: assets/love-top-1000/000551-lllBDM-Goo
thumbnail: assets/love-top-1000/000551-lllBDM-Goo/thumbnail.jpg
render_sample: artifacts/render-samples/lllBDM-Goo.png
deep_status: reviewed_visual_and_code_goo_sss_material
```

## 视觉判断

本地截图可信。画面是浅绿色半透明黏液团，表面有光滑起伏、边缘薄透和强烈柔焦背景，看起来像果冻/软胶材质。

## 代码理解

三段结构：Buffer A 渲染主体，Buffer B 做小型模糊/后期，Image 做色调映射和色差采样。Buffer A 的 `map` 用噪声距离场定义黏液形状；`intersect` 做 raymarch；`normal` 差分法线；`ggx` 提供高光；`subsurface` 沿视线/法线采样距离场，估计半透明内部透光；`shade` 合成漫反射、GGX 高光和次表面散射。

Image pass 的 `ca` 对 RGB 做轻微不同偏移，形成镜头色差；`filmic_reinhard` 压缩亮度，让高光不爆。

## 重写简介

一个半透明黏液材质 shader。它用噪声 SDF raymarch 出软体形状，再结合 GGX 高光、次表面散射估计、后期模糊、色差和 filmic Reinhard tone mapping，得到柔软、透亮、浅绿色的 goo/slime 质感。适合学习 SSS 风格材质和软体 SDF 着色。

## 可复用技巧

- SDF 软体材质可以用噪声扰动体积边界。
- 次表面散射可通过沿内部方向多次采样距离场近似。
- 后期色差和柔焦能强化黏液/镜头感。
- Filmic tone mapping 对高光材质很重要。

## 局限

- 没有真实流体动态，形状主要来自程序噪声。
- SSS 是经验近似，不是物理路径追踪。
- 视觉强依赖单一材质和浅绿色配色。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P1 来自 top-200 audit、complex-technique 和 multi-pass feedback；需要把材质主体与后期链路拆开，避免只标成 slime 图片。
- Pass / 状态结构：Buffer A 是 SDF goo 主体渲染；Buffer B 读取 Buffer A 做边缘/模糊类后期；Image 读取 Buffer B，做 RGB 色差采样 `ca()`、亮度压缩和 `filmic_reinhard` tonemap。
- 核心算法：Buffer A 的 `map()` 用噪声距离场形成软体轮廓，`intersect()` 做 raymarch，`normal()` 差分法线，`ggx()` 提供高光，`subsurface()` 沿内部方向多次采样距离场估计半透明透光，`shade()` 合成浅绿色漫反射、specular 和 SSS。
- 资源判断：没有模型、贴图、视频、musicstream、sound、volume 或 keyboard；视觉完全来自程序 SDF 与后期 buffer。
- 当前预览状态：静态截图能代表默认视觉；但后期链路依赖 Buffer A/B 顺序，直接单独渲 Image pass 会丢主体。
- 知识库用途：适合作为“cheap SSS goo material”“SDF 软体边界噪声”“GGX + subsurface 混合”“色差/filmic tone 后期”的材质案例。

## 质量审计记录

- 审计日期：2026-07-08
- 审计结论：本条目已完成视觉、源码与教学质量审计，可作为“半透明黏液/凝胶材质 + cheap SSS + 后期镜头感”的核心案例进入教学手册。
- 视觉定位：主分类应优先归入液体/黏液/凝胶。SSS 是它的技术实现和材质亮点，不应把视觉主体误分到皮肤/蜡质。
- 技术定位：Buffer A 是主体 SDF raymarch 和材质；Buffer B 做小型模糊/柔化；Image 用 `ca()` 做色差采样，再用 `filmic_reinhard` 做亮度压缩。
- 学习边界：它没有真实流体模拟，形状来自噪声 SDF 和镜头构图；适合学习“看起来软、透、滑”的材质组合，不适合作为流体动力学案例。
- 练习建议：关闭 Buffer B 看主体边界；减弱 `subsurface()` 看黏液从透亮变成普通塑料；关闭 `ca()` 对比色差对镜头感的影响。
