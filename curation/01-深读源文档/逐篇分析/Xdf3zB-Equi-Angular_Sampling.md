# Equi-Angular Sampling

```yaml
id: Xdf3zB
name: Equi-Angular Sampling
author: sjb
source_url: https://www.shadertoy.com/view/Xdf3zB
local_folder: assets/love-top-1000/000130-Xdf3zB-Equi-Angular_Sampling
thumbnail: assets/love-top-1000/000130-Xdf3zB-Equi-Angular_Sampling/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_equiangular_volume_sampling_deep
```

## 简介

Equi-Angular Sampling 是一个参与介质重要性采样教学 shader。它在同一个雾状球体场景中用红线分出左右两半，左侧按介质散射距离采样，右侧按点光的等角采样，直观展示 equi-angular sampling 在点光附近能降低噪声。知识库中它应作为 volume/path tracing sampling 的算法样本，而不是视觉参考为主的 shader。

在学习地图里，它适合作为“采样 PDF 改变画面噪声”的入门案例。许多体积渲染教程会直接讲相函数、体密度和多重散射，但这篇更聚焦一个非常具体的问题：当体积光主要来自一个点光源时，沿射线均匀/指数采样并不一定把样本放到高贡献区域，等角采样能更聪明地分配样本。

## 视觉理解

本地缩略图是参与介质采样方法对照图：灰色雾状介质中有几个球体和运动点光源，画面中间有红色竖线分隔。左侧 scattering-distance sampling 噪声更明显，尤其在点光附近出现颗粒状闪烁；右侧 equi-angular sampling 在点光高贡献区域更稳定。它是明确的 rendering technique demo，不是以美术风格为主的三维场景。

原始标签包括：raymarching, media, homogenous, equiangular。

原始描述线索明确指向 Kulla and Fajardo 的 participating media importance sampling，并说明默认 16 spp，左侧是 scattering sampling，右侧是 equi-angular sampling，鼠标可移动分割线。

## 代码理解与教学拆解

### 整体流程伪代码

```text
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    鼠标横坐标：标量，像素空间；为 0 时使用屏幕中线

输出
    最终颜色：RGBA，显示空间

核心数据
    相机射线：起点与单位方向，世界空间
    视线段长度：非负距离，从相机到首个球面或最大距离 10
    介质样本：射线距离与对应概率密度 PDF
    点光位置：三维位置，世界空间且随时间运动

模块依赖
    [1] 解析首命中：求三个小球中的最近正根与法线
    [2] 截断指数采样：按介质透射率反演距离与 PDF
    [3] 等角采样：围绕点光张角采样距离与 PDF

顶层流程
    相机射线 = f建立固定中心采样相机(当前像素 + 0.5, 屏幕尺寸, 相机位置=(0,0,5))
    点光位置 = f生成平面运动点光(时间)
    视线段长度, 表面法线 = f解析求三个球的最近命中(相机射线, 球半径=0.25, 最大距离=10)
    线性颜色 = (0,0,0)
    [4] 如果 命中球面且表面到点光无遮挡：
        线性颜色 += f计算带介质透射的表面直射(命中点, 表面法线, 点光位置, SIGMA=0.3)

    分割横坐标 = 鼠标横坐标 != 0 ? 鼠标横坐标 : 屏幕尺寸.x/2
    分层偏移 = f按像素和时间生成随机偏移(当前像素, 时间)
    对 样本编号 从 0 到 15：
        分层随机数 = (样本编号 + 分层偏移) / 16
        如果 当前像素.x < 分割横坐标：
            介质样本 = f反演截断指数距离(分层随机数, 视线段长度, SIGMA=0.3)
        否则：
            介质样本 = f按点光等角采样距离(分层随机数, 相机射线, 点光位置, 视线段长度)
        [5] 如果 f介质样本到点光无遮挡(相机射线, 介质样本, 点光位置, 三个球)：
            线性颜色 += f估计单次各向同性散射(介质样本, 点光位置, SIGMA=0.3, 样本数=16)
    [6] 最终颜色 = f绘制红色分割线并做Reinhard伽马(线性颜色, 当前像素.x, 分割横坐标, gamma=2.2)

关键子过程
    函数 f按点光等角采样距离(
        u: 标量<0..1>,
        相机射线: 起点与单位方向<世界空间>,
        点光位置: 三维位置<世界空间>,
        视线段长度: 非负距离
    ) -> 介质样本<距离, PDF>
        求点光到无限射线最近点的参数和垂距
        把线段两端转换为角度区间，在区间内均匀采样
        用正切映回射线距离，并返回变量替换后的 PDF
```

### 逻辑梳理

一句话心智模型：在同一条相机介质线段上，左侧按透射率采样、右侧按点光张角采样，用单帧噪声直接比较两种估计器。

1. **建立解析测试场景。** 单 Image Pass 生成固定相机、三个半径 0.25 的球和移动点光，产出最长 10 单位的观察线段；没有纹理或跨帧状态。
2. **加入表面直射。** 最近球面命中产生法线与表面点，无遮挡时按反平方项和 `exp(-SIGMA*(光距+视距))` 产出表面光贡献。
3. **生成十六个分层样本。** 每像素用同一个时间哈希偏移划分 16 个分层随机数，产出低相关的一维样本序列。
4. **选择距离分布。** 分割线左侧反演截断指数分布，右侧在点光相对射线的角度区间均匀采样，产出射线距离和各自 PDF。
5. **估计介质散射。** 每个样本向点光发射一次阴影射线，无遮挡时按各向同性相位、反平方项、总透射率和 `1/(PDF*16)` 产出单次贡献。
6. **显示估计器差异。** 默认中线或鼠标位置画红色分割线，颜色经过 Reinhard 和 `1/2.2` 伽马后输出。没有跨帧平均，时间噪声保留用于比较方差。

### 关键算法

**1. 解析球求交同时服务首命中和阴影测试。** `intersectScene` 顺序测试三个球，但通过 inout `rayT` 始终保留最近正根。主射线以 10 为上限；shadow ray 以到光源距离 d 为上限，若没有更近球体，t2 保持与 d 完全相同，`t2==d` 即代表可见。

**2. 左侧不是均匀采样，而是截断指数 free-flight 采样。** `minU=exp(-SIGMA*maxDistance)`，反演 `dist=-log(a)/SIGMA`，PDF 为 `SIGMA*a/(1-minU)`。它优先采视线前部高透射区域，却不感知点光到射线的距离；`sampleUniform` 虽已定义，但从未调用。

**3. 等角采样把点光几何峰变成均匀角度。** `delta=dot(light-ro,rd)` 找最近点，D 是点光到无限射线的垂距；线段两端对应 `thetaA/thetaB`。均匀插值 theta 后以 `D*tan(theta)` 映回距离，PDF `D/((thetaB-thetaA)*(D^2+t^2))` 会在靠近点光的高 `1/r^2` 区域放更多样本。D 接近 0 时公式存在除零/尖峰风险，源码没有 epsilon 保护。

**4. 表面项用于保持两半屏的场景基线一致。** 球面使用 Lambert 常量反照率，并要求光和相机位于法线同半球；shadow ray 无遮挡后乘反平方和两段介质透射。左右两侧只改变体积采样 PDF，表面项、光源、几何与曝光都相同。

**5. Monte Carlo 权重显式除以采样 PDF。** 每个可见粒子贡献为 `SIGMA*(1/4PI)*Li*(1/r^2)*exp(-SIGMA*(lightDistance+x))/pdf`。代码再把 pdf 乘 16，因为循环直接求和而非末尾除以样本数；这与标准 `1/N sum(f/p)` 等价。

**6. 时间 hash 只是分层内偏移，不是累计采样。** 16 个 u 始终各占一个等宽分层，offset 在所有层共享并随 iTime 变化。删除 hash 后比较仍成立，但噪声图案会固定；增加历史平均才会产生跨帧收敛，而本例没有任何历史有效性或重置协议。

### 难点效果怎样形成

- 点光附近的体积贡献同时受 `1/r^2` 几何峰和两段透射率影响。等角采样把更多样本分配到这个峰附近，因此右侧通常比只关注 free-flight 的左侧更稳定。
- 三个小球既提供表面参照，也会遮挡 sample-to-light 连接线，形成清晰体积阴影。删除阴影求交后总体噪声仍可比较，但光会穿过球体，算法示例失去可见性项。
- 低至 16 spp 是刻意的教学设置。替换为 64 spp 后两侧都会更平滑，等角采样优势仍在但不再像低样本时醒目。
- 把右侧 PDF 忘记同步替换，只改距离生成，会系统性改变亮度而不是仅改变方差；因此 `dist` 与 `pdf` 必须作为同一采样器的成对输出。

## 其他信息

### 可复用技巧

- 做算法对比时，保持场景、遮挡和光照一致，只替换采样函数和 PDF，结果最容易解释。
- 点光参与介质采样可以优先考虑 equi-angular sampling，把样本集中在光源附近的高贡献区域。
- 采样函数必须同时返回 dist 和 pdf，主估计器用 `贡献 / pdf` 保持无偏或近似无偏。
- 鼠标控制分割线是展示采样方法差异的简单交互设计，适合教学 viewer。
- 即使没有 temporal accumulation，固定 16 spp 的左右对比也能直观看出噪声模式差异。

### 局限

- 只实现 homogeneous medium + point light case，不覆盖异质介质、多光源或复杂 phase function。
- 没有跨帧累积，画面噪声是故意保留的教学信号。
- equi-angular 的 D 接近零时没有数值保护。
- 这类条目更适合 AI 检索“采样方法/体积渲染”问题，不适合作为最终视觉风格参考。

### 原有代码阅读

代码结构为 single image pass，复杂度为 medium。它没有外部媒体输入，核心是用同一场景比较两种参与介质采样 PDF 对噪声的影响。这个 shader 的好处是变量很少：均匀介质 `SIGMA=0.3`、每像素 `STEP_COUNT=16`、三个解析 sphere、一个点光、一个左右分割线。学习者可以清楚看到采样分布改变后，估计器噪声如何改变。

主要技术归类应收敛为：participating media、homogeneous medium、importance sampling、equi-angular sampling、point light volume scattering、Monte Carlo estimator、sampling comparison UI、surface visibility/shadow test。

- GLSL 行数：221
- GLSL 字节数：5693
- 主要函数名：`hash`, `intersectScene`, `intersectSphere`, `mainImage`, `sampleCamera`, `sampleEquiAngular`, `sampleScattering`, `sampleUniform`

- bufferReads: 0
- textureSamples: 0
- loops: 1
- noiseMentions: 2
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 1
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | - |

核心链路：

- `sampleCamera` 固定相机，`intersectScene` 用三个解析 sphere 做遮挡/表面命中测试。
- `sampleScattering` 按均匀介质的指数衰减分布采样距离，PDF 与 `exp(-SIGMA*d)` 成比例。它关心介质的散射距离，但不直接关心点光在哪里。
- `sampleEquiAngular` 先找 ray 上离点光最近的位置 `delta`，计算最近距离 `D`，再把 ray segment 的端点转成 `thetaA/thetaB` 角度区间，在角度域均匀采样。这样样本会更集中在点光附近，因为点光贡献通常随距离平方迅速变化。
- `mainImage` 先计算表面直接光，再循环 `STEP_COUNT=16` 个体积样本。分割线左侧调用 `sampleScattering`，右侧调用 `sampleEquiAngular`，其余光照和遮挡逻辑保持一致。
- 每个体积样本连接到点光，若没有被球体遮挡，则按 `SIGMA * particleIntensity * lightIntensity * geomTerm * trans / pdf` 加入估计值。
- `iMouse.x` 控制红色分割线位置，便于交互比较左右两种估计器。

### 教学拆解

建议按六层阅读：

1. 先读 `intersectSphere` 和 `intersectScene`。场景只有三个解析球体，遮挡关系简单，方便把注意力放在采样上。
2. 再读 `sampleScattering`。它是均匀介质里常见的指数距离采样，PDF 来自 `exp(-SIGMA*d)` 的截断分布。
3. 再读 `sampleEquiAngular`。把点光投影到视线，找到最近点 `delta` 和距离 `D`，再在角度区间采样，这是整篇的核心。
4. 再读体积估计器。每个样本都连接到点光，做遮挡测试，并用 `贡献 / pdf` 累积，这能解释为什么采样函数必须返回 PDF。
5. 再看左右分割线。两个半屏共用同一光源、场景、遮挡和样本数，只换采样函数，所以噪声差异有可比性。
6. 最后看 `STEP_COUNT=16`。低采样数不是缺陷，而是故意保留噪声，让教学差异更明显。

练习时可以把 `STEP_COUNT` 改成 4、16、64，观察两种方法的收敛差异；再移动点光到远离相机 ray 的位置，看等角采样优势如何变化；最后加入一个 `sampleUniform` 对照，帮助理解“不是所有随机采样都一样”。

### 教学拆解建议

- 在 viewer 中拖动分割线，确认 `iMouse.x` 控制是否正常。
- 可补一张说明图：ray、point light、closest point、thetaA/thetaB、sampled distance。
- 如果后续增加采样算法专题页，应把它和 volume path tracing 条目关联。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：PBR、BRDF、粗糙度与金属度、读 ShaderToy 工程、拆函数与调试。难度 4，定位：进阶样本。

学习说明：

Equi-Angular Sampling 是一个参与介质重要性采样教学 shader。它在同一个雾状球体场景中用红线分出左右两半，左侧按介质散射距离采样，右侧按点光的等角采样，直观展示 equi-angular sampling 在点光附近能降低噪声。知识库中它应作为 volume/path tracing sampling 的算法样本，而不是视觉参考为主的 shader。

在学习地图里，它适合作为“采样 PDF 改变画面噪声”的入门案例。许多体积渲染教程会直接讲相函数、体密度和多重散射，但这篇更聚焦一个非常具体的问题：当体积光主要来自一个点光源时，沿射线均匀/指数采样并不一定把样本放到高贡献区域，等角采样能更聪明地分配样本。

学习要点：
- 做算法对比时，保持场景、遮挡和光照一致，只替换采样函数和 PDF，结果最容易解释。
- 点光参与介质采样可以优先考虑 equi-angular sampling，把样本集中在光源附近的高贡献区域。
- 采样函数必须同时返回 dist 和 pdf，主估计器用 贡献 / pdf 保持无偏或近似无偏。
- 鼠标控制分割线是展示采样方法差异的简单交互设计，适合教学 viewer。

练习方向：
- 第一阶段实现三个解析 sphere、均匀介质、点光源和 `iMouse.x` 左右分割线。确保左右半屏共享同一几何、遮挡、光照和样本数，只改变采样 PDF，这样噪声差异才有可解释性。
- 第二阶段分别写 `sampleUniform()`、`sampleScattering()` 和 `sampleEquiAngular()`。每个函数都返回 `dist` 与 `pdf`，并用调试模式把样本点沿 ray 的位置、pdf 大小和贡献热力图画出来。
- 第三阶段专门图解 equi-angular。画出 ray、点光、ray 到点光的最近点、最近距离 `D/delta`、端点角度 `thetaA/thetaB` 和从角度映射回距离的样本位置，理解为什么样本会集中到点光附近的高贡献区域。
- 第四阶段在主估计器里固定其它因素。每个体积样本都连接点光、做 sphere 遮挡测试、计算散射贡献，并使用 `contribution / pdf` 累积；只替换采样函数，不同时改曝光、相函数或遮挡逻辑。
- 第五阶段做参数表。把 `STEP_COUNT` 调成 4、16、64，并把点光移动到靠近 ray、远离 ray、被球体遮挡和位于体积外四种位置，记录 scattering-distance 与 equi-angular 的噪声差异何时最明显。
- 最后写清算法边界：它覆盖 homogeneous medium + point light 的采样对比，不包含异质介质、多光源、多重散射或复杂相函数。适合放在体积路径采样章节，不作为美术体积云模板。

### 既有其他信息

#### 可复用技巧（原记录）

- 做算法对比时，保持场景、遮挡和光照一致，只替换采样函数和 PDF，结果最容易解释。
- 点光参与介质采样可以优先考虑 equi-angular sampling，把样本集中在光源附近的高贡献区域。
- 采样函数必须同时返回 `dist` 和 `pdf`，主估计器用 `贡献 / pdf` 保持无偏或近似无偏。
- 鼠标控制分割线是展示采样方法差异的简单交互设计，适合教学 viewer。
- 即使没有 temporal accumulation，固定 16 spp 的左右对比也能直观看出噪声模式差异。

#### 局限（原记录）

- 只实现 homogenous medium + point light case，不覆盖异质介质、多光源或复杂 phase function。
- 没有跨帧累积，画面噪声是故意保留的教学信号。
- 这类条目更适合 AI 检索“采样方法/体积渲染”问题，不适合作为最终视觉风格参考。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：高优先级；这是少见的明确算法教学 shader，虽然不是华丽视觉案例，但对体积渲染学习价值很高。
- Pass / 状态结构：单 Image pass；没有外部输入；`iMouse.x` 控制左右分割线；`STEP_COUNT=16` 固定样本数用于对比噪声。
- 源码关键点：`sampleScattering` 做截断指数距离采样；`sampleEquiAngular` 用点光到 ray 的最近点和角度区间生成距离样本；主估计器对每个体积样本连接点光、做遮挡测试，并按 PDF 归一化贡献。
- 资源判断：没有模型资源和媒体资源，场景由三个解析 sphere 和程序点光组成。
- 教学定位：参与介质重要性采样案例，重点是采样 PDF 如何影响点光体积散射的噪声分布。

### 质量审计记录

审计结论：这是参与介质 equi-angular sampling 的明确算法教学 shader，应放在 natural.clouds-fog-volume / volumetric importance sampling 节点。它的目标不是体积美术，而是在同一场景中对比 scattering-distance sampling 与点光等角采样的噪声分布。

教学拆解应严格围绕估计器：`sampleScattering()` 按均匀介质的截断指数分布采样距离，关注散射概率；`sampleEquiAngular()` 把点光投影到相机 ray，计算最近点、最近距离和 `thetaA/thetaB`，在角度域均匀采样，因此样本更集中到点光高贡献区域。主循环每个样本都要连接点光、做球体遮挡测试，并用 `contribution/pdf` 累积。左右分割线共用场景、光照和样本数，只替换采样 PDF，这是非常干净的算法对照设计。

质量边界：只覆盖 homogeneous medium + point light，不包含异质介质、多光源或复杂相函数。手册中应配 ray/light/closest-point/theta 区间图，作为体积路径采样章节的重点案例。
