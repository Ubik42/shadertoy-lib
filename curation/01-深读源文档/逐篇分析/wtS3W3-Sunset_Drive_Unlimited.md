# Sunset Drive Unlimited

```yaml
id: wtS3W3
name: Sunset Drive Unlimited
author: spolsh
source_url: https://www.shadertoy.com/view/wtS3W3
local_folder: assets/love-top-1000/000212-wtS3W3-Sunset_Drive_Unlimited
render_sample: artifacts/render-samples/wtS3W3-Sunset_Drive_Unlimited.png
deep_status: reviewed_visual_and_code
```

## 简介

一个 Shadertoy 内的可玩 synthwave endless racer。它用反馈 buffer 存游戏状态和键盘输入，用 raymarch 渲染公路、车辆、coin 与网格地形，再通过单独 UI/后期 pass 合成标题、分数、色差、桶形畸变和音乐氛围。

## 视觉理解

截图是 synthwave 赛车游戏的标题/开局画面：紫红天空、网格山脉、道路透视线、车辆剪影、UI 标题和 `Press [space] to start`。这不是单纯动画，而是完整可交互小型游戏的第一屏。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::固定纹素结构化反馈状态表
引用 公共逻辑::反馈状态生命周期
引用 公共逻辑::SDF光线步进与几何缓冲
输入
    当前像素：二维位置，像素空间，单位=像素
    屏幕尺寸、时间、帧间隔、帧号：运行条件；时间单位=秒
    键盘纹理：当前帧输入；第0行=持续按下，第1行=keypress脉冲
    Buffer A上一帧：游戏状态反馈，线性/clamp；实际只消费6个固定纹素
    场景纹理1/2：外部mipmap/repeat RGB纹理，供车辆损伤、地形与雾噪声等采样
    字体纹理：外部线性/clamp字形图集
    musicstream：Image的ch3音频绑定；源码从未采样，缺失时不改变画面或玩法

输出
    Buffer A当前帧：8x8有效区中的游戏状态纹理，实际schema占6个纹素
    Buffer B当前帧：HDR场景RGBA；alpha=方向模糊遮罩而非深度
    Buffer C当前帧：场景、方向模糊与UI合成颜色
    Buffer D当前帧：色差、暗角、调色与ACES后的颜色
    Image最终颜色：FXAA、时间噪声和gamma后的RGBA显示输出

核心数据
    AppState：帧间游戏状态；包含标题/游戏标识、输入、起始/失败/收集时间、玩家二维位置、分数/高分、速度尺度、种子及最近4格硬币历史
    玩家位置：二维游戏位置；x=横向车道坐标，y=程序道路格坐标
    场景命中：瞬时记录；含近似有符号距离、材质标识和沿世界空间射线的距离
    发光距离：Buffer B内的全局瞬时副作用；场景距离查询持续更新硬币、车灯等最小近场距离
    模糊遮罩：0..1标量，Buffer B alpha通道，后续C用其屏幕导数决定采样方向

Pass/模块依赖
    Common：向A/B/C/D/Image提供AppState、散列、相机和文字数字等共享定义
    Buffer A当前帧 <- Buffer A上一帧 + 当前键盘
    Buffer B当前帧 <- Buffer A当前帧 + 两张场景纹理
    Buffer C当前帧 <- Buffer B当前帧 + Buffer A当前帧 + 字体纹理
    Buffer D当前帧 <- Buffer C当前帧
    Image当前帧 <- Buffer D当前帧；musicstream虽绑定在ch3但未被读取

顶层流程
    [1] A = f推进六纹素赛车状态(Buffer A上一帧, 键盘纹理, 时间, 帧间隔, 帧号)
    [2] B以解析包围盒限制主SDF区间，并最多步进128次得到场景命中
    [3] B可沿反射方向最多步进32次简化场景，主要更新全局发光距离副作用
    [4] B沿主射线固定采样32个雾点，再输出HDR颜色与模糊遮罩
    [5] C = f合成方向模糊与游戏UI(B, A, 字体纹理, 当前像素)
    [6] D = f执行复古色差后期(C, 当前像素)
    Image中心样本 = 采样D当前像素
    Image抗锯齿颜色 = f执行FXAA九点判定(D, Image中心样本, 当前像素)
    Image最终颜色.rgb = pow(Image抗锯齿颜色 * 时间散列噪声, 0.4545)

函数 f推进六纹素赛车状态(
    上一帧状态: 状态纹理,
    键盘纹理: 当前帧采样器,
    时间: 秒,
    帧间隔: 秒,
    帧号: 整数
) -> 状态纹理片元:
    如果 当前像素位于8x8之外：discard
    从(0,0)..(3,0)与(0,1)..(1,1)解码AppState
    U键第1行脉冲切换UI；空格第1行脉冲请求开始
    左输入 = max(左箭头37, A键65, 小写a键197的第0行)
    右输入 = max(右箭头39, D键68, 小写d键100的第0行)
    如果 状态为标题：
        如果 空格脉冲或任一方向键按下：重置本局状态、切到游戏、更新时间和种子
        否则：按演示模式推进道路、自动选择方向、处理程序硬币/障碍但不增加分数
    否则如果 状态为游戏：
        如果 已撞车：
            若失败超过1秒且按方向键：先把失败时间设为-1并更新时间
            若当前时间 > 更新后的失败时间 + 5秒：回到标题态
            把左右输入清零；本帧不推进道路
        否则：
            按道路格提升速度尺度，以帧间隔推进累计时间和玩家纵向位置
            按左右输入更新并钳制横向位置
            由当前格号与种子散列重建硬币和障碍
            拾取硬币时更新分数、收集时间及4格历史；碰撞时写失败时间并更新高分
    如果 帧号 <= 0：初始化种子、标题态、玩家位置、分数与硬币历史
    仅把AppState编码回6个固定纹素，其余8x8有效片元写0
    注意：恢复分支先把失败时间设为-1，再立即做5秒判断；运行时间较大时方向键恢复会在同帧转回标题

函数 f渲染赛车世界(
    状态: AppState,
    场景纹理1/2: RGB采样器,
    当前像素: 二维位置<像素空间>,
    屏幕尺寸: 二维尺寸<像素>,
    时间: 秒
) -> HDR RGBA:
    相机位置, 观察射线 = f按道路弯曲速度与撞车状态建立相机(状态, 当前像素)
    追踪区间 = f解析求射线与场景包围盒区间(相机位置, 观察射线, 1, 40)
    主命中 = f步进主SDF到首次命中(最多128步；abs(距离)<0.001*射线距离、越过盒出口或到40时停止)
    如果 命中：用4次距离查询估计法线、5次采样估计AO，再按材质、车灯、道路网格和聚光着色
    否则：使用天空、条纹太阳与星点
    如果编译开启反射：沿反射方向最多32步查询简化场景；命中阈值同主追踪，颜色仍取天空，但查询副作用更新反射发光距离
    如果编译开启体积雾：沿主射线固定采样32点，只累加位于场景命中前的噪声密度；无提前收敛
    用主追踪及额外法线/AO查询留下的全局发光距离叠加Bloom
    返回(HDR颜色, 模糊遮罩)

函数 f合成方向模糊与游戏UI(B: HDR RGBA, A: AppState, 字体纹理, 当前像素) -> RGB颜色:
    模糊方向 = normalize((dFdx(B.alpha), dFdy(B.alpha)))
    沿模糊方向执行i=-5..5共11次高斯采样，并按标题/速度/撞车状态确定强度
    标题态绘制标题、开始提示和高分；游戏态绘制分数；返回合成颜色

函数 f执行复古色差后期(C: RGB采样器, 当前像素) -> RGB颜色:
    原始UV = 当前像素 / 屏幕尺寸
    桶形UV = f计算桶形坐标(原始UV, 0.1, 0.97)
    对R/G/B各做8个不同缩放采样，共24次，但实际采样原始UV
    应用暗角、可选GRADE与ACES；返回颜色
    注意：桶形UV从未传给采样函数，当前实现没有桶形畸变
```

### 逻辑梳理

一句话心智模型：先用6个反馈纹素运行无限赛车状态机，再把程序道路光线步进成HDR场景，最后串联UI、方向模糊、色差与抗锯齿得到可玩画面。

1. **恢复并更新游戏内存。** Buffer A消费上一帧6个固定纹素和当前键盘，产出标题/游戏标识、玩家位置、计时、分数、高分、种子及4格硬币历史。U与空格读取第1行脉冲，左右方向读取第0行持续状态；首帧则在最终写回时强制初始化整套状态。
2. **运行有限状态机。** 标题态无输入时消费同一状态做自动驾驶，有空格或方向输入就重置本局并进入游戏；游戏态未撞车时推进，撞车后冻结方向和道路。源码的1秒恢复与5秒回标题按顺序使用同一个失败时间，恢复先写 `-1`，因此运行较久时可能同帧立即满足回标题条件。
3. **用格号重建无限玩法。** 累计时间产出 `5*timeAccumulated` 的纵向位置，当前整数格号与种子再确定硬币、障碍和车道。只保存最近4格的拾取标记即可避免重复得分，世界对象无需随路程增长；碰撞同时写失败时间并更新高分。
4. **把玩法状态变成三维场景。** Buffer B消费当前A及两张外部纹理，按道路弯曲、速度和撞车状态建立世界空间相机。解析包围盒先缩短区间，主SDF最多步进128次，命中后再产出法线、AO、材质与灯光；地形位移并非严格SDF，阈值只是近似停止条件。
5. **通过查询副作用形成辉光和空气感。** 主追踪、法线与AO对距离函数的额外调用都会更新全局发光最小距离，可选32步反射查询也主要服务这一副作用，反射颜色仍是天空。随后固定32点体积雾消费场景深度和噪声，最终B产出HDR颜色及alpha模糊遮罩。
6. **合成UI和复古后期。** Buffer C消费B的alpha梯度，沿其方向做11次高斯采样，再读取A选择标题、高分或游戏分数并采样字体图集。Buffer D消费C，对三个颜色通道各采8次后应用暗角、调色和ACES；计算出的桶形UV未接入这24次采样，因此当前没有桶形畸变。
7. **完成显示并确认音频边界。** Image消费D，执行FXAA邻域判定、时间散列颗粒和gamma，产出最终显示颜色。JSON绑定的musicstream位于Image ch3，但任何GLSL都未采样它，所以缺失音频不会改变状态、玩法或画面。

### 关键算法

**1. 六纹素游戏状态表。** 对应 [1]，它是[固定纹素结构化反馈状态表](../公共逻辑/固定纹素结构化反馈状态表.md)与[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)的紧凑实例：`(0,0)..(3,0)` 保存核心状态，`(0,1)..(1,1)` 保存 4 组 `(格号,已拾取)`。Buffer A 读自身上一帧，`iFrame<=0` 时由 `saveState` 初始化；每帧最多更新一次。`highscore` 没在 `setStateStartGame` 中清零，因此跨局保留。

**2. 包围盒约束的 SDF 主追踪。** 对应 [2]，`castRay` 先用 `iBox` 得到 `[tmin,tmax]`，再按[ SDF 光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)最多推进 128 次。停止条件是 `abs(h.t)<0.001*t`、到达盒出口或调用预算耗尽；命中后 `calcNormal` 额外调用 `map` 4 次，`calcAO` 再调用 5 次。地形位移场乘过 `0.5` 以降低跨面风险，但仍不是严格 SDF。

**3. 简化反射追踪与全局副作用。** 对应 [3]，反射最多 32 步，只查询 `mapRefl` 中的车体包围形和硬币。该函数不返回着色结果，`bounceCol` 无论命中与否都保持天空色；它的实际视觉贡献主要是更新 `g_glow*Refl` 全局最小距离，供随后 `Bloom` 使用。删掉反射追踪会移除反射方向上的发光距离贡献并把金属 Fresnel 仍混到天空，但不会损失一个真实二次表面材质。

**4. 固定步数体积雾。** 对应 [4]，`volumetricFog` 在射线上以 `t=(i+0.5+dither)*5` 固定取 32 点，只累加 `t<=sceneT` 的样本；每点由两次噪声纹理读取和高度/坡度衰减给密度。它没有提前收敛，成本固定 32 次，最后以 `1-saturate(sum)` 混合亮粉雾色。

**5. Alpha 梯度驱动的 11 tap 模糊。** 对应 [5]，Buffer B 的 alpha 是由太阳方向和视线点积生成的 blur mask，而不是深度。Buffer C 先读一次 beauty，再沿 `normalize(dFdx(alpha),dFdy(alpha))` 做 `i=-5..5` 共 11 次采样；标题态固定较强，游戏态随 `paceScale` 增大，撞车时改为 1。

**6. 色差链与未接线的桶形坐标。** 对应 [6]，`ca` 循环 8 次，每次分别采 R/G/B，共 24 次纹理读取，再接暗角、`smoothstep` grade 和 ACES。`barrelDistortion(uv,.1,.97)` 的结果保存在 `uvb`，但 `ca` 实际收到原始 `uv`，所以注释声称的 barrel distortion 不存在；把 `ca(iChannel0,uv)` 改为 `ca(iChannel0,uvb)` 才会启用它。Image 的 FXAA 在中心样本之外读取 8 个样本。

### 难点效果怎样形成

- 无限赛车感来自“有限状态、按格重建”：道路和障碍都由 `floor(playerPos.y)` 与种子确定，A 只保存玩家和近邻拾取历史。删除 `timeAccumulated` 推进后，车仍可左右移动，但道路、得分机会和难度尺度全部冻结。
- synthwave 空间由弯曲 SDF 道路、紫粉距离雾、条纹太阳、网格材质、发光距离场共同形成。替换 `getBent()` 为零向量后，玩法仍成立，但道路起伏、侧弯、镜头滚转和车辆倾斜同时消失，画面退化为笔直跑道。
- 速度感主要由 C 的方向模糊、D 的色差和 Image 的颗粒叠加。删掉 C 的 11 tap 模糊后，几何和 UI 仍完整，快速状态下的拖曳感与体积雾抖动掩盖明显减弱。
- 当前后期并无实际桶形畸变；这是注释与实现冲突。仅删除 `uvb` 计算不会改变任何像素，可作为直接验证死变量的实验。

## 其他信息

### 可复用技巧

- 用少量固定 texel 保存小游戏状态，并用程序散列重建远处对象，可把持久状态规模压到常数级。
- 场景、UI/方向模糊、色差/色调映射和最终抗锯齿分 pass，便于独立降级与定位成本。
- 解析包围盒先缩短 SDF 追踪区间，对无限背景加局部复杂几何尤其有效。

### 局限

- 主追踪、反射、AO、体积雾和多级后期叠加，默认配置成本高。
- `map` 写全局 glow 距离，法线/AO等额外调用也会改变辉光结果，函数并非纯距离查询。
- 桶形畸变结果未接线，musicstream 也未采样；报告应按实际源码而非注释或 metadata 判断。

### 原代码阅读

这是 Image + Common + 四个 buffer 的多 pass 作品。Buffer A 维护游戏状态，读取 keyboard 和自身反馈，记录 splash/game 状态、玩家横向位置、速度、距离、分数、高分、碰撞和 coin 信息。Buffer B 是主 3D 场景，负责 raymarch 道路、线框地形、玩家车、对向车、coin、雾和 bloom 贡献。Buffer C 负责字体纹理 UI、标题、分数、高分和 blur。Buffer D 做最终后期，包括 barrel distortion、chromatic aberration、ACES/tone mapping 和边缘处理；Image pass 读取 Buffer D，并可受 musicstream 影响。

源码注释把它定位为 retro futuristic game and animation，是 Brick Driver/80s raymarching 一类作品的延伸。它的价值不只在画面，而在 Shadertoy 限制下把“状态机 + 输入 + 关卡滚动 + UI + 后期”拆成可运行管线。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、音频、鼠标、键盘与交互控制、风格化插画、海报、笔触与非真实感渲染。难度 5，定位：综合案例。

学习说明：

一个 Shadertoy 内的可玩 synthwave endless racer。它用反馈 buffer 存游戏状态和键盘输入，用 raymarch 渲染公路、车辆、coin 与网格地形，再通过单独 UI/后期 pass 合成标题、分数、色差、桶形畸变和音乐氛围。

学习要点：
- 这是 Shadertoy 内完整小游戏 capstone，包含状态机、键盘输入、玩法循环、UI、后期和 musicstream 氛围。
- Buffer A 充当游戏内存，保存 splash/game 状态、玩家位置、速度、距离、分数、高分、碰撞和 coin。
- Buffer B 渲染 raymarch 公路、车辆、coin、网格地形、雾和 bloom，是玩法空间的主画面。
- Buffer C 负责字体 UI、标题、分数和高分，Buffer D 做 barrel distortion、chromatic aberration、ACES 与复古后期。
- synthwave 风格来自低地平线透视、网格山、紫橙色板、强光晕、色差和音乐共同作用。

练习方向：
- 第一阶段写最小游戏状态 buffer。支持 `splash/game` 两个状态、空格开始、左右移动、速度、距离和重置；把每个状态值映射到固定像素并输出调试表，确认 Shadertoy buffer 能承担小型游戏内存。
- 第二阶段画四 pass 数据流图。将状态、3D 场景、字体 UI、后期分成四个 pass，标出每个 pass 的输入输出和依赖关系；先让每个 pass 输出纯色调试图，再接完整数据。
- 第三阶段做无限公路和玩家车。用速度/距离推进道路线、道路曲率、玩家车位置和相机，单独测试 splash 态、游戏态、暂停/重置和速度变化。
- 第四阶段加入玩法对象。加入对向车、障碍物和 coin，并用固定像素存储 coin、碰撞、分数、高分和重置标记。验证重启游戏后状态如何更新，高分如何保留，碰撞如何触发 reset。
- 第五阶段拆 UI pass。单独绘制标题、分数、高分、提示文字和方向 blur，确认 UI 能读取状态 buffer 并在 splash/game 两种状态下切换。shader app 的 UI 不应和场景渲染耦合过深。
- 第六阶段加入 synthwave 场景风格。逐步加入紫橙色板、网格地形、低地平线、太阳/远山、bloom、桶形畸变、色差和 ACES/tone mapping，整理 synthwave 游戏画面的风格配方。
- 第七阶段做输入/音频回归。测试 keyboard、持久 buffer、状态重置、musicstream fallback 和静音状态，确认玩法主体不依赖外部音乐才能运行。音乐是氛围增强。
- 第八阶段写 capstone 边界。它是 shader app/game capstone，学习目标是 feedback-buffer 状态机、玩法循环、UI、后期和风格整合；授权为 CC BY-NC-SA，完整复用需遵守约束。

### 原有其他信息

### 可复用技巧

- Buffer A 可作为小型游戏状态内存，配合 keyboard 输入实现开始、移动、碰撞和高分。
- 游戏 shader 应把状态、场景、UI、后期分 pass，避免一个 Image pass 承担所有逻辑。
- 80s/synthwave 风格主要靠低地平线透视、网格地形、强 bloom、紫橙配色和色差后期一起完成。

### 局限

- 依赖键盘、反馈 buffer、三张纹理和 SoundCloud musicstream；静态截图只能验证标题态。
- 源码/metadata 显示 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，并包含音乐来源信息，不能简单当成无约束训练素材。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括资源缺口、媒体运行时审计、交互游戏、多 pass 反馈和预览能力缺口；需要区分“音乐缺失”和“shader 资源缺失”。
- Pass / 状态结构：Buffer A 读取 keyboard 和自身历史 buffer，维护 `GS_SPLASH`/`GS_GAME`、左右移动、加速、分数、高分、coin 位置/是否拾取和碰撞重置。Buffer B 读取纹理与状态 buffer，渲染道路、车辆、coin、网格地形、雾和 bloom。Buffer C 读取字体纹理、状态和场景 buffer，输出标题、press space、score/highscore 等 UI。Buffer D 做 barrel distortion、chromatic aberration、ACES 和最终后期。Image 读取 Buffer D，并声明 musicstream 输入。
- 核心算法：这是在 Shadertoy buffer 中实现的小型 endless racer，不只是风格动画。Buffer A 把键盘和游戏状态写成固定像素内存；Buffer B 的 `car`、`carFront`、`carLights`、`drawCoin`、`drawGame3D` 等函数组织 3D 游戏画面；Buffer C 负责字体 UI，Buffer D 负责 retro/synthwave 后期。
- 资源判断：没有模型、视频、volume 或本地 Sound pass；缺口集中在 SoundCloud `musicstream`（`https://soundcloud.com/rombo_rama/lifelike-so-electric`）。纹理和字体通道已作为普通 image/media 资源进入本地资产链路，视觉游戏主体可分析。
- 预览边界：前端静态截图只能看到 splash/title 态；需要 keyboard 事件、持久 buffer 和 musicstream fallback 才能完整体验游戏。音乐缺失不代表爬虫没拉到 shader 源码。
- 知识库用途：适合作为“Shadertoy 内游戏状态机”“keyboard + feedback buffer”“synthwave raymarch racer”“字体 UI + 后期分 pass”的交互案例；复用时注意 CC BY-NC-SA 3.0 和音乐来源。

### 质量审计记录

审计结论：这篇应归入 shader app/game capstone / feedback-buffer state machine / synthwave endless racer。它不是单帧视觉特效，而是在 Shadertoy 多 pass 限制里实现状态、输入、玩法、UI 和后期的完整小游戏。

教学手册中建议把 Common/Buffer 分工画成系统图：Common 定义 `AppState`、`GS_SPLASH/GS_GAME`、分数、高分、coin 和固定像素读写；Buffer A 读取 keyboard 与历史 buffer，推进玩家位置、速度、碰撞、coin 拾取和状态切换；Buffer B 渲染道路、车、coin、网格山、反射、雾和 bloom；Buffer C 画字体 UI 并做方向 blur；Buffer D 做 barrel distortion、chromatic aberration 和 ACES；Image 最后输出，并声明 musicstream。它是学习“shader 作为小应用”的重要案例。

质量边界：源码明确 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，并引用音乐来源。前端静态截图只验证标题态，完整学习需要 keyboard、持久 buffer、状态重置和 musicstream fallback；分类时应标为交互游戏系统，而不是单纯 synthwave 风格图。
