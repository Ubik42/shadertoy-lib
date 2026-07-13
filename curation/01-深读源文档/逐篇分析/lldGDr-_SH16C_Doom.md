# [SH16C] Doom

```yaml
id: lldGDr
name: [SH16C] Doom
author: P_Malin
source_url: https://www.shadertoy.com/view/lldGDr
local_folder: assets/love-top-1000/000160-lldGDr-_SH16C_Doom
thumbnail: assets/love-top-1000/000160-lldGDr-_SH16C_Doom/thumbnail.jpg
render_sample: artifacts/render-samples/lldGDr-_SH16C_Doom.png
deep_status: reviewed_visual_and_code_doom_sector_engine
```

## 简介

这是一个把 Doom 式 2.5D 关卡、sector/sidedef 地图、实体系统、武器、敌人、门、HUD、地图和输入控制塞进 Shadertoy 的旗舰级游戏 shader。它的核心不是 SDF 场景，而是 Doom 风格的非 SDF sector trace：用墙段和 sector 拓扑决定玩家看到什么，再把实体、程序纹理、viewmodel 和 UI 合成成低分辨率游戏画面。

## 视觉理解

缩略图本身不太能展示最终玩法，只能看到一大片棕褐色重复纹理和黑边，更像是某个启动帧、材质页或状态未推进时的中间画面。真正有价值的信息来自源码：这是一个 Doom 风格 2.5D 游戏引擎，被压缩进 Shadertoy 的 Common、Buffer A/B/C/D 和 Image 多个 pass 中。

本地截图接近黑屏，未能稳定进入游戏画面。这个失败模式合理：它依赖 keyboard、mouse、musicstream、多 buffer feedback、boot / skill select / init level / game running 多个状态，以及大量纹理化状态页。静态自动截图很难代表最终效果。

## 代码理解与教学拆解

### 当前代码阅读

这是一个超大规模多 pass 互动游戏 shader，源码量远超普通视觉 demo。它支持方向键转向、WASD 移动、Space 射击、Enter/F 开门、Shift 奔跑、Alt 横移、L 鼠标视角、I 反转 Y、Tab 地图等输入。也就是说，它不仅画 Doom 风格墙面，而是在 shader 内实现了玩家、地图、门、敌人、武器、拾取、HUD、消息和胜负状态。

Common 层是全工程的 API。它定义键盘读取、byte packing、`LoadVec4` / `StoreVec4`、地址映射、`GameState_Read/Store`，以及 Doom 式地图结构：`Sector` 负责地板高度、天花高度、光照和纹理编号；`SideDef` 负责墙段端点、长度、连接到哪个 next sector、上下中墙纹理和 flags。`Map_Trace` 不是 SDF raymarch，而是沿 sector/sidedef 拓扑穿行，判断 ray 何时撞到实墙、何时穿过 portal 到相邻 sector、何时命中上下墙或门。

Buffer A 承担静态数据页和部分动态地图状态。地图信息、sector、sidedef、实体出生点、字体、消息、纹理数据和加速网格都由函数写到指定像素。运行时还会更新门、动态 sector 高度和灯光。Buffer C 是主逻辑核心，读取键盘/鼠标，处理 game state、玩家移动、武器、开火、伤害、拾取、怪物 AI、火球、桶爆炸、碰撞、消息、死亡、重启和胜利。

实体系统同样被纹理化。一个 entity 会占用多行/多个 vec4，字段包括 id、类型、子类型、sector、位置、朝向、速度、生命、护甲、武器 flags、受击、事件、计时器、目标和帧标记。敌人有 idle、pain、walk、random、stand、fire、die 等状态；武器、火球、爆炸桶和拾取都通过 spawn/trace/update 循环推进。它已经接近一个微型 game runtime。

Buffer D 和 Image 负责最终呈现。关卡主体是 Doom 式 sector trace：根据地图拓扑找到墙、地板、天花、门和 sprite/entity 的可见性，再合成低分辨率 320x200/4:3 画面。Buffer B/相关场景函数还用 SDF raymarch 渲染武器 viewmodel 和部分程序化对象。Image 再叠加 HUD、消息、地图 overlay、武器画面和前端淡入淡出。

### 教学拆解

### 1. 为什么它不应该归类成普通 raymarch shader

很多 Shadertoy 3D 场景靠 SDF raymarch：给空间一点，函数返回到最近表面的距离。Doom 不是这样。Doom 的关卡由 sector 和 sidedef 组成，墙段之间存在“通往另一个 sector”的拓扑关系。ray 的工作不是在连续距离场里前进，而是沿平面墙段求交、判断命中的是实墙还是 portal、再进入下一个 sector。这个区别很关键：它展示了 shader 也能实现传统 2.5D 引擎，而不只是距离场艺术。

### 2. Sector / SideDef 是地图语法

`Sector` 决定一个区域的地板、天花、高度、光照和纹理；`SideDef` 决定一段墙从哪里到哪里、是否连接另一个 sector、上墙/中墙/下墙纹理是什么。只要理解这两类数据，就能理解 Doom 画面为什么能出现房间、走廊、门、台阶和开阔区域。它本质上是在 shader 中重建一个简化 Doom map format。

### 3. Byte packing 是让数据塞进纹理的必要技巧

Shadertoy buffer 的通道是浮点纹理，不适合直接塞大量结构体。源码用 `BytePack2/3`、`ByteUnpack2/3` 和固定地址读写，把整数、枚举、flags 和短字段压缩到 vec4 里。这个技巧在大型 shader 游戏里非常重要：地图、实体、消息、纹理编号和状态位都需要稳定编码，否则 pass 之间无法共享复杂数据。

### 4. 实体系统已经超过“动画 sprite”

敌人不是屏幕上的装饰图。它们有生命、sector、目标、AI 状态、受击、攻击、死亡和事件；玩家也有武器、护甲、拾取、伤害、消息和交互。Buffer C 每帧扫描实体、处理碰撞/追踪/开火/门/道具，再把新状态写回。这个结构与普通游戏引擎的 update loop 非常接近，只是数据存储在 buffer texel 中。

### 5. 渲染路线是 2.5D 关卡 + 局部 SDF viewmodel

关卡可见性来自 sector trace；武器 viewmodel 和部分近景对象则可以用 SDF/程序化模型补充。这样做很聪明：大世界用 Doom 的拓扑渲染，成本可控且风格准确；第一人称武器用 SDF 做局部 3D，提升画面存在感。学习时不要把这两条路线混为一谈。

### 6. HUD、字体和消息也是程序化系统的一部分

Image pass 不只是最后输出颜色。它还要渲染 HUD 百分比、生命/护甲/弹药、屏幕消息、地图 overlay、前端状态和淡入淡出。字体、消息表和符号也被编码在 shader 数据里。这个案例说明：完整 shader game 的工程量往往花在 UI、状态和数据表上，而不是单个 shading 函数。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、相机射线与解析几何求交、音频、鼠标、键盘与交互控制。难度 5，定位：综合案例。

学习说明：

这是一个把 Doom 式 2.5D 关卡、sector/sidedef 地图、实体系统、武器、敌人、门、HUD、地图和输入控制塞进 Shadertoy 的旗舰级游戏 shader。它的核心不是 SDF 场景，而是 Doom 风格的非 SDF sector trace：用墙段和 sector 拓扑决定玩家看到什么，再把实体、程序纹理、viewmodel 和 UI 合成成低分辨率游戏画面。

学习要点：
- 这是 shader 内游戏引擎 capstone，核心是 Doom-style sector/sidedef trace、packed state、实体系统、输入和 HUD，不是普通视觉 demo。
- Common 是跨 pass runtime API：键盘、byte packing、固定地址、GameState、entity、sector/sidedef 读取都应先从这里读。
- 关卡主体不是 SDF，而是沿 sector/sidedef 拓扑追踪墙段、portal、门、地板和天花，是 2.5D 引擎路线。
- Buffer C 是 update loop：玩家输入、武器、门、敌人 AI、火球、桶爆炸、拾取、消息和胜负状态都在这里推进。
- Buffer D/Image 负责低分辨率 Doom 画面、实体 sprite、viewmodel、HUD、地图 overlay；静态黑屏多半是启动状态机未推进。

练习方向：
- 画出 Common、Buffer A、Buffer C、Buffer D、Image 的游戏 runtime 数据流，标出地图数据、GameState、实体槽位、渲染 buffer、HUD 和输入通道。
- 先实现一个最小 sector/sidedef 地图：两个房间、一段 portal 墙、一个门和不同地板/天花高度，不引入敌人；用 top-down overlay 验证 trace。
- 做一个 byte packing 小实验，把 sector id、flags、生命值、武器状态、门状态压进 vec4 texel 再读回，确认固定地址和 unpack API 的可靠性。
- 写一个固定实体槽位 update loop，只处理玩家位置、一个门、一个拾取物和一个静态 sprite；再逐步加入敌人 AI、火球、桶爆炸和消息队列。
- 分别导出 boot、skill select、init level、game running 几个状态下的 buffer/画面，建立可预览流程；静态黑屏不能作为失败结论，需看状态机是否推进。
- 教学中把它作为 shader 内游戏引擎 capstone，而不是普通 raymarch；迁移到真实工程时应把 packed buffer 转为结构化数据或 ECS。
- 增加 sector trace 调试模式。画出当前 sector、可见墙段、portal 穿越次数、门状态和射线命中类型，帮助区分 2.5D 拓扑追踪与 SDF/raymarch 的根本差异。
- 做输入与状态回放。录制一段固定键盘/鼠标输入，重复驱动 update loop，检查玩家、敌人、弹体和门是否确定性一致；游戏 shader 的可审计性依赖可回放状态。
- 做前端展示策略。除了最终画面，至少保留地图 overlay、实体表、状态页、声音/音乐标记和启动状态说明，否则用户只看到一帧时很难理解它是完整引擎。

### 学习拆解与前端展示补充

- 学习入口应是“shader 内游戏引擎 capstone”。这篇不能按单张画面评估，重点是 Common runtime、packed state、sector/sidedef 地图、实体 update loop、输入、HUD 和多 pass 渲染。
- 前端应提供架构总览图：Common、Buffer A、Buffer C、Buffer D、Image 分别负责什么，哪些纹理是静态数据页，哪些是运行状态，哪些是最终画面。没有架构图，用户看到黑屏或启动帧很容易误判。
- 调试视图建议包括地图 overlay、当前 sector、可见墙段、portal 穿越次数、门状态、实体表、玩家状态、武器/HUD 状态、启动状态机和 Buffer D 低分辨率画面。最终画面只是其中一个输出。
- 可交互与回放建议：前端提供固定按键脚本，让 shader 自动完成 boot、skill select、init level、进入 game running，并导出若干关键帧。这样比等待用户手动操作更适合知识库预览。
- 前端展示建议：详情页做“最终画面 + 调试仪表盘”结构，首屏显示游戏 runtime 数据流和当前状态；若最终画面仍是黑屏，也显示状态机进度、输入通道和 buffer 摘要，证明它是可审计的完整系统。

## 其他信息

### 可复用技巧

- 用 Common 定义跨 pass 数据访问 API，避免每个 buffer 重写地址和 unpack 逻辑。
- 用 sector/sidedef 表达室内 2.5D 关卡，是 SDF 之外很重要的 shader 渲染路线。
- Byte packing、固定地址和实体槽位结合，可以在 Shadertoy buffer 间维护复杂游戏状态。
- 关卡主体和 viewmodel 可以使用不同渲染范式：sector trace 负责空间，SDF 负责近景程序模型。
- HUD、字体、消息、地图 overlay 也要当作系统设计，不要只在最终阶段临时画几行字。

### 局限

- 本地自动截图没有验证到可玩画面，当前记录以源码阅读为准。
- 依赖键盘/鼠标交互和多 buffer 状态初始化，普通静态预览容易停在黑色或前端状态。
- 工程复杂度极高，不适合作为新手照抄模板，更适合作为“shader 内游戏引擎”拆解对象。
- 固定数据页和 packed 状态可维护性有限，迁移到真实工程时应转为结构化 buffer / CPU 数据 / ECS。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：keyboard、musicstream、多 pass feedback 和近黑屏预览使自动截图不可信；这是超大规模互动游戏 shader，优先记录架构事实。
- Pass / 状态结构：Common 提供 keyboard、byte packing、`GameState_Read/Store`、entity packing、sector/sidedef 读取和 `Map_Trace`；Buffer A 写静态地图、sector、sidedef、字体、消息和实体出生表；Buffer C 是主逻辑，读取 WASD/方向键/Space/Enter/F/Shift/Alt/Tab/L/I，处理玩家、武器、门、敌人 AI、火球、桶爆炸、拾取和 HUD 事件；Buffer D 做 Doom 式 sector trace、sprite/entity 合成和程序纹理；Image 合成 320x200 风格画面、HUD、武器 viewmodel、消息和地图。
- 资源判断：没有模型资源；Doom 地图、实体、贴图和字体都被编码进 shader 数据/程序纹理。缺口报告仅列 SoundCloud musicstream，音乐是氛围输入，不是模型或材质资产来源。
- 预览边界：需要 state buffer 经过 boot、skill select、init level、game running 几个状态；静态自动截图停在黑暗前端帧是合理失败模式。
- 教学定位：放入“Shader 内游戏引擎 / Doom Sector Trace / Packed Entity System / 程序化 HUD”旗舰章节；预览侧应固定按键启动并分别导出 Map buffer、State buffer、Buffer D 和最终 Image。

### 质量审计记录

审计结论：这是 shader 内游戏引擎级别的 capstone，不是普通视觉 shader。它的核心价值在 Doom-style sector/sidedef trace、packed state、实体系统、输入、HUD 和多 pass runtime 组织；本地黑屏/前端帧不代表源码价值低。

教学拆解应围绕系统架构而不是单个函数：Common 定义数据访问和 game state API，Buffer A 提供地图/字体/消息/静态数据页，Buffer C 是输入与游戏逻辑 update loop，Buffer D 做 sector trace 与实体/场景渲染，Image 合成低分辨率画面、HUD、武器和地图。关卡主体不是 SDF，而是 portal/sector 拓扑遍历。

质量边界：需要 keyboard、mouse、多 buffer feedback 和启动状态机，静态截图很难代表可玩状态；musicstream 是氛围输入，不是模型资产。手册中应把它作为旗舰系统拆解案例，学习数据组织和渲染范式混合，不适合初学者直接复刻。
