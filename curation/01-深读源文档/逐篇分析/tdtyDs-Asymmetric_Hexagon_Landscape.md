# Asymmetric Hexagon Landscape

```yaml
id: tdtyDs
name: Asymmetric Hexagon Landscape
author: Shane
source_url: https://www.shadertoy.com/view/tdtyDs
local_folder: assets/love-top-1000/000172-tdtyDs-Asymmetric_Hexagon_Landscape
render_sample: artifacts/render-samples/tdtyDs-Asymmetric_Hexagon_Landscape.png
deep_status: reviewed_visual_and_code
```

## 简介

一个预计算 cubemap 距离场驱动的非对称六边形地景。它先把 offset hex cell 的 2D 距离和高度烘到 cubemap，再在 Image pass 中挤出成可 raymarch 的块状城市/地形，并沿路径让相机穿行。

## 视觉理解

截图像低空掠过一片黑灰色几何城市/地形，地表由不规则六边形块组成，蓝白线条标出道路、边缘或窗格。画面更接近程序化“块状地景”而非自然地形。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::无UV表面的三向纹理投影与差分凹凸

函数 f初始化或保持立方体缓存(面编号, 像素坐标, 上一帧缓存):
    二维地址 = f按立方体面分辨率归一化并翻转纵轴(像素坐标)
    如果 上一帧缓存尚未建立 或 当前帧编号 < 1:
        [1] 四组距离 = f计算四个错位六边形距离(二维地址, 每组6个顶点)
        高度 = f计算周期梯度噪声高度(二维地址)
        如果 面编号 == 0: 输出 四组距离
        如果 面编号 == 5: 输出 (高度, 高度, 高度, 高度)
    否则:
        如果 面编号 == 0: 输出 f回读面0同址数据(上一帧缓存)
        如果 面编号 == 5: 输出 f回读面5同址数据(上一帧缓存)

函数 f查询挤出地景(世界点):
    二维地景点 = 世界点.xz; 垂直坐标 = 世界点.y
    面距离组 = f读取面0四通道距离(二维地景点)
    最近记录 = 无穷远
    循环 四个错位单元:
        单元编号, 局部点, 六个偏移顶点 = f还原当前六边形单元(二维地景点)
        [2] 高度 = f读取面5高度并按相机路径挖谷量化(单元编号)
        如果 高度处于水位: 高度 += f计算单元水面波动(单元编号, 时间)
        三维距离 = f挤出二维距离(面距离组[单元], 垂直坐标, 高度)
        如果 三维距离更近: 保存距离、单元编号、高度、局部点、顶点和二维距离
    地面距离 = 世界点.y
    [3] 返回 f取较小距离并更新全局命中属性(地面距离, 最近记录)

函数 f追踪并着色像素(像素坐标):
    射线起点, 射线方向, 灯位 = f沿路径生成相机射线(像素坐标, 时间)
    行进距离 = 0
    最多循环 96 次:
        场距离 = f查询挤出地景(射线起点 + 行进距离 * 射线方向)
        如果 f绝对值(场距离) < 0.001 * (1 + 0.1 * 行进距离) 或 行进距离 > 20: 结束循环
        [4] 行进距离 += 场距离 * (前32步取0.5, 其后取0.75)
    保存本次追踪留下的全局命中属性
    如果 行进距离 < 20:
        命中点 = 射线起点 + 行进距离 * 射线方向
        法线 = f六次场查询中心差分(命中点)
        [5] 材质 = f按高度与局部六边形属性生成屋顶侧面水体窗格(命中点, 法线, 已保存属性)
        材质 *= f三向纹理投影(iChannel1, 命中点 * 4, 法线)
        阴影 = f最多32步灯向可见度(命中点); 遮蔽 = f五点法线方向遮蔽(命中点)
        颜色 = f组合漫反射高光菲涅耳环境色(材质, 阴影, 遮蔽)
    否则: 颜色 = 黑色
    [6] 输出 f叠加距离雾并做平方根伽马校正(颜色, 行进距离)
```

### 逻辑梳理

1. Common 规定 `GSCALE=1/8`、六边形基准顶点、19 级高度和水位，并提供面 0/5 的自定义 cubemap 寻址；这里的 cubemap 是两张周期二维数据页，不是环境贴图，也不是完整三维体纹理。
2. Cube A 仅在首帧或输入缓存未建立时计算：每个 texel 对四个错位单元生成共享顶点偏移，逐个收缩六边形的 6 个顶点，再把四个 `sdPoly` 距离写入 face 0，把单通道噪声高度复制到 face 5 的 RGBA。
3. 后续帧由 Cube A 从自身 `iChannel0` 回读 face 0/5，形成静态缓存。源码没有给其余四个 face 的 `col` 赋初值，因此协议只允许通过 `tx0`、`tx5` 访问两个已定义面。
4. Image 的每次 `map` 先读取一次 face 0，随后为四个候选块各读取一次 face 5；路径函数在高度读取后挖低相机附近的谷地，再量化高度、叠水面波动并把二维块挤出到三维。
5. 主射线最多走 96 步，前 32 步只走估计距离的一半、后续走四分之三，并用随距离放宽的误差终止。`map` 通过 `gID/gV/gP/d2D/objID` 写全局命中属性，主追踪后必须先保存，避免法线、阴影和 AO 的后续查询覆盖它们。
6. 命中着色用保存的高度、顶点和局部坐标区分水、草地、建筑、顶面、侧面、边线与窗户；最后加入三向纹理、最多 32 步软阴影、5 点 AO、假环境反射和距离雾。

### 关键算法

**1. 首帧六边形距离缓存。** `df(uv)` 对四个错位中心执行一次，每个中心先由 `hash42B` 对共享顶点做可重复偏移，再用 6 次顶点收缩计算圆角预留，最后由 `sdPoly` 遍历 6 条边得到有符号距离。Cube A 只在 `textureSize(iChannel0,0).x<2 || iFrame<1` 时生成；之后回读自身。face 0 的 RGBA 对应四个候选块，face 5 的 RGBA 是同一高度值。其余 face 未定义，新增读取必须先补写入协议。

**2. 高度缓存与路径挖谷。** `hmBlock(idi)` 把世界平面单元编号减去 `path(z)`，缩小 16 倍后用 `tx5` 最近邻读取高度，再在路径横向距离约 0.75 内把高度混合到较低值，按 `LEVELS=19` 量化并钳到 `WLEV/LEVELS`。一次 `blocks` 固定执行 1 次 face 0 读取和 4 次 face 5 读取；路径随时间移动，所以静态高度缓存仍能产生动态通道。

**3. 二维距离挤出与全局属性载荷。** `opExtrusion(face1, q.z-h1, h1)` 把每个二维六边形变成从地面到 `2*h1` 的柱体，四个三维候选必须分别比较，不能先对二维距离取最小。胜者把 `id/height/gV/gP/d2D` 写到全局变量，`map` 再与 `p.y` 地面取最小并写 `objID`。这些变量是隐式返回值；任何额外 `map` 调用都会覆盖它们。

**4. 欠步进的非严格距离场追踪。** 本例接入 [SDF光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md) 的命中骨架，但 `face1Ext` 还叠加屋顶经验项，不再是严格 SDF，所以 `trace` 前 32 步乘 0.5、之后乘 0.75。停止条件是 `abs(d)<.001*(1+t*.1)`、`t>20` 或用完 96 步；耗尽 96 步且 `t<20` 时仍会进入着色，是需要保留的边界风险。主追踪理论上最多触发 96 次 `map`，即 480 次 cubemap 数据读取。

**5. 局部属性材质与三向纹理。** 高度决定建筑、土地和水，`d2D` 与顶高构造边缘环，六条边逐条建立窗格局部坐标。`tex3D` 接入 [无UV表面的三向纹理投影与差分凹凸](../公共逻辑/无UV表面的三向纹理投影与差分凹凸.md) 的投影部分：按 `max(n*n-.2,.001)` 归一化权重，对 `YZ/ZX/XY` 各采一次 `iChannel1`，共 3 次纹理读取；本例只调制颜色，没有执行差分凹凸的 12 次采样。

**6. 分层光照与雾。** 命中后法线固定增加 6 次 `map`，软阴影最多增加 32 次并在 `d<0` 或超过灯距时结束，AO 固定 5 次；按每次 `map` 的 5 次 cubemap 读取计，最坏额外为 215 次数据读取。水面才叠 `envMap` 的程序噪声反射，所有像素最终按 `smoothstep(t/20)` 混入天空雾并做 `sqrt` 近似伽马。

### 难点效果怎样形成

画面的第一层是 face 0 中连续拼接的非对称六边形距离。偏移来自共享顶点地址而不是每个块独立随机，所以相邻块仍能对接；圆角则在预计算时先收缩顶点再减回距离。第二层是 face 5 的低频高度与 19 级量化，`path` 只在读取后动态挖谷，让地形既保持缓存效率又给运动相机留出视线。第三层是挤出后保存的局部几何属性，它们把同一柱体细分成顶面、侧面、黑边和逐层窗格。最后三向纹理、阴影、AO、水面假反射和远雾把规则块阵列变成可读的低空地景。

删掉路径挖谷后，几何缓存仍正确，但高块会频繁封住前进镜头；关闭 `OFFSET_VERTICES` 后接缝保持稳定，轮廓会退化成规整六边形网格；移除窗格循环只会消失建筑尺度线索，不改变 raymarch 轮廓；若用运行时 `sdPoly` 替换 face 0 缓存，每次 `map` 都要重算四组六边形边距离，画面接近但主追踪成本会显著上升。

## 其他信息

### 可复用技巧

- 复杂 tiling 的 2D 距离场可预计算到 cubemap/texture，再用于主 pass extrusion。
- 非规则六边形要保持边界拼接，offset vertices 的精度比随机性更重要。
- 返回全局 block ID、局部顶点和 2D 距离，能在着色阶段画窗户、边线和不同高度材质。
- 地景相机路径和 height map 挖谷结合，可以让穿行镜头始终有可读通道。

### 局限

- Cubemap 预计算和 Image pass 强耦合，换 renderer 或采样过滤要仔细验证。
- 距离场并非处处严格 Lipschitz，trace 和 shadow 中有不少经验性缩短/放宽。
- 源码体量大，tiling、height、material 和 camera 逻辑交织，维护成本高。

### 原有教学记录

三 pass：Common 定义 offset hexagon、hash、height map、polygon SDF 和 extrusion 工具；Cube A 预计算 wrapped distance fields 和 height map；Image 用 cubemap 数据 raymarch 挤出的六边形块。Common 中 `OFFSET_VERTICES`、`QUANTIZE_HEIGHT`、`QUANTIZE_WATER`、`LEVELS=19`、`WLEV=7.22` 控制地形形态。

Cube A 的 `df` 每个 repeat cell 内处理 4 个 block center，并用 6 个 offset vertices 构造非对称六边形。它把 face distance 写入 cubemap face 0，把高度图写入 face 5。Image 的 `hmBlock` 从 face 5 取高度，并沿 `path(z)` 挖出相机通行谷地；`blocks` 从 face 0 取四个距离场，对每个六边形块做 extruded pylon 距离比较。`map` 把地面和 blocks 取 min，`trace` 96 步 marching，命中后根据 `gID/gV/gP/d2D` 还原 block ID、顶面/侧面、窗户和水面/建筑/草地材质。

#### 教学拆解建议

- 标签建议：cubemap precompute、offset hexagon、extrusion、height quantization、城市地景、path valley。
- 手册中应画出 `Cube A face0/face5 -> blocks extrusion -> material globals`。
- 可与普通 hex tiling 区分：本条的价值在 buffer/cubemap 预计算和 3D 挤出。

#### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体。辅助关联：地形、山谷、沙漠与自然场景、SDF 基元、布尔组合与 Raymarching、多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：参考样本。

学习说明：

一个预计算 cubemap 距离场驱动的非对称六边形地景。它先把 offset hex cell 的 2D 距离和高度烘到 cubemap，再在 Image pass 中挤出成可 raymarch 的块状城市/地形，并沿路径让相机穿行。

学习要点：
- 复杂 tiling 的 2D 距离场可预计算到 cubemap/texture，再用于主 pass extrusion。
- 非规则六边形要保持边界拼接，offset vertices 的精度比随机性更重要。
- 返回全局 block ID、局部顶点和 2D 距离，能在着色阶段画窗户、边线和不同高度材质。
- 地景相机路径和 height map 挖谷结合，可以让穿行镜头始终有可读通道。
- cubemap 在这里是距离场和高度图缓存，不是环境反射；重点是把昂贵 2D 图案预计算后再做 3D 挤出。

练习方向：
- 先实现一个 offset hexagon 的 2D polygon distance，并用 debug 色显示边界和接缝是否连续。非对称六边形的关键不是随机，而是 offset vertices 后仍然保持相邻块接缝精确；接缝一旦破，挤出后会变成明显裂缝。
- 在 Cube A 中把 face 0 用来存 2D face distance，把 face 5 用来存 height map，单独预览两张缓存。这里的 cubemap 是距离场和高度缓存，不是环境反射；把缓存图看清楚，才能理解为什么主 pass 能更轻。
- Image pass 读取缓存，把 hex block 按高度挤出成 pylon，并逐步加入 ground、water 和 building 区分。先只做高度挤出，再加水位和材质分类，避免一开始就被窗户、边线和雾效掩盖几何逻辑。
- 把 `gID`、`gV`、`gP`、`d2D` 传到材质层，用它们画窗户、边线、高度分段和局部顶面/侧面差异。这些局部信息让同一个挤出块可以拥有窗户、边缘线和高度层次，是从距离缓存到城市/地景材质的桥梁。
- 用 `path(z)` 在 height map 中挖出相机通行谷地，比较有无 valley 时镜头穿行的可读性。大型程序地景不仅要生成块，还要为镜头设计通道；否则复杂地形很容易遮挡视线或缺少方向感。
- 做 cubemap face 调试图：face 0 的距离场、face 5 的高度图、采样过滤结果和边界 wrap 分别显示。这里的 cubemap 是数据缓存，必须让缓存内容可见。
- 建立接缝误差测试：放大相邻 offset hexagon 接缝，记录顶点偏移、距离场符号和挤出裂缝。非对称六边形最怕随机顶点导致接缝不闭合。
- 输出 extrusion 分解：2D 多边形距离、挤出高度、顶面距离、侧面距离和最终 `min` 分别显示。这样能把“2D 缓存 -> 3D 块”讲清楚。
- 做路径谷地可视化：显示原始高度、被 path 挖低后的高度、相机轨迹和遮挡风险区域。程序地景要服务镜头，不只是生成满屏图案。
- 前端学习页建议把它放在“预计算距离缓存 + 主 pass 挤出”的架构案例，并提示本地 previz cubemap 面可能不完整，应以运行 pass 为准。

### 二次复查记录

这条应放进“预计算距离场与挤出地景”章节。Cube A 是关键：`df(uv)` 为每个 repeat cell 计算四个 offset hexagon 的 2D face distance，存入 cubemap face 0；`hm(uv)` 生成高度图，存入 face 5。Image pass 再通过 `tx0/tx5` 读取这些缓存，把复杂 2D tiling 转成可 raymarch 的 extruded block。

非对称六边形的难点在拼接精度。`OFFSET_VERTICES` 对六个顶点做小范围 hash 偏移，但源码特意保持偏移数值简单，避免相邻 cell 接缝对不上。每个 block 命中后还会保存 `gID`、`gV`、`gP`、`d2D`，用于判断局部顶面、侧面、窗户、边缘线、水位和材质。

相机路径也参与地形设计。`hmBlock` 从 height map 取高度后，会用 `path(p.y)` 挖出一条跟随相机的低谷，让穿行镜头不被高块挡死。手册中应把这条作为“为了实时性能，把昂贵的 2D 图案预计算，再在主 pass 做 3D extrusion”的大型案例。

### 质量审计记录

审计结论：这条应归入“大型预计算距离场地景”，不是普通 hex tiling。它的关键是 Cube A 先把 offset hexagon 的 2D distance field 和 height map 烘进 cubemap face，再由 Image pass 读取这些缓存做 3D extrusion 和材质判定。

教学拆解应明确 pass 关系。Common 定义 `OFFSET_VERTICES`、`QUANTIZE_HEIGHT`、`QUANTIZE_WATER`、`LEVELS`、`WLEV`、hash、height map、polygon SDF 和 cubemap 采样辅助；Cube A 的 `df` 计算四个 block center 的非对称六边形距离，face 0 存距离，face 5 存高度；Image 的 `hmBlock/blocks/map/trace` 再把缓存转换为可 marching 的块状地景。

这条特别适合讲“为什么 buffer/cubemap 预计算不是多余复杂度”。非对称六边形需要 offset vertices 保持接缝精度，主 pass 如果每步都算完整 2D 多边形距离会很重；预计算后，主 pass 可以把精力放在挤出高度、相机路径挖谷、窗户线、边缘线、水位和材质上。

质量边界：本地 media map 里 cubemap 预览资源存在多面 404，但 shader 本身有 Cube A 输出链路；前端应优先运行 cubemap pass，而不是依赖下载到的 previz cubemap 面。源码没有明确许可证，且作者也在注释中说明是 proof of concept、compile time 长、维护复杂；知识库应把它标成高复杂度架构案例。
