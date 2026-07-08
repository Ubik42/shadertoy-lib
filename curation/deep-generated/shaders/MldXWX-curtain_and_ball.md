# curtain and ball

```yaml
id: MldXWX
name: curtain and ball
author: archee
source_url: https://www.shadertoy.com/view/MldXWX
local_folder: assets/love-top-1000/000324-MldXWX-curtain_and_ball
thumbnail: assets/love-top-1000/000324-MldXWX-curtain_and_ball/thumbnail.jpg
render_sample: artifacts/render-samples/MldXWX-curtain_and_ball.png
deep_status: reviewed_visual_and_code_cloth_gpgpu_point_raycast
```

## 视觉判断

截图是一个红褐色球体撞向或贴近一张悬挂布帘。布帘不是传统三角网格渲染，而像由密集小点/体素样本组成的柔性面，右侧布面被拉伸下垂，左上方有一根斜向横杆。画面证明了布料状态在本地能跑起来，但渲染风格仍偏实验性。

## 代码理解

四个 Buffer A-D 复制同一套布料模拟代码并串联使用，Image pass 负责渲染。模拟分辨率约 128x64 顶点，纹理里同一行区域存位置和速度：`getpos` 读位置，`getvel` 读速度。`edge` 对邻接点做弹簧约束和阻尼，`findnormal` 由左右/上下相邻位置叉乘求法线，`ballcollis` 把落入球半径内的布点推到球外并去掉朝球心的速度分量。

`mainImage` 中的模拟 pass 每帧对每个布点读取旧位置/速度，应用弹簧、阻尼、重力、风和球体碰撞，顶部/边界点承担固定/约束作用。Image pass 的 `raytrace_curtain_background_rail` 没有直接画三角面，而是把线性过滤后的顶点位置当作过采样体素点，用 spatial tree 式步进在 1024x512 级别搜索离相机射线最近的布点，再与球体和背景合成。

## 重写简介

一个多 buffer 布料物理实验。它在纹理中保存 128x64 布点的位置和速度，通过弹簧/阻尼/重力/风和球体碰撞逐帧更新，再用过采样体素式 raycast 把布点云渲染成一张被红球挤压的悬挂帘布。

## 可复用技巧

- 位置和速度可以打包在同一 buffer 不同区域，适合做 Shadertoy GPGPU 粒子/布料模拟。
- 弹簧约束只需要读邻近点，天然适合 fragment shader 并行更新。
- 球体碰撞可以用“推回半径外 + 去掉法向速度”实现稳定的软体接触。
- 以点/体素方式渲染布料，避免在 Shadertoy 中真正构建网格索引。

## 局限

- 渲染结果是点云/体素感布面，不是传统连续三角网格布料。
- 多 buffer 串联对历史帧和线性过滤依赖强，离线截图需要足够 settle。
- 代码实验性很强，若要做通用布料教程，建议拆出“模拟”和“点云 raycast”两篇文档。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P1 来自 top-200 audit、complex-technique 和 multi-pass feedback；需要把布料模拟和点云/体素式渲染分层记录。
- Pass / 状态结构：Buffer A-D 复制同一套布料更新逻辑并串联，相当于一帧内多次 relaxation/update。纹理中前半区域存 `getpos()` 位置，偏移 `SIZX` 后存 `getvel()` 速度；Image 读取最终 buffer 和一张 texture，做布帘、球、背景和横杆渲染。
- 核心算法：`edge()` 对一阶/二阶邻居施加弹簧约束和阻尼，`findnormal()` 用相邻点叉乘估计法线，`ballcollis()` 把进入球半径的布点推回表面并去掉法向速度；每步还叠加 gravity、wind 和边界固定。Image 的 `raytrace_curtain_background_rail()` 用分层搜索找离射线最近的布点，把 128x64 布点渲染成 1024x512 体素感布面。
- 资源判断：没有模型、视频、musicstream、sound、volume 或 keyboard；一张 texture 主要用于布料/背景着色。物理状态全部来自反馈 buffer。
- 当前预览状态：需要多帧 settle 后才体现球体压布和下垂；单帧截图可看默认构型，但不能代表碰撞时间过程。
- 知识库用途：适合作为“Shadertoy cloth GPGPU”“位置/速度打包纹理”“弹簧布料 + 球碰撞”“无网格点云 raycast 布料”的案例。

## 质量审计记录

- 审计日期：2026-07-08
- 审计结论：本条目已完成视觉、源码与教学质量审计，可作为“纹理状态布料模拟 + 无网格点云/raycast 渲染”的高阶 GPGPU 案例进入教学手册。
- 视觉定位：源站缩略图展示成熟布料褶皱、球体接触和布面纹理；本地 render sample 更接近点云/体素阶段，能说明模拟状态已启动，但不代表最终稳定视觉。
- 技术定位：Buffer A-D 复制同一套更新代码并串联，相当于一帧内多次 relaxation；纹理左半保存 `getpos()` 位置，右半保存 `getvel()` 速度，`edge()` 做弹簧和阻尼，`ballcollis()` 处理球体接触，Image 的 `raytrace_curtain_background_rail()` 搜索离射线最近的布点。
- 学习边界：它不是网格三角布料渲染教材，而是 Shadertoy 约束下用纹理存状态、用线性过滤/点云近似连续布面的实验方案。工程迁移时应拆成“物理更新”和“布面重建/渲染”两层。
- 练习建议：先单独显示位置/速度纹理，再减少 Buffer 链数量观察稳定性；禁用球碰撞看自然下垂；把 Image pass 的点云搜索替换为更简单的顶点可视化，理解模拟和渲染的耦合点。
