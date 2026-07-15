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

函数 f更新赛车状态(像素坐标, 上一帧A, 键盘):
    [1] 从6个固定纹素解码 AppState；首帧初始化随机种子、标题态、位置、分数和4格硬币历史
    读取左右键、空格和U键；标题态无输入时运行自动驾驶，有输入则开始游戏
    游戏未撞车时按 iTimeDelta 推进累计时间、纵向格号、横向车道、硬币与障碍碰撞
    撞车后冻结方向；1秒后可由方向键恢复，5秒后回标题态
    仅在8x8状态区写回，其中实际schema占第0行4格和第1行2格

函数 f渲染主场景(当前A, 两张外部纹理, 像素坐标):
    构造随道路弯曲、速度和撞车抖动变化的世界空间相机射线
    [2] 先与场景包围盒求交，再最多128次调用 f场景距离；距离小于 0.001*t 或 t到达盒出口/40时停止
    如果 命中: 四面体差分法线；5次AO采样；材质、车灯、道路网格和聚光着色
    [3] 如果 开启反射: 最多32步追踪简化场景，利用距离函数副作用累计硬币/车灯近场辉光，但反射颜色仍取天空
    [4] 沿主射线固定采样32个雾点并累积噪声密度，叠加天空、条纹太阳、星点、距离雾和Bloom
    返回 HDR颜色与方向模糊mask

函数 f合成UI与方向模糊(当前B, 当前A, 字体纹理):
    [5] 读取B；由alpha梯度确定模糊方向，执行 -5..5 共11次高斯采样
    标题态绘制标题、开始提示和高分；游戏态绘制分数
    返回 合成颜色

函数 f复古后期(当前C, 像素坐标):
    [6] 每个颜色通道执行8次不同缩放采样，形成24次色差采样；再做暗角、调色和ACES
    注意 barrelDistortion 计算出的 uvb 没有送入采样，当前实现没有桶形畸变
    Image 读取D，执行FXAA、时间噪声和gamma；声明的musicstream通道未采样
```

### 逻辑梳理

1. Buffer A 是 6 纹素游戏内存：标题/游戏状态、输入、开始与失败时间、玩家位置、分数/高分、速度尺度、随机种子和最近 4 个硬币的拾取标记都由上一帧反馈恢复。
2. `updateGame` 用累计时间而非世界对象数组生成无限道路：玩家纵向位置是 `5*timeAccumulated`，硬币和障碍由当前整数格号加种子散列重建，状态只需保存附近 4 格硬币是否已拿。
3. Buffer B 将道路、地形、玩家车、对向车和硬币放进同一 SDF；程序先用解析盒限制追踪区间，再做主 sphere tracing、法线、AO、材质和可选反射。
4. 发光不是独立 blur pass。`map/mapRefl` 在追踪过程中更新全局最小距离，`Bloom` 把这些距离指数映射成硬币、尾灯和车身附近的屏幕空间辉光；调用顺序会影响结果。
5. Buffer C 用 B 的 alpha 梯度选择 11 tap 高斯方向，并读取 A 切换标题/分数 UI；Buffer D 再做 24 次色差采样和色调映射。
6. Image 最后执行 FXAA、颗粒与 gamma。shader.json 虽给 Image 绑定 musicstream，但源码从未读取 `iChannel3`，画面和玩法均不依赖音频数据。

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
