# Multiple Transparency

```yaml
id: XtyGWD
name: Multiple Transparency
author: P_Malin
source_url: https://www.shadertoy.com/view/XtyGWD
local_folder: assets/love-top-1000/000152-XtyGWD-Multiple_Transparency
render_sample: artifacts/render-samples/XtyGWD-Multiple_Transparency.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是棋盘桌面上的透明/反射静物：蓝紫玻璃球、红色透明小球和酒杯。透明物体之间有折射、反射和高光，整体偏暖色电影调色。

## 代码理解

两 pass 结构。Buffer A 是主场景渲染，Image 是景深与 tonemap。Buffer A 顶部定义 camera、SDF trace、surface lighting 和环境函数，核心实验在 `Scene_GetColorAndDepth`：它用固定长度 `RayInfo rayStack[12]` 手动模拟递归光线。

每条 ray 命中后先算 surfaceInfo 和 Fresnel。透明材质会创建折射子 ray，反射材质会创建反射子 ray，并把子 ray 的 index 存在 `iChild0/iChild1`。前向遍历阶段只生成 ray 树，反向遍历阶段从 stack 尾部向前累积子 ray 颜色，再应用玻璃/酒液吸收和 FX。这样在 GLSL 没有递归的情况下也能处理多层透明。

场景 SDF 包括地面、两个 gloss paint 球、玻璃球/碗、酒杯和酒液。`Scene_GetSurfaceInfo` 按 material id 设置 albedo、R0、smoothness、transparency 和 refractive index；玻璃和酒液分别有不同折射率和颜色 extinction。Image pass 从 Buffer A 读取颜色和 CoC，用黄金角 32 taps 做景深 gather，再做暖色 ColorGrade 和 Tonemap。

## 重写简介

一个手动 ray stack 的多透明物体实验。它在 Buffer A 中构造反射/折射子光线栈，反向累积颜色和吸收，再由 Image pass 做景深和调色，展示多层玻璃、酒液和高光互相穿透的效果。

## 可复用技巧

- GLSL 中无法递归时，可以用固定数组模拟 ray tree，再反向合成子 ray。
- 透明材质需要同时记录当前 inside object 和 refractive index，才能判断出入介质。
- 子 ray 的能量阈值可用于早停，防止反射/折射栈爆满。
- CoC 写入 alpha 后再做单独景深 pass，是 Shadertoy 多 pass 中常见结构。

## 局限

- `RAY_STACK_SIZE` 固定为 12，多层复杂透明会被截断。
- 折射、吸收和景深均为演示级近似，不是完整 path tracing。
- 代码把材质、场景和 stack 调度放在一个大 Buffer 中，后续维护成本高。
