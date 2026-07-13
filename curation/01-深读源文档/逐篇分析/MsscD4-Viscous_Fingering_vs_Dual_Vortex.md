# Viscous Fingering vs Dual Vortex

```yaml
id: MsscD4
name: Viscous Fingering vs Dual Vortex
author: Flexi
source_url: https://www.shadertoy.com/view/MsscD4
local_folder: assets/love-top-1000/000116-MsscD4-Viscous_Fingering_vs_Dual_Vortex
thumbnail: assets/love-top-1000/000116-MsscD4-Viscous_Fingering_vs_Dual_Vortex/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_feedback_cellular_fluid
```

## 简介

一个带鼠标双涡旋扰动的连续元胞自动机。Buffer A 用 3x3 邻域计算 laplacian、curl 和 divergence 来演化三通道状态；Buffer D 记录上一帧鼠标；拖动时坐标场先被双涡旋 warp，再继续反馈演化，Image pass 把状态 z 分量调色成彩色 viscous fingering。

## 视觉理解

画面是高密度彩色枝状纹理，像 viscous fingering、反应扩散和流体涡旋混合在一起。青色、橙色、红色分支互相挤压，局部呈现油墨扩散或细胞自动机的自组织结构。

原始标签包括：fader, finger, smear。原始描述说明它是 continuous cellular automata，等待鼠标拖动触发 dual vortex texture warp gesture，并且是对 `Xst3Dj` Viscous Fingering 的 fork/致敬。

## 代码理解与教学拆解

### 当前代码阅读

这是 Buffer A + Buffer D + Image 的三 pass feedback shader。Buffer D 在一个很小的区域写入当前 `iMouse.xyzw`，供下一帧读取，从而计算鼠标位移。Buffer A 是核心状态场，前三通道保存连续 CA 状态，前 10 帧用噪声纹理初始化。

Buffer A 先通过 `mouseDelta()` 读取 Buffer D 里的上一帧鼠标。如果鼠标拖动存在，`vortex_pair_warp()` 会在鼠标位置两侧构造一对反向旋转的涡旋：`vortex_warp()` 使用复数乘法旋转局部坐标，`warpFilter()` 控制影响范围。这个 warp 会先扭曲采样坐标，再读取上一帧 Buffer A。

随后 Buffer A 读取 3x3 邻域，使用中心、边、角三组权重计算 laplacian；根据邻域向量差分计算 curl 和 divergence。curl 经过 `sign(curl) * pow(abs(curl), pwr)` 变成局部旋转角，divergence 和 laplacian of divergence 影响扩散/收缩。最终把更新后的 `(a,b,div)` clamp 到 [-1,1] 存回 buffer。

Image pass 很轻：读取 Buffer A 的 xyz，normalize 后取 `norm.z`，再用一行调色把正负和强度映射成蓝黑到黄橙的分支纹理。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer Buffer A | 0:4dfGRr |
| Buf A | buffer | `buffer_a.glsl` | 1:texture `/media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png`<br>0:buffer self-feedback<br>2:buffer Buffer D | 0:4dXGR8 |
| Buf D | buffer | `buffer_d.glsl` | - | 0:XdfGR8 |

### 教学拆解建议

- 与原始 `Xst3Dj` Viscous Fingering 做差异对比：新增 dual vortex mouse warp 和彩色调色。
- 给前端预览加“拖动产生涡旋”的交互说明和动态图。
- 把 Buffer A 的 x/y/z 通道分别输出，解释状态场和最终颜色之间的关系。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Shader 内应用、小游戏、GUI 与文字系统、Hash、随机、噪声与 fBM。难度 4，定位：进阶样本。

学习说明：

一个带鼠标双涡旋扰动的连续元胞自动机。Buffer A 用 3x3 邻域计算 laplacian、curl 和 divergence 来演化三通道状态；Buffer D 记录上一帧鼠标；拖动时坐标场先被双涡旋 warp，再继续反馈演化，Image pass 把状态 z 分量调色成彩色 viscous fingering。

学习要点：
- 把上一帧鼠标写入单独 buffer，是 Shadertoy 中计算 mouse delta 的常见办法。
- 局部涡旋不必改状态值，可以先 warp 采样坐标，再读取 feedback 状态。
- curl/divergence/laplacian 的组合能生成流体感强但成本低的连续 CA。
- 显示 pass 保持极简，调色和状态演化解耦，方便换 palette。

练习方向：
- 第一阶段用 Buffer D 只记录上一帧鼠标。实现 `mouseDelta()`，显示当前鼠标、上一帧鼠标、拖拽向量和速度大小，确认交互状态缓存正确。
- 第二阶段单独实现 `vortex_warp()` 和 `vortex_pair_warp()`。在测试网格、棋盘格和坐标色上显示双涡旋如何扭曲采样坐标，先不要接入 feedback 状态。
- 第三阶段在 Buffer A 中先对采样坐标做 `vortex_pair_warp()`，再读取上一帧状态。对比“直接往状态里涂颜色”和“先扭曲坐标再反馈”的差异，理解鼠标是扰动状态场的流向，而不是简单画笔。
- 第四阶段拆状态通道。分别可视化 Buffer A 的 x/y/z、laplacian、curl、divergence、clamp 后状态和 Image 调色输入，再逐项开启连续 CA 更新，理解每个数学量在纹理演化中的职责。
- 第五阶段与原始黑白 `Viscous Fingering` 对照。保持状态演化相同，分别加入 dual vortex warp、palette 和交互拖拽，观察交互体验、流体语义和最终图案如何变化。
- 最后写清物理边界：它不是压力投影流体，也不是真实黏性指进模拟；它是低成本连续 CA、feedback 状态场和交互坐标 warp 的视觉系统。
- 做参数稳定性表：`cs/ls/ps/ds/pwr` 等核心权重逐项微调，记录稳定纹理、过度扩散、爆炸饱和和冻结不动的边界。反馈 CA 的学习重点之一是参数稳定域。
- 设计交互录制：无拖动自然演化、慢速拖动、快速拖动、圆形拖动四段短视频，旁边显示 mouse delta 和 vortex 强度。这个 shader 的价值必须通过拖拽扰动展示。
- 做重置/初始化流程：前 10 帧噪声初始化、运行中重置、冻结状态恢复三种路径分别截图。反馈类 shader 如果没有清晰初始化策略，很难稳定复现。

### 学习拆解与前端展示补充

- 推荐学习定位：它是 feedback 状态场与连续元胞自动机的交互样本，适合放在 buffer 反馈、鼠标 delta、邻域采样和流体风格纹理之后。
- 前端必须强调交互：无拖动时容易误解为普通纹理，拖动产生 dual vortex warp 才能看出 Buffer D 记录上一帧鼠标的价值。
- 调试通道建议：显示 Buffer A 的 x/y/z、laplacian、curl、divergence、vortex warp 坐标、Image 调色输入和最终颜色。
- 教学边界：它使用流体术语但不是 Navier-Stokes，没有压力投影和真实黏度；应归为视觉 CA 和状态场自组织。
- 前端展示建议：做成“反馈流体纹理实验页”，提供鼠标拖拽录制、初始化/重置按钮、状态通道切换和参数稳定性表。

## 其他信息

### 可复用技巧

- 把上一帧鼠标写入单独 buffer，是 Shadertoy 中计算 mouse delta 的常见办法。
- 局部涡旋不必改状态值，可以先 warp 采样坐标，再读取 feedback 状态。
- curl/divergence/laplacian 的组合能生成流体感强但成本低的连续 CA。
- 显示 pass 保持极简，调色和状态演化解耦，方便换 palette。

### 局限

- 这是视觉连续 CA，不是真实 Navier-Stokes，也不模拟黏度和压力求解。
- 不拖动鼠标时，256 帧后代码会保持上一状态，动态主要依赖交互。
- 参数耦合强，轻微改动 `cs/ls/ps/ds/pwr` 都可能改变图案稳定性。

### 二次复查记录

这个条目应放在“feedback / 状态场演化”章节，和单 pass 噪声动画分开。它的图案不是每帧独立算出来的，而是 Buffer A 持续读取上一帧状态、做邻域更新、再写回。理解它的关键是把 RGB 当作状态变量，而不是最终颜色。

Buffer D 记录上一帧鼠标是很好的 Shadertoy 工程范式。`mouseDelta()` 通过当前 `iMouse` 和 Buffer D 里的旧值计算拖拽速度；有了速度后，`vortex_pair_warp()` 先扭曲采样坐标，再读取 Buffer A。也就是说，鼠标不是直接“画颜色”，而是在状态场里注入一对反向涡旋。

它和真实流体模拟的区别也要讲清楚。这里的 laplacian、curl、divergence 更像连续元胞自动机的视觉规则，用来产生 viscous fingering 风格的枝状结构；它没有压力投影或物理黏度求解。教学价值在于低成本自组织纹理、feedback 交互和状态显示分离，而不是物理准确性。

### 质量审计记录

- 分类确认：应归入 feedback/连续元胞自动机/交互状态场章节。它不是真实流体求解，而是视觉规则驱动的状态场演化。
- 技术可信度：现有分析准确覆盖 Buffer D mouse delta、双涡旋坐标 warp、Buffer A 3x3 邻域、laplacian/curl/divergence、状态 clamp 和 Image 调色。需要明确拖动交互是体验核心。
- 学习价值：适合作为低成本自组织纹理和交互 feedback 的教程。读者能理解鼠标可以扭曲采样坐标，而不是直接画颜色。
- 对照关系：可与 Drippy Room、Towers of Life、reaction-diffusion、真实 fluid pass 对照；本例代表连续 CA 风格流体感。
