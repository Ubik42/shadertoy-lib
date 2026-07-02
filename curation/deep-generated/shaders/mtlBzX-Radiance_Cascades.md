# Radiance Cascades

```yaml
id: mtlBzX
name: Radiance Cascades
author: fad
source_url: https://www.shadertoy.com/view/mtlBzX
local_folder: assets/love-top-1000/000184-mtlBzX-Radiance_Cascades
render_sample: artifacts/render-samples/mtlBzX-Radiance_Cascades.png
deep_status: reviewed_code_preview_limited
```

## 视觉判断

本地截图是黑屏，文件体积也明显小于正常彩色样本。结合渲染时的 shader 编译报错和该作品对 keyboard、cubemap、自反馈 buffer 的依赖，当前预览不能代表原作效果。

源码与原描述表明它是一个交互式 2D Radiance Cascades 全局光照实验：鼠标绘制 SDF 形状，空格切换发光/非发光笔刷，数字键切换临时光源。

## 代码理解

Common 定义 cascade 参数：`c_dRes = 16`、`nCascades = 5`、`cubemapUsage`、`brushRadius`，并提供 `cubemapFetch`、`cascadeFetch`、keyboard toggle、HSV emissivity 和 SDF drawing 读取函数。

Buffer A 只保存平滑后的鼠标轨迹，类似 lazy brush。Buffer B 把绘制结果写成 `.r = signed distance`、`.gba = emissivity`，并用 quadratic Bezier SDF 连接鼠标轨迹。Cubemap pass 是核心：每个 cubemap texel 被重新解释为 cascade 的空间位置和方向区间，`radiance` 沿 SDF drawing 射线求可见发光，`mainCubemap` 再把当前 cascade 与上层 cascade 或 sky integral 合并。Image pass 从 cascade 0 做双线性插值，叠加原始 SDF 边缘并 tonemap。

## 重写简介

一个把 Radiance Cascades 论文思路塞进 Shadertoy 的交互式 2D GI demo。它用 buffer 存储用户绘制的 SDF/发光信息，用 cubemap 当作 cascade 数据纹理，在多个 cascade 层之间传播方向辐射，最后把 cascade 0 的 fluence 插值显示为全局光照。

## 可复用技巧

- Shadertoy 没有通用 storage buffer 时，可以把 cubemap 当作多层结构化数据存储。
- 交互绘制应拆成“鼠标平滑”和“SDF/材质累积”两个 buffer，方便调试。
- Radiance Cascades 的文档要明确空间分辨率、方向分辨率和层级合并关系。
- 对论文算法做 Shadertoy 移植时，时间延迟可能来自平台 pass 调度，而不是算法本身。

## 局限

- 当前本地渲染受限，预览黑屏；此文档主要基于源码结构。
- 依赖 keyboard/cubemap/buffer 组合，普通离线 renderer 需要额外适配 samplerCube 与通道尺寸。
- 作者也说明小点光会有 ringing artifact，交互 demo 不等同于生产级 GI 解法。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：`deep_status=reviewed_code_preview_limited`；依赖 keyboard、cubemap feedback、Buffer A/B 交互绘制和跨帧 cascade 合并，本地黑屏预览不能说明算法无效。
- Pass / 状态结构：Common 定义 `c_dRes=16`、`nCascades=5`、`cubemapUsage`、`cascadeFetch`；Buffer A 是 lazy brush 鼠标平滑；Buffer B 保存 `.r=signed distance` 和 `.gba=emissivity`，用 Bezier SDF 连接笔刷轨迹；Cube A 把 cubemap texel 映射为 cascade 的空间/方向区间，`radiance` 射线查 SDF 发光并向上层 cascade 或 sky integral 合并；Image 从 cascade 0 插值 `fluence` 并叠加 SDF 边缘。
- 资源判断：没有模型资源；核心资源是交互绘制状态和 cubemap cascade history。keyboard 的 space/1 改变发光笔刷和临时光源。
- 当前预览问题：需要多帧 cubemap feedback 和默认/模拟鼠标轨迹；离线单帧若没有初始化 drawing/cascade，会显示黑屏。
- 后续排查动作：固定自动 mouse fallback 跑至少 `nCascades` 轮，导出 Buffer B SDF/emissivity、Cube A cascade 0/高层切片和最终 Image；拆成“Radiance Cascades 数据布局”和“交互 SDF 光源绘制”笔记。
