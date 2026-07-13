# Rubik's Ball

```yaml
id: tslfWs
name: Rubik's Ball
author: tdhooper
source_url: https://www.shadertoy.com/view/tslfWs
local_folder: assets/love-top-1000/000136-tslfWs-Rubik_s_Ball
thumbnail: assets/love-top-1000/000136-tslfWs-Rubik_s_Ball/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_sound_animation
```

## 简介

Rubik's Ball 是一个“魔方移动序列 + SDF 球壳建模 + 程序敲击声”的动画样本。它把 Rubik's cube 的层旋转逻辑压缩成位置判断和四元数变换，再把每个块做成球面圆角壳体，视觉上比普通 cube 更柔和。

## 视觉理解

Rubik's Ball 是一个把 2x2 Rubik's cube 变成球形软壳的程序动画。缩略图里不是传统立方体，而是由彩色圆角方块拼成的球体，块之间有明显缝隙，整体做连续转动和带惯性的层旋转，材质偏软塑料/胶质。

原始标签包括：sound, animation, momentum, rubiks。

原始描述线索：Looping sequence of moves on a 2x2 Rubik's cube, with some follow through animation and sound。

它包含 Sound pass。声音不是外部音频，而是每次魔方转动时生成短促噪声和高频敲击，和动画节拍共享 Common 中的 `LOOP_DURATION`、`MOVE_COUNT` 和 `moves`。

## 代码理解与教学拆解

### 当前代码阅读

代码结构为 Common + Image + Sound，复杂度为 high。Common 定义移动序列和四元数工具；Image 用 SDF raymarch 渲染球化魔方，并按 move 序列逐层旋转；Sound 根据当前 move 的 turns 强度生成点击/摩擦音。

主要技术归类为：SDF raymarching、quaternion rotation、piecewise puzzle animation、momentum/follow-through motion、rounded shell modeling、soft shadow、procedural sound synthesis。

- GLSL 行数：528
- GLSL 字节数：13119
- 主要函数名：`applyMomentum`, `applyMove`, `mapBox`, `map`, `momentumLoop`, `qmul`, `q_slerp`, `rotate_vector`, `render`, `softshadow`, `mainSound`

- bufferReads: 0
- textureSamples: 0
- loops: 5
- noiseMentions: 0
- raymarchMentions: 1
- sdfMentions: 3
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Sound | sound | `sound.glsl` | - | - |

核心链路：

- Common 中 `moves[6]` 存 6 次移动，每项是 `axisX, axisY, axisZ, turns`。`LOOP_DURATION=5`，`MOVE_COUNT=6`，因此动画以 5 秒为一个循环。
- Common 的 `qmul`、`rotate_vector`、`rotate_angle_axis`、`q_slerp` 负责四元数旋转和循环衔接。`q_slerp` 用于把上一轮终态反向插值回来，避免循环断点。
- Image 的 `applyMove` 对某个 move 的参与侧进行层旋转：`animSide = vmax(p * -axis) > 0` 用位置判断哪半边不动，另一半按 easing 旋转。
- `applyMomentum` 不直接旋转局部块，而是计算整体 follow-through 四元数。`momentumLoop` 叠加当前 loop、下一 loop 和终态补偿，让球体整体有惯性摆动。
- `mapBox` 是核心 SDF。它先用若干 `pR` 把块位置打乱，再用最外侧 face 判断颜色；主体距离是一个偏移球壳 `length(p+offset)-.4`，再通过 `smax` 挖出 groove 和相邻块边界。
- `map` 先处理鼠标视角，再给整体做自转，应用 `momentumLoop` 四元数，最后从后往前执行 6 个 `applyMove`，得到当前时刻的拼块位置。
- `render` 先用 `iSphere` 求包围球入/出点，只在球内部 raymarch；命中后计算法线、主光、背光、Fresnel、specular 和 soft shadow。
- `mainImage` 中可选 `AA` 分支同时做抗锯齿和轻微 motion blur，时间偏移来自每个 AA sample。
- Sound 的 `mainSound` 取当前 move index 和 `turns`，用指数衰减噪声 `srand` 加一个高频正弦敲击，`volume=pow(turns/3,1.5)` 让大幅旋转更响。

### 教学拆解建议

- 本地 viewer 可作为 sound pass + procedural animation 的验证样本。
- 如果后续做改写，可把 `moves` 替换为用户指定序列，保留四元数和 SDF 建模框架。
- 适合归入 raymarching-sdf、patterns-geometry、audio-sound、visual-composition。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：SDF 基元、布尔组合与 Raymarching、音频、鼠标、键盘与交互控制、读 ShaderToy 工程、拆函数与调试。难度 5，定位：参考样本。

学习说明：

Rubik's Ball 是一个“魔方移动序列 + SDF 球壳建模 + 程序敲击声”的动画样本。它把 Rubik's cube 的层旋转逻辑压缩成位置判断和四元数变换，再把每个块做成球面圆角壳体，视觉上比普通 cube 更柔和。

学习要点：
- Common pass 可同时服务 Image 和 Sound，让音画共享 move 序列和节拍，这是它最清晰的音画同步结构。
- 对 SDF 空间坐标逐步逆向应用 puzzle move，比显式管理每个 cubie 的状态更适合 shader。
- `q_slerp` 做循环补偿，可以让复杂旋转动画无缝 loop，并减少循环断点的跳变。
- 用包围球先裁剪 raymarch 区间，可以避免在空背景浪费大量步数。
- Sound pass 的短噪声 + 指数包络 + 高频正弦，就是程序机械点击声的最小配方。

练习方向：
- 先只定义 `moves` 数组和时间分段，把当前 move index、turns、局部进度和 easing 曲线画成调试条。这个阶段不渲染复杂球体，只确认 5 秒循环内动作节拍稳定。
- 用四元数旋转一个简单 SDF 盒子层，验证“按采样点所在半边决定是否参与旋转”的逻辑。把参与旋转的半边染色，帮助理解 shader 里没有显式 cubie 状态，而是在采样空间里逆向应用 move。
- 加入 `q_slerp` 循环补偿，让一段固定动作能无缝回到开头。专门截图循环断点前后，检查整体朝向、惯性摆动和层旋转是否跳变。
- 把 cubie 改成球化圆角壳体，单独调 groove、缝隙、面颜色和包围球裁剪。先用静态状态调形体，再接动画，避免 SDF 造型问题被旋转运动掩盖。
- 写 Sound pass 读取同一 move 节拍，用噪声包络和高频正弦合成点击声，测试 Image/Sound 的 Common 常量是否一致。调试时让大 turns 更响，小 turns 更轻，验证音画因果。
- 做一版 Image-only 预览和 Image+Sound 预览对照。前者验证动作和几何，后者验证点击声是否卡在 move 节拍上。音画同步来自 Common，不来自外部音乐输入。
- 做一版“标准魔方 vs 视觉球化魔方”说明：保留 move 序列和层旋转机制，但明确颜色和块排列服务动画观感，不适合作为可交互魔方求解器教学。
- 写工程边界：它是固定 move 序列的程序动画、SDF 球化块体和 Sound pass 机械点击声案例，不是 Rubik 状态求解器。分类应进入动作序列驱动图像和声音，而不是外部音频可视化。

## 其他信息

### 可复用技巧

- Common pass 可同时服务 Image 和 Sound，让音画共享 move 序列和节拍。
- 对 SDF 空间坐标逐步应用 puzzle move，比显式管理每个 cubie 的状态更适合 shader。
- `q_slerp` 做循环补偿，可以让复杂旋转动画无缝 loop。
- 用包围球先裁剪 raymarch 区间，可以避免在空背景浪费大量步数。
- 动作声不需要音频素材，短噪声加指数包络就能表达机械点击。

### 局限

- 这是视觉化 Rubik's 运动，不是完整可交互魔方求解器；move 序列固定。
- 颜色和块排列被打乱用于视觉效果，不适合作为标准魔方状态教学。
- Sound pass 只与转动节拍同步，没有真实碰撞/摩擦物理。
- 依赖 Image/Sound 共享 Common 常量；本地查看器必须正确编译 Common 到两个 pass。
- no external media dependency detected

### 二次复查记录

### 学习定位

这个条目适合放在“程序动画与音画同步”章节。它用固定 Rubik move 序列驱动 SDF 空间变换，同时让 Sound pass 读取同一套 Common 常量生成机械点击声，是学习 Common pass 跨图像/声音共享状态的好样本。

### 源码确认

`common.glsl` 定义 `LOOP_DURATION=5`、`MOVE_COUNT=6` 和 `moves[6]`，并提供 `qmul`、`rotate_vector`、`q_slerp` 等四元数工具。Image pass 中 `applyMove` 按 move 逐层变换采样坐标，`momentumLoop` 用四元数补偿让整体旋转无缝循环，`mapBox` 负责球壳化的块体、槽线和面颜色。Sound pass 的 `mainSound` 用 move turn 数控制音量，用噪声和指数包络合成点击。

### 和相邻案例的区别

它不是一个魔方求解器，也不是可交互 puzzle 状态机；shader 里没有显式 cubie 数据结构，而是通过“对采样点逆向应用 move”获得视觉运动。和普通音乐可视化相比，声音不是外部输入，而是由同一动作序列程序生成，音画因果关系更直接。

### 学习建议

先只看 Common 中的 move 数组和四元数函数，再读 `applyMove` 如何按坐标所在半边决定是否旋转。理解之后再看 `momentumLoop` 的循环补偿。做本地 viewer 验证时要同时检查 Image 和 Sound pass 是否都拿到了 Common，否则画面能动但声音节拍会失效。

### 质量审计记录

审计结论：这是 Common 共享动作序列、Image 渲染 SDF 魔方球、Sound 合成点击音的程序动画案例，源码没有明确统一许可证。它应放在 systems.shader-app-game-ui / procedural animation with sound 节点，而不是外部音频可视化。

教学拆解应按跨 pass 数据讲：Common 定义 `moves`、循环时长和四元数工具，Image 用 `applyMove` 对采样坐标逆向应用 2x2 魔方层旋转，`momentumLoop/q_slerp` 做无缝惯性补偿，`mapBox` 把 cubie 做成球化软壳和槽线；Sound pass 读取同一 move 节拍，用噪声、指数包络和高频正弦合成机械点击。音画同步来自共享 Common 常量。

质量边界：它不是可交互魔方求解器，move 序列固定，颜色状态也服务视觉而非标准魔方教学。手册中应把它作为“动作序列驱动图像和声音”的案例，并提醒 viewer 要同时编译 Common 到 Image/Sound。
