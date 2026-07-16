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

### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
输入
    当前像素：二维位置，像素空间，仅 Image 使用
    屏幕尺寸：二维尺寸，单位=像素，仅 Image 使用
    时间：标量，单位=秒，Image 与 Sound 各自读取
    鼠标：二维位置，像素空间；按下时只改变 Image 的观察旋转
    采样编号：整数标识，Sound 提供但源码未使用
输出
    最终颜色：RGBA，显示空间近似值，alpha=0
    声音样本：双声道标量，逐采样生成动作敲击声
核心数据
    动作表：6项配置<旋转轴, 四分之一转数>，Common 中只读并由两 Pass 共享
    归一动作时间：标量周期，范围=0..1，对应5秒循环并带0.3秒偏移
    场景记录：记录<近似距离, RGB材质载荷>；负载荷标识辅助块边
    包围区间：二维距离，世界射线参数，x=入点、y=出点

Pass/模块依赖
    Common：提供动作表、五秒时间轴与四元数函数；不输出纹理或状态
    Image：无通道、无历史状态；从 Common 重算当前姿态
    Sound：无通道、无历史状态；从同一动作表重算当前敲击

关键子过程
    [1] 函数 f组合六动作惯性与周期终态补偿(
        归一时间: 标量<0..1>, 动作表: 6项配置
    ) -> 四元数<模型到世界旋转>
        组合当前周期与下一周期的六段0.75倍角惯性旋转
        再乘从单位四元数插值到第三周期惯性共轭的终态补偿

    [2] 函数 f从动作五到零逆应用参与半球旋转(
        查询点: 三维位置<世界空间>, 归一时间: 标量<0..1>, 动作表: 6项配置
    ) -> 三维位置<模型空间>
        仅对位于动作参与半球的点应用缓动角，并严格从动作5逆序处理到0

    [3] 函数 f查询球壳槽线块边与面色(
        模型点: 三维位置<模型空间>
    ) -> 记录<近似距离<世界单位>, RGB材质载荷>
        折叠象限并用薄球壳、平滑差集槽线及辅助块边组合近似距离

    [4] 函数 f求射线与包围球交段(
        相机位置: 三维位置<世界空间>, 观察射线: 单位方向<世界空间>
    ) -> 二维距离<入点, 出点>

    [5] 函数 f为命中球面着色(
        命中点: 三维位置<世界空间>, 场景记录, 包围区间
    ) -> RGB颜色
        用四次查询估计法线；主光朝向表面时在包围球内最多步进100次软阴影
        合成漫反射、环境、背光、菲涅耳与高光

顶层流程
    Image Pass：
        归一动作时间 = mod((时间 + 0.3秒) / 5秒, 1)
        [6] 对每个启用的 2x2 AA 子样本：
            子样本时间 = f按样本序号与像素抖动快门时间(归一动作时间)
            屏幕坐标 = f把子像素转换为居中等比例坐标(当前像素, 屏幕尺寸)
            相机位置, 观察射线 = f建立正视球体相机(屏幕坐标)
            包围区间 = f求射线与半径零点五五包围球交段(相机位置, 观察射线)
            如果 无交段：子样本颜色 = 背景色
            否则：
                行进距离 = 包围区间.x
                最多循环 200 次：
                    整体姿态 = f组合六动作惯性与周期终态补偿(子样本时间)
                    模型点 = f从动作五到零逆应用参与半球旋转(射线点, 动作表, 整体姿态, 鼠标)
                    场景记录 = f查询球壳槽线块边与面色(模型点)
                    如果 abs(场景记录.近似距离) < 0.001：命中并停止
                    行进距离 += 场景记录.近似距离
                    如果 行进距离 > 包围区间.y：未命中并停止
                如果 命中：
                    法线 = f用四次场景查询估计四面体法线(命中点)
                    如果 主光漫反射 > 0.001：阴影 = f在包围球内最多步进一百次软阴影(命中点, 主光)
                    子样本颜色 = f合成漫反射环境背光菲涅耳与高光(场景记录, 法线, 阴影)
        最终颜色 = vec4(pow(所有子样本平均色, 0.4545), 0)

    Sound Pass：
        [7] 动作编号, 段内时间, 转数 = f定位五秒循环中的六段动作(时间, 动作表)
        音量 = pow(abs(转数) / 3, 1.5)
        声音样本 = f合成指数衰减双声道噪声与五千赫兹敲击(段内时间, 动作编号) * 音量
```

### 逻辑梳理

一句话心智模型：同一张六动作表一边把球面块层逆映射到静态模型上，一边在每段动作开始时合成敲击声。

1. **共享动作配置而不共享帧数据。** Common 向 Image 与 Sound 提供 `moves[6]`、5 秒循环、0.3 秒偏移和四元数工具，但不输出纹理。两条 Pass 都从当前时间重算结果，因此没有 Buffer、上一帧姿态或跨 Pass 采样。
2. **把时间拆成整体与局部运动。** Image 将 5 秒归一到 0..1，同一动作序列先形成整体 follow-through 四元数，再形成各参与半球的局部层旋转。二者产出的逆变换继续作用于每个场景查询点；鼠标只增加观察旋转，不保存交互状态。
3. **逆序恢复静态球模型。** 查询点必须从动作 5 到 0 逆应用局部旋转，才能回到未动画模型空间。随后象限折叠、薄球壳、槽线和块边共同产出近似距离与面色；源码没有显式 cubie 状态或合法置换表。
4. **先用包围球限制追踪区间。** 相机射线解析求得半径 0.55 球的入点与出点，无交点立即返回背景。相交时只在该区间最多步进 200 次，以 `abs(distance)<0.001` 命中、越过出点停止，避免在空场景中无限前进。
5. **按命中分支支付着色成本。** 命中点用四次查询估计法线，仅主光朝向表面时再最多执行 100 步软阴影，并以阴影极小、超过 0.9 或越过包围球为停止条件。法线、材质和阴影继续合成漫反射、环境、背光、菲涅耳与高光。
6. **用空间和时间子样本完成图像。** 高性能配置实际启用 2x2 AA，每个子样本同时偏移像素和微量回退时间，所以一次像素最多运行四套完整追踪。平均色做 0.4545 次幂后输出，关闭 AA 也会一并去掉这段运动模糊。
7. **从同一动作表生成声音。** Sound 消费绝对时间，定位当前六分之一循环段并读取转数，以转数控制音量，再生成短促双声道噪声和约 5 kHz 金属项。它不读取 Image；声音与动作对齐只来自共享时间和常量。

### 关键算法

**1. 惯性补偿把当前、下一周期和终态逆旋转相乘。** `applyMomentum` 对6个动作都计算 `range(i+1,i+1+abs(turns),time*6)`，用 `circularOut` 产生回落曲线，旋转角是标准层角的0.75倍。`momentumLoop` 先把 `momentum(3)` 的共轭从单位四元数 slerp 到当前时间，再乘 `momentum(time+1)` 和 `momentum(time)`；它是视觉 follow-through，不是角动量积分。每次 `map` 都会重算这套6动作组合。

**2. 层旋转用采样点所在半边隐式选择块。** `applyMove` 的角度是 `pow(almostIdentity(range(i,i+1,time*6)),2.5) * PI/2*turns`；若 `vmax(p*-axis)>0` 则角度清零，否则围绕动作轴旋转。6个 move 必须从5到0逆序应用，才能把世界查询点逆映射回未动画的模型空间；源码没有显式 cubie 状态或合法魔方置换表。

**3. `mapBox` 是平滑组合后的近似距离与材质载荷。** 偏心半径0.4的球先通过 `max(d,-d-0.033)` 变成薄壳，再用 `smax` 挖槽和方块边；`opp=min(abs(p))+gap` 与 `length(p)-1` 的 max 充当邻块边界，并以负颜色标记告诉阴影跳过这些辅助边界。平滑差集和多次空间折叠破坏严格 SDF 性质，主追踪仍按完整返回值推进，存在薄层漏步风险。

**4. 包围球限定主追踪的两个停止条件。** 复用[SDF 光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)的命中骨架，但本例不写几何 Buffer：`iSphere` 给出入/出参数，主循环最多200次，每次一次 `map`；`abs(dist)<0.001` 命中，`rayLength>bound.y` 未命中。初次迭代的 `dist=0`，所以会查询包围球入点；没有独立最大距离。

**5. 命中后的场查询成本按分支增加。** `calcNormal` 固定4次四面体 `map`。只有 `dif>0.001` 才调用 `softshadow`；阴影最多100次 `map`，每步 `t+=h`，当 `res<0.0001` 或 `t>min(0.9,bound.y)` 停止。单时间样本最多 `200+4+100=304` 次 `map`；2×2 AA 最多1216次。`lightingPass` 被写成 false/true 却从未在 `map` 中读取，是死的全局状态，`softshadow` 的 `ph` 和 `mapBox` 的 `l` 也未使用。

**6. AA 子样本同时承担运动模糊。** 两层循环各执行 `AA` 次；AA=2 时固定4样本。像素偏移 `o=(m,n)/2-0.5`，时间再按样本序号和像素正弦抖动回退约 `0.1/24` 秒快门，之后每样本 `mod(time,1)`。因此禁用 AA 不只会增加锯齿，也会去掉这一小段时间平均。

**7. Sound 每个音频样本只合成当前动作的一次包络。** `index=floor((time+0.05)/5*6)`，实际音量读取 `moves[mod(index-1,6)]`，把声音稍提前以避开段首裁切；段内 `t=mod(time,5/6)`。`srand` 产生双声道插值噪声乘 `exp(-100t)`，再加随机轻微失谐的5kHz项乘 `exp(-30t)*0.1`。没有循环或纹理采样，turns为1/2/3时音量按 `(turns/3)^1.5` 递增。

### 难点效果怎样形成

“会转动的魔方球”由三层耦合形成：逆序半边坐标旋转给出层 move，四元数 follow-through 给整体带来惯性与无缝循环，偏心薄球壳和槽线/块边裁剪把立方块读成柔软球面拼片。最后包围球裁剪、软阴影、背光、Fresnel和可选时域 AA 提供材质与运动质感；点击声只是共享同一时间表，并不反馈真实碰撞。

删层验证：把 `momentumLoop` 替换为单位四元数后，6个局部层旋转、球壳块体、颜色和点击节拍仍保留，但整体跟随摆动与循环惯性感消失；删除 `smax` 槽线和块边切口后，动作仍在，却会退化成连续彩色薄球壳，块与块的可读分隔明显丢失。禁用 soft shadow 只移除块间遮蔽，主几何、法线、高光和 Sound 都不受影响。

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

### 原有代码阅读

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

### 既有其他信息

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
