# Fire!Fire!

```yaml
id: sdGBzt
name: Fire!Fire!
author: zguerrero
source_url: https://www.shadertoy.com/view/sdGBzt
local_folder: assets/love-top-1000/000184-sdGBzt-Fire_Fire_
render_sample: artifacts/render-samples/sdGBzt-Fire_Fire_.png
deep_status: reviewed_visual_and_code_fake_fluid_fire_preview_issue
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

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 volume texture 编译/预览问题、多 pass fake-fluid 管线和火焰力场样本价值；当前黑屏应归因到 volume sampler 兼容和 feedback 初始化。
- Pass / 状态结构：Common 提供 `EncodeForce/DecodeForce`；Buffer A 从 volume noise 和鼠标/自动圆形 mask 生成径向 force、随机扰动、向上浮力和 source mask；Buffer B 读取 source 与上一帧 force，加入 gravity 后用 `uv-force` 回采样，形成简化 advection；Buffer C 在 5x5 邻域按 force magnitude 加权平均、damping，并用 volume noise 旋转力场制造 turbulence；Image 根据 force magnitude 做 fire gradient，叠加 source glow，用 force 构造伪 normal 光照。
- 资源判断：没有模型资源；唯一外部资源是 volume noise `.bin`，不是几何资产。火焰是 buffer force field 与 source mask 的反馈视觉。
- 当前预览问题：本地黑屏/编译问题集中在 volume texture 和 texture overload；修好 volume sampler 后还需要等待 feedback 稳定。
- 后续排查动作：补 renderer 的 volume texture 回归样例，导出 Buffer A source/force、Buffer B advection、Buffer C turbulence 和 Image；知识库拆“有符号 force 编码”“fake-fluid fire advection”“force-as-normal 着色”条目。

## 质量审计记录

复查日期：2026-07-08

- 分类结论：归入“fake-fluid fire / force-field feedback / volume-noise input / glow fire shading”。这是视觉驱动的力场反馈火焰，不是完整 Navier-Stokes 流体，也不是模型或贴图火焰素材。
- 源码证据：Buffer A 从 volume noise、鼠标/自动圆形 mask 生成 source 与 force；Buffer B 用 `uv - force` 回采样 source/force，形成简化 advection；Buffer C 用 5x5 邻域按 force magnitude 做平均、damping，再用 volume noise 旋转 totalForce 制造 turbulence；Image 以 force length 映射 `gradient`，叠加 source glow，并把 force 当伪 normal 做光照。
- 预览状态：当前 preview capability 已能识别 volume 输入，但本地 render sample 仍是黑屏，和原作缩略图的暖色烟火效果不一致。因此 `deep_status` 保留 preview issue，后续应继续排查 volume sampler、feedback 初始化和渲染帧数。
- 教学拆法：先讲 `EncodeForce/DecodeForce` 如何把有符号力塞进 RG，再讲 Buffer B 的回采样移动，最后讲 Buffer C 的邻域平均与 turbulence。这个案例适合学习“看起来像流体”的工程近似，而不是学习物理正确流体。
