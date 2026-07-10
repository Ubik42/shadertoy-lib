# 技术簇：多 Pass、反馈 Buffer 与时间累积

[返回技术簇目录](README.md)

对应章节：[多 Pass 管线、反馈 Buffer 与时间累积](../05-systems/01-multipass-feedback.md)

多 pass shader 的学习重点不是“pass 数量多”，而是每个 pass 的数据契约：写什么、谁来读、是否读上一帧、初始化条件是什么、最终 Image pass 如何把状态解释成画面。读这类案例时，先画 pass 图，再读视觉细节。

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
