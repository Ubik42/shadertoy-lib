# 技术簇：音频、鼠标、键盘与交互

[返回技术簇目录](README.md)

对应章节：[音频、鼠标、键盘与交互控制](../05-systems/03-audio-interaction.md)

音频案例要先区分声音来源：外部音频纹理、麦克风、musicstream、Sound pass 自合成，还是音频被当成数据通道。视觉响应也要区分：只改颜色、改图元、改几何、改系统状态。

## 音频与交互学习判别地图

这一簇的学习入口不是“有没有声音”，而是先判断两件事：声音或交互从哪里来，它最终改变了什么。`music`、`musicstream`、`mic`、`sound pass` 和 keyboard/mouse 都是不同的数据契约；同样是音频，控制频谱柱、改变 SDF 半径、生成整首歌、携带图像数据，学习重点完全不同。

| 学习分支 | 代表案例 | 先学什么 | 判别要点 |
|---|---|---|---|
| 音频输入契约 | [`Input - Sound`](../../../deep-generated/shaders/Xds3Rr-Input_-_Sound.md) | 512x2 音频纹理、row 0 FFT、row 1 waveform、`texelFetch` 离散采样。 | 它是 API 教程，不是音乐演出；本地缺音频时黑底横带是输入缺失，不是 shader 失败。 |
| 频谱到 2D 图元 | [`Audio Eclipse`](../../../deep-generated/shaders/MdsXWM-Audio_Eclipse.md)、[`Gameboy`](../../../deep-generated/shaders/XdlGzr-Gameboy_.md)、`Waves Remix`、`Hexagone` | 一维 bin 如何排成圆环、柱状、示波器、像素仪表或发光线。 | 音频主要控制亮度、半径、线位置和颜色；视觉主题来自布局、遮罩、媒介风格和动态范围控制。 |
| 频谱进入 SDF/几何 | [`Cell`](../../../deep-generated/shaders/Xdl3R4-Cell.md)、`Ribbons`、`WIP: Warp Tunnel` | FFT 如何进入 `map()`、线段半径、tube 粗细、隧道半径、局部发光或 folding 参数。 | 声音改变形体定义，而不只是叠一层可视化；必须关注 clamp、平滑、静音基线和材质是否仍可读。 |
| 音频进入数学参数 | [`Fractal Audio 01`](../../../deep-generated/shaders/llB3W1-Fractal_Audio_01.md)、`4D Beats` | mic/FFT 进入 Julia seed、折叠常量、反演尺度或径向采样。 | 这是“音频驱动参数空间”，容易比普通频谱图更敏感；要拆固定参数、音频参数、径向调制和过曝保护。 |
| Sound pass 入门合成 | [`My First Shader Sound`](../../../deep-generated/shaders/MtGSWc-My_First_Shader_Sound.md) | `mainSound`、note-to-frequency、ADSR、kick/snare/hat/bass、BPM 与 Image 共享节拍。 | 它生成声音，不响应外部声音；Sound 和 Image 通常靠同一时间/节拍系统同步，不一定互相采样。 |
| Sound pass 完整编曲 | [`Synthwave song`](../../../deep-generated/shaders/NddSzl-Synthwave_song_sound_.md)、[`sound - acid jam`](../../../deep-generated/shaders/ldfSW2-sound_-_acid_jam.md)、`Techno Song`、`The Sanctuary` | 波形/噪声 -> 乐器 -> pattern -> section/song structure -> 画面事件时间线。 | 重点是音频工程分层和音画同步；`mainSound` 可能定义在 Common，前端和索引不能只检查 `sound.glsl`。 |
| 外部 musicstream 视觉响应 | [`Inercia Royaliptic`](../../../deep-generated/shaders/md2GDD-Inercia_Royaliptic.md)、`Homecomputer`、`The Universe Within` | 外部流资源、FFT 采样、synthetic fallback、原曲节奏与源码结构的区别。 | 缺 musicstream 时只能学习源码链路和近似响应，不能评价原曲编排；静态截图经常不足以代表作品。 |
| 音频作为数据通道 | [`oilArt`](../../../deep-generated/shaders/lsKGDW-oilArt.md) | pilot、sample rate、packet、phase 编码、DCT/IDCT、buffer warm-up、缺块补全。 | 它不是油画滤镜，也不是普通音乐可视化；声音是低带宽数据载体，前端应展示解码进度和资源状态。 |
| 权利敏感音乐/视觉 | `Music - Always With Me` | shader 内乐谱、合成乐器、向量图重绘和 rights-sensitive fan-art 边界。 | 可学机制，不把具体旋律、角色或素材当可复用模板。 |
| 鼠标/键盘输入契约 | [`Input - Mouse`](../../../deep-generated/shaders/Mss3zH-Input_-_Mouse.md)、[`Input - Keyboard`](../../../deep-generated/shaders/lsXGzf-Input_-_Keyboard.md) | `iMouse.xy/zw` 语义、keyboard 256x3 texture、held/pressed/toggle 三行状态。 | 这是同章输入基础，但完整状态系统应继续读 [输入通道、事件边沿与状态调试](input-state-controls.md)。 |
| 交互状态与 shader GUI | [`Basic Color Picker`](../../../deep-generated/shaders/4cjBDc-Basic_Color_Picker.md)、[`Super Shader GUI 98`](../../../deep-generated/shaders/Xs2cR1-Super_Shader_GUI_98.md) | input -> state buffer -> draw output，固定 texel 状态表、active control、window z-order。 | 这里的重点是跨帧状态和控件协议，不是音频；应和 `input-state-controls`、`shader-app-game-ui` 联读。 |

### 学习路线建议

1. 先读 `Input - Sound`，确认音频纹理的两行语义和离散采样方式。
2. 读 `Audio Eclipse` 和 `Gameboy`，理解同一组 FFT 数据可以成为抽象光环，也可以成为复古仪表。
3. 读 `Fractal Audio 01`，把“声音控制亮度”推进到“声音控制数学参数”。
4. 读 `Cell`，学习 FFT 进入 SDF 距离场后，几何、材质和版权边界如何同时出现。
5. 读 `My First Shader Sound`，切换到“shader 生成声音”的思路。
6. 读 `Synthwave song` 或 `sound - acid jam`，看完整 Sound pass 如何组织乐器、编曲和画面时间线。
7. 最后读 `Inercia Royaliptic` 和 `oilArt`，学习外部 musicstream 和音频数据通道这两个资源/运行风险最高的方向。
8. 如果目标是做交互工具或小游戏，转到 `Input - Mouse`、`Input - Keyboard`、`Basic Color Picker` 和 `Super Shader GUI 98`，再进入 `input-state-controls`。

### 容易混淆的边界

- `music`、`musicstream`、`mic`、`sound pass` 不是同一个能力。`music`/`musicstream` 提供音频输入纹理，`mic` 依赖权限和实时输入，`sound pass` 是 shader 自己输出左右声道。
- FFT row 和 waveform row 语义不同。FFT 适合能量、频段、节拍近似；waveform 适合示波器、相位、震动和时域波形。教学样本要优先用 `texelFetch` 展示离散 bin。
- 静态预览不能证明音频响应。音频 shader 应提供真实音频、合成 FFT、静音、固定曲线四种对照，至少能说明当前看到的是哪种状态。
- 音频驱动几何要保留静音基线。直接把音量乘到坐标、半径或分形 seed，常见结果是无声时塌掉、强音时爆掉。
- Sound pass 输出的是声音波形，不会自动变成 Image pass 的输入。音画同步常常来自共享 BPM、beat、section 和时间函数。
- 外部 musicstream 缺失是资源链路问题，不等于 shader 逻辑错误。`Inercia Royaliptic` 这类案例可以用 synthetic FFT 学源码结构，但不能还原原曲节奏。
- `oilArt` 这类音频数据通道不应按普通“音频可视化”分类。核心是 packet、相位、冗余、IDCT 和跨帧恢复。
- 鼠标/键盘同属输入协议，但只读 `iMouse` 或 keyboard texture 还不等于有完整交互系统；完整系统要看 state buffer、active control、reset 和事件消费。

### 前端与 AI 索引建议

- 为每个 shader 显示音频来源 badge：`music`、`musicstream`、`mic`、`sound pass`、`keyboard`、`mouse`、`buffer state`。
- 音频详情页至少要有 FFT/waveform inspector、当前选中 bin、平滑/压缩曲线、真实/合成/静音输入状态。
- Sound pass 详情页应有播放、静音、短 WAV 导出、waveform/frequency view、beat/bar/section 时间线和 stem/乐器函数入口。
- 外部 musicstream 案例要显示资源可用性、fallback 类型、是否能代表原曲节奏，以及需要 warm-up 的 buffer 帧数。
- 交互案例要有输入事件回放：鼠标点击/按住/拖拽/释放，键盘 held/pressed/toggle 三行状态，state texel inspector。
- AI 检索时先问“声音来源是什么”和“声音影响什么层级”。例如“音频控制分形”应优先返回 `Fractal Audio 01`，而不是普通频谱环；“shader 自己生成音乐”应返回 `My First Shader Sound`、`Synthwave song`、`sound - acid jam`。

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
