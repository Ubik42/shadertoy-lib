# Geometric Cellular Surfaces

```yaml
id: Wt33zH
name: Geometric Cellular Surfaces
author: Shane
source_url: https://www.shadertoy.com/view/Wt33zH
local_folder: assets/love-top-1000/000124-Wt33zH-Geometric_Cellular_Surfaces
thumbnail: assets/love-top-1000/000124-Wt33zH-Geometric_Cellular_Surfaces/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_geometric_cellular_cubemap
```

## 简介

一个非常有工程价值的 cubemap 体数据打包样本。它展示了如何把昂贵的 3D cellular/Voronoi isosurface 预计算到 cubemap，再在 Image pass 中以平滑采样方式实时 raymarch。

## 视觉理解

画面是一个由蜂窝/细胞状管线和金属突起组成的球形结构，背后也有同类 cellular 网格墙面。中心呈红铜和银灰金属质感，整体像预计算体数据驱动的复杂几何曲面。

原始标签包括：voronoi, volume, cubemap, cellular, pack。原始描述说明它先预计算 isosurface values，再把结果打包进 cubemap，用来实时生成原本开销很高的场景。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::立方体贴图中的三维体数据分页
函数 f立方体缓存(输出数据, 像素坐标, 面编号):
    缓存坐标 = f小数部分(像素坐标 / 立方体分辨率 * (1,-1)); 初始化失配 = f绝对值(f读取上一帧面5(通道0, 缓存坐标).a - 立方体分辨率) > 0.001
    [1] 如果 初始化失配 且 面编号 == 0: 体纹素坐标 = f把二维地址还原为纹素坐标(缓存坐标, (40,160,160))
        循环 四个相邻x体素: 通道值[体素序号] = f平滑细胞边界(体纹素坐标 + x偏移)
        输出数据.rgba = f按x顺序打包四个通道值(通道值)
    [2] 否则如果 初始化失配 且 面编号 == 1:
        循环 当前像素与右上三个邻点: 邻值[邻点] = f平滑细胞边界(二维坐标, 固定z切片); 输出数据.rgba = f打包四个二维邻值(邻值)
    [3] 否则如果 初始化失配 且 面编号 == 5: 输出数据.a = 立方体分辨率
    否则如果 非初始化失配: 输出数据 = f读取上一帧同面同坐标(通道0)

函数 f读取三维场(连续体坐标):
    体素基址 = f向下取整(连续体坐标 * (160,160,160)); 小数坐标 = f小数部分(...)
    [4] 八角值 = f按纹素地址与RGBA通道读取八个角(立方体通道0, 体素基址)
    返回 f三线性插值(八角值, 小数坐标)

函数 f读取二维场(平面坐标):
    四邻值 = f一次读取面1的RGBA(立方体通道0, 平面坐标); 返回 f双线性插值(四邻值, f小数部分(平面坐标 * 1024))

函数 f场景距离(世界点):
    扭曲点 = 世界点 + 0.1 * f正弦扭曲(世界点)
    二维细胞值 = f读取二维场(扭曲点.xy / 8 - 0.5)
    三维细胞值 = f读取三维场(f归一化(f旋转物体(世界点)) / 1.5)
    [5] 四对象距离 = f组合球形网壳铜色突起背景网与背墙(世界点, 二维细胞值, 三维细胞值)
    f保存全局四对象距离(四对象距离)
    返回 f最小值(四对象距离)

函数 f追踪(射线起点, 射线方向):
    行进距离 = 0
    [6] 最多循环 80 次:
        场距离 = f场景距离(射线起点 + 行进距离 * 射线方向)
        如果 f绝对值(场距离) < 0.001 * (1 + 0.05 * 行进距离) 或 行进距离 > 20: 结束循环
        行进距离 += 0.75 * 场距离
    返回 f最小值(行进距离, 20)

函数 f图像输出(输出颜色, 像素坐标):
    相机射线, 相机位置, 光源位置 = f生成旋转相机(像素坐标, 时间)
    命中距离 = f追踪(相机位置, 相机射线); 材质编号 = f选择最小全局对象距离()
    [7] 如果 命中距离 < 20: 表面颜色 = f计算差分法线纹理阴影遮蔽Fresnel与缓存假反射(通道0, 通道1, 材质编号)
    输出颜色 = (f伽马编码(f钳制(表面颜色, 0, 1)), 1)
```

### 逻辑梳理

1. Cube A 用自身通道 0 的 face 5.A 检查分辨率哨兵；失配时计算缓存，匹配时逐面回读上一帧，因此这是一次性场缓存而不是时间演化模拟。
2. face 0 将 160³ 三维 cellular 标量场分页到二维：每个纹素的 RGBA 保存连续四个 X 体素；face 1 则把二维 cellular 切片的当前、右、上、右上四值写进 RGBA。
3. Image 的通道 0 读取缓存：三维查询要按地址和通道取八角再三线性插值，二维查询只需一次 RGBA 读取再双线性插值；通道 1 是命中后的金属三向纹理。
4. `map` 用三维场切出旋转球体上的银色网壳和铜色突起，用二维场建立背景网与背墙，并把四个候选距离写入全局 `objID`。
5. 主射线对这个组合场最多步进 80 次；场并非严格 SDF，所以每步只走 `0.75*d`，命中阈值随深度略微放宽。
6. Image 在追踪结束后立即选出材质编号，再让六次法线、32 步阴影和五次 AO 重新查询场；这些辅助查询会覆盖 `objID`，但不会破坏已保存编号。
7. 金属纹理、Schlick Fresnel、镜面、缓存场假反射和直接光把等值面包装成蜂窝金属球；背景使用同一二维场形成呼应的细胞墙面。

### 关键算法

**1. RGBA 打包的是相邻 X 体素，不是四种字段。** 本例接入[立方体贴图中的三维体数据分页](../公共逻辑/立方体贴图中的三维体数据分页.md)。`dimsVox=(160,160,160)`，`scale=(4,1,1)`，所以实际纹素网格是 `dims=(40,160,160)`，共 1,024,000 个纹素槽；1024² face 的剩余 24,576 地址会按取模布局回绕。`funcFace0` 对每个纹素连续计算四次 `Voronoi(...).x`，经通道轮转写入 RGBA。这里的 `.x` 是平滑 cell 边界距离信号，四个通道属于同一字段的相邻样本。

**2. face 1 的 RGBA 是二维插值邻域。** `funcFace1` 固定一个 z 切片，在同一输出纹素中保存 `(0,0)`、`(1,0)`、`(0,1)`、`(1,1)` 四个 cellular 值。Image 的 `txFace1` 一次 cubemap 读取即可执行双线性混合。它不是三维体字段的第二通道，也不是 min/max 层级；它是专门供背景墙面使用的二维标量页。

**3. 分辨率哨兵冻结预计算结果。** Cube A 检查 face 5.A 是否等于 `iResolution.y`：不等时填 face 0、face 1 并在 face 5 写哨兵，相等时复制上一帧。face 0 和 face 1 每个初始化纹素各调用四次 `Voronoi`；每次含 125 次最近点和 343 次边界候选，故每纹素是 1872 次候选遍历。初始化分支的 `col` 没有统一清零，face 2 至 4 完全未赋值、face 5 只写 A；这些未初始化通道当前不被 Image 读取，但属于真实数据协议缺口。`gIFrame` 只用于编译器展开技巧，对非负帧号的循环下界没有改变。

**4. 三维读取要同时处理空间邻角与通道跨越。** `texMapSmoothCh` 把连续坐标乘 160，保存 `ip=floor(p)` 和小数权重；`ip.x&3` 选择当前 RGBA 通道，`(ch+1)&3` 处理下一个 X 体素，八次 `txChSm` 再完成三线性插值。它与公共逻辑的八角读取一致，但本例的地址函数还要在 X 每四格切换纹素。最近邻 `texMapCh` 是编译关闭的替代路径，只需一次读取但会暴露台阶。

**5. 预计算标量只参与构造，最终 `map` 才返回场距离。** 三维值先在单位方向上查询，再与球壳 `length(q)-1` 做平滑交、差和挤出，形成银色网与铜色突起；二维值与 z 平面组合成背景网和背墙。`objID` 保存四个距离而非单一材质整数，主追踪结束后比较四分量得到材质。正弦坐标扭曲、平滑布尔和插值 cellular 值使结果不是严格距离场。

**6. 实时读取成本和停止边界。** 主追踪 80 次、六点法线、32 步软阴影和五点 AO 最坏共 123 次 `map`。每次 `map` 包含八次三维 cubemap 读取和一次二维 cubemap 读取，即 1107 次；球体材质再读一次三维场作颜色、一次三维场沿反射方向作假反射，增加 16 次，最坏 1123 次 cubemap 读取。外部通道 1 的三向金属纹理另有三次二维采样。`trace` 以命中阈值、`t>20` 或 80 次预算停止，但只返回 `min(t,20)`；预算耗尽且 \(t<20\) 时仍会被 `mainImage` 误判为命中。

**7. “反射”再次采样的是 cellular 场，不是环境。** 表面先按四对象编号选金属底色和纹理，再计算漫反射、32 次软阴影、五次 AO、32 次幂镜面与 Schlick Fresnel。`txFace0(reflect(rd,n)/1.5)` 把反射方向当作体场坐标，返回结构化亮暗遮罩并按材质放大；它不会返回天空颜色，也不是 cubemap 环境反射。最终只做 gamma 编码，没有雾或额外后处理。

### 难点效果怎样形成

- **光滑蜂窝曲面来自离散缓存的八角重建：** RGBA 打包提高容量，三线性插值恢复连续标量。把 `texMapSmoothCh` 换成最近邻后，球体、背景和材质分区仍在，但网壳边缘会呈 160³ 体素台阶，法线和高光出现跳变。
- **中央球与背景使用两种不同分页：** face 0 是三维体场，face 1 是一次读取可重建的二维四邻域。删除 face 1 的 `sf2D` 接线后，中央球的网壳、突起和金属光照全部保留，背景细胞网与凸起退化为简单平面；这能验证两页不是同一个三维场的不同 LOD。
- **金属观感由真实光照和假反射叠加：** Fresnel、镜面、三向纹理负责基本金属层，反射方向的体场采样只增加结构化色斑。删除 `refCol` 后几何、纹理、阴影、AO 和 Fresnel 都保留，强烈的蓝红细胞状反射纹理消失，但不会改变轮廓。

## 其他信息

### 可复用技巧

- 3D 体素坐标和 2D texel 坐标都先转成一维 index，能简化 pack/unpack 逻辑。
- RGBA 四通道打包 x 方向相邻体素，可把 1024x1024 单 face 提升到 160^3 级别。
- 初始化 pass 写入分辨率标记，可避免每帧重新计算体数据。
- `objID` 在 `map()` 中缓存各对象距离，命中后可快速分材质。
- 预计算场不仅能用于表面距离，也能用于假反射、墙面纹理和颜色遮罩。

### 局限

- Pass 结构复杂，依赖 cubemap 输出和回读；本地预览若 cubemap 初始化或 face 映射不一致，结果可能偏差。
- Metadata 中存在 cubemap 侧面历史 404 记录，当前本地只确认基础 cubemap seed 文件存在。
- 体素分辨率和手动插值决定细节上限，仍无法完全等同实时高精度 Voronoi 计算。

### 教学拆解与改写

- 前端主题补充 `multi-pass-cubemap`, `packed-volume`, `voronoi-cellular`, `precomputed-isosurface`。
- 对本地 cubemap pass 初始化做样本抽检，确认 Cube A 输出被 Image 正确读取。
- 与 volume atlas、feedback buffer 和 packed texture 技术建立交叉引用。

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体。难度 5，定位：参考样本。

学习说明：

一个非常有工程价值的 cubemap 体数据打包样本。它展示了如何把昂贵的 3D cellular/Voronoi isosurface 预计算到 cubemap，再在 Image pass 中以平滑采样方式实时 raymarch。

学习要点：
- 这篇是 cubemap 预计算 3D cellular isosurface 的工程案例，重点是把纹理当小型体数据数据库。
- `dimsVox=160^3`，3D 体素坐标和 2D texel 坐标都先转一维 index，简化 pack/unpack。
- RGBA 四通道打包 x 方向相邻体素，使 1024x1024 单 face 能承载 160^3 级别数据。
- Cube A 初始化把 3D Voronoi/cellular field 写入 face0，把 2D slice/背景面数据写入 face1，并写标记避免每帧重算。
- `texMapSmoothCh()` 手动采样 8 个角并插值，把离散体素场平滑读回。
- Image pass 的 `surfFunc3D/2D` 读取预计算场，再由 `map()` 组合银色网、红铜突起和背景墙。
- `objID` 缓存各对象距离，命中后快速分材质；但完整效果依赖 cubemap pass 初始化顺序和 face 映射一致。

练习方向：
- 第一阶段从小尺寸 field 开始。把 16^3 或 32^3 的 3D scalar field 打包到 2D texture，练习 3D 坐标、一维 index、2D texel 坐标之间的往返映射；先输出坐标色和误差图，确认 pack/unpack 不是黑盒。
- 第二阶段加入 RGBA 四通道打包。让 x 方向相邻 4 个体素共用一个 texel 的 RGBA，写对应读取函数，并输出 unpack 后的绝对误差、边界错位和 channel 选择；这是理解 160^3 数据如何塞进 1024^2 face 的关键。
- 第三阶段写初始化 pass 标记。第一次运行时生成 cellular/Voronoi scalar field，后续帧检测标记避免重复计算；同时测试分辨率变化、reset、纹理未初始化时能否重新生成，避免前端展示时出现“偶然跑起来”的脆弱状态。
- 第四阶段实现手写 trilinear。对 8 个角采样并插值，和 nearest 采样、硬阈值采样并排比较；观察表面台阶、法线稳定性和读纹理成本，理解为什么离散体数据需要平滑读回。
- 第五阶段先做最小 isosurface raymarch。读回一个球形或简单噪声 field，找到 iso threshold 表面并估算法线；确认体数据读取正确后，再替换成 cellular/Voronoi 场。
- 第六阶段加入多材质 `objID`。让 `map()` 同时组合银色网、红铜突起和背景墙，并缓存各对象距离；命中后根据 `objID` 快速分材质，学习“预计算场”和“最终材质逻辑”如何分层。
- 第七阶段检查 cubemap face 协议。明确 face0 存 3D field，face1 存 2D slice/背景数据，Image pass 如何读取；把 face 映射、通道绑定和初始化顺序写成表格，因为这类 shader 的 bug 往往不是数学错，而是数据约定错。
- 最后把它归纳为 packed volume cache 专题案例：昂贵场预计算、通道打包、平滑采样、实时 raymarch 四段各自独立，可与体素锥追踪、asteroid debris、volume bunny 放在一起学习。

### 二次复查记录

这个条目应放在“预计算体数据与多 pass 打包”章节。它的视觉是 cellular metal surface，但真正值得学的是工程策略：把昂贵的 3D Voronoi/isovalue 预先写进 cubemap，再在 Image pass 中平滑采样，用有限的实时成本渲染复杂表面。

Common 里的 packed volume 坐标转换必须拆开讲。`dimsVox=160^3`、`cubemapRes=1024`、RGBA 四通道打包 x 方向相邻体素，这些设计说明 shader 并不只是“画几何”，也可以把纹理当作小型数据库。`texMapSmoothCh()` 手动做 8 角插值，则解决了离散体素读取的平滑问题。

教学手册里应把它和 feedback buffer、heightmap buffer、volume atlas 放在一起。它代表“先计算场，再渲染场”的路线；和普通 raymarch 每步实时算 Voronoi 相比，本例把成本转移到初始化 pass，换来更复杂的可采样场。前端查看器若要完整支持它，cubemap pass 初始化顺序就是关键。

### 质量审计记录

审计结论：这是 cubemap 预计算 3D cellular isosurface 的工程案例，应放在 geometry.voxel-grid / packed cellular volume cache 节点。它的重点不是蜂窝金属外观，而是把昂贵 3D Voronoi/isovalue 场预先打包进 cubemap，然后在 Image pass 中平滑读取。

教学拆解应先讲存储：`dimsVox=160^3`，RGBA 四通道打包 x 方向相邻体素，3D 坐标和 2D texel 都转一维 index 处理；Cube A 初始化时把 3D cellular field 写入 face0，把 2D slice/背景面数据写入 face1，并用标记避免每帧重算。Image pass 的 `texMapSmoothCh()` 手动取 8 角插值，`surfFunc3D/2D` 读回场数据，再由 `map()` 组合银色网、红铜突起、背景墙和材质 id。

质量边界：依赖 cubemap 输出/回读和 face 映射一致，体素分辨率决定细节上限。手册中应和 Asteroid Debris、Voxel Cone Tracing 一起组成 packed volume/cubemap 数据库专题。
