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

### 整体流程伪代码

```text
引用 公共逻辑::固定纹素结构化反馈状态表
引用 公共逻辑::反馈状态生命周期
函数 f构建地图与数据缓存(当前纹素, 上一帧A, 上一帧C):
    [1] 如果 缓存标记或分辨率不匹配:
        返回 f按固定地址写SectorSideDef实体出生表字体消息与加速网格()
    基础值 = f读取上一帧A同纹素()
    如果 当前纹素是动态Sector高度:
        基础值 = f从上一帧C的门和平台实体覆盖地板或天花高度(基础值)
    返回 f叠加闪烁Sector光照(基础值)

函数 f构建程序Sprite图集(当前纹素, 上一帧B, 地图缓存A):
    如果 分辨率标记匹配: 返回 f读取上一帧B同纹素()
    [2] 图块类型, 局部像素 = f由固定图集矩形定位(当前纹素)
    如果 图块是敌人姿态或护甲武器: 返回 f局部SDF光线步进图块(图块类型, 局部像素)
    返回 f程序纹理字体道具火球爆炸图块(图块类型, 局部像素)

函数 f推进游戏状态(当前纹素, 地图A, Sprite图集B, 上一帧C, 键盘鼠标):
    读取输入, 地图信息, 上一帧GameState
    如果 首帧: f重置主状态()
    如果 当前纹素属于一个实体记录:
        实体 = f读取上一帧C中的该实体()
        如果 INIT_LEVEL: 实体 = f从A的出生表生成()
        如果 GAME_RUNNING:
            [3] 实体 = f依次生成排队对象思考交互碰撞移动(实体, 上一帧全部实体)
        返回 f按四纹素实体Schema编码(实体)
    如果 当前纹素属于GameState:
        [4] 返回 f推进BOOT选难度初始化运行胜利死亡重启与HUD计时()
    返回 f地图覆盖或A数据副本()

函数 f渲染低分辨率关卡(像素, 当前A, 当前B, 当前C):
    玩家与相机 = f从C读取并应用俯仰死亡下坠与头部起伏()
    [5] 墙面命中 = f沿Sector拓扑逐区测试SideDef入口Portal地板与天花()
    对实体编号0到127:
        Sprite图块 = f由实体类型状态朝向选择B中的图块()
        f以广告牌解析求交并深度竞争(Sprite图块, 墙面命中)
    返回 f采样程序关卡纹理并应用Sector光照雾化与量化()

函数 f最终合成(像素, 当前A, 当前B, 当前C, 当前D):
    [6] 场景 = f把D缩放到320乘200视窗并叠加第一人称武器()
    如果 地图开关开启: 场景 = f绘制或采样地图覆盖()
    HUD = f绘制生命护甲弹药消息伤害拾取与前端状态()
    返回 f按主状态擦屏并以四比三窗口输出(场景, HUD)
```

### 逻辑梳理

1. Common 是跨 Pass 的存储和运行时协议：它定义键盘读取、字节打包、固定纹素地址、`GameState`、每实体四个 `vec4`、Sector、SideDef、武器、敌人状态和消息编号。
2. Buffer A 主要是地图/字体/消息缓存。缓存失效时写入最多 96 个 Sector、每区最多 32 个 SideDef 和 102 个出生实体；缓存有效时复用上一帧，只让灯光闪烁，并从 C 的门/平台实体更新对应 Sector 高度。
3. Buffer B 把整套敌人方向帧、道具、火球、爆炸、字体和部分 SDF 物件预烘成 sprite atlas；分辨率不变时直接自反馈复用，因此它不是每帧重新渲染整张图集。
4. Buffer C 是主 update loop。每个实体纹素只读取上一帧 C 的实体集合，依次执行出生队列、思考、交互/伤害/拾取/碰撞和移动；另三个固定纹素保存主状态、计时、HUD、消息、地图开关和鼠标历史。
5. Buffer D 在最多 320×168 的场景区生成相机射线，以 Sector/SideDef portal trace 找墙、地板和天花，再固定扫描 128 个实体，把 B 中的广告牌图块与关卡命中做深度竞争并应用程序纹理和光照。
6. Image 把 D 放进 320×200、4:3 的窗口，底部留 32 像素 HUD，叠加程序化第一人称武器、地图、生命/护甲/弹药、消息、受伤/拾取色闪和主状态擦屏；音乐流仅接到 A 的 `iChannel3`，源码主路径没有采样它。

### 关键算法

**1. 固定纹素协议同时承载只读地图与动态状态。** 复用[固定纹素结构化反馈状态表](../公共逻辑/固定纹素结构化反馈状态表.md)。A 的 x<128 区域按行保存 Sector 与每个 SideDef 的三条记录，x=128/129 保存出生实体；C 从 y=8 起让每实体占四个 `vec4`，并用字节打包把类型、子类型、Sector 与 flags 塞入浮点分量。A 的 `(0,0)` 和 B 的 `(0,0)` 还保存分辨率哨兵。地址、打包和解包是 Pass 接口，改任一字段必须同步所有消费者。

**2. Sprite atlas 是一次生成、持续复用的中间资产。** B 首帧按固定矩形选择图块：火球、桶、道具和冲击多由二维程序纹理生成；护甲、霰弹枪、尸体和敌人方向帧可进入局部 SDF `Raymarch_Sprite()`，再混入噪声或遮罩。下一帧只要 `(0,0)` 的分辨率匹配，就逐纹素返回上一帧 B。删除这层缓存会让视觉图块相同，但昂贵的图集生成每帧重复执行。

**3. 实体更新共享上一帧快照。** 复用[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)。C 的自反馈在 `iChannel2`；每个实体片元先清帧事件，再依次执行 `Entity_SpawnOther -> Entity_Think -> Entity_Interact -> Entity_Move`。碰撞、射线命中和目标选择扫描的都是上一帧最多 128 个实体，因此同帧新生成的火球、伤害和移动不会被另一实体立即看见。门和平台再由下一帧更早执行的 A 读取，动态地图高度相对实体状态又多一个 Pass/帧边界。

**4. 主状态机规定初始化和每帧推进。** 首帧 `GameState_Reset`，BOOT 下一帧转 SKILL_SELECT；确认键或等待超过 2 秒进入 INIT_LEVEL。处于 INIT_LEVEL 的一帧里，所有实体从 A 的出生表生成，同时 GameState 写成 GAME_RUNNING；随后每帧累计 `iTimeDelta`，处理出口胜利、死亡后确认重开、Tab 地图、拾取消息和 HUD 色闪衰减。C 的 GameState 读取玩家时同样得到上一帧实体，所以死亡、出口和拾取反馈按快照推进。

**5. Doom 关卡使用拓扑追踪而非 SDF sphere tracing。** `Map_Trace()` 从玩家当前 Sector 开始，内层遍历该区全部 SideDef，求射线与墙段的解析交点，并判断中墙、上下墙或可穿越 portal；若可穿越便把 `iNextSector` 设为邻区并继续 `while(true)`。当 next sector 为 `SECTOR_NONE` 时停止，地板/天花越界也强制终止。源码没有显式最大 portal 次数，终止依赖前向射线和地图拓扑不形成重复区循环；这与“距离小于阈值”的 raymarch 完全不同。

**6. D 与 Image 分离世界可见性和屏幕界面。** D 每像素先做一次 Sector trace，再固定读取 128 个实体，`Sprite()` 用广告牌平面求交、atlas alpha 和深度更新同一个 `TraceResult`。Image 的 `SampleScene()` 采样 D 后生成 viewmodel，HUD 与地图只读 A/C；它们不改变实体或关卡。去掉 Image 的武器/HUD，D 中的墙面、敌人和拾取仍完整可见，输入和 C 的游戏更新也继续运行。

### 难点效果怎样形成

它的难点不是单一画法，而是把传统游戏引擎拆成纹理协议：A 是地图与动态 Sector 数据库，B 是可缓存的程序 sprite 资产，C 是基于上一帧快照的实体 ECS/update loop，D 是 Sector portal renderer，Image 才是 viewmodel、HUD 和前端。Doom 读感来自低分辨率量化、程序墙材质、八方向敌人图块、距离雾和 4:3 HUD，而可玩性来自 C 的输入、碰撞、武器、AI、门、拾取和胜负状态。

可验证地让 `SampleScene()` 不调用 `ViewmodelSprite()`，关卡、敌人、开火伤害和 HUD 仍运行，只失去屏幕中央的武器与枪口效果；绕过 B 的缓存会保持图块外观但显著增加每帧图集生成成本；把 D 的 128 实体扫描删除，墙、门、地板和天花仍由 Sector trace 正常出现，但敌人、道具、火球、桶和尸体全部消失，从而清楚分离拓扑关卡与实体表现。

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

### 原教学材料（迁移保留）

#### 教学拆解

#### 1. 为什么它不应该归类成普通 raymarch shader

很多 Shadertoy 3D 场景靠 SDF raymarch：给空间一点，函数返回到最近表面的距离。Doom 不是这样。Doom 的关卡由 sector 和 sidedef 组成，墙段之间存在“通往另一个 sector”的拓扑关系。ray 的工作不是在连续距离场里前进，而是沿平面墙段求交、判断命中的是实墙还是 portal、再进入下一个 sector。这个区别很关键：它展示了 shader 也能实现传统 2.5D 引擎，而不只是距离场艺术。

#### 2. Sector / SideDef 是地图语法

`Sector` 决定一个区域的地板、天花、高度、光照和纹理；`SideDef` 决定一段墙从哪里到哪里、是否连接另一个 sector、上墙/中墙/下墙纹理是什么。只要理解这两类数据，就能理解 Doom 画面为什么能出现房间、走廊、门、台阶和开阔区域。它本质上是在 shader 中重建一个简化 Doom map format。

#### 3. Byte packing 是让数据塞进纹理的必要技巧

Shadertoy buffer 的通道是浮点纹理，不适合直接塞大量结构体。源码用 `BytePack2/3`、`ByteUnpack2/3` 和固定地址读写，把整数、枚举、flags 和短字段压缩到 vec4 里。这个技巧在大型 shader 游戏里非常重要：地图、实体、消息、纹理编号和状态位都需要稳定编码，否则 pass 之间无法共享复杂数据。

#### 4. 实体系统已经超过“动画 sprite”

敌人不是屏幕上的装饰图。它们有生命、sector、目标、AI 状态、受击、攻击、死亡和事件；玩家也有武器、护甲、拾取、伤害、消息和交互。Buffer C 每帧扫描实体、处理碰撞/追踪/开火/门/道具，再把新状态写回。这个结构与普通游戏引擎的 update loop 非常接近，只是数据存储在 buffer texel 中。

#### 5. 渲染路线是 2.5D 关卡 + 局部 SDF viewmodel

关卡可见性来自 sector trace；武器 viewmodel 和部分近景对象则可以用 SDF/程序化模型补充。这样做很聪明：大世界用 Doom 的拓扑渲染，成本可控且风格准确；第一人称武器用 SDF 做局部 3D，提升画面存在感。学习时不要把这两条路线混为一谈。

#### 6. HUD、字体和消息也是程序化系统的一部分

Image pass 不只是最后输出颜色。它还要渲染 HUD 百分比、生命/护甲/弹药、屏幕消息、地图 overlay、前端状态和淡入淡出。字体、消息表和符号也被编码在 shader 数据里。这个案例说明：完整 shader game 的工程量往往花在 UI、状态和数据表上，而不是单个 shading 函数。

#### 学习拆解与改写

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

#### 学习拆解与前端展示补充

- 学习入口应是“shader 内游戏引擎 capstone”。这篇不能按单张画面评估，重点是 Common runtime、packed state、sector/sidedef 地图、实体 update loop、输入、HUD 和多 pass 渲染。
- 前端应提供架构总览图：Common、Buffer A、Buffer C、Buffer D、Image 分别负责什么，哪些纹理是静态数据页，哪些是运行状态，哪些是最终画面。没有架构图，用户看到黑屏或启动帧很容易误判。
- 调试视图建议包括地图 overlay、当前 sector、可见墙段、portal 穿越次数、门状态、实体表、玩家状态、武器/HUD 状态、启动状态机和 Buffer D 低分辨率画面。最终画面只是其中一个输出。
- 可交互与回放建议：前端提供固定按键脚本，让 shader 自动完成 boot、skill select、init level、进入 game running，并导出若干关键帧。这样比等待用户手动操作更适合知识库预览。
- 前端展示建议：详情页做“最终画面 + 调试仪表盘”结构，首屏显示游戏 runtime 数据流和当前状态；若最终画面仍是黑屏，也显示状态机进度、输入通道和 buffer 摘要，证明它是可审计的完整系统。
