# Chimera's Breath

```yaml
id: 4tGfDW
name: "Chimera's Breath"
author: nimitz
source_url: https://www.shadertoy.com/view/4tGfDW
local_folder: assets/love-top-1000/000489-4tGfDW-Chimera_s_Breath
thumbnail: assets/love-top-1000/000489-4tGfDW-Chimera_s_Breath/thumbnail.jpg
render_sample: artifacts/render-samples/4tGfDW-Chimera_s_Breath.png
deep_status: reviewed_visual_and_code_vorticity_fluid_smoke
```

## 视觉判断

本地截图可信。画面是黑底上的两团流体烟雾：左侧黄橙色 plume 向右上翻卷，右侧蓝紫色 plume 向左上扩散，中间相互靠近但颜色仍分离。

## 代码理解

Common 注释非常明确：主要兴趣是加入 vorticity confinement，并把 curl 存在 alpha 通道。`solveFluid` 是模拟核心：从上一帧速度场回采做 advection，加入两个自动运动源 `point1/point2` 和鼠标力，再计算邻域 curl/vorticity。定义 `USE_VORTICITY_CONFINEMENT` 后，代码根据 curl 梯度给速度补旋转能量，避免烟雾过快扩散成死水。

Buffer A/B/C 是 ping-pong/copy 结构，用于让单步模拟在多 buffer 中稳定传播；Buffer D 根据速度/颜色场做颜色 advection，并在两个源点注入不同 palette 的烟色。Image 只显示 Buffer D。

## 重写简介

一个带 vorticity confinement 的实时 2D 流体烟雾 shader。它在速度场 alpha 中保存 curl，通过反馈 advection、自动力源、鼠标注入力和旋度约束维持卷曲细节，再用独立颜色 pass 生成黄橙与蓝紫两股烟雾。适合学习 GPU 流体、curl/vorticity、ping-pong buffer 和烟雾上色。

## 可复用技巧

- curl 存 alpha 通道，可以在同一个速度 buffer 中携带旋度信息。
- vorticity confinement 能让低分辨率流体保持卷曲边缘。
- 模拟和颜色 advection 分开，便于替换 palette。
- 自动源点加鼠标交互，既能无人运行也能手动注入。

## 局限

- 是视觉 Navier-Stokes 近似，不是严格物理求解。
- 多 buffer 反馈对初始化和渲染顺序敏感。
- 自动截图只显示当前时间的两股 plume，交互分支未覆盖。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P1 来自 top-200 audit、complex-technique 和 multi-pass feedback；需要把速度场、curl/vorticity 和颜色 advection 明确成独立知识点。
- Pass / 状态结构：Common 定义 `solveFluid()`、自动源点 `point1/point2` 和 `USE_VORTICITY_CONFINEMENT`。Buffer A/B/C 以 ping-pong/copy 方式迭代速度场，读取上一阶段 buffer 并写入速度/curl 状态；Buffer D 读取速度场和自身历史颜色，做颜色 advection 与两路 palette 注入；Image 只显示 Buffer D。
- 核心算法：`solveFluid()` 先从上一帧速度回采 advection，再叠加自动点源和鼠标力；邻域差分计算 curl，alpha 保存旋度；开启 vorticity confinement 后沿 curl 梯度补旋转力，保持 plume 边缘卷曲。Buffer D 用速度回溯颜色，并在 `point1/point2` 注入黄橙和蓝紫 smoke。
- 资源判断：没有模型、贴图、视频、musicstream、sound 或 volume；完全依赖反馈 buffer 和鼠标输入。
- 当前预览状态：默认预览能显示两团烟雾，但没有覆盖鼠标拖拽注入；模拟对帧历史和 pass 顺序敏感，首帧与稳定帧差异明显。
- 知识库用途：适合作为“2D fluid vorticity confinement”“curl 存 alpha 通道”“速度/颜色分离 advection”“自动源点 + 鼠标交互”的流体样本。

## 质量审计记录

- 审计日期：2026-07-08
- 审计结论：本条目已完成视觉、源码与教学质量审计，可作为“2D 流体烟雾 + vorticity confinement + 颜色 advection”的高级案例进入教学手册。
- 视觉定位：画面主体是两股彩色烟雾/流体 plume，不是激光、等离子或宇宙能量体。`vorticity confinement` 是技术词，应进入技术实现而不是主视觉分类。
- 技术定位：Common 的 `solveFluid()` 是主线，Buffer A/B/C 维护速度/curl ping-pong，Buffer D 单独做颜色回溯和黄橙/蓝紫 palette 注入，Image 只显示颜色场。
- 交互定位：默认运行有两个自动源点，鼠标拖拽可额外注入力和颜色；本地截图没有覆盖交互分支，前端说明应标注这一点。
- 练习建议：关闭 `USE_VORTICITY_CONFINEMENT` 对比 plume 是否变钝；只显示速度 alpha/curl；修改 `point1` / `point2` 的运动轨迹，观察颜色场如何被速度场拖拽。
