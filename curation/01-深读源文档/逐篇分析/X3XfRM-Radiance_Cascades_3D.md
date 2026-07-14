# Radiance Cascades 3D

```yaml
id: X3XfRM
name: Radiance Cascades 3D
author: Mathis
source_url: https://www.shadertoy.com/view/X3XfRM
local_folder: assets/love-top-1000/000255-X3XfRM-Radiance_Cascades_3D
render_sample: artifacts/render-samples/X3XfRM-Radiance_Cascades_3D.png
deep_status: reviewed_code_preview_limited_radiance_cascades_cubemap
```

## 简介

一个把 Radiance Cascades 思路扩展到 3D 的实时全局光照实验。它用 cubemap pass 存储多级方向探针，再在主画面中把探针间接光、太阳直射、材质和反射合并，用 shader 展示多次反弹光照的近似方案。

## 视觉理解

本地截图基本是黑底上的白色几何/cubemap 切片，无法代表作者原始目标效果。结合代码和说明看，这个 shader 目标是 3D Radiance Cascades 全局光照实验，而不是抽象黑白图案；当前预览很可能受 cubemap pass、时间累积或本地渲染链路限制。

## 代码理解与教学拆解

### 整体流程伪代码

```text
函数 f可见父层样本(父层地址, 父探针位置, 当前探针位置):
    父命中距离 = f采样上一帧通道3(父层地址.反向方向格).w
    如果 父命中距离 < -0.5 或 f探针间可见(父命中距离, 父探针位置, 当前探针位置):
        返回 (f求和上一帧父层四象限(父层地址), 1)
    返回 (0, 0)
函数 f立方体缓存(立方体方向):
    历史值 = f采样上一帧通道3(立方体方向)
    图集坐标 = f立方体方向转图集(立方体方向, 面宽1024)
    如果 f在有效图集外(图集坐标, 宽1024, 高3072): 返回 历史值
    [1] 表面数据 = f解码硬编码表面(图集坐标)
    [2] (层级, 探针位置, 半球方向, 射线长度) = f解码层级方向格(图集坐标, 表面数据)
    命中 = f解析场景求交(探针位置 + 0.001 * 表面数据.法线, 半球方向, 射线长度)
    如果 命中为天空: 辐射 = f天空光(半球方向); 命中距离 = -1
    否则如果 命中为普通正面:
        辐射 = f求和上一帧命中表面四象限(命中.图集地址)
        辐射 += f可见太阳直射(命中点, 命中.法线)
        辐射 *= 命中.材质色; 命中距离 = 命中.距离
    否则: 辐射 = 0; 命中距离 = 命中.距离
    [3] 辐射 *= f方向格立体角(层级, 半球方向) * f余弦权重(半球方向, 表面数据.法线)
    如果 层级 < 5:
        [4] 父层值 = f双线性合并四个可见父层样本(上一帧通道3, 探针位置)
        辐射 = f按命中距离混合(辐射, 父层值)
    返回 (辐射, 命中距离)
函数 f图像输出(像素坐标):
    (相机位置, 世界射线) = f构造环绕相机(像素坐标, 时间, 鼠标)
    [5] 首命中 = f解析场景求交(相机位置, 世界射线, 1000000)
    如果 首命中为镜面: 可见命中 = f解析场景求交(首命中点, f反射方向(世界射线, 首命中.法线), 1000000)
    否则: 可见命中 = 首命中
    如果 可见命中为天空: 颜色 = f天空光(f命中对应射线方向(可见命中, 世界射线))
    否则: 颜色 = (f求和当前帧通道3中命中表面四象限(可见命中.图集地址) + f可见太阳直射(可见命中点, 可见命中.法线)) * 可见命中.材质色
    [6] 输出颜色 = (f伽马编码(fACES映射(f非负钳制(颜色))), 1)
```

### 逻辑梳理

1. Common 只提供世界空间解析求交。`HIT.t/n/c` 是距离、法线和材质标记，`HIT.uv/uvo/res` 把命中表面局部坐标接回 surface-probe 图集；`TraceRay()` 固定测试解析基元，不做 SDF 步进。
2. Cube A 的通道 3 是自身上一帧 cubemap。入口先读历史 texel；`1024×3072` 有效图集外原样保留历史，内部则按地板、顶面、四壁和内部墙两面解码世界表面。元数据声明的通道 0 Buffer 没有被 GLSL 读取，工程也没有对应 Buffer Pass。
3. 每块表面按层级 0..5 划分。`probeSize=2,4,8,16,32,64` 使探针位置逐层变稀、方向格逐层变密；射线长度依次为 `0.0625,0.125,0.25,0.5,1,10000`。
4. Cube A 每个有效 texel 只追一条确定性半球射线。天空写 RGB 与 `A=-1`；普通表面从上一帧命中表面缓存取一次 bounce，再加太阳直射并乘材质色；镜面只写命中距离。
5. 层级 0..4 从上一帧父层读取四个空间邻居，先用父探针反向射线的 `A` 命中距离估计可见性，再双线性合并；层级 5 是不再上合并的终端远场。跨帧父层和 bounce 共同产生传播延迟。
6. Image 在 Cube A 当前帧输出完成后读取通道 3。普通命中直接查当前缓存；镜面命中先追一条反射射线，再查第二表面缓存；两者至多再追一条太阳遮挡射线，未命中返回天空。
7. 最终只做非负钳制、ACES 与 0.45 次幂。Image 没有历史积累；Cube A 没有随机采样、相机重投影或显式重置，缺失历史依赖绑定的 cubemap 预览资源，动态变化只能逐帧传播。

### 关键算法

**1. 世界表面与 cubemap 图集使用同一寻址协议。** `mainCubemap()` 把 `rayDir` 主轴面反解成宽 1024 的二维地址，只更新 `DFBox(UV,vec2(1024,3072))<0`。前 1536 行放房间六面，后 1536 行的 `x<256` 放内部墙两面；每块保存世界空间 `gPos/gTan/gBit/gNor` 和 `gRes`。`TraceRay()` 返回 `uv/uvo/res`，让 probe bounce 和 Image 都能把世界命中点映回同一表面缓存。越界 Cube A texel 保留上一帧；Image 通道 3 读取当前帧 Cube A，而 Cube A 通道 3 读取自身上一帧，二者数据时序不同。提取资源中只有 `cubemap00.png` 存在，其余五个 face 记录为 404，故本地单帧预览不能替代完整反馈运行。

**2. 一个层级公式同时决定空间密度、方向分辨率和射程。**
```glsl
float probeCascade = floor(mod(UV.y, 1536.)/256.);
float probeSize = pow(2., probeCascade + 1.);
vec2 probePositions = gRes/probeSize;
float tInterval = probeSize/32.;
if (probeCascade > 4.5) tInterval = 10000.;
```
`gRes/probeSize` 是每轴探针数，`probeSize` 又是每探针的方向方格边长。方格 Chebyshev 外圈产生 `theta`，周长 `4+8*floor(probeThetai)` 产生 `phi`，再由表面 TBN 转成世界半球方向。注释称“5 cascades”，可执行索引却是 0..5；准确说法是 0..4 五个可合并层，加第 5 个终端远场父层。每 texel 每帧 1 条射线，没有随机样本、bounce 循环或 Russian roulette。

**3. 探针局部辐射来自解析命中、上一帧一次 bounce 和半球离散积分。** 一次 `TraceRay()` 最多调用 8 次 `AQuad`、2 次 `ACylZ`、1 次 `ASphere`、1 次 `ABoxNormal`；前六个房间面候选最多触发 6 次 `DFIntersection`，内部墙最多触发 2 次 `InteriorIntersection`。它以最近候选或 `maxt` 为终止，不含迭代。普通正面命中读上一帧缓存 4 次，并在朝向太阳时再做 1 次 `TraceRay(...,10000)`；天空写 `w=-1`，实体写真实距离。RGB 再乘
```glsl
(cos(theta-PI/probeSize)-cos(theta+PI/probeSize))
/ (4.+8.*floor(thetaIndex)) * cos(theta)
```
前项近似方向 bin 立体角，后项是漫反射余弦。`BRDF_GGX()` 从未调用，实际只积分 diffuse；源码描述中的 BRDF integration 与实现不一致。

**4. 父层可见性合并的上限是 20 次历史缓存读取。** 层 0..4 固定调用 `WeightedSample()` 4 次；每次先读父探针反向方向的 `w`，若 `w< -0.5` 或 `length(relVec)<w*cos(PI/2-theta)+0.01`，再读四个方向象限，否则返回零。故每邻居最多 5 次、四邻居最多 20 次。`l=1-clamp((rayHit.t-interpMinDist)/interpMaxInterval,0,1)` 让近命中保留本层、远命中转向父层。计入入口历史 1 次和普通命中 bounce 4 次，层 0..4 单 texel 上限为 25 次上一帧 cubemap 读取、2 次 `TraceRay()`；层 5 上限为 5 次读取、2 次求交。该判定是源码所说的 flatland assumption，不是完整三维可见性；四邻居全拒绝时分母钳到 0.01，父层为黑，`NaN` 时保留本层。

**5. Image 每像素最多三次解析求交和四次当前缓存读取。** 普通材质最多是首射线加太阳阴影两次 `TraceRay()`；镜面路径增加反射射线，所以上限为三次。命中普通表面后固定用 4 次 `TextureCube(...,0)` 求和缓存象限，未命中直接用天空。反射分支把发光判断写成 `rayHit.c.x>1` 而不是 `rayHit2.c.x>1`，对镜面首命中的 `-2` 永远为假；当前 `TraceRay()` 也没有生成 `c.x>1` 的材质，所以现有 emissive 路径不可达。

**6. 合成阶段不再做时间或空间累积。** 颜色是“当前缓存间接光 + 可见太阳”乘材质色，镜面看见天空时直接取天空，再执行 `AcesFilm(max(0,Color))` 与 0.45 次幂。Common 的 `BRDF_GGX()`、`ABox()`、Cube A 的 `iChannel0` 和注释掉的缓存可视化都不参与结果；全局副作用只有 Cube A 自反馈。Image 虽配置 mipmap sampler，所有显式缓存查询都传 LOD 0。

### 难点效果怎样形成

观感由三层共同形成：硬编码表面图集让缓存随表面积组织；近层密集探针与短射线保留局部变化，远层稀疏探针与长射线引入天空和远墙；上一帧命中表面缓存给出一次 bounce，父层命中距离再抑制一部分跨墙插值。Image 只是把缓存投回相机命中点并补太阳与镜面二次命中。

删除 Cube A 普通命中分支的 4 次 `TextureCube(suv...)` 后，天空、太阳直射、硬阴影、房间几何和镜面方向仍在，但彩色反弹光与多帧传播消失。保留 bounce、把 `WeightedSample()` 换成源码注释中的普通双线性父层读取，远近层仍会合并且更平滑，但内墙和边缘漏光明显增加；把可见性收紧到几乎全拒绝则会让父层辐射断裂、远处间接光变黑。清空历史且没有完整初始化资源时，首帧只能从天空/太阳重新注入，间接光需多帧建立。

## 其他信息

### 可复用技巧

- 多 pass 可以把“光照探针缓存”和“最终相机画面”拆开，避免主 pass 一次性做完所有工作。
- cubemap 数据可铺平成 2D 纹理布局，在 Shadertoy buffer 中模拟方向探针。
- probe 合并时加入命中距离/可见性权重，可减轻漏光。
- 实验性 GI 文档要同时记录预览限制，避免错误截图污染后续训练笔记。

### 局限

- 当前本地预览不完整，视觉结论必须以源码结构为主。
- 方案带有 temporal merging 的滞后和 flicker，作者也在说明中承认这一点。
- 属于复杂 GI 实验，不是可直接复制到普通单 pass shader 的小技巧。

### 教学拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 法线、阴影、AO 与基础光照。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、PBR、BRDF、粗糙度与金属度。难度 5，定位：参考样本。

学习说明：

一个把 Radiance Cascades 思路扩展到 3D surface probe 的实时全局光照实验。它沿用 2D Radiance Cascades 的“近层高空间分辨率、远层长射线和方向缓存”思想，但 probe 不再铺在屏幕或 2D SDF 场上，而是硬编码到房间表面 atlas 中。读者应先理解 2D Radiance Cascades 的 cascade/cubemap 地址，再通过本例扩展到“表面 probe 如何承载 3D 房间的间接光”。

学习要点：
- 锚点关系：`Radiance Cascades` 是 2D SDF 绘制场的标准锚点，`Light Propagation Volume` 是体素 SH 传播边界案例，本例是 3D surface probe 变体/高阶案例。
- 共同骨架：把 radiance cache 拆成 cascade 层；低层短射线保局部细节，高层长射线补远处光；最终 pass 只查询 cache。
- 实际差异：本例的 probe 贴在真实几何表面，`HIT.uvo/res` 把相机或 bounce 命中点映射回 surface atlas；LPV 则按空间 voxel 查询。
- `Output.w` 存 hit distance，既服务 cascade merge，也服务 `WeightedSample` 可见性权重；只存 RGB radiance 会更容易漏光。
- 预览判断必须看 Cube A 分层和多帧稳定状态。本地黑白切片不是目标视觉，而是 cubemap/cache 链路不完整时的调试形态。

练习方向：
- 第一阶段画 probe 布局。把 Cube A 的 probe、cascade、cubemap 二维铺排做成 debug 图，标出 `probeCascade`、`probeSize`、surface probe position、theta/phi 方向和每层 ray interval。
- 第二阶段只做第一级 cascade。让每个 probe 方向 ray trace 解析场景，存储 radiance 与 hit distance，输出方向可见性和颜色图。先确认探针能“看见”场景。
- 第三阶段加入 cascade merge。实现 `WeightedSample` 合并上一层 probe，对比无可见性权重、距离权重过强、正常权重三版的漏光、变暗和边界 artifact。
- 第四阶段接 Image 读取。主画面先只采 `TextureCube` 的间接光，再逐步叠加太阳直射、GGX BRDF、天空光和反射二次追踪。每一步保留对照，避免把直接光误认为 GI。
- 第五阶段记录 temporal 行为。测试 temporal merge 的滞后、flicker、静态 probe 插值问题和相机移动后稳定时间，输出 Cube A 各 cascade 层与最终 Image 对照。
- 第六阶段写预览边界。当前本地黑白切片不能代表目标 GI；该条是实验性 3D Radiance Cascades / surface probe cache 案例，需要 cubemap pass、mipmap/lod 和累积状态完整支持。
- 增加 cascade/probe atlas viewer。显示 Cube A 中 5 级 cascade、probe position、probeSize、theta/phi 方向、ray interval、cubemap face/texel 和上一帧 ch3 来源。
- 做一级 probe raytrace 面板。每个 probe 方向的解析场景命中、radiance、hit distance、sky/sun contribution 和材质响应分开输出。
- 建 `WeightedSample` 合并调试。上一层 probe radiance、hit distance、可见性权重、距离权重过强/过弱、漏光/变暗 artifact 并排比较。
- 做 Image 光照来源剥离。只间接光、太阳直射、GGX BRDF、天空光、反射二次追踪、temporal merge 后最终图逐层开关。
- 前端展示建议：提供 radiance-cascade atlas debugger、probe-ray direction viewer、visibility-weighted merge panel、GI/direct light layer peel、temporal-flicker timeline、preview-limited cubemap badge 和“当前黑白切片非目标视觉”提示。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括预览受限、复杂 GI、path/ray tracing、simulation/lighting 和 cubemap multi-pass；需要把“黑白切片截图”与真实 3D Radiance Cascades 实验分开。
- Pass / 状态结构：Common 定义解析 quad/box/sphere/cylinder 相交、场景材质、天空光、太阳光和 `BRDF_GGX`。Cube A 是核心 probe cache，使用 cubemap pass 和上一帧 cubemap ch3，在 cascade 0-4 与顶层远场 band 中按 surface probe position、方向 theta/phi、ray interval 和 `WeightedSample` 合并 radiance 与 hit distance。Image 只负责相机视图，命中表面后从 `TextureCube` 取间接光，结合太阳直射、材质和反射二次追踪。
- 资源判断：没有模型、贴图或音频资源；几何、材质和光照探针都是程序生成。唯一特殊依赖是本地 renderer 对 cubemap pass、mipmap/lod 和 temporal merge 的支持。
- 预览边界：本地截图像 cubemap/debug 切片，说明 Image 对 Cube A 的采样链路或累计状态没有完全稳定；这条不适合用单帧截图训练视觉标签。
- 调试建议：导出 Cube A 各 cascade 层和 Image 对照，加入 cubemap pass 回归；知识库拆“surface probe cubemap layout”“visibility weighted radiance cascade merge”“GI 预览失败诊断”三个条目。

### 质量审计记录

复查日期：2026-07-08

- 分类结论：归入“3D Radiance Cascades / surface probe cubemap cache / 可见性加权间接光 / temporal merge GI”。它不是 path tracer，也不是普通抽象几何图；当前本地样张只显示黑白遮挡/切片，不能代表缩略图里的绿色房间全局光照效果。
- 源码证据：Common 提供解析几何相交、天空光、太阳光和 `BRDF_GGX`。Cube A 是核心，`mainCubemap` 按 `probeCascade`、`probeSize`、probe position 和 theta/phi 方向铺排 cascade 0-4 与顶层远场 band；`WeightedSample` 用上一层 probe 的 hit distance 估算可见性权重并合并 radiance。
- Image 证据：Image pass ray trace 相机视图，命中表面后用 `TextureCube` 从 cubemap probe 读取间接光，并叠加太阳直射；反射物体还会沿反射方向再次追踪并采样 cascades。源码注释明确讨论 temporal merging、static probe flicker 和插值限制。
- 预览状态：当前本地样张是黑白几何遮挡和切片形态，缩略图才显示房间 GI 目标；保留 `preview_limited_radiance_cascades_cubemap`，后续应导出 Cube A 分层和稳定后的 Image。
- 教学拆法：把它放在“实时 GI / radiance probe”章节，先讲 probe 布局和 ray interval，再讲 cascade merge 和 visibility weight，最后讲 Image 如何读取 probe 间接光；不要把当前黑白预览当视觉主体。
