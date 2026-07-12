# 技术簇：空间重复、镜像折叠与分形距离估计

[返回技术簇目录](README.md)

对应章节：[空间重复、镜像、折叠与分形距离估计](../02-geometry/03-space-repetition-folding.md)

这一章不能只按“分形”“万花筒”“无限空间”来学。真正要区分的是坐标被怎样重写：普通欧式 cell repeat、abs/scale/offset 的折叠循环、带导数传播的真实距离估计、反射群/圆反演的非欧 tiling、显式进入/退出子空间的递归拓扑，以及把多面体基本域用于硬表面铺装。它们都能产生“很多细节”，但调试方法和可迁移性完全不同。

## 簇 1：欧式 Cell Repeat、局部实例与飞行隧道

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何用 `mod/fract`、cell id 和附近 cell 搜索生成无限重复实例，而不是保存对象数组。 |
| 最小案例 | `Flying into digital tunnel` |
| 标准案例 | `Flying into digital tunnel` |
| 变体案例 | `Fractal Flythrough`、`Britney's Spaceship`、`Trailing the Twinkling Tunnel ..` |
| 边界案例 | 屏幕空间 warp-speed/radial blur：看起来也在飞行，但没有真实 3D cell、遮挡和局部 SDF。 |

核心读法：

1. 先找局部坐标如何从世界坐标得到：`floor`/`fract`/`mod`、cell id、cell center 或路径坐标。
2. 看是否只搜索当前 cell，还是搜索 3x3x3 邻居来避免最近对象落在相邻格子。
3. 找 hash 如何从 cell id 生成偏移、长度、颜色、相位，保证实例稳定而不是每帧闪烁。
4. 对隧道类案例，额外找外边界、内空洞和路径相机：几何重复只是主体，飞行感来自路径和雾/glow。
5. 区分“命中表面上色”和“march 过程中累积近场 glow”；细线隧道常常需要后者。

常见误解：

- 无限重复不是把很多物体塞进数组，而是每个采样点只关心附近少量 cell。
- `mod` 重复会切断连续几何；穿越 cell 边界时要检查最近距离是否安全。
- 飞行隧道的速度感不是 motion blur 本身，通常来自相机路径、透视收束、雾和沿程 glow。

练习路线：

1. 做一个直线圆柱隧道，只显示外圆柱、内圆柱和中空管道。
2. 在当前点附近 3x3x3 cell 中生成细 box 线段，输出 cell id 和最近线段距离。
3. 给 cell hash 加稳定颜色、长度和偏移，调 `LINE_SPACE/LINE_WIDTH/LINE_LENGTH`。
4. 加路径弯曲和相机前后点差分，让镜头沿隧道中心飞行。

前端展示建议：

- cell id、local coord、nearest neighbor、distance field 四栏。
- 隧道外边界/内空洞/线段场分层开关。
- march glow accumulation 调试图。
- 路径相机：current point、future point、look direction overlay。

## 簇 2：Menger、Box Folding 与可读分形 SDF

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何把简单 box/SDF 通过 scale、repeat、abs fold 变成层级分形，并保持 raymarch 可调试。 |
| 最小案例 | `Menger Sponge` |
| 标准案例 | `Menger Sponge` |
| 变体案例 | `Menger Journey`、`The cubitree`、`fractal pyramid`、`Menger Sponge Variation` |
| 边界案例 | 普通网格重复盒子：有很多 cube，但没有递归层级、孔洞规则或分形距离估计。 |

核心读法：

1. 先把外包体读清楚：有限分形通常先与 box/sphere 求交，只在可能命中区域内 march。
2. 再看每一轮如何缩放坐标、重复单元、折叠到局部域。
3. `Menger Sponge` 的核心是 3 倍缩放、`mod(p*s,2)-1` 和三方向十字孔洞距离。
4. 看 `map` 是否返回不止 distance：layer、occ、material id 往往是分形材质可读的关键。
5. 每增加一层迭代，都要检查 epsilon、平均步数、远处 alias 和近景细节。

常见误解：

- Menger 不是噪声细节，它是明确的递归空间规则。
- 分形 SDF 不只要“距离近似”，还要包围体裁剪、材质层级和法线/阴影稳定性。
- 盲目加迭代层数常常只会增加 alias 和成本，不一定提升可读性。

练习路线：

1. 先渲染普通 box，并加 box intersection 裁剪。
2. 加一轮 Menger 挖孔，单独输出 `da/db/dc` 三方向通道。
3. 增加到 2/3/4 轮，记录步数、边缘抖动和材质层级。
4. 把 `map` 改成返回 distance + layer + occ，并让材质读取这些通道。

前端展示建议：

- Menger iteration stepper。
- 外包盒 near/far 与 sphere tracing 步数统计。
- `distance/occ/layer/material` 通道调试。
- 1-4 层迭代性能与 alias 对照矩阵。

## 簇 3：KIFS、Orbit Trap 与发光体积分形

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何用短循环折叠出有机/晶体/能量形体，并用 orbit trap 和 closest ratio 生成内部发光。 |
| 最小案例 | `Larval` |
| 标准案例 | `Larval` |
| 变体案例 | `Remnant X`、`Exit the Matrix`、`Phantom Star for CineShader`、`Simplicity`、`Rhodium Fractalscape` |
| 边界案例 | 真实体积云雾：也沿 ray 累积，但密度来自噪声/散射，不一定来自 KIFS 折叠。 |

核心读法：

1. 把折叠循环拆开：`abs` 镜像、scale、offset、rotate、累计缩放还原。
2. 单独看 orbit trap：它记录迭代过程中靠近某些区域的最小值，可用于颜色、发光和局部纹理。
3. 单独看 closest ratio：march 时记录 `distance/t` 最小值，即使未命中也能形成轮廓 glow。
4. 看材质解释是硬表面、半透明发光体，还是体积累积；同一个折叠核可被解释成不同材质。
5. 若使用 cubemap/环境反射，注意它如何把抽象体放进空间，而不是只做背景。

常见误解：

- Orbit trap 发光不是 bloom 后期，它是分形迭代过程中的状态量。
- KIFS 的透明/内发光大多是视觉近似，不等于物理折射体积。
- 代码短不代表概念简单；折叠顺序稍变，形体就会完全不同。

练习路线：

1. 写 4-6 轮 `abs -> scale -> offset -> rotate` 的 KIFS 球距离。
2. 输出每轮半径、累计缩放和最终距离估计。
3. 加 orbit trap 热力图，再把 trap 映射为橙色内部亮点。
4. 加 closest-ratio 外发光，并和真正命中表面高光分开显示。

前端展示建议：

- KIFS iteration inspector。
- orbit trap heatmap、trap emissive、surface color、post bloom 分层。
- closest-ratio glow 与命中距离对照。
- cubemap on/off、硬表面/发光体材质切换。

## 簇 4：Mandelbulb、Quaternion Julia 与真实 Distance Estimator

| 字段 | 内容 |
|---|---|
| 学习问题 | 距离如何从分形迭代和导数传播中估出来，而不是由显式 SDF 拼接得到。 |
| 最小案例 | `Mandelbrot - distance` |
| 标准案例 | `Mandelbulb - derivative` |
| 变体案例 | `Julia - Quaternion 3`、`Kleinian Seahorse`、`Inside the mandelbulb II` |
| 边界案例 | Menger/KIFS 折叠：也很像分形，但通常不是同一套 analytic derivative DE。 |

核心读法：

1. 先找迭代变量：当前点、半径/逃逸值、导数尺度、iteration count、orbit trap。
2. Mandelbulb 类重点看 `w/m/dz/trap`：位置迭代和导数传播必须同步。
3. Quaternion Julia 要先理解 3D 点如何扩展成四元数，再看导数长度平方如何进入 DE。
4. 距离估计用于 raymarch，法线仍常常用有限差分；两者职责不同。
5. 受限授权案例只做机制学习；练习应使用可授权实现或原创伪代码。

常见误解：

- 分形 DE 不是普通 SDF primitive 的组合，错误导数会导致穿透、条纹和步长不稳定。
- Orbit trap 可用于调色，也可能被并入距离造型；并入后需要更保守步进。
- Path tracing/temporal reprojection 是渲染层，不是分形 DE 本身。

练习路线：

1. 先用伪代码画出当前点、导数尺度、逃逸半径、trap 的更新关系。
2. 做包围球裁剪练习，显示 near/far 和跳过空背景的步数。
3. 用可授权实现输出 iteration count、distance estimate、derivative、trap 四张图。
4. 比较正确 DE、错误 DE、固定小步长三版的条纹、穿透和性能。

前端展示建议：

- 受限/可复用授权分区。
- `w/m/dz/trap` 或 quaternion iteration 变量流图。
- distance estimate、normal、orbit trap、soft shadow 分层。
- 保守步进表和 temporal accumulation 收敛序列入口。

## 簇 5：Coxeter、Poincare 与非欧反射平铺

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何用反射群、圆反演和基本域绘制生成双曲/球面/欧氏 tiling，而不是普通 `mod` 平铺。 |
| 最小案例 | `Tilings` |
| 标准案例 | `Poincare Disc Animation` |
| 变体案例 | `Hyperbolic Poincare Weave`、`Tilings` 的不同 `p/q/r` 参数族 |
| 边界案例 | 普通 kaleidoscope：只做角度镜像，不一定涉及双曲度量、Poincare 投影或 Coxeter 参数。 |

核心读法：

1. 先读参数：`p/q/r` 或 `{N,Q}` 如何决定基本域角度、空间类型和边界密度。
2. `Tilings` 的主线是反射平面：把点反复折回基本三角域，再只画基本域边界。
3. `Poincare Disc Animation` 的主线是圆反演：点落入反演圆时做 Mobius/圆反演，并累计 `count`。
4. 基域绘制和全图复制要分开理解：只要在基域画边、顶点或小图元，反射/反演群会复制到整个圆盘。
5. 抗锯齿和线宽要随空间类型调整，双曲圆盘边缘尤其容易过密。

常见误解：

- 非欧 tiling 不是普通背景图案，它的“重复”来自度量空间和群作用。
- 反射次数 `count` 不只是颜色随机数，它代表双曲层级和动画相位。
- 参数变化可能让实现失效；很多 shader 只可靠覆盖少数 `{N,Q}` 组合。

练习路线：

1. 画基本域、圆盘边界、反射边/反演圆和空间类型 HUD。
2. 实现一次镜像/圆反演，并输出反射前后坐标。
3. 扩展到多次 fold/transform，用颜色显示反射次数。
4. 只在基域画一个点、一条边、一段弧，再观察它如何复制到整个圆盘。

前端展示建议：

- `p/q/r` space-type calculator。
- reflection-folding stepper 或 circle-inversion animator。
- basic-domain edge-distance viewer。
- count/layer 色带、参数族 gallery、Poincare 边界 AA 控件。

## 簇 6：递归拓扑、Droste 与 Portal 空间

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何制造无限嵌套或 portal 错觉：是显式管理子空间，还是屏幕坐标递归映射。 |
| 最小案例 | `Portal 1` |
| 标准案例 | `Alexander horned sphere zoom` |
| 变体案例 | `Escher gallery`、`Fractal Explorer`、`Fractal Explorer Multi-res.` |
| 边界案例 | 普通 feedback 拖影：也读上一帧，但不一定有子空间入口、递归层级或 Droste 坐标。 |

核心读法：

1. 先区分几何递归和屏幕递归：前者要追踪子空间入口/出口，后者多是 `log -> fract -> exp` 坐标映射。
2. `Alexander horned sphere zoom` 的核心是 branch bit stack、push/pop 和子空间变换，不是一个复杂局部 SDF。
3. `Portal 1` 的 Droste 感来自屏幕坐标域的复数 log/fract/exp，而不是真正多相机 portal。
4. Buffer 输出 alpha/depth 后，Image pass 可做雾、outline 和 vignette；这是递归结构和包装后处理的清晰分工。
5. 递归深度必须截断，且需要说明截断如何影响无限感、性能和闪烁。

常见误解：

- Portal 视觉不等于真实 portal 渲染；屏幕递归不处理真实后方空间和多层遮挡。
- Alexander 这类结构不是普通折叠循环，它需要显式层级状态机。
- 无限缩放靠相机路径、层级变换和后处理一起成立，不只是把画面缩小再贴进去。

练习路线：

1. 画状态机：根空间、左/右子空间、父空间出口、push/pop。
2. 做一个最小子球入口/出口 traversal，只用颜色显示递归深度。
3. 给局部 SDF 加管状/门框几何，再把命中点和法线变回世界空间。
4. 做 Droste 对照：同一场景分别用真实再次渲染、屏幕坐标递归和普通 feedback 近似。

前端展示建议：

- branch stack/state machine viewer。
- recursion depth、entry/exit event log、world/local transform overlay。
- Droste coordinate flow：screen uv -> log -> fract scale -> exp。
- Portal illusion vs real portal 对照表。

## 簇 7：多面体基本域、球面折叠与硬表面 Greeble

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何把局部图案或零件铺到球面/多面体基本域，并让它真正进入几何和材质。 |
| 最小案例 | `HardSurface Sphere [2]` |
| 标准案例 | `Polyhedral Gears` |
| 变体案例 | `Shaderdough fairy`、`HardSurface Sphere [2]`、`Polyhedral Gears` |
| 边界案例 | 球面经纬度贴图：只是贴图采样，不解决基本域折叠、跨边界方向或几何 greeble。 |

核心读法：

1. 先找基本域：icosahedron/dodecahedron folding、face id、polarity、局部 uv。
2. 再看局部图案：齿轮、三角 Voronoi、面板、发光线是否只在一个局部域里定义。
3. `Polyhedral Gears` 的关键是 folding + polarity 让球面 Goldberg 单元能共享齿轮 SDF，并保持跨边界方向。
4. `HardSurface Sphere [2]` 的关键是 Buffer A 数据场 `d/id/tile/mask` 进入 Image pass 的 SDF 布尔/圆角运算。
5. 复杂合并后必须保留 `objID` 或通道契约，否则材质会退化成一整块表面。

常见误解：

- 球面硬表面不是把 Voronoi 贴到球上；高质量案例会让边界距离真正挖槽、抬板、倒角。
- 多面体 folding 不是为了炫数学，而是为了避免经纬度极点拉伸和复制局部设计。
- 齿轮咬合、面板开合通常是视觉近似，不是机械/结构仿真。

练习路线：

1. 在平面局部域里做一个齿轮或三角面板距离场。
2. 输出多面体 fold 后的 face id、local uv、mirror boundary、polarity。
3. 把局部图案投到球面基本域，只显示 id 图和 border 距离。
4. 让 border 进入 SDF：挖槽、抬板、倒角、发光线，再加入材质 ID。

前端展示建议：

- polyhedral folding/polarity 调试面板。
- data-field contract table：`d/id/tile/mask` 到几何/材质分支。
- flat local pattern -> sphere domain -> SDF greeble 三段式可视化。
- objID、edge/crv、material 分层和性能提示。
