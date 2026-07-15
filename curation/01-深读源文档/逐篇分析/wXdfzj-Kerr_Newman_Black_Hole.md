# Kerr Newman Black Hole

```yaml
id: wXdfzj
name: Kerr Newman Black Hole
author: baopinsui
source_url: https://www.shadertoy.com/view/wXdfzj
local_folder: assets/love-top-1000/000240-wXdfzj-Kerr_Newman_Black_Hole
render_sample: artifacts/render-samples/wXdfzj-Kerr_Newman_Black_Hole.png
deep_status: reviewed_visual_and_code
```

## 简介

一个以 Kerr-Newman 时空为核心的实时黑洞渲染器。它用 RK4 积分追踪弯曲时空中的光线，结合吸积盘体积采样、Kepler 运动、温度颜色、Doppler/引力红移、光子环增强、星空背景和 HDR bloom，生成接近物理解释的旋转带电黑洞画面。

## 视觉理解

截图是一个高质量黑洞吸积盘场景：明亮蓝白吸积盘被引力透镜拉成上下弯曲结构，中心有黑洞阴影，周围有星空、橙色粒子轨迹和右上角的小型控制/状态面板。它比普通“黑洞外观”shader 复杂得多。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::随机积分的跨帧累积与历史有效性

函数 f更新相机状态(上一帧BufferB底行, 键盘, 鼠标, 帧时长):
    如果 当前帧 <= 5 或 上一帧前向量无效: f写入默认位置与正交基
    否则按鼠标更新偏航俯仰，按Q/E更新滚转，按WASD/RF更新位置
    如果移动线段穿过旋转环内部: 翻转宇宙符号
    [1] 把当前帧位置、右向量、上向量、前向量、鼠标和宇宙符号写入BufferB最右侧底行

函数 f追踪测地线(像素, 上一帧BufferB相机状态):
    f把像素射线从相机空间变到黑洞Kerr-Schild局部空间
    如果相机在501半径边界外: f解析求交边界球并把起点推进到入口；未命中则直接等待背景
    f构造位置四矢量、协变动量、守恒能量、视界半径和宇宙符号
    如果启用热浪且进入包围域: 固定探测12点并弯折初始方向
    当 仍需积分:
        f计算Kerr几何量、解析导数、自适应仿射步长与径向转折
        如果 超出远边界、进入终止视界、超过步数预算、转折过多、宇宙层数过多、时间分量爆炸或不透明度>0.99: 停止
        [2] f执行RK4四子步并做Hamilton量校正
        [3] f在本次旧位置到新位置的弦段内采样吸积盘与喷流，更新HDR颜色、alpha、频移和可选偏振
    如果射线逃逸: f用最终动量生成背景方向与频移；否则保持黑洞阴影
    返回 HDR颜色、逃逸方向、频移、状态

函数 f生成当前BufferA像素(像素):
    上一帧相机状态 = f读取BufferB底行
    追踪结果 = f追踪测地线(像素抖动后坐标, 上一帧相机状态)
    [4] 如果射线逃逸: f把程序星空或代码雨按剩余透明度合成，再叠加拓扑UI
    上一帧颜色 = f读取同像素BufferA历史
    [5] 当前BufferA = 0.5 * 当前追踪颜色 + 0.5 * 上一帧颜色

函数 f执行后处理(当前BufferA):
    BufferB非状态像素 = f把当前BufferA打包成8级Bloom图集
    BufferC = f对图集左侧做9次水平采样
    BufferD = f对BufferC做9次垂直采样
    [6] Image = f用8个双三次Bloom层叠加当前BufferA，再做tone mapping和gamma
    输出 Image
```

### 逻辑梳理

1. 五个 Pass 的真实顺序是 Buffer A 核心渲染、Buffer B 状态/Bloom 图集、Buffer C 横向模糊、Buffer D 纵向模糊、Image 合成。A 读到的是上一帧 B 的相机状态；B 再用自身上一帧状态和本帧 A 写出当前状态。
2. Buffer A 把相机射线转入以吸积盘法线为 Y 轴的黑洞局部空间。若相机在远边界外，先用解析球交点裁到半径约 500 的积分域，避免在近似平直空间浪费 RK4 步数。
3. `TraceRay()` 每步计算 Kerr 几何量和解析 Hamilton 导数，`StepGeodesicRK4_Optimized()` 复用已算好的 `k1`，再求 `k2`、`k3`、`k4`。默认非白洞、非裸奇点预算由公式得到，接近极端自旋时约 450，再乘质量系数 `1.3`，循环判断使用 `Count > 预算`。
4. 每个测地线步之后，`DiskColor()` 与 `JetColor()`只在可见开关和当前宇宙编号允许时调用。它们在相邻测地点形成的弦段中继续做子采样，而非只在端点着色。
5. 逃逸射线用最终四动量恢复星空方向，并用守恒能量得到背景频移；被视界、数值保护或高不透明度终止的射线保持阴影。拓扑图是 Buffer A 尾部的屏幕空间覆盖层。
6. Buffer A 最后对本帧抖动样本与上一帧同像素颜色固定 50/50 混合。这里没有相机重投影或历史有效性检查，因此移动镜头时历史会形成短拖尾，它不是全历史平均。
7. Buffer B 的普通像素从本帧 A 构造多尺度 Bloom 图集，右下角八个底行像素另作相机状态；C/D 只处理 `uv.x < 0.52` 的图集区域，Image 从 Buffer D 重建八层辉光并和当前 A 合成。

### 关键算法

**1. 相机状态是跨帧反馈协议，不是普通颜色缓存。** `UpdateCameraState()` 从 Buffer B 的上一帧 `iChannel1` 读取六组底行状态，再写回本帧 B；Buffer A 因 Pass 顺序读取上一帧 B。对应公共逻辑[随机积分的跨帧累积与历史有效性](../公共逻辑/随机积分的跨帧累积与历史有效性.md)中的“历史语义必须明确”，但这里 alpha/像素位置承载自定义相机数据，不能按样本计数解释。成本只落在最右侧底行八个像素，边界是分辨率必须足够容纳这些状态槽。

**2. 测地线推进是自适应 RK4，不是 SDF raymarch。** 输入为位置四矢量 `X`、协变动量 `P_cov`、守恒能量和 Kerr-Newman 参数；输出是下一步 `X/P_cov`。每个外层步共使用四次解析导数，其中 `k1` 在调用前计算，函数内部再算三次；步长由环奇点距离、动量和导数尺度共同限制。停止条件包括远边界、视界终止半径、步数预算、径向转折次数、宇宙层数、异常大的逆变时间分量和 `Result.a > 0.99`，默认 `iWhitehole=0` 时不会无界穿越最大延拓。

**3. 吸积盘与喷流在每段测地线内部再次积分。** `DiskColor()` 先做盘高和外半径剔除，再按固有弦长推进；步长下限为 `0.01`，最多 `114514` 次，并在走完整段或 alpha 超过 `0.99` 时停止。每个有效样本计算多尺度 Perlin 密度、Kepler 角速度、发射者能量、温度、频移和光子环增益；`JetColor()`使用同样的相位续接协议。源码把 `crossed` 算出后立刻强制为 `false`，所以盘面穿越特判当前实际不会执行，这与注释所期待的“crossing sample”不一致，也是源码已声明层纹伪影的可疑点。

**4. 逃逸背景按剩余透明度接线。** `TraceRay()`返回 `Status/EscapeDir/FreqShift`，`SampleBackground()`再生成五层程序星点或代码雨；背景只乘 `(1-alpha)`的分通道幂次，因此吸积盘既发光也遮挡背景。该阶段还在 Buffer A 内先做一次 tone mapping，再覆盖拓扑 UI，后续 Image 仍会再次做显示变换，调参时要区分两处非线性处理。

**5. Buffer A 使用固定权重短历史 EMA。** 当前抖动样本与上一帧 A 以 `iBlendWeight=0.5` 混合，等效记忆很短；没有样本计数、相机重投影、分辨率检查或交互重置。它符合公共逻辑中的固定权重 EMA 分支，当前帧变化能较快进入，但镜头移动和拓扑 UI 也会被一起拖尾。

**6. Bloom 是图集降采样、分离模糊和八层重建。** Buffer B 每个普通像素最坏执行 `1 + 16 + 64 + 5×256 = 1361` 次 Buffer A 采样来形成八个尺度；C/D 各做中心一次加四对采样，共 9 次；Image 的八个 `Grab()`各触发 4 次双三次纹理读取，共 32 次 Bloom 采样，再加一次原图。代价很高，但让窄光子环和高温盘面跨尺度扩散。

### 难点效果怎样形成

- **弯曲轮廓层：** Kerr-Newman 指标下的 RK4 光路把背景与盘面多次折回，黑洞边缘和上下盘像来自几何积分，不是屏幕扭曲。
- **吸积物质层：** 盘厚度、程序密度、黑体温度、Kepler 运动和频移共同决定蓝白高能区域与左右亮度不对称；光子环增益根据近壳层绕转量 `ThetaInShell` 额外提亮。
- **时空状态层：** 事件视界、内视界、宇宙符号和径向转折共同决定射线是逃逸、落入阴影还是在可选最大延拓中换域；默认白洞、网格和偏振均关闭。
- **稳定与能量层：** 0.5 历史混合压低抖动，八层 Bloom 把 HDR 峰值扩成能量辉光，拓扑 UI 提供额外状态读数。
- **删层验证：** 将 `iPhotonRingBoost` 设为 0，盘面主体仍在，但贴近阴影边缘的锐亮环会明显减弱；继续在 Image 中把 `GetBloom()`权重设为 0，几何弯曲完全保留，而蓝白盘和喷流失去跨像素辉光，证明几何、发射和后期是三层独立贡献。

## 其他信息

### 可复用技巧

- 高复杂物理 shader 应把“核心渲染、相机状态、blur/bloom、最终合成”分成多个 pass。
- 对测地线积分这类过程，必须记录状态、终止条件和异常保护，否则很难调试。
- 吸积盘不是一张贴图，而是沿光线路径体积采样噪声、温度和红移。
- 右上角状态面板说明它也承担教学/调参工具功能，不只是静态作品。

### 局限

- 这是超复杂物理/数值 shader，后续值得单独写一篇“黑洞渲染管线”长文，不适合只抽成简单技巧。
- Buffer B/C/D 和 Image 注释说明改编自 Sonic Ether 的 `Gargantua With HDR Bloom`，复用需要追溯其授权。
- 本地截图能验证视觉输出，但没有验证所有键盘控制、白洞/裸奇点/网格等模式。

+### 历史学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：Shader 内应用、小游戏、GUI 与文字系统、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：综合案例。

学习说明：

一个以 Kerr-Newman 时空为核心的实时黑洞渲染器。它用 RK4 积分追踪弯曲时空中的光线，结合吸积盘体积采样、Kepler 运动、温度颜色、Doppler/引力红移、光子环增强、星空背景和 HDR bloom，生成接近物理解释的旋转带电黑洞画面。

学习要点：
- 高复杂物理 shader 应把“核心渲染、相机状态、blur/bloom、最终合成”分成多个 pass。
- 对测地线积分这类过程，必须记录状态、终止条件和异常保护，否则很难调试。
- 吸积盘不是一张贴图，而是沿光线路径体积采样噪声、温度和红移。
- 右上角状态面板说明它也承担教学/调参工具功能，不只是静态作品。
- 这里的 ray 不是欧式空间直线，核心学习对象是 Kerr-Newman 时空里的测地线 RK4 积分。
- HDR bloom 不是附属小效果：吸积盘、光子环和高能喷流都需要后期链路才能形成截图里的强烈能量感。

练习方向：
- 第一阶段画 pass 架构。明确 Buffer A 测地线渲染、Buffer B 状态和 bloom 预处理、Buffer C/D blur、Image 合成，并标出键盘状态和历史 buffer 的读写关系。
- 第二阶段做 toy geodesic。单独实现一个二维弯曲射线或简化引力场调试图，显示积分步、终止条件、异常保护和路径弯曲。
- 第三阶段审计 RK4 状态。输出当前半径、步长、速度分量、积分错误保护和终止原因，先理解积分路径，而不是直接追最终黑洞画面。
- 第四阶段只渲染吸积盘基线。显示吸积盘密度、温度颜色和路径穿过盘面的采样次数，不加 Doppler、红移或光子环 boost。
- 第五阶段逐项加入物理增强。依次加入 Doppler、引力红移、光子环 boost、喷流和噪声扰动，记录每一步对黑洞边缘、盘面亮度和能量感的影响。
- 第六阶段复刻参数面板。显示自旋、电荷、盘半径、模式状态和当前积分异常数，把右上角 UI 当作高阶 shader 的教学调参工具。
- 第七阶段单独复现 HDR bloom。比较无 bloom、单层 blur、Buffer B/C/D 多级 blur 对吸积盘、光子环和喷流亮度的贡献。
- 第八阶段写 capstone 边界。它是 Kerr-Newman 测地线、吸积盘和 HDR 后期的高阶参考；本地默认截图不覆盖所有模式，Sonic Ether bloom 来源需要单独追溯授权。
- 增加测地线积分仪表盘。显示当前位置、四动量/速度分量、RK4 子步、步长、半径、终止原因和异常保护，帮助读者把黑洞图像和数值路径联系起来。
- 做吸积盘物理分层。盘密度、温度颜色、Kepler 速度、Doppler、引力红移、光子环 boost、喷流分别开关输出，区分物理/视觉增强。
- 建参数状态面板复刻。自旋、电荷、盘半径、相机速度、宇宙符号、白洞/裸奇点/网格模式都显示成前端可读状态。
- 做 bloom 来源追踪。Buffer A HDR、Buffer B mip/bloom、C/D blur、Image 合成逐层截图，并标记 Sonic Ether 后处理来源需追溯。
- 前端展示建议：提供 geodesic path debugger、disk layer toggles、parameter state UI、mode screenshot queue、bloom pipeline 和 capstone/reference 提示。

+### 二次复查记录

- 复查日期：2026-07-03
- 入库理由：高优先级，原因包括复杂技术、交互审计、多 pass 反馈和预览能力缺口；需要把 GR 核心、交互状态和 bloom 后处理链路分开归档。
- Pass / 状态结构：Buffer A 是核心 Kerr-Newman 测地线渲染，读取 keyboard/相机状态/历史 buffer；Buffer B 读取 keyboard 与 Buffer A/B，保存相机向量、位置、时间等状态，同时执行 Sonic Ether 风格 mip/bloom 预处理；Buffer C/D 做水平/垂直高斯模糊；Image 重建 HDR bloom 并合成最终画面。
- 核心算法：Buffer A 实现 Kerr-Schild 半径、Kerr geometry scalar/gradient、指标升降、`StepGeodesicRK4_Optimized()` 测地线 RK4 积分和 `TraceRay()` 终止/宇宙符号切换。`DiskColor()` 沿光线路径采样吸积盘，结合 Kepler 角速度、黑体温度、Doppler/引力红移、光子环 boost、喷流和噪声扰动累积颜色。
- 资源判断：没有模型、贴图、视频、musicstream、sound 或 volume；复杂度来自纯 GLSL 数值物理和多 buffer 状态。后处理代码有 Sonic Ether 来源，需要追溯授权。
- 预览边界：默认截图只覆盖一个参数状态；键盘参数调整、白洞/裸奇点/网格/喷流等模式未被自动验证。它需要单独长文和多状态截图。
- 知识库用途：适合作为“Kerr-Newman spacetime renderer”“geodesic RK4 in GLSL”“relativistic accretion disk shading”“HDR bloom pipeline with state buffer”的高阶物理渲染案例。

### 质量审计记录

审计结论：这篇应作为独立高阶物理渲染长文，而不是普通 black-hole shader。它的核心是 Kerr-Newman 时空中的光线测地线积分、吸积盘体积采样、相机状态缓存和 HDR bloom 后处理链路，复杂度已经超过一般 Shadertoy 技法条目。

教学手册中建议拆成四章：Buffer A 讲 Kerr-Schild 半径、指标升降、`StepGeodesicRK4_Optimized` 与 `TraceRay` 的终止条件；`DiskColor` 讲吸积盘厚度、Kepler 运动、黑体温度、Doppler/引力红移和光子环增强；Buffer B 讲键盘/鼠标相机状态如何写入纹理底行；Buffer C/D/Image 讲高斯模糊、mip/bloom 和最终合成。右上角拓扑/状态面板也应作为教学调参 UI 记录。

质量边界：本地截图只验证了默认状态，没有覆盖键盘移动、白洞/裸奇点、喷流、网格和不同参数组合；后处理代码还带 Sonic Ether bloom 来源，复用前要追溯授权。学习书中应把它标为 capstone/reference，不要把它压缩成“一页黑洞效果教程”。
