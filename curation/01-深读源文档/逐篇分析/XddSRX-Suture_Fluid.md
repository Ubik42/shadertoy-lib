# Suture Fluid

```yaml
id: XddSRX
name: Suture Fluid
author: cornusammonis
source_url: https://www.shadertoy.com/view/XddSRX
local_folder: assets/love-top-1000/000363-XddSRX-Suture_Fluid
render_sample: artifacts/render-samples/XddSRX-Suture_Fluid.png
deep_status: reviewed_visual_and_code_fake_fluid_state
```

## 简介

一个二维反馈状态场的假流体系统。它在 Buffer A 中保存方向和散度，反向平流历史状态，并用 laplacian、curl、divergence、旋转和自放大规则让边界持续卷曲、分叉和缝合；最终 Image pass 将状态向量映射成蓝橙色的粘性指进图案。

## 视觉理解

截图是蓝、橙、黄交织的假流体纹理，边界像被缝合或拉扯出的褶皱。它不是一池真实液体，而是一个二维状态场在持续旋转、扩散、挤压后形成的 viscous-fingering 风格图案。

## 代码理解与教学拆解

### 当前代码阅读

两 pass 反馈系统。Buffer A 保存核心状态，Image pass 只负责把状态可视化。状态向量里 `uv.x` 和 `uv.y` 是二维方向/速度分量，`uv.z` 是 divergence。`advect` 做反向平流，并用 3x3 高斯权重取邻域，避免直接采样造成的粗糙跳变。

Buffer A 的 `mainImage` 对九邻域计算 laplacian、curl 和 divergence。curl 被转换成旋转角 `sc`，laplacian 和 divergence 控制扩散、压力/散度修正与自放大，再把 advected 结果旋转更新。鼠标会向状态场注入局部方向扰动，前 10 帧或按空格时用噪声重置。Image pass 把三维状态归一化后用 cross product 映射成彩色，同时用 `norm.z` 给散度区域加亮。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Hash、随机、噪声与 fBM。难度 4，定位：进阶样本。

学习说明：

一个二维反馈状态场的假流体系统。它在 Buffer A 中保存方向和散度，反向平流历史状态，并用 laplacian、curl、divergence、旋转和自放大规则让边界持续卷曲、分叉和缝合；最终 Image pass 将状态向量映射成蓝橙色的粘性指进图案。

学习要点：
- Suture Fluid 是 fake fluid 状态系统，不是 Navier-Stokes；它用三通道纹理设计出会卷曲、缝合、扩散的视觉场。
- `xy` 可以表示方向/速度近似，`z` 表示 divergence，这种自定义状态比完整速度/压力场更轻。
- 反向平流上一帧状态并做九邻域高斯平滑，是反馈纹理稳定演化的基础。
- 邻域 laplacian、curl、divergence 分别控制扩散、旋转和散度修正，学习时应逐项开关观察。
- 把 curl 转成旋转角再旋转方向场，是产生缝合边界和粘性指进感的核心技巧。

练习方向：
- 第一阶段观察状态通道。只显示 Buffer A 的 `xy` 方向场、`z` divergence 和状态长度，用空格 reset 后记录 10/120/600 帧的状态变化。
- 第二阶段实现反向平流。写 `advect` 的反向回采和九邻域高斯平滑，单独输出回采坐标、平滑前状态和平滑后状态。
- 第三阶段加入邻域算子。逐步加入 laplacian、curl、divergence 三个邻域量，每一项都单独输出热力图。
- 第四阶段调 curl 旋转。调 `cs/ls/ds/ad/pwr` 等参数，并把 curl 转成旋转角更新方向场，比较缝合边界、粘性指进、过度扩散和数值爆炸四种状态。
- 第五阶段测试交互扰动。加入鼠标扰动和 reset 键，观察局部输入如何被历史反馈放大；记录 reset 帧数、输入半径和方向强度。
- 第六阶段拆 Image 调色。Image pass 先做灰度、方向色、divergence 色，再做蓝橙最终调色，避免只看漂亮结果而看不懂状态。
- 第七阶段写方法边界。明确这是三通道 fake fluid 状态系统，不是 Navier-Stokes 压力投影；核心是 advect -> curl rotation -> divergence update。
- 第八阶段做数值稳定表。扫描 `cs/ls/ds/ad/pwr`、时间步长和衰减，标出收敛、持续卷曲、扩散消失和爆炸发散四个区域；假流体的学习价值在可控反馈，而不是只看单帧漂亮图案。
- 第九阶段做交互绘制应用。把鼠标轨迹当作缝合线、裂缝或墨水边界注入方向场，观察状态场如何把人工输入转成流体样纹理，方便迁移到 UI 背景或图案生成工具。

## 其他信息

### 可复用技巧

- 自定义状态场可以用 `xy` 表示方向、`z` 表示散度，不必模拟完整速度/压力场。
- 反向平流 + 邻域模糊是稳定反馈纹理的基础结构。
- curl 转角度再旋转状态，是制造缝合边界和卷曲流线的有效技巧。

### 局限

- 作者明确称为 fake fluid，不是严格流体力学求解器。
- 视觉依赖历史演化；短时间预览不一定出现最复杂的缝合纹理。
- Image pass 是状态可视化，真正的效果解释必须看 Buffer A。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 Top 深读、reaction/advection/diffusion 主题、keyboard reset、多 pass feedback 和预览仅覆盖视觉；需要解释它的“假流体”状态变量。
- Pass / 状态结构：Buffer A 保存三通道状态，`xy` 是方向/速度近似，`z` 是 divergence。`advect` 对上一帧做反向平流并用九邻域平滑；主更新计算 laplacian、curl、divergence，把 curl 转成旋转角 `sc`，再结合扩散、散度修正和自放大更新方向。鼠标可注入局部方向，前 10 帧或按空格 `reset()` 用 simplex noise 初始化。Image pass 读取状态，normalize 后用 cross product 生成蓝橙颜色，并用 `norm.z` 加亮散度。
- 资源判断：没有模型资源；依赖 feedback buffer、keyboard reset、鼠标扰动和一张纹理。视觉核心在 Buffer A，不在最终 Image 的简单调色。
- 预览边界：默认截图是某个历史状态；需要记录初始化帧数、reset 是否触发、鼠标是否参与，才能比较不同运行结果。
- 调试建议：导出 reset 后 10/120/600 帧状态图，并保存 Buffer A 原始 RGB；知识库拆“custom three-channel fake fluid state”“curl-driven rotation update”“divergence colored state visualization”三个条目。

### 质量审计记录

复查日期：2026-07-08

- 分类结论：归入“假流体状态场 / 反向平流 / curl 驱动旋转 / divergence 可视化 / 键鼠 reset 与扰动”。它不是 Navier-Stokes 压力投影求解器，也不是材质表面 shader；学习重点是如何设计一个三通道状态系统，让二维纹理自己卷曲、分叉和缝合。
- 源码证据：Buffer A 明确把 `uv.x`、`uv.y` 当方向/速度近似，把 `uv.z` 当 divergence；`advect` 从上一帧反向回采，并用九邻域高斯权重平滑。主更新计算 laplacian、curl、divergence，`sc = cs * sign(curl) * pow(abs(curl), pwr)` 把 curl 转成旋转角，再更新状态。
- 交互与初始化：`iFrame<10 || reset()` 会用 simplex noise 初始化，空格键触发 reset；鼠标附近用距离权重 `m` 向 `abd.xy` 注入局部方向。这说明静态截图只是某个状态，完整教学应看 reset 后多帧演化。
- 显示证据：Image pass 没有复杂几何，只把状态归一化后用 `cross(norm.xyz, vec3(...))` 映射成蓝橙色，并用 `norm.z` 加亮散度区域。本地样张可信，显示的是已经展开的缝合状二维状态场。
- 教学拆法：先单独观察 Buffer A 的 RGB 状态，再解释 `advect -> curl angle -> divergence update -> color mapping` 四步；练习题可以让学生调 `cs/ls/ds/ad`，比较边界卷曲和扩散稳定性。
