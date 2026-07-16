# Crossy Penguin [MIGJRV]

```yaml
id: 4dKXDG
name: Crossy Penguin [MIGJRV]
author: RobotPenguin
source_url: https://www.shadertoy.com/view/4dKXDG
local_folder: assets/love-top-1000/000180-4dKXDG-Crossy_Penguin_MIGJRV_
thumbnail: assets/love-top-1000/000180-4dKXDG-Crossy_Penguin_MIGJRV_/thumbnail.jpg
render_sample: artifacts/render-samples/4dKXDG-Crossy_Penguin_MIGJRV_.png
deep_status: reviewed_visual_and_code_crossy_sdf_game
```

## 简介

这是一个把 Crossy Road 类型玩法改写成 Shadertoy 多 pass 游戏的作品。它用少量 buffer texel 保存玩家、分数、随机种子和状态机，用程序化 lane 生成雪地、冰路、水道、树、浮冰和移动危险物，用 tile-aware SDF raymarch 渲染等距低多边形世界，再由 Image pass 叠加标题和游戏 UI。学习价值在于“如何让一个 endless tile game 的逻辑结构和 SDF 场景结构保持一致”。

## 视觉理解

缩略图是一张很明确的 Crossy Road 变体：等距视角、低多边形雪地、方块树、横向道路/水道、紫色企鹅，以及大号标题 `CROSSY PENGUIN`。它的视觉重点是“轻量游戏规则 + 等距 SDF 场景 + 程序化低模玩具感”，不是逼真的材质或复杂光照。

本地截图是黑屏，渲染日志里有 `ImageEffectRenderer: Vertex shader compilation failed`。这张预览不能代表原作。源码和元数据表明它支持空格开始/重开、方向键移动、数字键调整 render buffer 分辨率，还接入了 musicstream。离线预览需要先解决编译兼容和输入触发。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::固定纹素结构化反馈状态表
引用 公共逻辑::反馈状态生命周期
引用 公共逻辑::SDF光线步进与几何缓冲
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    当前时间、帧时间：标量，单位=秒
    键盘纹理：采样器，行0=持续按下；Buffer A 的 iChannel1，空格/方向键/数字1..4
    噪声纹理：二维采样器，nearest+repeat；Buffer A/B 的 iChannel3，驱动lane与材质哈希
    音乐流：音频采样器，Image 的 iChannel3；源码UI和主流程未采样
输出
    最终颜色：RGBA，显示空间，含标题、分数和死亡界面
核心数据
    游戏状态A：状态/采样器，当前帧读取上一帧A；(0..4,0)保存状态机、种子、当前/目标格、运动计时、视觉姿态、死因、分数与渲染比例
    玩家格坐标：二维位置，程序关卡tile空间；水道中x可随浮冰速度连续漂移
    玩家视觉坐标：三维位置，世界空间；由当前/目标格和跳跃曲线插值
    场景距离：近似带符号距离，世界单位；附材质标识，按tile裁剪
    低分辨率场景B：瞬时Pass产物，RGB=gamma后的等距SDF场景，分辨率比例为1/0.75/0.5/0.25
Pass/模块依赖
    Buffer A 当前帧 = 上一帧A + 键盘 + 噪声纹理
    Buffer B 当前帧 = 当前帧A + 噪声纹理
    Image 当前帧 = 当前帧A + 当前帧B；音乐流已绑定但未参与计算
顶层流程
    [1] 游戏状态 = f从五个固定纹素恢复Crossy状态(上一帧A)
    如果首次运行：游戏状态 = f初始化标题与随机种子()
    否则如果标题状态且空格按下：切换为游戏状态
    否则如果死亡状态且空格按下：切换为RESTARTING
    否则如果RESTARTING已超过1秒：重新初始化标题与随机种子
    渲染比例 = f按数字键选择帧缓冲比例(1, 0.75, 0.5, 0.25)
    [2] 游戏状态 = f推进格子移动平台与死亡判定(游戏状态, 键盘, 噪声纹理, 帧时间)
    当前A = f写回五个状态纹素(游戏状态, 渲染比例)

    相机射线 = f建立正交等距相机(当前像素, 当前A, 渲染比例)
    [3] 场景查询 = f按程序lane组合企鹅地形树雪橇与浮冰(当前A, 噪声纹理)
    [4] 命中记录 = f按tile边界步进场景(相机射线, 场景查询, 起始距离=13, 最大步数=30, 最远距离=50)
    如果命中：
        法线 = f用四次距离查询估计表面法线(命中记录, 场景查询)
        [5] 当前B = f用材质阴影AO和环境光着色(命中记录, 法线, 阴影上限=24, AO次数=5)
    否则：当前B = f绘制天空背景(相机射线)

    放大场景 = 按当前A中的渲染比例采样当前B
    [6] 最终颜色 = f叠加标题分数死因与空格提示(放大场景, 当前A, 当前像素)

函数 f按tile边界步进场景(
    射线：记录<世界空间起点与单位方向>,
    场景查询：函数<近似带符号距离与材质>,
    起始距离：正距离,
    最大步数：整数,
    最远距离：正距离
) -> 命中记录<位置、距离、材质或未命中>
    行进距离 = 13
    重复最多30步：
        场景距离, 材质 = 场景查询(射线上的世界点)
        安全步长 = min(abs(场景距离), 到下一条z整数tile边界的正距离)
        如果 abs(场景距离) < 0.01：返回命中
        行进距离 += 安全步长
        如果 行进距离 > 50：返回未命中
    返回未命中
```

### 逻辑梳理

一句话心智模型：用同一套程序lane规则同时决定企鹅下一格是否安全和该格应生成什么SDF，再以可调低分辨率步进渲染并覆盖游戏界面。

1. **恢复最小游戏状态。** Buffer A从上一帧A的五个固定纹素读取标题/游戏/死亡/重启状态、随机种子、当前与目标格、运动计时、视觉姿态、死因、分数和渲染比例。其余14x14范围不承载有效游戏字段。
2. **生成并查询程序lane。** A按z方向每5格选择雪地、冰路或水道chunk，用噪声决定树、横向雪橇和周期浮冰。该查询输出ground、water、obstacle、hazard或out-of-screen行为，下一步直接用它判断移动结果。
3. **推进格子运动。** 方向键只选择一个轴，合法目标会被吸附到地面格或移动平台中心，并在约0.2秒内以抛物线跳跃和角度插值生成世界空间视觉姿态；水道还按平台速度同时推进当前格和目标格的x。完成移动时，非ground行为转换成具体死因并写回当前A。
4. **复用规则建立SDF场景。** Buffer B读取当前A和同一噪声纹理，按世界z定位tile，再组合企鹅、雪块、树、冰路、雪橇、水面和浮冰的近似距离与材质。玩法和渲染共享tile索引、速度、宽度和局部周期，产出的距离查询进入步进器。
5. **按tile边界渲染低模世界。** 正交等距射线从距离13开始，最多30步，并把每步限制在下一条z整数边界前；命中阈值0.01，距离超过50或步数耗尽即未命中。命中后以4次查询估法线、24步阴影和5次AO着色，形成当前低分辨率B。
6. **放大并覆盖游戏信息。** 数字1到4把B的渲染比例设为1、0.75、0.5或0.25，Image用 `uv * gFbScale` 放大对应区域，再绘制标题、分数、Game Over、死因和闪烁空格提示。Image绑定的音乐流未被采样，复制进Image的哈希/关卡函数也不参与UI主流程。

### 关键算法

**1. 五纹素游戏状态。** 对应 [1]，这是[固定纹素结构化反馈状态表](../公共逻辑/固定纹素结构化反馈状态表.md)的紧凑案例。五个 RGBA 槽完整保存状态机、逻辑坐标、视觉坐标、朝向、死因、分数和动态分辨率；首次由 init 位触发重建，其后按地址选择性写回。

**2. 共用lane生成与行为分类。** 对应 [2]，[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)消费程序关卡的行为结果。`GetSceneTileBehaviour` 先得到整数格和 tile，再以同一周期速度判断浮冰覆盖或雪橇危险区；`GetNextCoordinates` 将输入后的坐标吸附到格心/平台心，避免玩法落点与视觉物体错位。

**3. Tile驱动的SDF场景。** 对应 [3]，企鹅、雪橇、树和环境均由 box SDF 并集构成；当前 z 格只实例化一种 lane SDF，材质 id 随最近距离返回。企鹅在 hazard 死亡后切换为压扁模型，水中死亡则由状态层继续下沉视觉 y。

**4. 边界受限光线步进。** 对应 [4]，它属于[SDF光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)的颜色 Buffer 变体。主循环最多30步，距离步长还会被射线到下一条 z tile 边界的距离截断，避免跨过离散换模边界；命中以0.01阈值或 t≥50停止。若30步耗尽但 t<50，函数仍返回最后材质而非明确 miss，这是边界风险。

**5. 有界阴影与AO照明。** 对应 [5]，法线是基准点加三个正轴偏移共4次 Scene；硬阴影最多24步并在 `h<0.005` 提前遮挡，AO固定5层。冰用3频 Perlin，水用3×3×3邻域 Cellular，最昂贵材质只在主射线命中后计算。

**6. 动态低分辨率与程序字体。** 对应 [6]，B 的实际 UV 除以 `gFbScale`，超出单位区间的像素 discard；Image 再把有效小图放大到全屏。UI 由矩形 SDF 组合出 A-Z 和数字，不依赖字体纹理；标题、分数和结束消息按 `gGameStateTime` 做滑入、弹跳和淡变。

### 难点效果怎样形成

- “无限过路”感来自相同 lane 参数同时驱动碰撞和 SDF。若玩法仍使用移动局部坐标、渲染却改为静态物体，玩家会在看似安全的位置被判水或危险。
- 浮冰承载通过每帧给当前格和目标格同时加平台速度实现。去掉这两次 x 校正后，跳跃插值仍存在，但企鹅会逐渐从浮冰上滑开。
- Tile-aware 步长是离散 lane 与连续 SDF 的连接点。去掉 z 边界截断后，较大的距离步可能直接跨过下一格的新几何，出现漏检。
- 动态分辨率只影响 B 的重计算像素数，A 与全分辨率 UI 保持不变；固定 `gFbScale=0.25` 可验证玩法和文字仍正常，只是3D背景明显像素化。

## 其他信息

### 可复用技巧

- 让关卡生成参数同时服务行为查询和 SDF 实例化，减少视觉与碰撞不一致。
- 用逻辑格、目标格和视觉坐标三层状态处理移动平台与跳跃插值。
- 低分辨率重型场景加全分辨率轻量UI，是 shader 游戏实用的性能分层。

### 局限

- 主 raymarch 在耗尽30步时没有显式判 miss，复杂视角可能把未收敛结果当命中。
- 水面平台移动是已知的坐标近似，连续跳跃和跨lane时可能出现位置异常。
- 大量共享函数复制在三个 pass 中，且 Image 的噪声/关卡副本和音乐通道实际无用。

### 原代码阅读

这是一个完整交互游戏而不是单纯 raymarch 画面。Buffer A 负责状态更新，用 `kTexState1` 到 `kTexState5` 的几个 texel 保存游戏状态：当前是标题/游戏中/死亡/重启、状态计时、随机种子、当前格与下一格坐标、移动计时、当前旋转与目标旋转、视觉坐标、死亡原因、分数和 framebuffer scale。`LoadState` / `StoreState` 把这些结构化字段映射到 buffer 像素，`GameSetState`、`GameRestart`、`GameUpdate` 再根据键盘和 tile 行为推进状态机。

程序化关卡以 lane/chunk 方式生成。`GetSceneTileIndex(z)` 把前进方向分成每 5 格一组的 chunk，再用噪声纹理和随机种子决定这一段是雪地、冰路还是水道。`GetSceneTileBehaviour(loc)` 把视觉 tile 转换成玩法语义：雪地里随机树木是 obstacle，水面上只有移动浮冰可站，否则是 water death，冰路上横向移动的 sled 是 hazard，超出道路宽度则是 out-of-screen。这样渲染和玩法共用一套 tile 坐标，但“看起来是什么”和“能不能站”被清晰分开。

Buffer B 是低分辨率等距场景渲染。它用 SDF/box 拼出企鹅、树、雪块、冰面、水面、雪橇和环境，`Raymarch` 采用正交等距相机，并且是 tile-aware：ray 接近 z 方向 tile 边界时会限制步长，避免一次跨过不同 tile 的 SDF 变化。后面接材质、AO、阴影、直接光和间接光。Image pass 读取 Buffer A 状态和 Buffer B 画面，叠加标题、分数、Game Over、死亡提示和最终 UI。

### 教学拆解

### 1. 状态表比画面更重要

Crossy 类游戏看起来简单，但真正决定体验的是离散格子状态：玩家在第几格、目标格是哪一格、移动是否完成、当前朝向、是否站在移动平台上、死亡原因是什么。作者把这些内容压缩到 5 个 texel 中，让 Buffer A 成为一个小型游戏主循环。读懂这张状态表，比先看 raymarch 细节更重要。

### 2. Lane 生成同时服务玩法和视觉

`GetSceneTileIndex` 不只是随机画地形，它定义了关卡节奏。雪地给玩家喘息和树木障碍，冰路提供横向 hazard，水道要求踩移动浮冰。`GetSceneTileBehaviour` 再把 tile 转成 ground / water / obstacle / hazard / out-of-screen。这个拆法很适合学习：先写一个只返回行为的版本，确认游戏规则成立，再让渲染端用同样的坐标生成漂亮场景。

### 3. 移动平台的关键是坐标校正

玩家站在浮冰上时，不只是当前格安全，还要被平台横向带动。源码用 `GetNextCoordinates` 和 tile speed/sign/width 等信息校正玩家坐标，使角色跟随移动 tile 漂移。这样就能在离散格子游戏里引入连续运动。如果没有这一步，玩家会像贴在世界网格上一样滑穿浮冰。

### 4. SDF 低模场景为什么适合这个题材

Crossy Road 的美术语言本来就偏积木、方块和低多边形。用 box SDF 拼企鹅身体、树干树冠、雪橇和 tile 边界，既符合风格，又不需要外部模型。等距正交相机还能减少透视复杂度，让玩家更清楚地判断前后左右格子。这个案例说明：SDF raymarch 不只适合科幻洞穴或抽象体积，也适合小型规则化游戏世界。

### 5. Tile-aware march 是避免穿帮的细节

普通 raymarch 每步只看当前位置 SDF，若地形在 tile 边界突然变化，步长太大就可能跨过树、冰面边缘或道路物体。这里的 marcher 在接近 tile 分界时限制步长，相当于提醒 ray “下一段世界规则可能变了”。这类处理对程序化网格世界很重要，尤其是 SDF 场景不是一个连续统一函数，而是由很多 tile 条件拼出来时。

### 6. UI 和渲染 buffer 分开让交互更清楚

Buffer B 只负责低分辨率世界，Image pass 再处理标题、分数和死亡状态。这样 UI 不会被低分辨率场景渲染污染，游戏状态也能直接驱动文字提示。学习时可以把 Buffer B 当作“游戏摄像机”，Image 当作“屏幕 HUD”。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、SDF 基元、布尔组合与 Raymarching、音频、鼠标、键盘与交互控制。难度 5，定位：综合案例。

学习说明：

这是一个把 Crossy Road 类型玩法改写成 Shadertoy 多 pass 游戏的作品。它用少量 buffer texel 保存玩家、分数、随机种子和状态机，用程序化 lane 生成雪地、冰路、水道、树、浮冰和移动危险物，用 tile-aware SDF raymarch 渲染等距低多边形世界，再由 Image pass 叠加标题和游戏 UI。学习价值在于“如何让一个 endless tile game 的逻辑结构和 SDF 场景结构保持一致”。

学习要点：
- 这是 shader 内小游戏系统，先读 Buffer A 的固定 texel schema，再读渲染；状态表比企鹅造型更重要。
- `LoadState/StoreState` 把标题/游戏/死亡、随机种子、当前格、目标格、移动计时、朝向、分数和死亡原因压进少量像素。
- 程序化 lane 同时服务视觉和玩法：`GetSceneTileIndex` 生成雪地/冰路/水道，`GetSceneTileBehaviour` 再转成 ground、obstacle、hazard、water death。
- 移动浮冰不是简单安全格，玩家坐标需要被 tile 速度场带动，否则离散格子和连续平台运动会脱节。
- Buffer B 的 tile-aware SDF raymarch 适合等距低模世界，Image pass 负责标题、分数和 Game Over，让 HUD 与世界渲染分离。

练习方向：
- 先设计一张 5 texel 游戏状态表，写清每个 channel 存玩家格子、目标格、移动计时、朝向、状态、分数、死亡原因还是随机种子。配套写 `LoadState/StoreState`，并把状态表可视化到屏幕角落。
- 做一个只输出 tile 行为的版本，不渲染 3D：雪地可站、树阻挡、水死亡、浮冰可站、雪橇危险、越界死亡。先用颜色网格验证规则，再接键盘移动，保证玩法逻辑不依赖渲染是否漂亮。
- 给移动平台加入横向速度，测试玩家站上去后是否随平台漂移、是否会被带出屏幕、离开平台后是否回到离散格子逻辑。这个练习专门解决连续平台运动和离散格子游戏之间的衔接。
- 用 box、capsule、sphere 拼一个低模角色、树和障碍物，保持等距相机下轮廓清楚。先做白模和材质 ID 图，再加雪地、冰面、水面和阴影，避免角色造型遮盖玩法阅读。
- 把 Buffer B 世界渲染和 Image HUD 分开调试，分别显示标题、游戏中、死亡、重启、分数和死亡原因。HUD 应直接读取 Buffer A 状态，验证 UI 与游戏状态机同步。
- 做一次本地可预览修复清单：解决编译兼容、注入空格开始、注入方向键、处理 musicstream 缺失，并录制一小段交互路径。这个综合案例的学习价值必须通过交互状态验证，静态黑屏不能代表源码逻辑。
- 建立 lane 生成审计表：每个 z 行记录 chunk id、tile 类型、行为类型、移动速度、障碍物位置和随机种子。endless game 的可读性来自关卡节奏，而不只是随机地形。
- 做状态机转移测试：标题按空格、移动中连续输入、撞树、落水、被雪橇撞、重开、分辨率切换各录一帧状态表。shader 游戏也要用行为样例证明 Buffer 状态没有串。
- 做 tile-aware raymarch 对照：关闭边界限步与开启边界限步，观察树、浮冰和雪橇在 tile 边界附近是否漏检。这里的渲染技巧直接服务格子游戏规则。

- 增加游戏状态 texel inspector。显示 `kTexState1..5`、标题/游戏/死亡状态、随机种子、当前格/目标格、移动计时、朝向、视觉坐标、分数、死亡原因和 framebuffer scale。
- 做 lane 行为网格。展示 `GetSceneTileIndex` chunk、雪地/冰路/水道、树 obstacle、浮冰 safe platform、雪橇 hazard、water death、out-of-screen 和随机 seed。
- 建移动平台调试。显示 tile speed/sign/width、玩家是否站在浮冰上、坐标被平台带动、离散格到连续漂移的转换和落水/越界判定。
- 做渲染/HUD 分层。Buffer B 等距 SDF 世界、tile-aware raymarch 边界限步、Image 标题/分数/Game Over/死亡提示、Space/方向键输入录制。
- 前端展示建议：提供 state-texel table、lane-behaviour map、moving-platform coordinate debugger、tile-aware raymarch compare、HUD/state sync view、compile/input/musicstream diagnostic badge 和“完整 shader 小游戏系统非静态画面”提示。

### 原有其他信息

### 可复用技巧

- 先定义固定 texel schema，再写 `LoadState` / `StoreState`，大型交互 shader 才能读得懂。
- 程序化 endless lane 要同时输出视觉类别和玩法行为，避免渲染和碰撞各写一套随机逻辑。
- 移动平台需要把玩家坐标纳入 tile 速度场，而不是只在死亡检测里判断是否安全。
- SDF 低模物体适合格子化、等距、玩具感世界，box / capsule / sphere 组合就能覆盖大部分对象。
- Tile-aware raymarch 可用于任何“分块条件 SDF”场景，减少跨 tile 步进造成的漏检。

### 局限

- 本地预览编译失败，当前视觉判断以缩略图和源码结构为准。
- 游戏依赖 keyboard、buffer feedback 和 musicstream，批量截图工具难以覆盖真实交互体验。
- SDF raymarch 对这类小场景很有表现力，但性能和兼容性不如常规 mesh/instancing 管线稳定。
- 程序化随机 lane 的可控性有限，若要做可设计关卡，需要另加关卡编辑数据。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：渲染编译失败、keyboard、musicstream 和多 pass feedback 使静态预览无效；源码确认它是游戏系统案例而不是静态 raymarch 画面。
- Pass / 状态结构：Buffer A 维护 `kTexState1` 到 `kTexState5`，保存标题/游戏/死亡/重启状态、随机种子、当前/下一格、运动计时、旋转、视觉坐标、死亡原因、分数和 framebuffer scale；它读取方向键、空格和 1-4 分辨率键。Buffer B 用 tile-aware `Raymarch` 渲染雪地、冰路、水面、树、雪橇和企鹅。Image 复用状态读取并叠加标题、分数和死亡 UI。
- 资源判断：没有模型资源；企鹅、雪橇、树和地形都是 SDF/box 程序建模。通道里的 PNG 是哈希/噪声纹理；缺口报告只有 SoundCloud musicstream，当前知识库应把它标为声音/展示资源，而不是视觉必需模型。
- 预览边界：本地日志有 vertex shader 编译失败，且游戏还要求空格开始；离线截图黑屏不代表源码无效。
- 教学定位：放入“Shader 内游戏 / 程序化格子关卡 / 等距 SDF 低模渲染 / Tile 行为建模”章节；预览端要先解决编译失败，再注入 Space 和方向键录制。

### 质量审计记录

审计结论：这篇应归入 shader-app/game capstone / feedback-buffer state machine / procedural lane gameplay with isometric SDF rendering。它是完整小型游戏系统，不是静态 Crossy Road 风格画面。

教学手册中建议先讲 Buffer A 状态表：`LoadState/StoreState` 把游戏状态压进固定 texel，保存标题/游戏/死亡/重启、随机种子、当前格、目标格、移动计时、朝向、视觉坐标、死亡原因、分数和 framebuffer scale；`GetSceneTileIndex/GetSceneTileBehaviour` 把 endless lane 从视觉 tile 转为玩法行为。Buffer B 才是等距 SDF 渲染，负责企鹅、树、雪、冰路、水、浮冰和 hazard；Image pass 负责 UI、标题、分数和 Game Over。

质量边界：源码未见明确许可证。它依赖 keyboard、buffer feedback、musicstream、噪声纹理和开始键输入；本地黑屏来自 vertex shader 编译失败与未注入交互，不代表游戏逻辑无效。学习重点是“shader 中如何做状态机和 tile 行为”，不是 SDF 角色造型本身。
