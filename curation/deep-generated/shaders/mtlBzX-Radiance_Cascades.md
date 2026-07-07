# Radiance Cascades

```yaml
id: mtlBzX
name: Radiance Cascades
author: fad
source_url: https://www.shadertoy.com/view/mtlBzX
local_folder: assets/love-top-1000/000184-mtlBzX-Radiance_Cascades
render_sample: artifacts/render-samples/mtlBzX-Radiance_Cascades.png
deep_status: reviewed_visual_and_code_preview_limited_radiance_cascades
```

## 视觉判断

原站缩略图是一张交互绘制的 2D 全局光照 demo：黑色粗线像遮挡墙，彩色发光笔刷像面光源，背景出现柔和的红、绿、蓝、黄漫反射扩散。它的视觉重点不是几何复杂度，而是“线段遮挡 + 彩色发光 + 多方向低频光照扩散”的关系。

本地截图是黑屏，文件体积也明显小于正常彩色样本。结合 shader 对 keyboard、cubemap feedback、Buffer A/B 交互绘制和多帧 cascade 合并的依赖，当前本地预览不能代表原作效果。这个条目应该按源码和原缩略图来学习，黑屏只记录为本地运行链路限制。

## 代码理解

这是把 Radiance Cascades 论文思路压进 Shadertoy 的交互式 2D GI 工程。它的核心难点是 Shadertoy 没有通用 storage buffer，因此作者把 cascade 数据打包进 cubemap pass，并用多 pass 历史来逐帧推进。

Pass 结构可以这样读：

- Common 定义全局布局和工具：`c_dRes = 16` 表示 cascade 0 的方向数，`nCascades = 5` 表示层级数，`cubemapUsage` 控制 cubemap 可用像素比例，`cascadeFetch` 把 cubemap texel 重新解释成某个 cascade 的某个空间点和方向区间。
- Buffer A 是 lazy brush。它把鼠标轨迹做平滑，保存最近几帧的鼠标点，让绘制线段不抖。
- Buffer B 是绘制结果。`.r` 保存 signed distance，`.gba` 保存 emissivity；连续笔刷由 quadratic Bezier SDF 连接，空格切换发光/非发光，数字键可切临时光源。
- Cube A 是核心光照缓存。`mainCubemap` 将 cubemap 像素映射到 cascade 层、空间格点和方向区间；`radiance` 沿 SDF drawing 发射一条 2D ray，命中发光线段则返回 radiance，否则返回 visibility；每层 cascade 再和上层 cascade 或 sky integral 合并。
- Image pass 从 cascade 0 取四邻域做双线性插值，得到 `fluence`，再叠加原始 SDF 边缘并做简单 tonemap。

阅读时要抓住两个坐标体系：一个是屏幕上的 SDF drawing，另一个是 cubemap 中被线性展开的 cascade 数据。很多代码看似在处理 cubemap，实际是在做结构化 buffer 的寻址。

## 重写简介

一个把 Radiance Cascades 论文思路塞进 Shadertoy 的交互式 2D GI demo。它用 Buffer A/B 保存鼠标绘制的遮挡和发光 SDF，用 cubemap pass 存储多级 cascade radiance interval，在方向和空间层级之间合并辐射，最后把 cascade 0 的 fluence 插值显示成彩色全局光照。

## 教学拆解

适合用它学习“论文算法如何被改造成 Shadertoy 可运行结构”：

1. 先读 Buffer B，理解画面里的黑线和发光线如何被编码成 `distance + emissivity`。
2. 再读 `cascadeFetch` 和 `mainCubemap`，画出 cascade n 的空间分辨率、方向分辨率和 cubemap 存储位置。
3. 最后读 Image pass，理解为什么最终画面只需要从 cascade 0 插值出 `fluence`，而不是重新做大量 ray tracing。

这个 shader 也很适合解释“多 pass 不只是后处理”：Buffer A/B 是用户状态，Cube A 是 GI 数据结构，Image 是可视化出口。

## 可复用技巧

- Shadertoy 没有通用 storage buffer 时，可以把 cubemap 当作多层结构化数据存储。
- 交互绘制应拆成“鼠标平滑”和“SDF/材质累积”两个 buffer，方便调试。
- Radiance Cascades 的文档要明确空间分辨率、方向分辨率和层级合并关系，否则很难判断 bug 是寻址错还是算法错。
- SDF drawing 是非常适合 2D GI demo 的输入形式：可直接 raymarch，又能用 distance 修正最终边缘。
- 对论文算法做 Shadertoy 移植时，时间延迟可能来自平台 pass 调度，而不是算法本身。

## 局限

- 当前本地渲染受限，预览黑屏；此文档主要基于源码、metadata 和原缩略图。
- 依赖 keyboard、cubemap feedback、buffer history 和交互绘制，普通离线 renderer 需要额外适配 samplerCube、通道尺寸和默认鼠标轨迹。
- 这是 2D GI 演示，不是 3D 生产级全局光照；复杂遮挡、材质粗糙度和动态稳定性都被简化。
- 作者也说明小点光会有 ringing artifact，交互 demo 不等同于生产级 GI 解法。

## 二次复查记录

- 复查日期：2026-07-07
- 队列原因：`preview limited`；依赖 keyboard、cubemap feedback、Buffer A/B 交互绘制和跨帧 cascade 合并，本地黑屏预览不能说明算法无效。
- Pass / 状态结构：Common 定义 `c_dRes=16`、`nCascades=5`、`cubemapUsage`、`cascadeFetch`；Buffer A 是 lazy brush 鼠标平滑；Buffer B 保存 `.r=signed distance` 和 `.gba=emissivity`，用 Bezier SDF 连接笔刷轨迹；Cube A 把 cubemap texel 映射为 cascade 的空间/方向区间，`radiance` 射线查 SDF 发光并向上层 cascade 或 sky integral 合并；Image 从 cascade 0 插值 `fluence` 并叠加 SDF 边缘。
- 资源判断：没有模型资源；核心资源是交互绘制状态和 cubemap cascade history。keyboard 的 space/1 改变发光笔刷和临时光源。
- 当前预览问题：需要多帧 cubemap feedback 和默认/模拟鼠标轨迹；离线单帧若没有初始化 drawing/cascade，会显示黑屏。
- 后续排查动作：固定自动 mouse fallback 跑至少 `nCascades` 轮，导出 Buffer B SDF/emissivity、Cube A cascade 0/高层切片和最终 Image；拆成“Radiance Cascades 数据布局”和“交互 SDF 光源绘制”笔记。
