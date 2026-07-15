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

函数 f更新玩家状态与输入(像素坐标, 上一帧A, 上一帧B, 键盘, 鼠标):
    [1] 如果 像素位于第0行前14个槽: 读取并更新位置、视角、速度、加载范围、拾取、热栏和昼夜时间
        如果 iFrame == 0: 写入出生点、初始视角、零速度、热栏0和时间(0,4)
        用上一帧B查询脚下、头顶和四侧体素，按 min(iTimeDelta, 0.05) 积分移动并钳制碰撞
        如果 鼠标按下: f拾取DDA最多遍历9格；仅在距离不超过5时累计破坏或放置计时
    否则如果 像素位于键盘镜像区: 保存当前按键及持续时间
    否则: 搬运上一帧A对应纹素

函数 f更新体素世界(当前A, 上一帧B, 像素坐标):
    [2] 将二维纹素反解为“玩家整数偏移 + 螺旋chunk坐标 + 0..83高度”的体素坐标
    如果 iFrame == 0 或 体素离开上一加载范围: 用噪声重建方块ID、色相并清零光照
    否则: 从上一帧B按旧玩家偏移搬运同一世界体素
    应用当前A的破坏/放置请求
    [3] 从上一帧B读取上下左右前后最多6邻格，每帧传播一级日光/火把光；实体清光，发光块写15
    编码为 (方块ID, sunlight + 16*torchlight, hue, 1)

函数 f生成材质图集(当前A, 外部噪声纹理, 上一帧C):
    [4] 以16x16 tile编号生成石、土、草、矿石、发光块、砖、金、木、裂纹和GUI槽材质
    返回 图集颜色

函数 f渲染体素世界(当前A, 当前B, 当前C, 像素坐标):
    由 renderScale 得到低分辨率渲染坐标，构造世界空间相机射线
    [5] f世界DDA最多遍历384格，越出加载范围/高度范围即停止，首个实体格返回面法线、面内UV和距离
    如果 命中:
        [6] 在命中面外侧3x3邻域查询9个体素，插值四角最大光照与顶点AO
        采样当前C的方块tile；若为选中格则叠加裂纹或白色高亮
    否则: 按昼夜时间绘制天空、太阳或月亮
    返回 低分辨率世界颜色

函数 f最终合成(当前A, 当前C, 当前D, 像素坐标):
    [7] 按 renderScale 放大当前D，叠加8槽热栏、方块图标与选择框；调试键开启时再绘制状态数值
    输出 最终颜色
```

### 逻辑梳理

1. Buffer A 只把第 0 行前 14 个纹素当玩家状态，另把 `x=256..511` 当键盘历史；移动碰撞读取的是上一帧 Buffer B，因此世界修改和玩家物理天然相差一帧。
2. Buffer B 把屏幕纹理分成 `12x7` 的 packed chunk，每个 chunk 表示一个 `(x,y)` 柱，tile 内的 84 个位置表示 `z=0..83`；玩家跨整数坐标时按新旧偏移搬运旧世界。
3. 新进入加载窗口的体素由 `overworld` 和洞穴噪声重建；已加载体素保留玩家修改，但移出窗口再返回会重置，符合作者所说的 semi-persistent world。
4. Buffer B 每帧只从上一帧六邻域推进一次 sunlight/torchlight，顶部注入 15 级日光、ID 6 注入 15 级火把光，因此可见光照需要多帧传播而非单帧 flood fill 完成。
5. Buffer C 单独生成 16 像素 tile 图集；ID 32 的裂纹直接读取 Buffer A 的 `_pickTimer`，材质表现与交互进度在此汇合。
6. Buffer D 对每个低分辨率像素执行一次 384 步上限的体素 DDA，命中后才查询 3x3 面外邻域并采材质；未命中则走昼夜天空分支。
7. Image 只放大 Buffer D 并叠加热栏。世界黑屏但热栏存在，能精确定位为 A/B/C/D 的初始化、尺寸或 warm-up 问题，而不是最终合成失效。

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
