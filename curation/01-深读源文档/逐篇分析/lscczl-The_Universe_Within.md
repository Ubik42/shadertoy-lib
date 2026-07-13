# The Universe Within

```yaml
id: lscczl
name: The Universe Within
author: BigWIngs
source_url: https://www.shadertoy.com/view/lscczl
local_folder: assets/love-top-1000/000645-lscczl-The_Universe_Within
render_sample: artifacts/render-samples/lscczl-The_Universe_Within.png
deep_status: reviewed_visual_and_code_audio_fft_cc_by_nc_sa
```

## 简介

一个音乐响应的抽象网络飞行 shader。它在多层缩放网格中为每个 cell 生成漂移节点，连接邻近节点形成发光线网，再通过层级缩放和淡入淡出制造穿越神经网络/星际图谱的感觉。适合学习程序节点图、线段距离绘制、多层视差和音频驱动 glow。

## 视觉理解

本地截图可信。画面是黑底中的黄绿色节点网络：大量点互相连线，远近层次叠在一起，有飞行穿梭感。它像神经网络、星图、区块链图谱或意识空间的抽象视觉，不是几何场景或粒子模拟。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，输入是 musicstream。代码的基本单位是网格 cell：`N21` 给 cell 生成稳定随机数，`GetPos` 让每个 cell 内的点围绕偏移位置缓慢摆动。`NetLayer` 会取当前 cell 和周围 8 个邻居点，画中心点到邻点的线，再额外画几条对角连接，并为节点叠加随时间脉冲的 sparkle。

`mainImage` 把屏幕坐标旋转后分成 4 个深度层。每层的 `z` 控制大小和 fade：近层变大、远层变小，形成飞入网络内部的感觉。音频 FFT 只作为竖向 glow 的强度调制，不改变网络拓扑。颜色由时间驱动，在黄绿、蓝绿之间慢慢变化。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制。辅助关联：2D 形状函数、mask 与抗锯齿、星空、星云、行星与宇宙尺度。难度 3，定位：核心样本。

学习说明：

一个音乐响应的抽象网络飞行 shader。它在多层缩放网格中为每个 cell 生成漂移节点，连接邻近节点形成发光线网，再通过层级缩放和淡入淡出制造穿越神经网络/星际图谱的感觉。适合学习程序节点图、线段距离绘制、多层视差和音频驱动 glow。

学习要点：
- cell hash 生成稳定点位，比真实粒子系统更便宜，也更适合在纯片元 shader 中重复查询。
- 只连接 3x3 邻域就能产生复杂网络感，线段数量受控，不需要维护显式图结构。
- 多层 scale/fade/parallax 可以模拟深度飞行，不需要 3D raymarch；每一层仍是 2D 网络，但组合后有穿越星图的空间感。
- 节点 sparkle 用高次幂脉冲制造偶发亮点，音乐只控制纵向 glow 和节奏感，网络拓扑本身保持稳定。

练习方向：
- 第一阶段做单层 cell hash 节点。在每个格子内生成稳定点位，并用点半径、最近距离灰度图、cell id 和随机种子确认 hash 不随时间跳动。稳定随机点是网络图的基础，节点身份不能每帧重新洗牌。
- 第二阶段查询 3x3 邻域。绘制中心点到邻居点的线段，把“点距离”和“线段距离”分开显示，再加入少量对角连接观察网络密度变化。只查邻域能控制线段数量，不需要显式图结构也能产生复杂连线。
- 第三阶段加入节点运动。让 hash 决定身份，时间偏移决定慢速漂移；对比稳定漂移、每帧随机、统一平移三种版本。网络拓扑稳定但位置轻动，才会像活的星图或神经网络。
- 第四阶段加入 sparkle 脉冲。用高次幂脉冲控制节点偶发亮点，显示脉冲相位、亮度曲线和随机 id。sparkle 是亮度事件，漂移是位置变化，二者都应围绕稳定 id 展开。
- 第五阶段叠加多层 flythrough。叠 4 个不同 scale、fade 和 z 相位的网络层，并加入鼠标视差，比较单层平面网络和多层穿越的空间深度。每层仍是 2D 网络，但缩放、淡入淡出和视差组合后会像穿越星图。
- 第六阶段接入低频 FFT。用真实低频 FFT 或 synthetic audio 只驱动 glow、线宽、层透明度和竖向光柱，不改变节点拓扑；这样可以清楚地区分音乐增强气氛和音乐重生成结构。
- 第七阶段做连接规则变体。把 3x3 邻域改成 Voronoi 邻接、固定最近邻、半径阈值连接或 UI 背景连线，比较线段数量、可读性和成本。这个案例可迁移到科技 UI 和网络背景。
- 第八阶段写授权与运行边界。它是真音乐响应案例，缺 musicstream 时只能用 synthetic FFT 近似；源码为 CC BY-NC-SA，复用需要遵守非商业和相同方式共享约束。

### 学习拆解与前端展示补充

- 学习入口应是“cell hash 网络飞行 + 音频 glow”。这篇不是粒子模拟，也不是真实图数据；网络由稳定 cell 随机点和 3x3 邻域连线生成，音乐主要增强亮度气氛。
- 前端应提供网络层检查器：cell id、hash 点位、3x3 邻居、连接线距离、sparkle 相位、单层网络、4 层 parallax、FFT glow 和最终合成。先看无音频拓扑，再看音频调光。
- 音频展示建议包括真实 musicstream、synthetic FFT、无音频三组对照，显示低频采样值、竖向 glow 强度和当前层透明度。需要明确音频不改变节点拓扑。
- 可交互参数建议包括 cell 密度、连接规则、sparkle 强度、层数、parallax、鼠标偏移、FFT 强度、颜色 palette 和 fallback 音频。另需显示 CC BY-NC-SA 授权。
- 前端展示建议：详情页做“网络生成 / 音频响应”双栏，左栏显示稳定节点和邻域连线，右栏显示 waveform/FFT 与 glow；没有真实音频时自动切换 synthetic FFT 并标注状态。

## 其他信息

### 可复用技巧

- cell hash 生成稳定点位，比真实粒子系统更便宜。
- 只连接 3x3 邻域就能产生复杂网络感。
- 多层 scale/fade 可以模拟深度飞行，不需要 3D raymarch。
- 节点 sparkle 用高次幂脉冲，能制造偶发亮点。

### 局限

- 网络是屏幕空间程序图，不是真实图数据或物理粒子。
- 音频影响较浅，主要是亮度氛围而不是结构同步。
- 视觉语义抽象，适合作背景/音乐视觉化，不适合表达具体物体。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 Top 200 深读、缺少音乐流、抽象网络飞行和音频响应；需要明确音频只调制 glow，不改变网络拓扑。
- Pass / 状态结构：单 Image pass。`N21` 给 cell 生成稳定随机，`GetPos` 让 3x3 邻域节点随时间摆动，`NetLayer` 绘制中心节点到邻居和对角节点的线段，并对节点 sparkle 做高次脉冲。主函数把坐标旋转后分成 4 个 depth layer，用 `z` 控制 size/fade 和鼠标 parallax；最后从 musicstream ch0 的 FFT 取一个低频值，叠加竖向 glow。
- 资源判断：没有模型或贴图资源；外部 musicstream 真实参与亮度气氛。如果没有真实音频，本地 synthetic fallback 只能近似亮度变化，不能还原原曲旁白/节奏氛围。
- 预览边界：静帧可以复核网络拓扑和多层飞行，但不能覆盖鼠标 parallax 和音频 glow 的动态。
- 调试建议：导出无音频、synthetic FFT、真实音频三组亮度对比；知识库拆“cell hash 程序网络”“多层 2D parallax flythrough”“单频 FFT 氛围增强”三个条目。

### 质量审计记录

- 审计日期：2026-07-08
- 审计结论：这条是真音乐响应案例，但不是复杂物理粒子或三维 raymarch 场景。它的主体是屏幕空间 cell hash 网络、多层 2D parallax flythrough 和 FFT 驱动的竖向 glow。
- 技术定位：`N21()` 为网格 cell 生成稳定随机，`GetPos()` 让 3x3 邻域节点缓慢摆动，`NetLayer()` 用线段距离画中心节点、邻接线和 sparkle；主函数用 4 个 `z` 层做缩放/淡入淡出，再用 `texelFetch(iChannel0, ivec2(.7,0), 0).x` 取低频 FFT 强化 glow。
- 运行依赖判断：没有模型资源；外部 musicstream 是真实视觉输入，缺失时只能用 synthetic FFT 近似亮度脉冲。鼠标只提供轻量 parallax，不改变网络生成逻辑。
- 许可判断：源码注释写明 Creative Commons Attribution-NonCommercial-ShareAlike 3.0；知识库适合讲方法，复用源码或画面需要遵守非商业和相同方式共享约束。
- 学习拆解建议：先关闭 FFT 只看 cell 网络，再固定 `NUM_LAYERS=1` 分析单层邻接线，最后恢复 4 层和音频 glow；练习可以把网络连接规则换成 Voronoi 邻域、Delaunay 风格近邻或 UI 背景连线。
