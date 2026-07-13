# 技术簇：多 Pass、反馈 Buffer 与时间累积

[返回技术簇目录](说明.md)

对应章节：[多 Pass 管线、反馈 Buffer 与时间累积](../05-状态系统/01-多Pass反馈与时间累积.md)

多 pass shader 的学习重点不是“pass 数量多”，而是每个 pass 的数据契约：写什么、谁来读、是否读上一帧、初始化条件是什么、最终 Image pass 如何把状态解释成画面。读这类案例时，先画 pass 图，再读视觉细节。

## 多 Pass 与反馈学习判别地图

先不要问“它有几个 pass”，而要问：每张纹理里存的到底是什么。多 Pass 可以是算法中间结果、上一帧残影、交互状态表、体素/函数缓存、G-buffer、采样历史、神经网络特征图，也可以只是普通后处理链。学习价值来自数据契约是否清楚，而不是 pass 数量本身。

| 学习分支 | 代表案例 | 先学什么 | 判别要点 |
|---|---|---|---|
| Pass 图与数据契约 | 全部多 pass shader | 每个 pass 的输入、输出、历史依赖、初始化、显示职责。 | 先画图再看画面；Image pass 很薄时，真正逻辑通常在 Buffer/Cube pass。 |
| 算法中间场 | [`Jump Flooding`](../../../01-深读源文档/逐篇分析/4syGWK-Jump_Flooding.md) | mask -> seed coordinate -> JFA 传播 -> distance/gradient 可视化。 | Buffer 存最近种子坐标，不是最终颜色；颜色只是调试视图。 |
| 屏幕空间残影反馈 | [`Sinking`](../../../01-深读源文档/逐篇分析/MsVfWy-Sinking.md)、`Dynamical Flame` | 当前帧图案、上一帧采样、衰减、UV warp、mip blur。 | 它不是粒子状态表，连续感来自 `old * decay`；首帧和稳定帧完全不同。 |
| 标量场反馈与假流体 | [`Liquid Toy`](../../../01-深读源文档/逐篇分析/fljBWc-Liquid_Toy.md)、`Paint streams` | 单通道 height/density、注入、梯度反推 UV、噪声流场、材质化。 | 视觉像液体不代表物理流体；先看状态场，再看 normal/specular/rim 如何包装。 |
| 粒子/关系状态表 | [`Neuron proximitors`](../../../01-深读源文档/逐篇分析/XlsBDj-_Neuron_proximitors_.md) | 固定行列的点位置、速度、最近邻、触发强度和音量采样。 | Buffer 是小型数据表；Image 把关系线和点光画出来，音频改变拓扑阈值。 |
| 交互浏览器状态与加速 | [`Fractal Explorer Multi-res.`](../../../01-深读源文档/逐篇分析/MdV3Wz-Fractal_Explorer_Multi-res.md) | 固定 texel 相机状态、键鼠输入、碰撞回退、低分辨率距离缓存。 | 它不是默认截图样本，而是可探索系统；需要输入回放和缓存误差图验证。 |
| 屏幕空间 GI 与历史重投影 | [`Screen Space Horizon GI`](../../../01-深读源文档/逐篇分析/dsGBzW-Screen_Space_Horizon_GI.md)、[`Path traced GI`](../../../01-深读源文档/逐篇分析/Wt3XRX-Path_traced_GI.md) | G-buffer、horizon bitmask、world-hit reprojection、previous hit buffer、GI-only accumulation、bilateral denoise。 | 速度来自复用屏幕可见信息和历史；必须显示 rejection mask、sample count、previous-hit match 和 screen-off failure。 |
| 2D/3D GI 缓存 | [`Radiance Cascades`](../../../01-深读源文档/逐篇分析/mtlBzX-Radiance_Cascades.md)、[`Radiance Cascades 3D`](../../../01-深读源文档/逐篇分析/X3XfRM-Radiance_Cascades_3D.md)、[`Light Propagation Volume`](../../../01-深读源文档/逐篇分析/XdtSRn-Light_Propagation_Volume.md) | cascade/cubemap layout、surface probe atlas、hit distance、visibility-weighted merge、geometry/albedo/radiance volume、SH 传播。 | Cubemap/Buffer 是结构化光照内存，不是环境贴图；需要多帧 settle、atlas viewer 和 debug view。 |
| 采样复用与重投影 | [`Reservoir sampling`](../../../01-深读源文档/逐篇分析/stVfWc-Reservoir_sampling.md) | G-buffer、候选方向、权重、样本数、temporal reprojection、spatial validation。 | 复用的是样本方向，不是简单模糊 AO 结果；深度/法线/ID 检查是边界。 |
| Denoising 渲染管线 | [`LEGO Denoising`](../../../01-深读源文档/逐篇分析/msG3zG-LEGO_Denoising.md) | SDF volume 构建、G-buffer、noisy lighting、SVGF/wavelet、TAA、final display。 | 这是管线 capstone；黑屏常来自 BuildFrames/历史没跑完，不是 LEGO 几何失败。 |
| 程序函数/heightmap 预计算 | [`Precalculated Voronoi Heightmap`](../../../01-深读源文档/逐篇分析/ldtGWj-Precalculated_Voronoi_Heightmap.md)、[`Desert Passage II`](../../../01-深读源文档/逐篇分析/WdGcDt-Desert_Passage_II.md) | 重程序纹理、heightmap、cubemap face、通道打包、查表 raymarch。 | 预计算 buffer/cubemap 是函数数据库；重点是 pack/unpack、初始化和插值误差。 |
| 神经网络/特征图管线 | [`Face Generator`](../../../01-深读源文档/逐篇分析/WtXfDs-Face_Generator_.md) | latent、dense、conv2d、feature map、tile layout、embedded weights。 | 多 pass 在这里承载张量特征图；不是视觉后处理，也不是训练过程。 |
| 完整应用/游戏状态边界 | `GLSL Auto Tetris`、`BattleShips`、`Voxel Game` | 输入、状态纹理、规则更新、渲染呈现。 | 继续读 [输入通道、事件边沿与状态调试](输入状态与控制.md) 和 [Shader 引擎/状态运行时](Shader引擎运行时.md)。 |

### 学习路线建议

1. 先用 `Jump Flooding` 建立“buffer 可以存算法数据，不是颜色图”的心智模型。
2. 再读 `Sinking`，理解最小上一帧反馈：当前帧 + 历史衰减 + UV 变形。
3. 读 `Liquid Toy`，把反馈从颜色残影推进到会演化的标量场和材质化结果。
4. 读 `Neuron proximitors`，理解 buffer 可以是固定行列表，保存点状态和关系图。
5. 读 `Fractal Explorer Multi-res.`，学习相机状态 texel 与低分辨率距离缓存如何服务复杂 raymarch。
6. 读 `Screen Space Horizon GI`，先理解 G-buffer、horizon bitmask 和 temporal denoise 这条 screen-space GI 路线。
7. 读 `Radiance Cascades`、`Radiance Cascades 3D` 和 `Light Propagation Volume`，学习 cubemap/2D buffer 如何承载 2D cascade、3D surface probe 和 voxel SH 三类 GI 数据结构。
8. 读 `Reservoir sampling`，把历史帧从“残影”升级为“可验证的采样复用”。
9. 读 `LEGO Denoising`，把 G-buffer、重投影、SVGF/wavelet 和 TAA 放进完整渲染管线。
10. 最后读 `Desert Passage II` 和 `Face Generator`，理解预计算函数数据库和神经网络特征图这两种更特殊的数据流。

### 容易混淆的边界

- 多 pass 不等于复杂后期。`Jump Flooding`、`Face Generator`、`Radiance Cascades` 和 `Radiance Cascades 3D` 的中间 buffer 都不是“画面”，而是算法数据。
- 反馈不等于简单 `mix(current, history)`。残影反馈、状态表、低分辨率缓存、重投影历史和 GI 传播是不同类别。
- Image pass 简单不代表 shader 简单。`LEGO Denoising`、`LPV`、`Face Generator` 的核心都在前置 pass。
- 预计算 buffer 不等于外部贴图。`Precalculated Voronoi Heightmap` 和 `Desert Passage II` 都是在 Shadertoy 内生成函数缓存。
- Cubemap 不一定是天空盒。它可以是 radiance cache、SDF volume、TAA history 或函数数据库。
- 首帧截图经常不可信。JFA 要等迭代，反馈要等历史沉淀，LPV/Radiance Cascades 要等传播或 cubemap history 稳定，LEGO 要等 BuildFrames。
- 重投影需要有效性检查。没有深度、法线、材质/物体 ID、邻域 clamp 或历史 reset，TAA/reservoir 很容易 ghosting。
- 状态 texture 要有字典。固定 texel、行列布局、RGBA channel、分辨率标记和 reset 条件不写清楚，后续无法维护或改写。

### 前端与 AI 索引建议

- Pass 图必须标出普通输入、上一帧反馈、自反馈、cubemap feedback、状态 texel 和最终显示 pass。
- 每个 buffer 要有 channel dictionary：RGBA 分别存什么，哪些像素是 header/state，哪些区域是 atlas、volume、feature map 或历史帧。
- 提供 frame stepper：第 0 帧、初始化帧、迭代中、settle 后、reset 后分别显示，避免把冷启动当失败。
- 对算法 pass 提供中间量 inspector：JFA seed/step、LPV geometry/albedo/radiance、Reservoir candidate/weight/m、Face Generator feature map。
- 对重投影/denoise 提供 validity mask：history UV、depth/normal/id match、accepted neighbor ratio、variance/moments、neighborhood clamp。
- 对预计算缓存提供 atlas/cubemap viewer：face、slice、page、pack/unpack 坐标、解包误差和分辨率标记。
- AI 检索要先区分“我要视觉拖尾”“我要保存交互状态”“我要缓存昂贵函数”“我要做 TAA/降噪”“我要把小网络拆成 pass”。不同问题应该返回完全不同的案例。

## 簇 1：算法 Buffer 与中间数据可视化

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何把一个算法拆成多个纹理 pass，让中间状态可见、可复用、可调试。 |
| 最小案例 | `Jump Flooding` |
| 标准案例 | `Radiance Cascades` |
| 变体案例 | `Structured Vol Sampling` |
| 边界案例 | `Face Generator`：也是多 pass 数据流，但核心更接近神经网络推理和特征图打包。 |

核心读法：

1. 先列出每个 pass 的输入纹理和输出通道。
2. 找出哪些像素是“算法状态”，哪些像素只是最终颜色。
3. 检查 pass 是否依赖 `iFrame` 初始化、固定迭代次数或上一帧结果。
4. 看 Image pass 是否只是显示结果，还是继续做解释、插值和调色。

常见误解：

- 多 pass 不等于后处理链；很多 pass 是算法数据结构。
- Buffer 纹理不是图片时，不能用“颜色好不好看”判断它是否正确。
- Cubemap 在 Shadertoy 中也可能是结构化存储，不一定是天空盒。

练习路线：

1. 用一个 Buffer 保存二值种子图。
2. 在第二个 Buffer 中做 4-8 轮最近种子传播。
3. Image pass 同时显示距离热力图和最终轮廓。
4. 给每个 pass 增加 debug 模式，显示坐标、距离或层级。

前端展示建议：

- Pass 图：节点、输入、输出、是否读历史帧。
- Buffer 通道解释：RGBA 分别存什么。
- 中间 buffer 缩略图和鼠标取样值。
- `iFrame == 0` 初始化状态和收敛后状态对比。

## 簇 2：上一帧反馈与视觉残影

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何用上一帧颜色或状态制造拖尾、扩散、流动、燃烧和渐隐。 |
| 最小案例 | `Dynamical Flame` |
| 标准案例 | `Sinking` |
| 变体案例 | `Neuron proximitors`、`Visualizing Curl Noise` |
| 边界案例 | `Radial Blur`：有时间感，但核心是屏幕空间采样后期，不是状态反馈系统。 |

核心读法：

1. 找读取上一帧的位置：通常是 `texture(iChannel0, uv)` 或 buffer 自反馈。
2. 看 UV 是否被速度场、噪声、curl、鼠标或深度扰动。
3. 看衰减项、注入项和清屏条件。
4. 确认反馈的是颜色、密度、速度、坐标还是别的状态。

常见误解：

- 反馈不是“多画几层透明图”。它是把上一帧当成当前帧的输入。
- 反馈 shader 很容易在首帧、暂停、分辨率变化时出错，必须看初始化。
- 视觉残影不一定稳定，过强反馈会导致亮度爆炸或画面糊死。

练习路线：

1. 写一个把上一帧向上偏移并衰减的 buffer。
2. 鼠标点击时注入一个亮点。
3. 用噪声扰动反馈采样坐标。
4. 加一个阈值或 tone map 防止无限累亮。

前端展示建议：

- 历史帧读取开关。
- 衰减系数 slider。
- 注入 mask。
- 反馈 UV 偏移向量场。
- 首帧初始化和运行 100 帧后的状态对比。

## 簇 3：时间重投影、采样复用与降噪

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何把昂贵采样分摊到多帧，同时避免 ghosting 和错误历史。 |
| 最小案例 | `grass field with blades` 的 TAA pass |
| 标准案例 | `Reservoir sampling` |
| 变体案例 | `LEGO Denoising` |
| 边界案例 | `Photoreal Clouds`：也有历史累积，但学习重点更偏体积路径采样。 |

核心读法：

1. 找当前帧的 G-buffer：深度、法线、材质 ID、世界坐标或物体 ID。
2. 找上一帧相机矩阵或历史相机状态。
3. 看当前像素如何投影回历史屏幕坐标。
4. 看有效性检查：深度差、法线差、物体 ID、邻域 clamp。
5. 看历史权重和 reset 条件。

常见误解：

- TAA 不是简单 `mix(current, history, 0.9)`。
- 没有有效性检查的历史复用会把不同表面的信息混在一起。
- Reservoir sampling 的核心数据是候选、权重和样本数，不是某个固定画法。

练习路线：

1. 渲染一个带深度的简单 SDF 场景。
2. 保存上一帧颜色和上一帧相机。
3. 重投影当前世界点到上一帧屏幕。
4. 加深度/法线有效性检查。
5. 用左右分屏比较单帧噪声和累积结果。

前端展示建议：

- 当前帧、历史帧、重投影 UV、有效性 mask 分屏。
- 历史权重曲线。
- Reservoir 中候选方向、权重、样本数的像素取样显示。
- ghosting 前后对比。

## 簇 4：预计算体、LUT 与昂贵场缓存

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何把昂贵的噪声、体素、距离、天空积分或 GI 数据提前写入 buffer，降低最终 pass 成本。 |
| 最小案例 | `Precalculated Voronoi Heightmap` |
| 标准案例 | `Light Propagation Volume` |
| 变体案例 | `VOLUMETRIC CLOUD`、`Production Sky Rendering`、`Desert Passage II` |
| 边界案例 | `Image Based PBR Material`：依赖外部纹理和 IBL，更适合纹理媒体/PBR 章节。 |

核心读法：

1. 找预计算数据的空间：2D atlas、cubemap face、固定像素区、体素分页或 LUT。
2. 找 pack/unpack 函数。
3. 区分 geometry volume、albedo volume、radiance volume、density texture 等语义。
4. 看最终 pass 是否只采样缓存，还是还要继续 march。

常见误解：

- 预计算不一定来自离线资源，Shadertoy 可以在 buffer 里实时生成。
- 2D 纹理可以模拟 3D volume，但 pack/unpack 规则必须讲清楚。
- LUT 提速的代价是空间、精度、更新频率和调试复杂度。

练习路线：

1. Buffer A 生成一张噪声 heightmap。
2. Image pass 只采样 heightmap 做地表。
3. 把 heightmap 扩展成多层 atlas。
4. 用一个 debug view 显示 atlas 页、采样坐标和最终颜色。

前端展示建议：

- Atlas/cubemap 分页查看。
- 3D voxel 坐标到 2D texel 的映射演示。
- LUT 输入参数和输出颜色/透射率取样。
- 缓存关闭/开启性能与画质对比。

## 簇 5：交互状态与工具型 shader

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何把 shader 变成可编辑工具、小应用或可探索系统。 |
| 最小案例 | `Input - Keyboard`、`Input - Time` |
| 标准案例 | `Fractal Explorer Multi-res.` |
| 变体案例 | `Radiance Cascades` 的鼠标绘制场景 |
| 边界案例 | `GLSL Auto Tetris`：是完整小游戏，核心更偏 Shader 内应用/游戏 UI。 |

核心读法：

1. 找输入：鼠标、键盘、时间、音频或合成轨迹。
2. 找状态存储：固定 texel、整张 buffer、历史纹理。
3. 找 UI/控制和渲染主体之间的职责分离。
4. 看没有真实输入时是否有 fallback。

练习路线：

1. 用固定 texel 保存一个可拖动点。
2. 用这个点控制 SDF 圆的位置。
3. 增加键盘切换模式。
4. 用 Buffer 保存绘制轨迹，再由 Image pass 渲染。

前端展示建议：

- 输入状态面板。
- 固定状态 texel 可视化。
- 鼠标/键盘 fallback 状态。
- 工具模式、绘制层、最终渲染层分开开关。
