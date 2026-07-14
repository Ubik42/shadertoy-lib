# Outline #1: Voxel tunnel

```yaml
id: MscBRs
name: Outline #1: Voxel tunnel
author: lsdlive
source_url: https://www.shadertoy.com/view/MscBRs
local_folder: assets/love-top-1000/000138-MscBRs-Outline_1_Voxel_tunnel
thumbnail: assets/love-top-1000/000138-MscBRs-Outline_1_Voxel_tunnel/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_voxel_tunnel_dda_livecoding_deep
```

## 简介

一个 live-coding 风格的体素隧道 shader。它沿弯曲路径放置相机，用简短的距离函数定义 inverted cylinder tunnel 和移动 octahedron，但射线推进不是普通 sphere tracing，而是 3D DDA：从当前 voxel 中心开始，比较到 x/y/z 三个网格边界的距离，每次跨入最近的相邻 voxel，并用 `de(p)<0` 判断命中。体素面方向、glow accumulation、红色环和 fog 共同生成高速穿越的彩色块状隧道。

在学习地图里，它是区分 SDF raymarch 和 voxel grid traversal 的好案例：两者都可以问 `de(p)`，但前进策略完全不同，视觉风格也完全不同。

## 视觉理解

缩略图是高速穿越彩色体素隧道的画面。画面由大块红、粉、青、蓝色半透明方块组成，中心有强烈透视收缩，远处像一个不断延伸的方形通道。它不是平滑 SDF 隧道，而是明显的 voxel grid：边界呈块状、颜色按体素面变化，并带有雾化和 glow。

这个 shader 来自 demoparty shader showdown 语境，作者说明它是在 25 分钟 live-coding 竞赛里写出的。它的教学价值不在代码多完整，而在非常紧凑地展示了 3D grid traversal / DDA 如何替代普通 sphere tracing，做出体素化 tunnel。

它适合放在“体素遍历与网格 raycast”章节。对学习者来说，它能解释为什么 voxel shader 不一定要每步走一个距离场安全距离，而可以沿网格边界逐格前进。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::规则网格DDA与体素边界遍历
函数 f查询体素中心(体素索引):
    采样点 = 体素索引 + 0.5
    [1] 隧道局部点.xy = 采样点.xy - f路径(采样点.z)
    隧道场 = 4.0 - f长度(隧道局部点.xy)
    八面体局部点 = f移动八面体坐标(隧道局部点, 时间)
    场值 = f最小值(隧道场, f八面体场(八面体局部点))
    全局累积光 += 0.015 / (0.01 + 场值 * 场值)
    返回 场值 < 0
函数 f图像输出(像素坐标):
    屏幕坐标 = 像素坐标 / 分辨率 - 0.5; 屏幕坐标.x *= 宽高比
    相机位置 = (0, 0, -5 + 6 * 时间); 观察点 = (0, 0, 6 * 时间)
    [2] 相机位置.xy += f路径(相机位置.z); 观察点.xy += f路径(观察点.z)
    前向 = f归一化(观察点 - 相机位置)
    右向 = f叉积(前向, (0,1,0)); 上向 = f叉积(右向, 前向)
    连续射线方向 = f归一化(前向 + 屏幕坐标.x * 右向 + 屏幕坐标.y * 上向)
    连续射线方向.xy = f二维旋转(连续射线方向.xy, 0.3 * f正弦(-相机位置.x / 3.14))
    遍历预算 = f计算源码浮点循环轮数(0, 1, 0.01)
    [3] 遍历结果 = f规则网格DDA(相机位置, 连续射线方向, 1, f查询体素中心, 遍历预算, 无显式最远距离)
    如果 遍历结果.首单元命中: 跨越轴掩码未初始化
    如果 遍历结果.未命中: 当前体素中心 = 浮点循环耗尽后的末体素中心
    否则: 当前体素中心 = 遍历结果.体素中心
    [4] 估计距离 = f长度(当前体素中心 - 相机位置)
    面权重 = f长度(遍历结果.跨越轴掩码 * (1,0.5,0.75))
    基色 = f线性插值((0.2,0.2,0.7), (0.2,0.1,0.2), 面权重)
    [5] 颜色 = 基色 + 0.4 * 全局累积光
    颜色.r += 0.2 * f正弦(时间) + f正弦(0.5 * 当前体素中心.z - 6 * 时间)
    颜色 = f线性插值(颜色, (0.2,0.1,0.2), 1 - f指数(-0.001 * 估计距离 * 估计距离))
    输出颜色 = (颜色, 1)
```

### 逻辑梳理

1. 单一 Image Pass 先把像素变成保持宽高比的屏幕坐标；没有纹理通道、Buffer 或上一帧反馈。
2. 相机和观察点都以每秒 6 个世界单位沿 z 前进，再分别加上 `path(z)` 的 xy 偏移；射线基向量和额外滚转共同形成弯曲飞行。
3. DDA 从相机所在单位体素的中心开始，查询当前中心的 `de()`；负值表示进入隧道外壁或移动八面体，立即停止。
4. 未命中时比较 `side.x/y/z`，沿最近网格面推进；源码用浮点 `i+=.01` 控制预算，常见 binary32 会执行 101 轮，没有距离上限或独立命中标志。
5. 每次 `de()` 都把当前场值写入全局 `g`，所以访问过的体素越接近零等值面，最终颜色累积得越亮。
6. 最后用最近跨越轴给体素面分色，再叠加 `g`、沿 z 移动的红环和二次距离雾，输出彩色块状隧道。

### 关键算法

**1. 连续场在这里是中心占用回调，并带有逐查询副作用。** 真实 `de()` 先执行 `p.xy -= path(p.z)`，以 `d = -length(p.xy) + 4.` 给出半径 4 的反向圆柱：`d>0` 是隧道空腔，`d<0` 是外侧墙体。随后 `min(d, dot(p, normalize(sign(p))) - 1.)` 把移动八面体的内部也并入“占用”区域。DDA 只检查每个单位体素中心的符号，不用 `d` 推进，因此这不是连续表面求交。每次调用还执行 `g += .015/(.01+d*d)`；分母下限为 `0.01`，单次最大增量为 `1.5`，靠近零面时迅速变亮。减小 `0.01` 会产生更尖锐、更易过曝的亮块，增大它则压平 patchwork。

**2. 相机路径、射线空间与滚转是独立于 DDA 的运动层。** `ro.z=-5+6*iTime`、`ta.z=6*iTime` 保持约 5 单位前视距离，两者的 xy 都加 `path(z)`；`fwd/right/up` 把屏幕坐标变为世界射线。之后 `rd.xy *= r2d(sin(-ro.x/3.14)*.3)` 只旋转世界 xy 分量，制造随路径横移变化的滚转。`path()` 在相机上固定调用 2 次，另外每次 `de()` 调用 1 次；常见 binary32 的最坏 101 轮对应每像素最多 103 次 `path()`。减慢 z 速度只改变穿行节奏，不改变循环预算。

**3. 规则网格遍历复用[规则网格 DDA 与体素边界遍历](../公共逻辑/规则网格DDA与体素边界遍历.md)，但本例查询的是体素中心。** 源码内联初始化 `p=floor(ro)+.5`、`drd=1./abs(rd)` 和 `side=drd*(sign(rd)*(p-ro)+.5)`，随后把 `rd` 覆盖为方向符号。循环写成 `i=0.; i<1.; i+=.01`；数学意图是 100 轮，但常见 IEEE-754 binary32 在累加 100 次后约为 `0.99999934`，仍满足条件并执行第 101 轮，具体上界受 GLSL 精度和编译器影响。每轮先调用一次 `de(p)`，命中即 `break`，否则跨格，所以常见实现最坏 101 次 `de()`；注释块里的 sphere tracing 不执行。它没有最远距离判断，预算耗尽后仍继续着色末体素，而不是返回背景。

**4. 最近边界掩码同时承担推进和面分色，但边界退化没有保护。** `mask = step(side, side.yzx) * step(side, side.zxy)` 选择最小 `side` 分量，并用 `side += drd*mask; p += sign(rd)*mask` 更新状态。射线恰穿网格边或角时，相等分量会让两个或三个轴同时推进，这是本例的拓扑约定；方向分量为零时 `1./abs(rd)` 产生无穷大，源码没有显式哨兵处理。若起始体素第一次查询就命中，`mask` 尚未赋值却仍参与颜色计算；这是着色未定义边界。`ri=i` 从未读回，`t` 的初始 `0` 也会被覆盖，二者都是死写入。

**5. 最终观感来自面色、路径累积光、红环和雾的顺序叠加。** `length(mask*vec3(1.,.5,.75))` 把最后跨越的 x/y/z 面映射为不同混色权重；`g*.4` 把沿途所有中心查询的近表面响应直接加到 RGB；`sin(p.z*.5-iTime*6.)` 形成沿隧道移动的红色环。最后 `1-exp(-.001*t*t)` 把颜色混向暗紫色，其中 `t=length(p-ro)` 是相机到体素中心的欧氏距离，不是精确入射参数。提高 `0.001` 会让近处更快被雾吞没，降低它则延长可见隧道。

### 难点效果怎样形成

块状隧道首先来自“连续场 + 单位网格中心占用”的离散化：圆柱和八面体只决定某格是否占用，DDA 的轴向跨格才决定方块轮廓。弯曲 `path()` 与滚转负责高速穿行方向，`mask` 面权重负责青蓝/粉色分块；全局 `g` 又把沿途接近零面的格子累加成半透明能量层，红环和距离雾补足纵深。

可直接做两组删层验证。把执行中的 DDA 替换为源码注释里的 sphere tracing 后，弯曲隧道与八面体仍在，但单位方块台阶和按轴分色会变成连续表面；只把 `g += ...` 改成零时，DDA 方块、红环和雾仍在，白亮穿透感与彩色 patchwork 会明显消失。另需注意，删除八面体的 `min` 分支只会去掉穿行中的局部障碍，不会破坏圆柱隧道主体。

## 其他信息

### 可复用技巧

- 3D DDA 适合 voxel、Minecraft 风格空间、栅格迷宫和体素隧道。
- `mask = step(side, side.yzx) * step(side, side.zxy)` 是选择最近轴的紧凑写法。
- 可以把连续距离函数用作 voxel occupancy test，让 SDF 形体呈现体素化外观。
- 在 `de` 中累计 glow 能以很低成本增加能量感和透明层次。
- 面方向 mask 可以直接转成颜色或法线，是体素着色的基础信号。

### 局限

- 作者标注为 CC-BY-NC-SA，复用需要保留非商用/署名/相同方式共享约束。
- 这是 live-coding 作品，部分结构更偏效果优先，不是严谨体素引擎。
- 命中测试在 voxel 中心进行，几何精度和连续 SDF 不同。
- 颜色和 glow 很依赖经验参数，适合 demoscene 风格，不适合物理材质参考。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间。辅助关联：SDF 基元、布尔组合与 Raymarching、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 2，定位：案例样本。

学习说明：

一个 live-coding 风格的体素隧道 shader。它沿弯曲路径放置相机，用简短的距离函数定义 inverted cylinder tunnel 和移动 octahedron，但射线推进不是普通 sphere tracing，而是 3D DDA：从当前 voxel 中心开始，比较到 x/y/z 三个网格边界的距离，每次跨入最近的相邻 voxel，并用 `de(p)<0` 判断命中。体素面方向、glow accumulation、红色环和 fog 共同生成高速穿越的彩色块状隧道。

在学习地图里，它是区分 SDF raymarch 和 voxel grid traversal 的好案例：两者都可以问 `de(p)`，但前进策略完全不同，视觉风格也完全不同。

学习要点：
- `de` 仍然像 SDF 一样定义弯曲 inverted cylinder tunnel、移动 octahedron 和 glow 接近度，但主循环不用距离作为步长。
- DDA 初始化中的 `floor(ro)+.5`、`drd=1./abs(rd)`、`side` 分别表示当前 voxel 中心、跨一格成本和到下个边界距离。
- `mask = step(side, side.yzx) * step(side, side.zxy)` 选择最近轴并跨入相邻 voxel，面方向 mask 同时成为体素着色信号。
- 每进入一个新 voxel 才用 `de(p)<0` 测试中心点占用，因此视觉天然是块状体素，而不是平滑表面。
- `g += .015/(.01+d*d)` 的距离接近度 glow 弥补中心采样的硬块感，形成 livecoding 风格透明能量层。

练习方向：
- 把同一个 `de` 分别用 sphere tracing 和 3D DDA 渲染，做一张推进策略对照图。同一个场函数在 sphere tracing 下会读成连续隧道，在 DDA 下会读成块状体素，这个对照是理解本篇的核心。
- 输出 `mask` 颜色图，确认每次跨格选中的轴与最终方块面方向一致。`mask` 不只是推进用的内部变量，它也直接提供体素面法线/面方向，是体素着色的基础信号。
- 关闭 `g` glow，只保留 DDA 命中颜色，再恢复 glow 观察透明体素感的来源。没有 glow 时画面会更硬、更像栅格碰撞；恢复 near-field glow 后，块状隧道会有能量层和深度感。
- 改变 voxel 尺度或最大步数，观察中心采样带来的断裂、漏判和块感变化。中心点 occupancy test 很便宜，但几何精度不等于连续表面，步数过低或格子过大时会明显漏判。
- 把 `path(z)` 固定成直线，再恢复弯曲路径和滚转，观察高速穿越感如何来自相机路径。体素遍历负责块状空间，路径函数负责飞行方向和压迫感。
- 用同一 DDA 框架替换成栅格迷宫或 Minecraft 风 occupancy，保留面方向着色。这样可以把本篇从 livecoding 隧道迁移到更通用的 voxel raycast 练习。
- 对单条 ray 做 DDA 表格：记录当前 voxel、`side.x/y/z`、被选中的 `mask`、推进轴和累计步数。体素遍历最难的是理解“为什么下一格是这个轴”，表格比只看最终画面更清楚。
- 对比中心点 occupancy 和子采样 occupancy：同一个 voxel 只测中心、测 2x2x2 子点、测近似距离最小值三版。这样能解释 livecoding 版本为何便宜，也能说明漏判来自哪里。
- 做性能/视觉边界：最大步数、voxel 尺度、glow 强度、fog 强度和路径速度逐项扫描。体素 tunnel 很容易靠 glow 掩盖几何问题，教学版要把掩盖前后的样子都展示出来。

### 学习拆解与前端展示补充

- 这篇应作为 3D DDA 体素遍历入门。前端要把同一个 `de` 的 sphere tracing 和 DDA 结果并排显示，突出推进策略差异。
- DDA 表格要逐步展示：当前 voxel、`side.x/y/z`、`drd`、选中的 `mask`、推进轴、累计步数和 `de(p)<0` occupancy。
- 面方向要可视化：`mask` 法线/颜色图、x/y/z 面权重和最终体素面着色。
- Glow 掩盖关系要拆：关闭 glow、只看 occupancy、恢复 `g`、调 fog/红环，说明 demoscene 观感如何包裹硬块几何。
- 前端展示建议：做成“Outline Voxel Tunnel DDA 页”，包含 path 相机、DDA 步进动画、center/subsample occupancy 对照、glow/fog 参数扫描和 CC-BY-NC-SA livecoding 边界提示。

### 二次复查记录

这条是“连续距离函数如何转成体素遍历视觉”的好教材。`de(p)` 本身仍像 SDF：先用 `path(p.z)` 弯曲坐标，再定义 inverted cylinder tunnel 和移动 octahedron，并在距离附近累积 `g += .015 / (.01 + d*d)`。但主循环没有用距离值作为安全步长，而是使用 3D DDA 沿网格边界跨 voxel，这就是它看起来块状、像体素隧道的根本原因。

DDA 初始化值得逐行讲：`p = floor(ro) + .5` 把起点落到当前 voxel 中心，`drd = 1. / abs(rd)` 是射线跨过一个格子的轴向参数增量，`side` 记录到下一个 x/y/z 边界的距离。循环里的 `mask = step(side, side.yzx) * step(side, side.zxy)` 选择最近边界所在轴，然后只沿这个轴推进 `side` 和 `p`。每进入一个新 voxel，就用 `de(p) < 0.` 测试中心点是否进入体积。

教学时可以把它和普通 sphere tracing 隧道并排讲：同一个场函数，march 策略不同，视觉语言完全不同。体素面方向由 `mask` 提供，因此颜色可以直接按 x/y/z 面变化；glow accumulation 则弥补 DDA 中心采样的硬块感，让画面有透明发光层。复用时适合做 voxel tunnel、栅格迷宫、Minecraft 风格 raycast 和体素化 SDF，不适合作为连续光滑表面的法线参考。

### 质量审计记录

审计结论：这是 live-coding 风格的 3D DDA 体素隧道案例，源码标注 Shadertoy 默认 CC-BY-NC-SA。它应放在 geometry.voxel-grid / voxel ray traversal 节点，而不是平滑 SDF tunnel 或普通 raymarch 分类。

教学拆解应明确“场函数”和“推进策略”分离：`de` 仍定义弯曲 inverted cylinder tunnel、octahedron 和 glow 累积，但主循环用 `floor(ro)+.5` 初始化当前 voxel，`drd` 记录轴向跨格成本，`side` 记录到下一个网格边界的距离，`mask` 选择最近轴并跨入相邻 voxel，再用 `de(p)<0` 对 voxel 中心做 occupancy test。面方向 mask 直接提供体素着色信号。

质量边界：中心点采样的几何精度不同于连续 SDF 表面，颜色和 glow 偏 demoscene 经验参数。手册中应配 sphere tracing 与 DDA 的对照流程，帮助学习者理解同一个 `de` 在不同 traversal 下会变成不同视觉。
