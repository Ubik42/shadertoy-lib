# 技术簇：音频、鼠标、键盘与交互

[返回技术簇目录](README.md)

对应章节：[音频、鼠标、键盘与交互控制](../05-systems/03-audio-interaction.md)

音频案例要先区分声音来源：外部音频纹理、麦克风、musicstream、Sound pass 自合成，还是音频被当成数据通道。视觉响应也要区分：只改颜色、改图元、改几何、改系统状态。

## 簇 1：音频输入契约

| 字段 | 内容 |
|---|---|
| 学习问题 | Shadertoy 音频纹理长什么样，如何读取 FFT 和 waveform。 |
| 最小案例 | `Input - Sound` |
| 标准案例 | `Gameboy` |
| 变体案例 | `Waves Remix` |
| 边界案例 | `Audio Eclipse`：概念清晰，但反距离 glow 没有完整动态范围控制。 |

核心读法：

1. row 0 是 FFT 频谱。
2. row 1 是 waveform。
3. 离散频段优先用 `texelFetch`。
4. 频谱值通常需要平滑、平方或压缩动态范围。

常见误解：

- 静态截图不能代表真实音频响应。
- 缺音乐资源时，画面可能仍能跑，但学习的是输入结构，不是最终效果。

练习路线：

1. 画一个频谱柱状图。
2. 画一条 waveform 曲线。
3. 把低频值映射到圆半径。
4. 对相邻频点求平均，降低跳变。

前端展示建议：

- FFT row。
- waveform row。
- 当前选中 bin。
- 平滑前后频谱。
- 音频资源状态。

## 簇 2：频谱到图元

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何把一维频谱映射成圆环、线条、网格、像素屏和发光图元。 |
| 最小案例 | `Audio Eclipse` |
| 标准案例 | `Gameboy` |
| 变体案例 | `Hexagone`、`I/O` |
| 边界案例 | `The Universe Within`：音频影响较浅，主要还是程序网络飞行。 |

核心读法：

1. 一维频段映射到空间布局：x 轴、圆周、螺旋、柱状。
2. 音量控制亮度、半径、位移或颜色。
3. 风格来自图元和媒介，不只是音频数据。

常见误解：

- 频谱可视化不一定要复杂算法；一个强视觉隐喻就能成立。
- 音频影响浅的 shader 不应被归为音频几何核心案例。

练习路线：

1. 40 个点沿圆周分布。
2. 每个点读取不同频段。
3. 用 HSV 给频段上色。
4. 用遮罩把点光变成主题符号。

前端展示建议：

- bin 到图元的映射线。
- 每个图元当前音量。
- 颜色/半径/亮度贡献分开显示。

## 簇 3：音频进入几何或数学系统

| 字段 | 内容 |
|---|---|
| 学习问题 | 声音如何改变形体，而不只是改变颜色。 |
| 最小案例 | `Fractal Audio 01` |
| 标准案例 | `Cell` |
| 变体案例 | `Ribbons`、`WIP: Warp Tunnel` |
| 边界案例 | `Simplicity Galaxy`：音频参与亮度和颜色，但结构主要来自分形星云。 |

核心读法：

1. FFT 或 mic 值进入 SDF 半径、分形 seed、路径半径、重复尺度。
2. 映射要稳定，避免声音太小无变化、太大崩形。
3. 视觉结构要在静音时也成立，声音负责驱动变化。

常见误解：

- 声音进入几何不等于真实物理声波。
- 音频值直接乘坐标往往不稳定，需要 clamp、smooth 或 envelope。

练习路线：

1. 用低频控制圆半径。
2. 用中频控制 SDF 管线粗细。
3. 用麦克风值改变 Julia seed。
4. 给音频值加平滑和范围限制。

前端展示建议：

- 频段选择。
- 映射曲线。
- 几何参数随时间曲线。
- 静音/合成音频/真实音频对比。

## 簇 4：Sound pass 自合成音乐

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何在 GLSL 中直接生成声音，并与画面共享节拍。 |
| 最小案例 | `My First Shader Sound` |
| 标准案例 | `Synthwave song (sound)` |
| 变体案例 | `sound - acid jam`、`Techno Song (sound)` |
| 边界案例 | `Rough Seas Porthole`：有 Sound pass，但声音服务场景氛围，不是完整音乐教学。 |

核心读法：

1. 找 `mainSound(float time)`。
2. 找 BPM、beat、bar、section。
3. 找 note 到 frequency 的函数。
4. 找鼓、bass、lead、pad 等乐器函数。
5. 找 mix、limiter 和与画面共享的节拍变量。

常见误解：

- Sound pass 输出左右声道波形，不是颜色。
- GPU 合成音乐要按时间函数读，不按帧状态读。

练习路线：

1. 输出 440Hz sine。
2. 加 ADSR 包络。
3. 加 kick 和 snare。
4. 用 beat 控制画面闪烁。
5. 按 section 切换画面场景。

前端展示建议：

- `mainSound` 播放/静音。
- 波形和频谱。
- beat/bar/section 时间线。
- 乐器 stem 开关。
- 画面同步参数。

## 簇 5：外部 musicstream 和音频数据通道

| 字段 | 内容 |
|---|---|
| 学习问题 | 外部音频流缺失或音频承载数据时，如何判断可学习部分。 |
| 最小案例 | `Inercia Royaliptic` |
| 标准案例 | `oilArt` |
| 变体案例 | `Homecomputer` |
| 边界案例 | `Music - Always With Me`：声音由 shader 合成，视觉/旋律涉及 rights-sensitive fan-art 语境。 |

核心读法：

1. `musicstream` 依赖外部资源和平台状态。
2. 音频可以作为数据通道，不只是音乐可视化。
3. 缺资源时应记录降级策略：合成 FFT、静音、固定曲线或只读源码。
4. 权利敏感内容要保留机制分析，避免把具体资产当模板。

常见误解：

- musicstream 不等于普通本地音乐输入。
- 音频解码类 shader 的核心可能是数据传输和重建，而不是画面滤镜。

练习路线：

1. 用固定合成 FFT 替代缺失 musicstream。
2. 在前端标记真实音频/合成音频/静音状态。
3. 读 `oilArt` 的 packet、pilot、DCT 思路，但只复现一个原创小数据通道。

前端展示建议：

- 外部资源可用性。
- 真实/合成音频切换。
- FFT 和 waveform inspector。
- 权利风险说明。
- 数据解码阶段可视化。

## 簇 6：鼠标、键盘和持久交互状态

| 字段 | 内容 |
|---|---|
| 学习问题 | 输入如何进入 shader 状态，而不是只改变当前帧颜色。 |
| 最小案例 | `Basic Color Picker` |
| 标准案例 | `Super Shader GUI 98` |
| 变体案例 | `Fluid solver`、`Interactive Fluid Simulation` |
| 边界案例 | `GLSL 2D Tutorials`：有鼠标输入教程，但不是完整状态系统。 |

核心读法：

1. 鼠标位置和按下状态如何采样。
2. Buffer 如何保存少量状态 texel。
3. 键盘纹理如何读取。
4. 状态初始化和 reset 条件在哪里。

常见误解：

- 交互不是只有 `iMouse.xy`，复杂交互通常需要 buffer 保存状态。
- UI shader 的重点是输入、状态和绘制职责分离。

练习路线：

1. 用鼠标移动一个点。
2. 用 Buffer A 保存上一次鼠标位置。
3. 用一个 texel 保存 HSV 参数。
4. 用键盘切换 debug view。

前端展示建议：

- 鼠标状态。
- 键盘状态纹理。
- 状态 texel inspector。
- reset/初始化帧。
- 输入事件到 buffer 的数据流。
