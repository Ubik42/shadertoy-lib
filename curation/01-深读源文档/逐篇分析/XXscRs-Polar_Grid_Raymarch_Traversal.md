# Polar Grid Raymarch Traversal

```yaml
id: XXscRs
name: Polar Grid Raymarch Traversal
author: Shane
source_url: https://www.shadertoy.com/view/XXscRs
local_folder: assets/love-top-1000/000116-XXscRs-Polar_Grid_Raymarch_Traversal
thumbnail: assets/love-top-1000/000116-XXscRs-Polar_Grid_Raymarch_Traversal/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code
manual_focus: polar_grid_traversal_sdf_hybrid
```

## 简介

Polar Grid Raymarch Traversal 是一个极坐标网格 traversal 与 SDF raymarch 混合案例。它把径向线和圆弧构成的 polar cell 当作空间分区，用 `gCD` 约束 raymarch 步长，避免跨过 cell 边界；局部几何则由高度函数、纹理和 `opExtrusion()` 挤出成不同高度的径向柱块。Buffer A 输出颜色和深度，Image pass 再用深度做 bokeh/DOF。

在学习地图里，它应该和 voxel DDA、Sparse grid marching、Quadtree Prisms、Snub Polygon Raymarch Traversal 放在一起。它的价值是说明：raymarch 和 grid traversal 可以协作，SDF 负责局部形体，cell boundary 负责安全前进。

## 视觉理解

画面是一个由极坐标网格挤出的径向建筑/柱块动画，像从中心向外展开的环形城市或机械地形。表面有粗糙材质、微表面高光、AO、软阴影和焦外模糊；画面末端确实有 DOF/bokeh 后处理，但主体不是图像滤镜，而是“polar grid traversal + SDF raymarch”的几何技术演示。

原始标签包括：raymarching, grid, bokeh, geometry, polar, traversal。

原始描述线索：Combining raymarching and traversal methods to produce an extruded radial animation.

它适合放在“非笛卡尔网格 traversal”章节。极坐标 cell 的边界不是普通 x/y/z 体素面，而是径向线和圆弧边界；代码把这些边界距离和 SDF 表面距离一起用于步进，避免 raymarch 一步跨过当前 cell。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::单元边界约束的距离场步进
函数 f极坐标格元查询(世界点, 当前射线方向):
    [1] 环编号 = f向下取整((f长度(世界点.xz) + 1/6) / (1/3))
    分段数 = f最大值(f向下取整(环编号 * 3), 1)
    旋转平面点 = f按环和时间旋转(世界点.xz); 角编号 = f量化极角(旋转平面点, 分段数)
    [2] 圆边参数 = f最小值(f射线圆求交(内半径), f射线圆求交(外半径))
    直边参数 = f最小值(f射线直线求交(左径向边), f射线直线求交(右径向边))
    格元出口距离 = f最小值(圆边参数, 直边参数) + 0.0015
    [3] 高度 = 2 * f采样纹理(通道1, f环角纹理坐标(环编号, 角编号)).亮度
    截面距离 = f环带与扇区交集(旋转平面点, 环编号, 角编号)
    若 f哈希(环角纹理坐标) < 0.5: 截面距离 = f挖空截面(截面距离)
    几何距离 = f挤出二维截面(截面距离, 世界点.y, 高度)
    返回 f场记录(f最小值(世界点.y + 0.5, 几何距离), 格元出口距离, 局部坐标, 格元编号)
函数 f混合追踪(射线):
    行进距离 = 0; 最近距离记录 = (1e8, 0)
    循环 次数 = 0..127:
        记录 = f极坐标格元查询(射线.起点 + 行进距离 * 射线.方向, 射线.方向)
        若 记录.几何距离 < 最近距离记录.距离: 最近距离记录 = (记录.几何距离, 行进距离)
        若 记录.几何距离 < 0.001 或 行进距离 > 20: 跳出循环
        [4] 行进距离 += f最小值(0.9 * 记录.几何距离, 记录.格元出口距离)
    返回 f最小值(行进距离, 20), 最后格元载荷
函数 f缓冲区A(像素坐标):
    [5] 相机射线 = f构造俯视相机射线(像素坐标, 时间)
    命中距离, 格元载荷 = f混合追踪(相机射线)
    若 命中距离 < 20:
        [6] 法线 = f六次差分法线(命中点); 阴影 = f最多64步阴影(命中点)
        遮蔽 = f十二方向环境遮蔽(命中点); 材质 = f三向纹理与微表面光照(格元载荷, 通道0, 通道2)
        颜色 = f组合材质阴影遮蔽边线(材质, 阴影, 遮蔽)
    输出缓冲 = (颜色, 命中距离)
函数 f图像输出(像素坐标):
    缓冲样本 = f采样缓冲区A(像素坐标)
    [7] 模糊量 = f钳制((f绝对值(缓冲样本.a - f平方根(10)) - 0.8) / 0.8, 0, 2)
    循环 样本 = 0..95: 累加 f黄金角螺旋采样(缓冲区A, 像素坐标, 模糊量)
    输出颜色 = f伽马校正(f亮斑加权合成(缓冲样本, 累加结果, 模糊量))
```

### 逻辑梳理

1. Common 只向另外两个 Pass 提供 GGX/Smith BRDF 与平滑布尔函数；Buffer A 从通道 0 读取表面纹理、通道 1 读取柱高纹理、通道 2 读取 cubemap，没有上一帧反馈。
2. Buffer A 把像素变成世界空间相机射线；每次场查询先把 xz 点分到一个径向环和一个角向扇区，外圈按 `floor(iR*3)` 自动增加扇区，每一环还按时间独立旋转。
3. 当前 cell 的有效区间由两条圆弧和两条径向直线共同限定；代码解析计算射线最先穿过哪一条边，把这个参数写入全局 `gCD`。
4. 同一次 `map()` 再从通道 1 取得该 cell 高度，把环带与扇区的二维交集挤出成柱块，并通过 `gP/gID` 保存局部位置和格元编号供命中着色使用。
5. 主循环最多查询 128 次，每步取 `min(0.9*d,gCD)`：SDF 距离负责逼近 cell 内实体，边界距离负责让下一次查询在跨格后重新分类；几何距离小于 `0.001` 或总距离超过 20 才正常停止。
6. 命中后先保存主射线留下的格元载荷，再执行 6 次法线查询、最多 64 次阴影查询和 12 次 AO 查询；三向纹理、cubemap 反射、微表面光照、边线和雾形成 Buffer A 的 RGB，命中距离写进 alpha。
7. Image Pass 只把当前帧 Buffer A 当输入：它读取 alpha 计算离焦量，再做 96 点黄金角亮斑采样和伽马校正；最终焦外光斑来自深度后处理，不属于极坐标遍历本身。

### 关键算法

本例接入[单元边界约束的距离场步进](../公共逻辑/单元边界约束的距离场步进.md)的“每次归域重算 cell 出口，并以 `min(几何步长,边界步长)` 推进”骨架；独有部分是旋转极坐标 cell 的两条圆边界、两条径向直边，以及距离与材质的两 Pass 接线。

**1. 极坐标 cell 是查询分类，不是距离场。** 环编号与分段数为 `iR=floor((length(p)+rSpacing/2)/rSpacing)`、`N=max(floor(3*iR),1)`，其中 `rSpacing=1/3`。每环旋转后，`a=mod(atan(p.y,p.x),2π)`，`ia=floor(a*N/2π)` 给出角向编号。`getGrid()` 会原地旋转传入的局部点，并把旋转矩阵写到全局 `gRot`；同一个世界点的 cell 身份随时间变化，但没有任何树或体素数据被存储。

**2. 四类解析边界事件限定当前查询的有效区间。** 内外圆通过二次方程求交，两条扇区侧边使用 `tLine=((pEdge-ro)·n)/(rd·n)`；负根或无实根替换为 `1e8`，最终 `gCD=min(tCircleInner,tCircleOuter,tLineLeft,tLineRight)+0.0015`。圆交使用归一化后的 `gRd.xz`，得到 xz 平面路程；直线交使用未重新归一化的 `gRd.xz`，得到三维射线参数。圆边结果因此通常更保守、会多走步。`0.0015` 用来跨过共享边界，过大则会漏掉邻格贴边薄结构。

**3. cell 内最终几何仍由 SDF 构造。** 高度是通道 1 经过平方后的 RGB 亮度再乘 2；径向局部坐标用 `mod` 重复环宽，扇区两侧通过平滑 `smax()` 与环带相交，中心 cell 单独退化为圆。`HOLES` 根据环角纹理坐标的哈希把部分截面改为空心，`opExtrusion()` 再把二维截面挤出。`gCD` 只说明当前 cell 何时失效，真正表面与法线都来自这个挤出距离。

**4. 混合推进、停止条件与预算缺口。** 主循环最多 128 次，`d<0.001` 或 `t>20` 正常退出。命中路径随后又执行法线 6 次、阴影最多 64 次、AO 12 次，因此单个 Buffer A 像素最坏有 `128+6+64+12=210` 次 `map()`，也就是最多 210 次通道 1 高度采样。阴影把全局 `gRd` 改成光线方向；之后 AO 沿用该方向计算无用的 `gCD`，但 AO 只消费几何距离，所以当前着色不受影响。

预算处理存在源码与注释冲突：循环自然耗尽后 `i==128`，而 `if(i==iter-1)` 只在最后一轮内部主动 `break`、令 `i==127` 时成立，不能可靠识别未命中。自然耗尽且 `t<20` 会被当作命中；反过来，恰在最后一轮正常命中时又会把 `t` 改成历史最小距离位置。

**5. Buffer A 的相机、资源与深度协议。** 像素先以画布高度归一化，固定俯视相机从约 `(0,3,-1.5)` 朝原点生成单位射线；该射线同时传给极坐标边界和 SDF 追踪。`shader.json` 中 Buffer A 的 `iChannel0` 是 repeat+mipmap 的二维纹理，只在命中材质中做三向投影；`iChannel1` 是 repeat 的高度纹理，每次 `map()` 固定采一次；`iChannel2` 是 cubemap，只在命中后按反射方向采一次。Buffer A 输出 `vec4(col,t)`，Image 的通道 0 指向这张缓冲，因此 alpha 不是透明度而是射线距离。Common 没有输出纹理，三个 Pass 都没有帧间反馈。

**6. 命中载荷必须在辅助查询前保存。** `map()` 通过 `gP/gID` 返回局部坐标、二维截面距离、环编号和中心角；`render()` 在主追踪结束后立刻复制它们，因为法线、阴影和 AO 都会覆盖全局值。材质另做通道 0 的 3 次三向采样和通道 2 的 1 次反射采样。GGX、阴影、AO、格元边线与雾只消费命中几何，不参与 cell 选择。

**7. 96 点 bokeh 消费深度，不改变几何。** 离焦量是 `ra=clamp((abs(t-sqrt(10))-0.8)/0.8,0,2)`。Image 先为该公式采 1 次 Buffer A，黄金角循环采 96 次，循环后再取 1 次原始颜色，因此每像素固定读取缓冲 98 次。循环以 `pow(col,4)` 强调高亮后累加；`ra` 上限为 2，使远离焦平面时的 `mix` 发生艺术化外插，而不是物理镜头积分。

### 难点效果怎样形成

径向“机械城市”先来自逐环增长的角向分段和每环独立旋转；柱高纹理、随机孔洞、截面倒角与脊线让同一拓扑产生高低变化；SDF 与四类 cell 边界共同限步，保证这些变化在跨环、跨扇区时重新查询；三向纹理、GGX、AO、阴影和边线再把 cell 结构显出来；最后的深度 bokeh 才把远近高亮扩成镜头光斑。

它与规则 DDA 的差别是边界事件包含圆的二次求交，且推进量仍可能由 cell 内 SDF 决定；与普通 sphere tracing 的差别是距离语义会在 cell 边界改变，不能假设一个 `d` 对跨格后的空间仍安全。这里的 `gCD` 是遍历约束，不是第二个表面。

删除 Image Pass 的 `bokeh()`、直接显示 Buffer A 后，所有径向柱块、材质、阴影、AO 和运动都保留，只消失景深与亮斑扩散。进一步把 `min(d*.9,gCD)` 替换为 `d*.9`，局部 SDF 与材质仍在，但细扇区和孔洞附近可能漏块或读取错误高度；反过来只按 `gCD` 走格，cell 序列仍可遍历，却失去对 cell 内挤出表面的精细逼近。

## 其他信息

### 可复用技巧

- 非笛卡尔网格也可以做 traversal，关键是算清每类 cell 边界的 crossing distance。
- `t += min(sdfDistance, cellBoundaryDistance)` 是混合 SDF 与空间分区的核心模式。
- 极坐标 cell 可用于径向城市、环形机械结构、放射状地形和仪表盘式 3D 网格。
- 主 pass 写深度，后处理 pass 做 bokeh，是 Shadertoy 中组织 DOF 的实用方式。
- BRDF/纹理/DOF 都是表现层，学习时应先把 traversal 主线拆清。
- 用全局变量传递 `gRd/gCD/gID/gP` 不够工程化，但在 Shadertoy 单文件里能把“距离估计”和“cell 边界估计”连接起来，读源码时要特别追踪这些隐式状态。

### 局限

- 代码体量大，BRDF、纹理和 DOF 会干扰阅读；初学者应先只看 grid traversal 与 `gCD`。
- 它不是通用极坐标 DDA 库，而是面向当前 radial extrusion 场景的工程实现。
- DOF 后处理依赖 Buffer A 写出的深度，本地改 pass 时要保留 alpha/depth 语义。
- `gCD` 依赖 `map()` 内部根据当前 `gRd` 写全局状态，提取成库时应改成显式返回结构，避免 normal/AO/shadow 重入调用时读者误解。

### 教学拆解建议

- 把 `getGrid`、`rayLine`、`rayCircle` 和 `gCD` 抽成独立教学卡。
- 做一个无材质/无 DOF 的最小 polar traversal demo，和普通 voxel DDA 对照。
- 和 #999 Snub Polygon Raymarch Traversal 并排说明：两者都用 cell boundary 限步，但 cell 几何不同。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间。辅助关联：SDF 基元、布尔组合与 Raymarching、相机射线与解析几何求交、PBR、BRDF、粗糙度与金属度、多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：参考样本。

学习说明：

Polar Grid Raymarch Traversal 是一个极坐标网格 traversal 与 SDF raymarch 混合案例。它把径向线和圆弧构成的 polar cell 当作空间分区，用 `gCD` 约束 raymarch 步长，避免跨过 cell 边界；局部几何则由高度函数、纹理和 `opExtrusion()` 挤出成不同高度的径向柱块。Buffer A 输出颜色和深度，Image pass 再用深度做 bokeh/DOF。

在学习地图里，它应该和 voxel DDA、Sparse grid marching、Quadtree Prisms、Snub Polygon Raymarch Traversal 放在一起。它的价值是说明：raymarch 和 grid traversal 可以协作，SDF 负责局部形体，cell boundary 负责安全前进。

学习要点：
- `getGrid()` 用径向 ring id 和角向 id 定义 polar cell，外圈角向分段更多，每圈还可随时间独立旋转。
- `circleIntersect()` 处理内外圆边界，`rayLine()` 处理两条径向边界，四类 crossing distance 合成 `gCD`。
- `map()` 不是纯 SDF：它先更新 `gCD`，再用高度函数、局部极坐标、`smax()` 和 `opExtrusion()` 生成当前 cell 的挤出柱块。
- `rayMarch()` 的 `t += min(d*.9, gCD)` 是混合算法核心，让 SDF 表面距离和 polar cell 边界共同约束步长。
- Buffer A 输出 `vec4(col,t)`，Image pass 的 bokeh 只消费深度做镜头效果；学习 traversal 时应先关闭 DOF 和复杂 BRDF。

练习方向：
- 第一阶段做最小 polar traversal。只显示 ring id、angle id、cell 边界和每圈旋转量，先把极坐标格子分类器调清楚。
- 第二阶段拆边界距离。分别输出内圆、外圆、左径向线、右径向线的 crossing distance，再合成 `gCD` 调试图，记录 ray 方向变化时哪条边界成为限制。
- 第三阶段比较步进规则。将 `t += min(d*.9,gCD)` 改成只用 `d`、只用 `gCD` 和混合三种版本，比较跨 cell 漏判、卡边界和无法命中局部形体的问题。
- 第四阶段先用纯色几何。用纯色挤出柱块替代 BRDF/纹理，确认 traversal 主线后再逐层加入高度纹理、AO、shadow、反射和材质状态。
- 第五阶段工程化状态返回。把 `gCD/gID/gP/gRd` 这类全局状态改写成显式返回结构伪代码，理解 Shadertoy 写法和工程接口的差异。
- 第六阶段拆后处理接口。保留 Buffer A 深度 alpha，单独实现简化 bokeh pass，理解主渲染与镜头后期的接口。
- 第七阶段写学习排序。学习 traversal 时先关闭复杂 DOF 和 BRDF；它应与 voxel DDA、Sparse grid marching、Quadtree Prisms 对照。
- 做 polar cell 走格表：记录当前 ring id、angle id、内圆边界距离、外圆边界距离、两条径向边界距离和最终 `gCD`。极坐标 traversal 的难点是边界类型不同，表格能把它讲清楚。
- 对比笛卡尔 DDA 和 polar traversal：同一条 ray 分别显示经过的 voxel cell 与 polar cell，观察圆弧边界和径向边界如何改变步进节奏。这样能把它和普通体素遍历放在同一学习坐标系里。
- 做重入风险说明：normal、AO、shadow 调用 `map()` 时如果依赖全局 `gCD/gID`，需要明确哪些值只对主 ray 有意义。工程化时应把 traversal 数据和纯距离查询拆开。

### 二次复查记录

复查日期：2026-07-03

这是一个 raymarch 与 polar grid traversal 结合的技术演示。Buffer A 不是时间反馈模拟，而是把主渲染结果和深度写进 buffer；Image pass 再用深度通道做 bokeh / depth-of-field 后处理。应归为“polar traversal / SDF raymarch / microfacet shading / depth postprocess”。

源码关键路径：

- `getGrid()` 是分类器：径向距离给 `iR`，极角给 `ia`，`aNum=floor(iR*3.)` 让越外圈角向分段越多，`gRot` 让每圈按自己的节奏旋转。
- `circleIntersect()` 处理内/外圆边界，`rayLine()` 处理 wedge 的两条径向边界。四个边界距离合成 `gCD`。
- `map()` 不是纯 SDF。它先更新 `gCD`，再用 `hm()`、局部极坐标、`smax()` 和 `opExtrusion()` 生成当前 cell 的挤出块。
- `rayMarch()` 每步使用 `t += min(d*.9, gCD)`，这是“距离场推进 + cell traversal 约束”的关键。
- `normal()`、`softShadow()`、`calcAO()` 都会重新调用 `map()`，所以 `gRd` 要在主 ray 和 shadow ray 前设置成对应方向。
- Buffer A 最终输出 `vec4(col, t)`，alpha/w 通道保存场景距离。
- Image pass 的 `bokeh()` 读取深度，使用 golden-angle 采样做焦外模糊；注释里的 `DpthFld()` 是较早的简单 DOF 版本，当前主路径用 `bokeh()`。

可学习点：

- 这条适合学习非笛卡尔网格 traversal：极坐标 cell 有两条径向线边界和两条圆边界。
- raymarch 与 traversal 并不是互斥关系；这里用 SDF 负责表面，用 cell boundary 控制安全步长。
- 深度写入 buffer 再后处理，是 Shadertoy 里实现 DOF 的常见工程结构。
- 真正可复刻的最小版本可以只保留 `getGrid/circleIntersect/rayLine/gCD/rayMarch`，先用纯色块验证边界限步，再逐步加高度纹理、AO、BRDF 和 DOF。

### 质量审计记录

- 分类确认：应归入 voxel/grid traversal 与 SDF raymarch 混合技术章节。早期草稿把它归到后处理不准确，主线是 polar cell 边界约束步进，Image pass 的 bokeh 是后处理层。
- 技术可信度：已按源码重读并补齐核心路径：`getGrid`、`circleIntersect`、`rayLine`、`gCD`、`t += min(d*.9,gCD)`、`opExtrusion`、`gP/gID` 材质状态和深度 DOF。当前文档可作为教学手册的极坐标 traversal 样本。
- 学习价值：适合讲非笛卡尔网格 traversal。读者能看到 raymarch 和 grid traversal 可以协作，不必二选一。
- 对照关系：可与 Sparse grid marching、Quadtree Prisms、voxel DDA 和 Polar/spiral SDF 案例对照；本例代表极坐标网格安全步进。
