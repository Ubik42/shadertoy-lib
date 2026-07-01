# curtain and ball

```yaml
id: MldXWX
name: curtain and ball
author: archee
source_url: https://www.shadertoy.com/view/MldXWX
local_folder: assets/love-top-1000/000324-MldXWX-curtain_and_ball
render_sample: artifacts/render-samples/MldXWX-curtain_and_ball.png
deep_status: reviewed_visual_and_code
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

