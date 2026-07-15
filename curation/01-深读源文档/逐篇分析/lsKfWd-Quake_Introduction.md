# Quake / Introduction

```yaml
id: lsKfWd
name: Quake / Introduction
author: adx
source_url: https://www.shadertoy.com/view/lsKfWd
local_folder: assets/love-top-1000/000314-lsKfWd-Quake_Introduction
thumbnail: assets/love-top-1000/000314-lsKfWd-Quake_Introduction/thumbnail.jpg
render_sample: artifacts/render-samples/lsKfWd-Quake_Introduction.png
deep_status: reviewed_visual_and_code_quake_shader_engine_deep
```

## 简介

一个在 Shadertoy 中重建 Quake 起始区的完整 WebGL2 shader 工程。它用多 buffer 模拟小型游戏引擎：Common 提供资源表和状态编码，Buffer A 管理程序纹理、mipmap、输入、碰撞和玩家状态，Buffer B ray trace brush 世界并输出 GBuffer/lightmap，Buffer C 累积 lightmap 与字体/UI 资源，Buffer D 做材质采样、动态效果和体积光，Image pass 合成控制台、HUD、菜单、motion blur、CRT 和最终第一人称画面。

在学习地图里，它不适合当初学者第一个“游戏 shader”，而应作为工程上限案例：当单个 shader 已经需要资源管线、状态机、碰撞、渲染管线和 UI 体系时，多 pass 的职责边界比某个单独函数更重要。

## 视觉理解

缩略图和本地样本显示的是 Quake 1996 introduction 起始区的第一人称画面：中央是双管枪视角，前方是刻着 `QUAKE` 的石质门厅，左右有砖墙、木质屋顶、火把、彩色玻璃、粗糙岩壁和紫色天空。右上角还有 FPS 文字，说明它不是单纯离线截图，而是一个带运行状态的交互 demo。

画面最值得注意的不是“像不像 Quake”这一点，而是它在 Shadertoy 里重建了一个接近小型游戏引擎的结构。墙面、天空、火把、武器、HUD、控制台、菜单、性能图和 motion blur 都来自 shader 内部的程序资源与多 pass 状态，而不是直接加载 Quake 的模型和贴图包。它应当作为“Shadertoy 工程化极限案例”来学习。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::固定纹素结构化反馈状态表
引用 公共逻辑::多维状态纹理的线性化与分段寻址
引用 公共逻辑::键盘纹理三行状态与边沿事件
引用 公共逻辑::异构求交模块的深度上界调度
引用 公共逻辑::解析射线基元求交与最近命中
引用 公共逻辑::着色器端字形寻址覆盖与排版

函数 f执行BufferA(当前纹素, 帧号, 键盘纹理, 上一帧A, 当前帧B):
    当前值 = 帧号为0 ? 0 : f精确读取(上一帧A, 当前纹素)
    [1] 如果 帧号为0:
        f把压缩平面、光源、lightmap图块和碰撞平面写入固定地址(当前值)
        f按材质编号生成20种程序纹理图块(当前值)
    否则:
        f每帧从上一层四个纹素生成一个新的图集mipmap层(当前值)
    f用分辨率、图集层数和哨兵纹素维护资源就绪状态(当前值)

    [2] 持续输入 = f读取键盘第0行与鼠标位移(键盘纹理)
    边沿输入 = f读取键盘第1行(键盘纹理)
    玩家状态 = f读取位置速度相机菜单选项(上一帧A)
    如果 菜单关闭且启动控制台已结束:
        玩家状态 = f施加摩擦加速度重力与跳跃(玩家状态, 持续输入)
        玩家状态 = f两阶段凸brush碰撞与滑动(玩家状态, 28个碰撞brush, 167个平面)
        如果 开火成立:
            f从当前帧B的GBuffer反投影24个弹丸命中并写入弹丸槽()
    f更新目标命中、关卡计时、菜单、选项和192格性能历史(当前值)
    f把状态字段写回固定纹素并输出A

函数 f执行BufferB(当前纹素, 帧号, A, 上一帧C, 蓝噪声):
    [3] 如果 帧号 < 32:
        区域编号 = 帧号 mod 4
        抗锯齿样本编号 = floor(帧号 / 4)
        lightmap位置 = f由当前纹素与区域编号还原180x256逻辑地址()
        表面编号 = f查询lightmap图块表(lightmap位置, A)
        如果 表面编号无效: 输出无效样本并返回
        世界点 = f从平面和Hammersley偏移还原世界位置(表面编号, 抗锯齿样本编号)
        对 A中的61个光源:
            如果 光源衰减 <= 0: 继续
            遮挡命中 = f追踪brush世界(世界点, 指向光源的射线)
            如果 光源之前无实体brush遮挡或只命中液体: 累加光源贡献
        输出本次lightmap样本并返回

    相机射线 = f由低分辨率像素、视场角和A中的相机姿态生成射线()
    [4] 最近命中 = f追踪brush世界(相机射线, 深度上界=1)
    实体命中 = f在最近brush深度之前步进SDF实体(相机射线, 最多96步)
    最近命中 = f提交更近命中(最近命中, 实体命中)
    如果 未命中: 最近命中 = 天空命中
    静态光 = f从上一帧C的lightmap四邻域采样(最近命中)
    动态光 = f计算火球光与枪口闪光(最近命中)
    [5] 输出B = f打包GBuffer(八面体法线, 静态光+动态光, 深度, 材质与UV轴)

函数 f执行BufferC(当前纹素, 帧号, 当前帧B, 上一帧C):
    当前值 = 帧号为0 ? 0 : f精确读取(上一帧C, 当前纹素)
    [6] 如果 帧号 < 32 且 当前纹素属于lightmap区:
        四个新样本 = f读取当前帧B中纵向连续的四个逻辑lightmap值()
        旧累计 = f解码整数权重与小数亮度(当前值)
        当前值 = f按有效样本权重更新四通道均值(旧累计, 四个新样本)
    否则如果 帧号为32:
        当前值 = f用上下左右有效邻居填充无样本纹素(上一帧C)
    如果 帧号为0:
        f生成Options与Quake面板程序纹理(当前值, 每像素4个Hammersley样本)
        f把56个8x8压缩字形烘焙到字体图集(当前值)
    输出C

函数 f执行BufferD(当前纹素, 当前帧A, 当前帧B, 蓝噪声):
    GBuffer = f解包当前帧B(当前纹素)
    如果 GBuffer深度无效: 输出启动占位色
    世界点, 世界法线, 观察方向 = f由深度与相机矩阵重建表面()
    [7] 如果 命中世界brush: 纹理坐标 = f按主法线轴投影(世界点)
    否则如果 命中SDF实体: 纹理坐标 = f三平面投影并按法线绝对值混合(世界点)
    颜色 = f按深度斜率选择程序图集mipmap并应用材质(纹理坐标, GBuffer)
    颜色 = f叠加弹丸、火球尾迹和传送粒子(颜色, GBuffer深度)
    颜色 *= f合成lightmap与动态光(GBuffer光照, 材质遮蔽)
    如果 光柱开关开启:
        光柱区间 = f用7个平面裁剪相机射线到最近表面之前()
        对 8个蓝噪声抖动样本:
            颜色 += f采样窗格图案与程序密度(光柱区间中的样本点)
    输出D = (线性颜色, 世界深度；武器像素深度写为-1)

函数 f执行Image(当前像素, A, C, D, 蓝噪声):
    当前颜色深度 = f按渲染降采样比例读取D()
    [8] 如果 运动模糊开启且不是传送帧、武器或低运动像素:
        上一帧屏幕位置 = f用A中的上一帧相机重投影当前世界点()
        沿当前位置到上一帧位置采样D共9次
        忽略深度为负的武器样本并归一化颜色
    f从C的字体图集绘制控制台、HUD、菜单、性能图和阶段文字()
    f叠加受伤与熔岩颜色, gamma校正, 蓝噪声抖动和可选CRT扫描线()
    输出最终颜色
```

### 逻辑梳理

1. Common 不产生像素，而是定义整套内存协议：Buffer A 的固定纹素保存玩家、相机、菜单、计时和选项，大块范围保存性能历史、弹丸、目标、61 个光源、碰撞平面、非轴向平面、lightmap 图块表和程序材质图集。
2. Buffer A 读取键盘和自身上一帧，首帧展开地图常量并生成程序纹理，之后逐帧补 mip；同一 Pass 还更新输入、移动、碰撞、开火、关卡和菜单。开火命中读取当前 Buffer B 的 GBuffer，所以 A 与 B 并非简单单向链路。
3. 前 32 帧中 Buffer B 不渲染普通视图，而把 180×256 lightmap 按四个纵向区域、八个 Hammersley 子样本展开。每个有效 texel 最多遍历 61 个光源，并对有贡献的光源执行 brush 遮挡查询。
4. 正常阶段，Buffer B 先对 88 个轴对齐 brush 和 89 个非轴 brush 做分区裁剪与凸多面体求交，再只在最近 brush 深度前对火把、火球、气球和武器做最多 96 步 SDF march。
5. B 把法线、光照、深度、材质、UV 轴和 mip 连续性打包成 GBuffer。D 从中重建世界点，选择轴投影、三平面投影或天空映射，采样 A 中的程序 atlas，并叠加粒子与可选体积光。
6. C 既是跨帧 lightmap 缓存，也是静态 UI 资源页。它把四个逻辑 lightmap 行压进 RGBA，以整数部分保存权重、小数部分保存亮度；首帧还生成面板和 56 个 8×8 字形，第 32 帧做一次边缘膨胀。
7. D 的体积光先用七平面求出光柱凸区间，把远端裁到最近表面，然后固定采 8 次窗格 mask、程序密度和玩家遮挡。元数据虽给 D 绑定自身历史 `iChannel2`，当前 GLSL 没有读取它。
8. Image 用 D 的颜色/深度和 A 的前后相机做 9 样本运动模糊，从 C 读取字体资源，再合成 HUD、菜单、控制台、受伤层、gamma、抖动与 CRT。唯一外部资源是蓝噪声纹理，没有传统 Quake 模型或贴图包。

### 关键算法

**1. 固定纹素既是状态表，也是运行时资源地址空间。** 这一层对应[固定纹素结构化反馈状态表](../公共逻辑/固定纹素结构化反馈状态表.md)和[多维状态纹理的线性化与分段寻址](../公共逻辑/多维状态纹理的线性化与分段寻址.md)。例如 `(0,0)` 是位置、`(0,1)` 是速度与跳跃锁、`(1,0)` 是相机位置、`(6,1)` 是关卡状态、`(7,2)` 是选项；范围地址承载 192 格性能历史、24 个弹丸和资源表。`store()` 只让负责该地址的片元覆盖值，其余先复制上一帧 A；同一 Pass 当前帧的新槽彼此不可见。首帧、分辨率变化和 atlas 末端洋红哨兵共同处理冷启动与 resize 失效。

程序 atlas 的 mip 也由反馈生成：Buffer A 每帧把可用层数增加 1，从上一帧 A 的上一层取 2×2 texel，在近似线性空间平均后写下一层。删除 A 的自反馈会同时破坏游戏状态、atlas 历史和 mip 生成，并非只让交互停止。

**2. 输入事件和 Quake 式碰撞是两套协议。** 输入遵循[键盘纹理三行状态与边沿事件](../公共逻辑/键盘纹理三行状态与边沿事件.md)：移动与攻击读取第 0 行持续值，菜单、重生和选项读取第 1 行按下脉冲。菜单打开时 `update_input()` 返回，动画计时也暂停。

玩家以水平半径 16、垂直半径 48 的方向相关凸体参与平面测试。对平面 `P=(n,w)`：

```text
d = dot(玩家位置, n) + w - 玩家半径(n)
t = -d / dot(n, 位移)
```

每个 convex brush 取所有入射 `t` 的最大值、出射 `t` 的最小值，要求 `t_leave > max(t_enter,0)`。`slide_move()` 固定执行两轮扫描，每轮最多检查 28 个 brush、167 个平面；第一轮还找 18 单位内的水平顶面上台阶，第二轮裁剪剩余滑动并求地面。连续撞两面时只保留沿 `cross(n1,n2)` 棱线的速度。删掉第二轮会使墙角和台阶处的剩余位移未经再次裁剪。

**3. Lightmap 按固定帧数完成，不依赖数值收敛。** `LIGHTMAP_AA_SAMPLES=8`，每帧处理四个区域之一，所以 B 严格烘焙 `8×4=32` 帧：`region=iFrame&3`、`sample=iFrame>>2`。每个表面 texel 以 Hammersley 偏移重建世界点，遍历最多 61 个光；有贡献时向光源追踪 brush，无遮挡或只命中液体才加光。

Common 的加载协议等待 `32+4=36` 帧，但当前 C 配置实际是一轮 dilation、零轮 blur，仅第 32 帧后处理。这是保守等待与实际配置的差异。A 又要求至少经过 2.5 秒，`progress=min(iFrame/36,iTime/2.5)` 满足后才记录烘焙结束时间并启动世界时间。

**4. Brush 与 SDF 共享最近深度，求交器却不同。** 调度对应[异构求交模块的深度上界调度](../公共逻辑/异构求交模块的深度上界调度.md)，AABB 粗裁剪与命中记录可对照[解析射线基元求交与最近命中](../公共逻辑/解析射线基元求交与最近命中.md)。轴向 brush 用 slab 盒求交；非轴 brush 对每个平面计算 `t=-(dot(n,ro)+w)/dot(n,rd)`，再求 `t_enter=max(入射t)`、`t_leave=min(出射t)`。轴向和非轴向各 10 个 BVL 节点先裁候选。

世界命中先收紧 `result.t`，实体 marcher 最多 96 步；当 `SDF距离 < t×屏幕容差+0.015` 命中，或 `t>=result.t` 时停止。法线还额外调用 `map_entities()` 三次。取消世界深度上界会让墙后实体继续 march，并可能错误覆盖前景。

**5. GBuffer 四通道是跨 Pass 契约。** 法线经八面体映射后把两个 8-bit 分量压成 `y×256+x`；属性整数为 `props=(material<<3)|(axis<<1)|edge`。布局是 `R=压缩法线，G=光照，B=归一化深度，A=props`。前 32 帧 B 输出的是 lightmap 样本，D 以 `current.z<=0` 显示占位色。开火时 A 又从 B 反投影 24 个 GBuffer 深度，所以深度错误不只影响画面，还会破坏命中规则。

**6. C 用 RGBA 压缩四个逻辑行和累计统计。** 逻辑 `y` 的低两位选 RGBA，物理地址使用 `y>>2`，属于[多维状态纹理的线性化与分段寻址](../公共逻辑/多维状态纹理的线性化与分段寻址.md)的分段实例：

```text
权重 = floor(编码值)
亮度 = fract(编码值) * 2
新亮度 = (旧亮度*旧权重 + 样本亮度*样本权重) / max(旧权重+样本权重, 1)
新编码 = floor(总权重) + clamp(新亮度/2, 0, 1-1/1024)
```

负样本权重为 0。第 32 帧 dilation 只为零权重纹素填上下左右有效邻居；删除它会在 lightmap 图块边缘留下黑缝。若改用线性过滤读取编码纹理，整数权重和小数亮度会先混合，解码立即失真。

**7. 材质、粒子和光柱共享深度，却使用不同坐标。** 世界 brush 按主法线轴选 `yz/xz/xy`，液体增加时间正弦位移；SDF 实体做三平面采样，以 `abs(normal)` 归一化混合；天空使用压扁的观察方向和两层滚动纹理。LOD 由 `depth×2048×FOV比例/(分辨率×视线法线夹角)` 估算，再限制到 A 已生成的 mip。

光柱先用七平面把射线裁成凸区间，远端初值就是表面深度；固定 8 个蓝噪声抖动样本沿太阳方向投回窗格，乘窗格 mask、距离衰减、程序噪声和玩家胶囊/球遮挡。删掉 mask 仍有亮雾但失去彩窗形状；删掉深度裁剪则墙后光会穿到前景。D 的自反馈绑定当前是死通道，不能据元数据把它描述为时间累积。

**8. 运动模糊与文字属于呈现层。** Image 从当前深度重建世界点，用 A 的上一帧相机得到 `prevCoord`。低分辨率运动小于 4 像素、深度非正或传送当帧会提前返回；否则固定采 D 九次，快门比例为 `clamp((0.5/60)/iTimeDelta,0,1)`。D 把武器深度写为 `-1`，Image 对负深度样本给零权重，避免枪体拖影。

字体路径对应[着色器端字形寻址覆盖与排版](../公共逻辑/着色器端字形寻址覆盖与排版.md)：C 首帧从每字形两个 32-bit 整数解出 64 位 8×8 bitmap，烘焙到 64×56 图集；Image 再把固定文本四字符压进整数，按字符格取 coverage。删除字体烘焙只让 UI 文字消失，不改变三维渲染。

### 难点效果怎样形成

- **完整关卡来自数据压缩与运行时资源生成。** 轴向 brush 用压缩端点，非轴 brush 用 502 个平面，材质按每六个面压进整数；20 个材质、UI 和字体在启动阶段程序生成。删地图表会保留纹理但没有世界，删 atlas 则保留几何与光照却失去墙面材质。
- **稳定室内层次来自 32 帧 lightmap。** 八个 Hammersley 样本减少边缘走样，61 个光源通过 brush 遮挡形成阴影，C 的累计和 dilation 形成可采样缓存。把 C 替成常量 1 会得到 fullbright 场景，动态火球与枪口光无法恢复静态阴影。
- **第一人称可玩感来自物理与相机共同更新。** 摩擦、空气加速、重力、跳跃锁、两阶段滑动、上台阶、bob、roll、后坐力和自动俯仰都在 A。删除 `slide_move()` 会穿墙；只删 bob/roll 则碰撞仍正确，但运动观感变成普通自由相机。
- **异构几何正确遮挡靠共享深度。** brush 先给出上界，SDF 只走到该深度；武器也走实体 SDF，但用独立相机偏移与光照。让实体结果按调用顺序无条件覆盖，会让墙后的火焰和气球破坏最近表面。
- **复古纹理不完全闪烁，靠 mip 与量化协作。** 程序纹理保持粗像素，远处按深度和斜率选 mip，关闭过滤时再量化 lightmap、动态光和颜色。删 mip 会强化锐利感，但斜视砖墙和屋顶产生明显摩尔纹。
- **彩窗光柱是局部加色近似。** 它由七平面凸体、八样本、窗格 mask、噪声动画和玩家遮挡构成，不是通用多次散射。删程序密度后光柱静止均匀；删玩家遮挡后没有身体投影；删整层仍保留 lightmap 与窗户材质。
- **最终游戏感由 Image 包装。** 控制台按时间展开打字，HUD 读 A 的关卡槽，受伤层由火球和熔岩距离驱动，最后才做 gamma、抖动与 CRT。直接显示 D 可检查干净的线性场景，但会失去启动流程和交互反馈。

## 其他信息

### 可复用技巧

- 大型 Shadertoy 游戏可把资源生成、持久状态、几何/GBuffer、光照贴图、后处理 UI 分层到不同 pass。
- 传统 BSP/brush 思路可以转成 plane 数据和 ray tracing，在无模型数据下重建关卡。
- 程序 atlas/font/lightmap 能绕过外部纹理限制，但需要明确初始化、地址和过滤协议。
- Buffer 可以作为固定地址数据库，保存状态、历史、选项、性能统计和烘焙资源。
- 异构几何模块可以共享最近深度，而各自保留解析求交或 SDF march 的停止条件。

### 局限

- 这是 Quake tribute/recreation，版权和商用复用边界需要单独审查。
- 自动截图只覆盖启动区静态帧，不能证明菜单、战斗、skill hall、传送和 lightmap 收敛的全部状态。
- 碰撞只把完全水平顶面识别为可上台阶地面，源码明确指出 Normal hallway 斜坡与渲染几何并不完全匹配。
- Common 为 lightmap 后处理等待四帧，但 C 当前实际只做一次 dilation；修改配置必须同步审计启动协议。
- Buffer D 的自反馈通道存在于元数据却没有被当前源码读取。

### 当前代码阅读（旧版）

这是本库里最适合当“多 pass shader 工程课”的条目之一。源码要求 WebGL2，分为 Common、Buffer A、Buffer B、Buffer C、Buffer D 和 Image。它不是把一个 raymarch 场景拆成几个后处理 pass，而是把资源生成、输入状态、玩家物理、地图追踪、lightmap、材质映射、粒子、UI 和最终 present 都塞进 Shadertoy 的 buffer 体系。

Common 是全局定义层。这里能看到材质编号、atlas 尺寸、mipmap 布局、Quake 风格材质标志、液体/天空材质判断、投影和编码工具。`get_tile` 通过压缩整数解出 atlas tile 信息，说明作者把“资源表”也当作 shader 数据结构来维护。Common 后半还定义了大量状态结构和 pack/unpack 逻辑，让 buffer 像内存地址空间一样使用。

Buffer A 是持久状态和资源初始化层。文件开头直接写明它负责 procedural texture generation、mipmap generation、player input/physics、partial map data serialization 和 perf stats。这里有键盘映射、鼠标滤波、Quake 风格移动参数、跳跃、重力、地面摩擦、后坐力和菜单控制。`slide_move` 一类函数用 collision brush plane 做碰撞和滑动，解决玩家在台阶、斜面和墙面上的移动状态。它还会生成材质 atlas 和 mip chain，并把地图/状态写入固定地址。

Buffer B 是世界几何和 GBuffer/lightmap 层。它用来自 Quake 起始区的 brush 思路，把世界拆成 axial brush 和 non-axial brush，用压缩 plane / material / BVL 数据做 ray tracing。实体、武器和气球等不是传统 mesh，而是用 SDF/raymarch 或程序 primitive 表现。Buffer B 的输出不是最终颜色，而是 GBuffer、lightmap sample 和命中信息，供后面 pass 做材质和光照。

Buffer C 是 lightmap 与 UI 资源层。它会累积 lightmap sample、处理 padding / dilation / 编码，还会烘焙 font glyph 和部分 UI texture。这个 pass 说明 Shadertoy buffer 不只能做上一帧反馈，也能用来做“启动后逐帧生成的资源缓存”。

Buffer D 是场景材质和动态效果层。它读取 GBuffer，做 UV 映射、tile 采样、mipmap/LOD、动态光、粒子、传送门、火球轨迹、体积光柱、窗口投影和 debug view。许多典型游戏渲染问题都在这里出现：枪模型不能吃同样的 motion blur，液体/天空材质要特殊处理，粗糙像素风纹理要在锐利和过滤之间取舍。

Image pass 是最终 present 和 UI 层。它负责 loading console、id/Quake 风格文字、HUD、菜单、FPS graph、pain blend、motion blur、颜色校正和 CRT 效果。这里的 `iFrameRate`、字体缩放、分辨率适配和调试开关都说明它已经不只是“渲染一张图”，而是在维护一个完整可运行体验。

### 教学拆解

建议按七层阅读：

1. 先读文件头注释和 pass 职责。明确它是 Common + A/B/C/D + Image 的工程，不是一个长 `mainImage`。
2. 再读 Common 的材质和 atlas。理解作者如何把 tile、mipmap、材质标志和状态地址塞进常量表。
3. 再读 Buffer A 的输入与玩家状态。键盘、鼠标、菜单、时间暂停、`slide_move`、碰撞 brush 都在这里，适合学习“shader 如何保存游戏状态”。
4. 再读 Buffer B 的 world brush tracing。Quake 的关卡不是 SDF 地形，而是 plane/brush 数据；ray tracing brush 和 raymarch 实体是两套几何路径。
5. 再读 Buffer C 的 lightmap/font baking。这里学习 Shadertoy buffer 如何在运行时逐步生成可复用资源。
6. 再读 Buffer D 的材质和动态效果。材质采样、mipmap、粒子、体积光、传送门和 debug view 都集中在这一层。
7. 最后读 Image。控制台、HUD、菜单、motion blur 和 CRT 才是用户看到的体验包装。

练习时不要试图一次读完全源码。更有效的方式是先画出 pass 数据流，再单独追一个问题：例如“玩家位置怎么从输入变成相机矩阵”“一块墙面如何从 brush 命中变成 atlas 采样”“lightmap 如何累积到最终颜色”。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 复刻、致敬、完整 demo 与工程案例。辅助关联：Shader 内应用、小游戏、GUI 与文字系统、多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体。难度 5，定位：综合案例。

学习说明：

一个在 Shadertoy 中重建 Quake 起始区的完整 WebGL2 shader 工程。它用多 buffer 模拟小型游戏引擎：Common 提供资源表和状态编码，Buffer A 管理程序纹理、mipmap、输入、碰撞和玩家状态，Buffer B ray trace brush 世界并输出 GBuffer/lightmap，Buffer C 累积 lightmap 与字体/UI 资源，Buffer D 做材质采样、动态效果和体积光，Image pass 合成控制台、HUD、菜单、motion blur、CRT 和最终第一人称画面。

在学习地图里，它不适合当初学者第一个“游戏 shader”，而应作为工程上限案例：当单个 shader 已经需要资源管线、状态机、碰撞、渲染管线和 UI 体系时，多 pass 的职责边界比某个单独函数更重要。

学习要点：
- 大型 Shadertoy 游戏可把资源生成、持久状态、几何/GBuffer、光照贴图、后处理 UI 分层到不同 pass。
- 传统 BSP/brush 思路可以转成 plane 数据和 ray tracing，在无模型数据下重建关卡。
- 程序 atlas/font/lightmap 能绕过外部纹理限制，但需要大量编码和初始化状态。
- Buffer 可以被当作小型数据库：固定地址存状态、历史、选项、性能统计和烘焙资源。

练习方向：
- 第一阶段画 pass 数据流图。标出 Common 工具、Buffer A 资源/状态、Buffer B brush GBuffer、Buffer C lightmap/UI、Buffer D 材质/动态效果、Image present 的职责和读写关系。
- 第二阶段做最小 brush ray tracing。用几组 plane 定义一个房间，返回材质 ID、法线和命中距离，先理解它不是通用 SDF，而是 brush/plane 世界求交。
- 第三阶段建立 buffer 内存表。用固定地址保存玩家位置、菜单状态、选项、性能统计和历史输入，理解大型 Shadertoy 如何把纹理当作小型内存数据库。
- 第四阶段拆程序资源生成。单独实现 atlas、font、mipmap 或 lightmap 初始化，把“资源生成帧”和“正常渲染帧”区分开，避免把所有 pass 当成普通后期。
- 第五阶段拆玩家系统。把键盘/鼠标输入、`slide_move`、碰撞 brush 和视角更新独立成专题，和渲染 pass 分开理解。
- 第六阶段拆 present 层。单独分析控制台、HUD、菜单、FPS graph、motion blur、颜色量化和 CRT 包装，理解它为什么像一个小型游戏引擎。
- 第七阶段写学习路线。从教学角度拆成六个专题笔记：brush tracing、atlas/mipmap、lightmap baking、玩家碰撞、GBuffer present、HUD/console，不要求一次读完整工程。

### 学习拆解与前端展示补充

- 学习入口应是“Shadertoy 游戏引擎级工程”。这篇不能按单帧复刻画面学，必须把 Common、Buffer A/B/C/D、Image 的职责和数据流作为第一屏。
- 前端应提供 runtime 架构图：Common 资源/编码，Buffer A 程序 atlas/mipmap/玩家状态，Buffer B brush GBuffer，Buffer C lightmap/UI 资源，Buffer D 材质与动态效果，Image HUD/console/present。每个 pass 都应能单独预览。
- 调试图建议包括玩家状态内存表、brush 命中信息、GBuffer、lightmap 收敛、atlas tile、mipmap LOD、粒子/传送门 debug、console/HUD、motion blur 前后和 CRT 处理。
- 可交互参数建议包括固定输入回放、菜单/skill 状态跳转、debug view 切换、lightmap warm-up 帧数、motion blur 开关、HUD/console 开关和性能图。预览器应能自动推进启动流程，而不是只截一帧。
- 前端展示建议：详情页做“引擎总览 + pass debugger”，最终画面只是一个标签；默认先显示 pass 数据流和当前状态机阶段，避免用户把启动帧误判为普通截图。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：Top 200 复杂技术样本；虽然 `deep_status=reviewed_visual_and_code` 已有有效截图，但它同时包含 keyboard、五个 pass、lightmap/atlas 历史状态和大型程序资源生成，需要作为旗舰案例二次标注。
- Pass / 状态结构：Common 定义 atlas、GBuffer、lightmap sample、投影和编码工具；Buffer A 负责程序纹理/atlas mipmap、collision brush、`slide_move`、玩家状态、选项和性能统计；Buffer B 用轴对齐/非轴 brush 数据做 ray tracing 并输出 GBuffer/lightmap；Buffer C 累积 lightmap 和生成 UI texture/font；Buffer D 做 UV/texture mapping、粒子、传送门、动态效果和 GBuffer debug；Image 合成 console、HUD、motion blur、CRT 和最终 present。
- 资源判断：没有模型资源，也没有传统 Quake 贴图包；地图 brush、材质 atlas、UI 和字体大多编码/生成在 shader 中。唯一外部纹理是蓝噪声类 2D 辅助纹理，不是模型或美术贴图资产。
- 教学定位：Shadertoy 工程化旗舰案例，重点是多 pass 数据流、资源生成、玩家状态、brush tracing、lightmap 和 UI present 如何协作。
- 预览边界：截图已能显示启动区，但只是 introduction 起始阶段；战斗、菜单、不同 skill、传送门和 lightmap 收敛质量需要多帧/交互录制。
- 调试建议：拆成“Quake brush ray tracing”“程序 atlas/mipmap”“shader lightmap baking”“Quake 式碰撞和 `slide_move`”四个专题，并为 Web 查看器增加 Buffer B/C/D 调试视图入口。

### 质量审计记录

复查日期：2026-07-08

- 分类结论：归入“Shadertoy 游戏引擎工程 / Quake brush ray tracing / 程序资源生成 / lightmap baking / 玩家状态与 UI present”。它不是教程页，也不是外部模型资源展示；`Introduction` 是 Quake 关卡名语境，主分类应是游戏/交互工程。
- 源码证据：Common 的 `get_tile`、atlas/mipmap 常量、GBuffer pack/unpack、GameState/MenuState 地址定义说明它把 buffer 当内存布局使用。Buffer A 的文件头和实现覆盖程序纹理、mipmap、键盘/鼠标、`slide_move`、碰撞 brush、玩家状态和性能统计。
- 几何与资源证据：Buffer B 以 axial/non-axial brush 数据和 plane/material 表做 world ray tracing，输出 GBuffer/lightmap；Buffer C 累积 lightmap 并生成 UI/font 资源；Buffer D 用 atlas tile、LOD、动态光、粒子、传送门和 GBuffer debug 合成场景材质。这里没有传统 Quake 模型或贴图包。
- Present 层证据：Image pass 负责 console、id/Quake 风格文字、HUD、菜单、FPS graph、motion blur、颜色量化和 CRT 包装；本地样张能看到启动区、控制台文本和第一人称枪口，因此视觉证据有效。
- 教学拆法：教学手册里应把它作为“复杂 shader 工程化”章节的旗舰案例，拆成 pass 数据流图、资源生成、brush tracing、lightmap、玩家状态、UI present 六个小节，而不是要求读者一次读完整源码。
