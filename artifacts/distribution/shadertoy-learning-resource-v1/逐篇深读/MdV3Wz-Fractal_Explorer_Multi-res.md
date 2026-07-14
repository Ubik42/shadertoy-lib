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

## 简介

一个可交互的 Mandalay 分形浏览器。它把相机状态、低分辨率距离预计算和全分辨率着色拆成多 pass，用粗距离作为起点加速复杂分形 raymarch。

## 视觉理解

截图是明亮的分形建筑/遗迹场景，近处有柱状结构，远处雾化成城市废墟般的空间。渲染效果完整，本地预览里交互相机停在默认位置，没有验证键鼠移动过程；musicstream 元数据没有参与画面生成。

## 代码理解与教学拆解

### 当前代码阅读

四段结构：Common、Buffer A、Buffer B、Image。Common 定义 Mandalay/Mandelbox 变体距离估计。`Map` 先做 Mandelbox box fold，再用 `DBFoldParallel` 对三个轴应用定制折叠，随后进行 sphere fold、scale/shift，并把 `orbitTrap` 写成颜色依据。

Buffer A 是相机状态缓冲。它在第 0 行少量像素里保存 camera position、rotation、base rotation、velocity 和时间。键盘通道读取 WASD/方向键/Shift/Space，速度带衰减和最大速度限制；相机位移前用 `Map(camPos)<0.002` 做碰撞回退。鼠标拖拽更新旋转。

Buffer B 是多分辨率加速的关键。它只在屏幕左下 1/4 区域运行，把当前相机和 ray 对应的粗略距离写到 buffer，`SphereRadius(t)` 随分辨率调整命中半径。Image pass 读取 `iChannel1` 的低分辨率距离 `recDis`，把它作为精细 `Scene` 的起点继续 raymarch，从而减少全分辨率起步距离估计成本。

Image pass 负责最终光照：用 noise texture 生成雾状 sky，`Shadow` 做少步软阴影，`GetNormal` 用距离估计法线，`DoLighting` 混合太阳光、背光、specular 和 ambient。材质颜色由 `orbitTrap` 的 x/y/z/r2 四个分量加权组合，最后做雾化、太阳散射、gamma、vignette 和开场 fade。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 多 Pass 管线、反馈 Buffer 与时间累积。辅助关联：Shader 内应用、小游戏、GUI 与文字系统、空间重复、镜像、折叠与分形距离估计、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：参考样本。

学习说明：

一个可交互的 Mandalay 分形浏览器。它把相机状态、低分辨率距离预计算和全分辨率着色拆成多 pass，用粗距离作为起点加速复杂分形 raymarch。

学习要点：
- 这是可交互 3D 分形浏览器，核心不是默认截图，而是相机状态、碰撞、低分辨率距离缓存和最终细化。
- Common 中的 Mandelbox/Mandalay 距离估计和 orbit trap 同时生成形体与材质信号。
- Buffer A 把相机位置、旋转、速度、时间写入固定 texel，并处理键盘移动、鼠标旋转和碰撞回退。
- Buffer B 在低分辨率区域预估当前 ray 的粗距离，Image pass 从 `recDis` 附近继续高分辨率 raymarch。
- Orbit trap 的 x/y/z/r2 分量被用于表面调色，说明分形迭代中间量可以直接变成材质特征。

练习方向：
- 第一阶段写相机状态寄存器。把 position、rotation、base rotation、velocity、time 存到前几个像素并跨帧读取，输出这些 texel 的调试图。先确认交互状态链路可靠。
- 第二阶段加入键鼠移动与碰撞回退。给普通 SDF 或简化分形场景接入 WASD/方向键/Shift/Space 和鼠标旋转，测试相机进入表面时如何回退或修正。
- 第三阶段实现低分辨率距离缓存。Buffer B 在低分辨率区域预估当前 ray 的粗距离，Image pass 从 `recDis` 附近继续 march。统计启用/禁用缓存的步数、错误缓存造成的穿透和画质损失。
- 第四阶段拆分形与材质。单独输出 Mandalay/Mandelbox 距离、orbit trap x/y/z/r2 通道，并把它们映射到颜色、粗糙度、发光或雾强度，理解分形迭代中间量的材质价值。
- 第五阶段录制运动采样。导出默认静态视角和 scripted camera path 两版，覆盖移动、碰撞和缓存稳定性。说明交互浏览器不能只靠静态截图代表完整体验。
- 第六阶段写资源边界。标明 musicstream 未被采样，视觉依赖 keyboard/mouse、状态 buffer、低分辨率距离缓存和噪声 texture；学习重点是 multi-res raymarch 加速与可探索空间。
- 增加状态 texel 映射表。列出 Buffer A 第 0 行每个 texel 存的 position、rotation、base rotation、velocity、time 和有效标记，并显示读写顺序。
- 做交互输入回放。用 scripted key/mouse 序列替代人工操作，记录速度衰减、碰撞回退、旋转更新和相机状态稳定性，让默认截图以外的浏览行为可验证。
- 做 multi-res 缓存误差热图。显示 Buffer B 的 `recDis`、Image 重新 march 的真实命中距离、二者差值、步数节省和错误缓存区域。
- 做 orbit trap 材质实验。分别用 x/y/z/r2 通道控制颜色、雾、specular 或 emission，展示分形中间量如何成为材质系统，而不是只做逃逸计数。
- 前端学习页建议把它作为“shader 内浏览器/状态系统”案例：状态寄存器、低分辨率缓存、分形折叠、orbit trap 材质、最终探索画面分开展示。

### 学习拆解与前端展示补充

- 这篇应作为 shader 内浏览器和 multi-res raymarch 加速案例。前端第一屏要显示 Common、Buffer A、Buffer B、Image 的职责图。
- Buffer A 状态寄存器必须可视化：第 0 行 texel 到 position、rotation、base rotation、velocity、time、有效标记的映射表和当前值。
- Buffer B 缓存要做误差热图：`recDis`、Image 重新 march 的命中距离、差值、节省步数、错误缓存区域和低分辨率采样格。
- 交互行为不能只靠默认截图：前端应提供 scripted key/mouse 回放，展示速度衰减、碰撞回退、旋转更新和缓存稳定性。
- 前端展示建议：做成“Fractal Explorer Multi-res 浏览器实验台”，包含状态 texel、输入回放、低分辨率距离缓存、缓存误差热图、orbit trap 材质通道、最终探索画面和 musicstream 未采样提示。

## 其他信息

### 可复用技巧

- 复杂 raymarch 可以先在低分辨率 buffer 中估计距离，再在 Image pass 从该距离附近细化。
- 相机状态适合存到固定像素，键鼠输入、速度、碰撞和旋转都能在 shader 内维护。
- Orbit trap 不只可用于分形逃逸图，也可作为 3D 分形表面的材质调色信号。

### 局限

- 本地渲染只验证默认视角，键鼠浏览没有在截图里体现；musicstream 元数据未被源码采样。
- 这条素材在 Windows 下原索引把文件夹写成尾随点号，本批已修正为实际目录名 `_`。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 音乐流缺口、键鼠交互、多 pass feedback、分形 raymarch 加速结构和默认视角未覆盖完整浏览行为。
- Pass / 状态结构：Common 定义 Mandalay/Mandelbox 变体距离估计，`DBFoldParallel`、sphere fold 和 orbit trap 共同决定形体与材质。Buffer A 在前几个 texel 保存 camera position、rotation、base rotation、velocity 和时间，读取 keyboard/mouse 更新 WASD/方向键/Shift/Space 移动、鼠标旋转和碰撞回退。Buffer B 读取相机状态，在低分辨率区域预估 `Scene` 距离；Image 读取 Buffer A 与 Buffer B 的 `recDis`，从粗距离附近继续精细 raymarch，再做 orbit-trap 材质、软阴影、雾、太阳散射、gamma 和 vignette。
- 资源判断：没有模型资源。Image ch3 声明了外部 musicstream，但源码没有采样 `iChannel3` 作为音频；Buffer A 的 ch3 是 keyboard。真正影响视觉的是噪声 texture、Buffer A 状态和 Buffer B 粗距离缓存。
- 预览边界：默认截图没有验证交互相机、碰撞回退和多分辨率加速在移动中的稳定性；音乐流缺口不应被视为视觉阻塞项。
- 调试建议：加 scripted camera path，导出低分辨率距离缓存可视化和最终 Image 对比；知识库拆“shader 相机状态寄存器”“low-res distance cache 加速 raymarch”“orbit trap 3D 分形材质”三个条目。

### 质量审计记录

- 审计日期：2026-07-08
- 审计结论：这条应作为可交互 3D 分形浏览器与 multi-res raymarch 加速案例进入教学手册。缩略图里的巨型分形空间、逆光雾化和密集结构层次，比默认截图更能说明它的“可探索空间”价值。
- 技术定位：Common 负责 Mandalay/Mandelbox 距离估计和 orbit trap 材质信号；Buffer A 把相机位置、旋转、速度、时间写入固定 texel，并处理键鼠输入与碰撞回退；Buffer B 输出低分辨率距离缓存；Image 从 `recDis` 附近继续 march 并完成光照、雾化和后期。
- 运行依赖判断：Image ch3 的 musicstream 没有被采样，Buffer A ch3 实际是 keyboard。视觉依赖是噪声 texture、状态 buffer、低分辨率距离缓存和交互输入，没有模型资源。
- 学习拆解建议：把 Buffer A 的状态寄存器可视化出来，再对比启用/禁用 Buffer B `recDis` 的步数与画质；单独输出 `orbitTrap` 的各通道，可帮助理解分形折叠如何同时生成形体和材质。
