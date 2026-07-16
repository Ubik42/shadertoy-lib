# [SH16C] Voxel Game

```yaml
id: MtcGDH
name: "[SH16C] Voxel Game"
author: fb39ca4
source_url: https://www.shadertoy.com/view/MtcGDH
local_folder: assets/love-top-1000/000289-MtcGDH-_SH16C_Voxel_Game
thumbnail: assets/love-top-1000/000289-MtcGDH-_SH16C_Voxel_Game/thumbnail.jpg
render_sample: artifacts/render-samples/MtcGDH-_SH16C_Voxel_Game.png
deep_status: reviewed_visual_and_code_voxel_game_engine
```

## 简介

一个在 Shadertoy 多 pass 中运行的微型 Minecraft-like 体素引擎。Buffer A 保存玩家输入、物理和选择状态，Buffer B 在二维反馈纹理里生成和维护三维 voxel 世界与光照，Buffer C 生成方块纹理图集，Buffer D 用 DDA raycasting 渲染方块世界，Image pass 叠加物品栏 GUI。适合学习 GPU 体素存储、反馈 buffer 游戏状态、DDA 光线步进和 shader 交互原型。

## 视觉理解

缩略图是一个 Minecraft-like 体素世界：低分辨率方块地形围出洞穴/峡谷空间，天空偏夜色，有月亮和发光方块，画面底部是物品栏热栏和选中框。它不是单纯的 voxel raycaster 展示，而是一个能移动、能选择方块、能破坏/放置、能保存局部世界状态的 Shadertoy 体素游戏原型。

本地截图只显示浅色背景、底部 UI 和一个选中框，说明 Image pass 与 GUI 在跑，但世界 buffer 没有完成加载、初始化或多帧反馈。作者描述也提示如果黑屏可能是 GPU 功能不足。源码显示它的完整价值在多 pass 状态、体素存储、光照传播和 DDA 渲染上，所以本条目以缩略图和源码为主。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::固定纹素结构化反馈状态表
引用 公共逻辑::反馈状态生命周期
引用 公共逻辑::规则网格DDA与体素边界遍历
引用 公共逻辑::体素命中面的邻格占据与边角着色
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素；同时决定可加载 chunk 范围
    帧号与帧间隔：标量；帧间隔钳制到不超过 0.05 秒
    时间与鼠标：交互输入，鼠标坐标按屏幕对角线归一化
    键盘纹理：采样器，三行分别提供按下、单次触发等键态
    外部噪声纹理：采样器，Buffer C 生成材质图集时读取
    Buffer A/B/C：状态，分别读取自身上一帧；Buffer D 的自反馈输入未被实际采样
输出
    Buffer A：状态纹理，第 0 行前 14 个纹素为玩家状态，x=256..511 为键盘镜像
    Buffer B：RGBA 体素缓存，R=方块 ID，G=日光+16×火把光，B=色相，A=1
    Buffer C：RGBA 材质图集，每个 tile 为 16×16 像素
    Buffer D：低分辨率 RGBA 世界画面
    最终颜色：RGBA，放大世界画面并叠加热栏与可选调试信息
核心数据
    玩家状态_当前帧：状态，Buffer A 写入，后续 Pass 当前帧读取
    体素世界_上一帧：状态，Buffer A 做碰撞、Buffer B 做搬运和光传播时读取
    体素世界_当前帧：状态，世界坐标经玩家整数偏移和螺旋 chunk 映射到二维纹素
    拾取记录：状态，世界空间方块坐标、命中距离与破坏/放置计时
    相机射线：世界空间起点与单位方向
    体素命中：记录，含世界格坐标、距离、面法线和面内 UV
    面光照：线性 RGB 权重与 AO，来自命中面外侧 3×3 邻域

函数 f更新玩家状态与输入(当前像素：二维位置<像素空间>, 玩家状态_上一帧：状态, 体素世界_上一帧：状态, 键盘纹理：采样器, 鼠标：交互输入) -> 玩家状态_当前帧
函数 f把体素世界坐标映射到缓存纹素(世界体素：三维整数位置<世界空间>, 玩家整数偏移：二维整数位置<世界空间>) -> 二维位置<Buffer B 纹素空间>
函数 f推进一级体素光照(当前体素：记录, 六邻格_上一帧：记录集合) -> 当前帧日光与火把光<0..15>
函数 f沿规则网格拾取方块(射线起点：三维位置<世界空间>, 射线方向：单位方向<世界空间>, 体素世界_上一帧：状态, 最多格数：标量) -> 拾取记录
函数 f沿规则网格寻找首个实体(射线起点：三维位置<世界空间>, 射线方向：单位方向<世界空间>, 体素世界_当前帧：状态, 最多格数：标量) -> 体素命中或未命中

Pass 依赖
    Buffer A 当前帧读取自身上一帧、Buffer B 上一帧、键盘和鼠标，写玩家与交互状态
    Buffer B 当前帧读取 Buffer A 当前帧和自身上一帧，写可编辑体素与本帧一级光传播结果
    Buffer C 当前帧读取 Buffer A 当前帧、外部噪声纹理和自身上一帧，写程序材质图集
    Buffer D 当前帧读取 Buffer A/B/C 当前帧，写低分辨率世界画面
    Image 当前帧读取 Buffer A/C/D 当前帧，放大画面并绘制 GUI

顶层流程
    Buffer A:
        [1] 玩家状态_当前帧 = f更新玩家状态与输入(当前像素, 玩家状态_上一帧, 体素世界_上一帧, 键盘纹理, 鼠标)
        如果 帧号==0: 初始化出生点、视角、速度、热栏和昼夜时间
        碰撞查询使用体素世界_上一帧；鼠标交互用最多 9 格拾取，且距离不超过 5 才累计破坏或放置计时
        键盘镜像区保存当前键态和持续时间；其他纹素搬运上一帧 A
    Buffer B:
        [2] 世界体素 = f从BufferB纹素反解玩家偏移螺旋chunk和高度(当前像素, 玩家状态_当前帧)
        如果 首帧或该体素不在上一加载范围: 用程序噪声重建方块 ID 与色相并清零光照
        否则: 按旧玩家整数偏移从体素世界_上一帧搬运同一世界体素
        应用玩家状态_当前帧中的破坏或放置请求
        [3] 当前帧日光, 当前帧火把光 = f推进一级体素光照(当前体素, 六邻格_上一帧)
        写出 (方块ID, 当前帧日光+16×当前帧火把光, 色相, 1)
    Buffer C:
        [4] 按 16×16 tile 编号生成石、土、草、矿石、发光块、砖、金、木、裂纹和 GUI 槽材质；草可复用上一帧图集，裂纹读取当前破坏计时
    Buffer D:
        相机射线 = f由玩家视角和低分辨率像素建立世界射线(玩家状态_当前帧, 当前像素)
        [5] 体素命中 = f沿规则网格寻找首个实体(相机射线.起点, 相机射线.方向, 体素世界_当前帧, 最多格数=384)
        如果 越出加载范围、z 不在 [0,84) 或耗尽预算: 终止遍历并绘制昼夜天空、太阳或月亮
        如果 命中:
            [6] 面光照 = f由命中面外侧九格插值四角光照与AO(体素命中, 体素世界_当前帧)
            世界颜色 = f采样方块tile并叠加选中裂纹或高亮(体素命中, Buffer C 当前帧, 面光照)
        写出低分辨率世界颜色
    Image:
        [7] 按渲染尺度采样并放大 Buffer D，叠加 8 槽热栏、方块图标、选择框和可选状态数值
        输出最终颜色
```

### 逻辑梳理

一句话心智模型：先把玩家、可编辑世界和光照分层保存在反馈纹理里，再用体素 DDA 渲染低分辨率世界，最后放大并叠加游戏界面。

1. **更新玩家与交互状态。** Buffer A 已拿到自身上一帧、Buffer B 上一帧以及键鼠输入，用固定纹素更新位置、视角、速度、加载范围、拾取、热栏和昼夜时间。它产出玩家状态_当前帧给其余 Pass；碰撞看到的是上一帧世界，所以刚修改的方块要到下一帧才参与物理。
2. **把三维世界装进二维反馈纹理。** Buffer B 根据当前玩家整数位置，把每个屏幕纹素反解为螺旋排列的 `(x,y)` chunk 与 `z=0..83` 高度。它产出稳定的世界坐标到纹素映射；玩家跨整数边界时可按新旧偏移搬运同一世界体素，而不是让整张地图在缓存中跳动。
3. **维护半持久体素内容。** 已有映射后，仍在旧加载窗口内的格子从上一帧 B 搬运并应用当前破坏/放置请求，新进入窗口或首帧格子则由地表与洞穴噪声重建。输出是当前帧方块 ID 和色相；离开窗口后再返回会重置修改，这是半持久世界的可见边界。
4. **让光照逐帧扩散。** 每个当前空体素读取上一帧六邻格，日光向下可保持强度、横向衰减，火把光六向衰减；顶部与发光块注入 15 级光。输出写回 Buffer B 给下一帧继续传播，因此冷启动或改块后的亮度需要与传播距离相当的帧数才能稳定，单帧成本则保持局部常数。
5. **生成可被世界和界面共享的图集。** Buffer C 已拿到当前交互状态、噪声纹理和上一帧图集，按 16×16 tile 生成方块、裂纹与 GUI 槽材质。它产出当前图集给 Buffer D 和 Image；裂纹直接读取破坏计时，所以交互进度会在被选方块表面连续显现。
6. **用 DDA 找到首个可见方块。** Buffer D 根据玩家视角为低分辨率像素建立世界射线，最多跨 384 个规则网格，命中实体、越出加载/高度范围或耗尽预算即停止。输出的格坐标、面法线、面内 UV 和距离供局部着色使用；跳格成本与穿过的体素数相关，未命中则直接转入昼夜天空。
7. **只在命中面补局部细节。** 已有命中记录后，着色器查询面外 3×3 邻域，把四角最大光照和顶点 AO 按 UV 插值，再采图集并叠加裂纹或选中高亮。它产出低分辨率世界颜色；邻域查询只发生在命中像素，方块接触处更有层次但每个命中固定增加 9 次体素读取。
8. **放大世界并闭合游戏画面。** Image 读取当前 Buffer D 与 A/C，按渲染尺度放大世界，再绘制 8 槽热栏、图标、选择框和可选统计。最终 RGBA 因此把世界与 GUI 分开诊断：若只看见热栏，故障位于世界缓存、材质或 warm-up 链，而非最终合成。

### 关键算法

**1. 固定纹素玩家状态与键盘历史。** 对应 [1]，实现与[固定纹素结构化反馈状态表](../公共逻辑/固定纹素结构化反馈状态表.md)一致：`_pos` 到 `_time` 位于 `(0..13,0)`，`_old=(0,1)` 让非状态像素搬运上一帧数据。`keySinglePress` 还比较 `x=256+key` 的镜像并用 alpha 记录持续时间。每帧移动用 `dt=min(iTimeDelta,.05)`，而拾取另调用一次最多 9 格的 DDA；首帧完整初始化核心槽，但 `_flightMode/_sprintMode` 依赖初始纹理为零，是移植时应补齐的边界。

**2. 三维体素到二维反馈纹理。** 对应 [2]，`swizzleChunkCoord` 把相对 `(x,y)` chunk 螺旋映射到二维块坐标，`mod(z,12), floor(z/12)` 把 84 层高度塞入 `12x7` tile。Buffer B 当前帧读当前 A、读上一帧自身；旧世界采样使用 `voxelCoord-oldOffset`，所以玩家整数偏移变化时仍可搬运同一世界坐标。输入/输出分别是世界体素坐标与 RGBA 编码体素。

**3. 每帧一级的反馈光传播。** 对应 [3]，它是[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)的离散邻域版本：每个空体素最多读取 6 个上一帧邻格，sunlight 向下不衰减、其他方向减 1，torchlight 六向都减 1；实体格随后清零，发光块再注入 15。没有内部收敛循环，推进条件就是“再渲染一帧”，最远传播一格，因此冷启动和修改后都要等待传播距离对应的帧数。

**4. 程序图集与自采样。** 对应 [4]，Buffer C 按 `floor(fragCoord/16)` 得到材质 ID，组合外部噪声、Worley、砖缝和木纹。`getTexture` 对图集的读取来自 C 的自通道，因此读到上一帧图集；草方块由旧的土/草 tile 组合，裂纹 tile 则读取当前 A 的计时。成本按 tile 分支固定，视觉边界是图集至少要覆盖使用到的 ID 48。

**5. 规则网格 DDA。** 对应 [5]，`rayCast` 与[规则网格DDA与体素边界遍历](../公共逻辑/规则网格DDA与体素边界遍历.md)一致：`sideDist` 保存三轴下一边界参数，one-hot `mask` 选择最小轴，`mapPos += mask*sign(rayDir)` 后再查占据。主渲染最多 384 次；越出 `_loadRange` 或 `z` 不在 `[0,84)` 时停止。进入面法线为 `-rayStep*mask`，面内 UV 由另外两轴的命中点小数部分得到。

**6. 面外 3x3 光照与 AO。** 对应 [6]，它复用[体素命中面的邻格占据与边角着色](../公共逻辑/体素命中面的邻格占据与边角着色.md)的面切向思想，但本例查询包含中心在内的 9 个体素，而不是只取 8 邻格。四个顶点各取相邻四格的最大二通道光，并用两边加一角计算 `vertexAo`，最后按命中 `uv` 双线性插值；每个命中像素固定 9 次邻域查询，另有一次材质体素读取。

**7. 低分辨率渲染与 GUI 合成。** 对应 [7]，D 只计算 `ceil(iResolution/pow(sqrt(2),renderScale))` 区域，Image 再按比例采样 D。热栏完全由 C 的 ID 48 背板和 8 个方块 tile 程序绘制；这也是 GUI 能独立于世界 warm-up 出现的原因。

### 难点效果怎样形成

- “可修改世界”来自三层叠加：稳定的体素地址、上一帧 B 的搬运，以及 A 中 `_pick/_pickTimer` 对 B 的局部覆盖。删除搬运层后，玩家每跨一个整数坐标，已修改方块就会在新映射中错位或重建。
- Minecraft 式明暗不是单次局部着色：B 先让两种 0..15 光级跨帧传播，D 再在命中面 3x3 邻域取顶点光和 AO。把 `calcLightingFancy` 替换为 `calcLightingFast` 后，方块仍受昼夜和火把光影响，但面内平滑过渡与角落接触暗化消失。
- 方块质感由独立图集提供，D 只保留几何、光照和 tile UV。把 C 替换为按 ID 的纯色后，碰撞、破坏、放置和昼夜仍可运行，但草/砖/木/裂纹及热栏立体图标全部消失。
- 完整观感依赖跨帧 warm-up：首帧只生成世界并播种顶部/发光块，光每帧最多扩散一格。只渲染一帧会得到未照明世界；连续运行至少覆盖可见传播半径的帧数，洞穴与地表层次才稳定。

## 其他信息

### 可复用技巧

- 三维体素世界可以映射到二维反馈 texture，关键是稳定的 chunk swizzle 和 voxel-to-texcoord 编码。
- 交互 shader 中，玩家状态、世界状态、材质生成、主渲染和 GUI 应分 pass 处理。
- 体素 DDA 比 SDF raymarch 更适合方块世界，因为它天然沿网格推进并返回命中面。
- 光照传播可以在反馈 buffer 中逐帧迭代，先做局部近似，再逐步改善稳定性。

### 局限

- 世界修改只在加载窗口内半持久；移出范围再返回会由噪声重建。
- 光照每帧只传播一级，冷启动和编辑后都需要与传播距离相称的 warm-up。
- Buffer 尺寸直接决定加载半径，键盘、鼠标和反馈纹理语义也需要宿主完整复现。

### 原代码阅读

这是 Image + Buffer A + Buffer B + Buffer C + Buffer D 的完整微型 voxel game engine。它没有传统模型资源；世界、方块、纹理、光照、玩家状态和 GUI 都在 GLSL 中维护。外部输入主要是键盘通道、一个 texture、反馈 buffer 和 `musicstream`。

Buffer A 是玩家与游戏状态层。源码用 `var(name, x, y)` 风格的固定像素变量保存 `_pos`、`_angle`、`_mouse`、`_vel`、`_pick`、`_pickTimer`、`_renderScale`、`_selectedInventory`、`_flightMode`、`_sprintMode`、`_time` 等状态。键盘输入覆盖 WASD、跳跃、飞行、疾跑、物品栏选择、破坏/放置和渲染缩放。这个 pass 还处理玩家速度、重力、碰撞、视角、方块拾取、放置/破坏计时和世界加载范围。

Buffer B 是体素世界存储和更新层。它把三维 chunk / voxel 坐标 swizzle 到二维 texture storage 中：世界坐标先转为 chunk 坐标和 chunk 内坐标，再通过 `voxToTexCoord` 映射到 RGBA buffer 的像素。每个 voxel 被编码为 id、sunlight、torchlight、hue 等信息。`overworld` 使用 simplex noise 生成地形高度和方块类型；如果 chunk 超出加载范围或第一帧初始化，就生成新的地形块。玩家在 Buffer A 中产生的 `_pick` 修改也会在这里应用：破坏方块、放置当前物品栏方块。

同一个 Buffer B 还做光照传播。源码检查六个邻居，把 sunlight / torchlight 逐步衰减传递，glowstone 一类方块会注入 torchlight。这个做法不等于完整 Minecraft 光照系统，但在 Shadertoy buffer 限制下已经表达出“世界存储 + 局部更新 + 光照扩散”的核心结构。

Buffer C 负责程序方块纹理图集。它生成不同 block 的表面花纹，如砖块、木纹、裂纹、噪声色相和破坏进度。这样 Buffer D 命中某个方块面之后，可以用局部 uv 去采样材质，而不是所有方块只显示纯色。

Buffer D 是主 3D 渲染器。核心是 `rayCast` 体素 DDA：从相机位置沿射线方向逐格推进，每次计算下一个 x/y/z 网格边界的距离，跨到最近边界所在轴，直到命中非空 voxel 或超过范围。命中后返回方块坐标、面法线、局部 uv、切线、距离等数据。随后 `calcLightingFancy` 会围绕命中面采样邻近 voxel，组合平滑光照和 ambient occlusion；`lightmap` 把 sunlight、torchlight 和 day/night 曲线转成最终光照；渲染层再叠加天空色、选中方块高亮和材质贴图。

Image pass 负责最终合成。它读取 Buffer D 的世界画面，再用 `drawGui` 画热栏、选中框和物品图标。底部 GUI 是理解本地截图的关键：即使世界没有加载出来，Image pass 仍然能画出物品栏，说明失败点更可能在反馈 buffer / 初始化 / 键盘输入 / Buffer B-D 的 warm-up，而不是最终合成完全坏掉。

### 教学拆解

建议按六条主线学习：

1. 先读固定像素状态变量。`_pos`、`_angle`、`_vel`、`_pick`、`_selectedInventory` 等变量说明 shader 如何在没有 CPU 游戏对象的情况下保存玩家状态。
2. 再读三维到二维的体素存储。`swizzleChunkCoord`、`voxToTexCoord` 和 packed chunk layout 是核心：Shadertoy 只能给你二维 buffer，但作者在里面放进了局部三维世界。
3. 再读地形生成。`overworld` 用噪声生成地表、地下和方块类型；这一步回答“世界从哪里来”。
4. 再读方块修改和光照传播。玩家 pick 结果会改 voxel id，sunlight / torchlight 会在邻居之间传播。这样世界不是静态图案，而是可被交互改变的数据结构。
5. 再读 DDA raycasting。体素渲染不需要 SDF 距离估计，而是按网格边界逐格穿行。学习重点是如何计算下一条网格边界、如何得到命中面法线和 uv。
6. 最后读 GUI 和交互。Image pass 的热栏与 Buffer A 的物品选择联动，说明一个 shader 游戏不仅要渲染 3D 世界，也要反馈玩家当前状态。

练习时可以先只显示 Buffer B 的 voxel id，确认世界存储；再固定相机并只渲染 DDA 命中距离；随后打开材质图集和光照；最后接回 Buffer A 的移动、选中和放置/破坏逻辑。这样能把体素引擎拆成可验证的四步。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：体素、网格遍历与离散空间、多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体。难度 5，定位：综合案例。

学习说明：

一个在 Shadertoy 多 pass 中运行的微型 Minecraft-like 体素引擎。Buffer A 保存玩家输入、物理和选择状态，Buffer B 在二维反馈纹理里生成和维护三维 voxel 世界与光照，Buffer C 生成方块纹理图集，Buffer D 用 DDA raycasting 渲染方块世界，Image pass 叠加物品栏 GUI。适合学习 GPU 体素存储、反馈 buffer 游戏状态、DDA 光线步进和 shader 交互原型。

学习要点：
- 三维体素世界可以映射到二维反馈 texture，关键是稳定的 chunk swizzle 和 voxel-to-texcoord 编码。
- 交互 shader 中，玩家状态、世界状态、材质生成、主渲染和 GUI 应分 pass 处理。
- 体素 DDA 比 SDF raymarch 更适合方块世界，因为它天然沿网格推进并返回命中面。
- 光照传播可以在反馈 buffer 中逐帧迭代，先做局部近似，再逐步改善稳定性。
- 程序方块纹理图集单独放在 Buffer C，说明体素世界的“数据、材质、渲染”可以拆开维护。
- 最终 Image 能画 GUI 不等于世界已正确初始化；复杂多 pass 游戏必须给中间 buffer 调试入口。

练习方向：
- 第一阶段显示 Buffer B voxel id。直接显示体素 id texture，确认三维世界到二维纹理的编码布局、chunk swizzle 和空/实体方块分布。
- 第二阶段显示世界初始化过程。记录 warm-up 前后 voxel id、光照值和 chunk 状态，避免只看最终 Image GUI。
- 第三阶段固定相机做 DDA。只实现 DDA raycast，输出命中距离、面法线、局部 UV 和命中 voxel id 四种调试图。
- 第四阶段建立玩家状态表。位置、角度、速度、pick、选中方块和物品栏索引都写进固定 texel，并显示状态 overlay。
- 第五阶段验证交互闭环。实现破坏/放置一个方块：Buffer A 产生 pick，Buffer B 改 voxel，Buffer D 渲染新世界，用脚本化输入回放验证。
- 第六阶段逐层接入渲染。依次启用材质图集、sunlight/torchlight、AO/smooth lighting 和热栏 GUI，定位哪一层导致预览异常。
- 第七阶段做性能与分辨率测试。调整 render scale、DDA 最大步数和光照更新频率，观察交互延迟和画面质量。
- 第八阶段写前端调试要求。必须暴露中间 buffer；musicstream 槽不是视觉/玩法依赖，核心依赖 keyboard、feedback、texture 和 warm-up。
- 增加多 pass 游戏状态面板。把 Buffer A 玩家状态 texel、Buffer B voxel id/light、Buffer C atlas、Buffer D DDA 命中和 Image GUI 放在同一诊断页，避免只看最终截图判断失败。
- 做 voxel storage 解码器。选中一个二维 texel 后显示 chunk 坐标、chunk 内坐标、voxel id、sunlight、torchlight、hue 和是否被玩家修改，讲清三维世界如何装进二维 texture。
- 建 scripted input 回放。预置前进、转向、选中、破坏、放置四段输入，把 `_pick`、Buffer B 修改和 Buffer D 渲染结果串起来验证交互闭环。
- 做 DDA step inspector。逐格显示当前 voxel、`tMax/tDelta`、跨越轴、命中面法线、局部 UV 和材质采样，和 SDF raymarch 案例明确区分。
- 前端展示建议：提供 warm-up progress、state texels、voxel decoder、DDA steps、lighting propagation、inventory GUI 和 keyboard/musicstream 依赖说明。

### 原有其他信息

### 可复用技巧

- 三维体素世界可以映射到二维反馈 texture，关键是稳定的 chunk swizzle 和 voxel-to-texcoord 编码。
- 交互 shader 中，玩家状态、世界状态、材质生成、主渲染和 GUI 应分 pass 处理。
- 体素 DDA 比 SDF raymarch 更适合方块世界，因为它天然沿网格推进并返回命中面。
- 光照传播可以在反馈 buffer 中逐帧迭代，先做局部近似，再逐步改善稳定性。
- 程序纹理图集能让方块世界有材质差异，同时避免依赖外部贴图集。
- 本地 viewer 调试复杂多 pass 游戏时，应保存中间 buffer，而不只看最终 Image。

### 局限

- 本地预览目前只看到 GUI，缺少完整世界画面；后续需要足够多帧 warm-up、键盘/鼠标输入仿真和 buffer 尺寸校验。
- 体素世界受 Shadertoy buffer 大小限制，是局部加载和半持久化世界，不是无限开放世界引擎。
- 光照传播是 shader 环境下的近似迭代，适合展示概念，但与完整游戏引擎的 chunk 光照、存盘和多线程更新差距很大。
- 方块、纹理和 UI 都写在 GLSL 里，可移植性和可维护性有限；作为学习样本很好，作为生产项目需要拆到 CPU/GPU 协同架构。
- 对键盘、反馈 buffer 和 GPU 特性依赖重，离开 Shadertoy 环境后要专门适配。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：高优先级；它是 top 1000 中罕见的完整体素游戏结构，适合补入“GPU 状态存储 / 体素渲染 / shader 游戏引擎”章节。
- 视觉复查：Minecraft-like 夜景体素地形、发光方块、月亮和底部物品栏热栏，主题是可交互方块世界。
- Pass / 状态结构：Buffer A 保存玩家输入和状态；Buffer B 维护 chunk/voxel 世界、方块修改和 sunlight/torchlight；Buffer C 生成方块纹理图集；Buffer D 用 DDA raycasting 渲染世界；Image 合成热栏 GUI。
- 源码关键点：固定像素变量 `_pos` / `_angle` / `_vel` / `_pick` / `_selectedInventory`，`voxToTexCoord` 映射三维体素到二维 buffer，`overworld` 程序生成地形，Buffer B 光照传播，Buffer D `rayCast` 逐格 DDA，`calcLightingFancy` 采样邻域做平滑光照和 AO。
- 资源判断：没有模型资源；体素世界、材质图集、光照和 GUI 均为程序生成。真正影响本地复现的是 keyboard 通道、反馈 buffer、texture 输入、足够的 warm-up 帧和 buffer 尺寸；`musicstream` 是背景音乐槽，当前源码没有把它接入世界状态或渲染逻辑。
- 后续可扩展笔记：拆成“Shadertoy 中的三维体素内存布局”“DDA 体素 raycasting”“反馈 buffer 世界更新”“shader 游戏 GUI 与交互状态”四个教学条目。

### 质量审计记录

- 审计日期：2026-07-08
- 审计结论：本条目已经完成源码与教学质量审计，可作为“GPU 体素存储 / DDA voxel raycasting / shader 游戏引擎”案例进入教学手册；音乐流缺口不应继续阻塞核心技术学习。
- 技术定位：这是多 pass 体素游戏原型。Buffer A 存玩家状态、输入、移动、碰撞、pick 和放置/破坏；Buffer B 把 voxel/chunk 映射到二维 texture 并更新世界与光照；Buffer C 生成方块纹理图集；Buffer D 用 DDA `rayCast` 和 `calcLightingFancy` 渲染体素世界；Image 合成热栏、选中框和调试文字。
- 运行依赖判断：musicstream 在 Buffer A 的 ch3 metadata 中，但 Buffer A 源码没有读取 `iChannel3`；Image 中的 `iChannel3` 是 Buffer D。视觉和玩法路径依赖 buffer/keyboard/texture，而不是音频。
- 预览风险：最终 Image 能画 GUI 并不代表体素世界已完成 warm-up。前端应展示中间 buffer 诊断入口，尤其是 Buffer B voxel id、Buffer D raycast 输出和 Image GUI，避免只用最终截图判断失败点。
- 教学练习：显示 Buffer B 的 packed voxel texture；固定相机只输出 DDA 命中距离和法线；关闭 smooth lighting/AO 对比块状光照；用 scripted key/mouse 输入测试选择、破坏和放置；调整 render scale 观察分辨率与性能。
