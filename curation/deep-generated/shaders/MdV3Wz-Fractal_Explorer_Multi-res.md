# Fractal Explorer Multi-res.

```yaml
id: MdV3Wz
name: Fractal Explorer Multi-res.
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/MdV3Wz
local_folder: assets/love-top-1000/000165-MdV3Wz-Fractal_Explorer_Multi-res_
render_sample: artifacts/render-samples/MdV3Wz-Fractal_Explorer_Multi-res..png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是明亮的分形建筑/遗迹场景，近处有柱状结构，远处雾化成城市废墟般的空间。渲染效果完整，本地预览里交互相机停在默认位置，没有验证键鼠移动过程；musicstream 元数据没有参与画面生成。

## 代码理解

四段结构：Common、Buffer A、Buffer B、Image。Common 定义 Mandalay/Mandelbox 变体距离估计。`Map` 先做 Mandelbox box fold，再用 `DBFoldParallel` 对三个轴应用定制折叠，随后进行 sphere fold、scale/shift，并把 `orbitTrap` 写成颜色依据。

Buffer A 是相机状态缓冲。它在第 0 行少量像素里保存 camera position、rotation、base rotation、velocity 和时间。键盘通道读取 WASD/方向键/Shift/Space，速度带衰减和最大速度限制；相机位移前用 `Map(camPos)<0.002` 做碰撞回退。鼠标拖拽更新旋转。

Buffer B 是多分辨率加速的关键。它只在屏幕左下 1/4 区域运行，把当前相机和 ray 对应的粗略距离写到 buffer，`SphereRadius(t)` 随分辨率调整命中半径。Image pass 读取 `iChannel1` 的低分辨率距离 `recDis`，把它作为精细 `Scene` 的起点继续 raymarch，从而减少全分辨率起步距离估计成本。

Image pass 负责最终光照：用 noise texture 生成雾状 sky，`Shadow` 做少步软阴影，`GetNormal` 用距离估计法线，`DoLighting` 混合太阳光、背光、specular 和 ambient。材质颜色由 `orbitTrap` 的 x/y/z/r2 四个分量加权组合，最后做雾化、太阳散射、gamma、vignette 和开场 fade。

## 重写简介

一个可交互的 Mandalay 分形浏览器。它把相机状态、低分辨率距离预计算和全分辨率着色拆成多 pass，用粗距离作为起点加速复杂分形 raymarch。

## 可复用技巧

- 复杂 raymarch 可以先在低分辨率 buffer 中估计距离，再在 Image pass 从该距离附近细化。
- 相机状态适合存到固定像素，键鼠输入、速度、碰撞和旋转都能在 shader 内维护。
- Orbit trap 不只可用于分形逃逸图，也可作为 3D 分形表面的材质调色信号。

## 局限

- 本地渲染只验证默认视角，键鼠浏览没有在截图里体现；musicstream 元数据未被源码采样。
- 这条素材在 Windows 下原索引把文件夹写成尾随点号，本批已修正为实际目录名 `_`。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 musicstream 缺口、键鼠交互、多 pass feedback、分形 raymarch 加速结构和默认视角未覆盖完整浏览行为。
- Pass / 状态结构：Common 定义 Mandalay/Mandelbox 变体距离估计，`DBFoldParallel`、sphere fold 和 orbit trap 共同决定形体与材质。Buffer A 在前几个 texel 保存 camera position、rotation、base rotation、velocity 和时间，读取 keyboard/mouse 更新 WASD/方向键/Shift/Space 移动、鼠标旋转和碰撞回退。Buffer B 读取相机状态，在低分辨率区域预估 `Scene` 距离；Image 读取 Buffer A 与 Buffer B 的 `recDis`，从粗距离附近继续精细 raymarch，再做 orbit-trap 材质、软阴影、雾、太阳散射、gamma 和 vignette。
- 资源判断：没有模型资源。Image ch3 声明了外部 musicstream，但源码没有采样 `iChannel3` 作为音频；Buffer A 的 ch3 是 keyboard。真正影响视觉的是噪声 texture、Buffer A 状态和 Buffer B 粗距离缓存。
- 当前预览问题：默认截图没有验证交互相机、碰撞回退和多分辨率加速在移动中的稳定性；musicstream 缺口不应被视为视觉阻塞项。
- 后续排查动作：加 scripted camera path，导出低分辨率距离缓存可视化和最终 Image 对比；知识库拆“shader 相机状态寄存器”“low-res distance cache 加速 raymarch”“orbit trap 3D 分形材质”三个条目。

## 质量审计记录

- 审计日期：2026-07-08
- 审计结论：这条应作为可交互 3D 分形浏览器与 multi-res raymarch 加速案例进入教学手册。缩略图里的巨型分形空间、逆光雾化和密集结构层次，比默认截图更能说明它的“可探索空间”价值。
- 技术定位：Common 负责 Mandalay/Mandelbox 距离估计和 orbit trap 材质信号；Buffer A 把相机位置、旋转、速度、时间写入固定 texel，并处理键鼠输入与碰撞回退；Buffer B 输出低分辨率距离缓存；Image 从 `recDis` 附近继续 march 并完成光照、雾化和后期。
- 运行依赖判断：Image ch3 的 musicstream 没有被采样，Buffer A ch3 实际是 keyboard。视觉依赖是噪声 texture、状态 buffer、低分辨率距离缓存和交互输入，没有模型资源。
- 学习拆解建议：把 Buffer A 的状态寄存器可视化出来，再对比启用/禁用 Buffer B `recDis` 的步数与画质；单独输出 `orbitTrap` 的各通道，可帮助理解分形折叠如何同时生成形体和材质。
