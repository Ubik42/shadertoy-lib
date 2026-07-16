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
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    表面纹理：二维采样器，Buffer A 的 iChannel0，repeat+mipmap
    高度纹理：二维采样器，Buffer A 的 iChannel1，repeat
    环境立方图：cubemap 采样器，Buffer A 的 iChannel2

输出
    最终颜色：RGBA，显示空间

核心数据
    格元编号：环编号与角编号；由当前查询点和时间即时分类
    格元出口距离：沿当前射线离开当前极坐标格元的正向参数，含 0.0015 跨界偏移
    几何距离：挤出柱块与地板合并后的近似带符号距离
    格元载荷：局部位置、二维截面距离、环编号和中心角；主追踪后必须保存
    A 缓冲：当前帧 RGBA，RGB=场景颜色，A=射线行进距离

Pass/模块依赖
    Common：向 Buffer A 提供 GGX/Smith BRDF 与平滑布尔函数，不产生纹理
    Buffer A 当前帧：读表面纹理、高度纹理和环境立方图 -> 写颜色与距离 A
    Image 当前帧：读当前帧 A -> 写景深颜色；没有上一帧反馈

顶层流程
    相机位置_世界, 观察射线_世界 = f建立俯视轨道相机(当前像素, 屏幕尺寸, 时间)
    当前距离 = 0
    历史最小场值, 历史最小场值位置 = (极大值, 0)
    对 追踪步 = 0..127:
        查询点_世界 = 相机位置_世界 + 当前距离 * 观察射线_世界
        [1] 格元编号, 旋转点_格元 = f按半径角度和逐环旋转分类极坐标格元(查询点_世界.xz, 时间)
        [2] 格元出口距离 = f求当前射线到两条圆边和两条径向边的最近正参数(
            查询点_世界, 观察射线_世界, 格元编号
        ) + 0.0015
        [3] 柱高 = 2 * f采样高度纹理并平方转亮度(格元编号)
        二维截面距离 = f求旋转环带与扇区的交集(旋转点_格元, 格元编号)
        如果 f格元哈希(格元编号) < 0.5:
            二维截面距离 = f把格元截面改为空心(二维截面距离)
        几何距离, 格元载荷 = f挤出截面并与地板合并(二维截面距离, 查询点_世界.y, 柱高)
        如果 几何距离 < 历史最小场值:
            历史最小场值, 历史最小场值位置 = (几何距离, 当前距离)
        如果 几何距离 < 0.001 或 当前距离 > 20:
            停止追踪
        [4] 当前距离 += min(0.9 * 几何距离, 格元出口距离)
    如果 循环在源码判定的最后一轮退出:
        当前距离 = 历史最小场值位置
    命中距离 = min(当前距离, 20)
    [5] 保存俯视相机主追踪得到的命中距离与格元载荷，供当前帧着色和深度输出

    如果 命中距离 < 20:
        命中点_世界 = 相机位置_世界 + 命中距离 * 观察射线_世界
        [6] 法线_世界 = f用六次场查询估计法线(命中点_世界)
        太阳可见度 = f沿光线做最多64步格元约束阴影(命中点_世界, 最远距离=20)
        环境开阔度 = f用12个余弦半球方向估计遮蔽(命中点_世界, 法线_世界)
        材质颜色 = f用保存的格元载荷做三向表面采样边线与配色(表面纹理)
        场景颜色 = f用GGX阴影遮蔽与环境立方图合成材质(材质颜色, 法线_世界)
    否则:
        场景颜色 = 0
    A = (f施加雾暗角与粗略色调映射(场景颜色), 命中距离)

    中心样本_A = f采样当前帧A(当前像素 / 屏幕尺寸)
    [7] 离焦量 = clamp((abs(中心样本_A.a - sqrt(10)) - 0.8) / 0.8, 0, 2)
    亮斑颜色和, 亮斑权重和 = 0
    对 96 个黄金角螺旋样本:
        邻居样本_A = f按固定螺旋尺度采样当前帧A(样本编号)
        高亮权重 = pow(邻居样本_A, 4)
        累加 高亮权重 * 邻居样本_A^2 和 高亮权重
    原始样本_A = f再次采样当前帧A(当前像素 / 屏幕尺寸)
    景深结果 = mix(原始样本_A, 原始样本_A * 0.25 + 4 * 亮斑颜色和 / 亮斑权重和, 离焦量)
    最终颜色 = pow(max(景深结果, 0), 1 / 2.2)
```

### 逻辑梳理

一句话心智模型：每次步进先确认射线还能在当前旋转极坐标格元内走多远，再取几何距离与格元出口距离的较小值推进，命中后才恢复格元材质并做景深。

1. **把查询点归入旋转格元。** 俯视相机产出世界空间观察射线，每次查询先按 xz 半径得到环编号，再按该环的分段数和独立时间旋转得到角编号。这个编号是当前点的即时分类结果，不是预先存储的体素或树结构。
2. **求出当前分类的有效边界。** 查询点、观察方向和格元编号共同确定两条圆边与两条径向边，解析求交输出最近正向出口参数，并加 `0.0015` 跨过共享边。圆边使用归一化 xz 方向而直边使用原 xz 分量，两类参数尺度并不完全一致，圆边通常更保守。
3. **在格元内部构造真实几何。** 格元编号采样高度纹理，环带和扇区相交形成二维截面，部分格元再按哈希挖空，最后沿 y 挤出并与地板合并。该步骤产出近似几何距离和局部材质载荷；格元出口只界定分类何时失效，本身不是表面距离。
4. **用两种距离共同推进。** 主循环消费几何距离与格元出口距离，每步增加 `min(0.9*d,gCD)`，因此既不会在格元内越过表面，也会在跨边后及时重新分类。正常停止条件是 `d<0.001` 或距离超过 20，最多 128 次；源码用 `i==127` 识别预算耗尽存在缺口，自然耗尽且仍在远平面内可能被误当成命中，最后一轮正常命中也可能回退到历史最小场值位置。
5. **保存易被覆盖的命中载荷。** 主追踪结束时全局局部坐标与格元编号对应最后一次查询，渲染器立即复制它们；随后 6 次法线、最多 64 次阴影和 12 次 AO 查询都会覆盖全局值。保存后的载荷继续驱动格元颜色、三向纹理和边线，避免辅助查询把命中材质换成别的格元。
6. **合成当前帧材质与距离。** 法线、阴影和 AO 与 GGX/Smith 光照、表面纹理及环境立方图共同生成 Buffer A 的 RGB，射线距离写入 alpha。每次 `map()` 都固定采一次高度纹理，命中像素最坏执行 210 次场查询；阴影把全局射线方向改成光线方向，AO 会据此计算无用出口距离，但当前 AO 只消费几何距离。
7. **把深度变成艺术化亮斑。** Image 先消费 A.a 得到范围 `0..2` 的离焦量，再采 96 个黄金角样本，以四次幂强调高亮并与原样本混合，最后做 2.2 gamma。每像素固定读取 A 98 次；离焦量允许超过 1，所以 `mix` 会外插，结果是艺术化 bokeh 而非物理镜头积分。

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
