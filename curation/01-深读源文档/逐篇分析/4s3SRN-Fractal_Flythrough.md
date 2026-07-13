# Fractal Flythrough

```yaml
id: 4s3SRN
name: Fractal Flythrough
author: Shane
source_url: https://www.shadertoy.com/view/4s3SRN
local_folder: assets/love-top-1000/000293-4s3SRN-Fractal_Flythrough
render_sample: artifacts/render-samples/4s3SRN-Fractal_Flythrough.png
deep_status: reviewed_visual_and_code_fractal_architecture_flythrough_material_quality
```

## 简介

一个程序分形建筑飞行 shader：它用多尺度 `fract` 折叠空间，在网格中生成管网、面板和金属条，再用对象 ID 选择不同材质。raymarch 命中阈值随距离放宽，反射单独低步数追踪，最终形成高速穿越金属/木质分形隧道的画面。

## 视觉理解

截图是一个向下延伸的金属分形隧道或机械城市井道。大量矩形梁、面板和管状结构按网格重复，材质有木色、铜色、灰金属和暗色反射，透视中心很深，像相机正在穿过一个程序生成的巨大构造体。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass。`map` 是核心：它把空间反复 `fract` 到不同尺度的格子里，构造两个交织的对象族。灰色部分像 Menger/tube lattice，用 `min(max(...))` 形成三轴管网；金色和木色面板则用重复的 panel 距离、strip 区域和第二层小结构组合。`objID` 用 `step` 根据 tube/panel/strip 的相对距离决定材质类型。

`trace` 走 92 步，步长乘以 `.8`，并且命中阈值随距离增大：`0.001*(t*.25+1.)`。这牺牲远处精度来换速度和画面稳定。反射只用 `refTrace` 16 步，因为反射在画面中是辅助信息。后续用 normal、AO、texture bump 和 cubemap/reflection 做金属/木材质。

相机路径不是直线，而是通过 `camPath`、Catmull 等函数在分形空间中穿行，因此视觉上有飞越巨大结构内部的感觉。

### 教学拆解建议

- 教学书中应归入“分形/重复建筑飞行”章节，并和 Warped Extruded Skewed Grid、Menger Tunnel 类样本对照。
- 可补“距离场中全局 objID 的风险”提示：normal/reflection 采样会改写 ID，必须及时保存。
- 前端标签建议增加 fractal-architecture、catmull-camera、triplanar-material。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：大型场景组织、材质 ID、模块化与镜头、反射、折射、Fresnel 与玻璃/水/晶体。难度 4，定位：核心样本。

学习说明：

一个程序分形建筑飞行 shader：它用多尺度 `fract` 折叠空间，在网格中生成管网、面板和金属条，再用对象 ID 选择不同材质。raymarch 命中阈值随距离放宽，反射单独低步数追踪，最终形成高速穿越金属/木质分形隧道的画面。

学习要点：
- 这篇是分形建筑空间、样条飞行相机和三平面材质工程的综合样本。
- `map()` 用多个尺度的 `fract` cell folding 生成灰色管网、木/金面板和小型结构，复杂度来自空间重复。
- `objID` 由距离场竞争和 `step` 比较派生，材质分类不一定需要显式对象系统。
- 全局 `objID` 在 normal/reflection 等多次 `map` 采样时可能被改写，命中后必须及时保存。
- `trace` 远处命中阈值随距离放宽，用精度换速度和飞行画面稳定。
- 反射只用 16 步低质量追踪，因为它服务材质丰富度，不是主观察路径。
- `setCamPath/camPath` 用 Catmull-Rom 样条穿过 16 个节点，look-at 提前半个时间单位制造飞行感，但 up-vector 翻转是实际风险。
- `tex3D/texBump`、AO、点光、伪反射、cubemap 高光和雾共同把抽象结构包装成金属/木质井道。

练习方向：
- 先只实现灰色管网的多尺度 `fract` folding，并用单色显示结构；把 4、2、1.5、3 等不同尺度的 cell 分别开关，观察空间重复如何从空盒子变成三轴骨架。
- 加入 panel、strip 和小结构，让管网、木面板、金属条互相竞争距离；每一类结构先输出自己的距离灰度图，再进入 `min/max` 合成，避免材质层混在一起后看不出谁贡献了形状。
- 用距离比较派生 `objID`，输出材质调试色，并练习在命中后缓存 ID；特别注意 normal、AO、reflection 等二次 `map()` 采样会改写全局 ID，命中点的材质必须及时保存。
- 分别测试固定阈值和随距离放宽阈值的 trace，记录远处细节、速度和闪烁差异；飞行隧道类场景通常愿意牺牲远景精度换稳定帧率，但近景不能因此糊掉。
- 搭建 Catmull-Rom 飞行相机，先只显示路径点、当前位置和 look-at 位置，再接入场景；专门检查 look-ahead 时间、up-vector 和 camera flipping，复杂路径相机的朝向稳定需要单独处理。
- 给路径节点做一版低速调试模式和高速展示模式，对比速度变化对空间尺度感、运动模糊需求和远景 alias 的影响；不要只在最终高速镜头里调几何。
- 最后添加 triplanar texture、bump、低步数反射和 fog，把灰模空间推进到完整材质场景；建议按“灰模、材质、反射、雾”四张截图保存，以便教学书解释画面可信度的来源。
- 文档中把它归为“分形建筑空间 + 样条飞行相机 + 三平面材质”的综合样本。它不是具体建筑资产，而是空间折叠、材质 ID、相机路径和低成本反射共同制造的飞行体验。
- 增加 multi-scale fract-cell inspector。显示各尺度 `fract` folding、cell 坐标、管网距离、panel/strip 距离、小结构距离和最终 `map` 合成。
- 做 objID/material 调试。展示距离竞争、`step` 分类、命中后缓存 ID、normal/AO/reflection 二次采样改写 ID 的风险和材质色调试图。
- 建 Catmull camera path 面板。显示 16 个路径节点、当前位置、look-ahead 点、up vector、速度、低速/高速模式和 camera flipping 检查。
- 做材质与性能分层。并排展示灰模、triplanar 纹理、bump、AO、16 步反射、cubemap 高光、雾化和最终画面。
- 前端展示建议：提供 fract-cell folding viewer、objID/material debugger、Catmull camera-path editor、trace-threshold/reflect-step controls、material/fog layer toggles 和“分形建筑飞行空间非具体建筑资产”提示。

## 其他信息

### 可复用技巧

- 多个 `fract(q / scale) * scale` 层可以组合出不同尺度的建筑重复结构。
- 对象 ID 不一定要用分支，`step` 比较距离场也能得到材质分类。
- 远处命中阈值随距离放宽，是飞行类复杂场景常见的速度换质量策略。
- 反射 raymarch 可以显著少于主 raymarch，只要反射不是主要观察对象。

### 局限

- `map` 为性能做了融合，逻辑可读性不如拆开的建模函数。
- 材质分类依赖全局 `objID`，并不适合直接改成纯函数式距离场。
- 重复结构美感强，但缺少可解释的真实建筑语义。

### 二次复查记录

Fractal Flythrough 是“分形建筑空间 + 样条相机路径”的综合样本。它的画面像 steampunk/机械井道，但实际不是手工建筑建模，而是多层 `fract` 空间重复、管网/面板距离场和材质 ID 组合出的抽象构造体。学习时要把它拆成空间结构、相机路径、材质工程三条线。

空间结构由两类交织对象组成。灰色金属管网在 4x4x4、2x2x2、1.5 与 3 倍尺度上反复把空间折回 cell，再用 `min(max(...))` 形成三轴管状骨架；金色/木色面板则使用重复 panel、strip 区域和小型 `pan2` 结构。`objID = 1 + step(...)` 用距离比较标出木、金属、金条，说明材质分类可以从距离场竞争关系中派生。

相机路径是这篇的另一个重点。`setCamPath` 选出 16 个开放节点，`camPath` 用 Catmull-Rom 在节点之间平滑穿行，`lk = camPath(speed + .5)` 作为 look-at，让观众感觉相机真的在结构内部飞行。作者注释里提到 up-vector/camera flipping 问题，这正是 3D 程序相机教学里很实际的坑。

材质工程也很完整：主 raymarch 92 步，远处命中阈值随距离放宽；反射只走 16 步；法线用中心差分；纹理通过 triplanar `tex3D` 投射并用 `texBump` 做细小 bump；最终加 AO、点光、伪反射、cubemap 高光和距离雾。它展示了复杂场景不是靠单个技巧，而是靠空间重复、相机、材质和性能取舍共同成立。

### 质量审计记录

这篇应归入“分形建筑空间 + 样条飞行相机 + 三平面材质”。它不是具体建筑资产，而是把空间多尺度 `fract` 折叠成金属管网、木/金面板和抽象结构，再用相机路径穿行来制造巨大空间感。

`map()` 同时构造两类交织对象：灰色管网通过 4、2、1.5、3 等尺度的 cell folding 和 `min/max` 形成三轴骨架；金色/木色面板通过 panel、strip 和小尺度 `pan2` 结构与管网竞争距离。`objID` 由 `step` 比较距离得出，说明材质分类可以从距离场竞争关系派生。

飞行感来自 `setCamPath()` 与 `camPath()` 的 Catmull-Rom 样条。相机在 16 个开放节点之间穿过，look-at 点提前半个时间单位，形成穿越井道的连续镜头。作者注释中的 up-vector/camera flipping 问题也适合写进教学：复杂路径相机的朝向稳定不是免费获得的。

源码未发现标准许可声明。教材复用应提炼“多尺度重复结构 / 材质 ID 保存 / 低步数反射 / 样条相机”四个技巧，而不是把整段 `map()` 当通用建筑生成器。
