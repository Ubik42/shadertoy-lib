# Voxel Terrain Minmax Traversal

```yaml
id: csscD4
name: Voxel Terrain Minmax Traversal
author: gelami
source_url: https://www.shadertoy.com/view/csscD4
local_folder: assets/love-top-1000/000140-csscD4-Voxel_Terrain_Minmax_Traversal
thumbnail: assets/love-top-1000/000140-csscD4-Voxel_Terrain_Minmax_Traversal/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_texture_input
```

## 简介

Voxel Terrain Minmax Traversal 是一个把高度场压进 cubemap，并用 minmax mipmap/quadtree traversal 加速体素地形求交的复杂地形 shader。画面上是块状峡谷、草地、蓝天和云，但知识库里更值得索引的是它的数据组织方式：cubemap 不只是环境贴图，而是承载高度、标记和层级 minmax 的查询结构。它适合作为“体素地形加速结构”“高度场转体素渲染”“cubemap 作为 GPU 数据容器”的重点案例。

## 视觉理解

本地缩略图呈现的是一段体素化峡谷/台地地形：画面下方是块状岩层和草面，远处有蓝天、云层和轻微雾化，整体像 Minecraft 风格的自然地貌，但用更连续的光照、雾和纹理细节包装。它应主要归入 terrain-nature、voxel-rendering、raytraced-landscape，而不是普通云天空或抽象纹理。

原始标签包括：3d, raytracing, terrain, voxel, quadtree, traversal, minmax。

原始描述线索明确写了“Rendering voxel terrain using minmax mipmaps/quadtree displacement mapping”，并说明鼠标可拖拽观察。这里的重点不是地形纹理本身，而是把高度场和 mip/minmax 信息塞进 cubemap 后，用 quadtree/minmax traversal 加速体素地形求交。

## 代码理解与教学拆解

### 整体流程伪代码

```text
函数 f立方体缓存(输出数据, 像素坐标, 面编号):
    [1] 如果 面编号 == 0:
        原始高度 = f亮度(f线性化(f采样纹理(高度纹理通道1, 像素坐标)))
        量化高度 = f向下取整(原始高度 * 1024 * 0.1)
        特殊标记, 量化高度 = f按哈希加入草片或加高块(像素坐标, 原始高度, 量化高度)
        输出数据 = (f饱和(量化高度 / (1024 * 0.1)), 0, 0, 特殊标记)
    [2] 否则如果 面编号 == 1:
        层级 = f由横向区间取得层级(像素坐标.x)
        如果 层级 > 8 或 像素坐标.y 超出层级尺寸: 返回 (0,0,0,0)
        上一帧四个子格最大高 = f最近邻读取四格(自反馈立方体通道0, 层级 - 1)
        输出数据.r = f最大值(上一帧四个子格最大高)
    否则: 输出数据 = (0,0,0,0)

函数 f层级地形遍历(射线起点, 射线方向, 起始距离, 终止距离):
    如果 帧号 < 8 或 射线背离高度区间: 返回 未命中
    层级 = 8; 格宽 = 1 / (f层级尺寸(层级) * 0.1); 行进距离 = 0; 当前点 = 射线起点; 当前格 = f定位格(当前点.xz, 格宽)
    最多循环 256 次:
        层级数据 = f最近邻读取层级页(图像通道0, 当前格, 层级)
        最大高度 = 层级数据.r
        出格距离, 出格轴 = f射线到当前方格出口(射线起点, 射线方向, 当前格, 格宽)
        [3] 如果 当前点.y < 最大高度 或 出格点.y < 最大高度:
            如果 层级 == 0: 返回 f解析最细体素或特殊草片命中(...)
            层级 -= 1; 格宽 *= 0.5; 当前格 = f选择包含候选点的子格(...)
            继续循环
        [4] 如果 出格距离 + 起始距离 > 终止距离 或 出格点离开高度区间: 返回 未命中
        行进距离 = 出格距离; 当前点 = 射线起点 + 行进距离 * 射线方向; 当前格 = f跨到相邻格(当前格, 出格轴, 格宽)
        如果 当前格离开父格 且 层级 < 8: 层级 += 1; 格宽 *= 2; 当前格 = f定位父格(...)
    返回 预算耗尽未命中

函数 f图像输出(输出颜色, 像素坐标):
    相机射线 = f由路径相机生成射线(像素坐标, 时间, 鼠标)
    [5] 主命中 = f层级地形遍历(相机射线, 高度区间入口, 200)
    [6] 阴影命中 = f层级地形遍历(主命中点, 太阳方向, 0, 200); 未使用反射命中 = f层级地形遍历(主命中点, f反射方向(...), 0, 200)
    [7] 表面颜色 = f混合岩层草地体素遮蔽(图像通道0, 图像通道1, 图像通道2, 主命中)
    输出颜色 = f色调映射(f合成太阳假云雾(图像通道3, 表面颜色, 阴影命中))
```

### 逻辑梳理

1. Cube A 的 face 0 从通道 1 高度纹理取得二维亮度，量化成体素层高写入 R，并把草片或额外加高块的类别写入 A；它存的是二维高度页，不是三维体纹理。
2. Cube A 的 face 1 把 LOD 1 至 8 横向铺在同一面，每个输出格从上一帧的低一级读取四个子格并写最大高度，因此完整最大值金字塔要经过八帧传播。
3. Image 把世界坐标的 XZ 平面映到高度格，从 LOD 8 粗格开始；当前格的最大高度只回答“这一格是否可能挡住射线”。
4. 可能相交时下降到子格，确认整格为空时直接跨到格边；跨出父格再回升一级，以粗粒度继续跳过远处空区。
5. 到达 LOD 0 后，普通高度柱直接给出顶面或侧面命中；A 通道标记为 1 的格还会解析求交两张交叉草片。
6. Image 对主射线和太阳阴影各执行一次同样的层级遍历，并额外执行一次结果未被消费的反射遍历；命中后再读取原始高度纹理估法线，并以邻接占据构造体素 AO。
7. 岩层、草面、太阳、二维假云、雾和 ACES/sRGB 变换最终形成连续光照包裹的块状峡谷。

### 关键算法

**1. 基础页保存量化高度与离散标记。** `mainCubemap` 先把 Cube A 通道 1 的 sRGB 高度纹理转线性并取亮度，执行
\[
q=\lfloor L\cdot1024\cdot0.1\rfloor,\qquad h=q/(1024\cdot0.1).
\]
`L` 是原始亮度，`q` 是整数层数，`h` 是写入 R 的归一化高度；LOD 0 的世界格宽同样是 \(1/(1024\cdot0.1)=0.009765625\)，所以高度量化与体素尺寸一致。A=1 表示顶层要尝试交叉草片，A=2 至 5 表示额外加高和材质类别。Cube A 元数据还声明了通道 2 纹理，但 `cubemap.glsl` 没有读取它。

**2. 跨帧构建的只有最大高度金字塔。** face 1 用 `LOD_TEX_START/END` 把 512、256、128 直到 4 的各级页面横向拼接；每个格读取上一帧低一级的四个值并取 `max`。因此它虽然以 “minmax” 命名，实际缓存没有最小值，只有可用于保守剔除的最大高度。一级依赖前一帧一级，`trace` 用 `iFrame < MAX_LOD` 禁止前八帧进入遍历。源码中的 `prev` 采样、`hres`、`px` 和 `p` 都不参与输出，是额外的死读取或死变量。

**3. 最大高度驱动 LOD 下降与回升。** `trace` 在当前 XZ 格计算射线离开格子的参数 \(t_F\)，比较当前点和出口点的 Y 与缓存最大高度。只要区间可能穿过地形，就把格宽减半并下降一级；确定为空时直接推进到 \(t_F\)。跨出当前父格后再把格宽加倍、回升 LOD。它不是 sphere tracing，也不是每格占据 DDA：格内判据来自二维高度上界，层级状态决定跳空尺度。

**4. 命中与停止是显式状态机。** 最细层普通格以当前点低于高度或射线与顶面相交为命中；A=1 时改为两张随机朝向竖直矩形和下方顶面的解析求交。未命中停止条件是 `tF+tmin>tmax`、射线离开 \([0,MAX_HEIGHT]\) 或 256 次预算耗尽。预算耗尽直接返回 `false`；而函数开头在 `iFrame<8` 或射线已背离高度区间时早退在 `hit` 初始化之前，Image 随后仍读取 `hit.t/type`，启动阶段存在未初始化输出风险。

**5. 屏幕射线与地形坐标协议。** `mainImage` 用 Catmull-Rom 路径得到相机位置和目标，再把屏幕中心坐标变成世界射线。若相机在高度上界之上且射线向下，先解析进入 \(y=1\) 平面的参数作为 `tmin`；`trace` 内部以该入口重置射线起点，返回值再与入口距离相加。Image 通道 0 是层级 cubemap，通道 2 是同一基础高度纹理，只在四次 `map` 调用中为 X/Z 中心差分法线服务。

**6. 三次层级遍历中有一次完全无效。** 每像素固定发起主射线、太阳阴影和反射三次 `trace`，每次最多 256 次层级读取，因此最坏是 768 次层级 cubemap 采样。规则体素命中还会有两次基础页读取和 `voxelAo` 的八次邻接占据读取，达到 778 次 cubemap 读取；阴影通常提前停止。`hitR/isHitR` 在反射追踪后再未使用，删除这一次调用会在当前源码下保持画面不变，并最多省去 256 次层级查询。

**7. 方块感来自几何法线、占据 AO 与连续材质共同叠加。** 命中侧面使用跨格轴法线，顶面使用 Y 法线；八个邻格占据经过 `vertexAo` 形成四顶点 AO，再按面内坐标双线性混合。Image 通道 1 提供岩石/草地纹理，通道 3 提供层纹扰动和四频假云；云只在未命中天空分支中以二维噪声、偏移阴影和雾合成，不是体积积分。

### 难点效果怎样形成

- **远距离仍能保留尖峰地形：** 最大高度页给粗格保守上界，下降到 LOD 0 才决定真实命中。若把四子格 `max` 换成平均值，整体高度纹理和材质仍在，但孤立高柱会被低估，射线会把含峰值的粗格当空区跨过，出现缺块。
- **块状轮廓与柔和表面并存：** traversal 命中的是离散高度柱，侧面法线和占据 AO 保留方块边；原始高度差分、岩层纹理、雾和假云只在着色层软化观感。删除 `voxelAo` 后地形轮廓、材质和阴影仍保留，但格角接触处的压暗消失，块体更像互不接触的平面片。
- **加速结构和视觉层彼此独立：** 将层级查询全部替换为 LOD 0 逐格穿越，最终可保持同一高度与材质，但远景空区需要跨越大量细格，步数和超预算概率显著增加。相反，删除未使用的反射 `trace` 不改变任何可见层，只减少成本。

## 其他信息

### 可复用技巧

- 把高度场和 mip/minmax 信息编码到 cubemap face 中，绕开普通 2D texture mip 结构不方便存自定义层级数据的问题。
- 先用粗 LOD 做“可能命中”判断，再逐级细分到 voxel/cell 级别，可显著减少地形 ray traversal 的无效步进。
- 在高度场之上叠加 `getVoxel` 和 `intersectObject`，可以把连续高度图转成块状地形、草、特殊物件等混合表达。
- 体素 AO 可以用邻接块占用情况快速估计，比纯法线/噪声 AO 更贴合块状地形边缘。
- 远景云层不必总上体积积分；2D 云 + 假阴影 + 雾能在地形 shader 中提供足够空间层次。

### 局限

- 该 shader 依赖多张地形/细节纹理和 cubemap 预览资源，本地资源完整性会影响最终画面一致性；当前历史拉取中 cubemap 部分 face 曾出现过预览路径 404，需要渲染时再核对实际可用资源。
- 算法理解成本高，重点不在“复制视觉”，而在理解 minmax mip 层如何驱动 traversal。
- 如果要迁移到普通 WebGL/Three.js 工程，建议把 cubemap 数据结构重做成明确的 2D texture array 或多张纹理，调试会更直观。

### 教学拆解与改写

- 用本地渲染器确认 cubemap face/mipmap 生成链路是否和 Shadertoy 一致。
- 画一张 `Cube A -> Image.trace -> shade` 的数据流图，便于后续 AI 检索时快速定位核心算法。
- 如果做教学文档，可单独拆出“minmax traversal 如何下降/上升 LOD”的伪代码。

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间。辅助关联：地形、山谷、沙漠与自然场景、高度场追踪：海面、地形与单值表面、多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体。难度 5，定位：参考样本。

学习说明：

Voxel Terrain Minmax Traversal 是一个把高度场压进 cubemap，并用 minmax mipmap/quadtree traversal 加速体素地形求交的复杂地形 shader。画面上是块状峡谷、草地、蓝天和云，但知识库里更值得索引的是它的数据组织方式：cubemap 不只是环境贴图，而是承载高度、标记和层级 minmax 的查询结构。它适合作为“体素地形加速结构”“高度场转体素渲染”“cubemap 作为 GPU 数据容器”的重点案例。

学习要点：
- 把高度场和 mip/minmax 信息编码到 cubemap face 中，绕开普通 2D texture mip 结构不方便存自定义层级数据的问题。
- 先用粗 LOD 做“可能命中”判断，再逐级细分到 voxel/cell 级别，可显著减少地形 ray traversal 的无效步进。
- 在高度场之上叠加 getVoxel 和 intersectObject，可以把连续高度图转成块状地形、草、特殊物件等混合表达。
- 体素 AO 可以用邻接块占用情况快速估计，比纯法线/噪声 AO 更贴合块状地形边缘。

练习方向：
- 第一阶段只做数据容器。把基础高度、特殊块标记、占用状态和 minmax mip 层编码进 cubemap 或多张纹理，逐层画出 face、LOD、height/max 值和标记调试图。先确认 GPU 数据结构可读，再写 traversal。
- 第二阶段实现寻址工具。复刻或重写 `cubePosToUV`、`cubeUVToPos`、LOD 采样、nearest 采样和 face 选择，做坐标往返一致性测试。这个阶段把 cubemap 当数据容器理解，而不是环境贴图。
- 第三阶段写 minmax traversal 状态机。`trace` 从粗 LOD 开始，用当前 cell 的 minmax 高度判断是否可能命中；有命中风险则下降 LOD，确认空区域则跨过 cell 并回升。给每个像素输出当前 LOD、下降次数、回升次数和跨 cell 次数。
- 第四阶段接体素表达。命中后再调用 `getVoxel`、`intersectObject`、voxel AO 和材质分支，把高度场变成块状地形、草和局部物件。练习时保持“加速结构、体素表达、最终着色”三层开关独立。
- 第五阶段和普通高度场 march 对照。用相同地形跑固定步长/普通 sphere march/minmax traversal 三版，记录空跑步数、命中稳定性、近景细节和远景速度。这样能看清层级信息跳过空空间的价值。
- 第六阶段写迁移方案。文档中说明 Shadertoy cubemap hack 适合展示，但工程中更建议显式 2D texture array、多纹理 mip 或 compute 预处理。配一段 LOD 下降/上升伪代码和 Cube A -> Image 数据流图。

前端展示补充：

- 增加 cubemap-data-container viewer。显示 Cube A 各 face、基础高度、特殊标记、min/max LOD 层、`cubePosToUV/cubeUVToPos` 往返和采样 LOD。
- 做 minmax-traversal state panel。逐像素输出当前 LOD、cell 边界、可能命中判断、下降 LOD、跨 cell、回升 LOD 和总 traversal 次数。
- 建 terrain-expression split。分层显示高度场命中、`getVoxel` 块状化、`intersectObject` 草/特殊物件、voxel AO、纹理材质和假云/雾。
- 做 migration-design notes。对比 Shadertoy cubemap hack、2D texture array、多纹理 mip、compute 预处理四种工程化数据结构选择。
- 前端展示建议：提供 CubeA-to-Image graph、LOD minmax debug, traversal path overlay、voxel/AO/material toggles、fixed-march-vs-minmax comparison、resource completeness warning、license-unknown badge 和“cubemap minmax 体素地形遍历非普通高度场 march”提示。

### 二次复查记录

这条是“GPU 数据结构辅助 ray traversal”的重点案例，不能只当 voxel terrain 看。Cube A 先把高度/标记写入 cubemap face 0，再在 face 1 逐级从上一 LOD 采样 2x2 邻域写入 max 值，形成 minmax mip/quadtree 数据。`common.glsl` 的 `cubePosToUV`、`cubeUVToPos`、`SampleCubemapLod` 等函数把 cubemap 变成可寻址数据容器。

Image pass 的 `trace` 是核心学习点：从较粗 LOD 出发，用当前 cell 的 minmax 高度判断射线是否可能命中；可能命中就下降 LOD，确认空区域就跨过 cell 并回升。相比固定步长高度场 march，这种 traversal 用层级信息跳过大量空空间。命中后 `getVoxel`、`voxelAo` 和 `intersectObject` 把高度场转成块状地形、草和局部物件，再由 `shade` 处理纹理、雾、假云和 ACES。

教学上它和 `Desert Passage II` 可以组成“cubemap 不是只能做环境贴图”的专题：一个缓存表面函数，一个缓存地形 minmax 层。迁移到普通工程时更建议用 2D texture array 或显式 mip texture 管理数据，调试比 cubemap hack 更直观。它的难点在 LOD 下降/上升状态机，手册应配伪代码和数据流图。

### 质量审计记录

审计结论：这是体素地形和 minmax mip/quadtree traversal 的重点工程案例，学习价值主要在 GPU 数据组织和跳空遍历，而不是单纯 Minecraft 风格画面。它应放在 geometry.voxel-grid / terrain traversal 核心节点，并与“cubemap 作为数据容器”专题交叉引用。

教学拆解应按数据流讲：Cube A 先把高度/标记和 minmax 层写入 cubemap face，Common 提供 cubemap 坐标和 LOD 采样工具，Image 的 `trace` 从粗 LOD 开始判断 ray cell 是否可能命中，可能命中则下降到更细层级，确认空区域则跨 cell 并回升。命中后 `getVoxel/voxelAo/intersectObject/shade` 才负责块状地形、草、AO、纹理、雾和假云。这样能避免读者只盯着最终景观，忽略真正的加速结构。

质量边界：本地资源完整性、cubemap face/mipmap 生成顺序会直接影响结果；算法迁移到普通 WebGL/Three.js 时更适合改成显式 2D texture array 或多纹理 mip 结构。手册中应配 LOD 下降/上升伪代码和 Cube A 到 Image 的数据流图。
