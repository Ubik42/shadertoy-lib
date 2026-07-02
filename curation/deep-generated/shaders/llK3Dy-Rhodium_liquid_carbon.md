# Rhodium Liquid Carbon

```yaml
id: llK3Dy
name: Rhodium liquid carbon
author: Virgill
source_url: https://www.shadertoy.com/view/llK3Dy
local_folder: assets/love-top-1000/000729-llK3Dy-Rhodium_liquid_carbon
render_sample: artifacts/render-samples/llK3Dy-Rhodium_liquid_carbon.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一条像熔融碳/金属碎屑组成的波带，黑灰颗粒表面被红橙色内部光照穿透，背景有强 DOF 虚化。画面来自 4k intro，偏 demoscene 物质幻觉。

## 代码理解

Buffer A 渲染主体并把深度写入 alpha，Image pass 用 depth 做简化 DOF。主体 `map` 是一个被噪声扰动的薄盒/片状 SDF，像一条起伏带。`castRayx` 做 sphere tracing，`calcNormal` 求法线，`refr` 做折射，`softshadow` 做阴影。后半段还累积类似 nebula/glow 的体积发光，让内部红光从颗粒间透出来。

## 重写简介

一个 demoscene 风格的液态碳/熔融金属 shader。它用噪声扰动的薄片状 SDF 形成起伏物质表面，结合折射、软阴影、红橙内部发光、颗粒噪声和基于深度的后处理 DOF，做出像碎裂金属液体流动的视觉。适合学习小代码材质幻觉、深度后处理和发光/折射混合。

## 可复用技巧

- 主体形状可以很简单，材质和噪声能承担大量视觉复杂度。
- 把深度写入 alpha，再在 Image pass 做 DOF，是常见多 pass 后处理结构。
- 内部红光 + 黑灰高光能产生“熔融碳/金属”联想。

## 局限

- 完整节奏依赖 musicstream。
- 形体抽象，不能当真实液体模拟。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：Top 200 复查候选；`deep_status=reviewed_visual_and_code` 已有有效视觉判断，但含 `musicstream`、多 pass DOF 和 demoscene 节奏，仍需标记二次复查。
- Pass / 状态结构：Buffer A 完成主体 sphere tracing、折射、软阴影、内部 glow/nebula 累积，并把景深半径写入 alpha；Image pass 用 Dave Hoskins 式旋转采样 `dof` 做 80 tap 景深。
- 资源判断：没有模型资源；视觉主体是 `map` 里噪声扰动的薄盒 SDF 和程序体积发光。SoundCloud musicstream 更像 4k intro 节奏/展示依赖，不是几何或贴图输入。
- 当前预览问题：截图可用于学习材质大方向，但无法覆盖随音乐/时间变化的 intro 节奏；需要确认无音乐时的时间段是否仍代表原作。
- 后续排查动作：保留当前视觉样本，同时按 0/10/20 秒抽帧；单独拆“薄片 SDF + 折射 + 内部红光”和“alpha 深度 DOF”学习片段。
