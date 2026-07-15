# Procedural Swords

```yaml
id: slBXWc
name: Procedural Swords
author: SnoopethDuckDuck
source_url: https://www.shadertoy.com/view/slBXWc
local_folder: assets/love-top-1000/000140-slBXWc-Procedural_Swords
thumbnail: assets/love-top-1000/000140-slBXWc-Procedural_Swords/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_pixelart_generator
```

## 简介

Procedural Swords 是一个完整的像素剑生成管线。它把“形状生成”和“上色”拆开：Buffer A 负责剑刃/宝石几何，Buffer B 用 cellular automata 生成手柄，Buffer C 生成对称噪声纹理，Image pass 再按调色板组合成最终像素武器。适合学习程序化 2D sprite、像素艺术 mask、CA 形状清理和多 buffer 生成器架构。

## 视觉理解

Procedural Swords 是一个像素风武器生成器。缩略图中是一把居中的垂直像素剑，背景是棕色棋盘格；剑刃有白色高光和多级彩色渐变，护手和握柄有绿色/蓝色宝石感图案，整体接近 DawnBringer 调色板的像素艺术。

原始标签包括：procedural, generative, sword, pixelart, cool, weapon, dawnbringer。

原始描述线索：作者说明代码 fork 自另一个 shader，并提供了粗略解释文章和交互版 sword maker。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::反馈状态生命周期
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    帧号：整数，当前帧
    时间：标量，单位=秒
    日期秒数：标量，用于剑刃内部配色索引
    Buffer B 上一帧：采样器，RGBA 各通道均保存手柄类别值
输出
    最终颜色：RGBA，不透明像素剑或棋盘背景
核心数据
    代际编号：整数，floor(帧号/120)
    Buffer A：瞬时 Pass 产物，R=外轮廓，G=内部亮部编号，B=内部暗部编号
    Buffer B：帧间状态，类别值 0=背景、0.5=轮廓、1=实体
    Buffer C：瞬时 Pass 产物，RGBA=左右镜像材质噪声

Pass/模块依赖
    Common：按代际编号提供剑刃尺寸、手柄尺寸、随机索引与 reset=120
    Buffer A：当前帧无输入重算剑刃分区，写当前 Buffer A
    Buffer B：通道0读取自身上一帧，每帧推进一个手柄生成阶段并写回
    Buffer C：每帧重算镜像噪声；声明通道0绑定 Buffer B，但源码不采样
    Image：读取当前帧 A/B/C 的通道0并合成最终像素剑

顶层流程
Buffer A 当前帧
函数 f生成剑刃掩码(当前像素: 二维位置<Buffer A 像素空间>, 帧号: 整数) -> Buffer A<R=外轮廓,G=亮部编号,B=暗部编号,A=1>
    [1] 由 floor(帧号/120) 和固定种子确定半宽、高度、6种顶部之一
    局部坐标 = 像素坐标 - 剑刃尺寸
    外层、内描边、内部 = f矩形与菱形相交的三层离散掩码(局部坐标, 尺寸, 顶部类型)
    循环 i 从1到 由高度决定的条纹数-1: 叠加阶梯阴影编号
    Buffer A 当前帧 = (外层, 内部阴影编号, 内描边阴影编号, 1)

Buffer B 当前帧
函数 f更新手柄反馈(当前像素: 二维位置<Buffer B 像素空间>, 帧号: 整数, Buffer B 上一帧: 采样器) -> Buffer B 当前帧<类别状态>
    由 floor(帧号/120) 确定偶数宽高; 阶段 = 帧号 mod 120
    [2] 如果 阶段=0: 写入左右镜像随机二值噪声、中心杆与空边框
    否则读取上一帧B当前格及邻域
    如果 阶段1到4或6到9: f执行一次八邻域加权元胞更新()
    如果 阶段5: 重新随机化顶部4行
    如果 阶段10: 重新插入中心杆
    [3] 如果 阶段11到20: 依次生成0.5轮廓、清理内角/外角/对角暴露与孤立点
    如果 阶段119: 清零; 其他阶段保持上一帧值
    Buffer B 当前帧 = (手柄类别值, 同值, 同值, 同值)

Buffer C 当前帧
函数 f生成手柄材质(当前像素: 二维位置<Buffer C 像素空间>, 帧号: 整数) -> Buffer C<镜像噪声RGBA>
    镜像坐标.x = abs(像素坐标.x - 手柄宽/2)
    [4] 对4个频率层: 累加权重0.5、0.25、0.125、0.0625的simplex噪声并以固定矩阵升频
    Buffer C 当前帧 = 0.5 + 0.5 * 噪声和

Image 当前帧
函数 f合成像素剑(当前像素: 二维位置<像素空间>, 屏幕尺寸: 二维尺寸, 帧号: 整数, 时间, 日期秒数: 标量, 当前A, 当前B, 当前C: 采样器) -> 最终颜色<RGBA>
    [5] 由总高度算缩放和平移，用ceil映射到剑刃坐标与手柄坐标
    读取A的三类掩码、B的0/0.5/1类别、C的材质噪声
    由 floor(帧号/120) 选择手柄/内描边调色板，另由日期秒数偏移选择剑刃内部调色板
    把A的通道编号映射为外轮廓、亮色与暗色
    若 B=1: 用高频余弦(C)、纵向渐亮与左侧压暗映射手柄颜色
    否则若 B=0: 绘制滚动棋盘背景; 否则绘制深色手柄轮廓
    [6] 如果 A像素非黑则覆盖手柄，否则输出手柄或背景
```

### 逻辑梳理

一句话心智模型：用无状态剑刃掩码、跨帧收敛的手柄类别和独立镜像噪声分别生成结构数据，再由 Image 统一映射调色板并装配成像素剑。

1. **锁定一代参数。** Common 用 `floor(iFrame/120)` 产出代际编号，同一代内剑刃尺寸、手柄尺寸、顶部类型和主配色索引保持稳定。
2. **生成剑刃分区。** Buffer A 每帧从代际参数重算外轮廓、内部亮部和暗部编号，产出无需历史状态的三通道剑刃掩码。
3. **推进手柄形状。** Buffer B 从自身上一帧读取类别格，阶段0建立镜像随机初态，阶段1到9共执行8次元胞更新，产出逐步连通的手柄实体。
4. **清理并保持轮廓。** 阶段11到20依次写入0.5轮廓并清理角点和孤立点，阶段21到118保持稳定状态，阶段119清零以等待下一代。
5. **生成手柄材质。** Buffer C 按当前代叠加4层左右镜像 simplex 噪声，产出独立材质值；其绑定的 Buffer B 通道没有进入源码采样。
6. **映射像素与配色。** Image 用 `ceil` 将屏幕映射到低分辨率剑刃和手柄格，读取当前 A/B/C，并分别把离散分区、类别和噪声映射成调色板颜色。
7. **装配最终武器。** 非黑剑刃覆盖手柄，手柄实体、轮廓与棋盘背景按类别选择，整把剑再随 `cos(iTime)` 纵向摆动后输出不透明 RGBA。

### 关键算法

**1. 代际参数只每120帧变化。** `setDimGem` 由 hash 得到半宽 `3..6` 和至少两倍宽的高度；`setDimHandle` 得到偶数宽 `20..36`、偶数高 `28..50`。`randIndex` 也只使用 `floor(frame/reset)`，因此一代内顶部类型和主调色板不跳变。A 的 `hexagon` 实为长方形约束与菱形/斜切顶部约束的乘积，不是解析六边形 SDF；三次重复查询尺寸 `dim、dim-1、dim-2` 分出外轮廓、内描边和内部。

**2. B 的首帧明确构造反馈初态。** 复用[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)：阶段 0 用 `abs(width/2-x)` 作为随机输入，天然左右对称；顶部使用较低阈值增加横向护手概率，中段 6 到 12 行强制挖空，再以中心两列为 1 保证杆体。边缘两格被清零，给后续轮廓留空间。尺寸变化没有独立哨兵，完全依赖 `iFrame%120==0` 重置。

**3. CA 每次只读取上一帧并推进一次。** `CA` 读取8邻域，对上下左右赋权1.5、对角赋权1；实体且加权和小于4.5则死亡，背景且大于6则出生。运行阶段是 1..4 和 6..9，共8次；阶段5只重播顶部噪声。因为 B 自反馈，同一 Pass 内刚写的新邻居不可见，符合逐帧同步 CA，而不是片元执行顺序传播。

**4. 轮廓清理是固定10帧的离散形态学流水线。** 第11帧把邻接实体的0变成0.5；12..16连续5帧把内部角轮廓和被两轴包围的黑格转为1；17帧删仅有一个轴邻居的轮廓，18帧把暴露实体变0.5，19帧再删外角，20帧删孤点。21..118没有分支改值，直接写回旧值；119清零。因此“稳定结果”从阶段20持续到118。

**5. 三个 Buffer 的坐标协议在 Image 才汇合。** `sf=1.2*(2*gemHeight+handleHeight)/resolution.y`，源码却以 `ceil(sf*fragCoord+...)` 取源坐标，意味着屏幕分辨率越高时源格步进越小。A、B、C 都用 `texelFetch`，超出有效生成区依赖 Buffer 内容为零；Common 将初始尺寸设为500，是作者为尺寸缩小时残留问题采用的规避值。

**6. 覆盖顺序决定剑刃压住手柄。** A 的红通道 1 映射深外轮廓，红通道 0 且无绿蓝映射黑；绿/蓝通道的离散阴影编号分别查 `lightMap/darkMap`。B 的实体用 `v=0.5*(1-cos(pi*100*C))` 形成细密纹路，再做纵向和左侧明暗。最后只要 `col.x!=0` 就输出剑刃，否则输出手柄/背景；这会把纯红分量为0的合法剑刃颜色误判为空，但现有调色板都避开该边界。

### 难点效果怎样形成

像素剑的可读性来自“结构、拓扑清理、材质、配色”四层分开：A 提供硬边剑刃与高光编号，B 把镜像随机经8次 CA 和10帧轮廓规则收成护手/柄，C 只供左右对称纹理，Image 用离散调色板和覆盖顺序把它们装配成一件物体。背景棋盘和整剑上下摆动只是展示层，不参与生成。

删层验证：把 C 固定为0.5 后，剑刃、手柄轮廓、代际尺寸与调色板都保留，手柄内部的波纹材质退化为较均匀色块；跳过 B 的阶段11到20会保留 CA 得到的实体剪影，却失去稳定的0.5深色外轮廓并留下角点毛刺。删除阶段1到9的 CA、只保留初始噪声与后处理，则手柄仍左右对称且有中心杆，但护手会呈随机孔洞，难以形成连续武器轮廓。

## 其他信息

### 可复用技巧

- 程序化 sprite 可以先生成 mask 和分区通道，再最后统一调色。
- 对称武器/角色部件可以用 `abs(x-center)` 生成镜像随机数。
- Cellular automata 适合把随机噪声收敛成可读的像素风手柄/护手轮廓。
- 用 `0/0.5/1` 这类离散 mask 值区分背景、轮廓和实体，后续配色很方便。
- Image pass 用 `ceil` 映射屏幕坐标，可保持低分辨率像素艺术边缘。

### 局限

- 形状生成依赖 feedback buffer 和严格帧序；直接跳帧不会执行中间 CA 与清理阶段。
- Common 注释说明重置尺寸有 bug 倾向，当前通过大初始尺寸规避。
- 作者明确说明这是 fork 作品，并提供外部解释/交互版本链接；公开复用要追踪上游来源。
- 它生成的是单把垂直武器 sprite，不是通用道具系统；扩展盾牌或法杖需要重写 mask 逻辑。
- no external media dependency detected

### 原有代码阅读

代码结构为 Common + Buffer A + Buffer B + Buffer C + Image，复杂度 high。它不是渲染已有剑贴图，而是在多个 buffer 中分别生成宝石/剑刃 mask、手柄形状、手柄纹理噪声，最后在 Image pass 中组合、配色和绘制背景。

主要技术归类为：procedural pixel art generation、multi-buffer sprite pipeline、cellular automata shape generation、symmetric handle mask、gem/blade mask generation、palette mapping、mirrored noise material、DawnBringer-like pixel palette。

- GLSL 行数：520
- GLSL 字节数：16762
- 主要函数名：`setDimGem`, `setDimHandle`, `randIndex`, `hexagon`, `hexTop`, `stepHole`, `chooseN`, `CA`, `Cell`, `sumNeighbours`, `prodNeighbours`, `hasWhiteNeighbour`, `darkMap`, `lightMap`, `handleMap`, `noise`, `mainImage`

- bufferReads: 4
- textureSamples: 0
- loops: 1
- noiseMentions: 19
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer02.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | - | 0:4dXGR8 |
| Common | common | `common.glsl` | - | - |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer01.png | 0:XsXGR8 |
| Buffer C | buffer | `buffer_c.glsl` | 0:buffer /media/previz/buffer01.png | 0:4sXGR8 |

核心链路：

- Common 定义全局 seed `randStart`、每个 sprite 的生命周期 `reset=120`、宝石/剑刃尺寸 `setDimGem` 和手柄尺寸 `setDimHandle`。
- Buffer A 生成剑刃/宝石区域。`hexagon` 根据 top variant 生成点尖、斜切、方头等轮廓，输出通道含 outline、interior outline、interior。
- Buffer A 的 `stepHole` / `chooseN` 用分段条纹给内部区域生成像素高光/暗部层次。
- Buffer B 生成手柄 shape。初始化时用左右镜像的随机噪声，加中心 pole 和边界裁剪；随后多帧运行 cellular automata。
- Buffer B 后半段把空白邻近实心的像素变成 outline，清理内角/外角/孤立点，最终形成像素风护手和握柄 mask：`0` 背景、`0.5` outline、`1` 实体。
- Buffer C 生成左右镜像的 simplex/fbm 噪声，作为手柄实体内部的线条和材质变化。
- Image pass 计算屏幕到低分辨率像素 sprite 的坐标，用 `ceil` 保持像素块边缘；分别采样 Buffer A/B/C。
- `darkMap`、`lightMap`、`handleMap` 把 buffer 的离散值映射到蓝、红、绿、棕、灰、粉等调色板。
- Image 还用时间和 `randIndex` 为不同周期选择颜色组合，用棋盘格绘制背景，最后让宝石/剑刃覆盖手柄和背景。

### 教学拆解建议

- 可作为 procedural pixel art、multi-buffer generator、cellular automata sprite 的重点样本。
- AI 检索时适合用来回答“生成像素武器/道具”的需求，但应返回流程和结构，不直接复制 fork 源码。
- 前端预览应支持等待/跳到稳定帧，因为生成过程跨 120 帧。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：2D 形状函数、mask 与抗锯齿、多 Pass 管线、反馈 Buffer 与时间累积、Hash、随机、噪声与 fBM。难度 5，定位：参考样本。

学习说明：

Procedural Swords 是一个完整的像素剑生成管线。它把“形状生成”和“上色”拆开：Buffer A 负责剑刃/宝石几何，Buffer B 用 cellular automata 生成手柄，Buffer C 生成对称噪声纹理，Image pass 再按调色板组合成最终像素武器。适合学习程序化 2D sprite、像素艺术 mask、CA 形状清理和多 buffer 生成器架构。

学习要点：
- 程序化 sprite 可以先生成 mask 和分区通道，再最后统一调色。
- 对称武器/角色部件可以用 abs(x-center) 生成镜像随机数。
- Cellular automata 适合把随机噪声收敛成可读的像素风手柄/护手轮廓。
- 用 0/0.5/1 这类离散 mask 值区分背景、轮廓和实体，后续配色很方便。
- Buffer A/B/C 分别负责剑刃宝石、手柄形状、手柄材质，Image 才做调色组合，是很清楚的多 pass sprite 管线。
- 生成过程跨约 120 帧，学习和前端预览都要考虑 settle frame，而不是只截首帧。

练习方向：
- 第一阶段建立低分辨率像素网格。固定 sprite 尺寸和像素坐标，生成一把左右对称剑刃 mask，通道区分外轮廓、内轮廓、实体和宝石区域。先不要做平滑插值或高分辨率抗锯齿，保持像素硬边。
- 第二阶段拆剑刃规则。分别控制剑尖长度、刃宽、中心脊线、缺口、宝石孔和高光条，输出每个规则的 mask。这个练习让学习者理解程序 sprite 的可控性来自规则通道，而不是最终颜色。
- 第三阶段生成手柄初始噪声。用镜像随机得到护手、握柄和尾端的候选像素，显示 raw noise、对称约束和边界限制。左右对称应在随机阶段就满足，否则后续 CA 很难修正。
- 第四阶段运行 cellular automata。保存 0、1、2、4、8、16、120 帧状态，观察随机点如何收敛成可读护手轮廓，并记录孤立点、洞、细脖子和过度膨胀等常见问题。
- 第五阶段使用离散 mask 值。用 `0/0.5/1` 或更多离散值输出背景、轮廓、实体、暗面、高光和宝石层，并单独显示每层。离散通道是像素生成器的骨架，调色、描边和高光都应从这些通道派生。
- 第六阶段生成镜像材质 pass。为握柄、宝石和剑刃生成左右镜像的噪声纹理，比较对称噪声和非对称噪声的观感。材质噪声必须服务武器结构，否则会像随机脏图。
- 第七阶段在 Image pass 中调色。用 2 到 3 套调色板映射同一套 mask，测试钢铁、黄金、魔法、腐蚀、冰霜五种风格。换 palette 不应改变轮廓，这能验证“结构生成”和“美术配色”分离是否干净。
- 第八阶段处理生成帧序。记录等待 120 帧、手动 reset、固定 seed、随机 seed、首帧截图和稳定帧截图的差异。多 buffer sprite 生成器的预览重点是稳定结果，而不是首帧。
- 第九阶段扩展资产类型。把同一架构迁移到盾牌、法杖、匕首、药水瓶和徽章，评估哪些 pass 可复用、哪些 mask 规则必须重写。它是程序化 2D sprite pipeline，不是现成武器素材库。

### 学习拆解与前端展示补充

- 推荐学习定位：这是程序化像素武器生成器样本，适合放在 sprite mask、多 buffer 生成器和 cellular automata 之后学习。
- 前端分层建议：显示 Buffer A 剑刃/宝石 mask，Buffer B 手柄 CA 形状，Buffer C 镜像材质噪声，Image palette compose 和最终像素剑。
- 关键运行展示：首帧、CA 中间帧、120 帧稳定帧、不同 seed 和 reset 结果应并排展示，避免把生成过程误判成静态贴图。
- 参数扩展建议：剑尖、刃宽、宝石孔、护手形状、握柄长度、调色板和材质噪声都应形成可交互生成器控件。
- 前端展示建议：做成“Procedural Pixel Sword Pipeline 页”，用 mask 通道和调色板映射解释像素武器如何从多 pass 数据生成。

### 既有其他信息

### 可复用技巧

- 程序化 sprite 可以先生成 mask 和分区通道，再最后统一调色。
- 对称武器/角色部件可以用 `abs(x-center)` 生成镜像随机数。
- Cellular automata 适合把随机噪声收敛成可读的像素风手柄/护手轮廓。
- 用 `0/0.5/1` 这类离散 mask 值区分背景、轮廓和实体，后续配色很方便。
- Image pass 用 `ceil` 映射屏幕坐标，可保持低分辨率像素艺术边缘。

### 局限

- 形状生成跨 120 帧完成，依赖 feedback buffer 和帧序；直接跳帧可能看不到稳定最终剑。
- Common 注释说明重置尺寸有 bug 倾向，当前通过大初始尺寸规避。
- 作者明确说明这是 fork 作品，并提供外部解释/交互版本链接；公开复用要追踪上游来源。
- 它生成的是单把垂直武器 sprite，不是通用道具系统；想扩展盾牌/法杖需要重写 mask 逻辑。
- no external media dependency detected

### 二次复查记录

Procedural Swords 应放在“程序化 2D sprite 生成器 / 像素艺术 mask 管线”的分支。它和多数 3D shader 完全不同：重点不是光照或 raymarch，而是如何把一个低分辨率武器 sprite 拆成多个可组合的离散通道。

Buffer A 生成剑刃和宝石。`hexagon` 与尺寸参数决定剑尖、斜切、方头等轮廓，输出通道区分外轮廓、内轮廓和实体；`stepHole/chooseN` 进一步生成条纹式高光与暗部。Buffer B 生成手柄/护手：先用镜像随机噪声初始化，再多帧运行 cellular automata，并清理孤立点、内外角和 outline。Buffer C 生成左右镜像的噪声纹理，专门服务手柄内部材质。

Image pass 才负责“像素艺术”观感：屏幕坐标被映射到低分辨率 sprite 网格，并用 `ceil` 保持硬边；`darkMap/lightMap/handleMap` 将离散 mask 值映射到不同调色板。这个设计非常适合教学“先做结构 mask，最后统一配色”的 2D 程序生成策略。

复刻时可以不碰完整 fork 源码，而是学习架构：mask pass、CA shape pass、noise material pass、palette compose pass。把剑换成盾牌、徽章或道具时，保留 pass 分工，重写 mask 规则即可。

### 质量审计记录

审计结论：这是完整的程序化像素武器 sprite 生成管线，适合放在 systems.shader-app-game-ui / procedural pixel art generator 节点。作者说明它是 fork 作品，因此公开复用时需要追踪上游来源；知识库中应以架构分析为主。

教学拆解应按 pass 分工讲：Common 固定 seed、生命周期和尺寸；Buffer A 生成剑刃/宝石 mask 与高光暗部分区；Buffer B 用镜像随机初始化和 cellular automata 生成护手/握柄轮廓，再清理 outline、孤立点和角；Buffer C 生成镜像噪声作为手柄材质；Image pass 把低分辨率 sprite 坐标离散化，并用 `darkMap/lightMap/handleMap` 做调色板映射。核心方法是“先 mask，后调色”，不是直接画最终图。

质量边界：生成跨约 120 帧，依赖 feedback 帧序；它只覆盖单把垂直剑，扩展到盾牌、法杖或通用道具需要重写 mask 规则。手册中应把它作为多 buffer sprite pipeline 的例子，而不是武器素材库。
