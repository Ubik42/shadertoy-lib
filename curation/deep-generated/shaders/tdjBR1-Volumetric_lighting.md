# Volumetric lighting

```yaml
id: tdjBR1
name: Volumetric lighting
author: tmst
source_url: https://www.shadertoy.com/view/tdjBR1
local_folder: assets/love-top-1000/000415-tdjBR1-Volumetric_lighting
render_sample: artifacts/render-samples/tdjBR1-Volumetric_lighting.png
deep_status: reviewed_code_render_limited
```

## 视觉判断

本地截图几乎只是暗灰背景，没有呈现出明显体积云/烟雾。它没有编译报错，但可能需要更长 cubemap 初始化、键盘调试状态或原站输入条件。当前截图不能代表原作的完整效果。

## 代码理解

这个 shader 的重点是把体积数据和光照预计算到 cubemap。Common 定义体素坐标转换、体积盒、噪声和 `fDensity`。`fDensity` 在 64 级体素坐标中用多层 fbm 生成密度，并做径向幂次调整。

Cube A 分两页存储：page 1 存 density，page 2 从光源方向 march 密度并存 light penetration。Image pass 再从相机射线穿过体积盒，读取 density 和 lightAmount，按前向合成 `blendOnto` 累积颜色。键盘 A/S/D/F 可切换颜色、光照、密度和 debug。

## 重写简介

一个体积数据光照实验。它先在 cubemap 中缓存三维体素密度，再为每个 voxel 预计算沿光源方向的透射光，最终相机 raymarch 时直接读取密度和 light amount 进行体积合成，适合研究体积烟雾/星云的分步光照管线。

## 可复用技巧

- Shadertoy 中可以用 cubemap 分页模拟 3D volume 数据。
- 把光照穿透预计算到体素里，能把最终相机 pass 简化。
- 键盘切换 debug 通道对理解体积管线很有用。

## 局限

- 本地默认截图过暗，需要后续针对初始化和调试键位复核。
- 这更像技术实验，不是完整美术场景。
- 依赖 cubemap 状态，批量渲染时容易受 settle time 影响。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：Top 200 复查候选；`deep_status=reviewed_code_render_limited`；依赖 Cube A 的体素页写入、keyboard ASDF debug 状态和 cubemap 反馈，本地默认截图过暗。
- Pass / 状态结构：Common 定义 128^3 voxel 到 cubemap 的分页映射、`fDensity`、`blendOnto` 和键盘常量；Cube A 的 page 1 存 density，page 2 沿 `LIGHT_POS` march 后存 light penetration；Image pass 用 `readLMN` 从 page 2 读取 density/lightAmount 并做前向体积合成。
- 资源判断：没有外部模型资源；体积形态由 `fDensity` 的 fbm 和径向密度曲线生成，外部输入主要是随机纹理、keyboard 和 cubemap 历史。
- 当前预览问题：如果 cubemap 没有经历足够初始化帧，Image 只会读取到不完整 density/light 页，表现为暗灰或近空画面。
- 后续排查动作：单独导出 Cube A page 1 density、page 2 lightAmount 和最终 Image；固定 A/S/D/F 调试键各跑一组截图，形成“cubemap 当 3D volume 存储”的学习页。
