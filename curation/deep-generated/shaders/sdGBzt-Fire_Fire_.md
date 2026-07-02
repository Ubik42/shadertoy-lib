# Fire!Fire!

```yaml
id: sdGBzt
name: Fire!Fire!
author: zguerrero
source_url: https://www.shadertoy.com/view/sdGBzt
local_folder: assets/love-top-1000/000184-sdGBzt-Fire_Fire_
render_sample: artifacts/render-samples/sdGBzt-Fire_Fire_.png
deep_status: reviewed_code_preview_limited
```

## 视觉判断

本地截图是黑屏，渲染时也出现 volume texture / texture overload 相关编译问题。因此当前样本不能展示原作的火焰外观。

从描述和源码看，这是一个可鼠标拖动火球的假流体火焰实验，视觉目标是用速度/力场反馈生成火焰扰动，再用暖色 gradient、glow 和简化法线光照着色。

## 代码理解

Common 只放 `EncodeForce`、`DecodeForce`、旋转矩阵和 `linearStep`。Buffer A 是初始化/注入力场：采样 volume noise，根据鼠标或自动移动圆形 mask 产生径向 force、随机扰动和向上浮力，并把 force 编码到 0-1。

Buffer B 是移动阶段：读取 source 和上一帧 force，加入 gravity 后用 `uv - force` 回采样，相当于简化 advection。Buffer C 是更新阶段：在 5x5 邻域里按 force magnitude 加权平均，施加 damping，再用 volume noise 给总力场旋转出 turbulence。Image pass 读取两个 buffer，把 force 长度映射到冷暗到白热的 `gradient`，叠加 source 的 glow，并用 force 构造伪 normal 做光照。

## 重写简介

一个三 buffer 假流体火焰 shader。它不解 Navier-Stokes，而是用噪声、mask、邻域平均、回采样 advection 和力场旋转制造火焰运动；最终以 force magnitude 和 glow mask 生成火焰颜色。

## 可复用技巧

- 对视觉火焰，force field 可以比真实速度/密度方程更容易控制。
- Encode/Decode force 能把有符号向量安全塞进普通 RG 通道。
- 初始化、移动、更新、显示拆成独立 pass，便于替换某一阶段。
- 用 force 当伪 normal 可以给 2D 火焰增加局部光照起伏。

## 局限

- 当前本地预览黑屏，需修复 volume texture 适配后再补视觉截图。
- 这是 fake fluid，缺少压力投影、不可压缩约束和真实密度传输。
- 效果依赖 Shadertoy volume noise 输入，离线运行要先补齐相同资源。
