# stochastic path tracer v1

```yaml
id: 4ddcRn
name: stochastic path tracer v1
author: otaviogood
source_url: https://www.shadertoy.com/view/4ddcRn
local_folder: assets/love-top-1000/000174-4ddcRn-stochastic_path_tracer_v1
render_sample: artifacts/render-samples/4ddcRn-stochastic_path_tracer_v1.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个灰色室内/走廊里的随机路径追踪场景，地面上有红色、青色、白色等反射/折射球体和水面块。画面带明显的 progressive path tracing 噪声，但材质反射、折射和环境光已经能读出来。

## 代码理解

两 pass：Buffer A 做路径追踪并把结果累加到自身，Image 读取 Buffer A 做 `sqrt((c.xyz*4096.0)/c.w)` 显示。Buffer A 同时支持 analytic ray tracing 和 SDF ray marching：`SceneIntersect` 测试一组随机球和材质展示球，`SceneMarch` 用 `DistanceToObject` 处理水面/水盒等 SDF 几何，最后取二者最近命中。

材质系统包含反射、折射、滤色、发光、diffuse 和散射概率。`TraceOneRay` 每次命中后用 Schlick fresnel 随机选择反射、折射或 diffuse bounce；如果材质 RGB fresnel 不同，还会随机保留单个色彩通道并乘 3，模拟波长拆分。散射介质由 `scatterStack` 管理，进入/离开折射物时 push/pop。每条路径先从相机向前追踪并记录 `colorHits`，最后从深到浅反向合成 diffuse 和 emission。

## 重写简介

一个教学型随机路径追踪器。它把解析球体和 SDF 水面放在同一场景里，支持反射、折射、滤色、简单体散射和环境贴图，并通过 Buffer A progressive accumulation 降噪。

## 可复用技巧

- 路径追踪场景可以同时保留 analytic intersection 和 SDF marching，按最近命中统一进入材质系统。
- 对 RGB fresnel 做随机单通道采样，是低成本展示色散/彩色反射的一种方式。
- 介质散射用 stack 管理 inside/outside 状态，比全局布尔更能处理嵌套折射。
- Buffer 自反馈累积时，Image pass 只负责曝光/开方显示，职责分离清楚。

## 局限

- Buffer 输出用 `colorSum/4096 + backpixel`，收敛和曝光强绑定，调参不直观。
- `NUM_SAMPLES=1`、`NUM_ITERS=7` 噪声明显，单帧预览只能看结构。
- 代码是实验性 path tracer，物理准确和实时性能之间做了很多近似。
