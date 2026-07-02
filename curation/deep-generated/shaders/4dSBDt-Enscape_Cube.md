# Enscape Cube

```yaml
id: 4dSBDt
name: Enscape Cube
author: ThomasSchander
source_url: https://www.shadertoy.com/view/4dSBDt
local_folder: assets/love-top-1000/000432-4dSBDt-Enscape_Cube
render_sample: artifacts/render-samples/4dSBDt-Enscape_Cube.png
deep_status: reviewed_code_render_limited
```

## 视觉判断

本地截图是黑屏，渲染日志出现 `textureLod` 重载相关编译错误，因此当前图不能代表原效果。根据描述和源码，它应该是海面、体积云、天空散射和一个漂浮 Enscape 立方体 logo 的综合场景。

## 代码理解

这是多 pass 工程型 shader。Buffer A 是主场景，包含云、海水、天空、立方体、反射和水面相互作用。`clouds` 使用 weather/noise 纹理建云密度，`skyRay` 沿大气层 raymarch 云并用 `lightRay` 做日光透射。水面来自 TDM Seascape 风格的 `sea_octave` 和 `mapWater`，`heightMapTracing` 追踪海面。

立方体用 `map`/`renderCube` 表示，`setupCubeForm` 根据水面高度设置漂浮姿态，`getSeaColor` 会在水面反射 sky 或 cube。Buffer B 做 bloom/ACES/自动曝光，Buffer C 做 Marco Salvi 风格的 TAA 历史混合，Image pass 做色差和 vignette 后处理。

## 重写简介

一个海面体积云与漂浮立方体的综合渲染器。它把程序海浪、体积云散射、天空反射、GGX/菲涅尔水面、SDF 立方体、bloom、ACES 和 TAA 组合起来，目标是表现一个在海面上漂浮并被云天环境反射的 Enscape logo 场景。

## 可复用技巧

- 水面反射可以在 skyRay 和 SDF 场景之间切换，得到环境与物体共同反射。
- 后处理分 pass 做 bloom、ACES 和 TAA，是大型 shader 保质感的重要结构。
- 浮体姿态可由局部水面高度采样估算，不必模拟刚体。

## 局限

- 当前本地 WebGL 编译失败，需要兼容 textureLod/volume texture 后再复核截图。
- 代码量大且混用多来源技术，适合拆分成云、水、反射、TAA 子文档。
- 作者注释也提到某些 Chrome 环境有编译问题。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：Top 200 复查候选；`deep_status=reviewed_code_render_limited`；体积云、海面、TAA、bloom 和 `textureLod`/volume 输入都让本地单帧容易失败。
- Pass / 状态结构：Buffer A 是主渲染器，包含 `clouds`/`skyRay`/`lightRay` 体积云、`sea_octave`/`mapWater`/`heightMapTracing` 海面、`renderCube` 漂浮立方体和水面反射；Buffer B 做 bloom、ACES 和自动曝光；Buffer C 做 YCoCg clamp TAA；Image 做色差和 vignette。
- 资源判断：没有传统模型资源；Enscape cube 是 SDF 组合立方体，外部依赖主要是 weather/noise 纹理和 volume 噪声。
- 当前预览问题：黑屏与源码注释里的 Chrome 编译问题一致，优先看 `textureLod` 重载、volume texture 和 Buffer A 是否能独立出图。
- 后续排查动作：先禁用后处理只渲染 Buffer A，再分别输出云层、海面、cube 反射路径；后续拆成“体积云散射”“TDM 海面移植”“TAA/bloom 后处理”三页。
