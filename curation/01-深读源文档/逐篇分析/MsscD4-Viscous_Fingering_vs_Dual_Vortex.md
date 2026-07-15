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

### 整体流程伪代码

```text
引用 公共逻辑::反馈状态生命周期
函数 f鼠标历史PassD(像素坐标, 当前鼠标):
    [1] 如果 归一化坐标位于 x的7/8..1、y的2/8..3/8 区域:
        返回 (当前鼠标.xy, 当前鼠标.zw) / 分辨率
    返回 未定义

函数 f读取上一帧拖动(BufferD, 当前鼠标):
    旧鼠标 = f采样(BufferD, (7.5/8,2.5/8))
    新鼠标 = 当前鼠标 / 分辨率
    如果 新旧按下起点的两个分量都大于一个像素: 返回 新鼠标.xy-旧鼠标.xy
    返回 (0,0)

函数 f连续元胞PassA(像素坐标, 帧号, 上一帧BufferA, 上一帧BufferD, 噪声纹理):
    [2] 如果 帧号<10: 返回 f采样噪声纹理(归一化坐标)-0.5
    鼠标位移 = f读取上一帧拖动(BufferD, 当前鼠标)
    如果 f长度(鼠标位移)=0 且 帧号>256: 返回 f采样(上一帧BufferA, 当前坐标)
    [3] 查询坐标 = f双涡旋平均扭曲(当前坐标, 鼠标位置, 鼠标位移*宽高修正*1.4)
    中心和八邻状态 = f采样三乘三邻域(上一帧BufferA, 查询坐标)
    [4] 拉普拉斯 = (-20*中心 + 4*四边和 + 四角和)/6
    旋度 = f九点旋度(邻域)；散度 = f九点散度(邻域)
    旋转角 = 0.25*f符号幂(旋度,0.2)
    临时向量 = 中心.xy + 0.24*拉普拉斯.xy - 0.06*拉普拉斯.z*f归一化(中心.xy) - 0.08*散度*中心.xy
    [5] 新向量 = f旋转(临时向量, 旋转角)
    返回 f钳制((新向量, 散度, 1), -1, 1)

函数 f图像Pass(像素坐标, 当前BufferA):
    状态方向 = f归一化(f采样(当前BufferA, 归一化坐标).xyz)
    [6] 返回 f按状态方向z双色幂调色(状态方向.z)
```

### 逻辑梳理

1. Buffer D 在固定矩形内复制当前 `iMouse`；Buffer A 的采样点 `(7.5/8,2.5/8)` 位于该区。由于 A 先于 D 执行，A 读到的是上一帧鼠标。
2. Buffer A 前 10 帧用一张 repeat+mipmap 外部噪声纹理初始化 RGB；正常状态中 xy 是二维向量，z 在每次更新后改写成当前散度。
3. 第 10 到 256 帧即使不拖动也持续执行连续 CA；第 257 帧起，只要有效鼠标位移为零，就原样复制上一帧并冻结。
4. 有拖动时，鼠标两侧构造方向相反的局部旋转，分别扭曲当前 UV 后取两组结果的平均，得到实际的反馈查询坐标。
5. 围绕该坐标读取 3x3 状态，以拉普拉斯、旋度、散度和 `normalize(xy)` 更新向量，再把 `(新xy,新散度,1)` 钳到 `[-1,1]`。
6. Image 归一化状态 xyz，只用 z 方向经蓝黑/黄橙双色幂函数显示；交互扭曲和 CA 规则都不在显示 Pass 重算。

### 关键算法

**1. 单区域鼠标状态缓存。** Buffer D 没有自反馈，只在屏幕右上偏下的 `1/8×1/8` 矩形赋值，区域外 `fragColor` 未定义；A 只采矩形中心，所以有效槽有确定值。这是极简历史缓存而非完整[固定纹素结构化反馈状态表](../公共逻辑/固定纹素结构化反馈状态表.md)：输入为当前 `iMouse`，输出供下一帧 A 使用，边界是分辨率至少要让固定采样稳定落在写入区。

**2. 初始化、推进和冻结生命周期。** 复用[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)。`iFrame<10` 每像素只采一次噪声并返回；正常活动帧读取一次 D 和 9 次 A；冻结帧读取一次 D、再读取一次同坐标 A。`iFrame>256` 是严格条件，所以 256 仍演化。删除冻结分支会让图案在无交互时永久演化，不会改变双涡旋手势本身。

**3. 双涡旋是坐标扭曲而非状态加色。** `vortex_pair_warp` 沿鼠标位移法线在间距 0.05 的两侧放置中心，角速度为 `2*|vel|/0.05`，分别以 `+w/-w` 做复数旋转，最后平均两个绝对 UV 结果；两个 warp 不是顺序复合。`warpFilter` 用 sigmoid 锥形范围淡出。速度为零时两旋转抵消为原坐标。它搬动反馈查询位置，但不是按物理速度和时间步做半拉格朗日平流。

**4. 3x3 连续 CA 微分模板。** 拉普拉斯权重为中心 `-20/6`、边邻 `4/6`、角邻 `1/6`，总和为 0；旋度和散度也同时包含四边与系数 0.7 的对角项。单活动像素固定读取 9 个反馈样本。输入 RGB 状态，输出 xy 向量和新散度；这套经验规则没有压力场、黏度系数或守恒约束，不是 viscous fingering 的物理 PDE。

**5. 旋度驱动旋转和数值边界。** `sc=0.25*sign(curl)*pow(abs(curl),0.2)` 把很小旋度也非线性放大为角度；拉普拉斯平滑 xy，z 的拉普拉斯沿 `normalize(xy)` 加速，散度再按当前 xy 缩放。`normalize(uv.xy)` 在零向量处没有保护，可能产生未定义值，最终 `clamp` 不保证能修复 NaN。删除旋度旋转后仍有扩散/收缩枝纹，但局部卷曲显著减弱。

**6. z 方向调色。** Image 先 `normalize(components)`，再以 `norm.z` 同时构造混合权重和幂指数调色，最终从深蓝黑过渡到黄橙。xy 只通过三维归一化间接改变 z 的比例；显示层不反馈到模拟。若状态恰为零，三维归一化同样存在未定义边界。

### 难点效果怎样形成

枝状指进来自三通道状态在 3x3 经验微分规则中的长期反馈；局部旋涡来自拖动前先改查询坐标；冻结分支让 256 帧自然演化结果成为静态底图，只有后续手势继续扰动；最后 z 散度方向的强双色调把细小正负结构拉成油墨般高对比。它的“流体感”来自微分量与采样 warp，不代表真实流体求解。

删层验证：将 `vUv=vortex_pair_warp(...)` 替换为原始 `vUv`，无鼠标时的枝状 CA 和最终调色完全保留，但拖动不再卷出成对涡旋；保留 warp、把旋度角 `sc` 固定为 0，手势仍会搬动旧纹理，后续状态却主要扩散/收缩，旋卷细节会更快变钝。删除 `iFrame>256` 冻结分支则静止画面继续缓慢自组织。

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

### 二次复查记录

这个条目应放在“feedback / 状态场演化”章节，和单 pass 噪声动画分开。它的图案不是每帧独立算出来的，而是 Buffer A 持续读取上一帧状态、做邻域更新、再写回。理解它的关键是把 RGB 当作状态变量，而不是最终颜色。

Buffer D 记录上一帧鼠标是很好的 Shadertoy 工程范式。`mouseDelta()` 通过当前 `iMouse` 和 Buffer D 里的旧值计算拖拽速度；有了速度后，`vortex_pair_warp()` 先扭曲采样坐标，再读取 Buffer A。也就是说，鼠标不是直接“画颜色”，而是在状态场里注入一对反向涡旋。

它和真实流体模拟的区别也要讲清楚。这里的 laplacian、curl、divergence 更像连续元胞自动机的视觉规则，用来产生 viscous fingering 风格的枝状结构；它没有压力投影或物理黏度求解。教学价值在于低成本自组织纹理、feedback 交互和状态显示分离，而不是物理准确性。

### 质量审计记录

- 分类确认：应归入 feedback/连续元胞自动机/交互状态场章节。它不是真实流体求解，而是视觉规则驱动的状态场演化。
- 技术可信度：现有分析准确覆盖 Buffer D mouse delta、双涡旋坐标 warp、Buffer A 3x3 邻域、laplacian/curl/divergence、状态 clamp 和 Image 调色。需要明确拖动交互是体验核心。
- 学习价值：适合作为低成本自组织纹理和交互 feedback 的教程。读者能理解鼠标可以扭曲采样坐标，而不是直接画颜色。
- 对照关系：可与 Drippy Room、Towers of Life、reaction-diffusion、真实 fluid pass 对照；本例代表连续 CA 风格流体感。
