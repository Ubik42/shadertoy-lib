# Squishy balls

```yaml
id: ltjBzK
name: Squishy balls
author: nimitz
source_url: https://www.shadertoy.com/view/ltjBzK
local_folder: assets/love-top-1000/000139-ltjBzK-Squishy_balls
thumbnail: assets/love-top-1000/000139-ltjBzK-Squishy_balls/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_cc_by_nc_sa
```

## 简介

Squishy balls 是一个把简化物理状态写进 feedback buffer，再用 SDF 变形渲染软球碰撞的 shader。它的价值不只是“几个球在盒子里动”，而是展示了 Shadertoy 中如何用纹理像素保存对象状态，并把状态反馈给下一帧的几何生成。视觉上适合索引为软体球、挤压变形、透明容器、程序物理；算法上适合作为 feedback simulation + raymarch rendering 的紧凑案例。

## 视觉理解

本地缩略图展示的是透明立方体容器中的几颗彩色软球，球体互相挤压、变形，并在容器边界内运动。它不是太空题材；“moon-like gravity”只是作者对物理运动的描述。更准确的分类是 deformable SDF balls、inverse metaballs、feedback physics、contained glass box、PBR material demo。

原始标签包括：sdf, deformation, physics, pbr。

原始描述线索：aka Inverse metaball (Featuring moon-like gravity)。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::固定纹素结构化反馈状态表
引用 公共逻辑::反馈状态生命周期

输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素，状态表有效地址要求宽度至少 6、高度至少 2
    帧号：整数帧序号
    时间：标量，单位=秒，仅用于相机自动旋转
    鼠标：二维位置，像素空间
    Buffer A 历史纹理：上一帧五球状态，nearest + clamp

输出
    Buffer A 当前帧：前两行状态；(x=1..5,y=0)=位置半径，(x=1..5,y=1)=速度
    最终颜色：RGBA，经过经验 gamma 与暗角的显示颜色，alpha=1

核心数据
    五球位置半径：五条记录；xyz=世界空间位置，w=世界单位半径，Buffer A 跨帧读写
    五球速度：五条三维向量，世界单位/帧，Buffer A 跨帧读写
    变形场距离：近似带符号标量，世界单位；平滑组合与盒边处理后不是严格 SDF
    材质编号：全局浮点副作用，值域 0..4，可能被法线/AO/阴影的后续场查询覆盖

Pass/模块依赖
    Buffer A 当前帧 <- Buffer A 上一帧；只保留 y<2 的写入，其他行 discard
    Image 当前帧 <- Buffer A 当前帧；不向物理反馈

顶层流程
    对 Buffer A 中 y<2 的每个像素并行：
        五球位置半径、五球速度 = 从 Buffer A 上一帧固定地址 x=1..5 读取
        [1] 若 帧号 mod 1800 == 20，则用固定位置半径和散列速度覆盖五球状态
        当前槽编号 = int(当前像素.x)
        当前球状态, 其他球数组 = f按槽号拆分五球状态(当前槽编号)
        注意：有效槽只写入 4 个其他球，但数组长度为 5；后续固定读取未初始化的第 5 项
        [2] 障碍距离, 排斥法线 = f估计其他球与内盒障碍(当前位置, 其他球数组)
        当前速度 += 0.0025 * 排斥法线 * exp(-8 * 障碍距离 + 1.75)
        当前速度 *= 0.994 + 0.006 * clamp(1.5 * abs(障碍距离), 0, 1)
        [3] 当前速度.y -= 0.0001；当前速度各分量钳制到 [-0.5, 0.5]
        当前位置 += 当前速度
        若当前像素.y < 1，则写位置半径，否则写速度

    画面坐标、相机起点、单位观察方向 = f按鼠标与时间建立旋转相机(当前像素, 屏幕尺寸)
    [4] 场查询函数 = f由五球状态构造反向融合距离(Buffer A 当前帧, 内盒半径=2.2)
    [5] 球命中距离 = f沿射线步进近似变形场(相机起点, 观察方向, 最多100步, 命中阈值=0.001, 最远=10)
    颜色 = f计算方向相关背景(观察方向)
    若球命中距离 < 10：
        命中点 = 相机起点 + 球命中距离 * 观察方向
        法线 = 以 0.005 世界单位四面体差分执行 4 次场查询
        [6] 颜色 = f着色球体并计算遮蔽阴影(命中点, 观察方向, 法线, 5点AO, 最多20步阴影)
    [7] 盒交区间 = f解析求交透明立方体(相机起点, 观察方向, 半径=2.2)
    若盒远面或近面位于球命中之前，则分别叠加盒边透明度与两层三角噪声
    颜色 = clamp、经验 gamma、暗角，并乘每 1800 帧重置窗口的淡入淡出
    写 Image = (颜色, 1)
```

### 逻辑梳理

一句话心智模型：先在十个反馈纹素里推进五个球心，再把这些球心组合成会互相切压的近似距离场，最后用射线步进渲染软球并解析叠加透明盒。

1. **读取并周期重置球状态。** Buffer A 每个有效写入槽都从上一帧固定地址读取五个位置半径和五个速度；每 1800 帧只有余数为 20 的一帧改写为固定球位与散列初速度。前 20 帧依赖宿主提供的旧值或清零值，Image 用黑场过渡弱化这段未建立状态。
2. **从近似障碍场取得排斥方向。** 当前球把其余球和内盒边界合成障碍距离，再以四次偏移查询估计法线；距离越负，指数排斥越强。有效球实际只填入四个其他球，函数却遍历五项，因此未初始化数组项可能产生额外障碍或 NaN。
3. **以固定帧步推进球心。** 上一步的排斥增量进入速度，随后施加接触附近阻尼、每帧固定重力和分量限速，最后直接加到世界空间位置。新位置与速度写回两行反馈纹理，供下一帧物理和本帧 Image 消费；这是一套视觉动力学，不含质量、冲量或真实时间步。
4. **把五球改造成挤压距离场。** Image 每次查询都读取当前五球，对每个主球用其他球的负距离做平滑最大组合，再在五个结果中取最小并与内盒空间相交。输出场让接近区域看似被切压，但平滑混合后不再是严格距离，材质编号还通过全局副作用记录当前最小球。
5. **沿观察射线寻找表面。** 相机提供世界空间起点与单位方向，步进器最多查询 100 次，以 `abs(步长)<0.001`、累计距离大于 10 或预算耗尽停止；步长允许为负，所以场内起步可能后退。命中距离交给表面着色，未命中则保留方向背景。
6. **用重复场查询塑造接触感。** 命中后以 4 次查询估计法线、5 次查询估计 AO，并以最多 20 步软阴影补充遮挡；这些查询都会重新采样五球状态。法线等查询会覆盖全局材质编号，因此最终球色不保证来自主命中那一次查询。
7. **独立叠加容器与展示处理。** 透明盒不参与主步进，而是解析求出近远交点，只在盒面位于球之前时混合边缘和两层三角噪声。gamma、暗角和围绕重置时刻的淡变随后闭合最终画面，且都不会反馈到 Buffer A 的球体运动。

### 关键算法

**1. 五球两行状态 schema 与周期重置。** 复用[固定纹素结构化反馈状态表](../公共逻辑/固定纹素结构化反馈状态表.md)和[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)。A 每个前两行像素都先以 nearest 采样 5 个位置和 5 个速度，共 10 次；真正有效地址是 `(1..5,0..1)`。重置严格在周期第 20 帧，位置半径固定，速度由 `hash3(iFrame+k)` 乘 0.04/0.06。x=0 或 x>=6 的前两行仍执行并写值，但没有消费者，不能误写成 Buffer 只计算 10 个纹素。

**2. 指数隐式排斥。** 物理 `map` 取其他球 SDF 与 `(-sbox)^3` 的最小值；四面体差分法线调用 4 次 map，中心距离再调用 1 次。排斥幅度随 `exp(-8*dst+1.75)` 增长，重叠负距离会指数放大，最后依靠速度分量夹到 ±0.5。阻尼从接触附近 0.994 线性回到远处 1，重力每帧固定减 0.0001。它没有质量、冲量守恒、时间步或体积约束，只是视觉动力学。

**3. 未初始化“其他球”槽。** 对有效球，拆分循环只把其余 4 球写入 `sp2[0..3]`，但 `map` 固定遍历 `sp2[0..4]`；第五项没有初始化。法线与距离因此会读取未定义 `vec4`，不同驱动可能出现额外障碍、NaN 或看似正常的零值。移植时应把 map 的数量改为 4 或显式设置哨兵远球，这是本例最重要的实现边界。

**4. inverse-metaball 距离组合。** 每次 Image `map` 先固定读取 5 个位置半径，然后对 5 个主球各与其余 4 球执行 `mix(smax(dm,-d[i]),dm,0.6)`，共 20 次平滑最大组合，再取五者最小。负的其他球距离会从主球中平滑切出重叠区域，形成相互压扁而非普通 smooth union；最后与盒 SDF 做 `smax` 把几何限制在容器内。该混合不是严格距离，raymarch 可能欠稳。

**5. 步进停止与真实成本。** `march` 最多 100 次，以 `abs(h)<0.001` 命中、累计距离 `>10` 越界或预算耗尽停止；步长可为负，起点落进场内时距离可能后退。一次 map 有 5 次状态采样，所以仅主步进最坏 500 次；命中后的法线 4、AO 5、阴影最多 20 次 map 再增加最多 145 次，合计上限约 645 次状态读取/像素，球数扩展还会让场组合近似二次增长。

**6. 法线材质副作用、AO 与阴影。** `map` 通过全局 `matid` 记录当前最小球；主步进结束后，法线的 4 次 map 又会覆盖它，随后 albedo 才读取材质编号，所以颜色可能来自最后一次法线偏移查询而非主命中。AO 固定 5 点，软阴影最多 20 步并以 `h<0.001` 或 `t>5` 提前结束。删除 AO/阴影仍保留挤压轮廓和球色，但接触深度明显变平。

**7. 解析透明盒和周期遮罩。** `iBox` 一次求出半径 2.2 盒的进入/离开距离，只在相应盒面早于球命中时叠加边缘 alpha；每个盒面调用两轮 `triNoise3d` 形成玻璃纹理。末尾两条反向 `smoothstep` 围绕每 1800 帧的重置做黑场过渡，解释了为何前 20 帧未建立状态通常不可见。删掉盒叠加，软球物理和 SDF 变形完整保留，只失去透明容器边缘与玻璃噪声。

### 难点效果怎样形成

“软”不是由弹簧网格产生：Buffer A 的指数排斥让球心避免深穿透，Image 的负距离 smooth-max 切割让表面在接近处先视觉压扁；AO/阴影强调接触，透明解析盒提供封闭空间，周期淡变隐藏硬重置。物理位置层与几何变形层相互独立，因此可以有稳定球心运动，却仍因非严格距离组合得到柔软外形。

删层验证：把 Image 的内层 `smax(dm,-d[i])` 删除并直接取五球 SDF 的最小值，Buffer A 的碰撞、重力和容器约束仍运行，球会保持移动和分离，但渲染退化为可互相接近的普通硬球；保留变形、删除 Buffer A 排斥项，球心会在重力下更深重叠，inverse-metaball 切割随之变得尖锐甚至断裂。只移除解析盒叠加不会改变任何状态。

## 其他信息

### 可复用技巧

- 用 buffer 的少量像素保存对象状态，适合 Shadertoy 这类没有结构化 uniform 数组更新能力的环境。
- 物理和渲染拆 pass：Buffer A 只管位置/速度，Image 只管距离场和材质，职责清楚。
- 用 `smax(dm, -d[i])` 这类 smooth maximum 组合方式制造球体之间互相压扁/排斥的“反向 metaball”外形。
- 简单指数排斥 + 摩擦 + 重力就能产生有生命感的软体运动，不一定需要完整刚体/软体求解器。
- 外层玻璃盒可以用解析 box intersection 单独处理，不必并入主 SDF 造成材质逻辑混乱。

### 局限

- 作者注释说明 deformable 版本会带来多项式级 SDF 计算增长；球数量扩大后会很快变慢。
- 物理是视觉近似，不是严格体积守恒或稳定软体模拟。
- License 为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported，工程复用时要注意非商业和相同方式共享限制。

### 当前代码阅读

代码结构为 self-feedback buffer + image，复杂度为 medium。`Buffer A` 在前两行像小型状态纹理一样保存 5 个球的位置和速度，`Image` 读取这些状态后做 deformable SDF/raymarch 渲染。

主要技术归类应收敛为：SDF deformation、inverse metaballs、state stored in buffer pixels、simple physics feedback、raymarching、ambient occlusion、soft shadow、PBR-ish shading、transparent container box。

- GLSL 行数：424
- GLSL 字节数：11635
- 主要函数名：`calcAO`, `hash3`, `iBox`, `mainImage`, `map`, `march`, `normal`, `rotx`, `roty`, `sbox`, `shade`, `shadow`, `smax`, `tri`, `tri3`, `triNoise3d`

- bufferReads: 0
- textureSamples: 15
- loops: 8
- noiseMentions: 0
- raymarchMentions: 2
- sdfMentions: 13
- lightingMentions: 6
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

核心链路：

- `buffer_a.glsl` 只使用输出纹理前两行：`y=0` 保存球的位置和半径，`y=1` 保存速度；其余像素直接 discard。
- 每隔 `iFrame % 1800 == 20` 会重置 5 个球的初始位置、半径和随机速度。
- `map(p, sp2)` 先计算当前球到其他球和盒子的距离，`normal` 估计受力方向；速度根据 `exp(-dst*8 + 1.75)` 做排斥，加摩擦、重力和 clamp 后写回 buffer。
- `image.glsl` 读取 5 个位置，把每个球的距离场与其他球的负距离做 `smax/mix`，形成“反向 metaball”式挤压变形。
- `march` 对变形距离场步进，`normal`、`calcAO`、`shadow`、`shade` 提供法线、环境遮蔽、软阴影和 PBR 风格高光；`iBox` 用于渲染外层透明盒子边界。

### 教学拆解建议

- 录制一段本地预览，确认球体重置周期、碰撞变形和透明盒子渲染是否正常。
- 单独整理“前两行 buffer 像素保存对象状态”的示意图，便于后续写 Shadertoy feedback simulation 教程。
- 如果扩展为更多球，需要评估距离场组合和纹理 fetch 成本。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、SDF 基元、布尔组合与 Raymarching、半透明、次表面散射与有机材质。难度 4，定位：核心样本。

学习说明：

Squishy balls 是一个把简化物理状态写进 feedback buffer，再用 SDF 变形渲染软球碰撞的 shader。它的价值不只是“几个球在盒子里动”，而是展示了 Shadertoy 中如何用纹理像素保存对象状态，并把状态反馈给下一帧的几何生成。视觉上适合索引为软体球、挤压变形、透明容器、程序物理；算法上适合作为 feedback simulation + raymarch rendering 的紧凑案例。

学习要点：
- 用 buffer 的少量像素保存对象状态，适合 Shadertoy 这类没有结构化 uniform 数组更新能力的环境。
- 物理和渲染拆 pass：Buffer A 只管位置/速度，Image 只管距离场和材质，职责清楚。
- 用 smax(dm, -d[i]) 这类 smooth maximum 组合方式制造球体之间互相压扁/排斥的“反向 metaball”外形。
- 简单指数排斥 + 摩擦 + 重力就能产生有生命感的软体运动，不一定需要完整刚体/软体求解器。

练习方向：
- 第一阶段画状态纹理布局。Buffer A 前几行中第 0 行存球位置/半径，第 1 行存速度，其余像素 discard 或忽略；用二维调试条显示 5 个球的状态。
- 第二阶段分阶段实现物理。依次加入 reset、指数排斥、重力、阻尼、速度 clamp 和盒体约束；每加一项都显示位置/速度变化，确认物理 pass 不依赖 Image pass 的材质逻辑。
- 第三阶段调软体近似。用其它球体和盒体距离估计受力方向，比较排斥强度、摩擦和 clamp 对“软体感”的影响，明确这不是体积守恒软体求解。
- 第四阶段分离普通球与挤压球。Image pass 读取状态后先渲染普通球，再加入 `smax(dm,-d[i])` 之类 smooth maximum 做反向 metaball 挤压，对比互相穿透、软融合和压扁排斥三种外形。
- 第五阶段处理透明容器。外层透明盒体用解析 box intersection 单独处理，再叠 AO、shadow、反射和 PBR-ish 高光，避免把盒子也混进软球 SDF 导致结构混乱。
- 第六阶段做规模测试。把球数从 5 增加到 8/12，记录状态读取、两两作用、SDF 组合和 raymarch 成本如何上升。
- 第七阶段写学习定位。把它归为 feedback buffer 小型状态表 + SDF deformation 案例，学习重点是状态保存、视觉物理和渲染解耦，不是严谨软体物理。
- 增加状态表调试面板。显示 Buffer A 第 0 行位置/半径、第 1 行速度、reset 帧、球 id 和有效 texel 区域，帮助读者理解 feedback buffer 如何替代对象数组。
- 做物理项贡献分解。指数排斥、重力、阻尼、速度 clamp、盒体反弹分别开关，并输出每项对速度的增量。
- 建 deformation 对照。普通球、smooth union、inverse metaball 挤压、强排斥变形四版并排，说明视觉软体感来自距离场组合而不是真实软体求解。
- 做容器独立渲染图。软球 SDF、解析透明盒、盒边高光、球影/AO 和最终合成分层，强调容器不应混入主软球距离场。
- 前端展示建议：提供 state texture rows、physics force toggles、deformation mode compare、container pass、scale-cost table 和 CC BY-NC-SA 提示。

### 二次复查记录

这条应放在“反馈 buffer 作为小型模拟状态”的章节。它表面上是软球 raymarch，真正重要的是 Buffer A 把 5 个球的位置/半径和速度写进纹理的前几行：渲染 pass 不负责更新物理，只读取这些状态来构建场景。Shadertoy 没有普通意义上的结构化 uniform 数组持久化，这里用 feedback texture 充当简化的粒子状态表。

Buffer A 的更新逻辑适合拆成三个层次读。第一层是状态布局，超出少数像素直接 `discard`，只保留需要写的状态 texel；第二层是周期 reset，`iFrame%1800` 附近重新给球体位置和速度；第三层是动力学，利用其它球体构成的隐式场、表面 normal、距离和盒体边界来计算挤压、反弹、重力和阻尼。它不是通用刚体求解器，但足够产生“挤在盒子里的软球”错觉。

Image pass 则展示状态如何转成视觉：`map()` 读取当前球状态，把多个球的距离用 `smax`/soft composition 混成一个可变形体，再用透明盒体、AO、shadow 和基于 PBR 笔记的 shading 做出玻璃盒与半透明软材质。教学时应强调“模拟 pass”和“渲染 pass”的职责边界。改写时可以先把 Buffer A 可视化成二维状态条，再调球数、半径和 reset 周期，这比直接改渲染颜色更能理解它的结构。

### 质量审计记录

审计结论：这是用 feedback buffer 像素保存少量对象状态、再用 SDF 变形渲染软球的案例，源码标注 CC BY-NC-SA 3.0。它应放在 systems.simulation-fluid-particles / buffer-state simulation 节点，并与 SDF deformation 和 PBR-like 材质章节交叉引用。

教学拆解应分 pass：Buffer A 把 5 个球的位置/半径和速度写在纹理前几行，负责 reset、排斥、重力、阻尼和盒体约束；Image pass 读取这些状态，用 `smax`/soft composition 把多个球场混成互相挤压的反向 metaball 外形，再渲染透明容器、AO、shadow 和高光。这个案例很好说明 Shadertoy feedback buffer 可以充当小型结构化状态表。

质量边界：物理是视觉近似，不保证体积守恒或稳定软体约束；球数增加会让状态读取、相互作用和 SDF 组合成本快速上升。手册中应配“前几行状态纹理布局”示意，并保留非商业授权约束。
