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
输入
    当前像素：二维位置，像素空间
    分辨率：二维尺寸，单位=像素
    当前时间与鼠标：动画和相机控制输入
    级联历史：Cube A 的 iChannel3，上一帧 cubemap；RGB=加权线性辐射，A=射线命中距离，天空为-1

输出
    最终颜色：RGBA，ACES 后以 0.45 次幂编码，A=1

核心数据
    表面图集地址：二维位置，展开后的 cubemap 图集空间；有效设计区宽1024、高3072
    表面记录：硬编码配置，含表面原点、切线、副切线、法线、二维分辨率及世界空间材质信息
    级联编号：标识，范围=0..5；源码注释称5层，但实现实际建立6层
    探针位置：三维位置，世界空间；层级越高，空间间距由2递增到64个图集 texel
    探针方向：单位方向，世界空间；层级越高，半球方向格越密
    级联射线长度：非负距离，世界单位；依次为0.0625、0.125、0.25、0.5、1、10000
    级联状态：Cube A 跨帧读写；本帧每个有效 texel 写一条探针射线结果，父层合并和命中表面反弹都读取上一帧

Pass/模块依赖
    Common：提供硬编码解析场景求交、天空/太阳和图集映射，不保存状态
    Cube A：读取上一帧自身 iChannel3 -> 写当前帧六层 surface-probe cubemap
    Cube A 元数据还绑定 iChannel0 Buffer，但工程没有对应 Buffer Pass，活动 GLSL 也从未读取 iChannel0
    Image：读取当前帧 Cube A 的 iChannel3 -> 解析首命中、可选镜面反射和最终显示

顶层流程
    Cube A:
        历史texel = f按立方体方向读取上一帧CubeA(当前cubemap方向)
        图集坐标 = f把立方体方向展开为六面图集坐标(面宽=1024)
        如果 图集坐标在宽1024、高3072的更新区外:
            原样写回 历史texel
        否则:
            [1] 表面记录 = f由图集区域解码硬编码场景表面(图集坐标)
            注意：更新区后半段只有 x<256 的两块内墙被赋值，其余区域会继续使用未初始化的表面记录
            [2] 级联编号, 探针位置, 探针方向, 射线长度 = f解码级联探针射线(图集坐标, 表面记录)
            探针命中 = f解析场景最近命中(探针位置 + 0.001 * 表面法线, 探针方向, 射线长度)
            如果 探针射线逃逸:
                当前辐射 = f计算天空光(探针方向)
                命中距离 = -1
            否则如果 命中发光材质:
                当前辐射 = 命中发光色
                命中距离 = 探针命中.距离
            否则如果 命中普通正面:
                上一帧反弹辐射 = f求和上一帧CubeA中命中表面的四个最细探针象限(探针命中.图集地址)
                太阳直射 = f发射最长10000的太阳遮挡射线(命中位置, 命中法线)
                当前辐射 = (上一帧反弹辐射 + 太阳直射) * 命中材质色
                命中距离 = 探针命中.距离
            否则:
                当前辐射 = (0,0,0)
                命中距离 = 探针命中.距离
            [3] 当前辐射 *= f计算方向格立体角(级联编号, 探针方向) * max(cos(半球极角), 0)
            如果 级联编号 < 5:
                [4] 父层辐射 = f从上一帧合并四个可见父探针(当前探针位置, 父层编号=当前层+1)
                每个父探针先读取反向方向格的 A：A< -0.5 视为天空可见，否则用记录距离近似遮挡
                对通过者各求和四个方向象限，再按空间位置双线性插值并除以可见权重
                当前辐射 = f按当前命中距离在当前层辐射与父层辐射间混合(
                    当前辐射, 父层辐射,
                    近命中偏当前层, 远命中或逃逸偏上一帧父层
                )
            写出 (当前辐射, 命中距离)

    Image:
        相机位置, 观察射线 = f建立环绕场景相机(当前像素, 当前时间, 鼠标横向控制)
        [5] 首命中 = f解析场景最近命中(相机位置, 观察射线, 最大距离=1000000)
        如果 首命中为镜面:
            反射方向 = reflect(观察射线, 首命中.法线)
            可见命中 = f解析场景最近命中(首命中位置 + 0.001 * 法线, 反射方向, 最大距离=1000000)
        否则:
            可见命中 = 首命中
        如果 可见射线逃逸:
            线性颜色 = f计算天空光(可见方向)
        否则如果 可见命中为普通正面:
            缓存辐射 = f求和当前帧CubeA中该表面的四个最细探针象限(可见命中.图集地址)
            太阳直射 = f发射最长10000的太阳遮挡射线(可见命中位置, 可见命中.法线)
            线性颜色 = (缓存辐射 + 太阳直射) * 可见命中.材质色
        否则如果 首命中本身为发光材质:
            线性颜色 = 首命中.发光色
        注意：镜面分支判断二次发光时错误读取“首命中材质”；该条件对镜面首命中恒假
        [6] 最终颜色 = (pow(f执行ACES映射(max(线性颜色, 0)), 0.45), 1)
```

### 逻辑梳理

一句话心智模型：把场景表面展开成六层“近处密探针、远处密方向”的 cubemap，每帧只更新一轮射线并从上一帧父层与命中表面传播辐射，再由相机命中点查询当前缓存。

1. **把解析场景接到表面图集。** Common 的最近命中消费世界射线，固定测试房间平面、内墙开孔、圆柱边界和镜面物体，产出距离、法线、材质及表面图集地址。Cube A 用同一套硬编码映射反向解码图集 texel 所属的世界表面，这是缓存与可见几何对齐的基础。
2. **为每个 texel 指定一条级联射线。** 表面记录与图集坐标共同产出级联编号、探针位置和半球方向。层级 0..5 的空间间距从 2 增到 64，射线长度从 0.0625 增到 10000，同时方向格变密，因此近层保存空间细节，远层覆盖长距离照明。
3. **计算当前层的局部辐射。** 每个有效 texel 只追一条确定性射线：逃逸取天空，发光命中取发光色，普通正面则读取上一帧命中表面的四象限辐射并补一条太阳可见性射线。所得线性辐射再乘材质色、方向格立体角和余弦权重，成为当前层候选值。
4. **从上一帧父层补足远场。** 层级 0..4 消费四个父探针的上一帧记录，先用各父探针反向方向格的命中距离近似判断两探针间可见性，再对可见辐射双线性插值。当前射线在本层近处命中时保留更多当前层辐射，命中越远或逃逸时越偏向父层；层级 5 作为最远层停止继续合并。
5. **接受时间传播的代价。** 父层合并和命中表面反弹都只读上一帧 Cube A，因此一次照明变化每帧只能跨过有限层级或一次反弹。缓存没有随机采样、重投影或显式重置，产出会表现为光照延迟和闪烁，而非单帧收敛结果。
6. **从相机命中点读取当前缓存。** Image 消费当前帧 Cube A；普通表面直接求和最细探针的四象限并加太阳直射，镜面则先追一次反射再查询第二表面。最后的非负钳制、ACES 和 0.45 次幂只负责显示，不承担历史累计。
7. **保留图集与分支缺陷。** 元数据中的 Cube A `iChannel0` 指向不存在的 Buffer 且源码未读取；图集更新区后半段的大块坐标没有给表面记录赋值，会传播未定义值。镜面分支还用首命中材质判断二次命中是否发光，条件恒假；这些风险会造成平台相关伪影，不能被解释成级联算法特性。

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
