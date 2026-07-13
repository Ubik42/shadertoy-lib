# [SH16C] Contra

```yaml
id: XltGDr
name: "[SH16C] Contra"
author: knarkowicz
source_url: https://www.shadertoy.com/view/XltGDr
local_folder: assets/love-top-1000/000189-XltGDr-_SH16C_Contra
thumbnail: assets/love-top-1000/000189-XltGDr-_SH16C_Contra/thumbnail.jpg
render_sample: artifacts/render-samples/XltGDr-_SH16C_Contra.png
deep_status: reviewed_visual_and_code_contra_sprite_game
```

## 简介

这是一个把 Contra 横版动作游戏压进 Shadertoy 的多 pass 作品。它用 Buffer A 的固定像素保存玩家、敌人、子弹、Boss、桥和关卡状态，用 keyboard 驱动移动、跳跃、趴下、潜水和射击，用三个渲染 buffer 分层绘制背景、角色、特效和 UI，最后在 Image pass 加 CRT 后期。学习价值主要在“如何在没有脚本运行时、没有外部 sprite 图集的 GLSL 环境里搭一个 2D 游戏循环”。

## 视觉理解

缩略图展示的是一个 NES/FC 气质很强的 Contra 横版关卡：深色夜空、绿色丛林、蓝色水面、岩石平台、持枪主角、敌兵、桥和关卡卷轴都已经成形。它不是“像素风滤镜”，而是直接用 shader 函数手写了大量低分辨率 sprite，再通过后期 CRT 曲面、扫描线、色差和暗角让画面更像老电视。

本地自动截图几乎全黑，只能证明离线预览没有走到可见游戏帧。这个 shader 依赖 keyboard、musicstream、Buffer A feedback 和多帧状态初始化；没有按键推进时，自动采样很容易停在空状态或标题前后。评价它必须看缩略图、元数据和源码，而不是只看这张黑屏 本地样张。

## 代码理解与教学拆解

### 当前代码阅读

这是一个完整横版动作游戏，而不是单 pass 视觉 demo。Buffer A 是核心状态机，固定 texel 被当作小型 ECS 表使用：`txPlayer` 存位置和跳跃信息，`txPlayerState` 存站立/趴下/跳跃/落水等动作状态，`txPlayerDir` 存朝向和无敌时间，`txPlayerWeapon` 存武器、冷却、射速和子弹数量，后面还有相邻 texel 用于士兵、狙击手、玩家子弹、敌方子弹、爆炸、命中、炮台、道具、Boss 核心/炮管/子弹、桥和 `txGameState`。

每一帧 Buffer A 先从上一帧读取这些 texel，再读取键盘方向、A/Q 射击、S/W 跳跃。角色逻辑会根据当前是否在水中、是否趴下、是否跳跃、是否落下、是否碰撞桥面或地形来更新动作；相机在玩家过屏幕中线后滚动；射击逻辑会检查现有玩家子弹槽位，找到空槽后写入新子弹；敌兵、狙击手、炮台和 Boss 也按固定槽更新。碰撞不是黑盒物理，而是显式的矩形/点测试：玩家子弹打敌人、敌人子弹打玩家、玩家拾取道具、Boss 部件受击、桥爆炸等都写在状态更新器里。

Buffer B/C/D 把游戏画面拆成传统 2D 游戏管线。Buffer B 更偏背景和大场景，例如丛林、桥、岸线、Boss 场景底层；Buffer C 绘制人物、敌兵、炮台和动作 sprite，源码里有大量 `SpriteBill*`、`SpriteSoldier`、`SpriteSniper`、`SpriteTurret`、`SpriteWaterCircle` 这类手写像素函数；Buffer D 继续叠加子弹、爆炸、道具、生命、Stage / Game Over / Victory 字样等前景和 UI。Image pass 很薄，只读取最终 Buffer D，再做 `CRTCurveUV`、通道偏移、扫描线和暗角。

### 教学拆解

### 1. 固定 texel 表就是 shader 里的游戏内存

Shadertoy 没有常规 CPU 侧对象，也没有数组式可变对象池。作者把 Buffer A 的少量像素当作地址固定的内存表：第 0 个 texel 是玩家位置，第 1 个 texel 是玩家状态，第 8 列是玩家子弹槽，第 9 列是敌方子弹槽，后面继续放炮台、道具、Boss 和桥。这样做的好处是非常直接，调试时只要知道 texel 坐标就能追踪某个实体；代价是扩展性差，实体数量和字段布局都被写死。

### 2. 为什么这比普通像素动画复杂

普通像素风 shader 只要根据时间画几帧动画。Contra 需要处理输入、相机、地形支撑、水面状态、趴下、跳跃、射击方向、无敌时间、子弹槽复用、敌人出生、敌人受击、Boss 阶段和胜负状态。所有这些都必须在 fragment shader 中通过上一帧 buffer 回读完成。这里的关键不是某个漂亮函数，而是“每帧读旧状态、计算新状态、写回固定 texel”的循环。

### 3. Sprite 函数承担了素材库角色

它没有模型资源，也没有外部 sprite sheet。源码里的 `Sprite*` 函数就是素材库：每个函数根据局部坐标和动画帧返回像素颜色或透明度。角色站立、跑步、跳跃、趴下、在水中、敌兵姿态、炮台、爆炸和 UI 字样都由这些函数生成。这种方式很适合 Shadertoy 比赛，因为作品可完全自包含；对正常项目来说，维护成本会很高，但它展示了“程序化 sprite atlas”可以做到什么程度。

### 4. 多 buffer 分层接近真实 2D 渲染流水线

把背景、角色、特效和 UI 拆到不同 buffer，不只是为了代码整洁。它让每层可以使用不同的坐标、遮挡和后期关系：背景随相机滚动，角色按游戏状态绘制，子弹爆炸叠在前景，UI 固定在屏幕坐标。这个结构很像传统 2D 游戏引擎的 layer stack，只是这里每一层都是 fragment shader pass。

### 5. CRT 后期为什么放在最后

CRT 曲面和色差不应该污染游戏逻辑。Image pass 只拿最终画面做屏幕空间扭曲、通道偏移、暗角和扫描线，因此它可以独立替换。学习时要把“游戏内容生成”和“显示设备模拟”分开看：前者决定 Contra 是否可玩，后者只是让输出更像老电视。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、音频、鼠标、键盘与交互控制、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：综合案例。

学习说明：

这是一个把 Contra 横版动作游戏压进 Shadertoy 的多 pass 作品。它用 Buffer A 的固定像素保存玩家、敌人、子弹、Boss、桥和关卡状态，用 keyboard 驱动移动、跳跃、趴下、潜水和射击，用三个渲染 buffer 分层绘制背景、角色、特效和 UI，最后在 Image pass 加 CRT 后期。学习价值主要在“如何在没有脚本运行时、没有外部 sprite 图集的 GLSL 环境里搭一个 2D 游戏循环”。

学习要点：
- 用固定 texel schema 做状态表，适合少量实体、固定槽位、强演示性质的 Shadertoy 游戏。
- 子弹和敌人可以用 slot pool 管理：每帧扫描空槽、写入新实体、死亡后清空槽。
- 手写 sprite 函数能完全摆脱贴图依赖，但要把局部坐标、透明度和动画帧设计清楚。
- 背景、实体、特效、UI、后期按 pass 分层，能避免大型 shader 变成一个不可读的 Image pass。
- Buffer A 是横版游戏主循环，Buffer B/C/D 是 2D layer stack，Image 只做 CRT 显示设备模拟。
- metadata 中的 musicstream 是伴随音乐，不是视觉生成或玩法状态的核心依赖。

练习方向：
- 先画出固定 texel 状态表：玩家、武器、玩家子弹槽、敌人槽、Boss、桥、道具和 `txGameState` 各自的位置，并在调试 overlay 中显示每个槽当前是否有效。先把 shader 里的“游戏内存”读清楚，再看 sprite。
- 做一个最小 slot pool：按键发射子弹，扫描空槽写入，飞出屏幕后清空；再加入敌人槽和命中检测。这个练习用于理解 Shadertoy 游戏没有动态数组，只能用固定槽位模拟对象池。
- 写两个程序 sprite：玩家站立/跑步和一个敌兵，用局部坐标、透明度和动画帧返回颜色。先把 sprite 画在固定屏幕位置，再接入世界坐标和相机滚动，避免动画和关卡逻辑一起出错。
- 分成背景、角色、前景/UI 三个 buffer 渲染，分别验证背景随相机滚动、角色按状态绘制、UI 固定屏幕坐标。这个分层练习能说明大型游戏 shader 为什么不应该塞成一个 Image pass。
- 最后在 Image pass 添加 CRT 曲面、扫描线、通道偏移和暗角，单独对比内容层和显示后期。CRT 只能作为显示设备模拟，不应参与碰撞、输入或 sprite 绘制逻辑。
- 做一次交互预览脚本：连续跑多帧，注入开始、移动、跳跃和射击键，从 Buffer D 抽帧。这个案例的本地黑屏通常是状态没进入运行帧，必须用输入序列验证游戏系统。
- 做状态表调试画面：把玩家、敌人、子弹、Boss、桥和 game state 的固定 texel 内容转成可读数字/颜色块。没有这个视图，黑屏时很难判断是渲染问题还是状态没启动。
- 建立输入序列测试：待机、向右跑、跳跃、趴下、射击、落水、Boss 房间七组脚本分别录制 Buffer A 和 Buffer D。交互游戏 shader 的验证要靠行为序列。
- 拆 sprite atlas 函数：玩家、敌兵、炮台、爆炸、UI 字样各自输出透明 mask 和颜色，确认程序 sprite 本身可读，再接状态机。
- 做 layer stack 对照：Buffer B 背景、Buffer C 角色、Buffer D 前景/UI、Image CRT 分别截图。这样能把游戏内容生成和显示设备模拟分开。
- 前端学习页建议加“需要键盘和多帧运行”的明显标记，静态截图为黑屏时不要进入失败结论。

## 其他信息

### 可复用技巧

- 用固定 texel schema 做状态表，适合少量实体、固定槽位、强演示性质的 Shadertoy 游戏。
- 子弹和敌人可以用 slot pool 管理：每帧扫描空槽、写入新实体、死亡后清空槽。
- 手写 sprite 函数能完全摆脱贴图依赖，但要把局部坐标、透明度和动画帧设计清楚。
- 背景、实体、特效、UI、后期按 pass 分层，能避免大型 shader 变成一个不可读的 Image pass。
- CRT、像素化、色差等显示效果放在最后一层，便于在教学中单独开关对比。

### 局限

- 当前本地样张不可信，离线工具需要注入 Space/方向/射击等输入并连续跑多帧。
- 固定 texel 布局很适合比赛作品，但不适合频繁扩容的通用游戏框架。
- 程序化 sprite 的维护成本高，换皮或新增动画不如贴图工作流直观。
- 这是复刻式横版游戏案例，不是物理、光照或材质 shader 的主线样本。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：keyboard、musicstream、多 pass feedback 和预览黑屏让静态截图失效；源码和缩略图确认它是完整横版游戏案例。
- Pass / 状态结构：Buffer A 是横版游戏状态更新器，固定 texel 保存 `txPlayer`、`txPlayerState`、`txPlayerWeapon`、玩家/敌人子弹、士兵、狙击手、炮台、Boss、桥和 `txGameState`；Buffer B 画丛林、桥、岸线、Boss 背景；Buffer C 画角色、敌人和武器方向 sprite；Buffer D 画子弹、爆炸、道具、生命、Stage/Game Over/Victory UI；Image 只做最终 buffer 取样和 CRT 曲面/色差/暗角。
- 资源判断：没有模型资源，也没有外部 sprite 图集；复古画面主要由大量 `Sprite*` 函数手写像素图。缺口报告里只有 SoundCloud musicstream，属于伴随音乐，不是视觉核心输入。
- 预览边界：Buffer A 需要多帧初始化和按键触发，Image 又只显示最终 Buffer D；自动截图若未进入 `GAME_STATE_RUN`，会只看到黑屏或极少 UI。
- 教学定位：放入“Shader 内 2D 游戏 / 固定 texel 状态表 / 程序化 sprite / CRT 后期”章节；交互复测要注入方向、跳跃和射击键并从 Buffer D 抽帧。

### 质量审计记录

审计结论：这篇应归入 shader-hosted 2D action game / fixed-texel state table / procedural sprite atlas / CRT display pass。它的学习价值是把横版动作游戏循环塞进 Shadertoy 多 pass，而不是某个单独像素风滤镜。

教学手册中建议把 Buffer A 当作“游戏内存”讲：固定 texel 保存玩家位置、动作状态、朝向、武器、子弹槽、敌兵、Boss、桥、道具和 `txGameState`，每帧从上一帧 buffer 读旧状态，再根据 keyboard 通道更新并写回。Buffer B/C/D 分别承担背景、角色/敌人、子弹爆炸/UI，Image pass 才做 CRT 曲面、扫描线、通道偏移和暗角。大量 `Sprite*` 函数就是程序化 sprite atlas，因此它没有外部 sprite sheet，也没有模型资源。

质量边界：metadata 中 keyboard 是实际交互输入，SoundCloud `musicstream` 是伴随音乐，不是视觉生成核心。静态本地预览若没有连续多帧和按键输入，很容易停在黑屏或标题状态；前端应把它标为交互/反馈型游戏系统案例。题材复刻自既有游戏，公开传播或商业用途还要单独考虑 IP 边界。
