# No Man's Starfield

```yaml
id: MtcGDf
name: No Man's Starfield
author: marian42
source_url: https://www.shadertoy.com/view/MtcGDf
local_folder: assets/love-top-1000/000144-MtcGDf-No_Man_s_Starfield
thumbnail: assets/love-top-1000/000144-MtcGDf-No_Man_s_Starfield/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_mit_component
```

## 简介

No Man's Starfield 是一个程序化星图飞行 shader。它先生成可平铺噪声纹理，再沿视线遍历 3D chunk grid，用噪声和 hash 决定每个 chunk 是否含星星或黑洞，并以解析方式绘制星核、辉光、黑洞扭曲和星云背景。知识库中适合作为“体素格遍历式星场”“No Man's Sky 风格银河地图”“procedural nebula/star distribution”的参考。

## 视觉理解

本地缩略图是 No Man's Sky 风格的星图飞行：深蓝背景、稀疏星云噪声和大量按网格/星团分布的亮星点，其中部分星点带十字/蝶形辉光，也有概率黑洞扰动。它应归入 procedural starfield、chunk traversal、galactic map、nebula background，而不是云、火焰或抽象纹理。

原始标签包括：noise, perlin, star, space, galaxy, stars, nebula, starfield。

原始描述线索：Flight through a starfield inspired by the galactic map in No Man's Sky。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::多频信号叠加
引用 公共逻辑::固定深度层程序场累积

函数 f更新噪声缓存(像素, 上一帧BufferA):
    历史值 = f读取上一帧同像素
    [1] 如果 历史值.g == 当前宽度: 原样写入当前BufferA
    否则:
        噪声值 = f叠加6频可平铺Simplex噪声(像素UV)
        当前BufferA = (噪声值, 当前宽度, 噪声值, 1)

函数 f遍历星场(像素, 当前BufferA):
    f由固定飞行方向、时间和像素生成全局位置与射线
    f把全局位置拆成整数chunk和chunk内局部坐标
    累计前景 = 透明黑
    [2] 对 遍历号 从 0 到 199:
        f计算射线到下一X/Y/Z单位格面的最小距离
        f推进到格面并更新chunk编号与局部坐标
        [3] 星存在 = f用当前BufferA做最多2次星团密度查询(chunk)
        如果 星存在:
            f由chunk哈希生成确定星心，计算射线到星心最近距离
            如果 命中星核: f合成星体颜色并停止
            否则如果 进入星晕: f合成角向辉光并继续
        否则如果 f哈希判定为黑洞:
            如果 命中黑核: f合成黑色遮挡并停止
            否则如果 距黑洞小于0.5: f弯折射线方向
        [4] 如果 chunk相对起点的欧氏长度 > 60: 停止
    [5] 如果 累计alpha < 1: f在5个固定Z平面采样星云并合成到前景后方
    返回 累计颜色

函数 f主图像(像素):
    BufferA = f更新噪声缓存(像素, 上一帧BufferA)
    Image = f遍历星场(像素, 当前BufferA)
    输出 Image
```

### 逻辑梳理

1. Buffer A 与 Image 构成两 Pass。Buffer A 每帧先读取自身上一帧；标记有效时只是复制，失效时才生成平铺噪声。随后 Image 读取本帧 A 的红通道作为星团与星云密度。
2. 初始化标记只把当前宽度写入 G 通道并只比较宽度；因此首次运行或宽度变化会重建，单独改变高度但保持宽度不会使缓存失效。它是确定性初始化缓存，不是样本平均或动画反馈。
3. Image 的相机沿近似 +Z 方向以每秒 8 个单位飞行。世界位置拆成整数 chunk 与 `[0,1]³`局部坐标，`move()`选择最近格面，`moveInsideBox()`跨进相邻 chunk，形成前到后的 3D DDA 式遍历。
4. 每个 chunk 先最多两次采样 Buffer A 判断星团密度；星存在时不会再测试黑洞。星心由 chunk 坐标哈希确定，射线到星心的最近距离区分核心、辉光和未命中。
5. 遍历最多 200 格；命中星核或黑洞核心立即停止，chunk 相对位移长度超过 60 也停止。源码中的 `currentDistance > DRAW_DISTANCE && false`分支永远不执行，所以真实距离退出只来自后面的 chunk 位移判断。
6. 黑洞不是物理求交：小于核心半径一半时合成黑色并停止，小于 0.5 时按反距离弯折 `rayDirection`。弯折后 `directionSign/directionBound`没有重算，强扭曲导致方向分量换号时，DDA 边界状态可能失配。
7. 前景未满时，`getNebulaColor()`固定采样 5 个 Z 平面，用剩余 `spaceLeft`逐层加色；它读取同一平铺噪声并按平面深度改变色相，最后作为远景合成。

### 关键算法

**1. Buffer A 用宽度标记缓存六频平铺噪声。** 初始化时固定 6 个 octave，频率从 8 开始逐次翻倍、振幅按 `2^-octave`衰减；每次 `tilingNoise()`为补 X/Y 接缝调用 4 次 3D simplex，因此每个重建 texel 共 24 次 `snoise()`。对应公共逻辑[多频信号叠加](../公共逻辑/多频信号叠加.md)。缓存命中后只做一次上一帧纹理复制，边界是高度变化和噪声实现变化都不会触发失效。

**2. 单位网格遍历按下一格面精确推进。** `move()`计算三个轴到边界的参数距离并取最小值，`moveInsideBox()`按 X、Y、Z 优先级把局部坐标折回 `[0,1]`并更新整数 chunk。输入为当前位置、射线和预计算方向边界，输出为下一个被访问格；固定上限 200，另以 chunk 位移长度 60 截止。它不是固定步长密度 raymarch，空格不会被重复细分采样。

**3. chunk 坐标同时决定存在性与对象参数。** `hasStar()`最多取 2 次平铺噪声且都需大于 0.775，形成聚簇分布；若无星，`hasBlackHole()`用哈希与 0.9995 阈值插入稀有事件。星位置和颜色种子也只依赖 chunk，所以飞行时同一格稳定。`getStarPosition()`含 chunk 分量互除，当前轨迹远离零坐标，但把模板迁移到过原点场景时要防除零。

**4. 星体与黑洞由解析最近距离绘制。** `getStarToRayVector()`投影星心到当前射线，返回垂向最近向量；距离小于 `0.6×0.14`进入星核并停止，小于 0.6 则按角度生成十字/蝶形 alpha 辉光后继续遍历。近于 20 单位的核心最多额外采样一次噪声调色，远处直接白色。黑洞核心只做黑 alpha，外围只改射线方向，不计算吸积盘、视界或相对论频移。

**5. 星云是五个固定平面上的程序场合成。** 对应公共逻辑[固定深度层程序场累积](../公共逻辑/固定深度层程序场累积.md)。循环 `i=0..4`固定执行 5 次 Buffer A 采样，首尾层按当前 Z 小数位置淡入淡出，中间层全权重；`spaceLeft`按 `value*2`递减，提供经验遮挡但不是步长相关 Beer-Lambert 透射。`rayDirection.z`作为平面求交分母，当前前向相机保证远离零，侧视复用时需保护。

### 难点效果怎样形成

- **星团分布层：** 六频平铺噪声经过两次阈值查询，把均匀随机格变成有空洞、有聚集的银河地图式星群。
- **空间运动层：** chunk DDA让星体在真实三维格中稳定出现并产生视差，时间只移动相机，不重新抽取对象。
- **星体层：** 核心用近似球面位置调色，外圈按射线最近距离和角度函数生成尖锐辉光；近处有暖色变化，远处渐白。
- **特殊事件层：** 极低概率黑洞格吸黑中心并弯折后续射线，使远处星和星云发生局部扭曲。
- **背景层：** 五个随 Z 推进的彩色噪声平面填充空隙，剩余透明度保证星体处于星云之前。
- **删层验证：** 删除 `getNebulaColor()`并以黑色背景替代，chunk 星体、辉光和黑洞事件仍正常，但大尺度蓝色云带消失；保留星云而让 `hasStar()`恒为 false，则飞行背景和偶发黑洞仍在，密集星点与十字辉光全部消失，证明对象遍历与固定层背景是两套独立系统。

## 其他信息

### 可复用技巧

- 大规模星场不必真实生成数组；用 chunk 坐标 + hash/noise 即可按需决定是否存在星点。
- Ray 在 unit grid 中逐格前进，比固定步长采样更适合稀疏星场。
- 星点可以解析绘制：ray 到星心距离决定核心/辉光，避免真实 sphere raymarch。
- 可平铺噪声 atlas 既能控制星团密度，也能生成星云层。
- 黑洞可以作为少量特殊 chunk，直接修改 rayDirection 来制造引力透镜感。

### 局限

- 星体是解析 billboard/glow 表达，不是真正的 3D 天体材质。
- chunk traversal 上限 200 次，DRAW_DISTANCE 和阈值直接影响性能与星密度。
- Buffer A 的 simplex noise 是 MIT 组件；整体 shader 复用时仍应保留来源说明并核对作者许可。

+### 历史教学拆解建议

- 录制飞行过程，确认星团密度、黑洞扭曲和星云背景在运动中稳定。
- 画出 ray chunk traversal 的流程，作为稀疏程序星场教程。
- 如果后续做星图生成，应把 `hasStar` 阈值、cluster scale 和 draw distance 暴露为可调参数。

### 历史学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：体素、网格遍历与离散空间、Hash、随机、噪声与 fBM、多 Pass 管线、反馈 Buffer 与时间累积。难度 4，定位：核心样本。

学习说明：

No Man's Starfield 是一个程序化星图飞行 shader。它先生成可平铺噪声纹理，再沿视线遍历 3D chunk grid，用噪声和 hash 决定每个 chunk 是否含星星或黑洞，并以解析方式绘制星核、辉光、黑洞扭曲和星云背景。知识库中适合作为“体素格遍历式星场”“No Man's Sky 风格银河地图”“procedural nebula/star distribution”的参考。

学习要点：
- 大规模星场不必真实生成数组；用 chunk 坐标 + hash/noise 即可按需决定是否存在星点。
- Ray 在 unit grid 中逐格前进，比固定步长采样更适合稀疏星场。
- 星点可以解析绘制：ray 到星心距离决定核心/辉光，避免真实 sphere raymarch。
- 可平铺噪声 atlas 既能控制星团密度，也能生成星云层。
- 黑洞只是稀有特殊 chunk，对 rayDirection 做视觉扰动；这类“特殊对象概率插入”适合扩展星场事件。
- Buffer A 的可平铺 noise atlas 是星团密度和星云连续性的基础，不只是背景装饰。

练习方向：
- 第一阶段先实现 3D unit chunk traversal。把射线经过的格子编号、进入面、离开距离、深度顺序和 traversal 次数用颜色显示；先理解稀疏星场是逐格访问。
- 第二阶段用 chunk hash 生成稳定星点。根据 chunk 坐标决定是否有星、星心位置、颜色和亮度，确认相机移动时同一格星点不会闪烁或重抽。
- 第三阶段解析绘制星核和 glow。用 ray 到星心的最近距离画核心、十字/蝶形辉光和色散边，不做真实球体 raymarch；分别调核心半径、glow 半径和亮度曲线。
- 第四阶段生成可平铺 noise atlas。Buffer A 生成 tileable noise，用它控制星团密度和星云层；比较均匀随机、星团分布和过强重复痕迹。
- 第五阶段插入特殊对象。给少量 chunk 标记黑洞，只做 ray direction 扰动、吸黑核心和局部背景扭曲；和物理黑洞的透镜、吸积盘、遮挡差距分开说明。
- 第六阶段做飞行稳定性测试。暴露 `hasStar` 阈值、cluster scale、draw distance、最大 traversal 次数、相机速度，录制飞行过程检查星场密度、黑洞事件和星云背景稳定性。
- 第七阶段做稀疏对象模板迁移。把星点换成太空尘、信标、矿点或航道标记，保留 chunk traversal + hash existence + analytic draw 的结构。
- 最后把它作为稀疏空间对象按需生成案例：大规模数组不需要真实存储，chunk 坐标和 hash/noise 就能稳定生成星场。

### 历史学习拆解与前端展示补充

- 推荐学习定位：这是稀疏空间对象按需生成样本，适合放在 hash、3D grid traversal 和星云背景之后学习。
- 前端分层建议：显示 Buffer A 可平铺噪声、chunk traversal 路径、hasStar/hasBlackHole 判定、星核/glow 解析绘制、黑洞扰动和星云背景。
- 核心对照：固定步长体积采样、真实星体数组、chunk hash 按需生成三种方式应对比，说明本例为什么适合大范围星图。
- 参数面板建议：星密度阈值、cluster scale、draw distance、最大 traversal 次数、glow 半径和黑洞概率都应可调。
- 前端展示建议：做成“No Man's Starfield 稀疏生成页”，预览旁显示当前 ray 穿过的 chunk 列表和命中对象类型。

+### 二次复查记录

这条适合放入“稀疏空间按需生成”的学习节点。它没有预先生成星星数组，而是把宇宙拆成 unit chunk grid，视线在网格中逐格前进。`hasStar(chunk)` 和 `hasBlackHole(chunk)` 用 chunk 坐标、hash 和 Buffer A 里的平铺噪声决定当前格是否有对象；`getStarPosition` 再在格内给星点一个确定位置。这样星场可以无限延展，但每一帧只检查射线穿过的有限 chunk。

Buffer A 负责一个可平铺 noise atlas，既能控制星团密度，也能给星云背景提供连续层次。Image pass 的关键不是 raymarch SDF，而是 voxel traversal：`move` 找下一个格边界，`moveInsideBox` 更新 chunk 坐标，最多遍历 200 个格。星体本身是解析 billboard/glow：通过 ray 到星心的最近距离决定星核和十字/蝶形辉光；黑洞则是少量特殊 chunk，对 rayDirection 做扰动或吸黑核心。

它的教学亮点是“稀疏对象场景不用每步采样密度场”。如果要做银河地图、航行星场、粒子云、太空背景，这种 chunk + hash/noise 的按需生成比维护大数组更适合 shader。边界是星星不是真实 3D 天体，黑洞是视觉扭曲近似，密度和性能受 traversal 上限、阈值和噪声尺度强烈控制。Buffer A 的 simplex noise 组件有 MIT 来源，复用要保留来源说明。

### 质量审计记录

审计结论：这是稀疏星场的 chunk traversal 与按需生成案例，Buffer A 含 MIT simplex noise 组件。它应放在“稀疏空间对象如何按需生成”的学习节点，而不是普通星空背景图案。

教学拆解应以 3D unit chunk grid 为主：Buffer A 生成可平铺 noise atlas；Image 中视线通过 `move/moveInsideBox` 逐格穿越，`hasStar/hasBlackHole` 由 chunk 坐标、hash 和噪声决定对象是否存在，`getStarPosition` 给出确定星点位置，ray 到星心最近距离决定星核和辉光。黑洞只是特殊 chunk，对 rayDirection 做视觉扰动。

质量边界：星体是解析 billboard/glow，不是真实 3D 天体；黑洞和星云都是视觉近似，密度与性能受 traversal 上限和阈值控制。手册中应把它作为银河地图、航行星场、稀疏对象场景的程序生成模板。
