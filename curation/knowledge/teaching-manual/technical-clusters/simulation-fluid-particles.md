# 技术簇：流体、粒子、反应扩散与元胞自动机

[返回技术簇目录](README.md)

对应章节：[流体、粒子、反应扩散与元胞自动机](../05-systems/02-simulation-fluid-particles.md)

这个技术簇的学习入口不是“画面像水、烟、生命还是火”，而是 shader 在纹理里保存了什么状态、每帧如何推进、最终如何把状态解释成画面。模拟类 Shadertoy 通常把普通 RGBA buffer 当成小型内存：高度、速度、压力、密度、粒子、流量、生态变量、元胞历史都可以压进去。读这类 shader 时，先画 pass 图和状态字典，再看数值更新、外力注入、边界、重置、显示层。

## 流体、粒子与模拟系统学习判别地图

先把最终画面放到最后看。模拟类 shader 的第一问题是：纹理里存的是标量场、速度/压力、粒子、流量、归属 id、历史 bit，还是体素 page。第二问题是：下一帧由邻域规则、回溯平流、压力投影、粒子重积分、SPH 力、outflow 守恒、扩散反馈、元胞规则还是跨场因果推进。第三问题才是 Image pass 如何把状态包装成水、烟、颜料、生命、焦散或科学叙事。

| 学习分支 | 代表案例 | 先学什么 | 判别要点 |
|---|---|---|---|
| 状态字典与 pass 图 | 全部模拟 shader | 每个 pass 的 RGBA 含义、上一帧依赖、初始化/reset、Image 消费方式。 | 没有状态字典时不要直接读颜色；Image pass 常常只是显示层。 |
| 标量波场 | [`Wave Propagation Effect`](../../../deep-generated/shaders/Xsd3DB-Wave_Propagation_Effect.md) | A/B ping-pong、0.5 静止基线、四邻域波方程、阻尼和脉冲注入。 | 它只存高度标量，不是 Navier-Stokes；水感来自梯度折射背景。 |
| 反应扩散标量场 | [`Reaction Diffusion - 2 Pass`](../../../deep-generated/shaders/XsG3z1-Reaction_Diffusion_-_2_Pass.md) | `x` 原值、`y` blur、噪声、梯度偏移、衰减和显示层高光。 | 这是视觉 RD 近似，不是严格 Gray-Scott；帧数和 settle 阶段必须记录。 |
| 轻量反馈流体/旋度回采 | [`spilled`](../../../deep-generated/shaders/MsGSRd-spilled.md)、[`molten bismuth`](../../../deep-generated/shaders/WdVXWy-molten_bismuth.md) | 初始化纹理、`getRot` 多尺度旋度估计、self-advection、标量场法线高光。 | 视觉像黏稠液体，但没有显式压力投影和守恒；初始化失败会只剩空状态。 |
| 交互墨迹与局部压力反馈 | [`Interactive Fluid Simulation`](../../../deep-generated/shaders/XtGcDK-Interactive_Fluid_Simulation.md) | `xy` 速度、`z` 压力、`w` ink，三段 solver 和鼠标线段注入。 | 它是视觉可用的压力/粒子反馈，不是标准不可压 solver；核心是状态打包和 pass 顺序。 |
| 不可压流体管线 | [`Multistep Fluid Simulation`](../../../deep-generated/shaders/MdSczK-Multistep_Fluid_Simulation.md) | advection、divergence、pressure solve、gradient subtraction、障碍尾流。 | 这是最适合讲投影法结构的案例；关闭 pressure/gradient 是重要负例。 |
| 多尺度/MIP/LBM solver 变体 | [`Multiscale MIP Fluid`](../../../deep-generated/shaders/tsKXR3-Multiscale_MIP_Fluid.md)、[`Lattice Boltzmann`](../../../deep-generated/shaders/WdyGzy-Lattice_Boltzmann_.md) | `textureLod` 尺度空间、curl/confinement、四方向分布、坐标场 advection。 | 它们是实验性/艺术化 solver，不适合作入门 CFD，但很适合讲状态编码与尺度分析。 |
| 守恒式像素粒子输运 | [`Paint streams`](../../../deep-generated/shaders/WtfyDj-Paint_streams.md) | virtual particle、encode/decode、5x5 reintegration、压力/重力/边界、密度渲染。 | 每个像素是粒子存储槽；重点是质量重积分，不是普通颜色回溯。 |
| SPH 粒子液体 | [`3D Water Box`](../../../deep-generated/shaders/dscfRf-3D_Water_Box.md) | 3D-to-2D 映射、粒子打包、density、pressure/viscosity/surface tension、透明水材质。 | 这是水箱内局部液体，不是开放海面；最终蓝色水面只是 SPH 状态的显示。 |
| 各向异性表面重建 | [`Anisotropic surface reconstruct`](../../../deep-generated/shaders/csdfD2-Anisotropic_surface_reconstruct.md) | 协方差、SVD/polar、椭球求交、密度法线、Fresnel/Beer/cubemap。 | 它不是普通透明材质，而是粒子表面几何重建再叠透明渲染。 |
| 格点水文 outflow | [`Mountains & Lakes`](../../../deep-generated/shaders/7tSSDD-Mountains_Lakes.md) | terrain height、water depth、RGBA 四方向 outflow、inflow、守恒监控、diorama 渲染。 | 河流/湖泊是水深状态，不是蓝色材质；它不是完整侵蚀或 CFD。 |
| 生态/群落反馈闭环 | [`Biological Particles`](../../../deep-generated/shaders/3tBGzh-Biological_Particles.md) | velocity、nearest site、hormone blur、memory、signature feedback。 | 它不是彩色 Voronoi 或真实生物模型；生命感来自 A/B/C/D 的闭环。 |
| 离散状态机与历史几何 | [`Towers of Life`](../../../deep-generated/shaders/MsXfRH-Towers_of_Life.md) | tick buffer、Life board、RGBA bit stack、历史 z 层、DDA voxel traversal。 | 它是二维 CA 的时间体，不是普通 voxel tower；模拟时钟和渲染帧率分离。 |
| 3D 体素流体与 cubemap feedback | [`Volumetric 3D fluid`](../../../deep-generated/shaders/wlG3RW-Volumetric_3D_fluid.md) | cubemap page、velocity/density/curl、vorticity confinement、体素盒 raymarch。 | Cubemap 是 3D 状态数组，不是环境贴图；重点是 page 映射和反馈更新。 |
| 流场服务光学/音画效果 | [`Everything's A Caustic`](../../../deep-generated/shaders/WdBGDm-Everything_s_A_Caustic.md) | 流体坡度、回溯坐标、RGB 折射率近似、径向合成、Sound pass。 | 这里的流场为焦散近似服务；声音是并行程序音轨，不是外部音频驱动画面。 |
| 全球多场科学叙事 | [`[SH18] Humanity`](../../../deep-generated/shaders/XttcWn-_SH18_Humanity.md) | plate/height、pressure/temp/wind、moisture/CO2、life/human、storyboard。 | 它是多场状态系统和叙事可视化，不应简化成地球贴图、水体或音频响应。 |

### 学习路线建议

1. 先读 `Wave Propagation Effect`，建立“buffer 里存状态，Image 只解释状态”的基本心智模型。
2. 再读 `Reaction Diffusion - 2 Pass`，学习标量场如何靠 blur、反馈和衰减从噪声演化出图案。
3. 读 `spilled`，理解视觉流体可以只靠旋度估计和 self-advection 成立，但要清楚初始化与物理边界。
4. 读 `Interactive Fluid Simulation`，把状态从单标量推进到速度/压力/density 打包和鼠标线段注入。
5. 读 `Multistep Fluid Simulation`，进入更标准的 advection -> divergence -> pressure -> projection 管线。
6. 读 `Paint streams`，学习粒子移动后如何重积分回网格，区别普通颜色回溯和守恒输运。
7. 读 `3D Water Box` 与 `Anisotropic surface reconstruct`，从 3D buffer 粒子状态走到透明液体表面重建。
8. 读 `Mountains & Lakes`，理解网格水深与四方向 outflow 如何产生湖泊/河流。
9. 读 `Biological Particles` 与 `Towers of Life`，把模拟从连续场扩展到群落反馈和离散状态机历史。
10. 最后读 `Volumetric 3D fluid`、`Multiscale MIP Fluid` 和 `[SH18] Humanity`，作为大型数据布局、多尺度 solver 和科学叙事综合案例。

### 容易混淆的边界

- 流动视觉不等于流体求解器。curl noise、旋度回采、局部压力反馈、投影法、LBM、SPH 和水文 outflow 是不同层级。
- 水体材质不等于水体模拟。Fresnel/折射/Beer 只能解释表面，不能替代粒子、波场、水深或流量状态。
- 粒子系统不一定是 SPH；SPH 需要密度、压力、核函数和邻域力，sprite 或点状粒子只是显示层。
- 反应扩散、生物群落和科学叙事都可能长得像“生命”，但状态变量和更新规则完全不同。
- 多 pass 数量不是复杂度本身；关键是 pass 是否存状态、是否读上一帧、是否有 reset/初始化和长期收敛。
- 首帧/短截图经常不可信。反馈流体要 warm-up，RD 要 settle，SPH 要看稳定性，Towers of Life 要 tick，Humanity 要 storyboard。
- 视觉近似要客观标注。许多案例足够适合学习 shader 状态设计，但不是工程 CFD、真实生物、真实水文或物理正确焦散。

### 前端与 AI 索引建议

- 每个模拟 shader 都要有 state dictionary：pass、channel、含义、更新时间、初始化条件、reset/keyboard/mouse 依赖。
- 提供 simulation timeline：第 0 帧、初始化后、warm-up、稳定期、交互扰动后和 reset 后的状态对比。
- 对流体 solver 显示 velocity、pressure、divergence、curl、density/ink、projection 前后和关闭关键项的负例。
- 对粒子/SPH 显示 pack/unpack、cell/slice layout、粒子数、density、force、surface reconstruction 和透明材质剥离。
- 对格点/CA/生态系统显示 grid arrows、bit stack、hormone channels、state maps、conservation/total mass 和 storyboard。
- AI 检索要先区分需求：我要“视觉上像液体”的反馈材质、可交互墨迹、标准不可压流体、SPH 水滴、水文湖泊、生态群落、CA 历史体还是 3D 体素流体。不同目标返回的案例和改写步骤不同。

## 簇 1：波动方程与单标量反馈场

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何用最少状态实现可传播、可阻尼、可注入的二维动态场，并把它解释成水波、热浪或 UI 波纹。 |
| 最小案例 | `Wave Propagation Effect` |
| 标准案例 | `Reaction Diffusion - 2 Pass` |
| 变体案例 | `Drippy Room`、`Vein Melter`、单 buffer blur feedback 图案 |
| 边界案例 | 一次性噪声或 sin 动画：看起来也会动，但没有跨帧状态、邻域传播和沉淀过程。 |

核心读法：

1. 先找静止基线：`Wave Propagation Effect` 把高度存在 0.5 附近，正负振荡都能压进 0..1 纹理。
2. 找邻域采样：四邻域或 3x3 blur 代表扩散、传播或局部平滑。
3. 找时间状态：A/B ping-pong、上一帧自反馈、当前值和模糊值是否分通道保存。
4. 找阻尼和注入：鼠标、雨滴、噪声 seed、初始帧、衰减系数决定系统是否稳定。
5. 显示层通常不是模拟层：水波用梯度折射背景，反应扩散用偏移高光和调色解释标量场。

常见误解：

- 水波反馈不是 Navier-Stokes 流体；它只存一个高度标量，不存速度场和压力投影。
- 反应扩散视觉近似不等于严格 Gray-Scott 化学模型。
- 截图必须标注帧数或演化阶段；早期、过渡期和稳定期可能完全不同。
- 模拟场和显示材质应分开读，不能把最终颜色当状态变量。

练习路线：

1. 写 A/B ping-pong 高度场，显示当前步和上一步的相位差。
2. 拆开中心回弹、邻域传播、阻尼和外部脉冲，逐项开关观察稳定性。
3. 做两 pass 反应扩散：`x` 存原值，`y` 存 blur，Image pass 单独调色。
4. 把同一标量场分别显示成水面折射、热浪、细胞纹理和 UI 点击波纹。

前端展示建议：

- Scalar-field stepper：中心值、四邻域、下一帧、阻尼、注入位置。
- Ping-pong timeline：A/B buffer、帧数、初始化帧、reset 后的演化。
- RD 参数面板：blur 半径、差异注入、噪声、衰减、稳定/爆亮/冻结状态。
- Display layer split：原始场、梯度、折射/高光、最终调色。

## 簇 2：二维速度场、压力反馈与不可压流体

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何让一张二维纹理同时保存速度、压力、密度，并用多 pass 或局部反馈形成可交互的墨迹、烟雾、尾流和涡街。 |
| 最小案例 | `Interactive Fluid Simulation` |
| 标准案例 | `Multistep Fluid Simulation` |
| 变体案例 | `FFT Fluid`、`Lattice Boltzmann`、`Everything's A Caustic` |
| 边界案例 | Curl noise 烟雾：可以像流动，但没有显式 advection/divergence/pressure/gradient subtraction 管线。 |

核心读法：

1. `Interactive Fluid Simulation` 把 `xy` 作为速度、`z` 作为压力、`w` 作为 ink/density，一帧串联多个同构 solver。
2. 交互注入不只是圆形 splat：鼠标当前点和上一帧点构成线段，能写入连续笔触和速度。
3. `Multistep Fluid Simulation` 更接近标准不可压流体：advection、divergence、pressure solve、gradient subtraction 分 pass。
4. RK4 backward advection、压力传播步数、边界和障碍会直接影响尾流、数值扩散和穿透。
5. `Everything's A Caustic` 这类作品会把 advected coordinate 和物理状态拆开，让流体场服务焦散/折射显示。

常见误解：

- 视觉流体反馈不是严格 Navier-Stokes；它可用于墨迹/烟雾模板，但不能当工程 CFD。
- 速度场好看不代表无散度；必须看 divergence 和 pressure projection 才能判断不可压程度。
- 多 pass 顺序就是算法的一部分，移植时 ping-pong 或依赖图错了会完全变样。
- Image pass 通常只显示 density/ink，真正的求解在 buffer。

练习路线：

1. 为 `vec4` 状态做调试图：速度方向、速度长度、压力、density/ink。
2. 用一阶回溯、RK2、RK4 分别平流条纹密度，比较扩散和尾流。
3. 显示 divergence、pressure、gradient-subtracted velocity，并做关闭 pressure 的负例。
4. 把最终显示换成墨水、烟、火焰、焦散，验证求解层和显示层分离。

前端展示建议：

- Fluid solver pass graph：advection、divergence、pressure、projection、Image。
- Velocity/pressure debugger：箭头、热力图、divergence 红蓝图、障碍 mask。
- Negative examples：关闭 pressure、降低迭代、错误边界、鼠标注入断裂。
- Interaction recorder：鼠标线段注入、trail、reset、不同分辨率稳定性。

## 簇 3：SPH 粒子液体与表面重建

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何在 Shadertoy 的 2D buffer 里保存 3D 粒子状态，再把离散粒子重建成连续透明液体表面。 |
| 最小案例 | `3D Water Box` 的 particle packing 和 density debug |
| 标准案例 | `3D Water Box`、`Anisotropic surface reconstruct` |
| 变体案例 | 粒子雪、黏液、泡沫、密度等值面水滴 |
| 边界案例 | 普通透明水材质：只做 Fresnel/折射，没有粒子状态、SPH 密度、邻域力和表面重建。 |

核心读法：

1. 先读 3D 到 2D 的寻址：`dim3from2/dim2from3` 或 slice layout 决定粒子状态是否可稳定保存。
2. `3D Water Box` 每个 texel 打包两个粒子的局部位置、速度和质量，用 Buffer A/B/C 分别做聚类、密度和受力积分。
3. SPH 的核心是邻域核函数、密度、压力、黏性、表面张力和边界力，而不是最终蓝色水面。
4. `Anisotropic surface reconstruct` 进一步计算协方差、SVD/polar 分解，把粒子重建成各向异性椭球。
5. 渲染阶段再用密度追踪、法线、Fresnel、cubemap 反射折射和 Beer-Lambert 吸收解释液体体积。

常见误解：

- 粒子液体不是开放海面。它适合水箱、水滴、黏液团、局部体积，不适合直接扩成无限海洋。
- 各向异性重建不是透明材质技巧，而是粒子表面几何近似。
- 默认截图不能证明模拟稳定；需要看粒子打包误差、长时间运行和键盘 emitter/void。
- 每 texel 压多个粒子会牺牲规模和精度，换来 Shadertoy 内可运行。

练习路线：

1. 只做 3D/2D buffer 映射和 pack/unpack 往返误差图。
2. 加粒子搬运、聚类、split，再显示 cell 内粒子数量和速度。
3. 加密度、压力、黏性、边界力，逐项输出调试视图。
4. 比较点粒子、球粒子、协方差椭球、密度法线四种表面显示。
5. 分层加入透明液体材质：Fresnel、折射、吸收、cubemap 和阴影。

前端展示建议：

- SPH pass timeline：particle transport、density、force/integration、covariance、Image。
- Particle pack inspector：一个 texel 内两个粒子的 position、velocity、mass、误差。
- Density-to-surface debugger：密度场、梯度法线、iso hit、ellipsoid overlay。
- Transparent liquid teardown：reflection、refraction、Beer absorption、Fresnel、cubemap dependency。

## 簇 4：格点水文、地貌流向与高度场模拟

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何在固定网格上保存地形、水深、流量或沉积状态，让河流、湖泊和水位从状态更新中产生。 |
| 最小案例 | `Mountains & Lakes` |
| 标准案例 | `Mountains & Lakes`、`Everything's A Caustic` |
| 变体案例 | 全球风场/水汽平流、地形侵蚀、河流汇流、焦散 advected coordinate |
| 边界案例 | 程序山水 raymarch：可以有湖和河的外观，但水没有随时间守恒和流动状态。 |

核心读法：

1. `Mountains & Lakes` 的 A/C 存 terrain height 和 water depth，B/D 的 RGBA 分别存东/北/西/南 outflow。
2. 当前格水量 = 旧水量 - 本格流出 + 邻格反向通道流入；这是格点水文的核心。
3. 流量必须受当前水量限制，否则水会凭空增加或变成负数。
4. 一帧内跑两轮 A/B/C/D 小步进，可以提高低分辨率模拟的传播速度。
5. Image pass 把同一状态解释成地形盒、水面高度场、水下雾和镜面高光。

常见误解：

- 格点 outflow 模型不是完整流体，也不是真实侵蚀/蒸发模型。
- 河流和湖泊是 `water depth` 状态，不是蓝色材质贴上去。
- 地形转场、边界流失、雨源和排水口都属于模拟条件，应在文档里记录。
- 高度场渲染和水文更新是两层系统，不能只从最终 diorama 读。

练习路线：

1. 显示 terrain、water depth、terrain+water 和四方向 outflow 箭头。
2. 写高差驱动的 outflow，并加总流出限制和水量守恒统计。
3. 加雨源、排水口、封闭盆地、开放边界四种条件。
4. 用剖面图显示地形高度、水面高度、流向和 box diorama 渲染。

前端展示建议：

- Outflow grid viewer：RGBA 四方向箭头、潜在流量、限制后流量、inflow。
- Conservation monitor：总水量、边界流失、雨源增加、数值误差。
- Diorama split：terrain march、water march、水下 fog、水面高光、侧面剖面。
- Scenario presets：湖盆、河谷、暴雨、排水口、地形转场。

## 簇 5：反应扩散、粒子生态与多物种反馈

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何让局部规则、扩散场、个体差异和反馈力形成宏观图案、群落边界或生态叙事。 |
| 最小案例 | `Reaction Diffusion - 2 Pass` |
| 标准案例 | `Biological Particles` |
| 变体案例 | `[SH18] Humanity`、slime mold、predator/prey、reaction-diffusion material |
| 边界案例 | 静态 Voronoi 或彩色噪声：有细胞状边界，但没有个体传播、扩散、反馈闭环和时间演化。 |

核心读法：

1. `Reaction Diffusion - 2 Pass` 是最小标量场闭环：原值、blur、噪声、衰减和反馈差异形成图案。
2. `Biological Particles` 用四个 buffer 组成闭环：速度场、最近粒子传播、横向 hormone blur、纵向带记忆 hormone 场。
3. 粒子 id hash 成四通道 signature，再让扩散场梯度反过来推动速度，产生群落竞争和边界。
4. `[SH18] Humanity` 把地形、气候、水汽 CO2、生态和人类扩张拆进 A/B/C/D，是全球尺度多场模拟叙事。
5. 宏观生命感来自局部规则和状态反馈，不来自 Image pass 的颜色。

常见误解：

- Biological/生态标签不等于真实生物模型，多数是视觉和动力学隐喻。
- 代码短不代表简单；feedback 闭环、buffer 顺序和时间沉淀可能比长代码更难读。
- 群落边界不是普通 Voronoi 贴图，必须看粒子传播、扩散场和反馈力。
- 大型科学叙事 shader 要先做状态字典，不能从 `mainImage` 线性阅读。

练习路线：

1. 为 RD 建立 x/y 通道和多帧演化记录，比较参数稳定区。
2. 复刻最近站点传播，显示粒子 id、归属边界和 clone trail。
3. 将粒子 id 映射到四通道 signature，做横向/纵向 blur 和反馈力。
4. 为 Humanity 这类大系统写 RGBA 状态字典和 storyboard，不急着复刻完整画面。

前端展示建议：

- Feedback ecology diagram：速度场、粒子归属、扩散场、反馈力闭环。
- Hormone channel heatmaps：四通道 signature、blur、记忆、梯度。
- Ablation timeline：关闭传播、扩散、记忆、反馈力后的退化画面。
- Scientific storyboard：状态层截图、时间点、键盘可视化层和叙事阶段。

## 簇 6：元胞自动机、离散状态机与历史可视化

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何把离散规则系统的当前状态和历史状态编码进 buffer，再把时间演化可视化成棋盘、剖面或体素几何。 |
| 最小案例 | `Towers of Life` |
| 标准案例 | `Towers of Life` |
| 变体案例 | Game of Life 规则变体、reaction-diffusion 阈值历史、棋盘回放、粒子占据栅格 |
| 边界案例 | 静态体素建筑：外观也像塔阵，但没有 tick、规则更新、历史 bit stack 和状态机。 |

核心读法：

1. Buffer B 是节拍器，控制 tick/reset，让模拟时间和渲染帧率分离。
2. Buffer A 保存 64x64 Life board，并用 RGBA 24-bit stacks 保存约 96 代历史。
3. 每次 tick 左移历史，把最新 alive bit 写入最低位，二维棋盘就变成 64x64x96 时间体。
4. Image pass 不关心 Life 规则，只把历史体当体素场，用 DDA traversal 找 occupied voxel。
5. 2D 棋盘、历史剖面、3D 时间塔是同一份状态的三种视图。

常见误解：

- 它不是普通 voxel tower，而是离散模拟历史的几何化。
- Bit packing 可读性差，教学时要先画通道/bit 到 z 层的映射。
- 如果本地 viewer 不支持 keyboard/self-feedback，ENTER reset 和 tick 都可能失效。
- DDA 属于显示层，Life 规则属于状态更新层，两者要分开读。

练习路线：

1. 先做 2D Life 当前棋盘，显示邻居数量和规则结果。
2. 加 Buffer B tick/reset，把更新频率从渲染帧率拆开。
3. 实现 RGBA bit stack，显示 z slice、通道和 bit index。
4. 做棋盘、剖面、3D 时间塔三视图切换。

前端展示建议：

- CA state inspector：当前棋盘、邻居数、生存规则、tick/reset。
- Bit-stack viewer：RGBA 通道、24-bit 段、历史 z 层、shift 过程。
- Voxel DDA debug：ray、当前 cell、命中历史层、2D/3D 切换。
- Interaction checklist：ENTER reset、鼠标相机、tick 速度和自反馈状态。

## 簇 7：3D 体素流体、烟火体积与 cubemap feedback

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何把 3D 速度/密度/curl 场塞进 cubemap feedback，并用体渲染展示火焰状或烟雾状流体。 |
| 最小案例 | `Volumetric 3D fluid` 的坐标映射和 density page |
| 标准案例 | `Volumetric 3D fluid` |
| 变体案例 | 体素烟、火焰盒、vorticity confinement 体积、packed volume cache |
| 边界案例 | 单帧体积云/火焰：看起来是体积，但没有 cubemap 反馈中的速度、密度和 curl 状态。 |

核心读法：

1. 先读 `vcubeFromLMN/lmnFromVCube`：128^3 体素域如何映射到 cubemap face 和多个 page。
2. Cube A 的 page 1 保存速度 `xyz` 和密度 `w`，page 2 保存 curl。
3. `doPage1` 包含源注入、密度平滑、对流、粘性、压力修正和 vorticity confinement。
4. `doPage2` 用中心差分从速度场计算 curl，再反哺速度让烟火更有卷曲活性。
5. Image pass 用 `boxClip` 找体素盒入口，逐步采样 density/speed/curl，再用 inferno 色表和 alpha 累积显示。

常见误解：

- Cubemap 在这里不是环境贴图，而是 3D 状态数组的反馈容器。
- 体渲染颜色不是核心，核心是 velocity/density/curl page 的读写是否稳定。
- 它是视觉 3D 流体实验，不是工程级 CFD。
- 缺本地样张时，应优先补体素 page、清空状态、注入状态和旋转视角，而不是只追最终美图。

练习路线：

1. 实现 cubemap voxel atlas inspector，显示 page、slice、lmn、uv 和回读值。
2. 只做 feedback 读写回环，确认速度/密度/curl page 不错位。
3. 逐项加入 source、advection、viscosity、pressure correction、curl 和 vorticity confinement。
4. 做 density、speed、curl 三种体渲染调试，再接最终色表和 alpha。

前端展示建议：

- Voxel atlas viewer：page、face、slice、cubemap UV、3D 坐标反查。
- Simulation term toggles：source、advection、viscosity、pressure、curl、vorticity。
- Volume march inspector：入口/出口、步数、采样值、alpha 累积、色表。
- Runtime controls：Space 清空、鼠标旋转、源强度和不同 colormap。

## 推荐阅读顺序

1. `Wave Propagation Effect`：从 A/B ping-pong 和标量波场入门。
2. `Reaction Diffusion - 2 Pass`：理解自反馈、blur、沉淀和显示层分离。
3. `Interactive Fluid Simulation`：学习多通道状态和鼠标 trail 注入。
4. `Multistep Fluid Simulation`：学习不可压流体的 advection/divergence/pressure/projection。
5. `Mountains & Lakes`：学习格点 outflow 和水文状态守恒。
6. `3D Water Box`：学习 SPH 粒子打包、密度、受力和透明水体渲染。
7. `Anisotropic surface reconstruct`：学习协方差椭球和高阶表面重建。
8. `Biological Particles`：学习多 buffer 生态反馈闭环。
9. `Towers of Life`：学习离散状态机、tick buffer、bit 历史和体素可视化。
10. `Volumetric 3D fluid` 和 `[SH18] Humanity`：作为大型综合案例，分别学习 3D 体素流体和全球多场模拟叙事。

## 和其他技术簇的关系

- 和 [多 Pass、反馈 Buffer 与时间累积](multipass-feedback.md) 的交叉点是 pass 图、上一帧读取、初始化、reset 和多步迭代。
- 和 [纹理、Cubemap、视频、Volume 与外部媒体](texture-media.md) 的交叉点是 cubemap feedback、3D 体素 page、媒体输入和资源能力。
- 和 [体素、DDA、网格遍历与离散空间](voxel-grid.md) 的交叉点是 3D 网格寻址、DDA 历史体和体素 fluid atlas。
- 和 [水体与海面](water-ocean.md) 的交叉点是水波、高度场水面、水箱 SPH 和水文河湖。
- 和 [云、雾、烟与体积积分](clouds-volume.md) 的交叉点是 3D density/curl 场、体渲染和 alpha 累积。
- 和 [Hash、噪声、fBM 与域扭曲](noise-fbm-domain-warp.md) 的交叉点是初始化 seed、随机粒子 id、噪声扰动和显示层纹理化。
