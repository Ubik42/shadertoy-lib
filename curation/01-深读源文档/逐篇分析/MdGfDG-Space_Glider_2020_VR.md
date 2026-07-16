# Space Glider 2020 VR

```yaml
id: MdGfDG
name: Space Glider 2020 VR
author: scholarius
source_url: https://www.shadertoy.com/view/MdGfDG
local_folder: assets/love-top-1000/000130-MdGfDG-Space_Glider_2020_VR
thumbnail: assets/love-top-1000/000130-MdGfDG-Space_Glider_2020_VR/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code
```

## 简介

Space Glider 2020 VR 是一个把 Shadertoy 当小型飞行模拟器和行星渲染器使用的大型工程。Common 定义飞行器、行星、轨道、大气和地形数据结构；Buffer A 维护飞行/输入/状态逻辑；后续 buffer 缓存地形、大气和云层采样；Image pass 合成地形、海面、天体、座舱、夜视和 VR 视角。它适合作为“复杂 shader 工程组织 / 行星飞行模拟 / 多 buffer 状态系统”的高阶案例。

## 视觉理解

这是一个大型 Shadertoy 工程案例，本质是“小型飞行模拟器 + 行星渲染器 + VR 入口”。学习上应围绕 `VehicleState`、`PlanetState`、Kepler 轨道、地形高度、云层/大气缓存、座舱/夜视和多 buffer 状态组织展开，不应只按云、地形或太空背景归类。

原始标签包括：game, terrain, simulation, space, primitives, orbit, starfield, atmosphere, pbr, tonemap, flight, exposure, spectral, kepler。

原始描述线索：You fly the 'Super-XR 7000' spaceplane around a small planet. Select a start location by pressing the corresponding key. After watching the transfer sequence you are free to go. Accompanying article: [url]http://www.thetenthplanet.de/archives/4519[/url]

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::昂贵场查询的预计算加速层

输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间、时间增量、帧号：标量，当前帧运行条件
    键盘纹理：二维状态采样器，A/B iChannel3
    三维噪声体：体积采样器，C/D iChannel3，云层与程序场依赖
    Image纹理：二维采样器，Image iChannel2，字体/抖动等查找资源
    Image蓝噪声：二维采样器，Image iChannel3

输出
    最终颜色：RGBA，普通显示或 VR 眼内显示空间

核心数据
    模拟状态图：跨帧状态，Buffer A 固定RGBA地址保存游戏、飞行器、行星、相机、大气上下文、消息与成就
    地形缓存图：跨帧状态，Buffer B 分页保存球面高度、法线、阴影、AO、地图、文字和辅助采样
    大气缓存图：跨帧状态，Buffer C 分区保存视线散射、云透射、海面反射、天空光与对象光照样本
    主画面图：当前帧 Buffer D，RGB=线性场景色，另有保留地址保存太阳可见性与文字比例；不自反馈
    飞行器状态：记录，行星/世界尺度位置、速度、姿态、控制面与热环境，A读写
    球面地形查询：距离估计/缓存交点协议，行星空间；不是严格SDF

Pass/模块依赖
    Common -> A/B/C/D/Image：固定地址协议、状态结构、轨道、大气、地形与UI函数
    A上一帧 + B上一帧地形采样 + D上一帧辅助值 + 键盘 -> A当前帧模拟状态图
    A当前帧 + B上一帧 + 键盘 -> B当前帧地形缓存图
    A当前帧 + B当前帧 + C上一帧 + 三维噪声体 -> C当前帧大气缓存图
    A当前帧 + B当前帧 + C当前帧 + 三维噪声体 -> D当前帧主画面图
    A当前帧 + D当前帧 + Image纹理与蓝噪声 -> Image/mainVR最终颜色

函数 f推进固定地址模拟状态(状态历史: 采样器, 键盘: 采样器, 时间增量: 标量) -> 状态<当前帧Buffer A>
函数 f更新球面地形缓存(模拟状态: 状态, 地形历史: 采样器) -> 状态<当前帧Buffer B>
函数 f积分大气云层缓存(模拟状态: 状态, 地形缓存: 采样器, 大气历史: 采样器, 噪声体: 体积采样器) -> 状态<当前帧Buffer C>
函数 f渲染行星飞行场景(模拟状态: 状态, 地形缓存: 采样器, 大气缓存: 采样器) -> 瞬时Pass产物<Buffer D>

顶层流程
    Buffer A：
        帧号小于2时初始化地址表、固定数据、行星、飞行器与游戏阶段；否则从上一帧固定地址恢复
        读取键盘、B中的本地地形样本与D中的曝光/VR辅助值
        [1] 推进 Kepler 行星状态、起点选择/转场/运行状态、相机和自动曝光；按时间加速拆为最多100个子帧推进飞行器动力学
        更新球面地图基准、最多40个场景对象的排序来源、消息/成就与调试状态，写回模拟状态图

    Buffer B：
        根据像素地址选择相机/航点采样、主地形页、阴影页、地图或文字区
        [2] 把缓存像素映射到行星球面位置，计算程序高度、法线、区域编号或AO
        如果稳定页未达到重建条件：复制地形历史；分辨率、光向、年龄周期或调试触发时更新对应页
        写回当前地形缓存图，供A的下一帧和C/D当前帧读取

    Buffer C：
        按屏幕分区选择视线散射、海面反射、地形天空光或对象光照样本
        [3] 沿有限或无限光程最多90步积分大气与云透射/入射光；走完整区间或云光学厚度达到12时停止
        不需要更新的天空光区域复制大气历史，其他区域写当前散射缓存

    Buffer D：
        从状态选择普通相机或供VR复用的场景视线
        [4] 最多450步查询B中的球面地形；命中、越过有效区间或水面二次段超限时停止
        另遍历最多40个解析场景 primitive，与地形结果比较最近命中
        [5] 用C的散射/天空光和B的地形/阴影缓存着色陆地、海面、水下、对象、星空与太阳
        写当前主画面，并在保留行列写太阳可见性和文字比例

    Image / mainVR：
        读取A状态、D主画面、Image纹理与蓝噪声
        [6] 聚合10级mip glare、4个lens ghost、自动曝光、暗视觉、tone map与色域映射
        叠加HMD、地图、控制台、文字和调试图，再做量化抖动
        普通入口直接输出；VR入口重建眼内方向与HMD frame后复用同一图像处理链
```

### 逻辑梳理

一句话心智模型：先在固定地址纹理中持续推进飞行与行星状态，再分层缓存球面地形和大气，最后渲染主场景并套上仪表、视觉适应与VR投影。

1. **建立纹理内存协议。** Common 先规定每个固定texel如何解释为游戏、飞行器、行星、球面地图或大气状态，产出所有Pass共享的地址与结构契约。它让RGBA Buffer充当持久内存；任何地址或通道错配都会同时破坏模拟和渲染。
2. **推进交互与飞行动力学。** Buffer A 已有上一帧状态、键盘、地形采样和主画面辅助值，先经历初始化、地点选择与转场，再把加速时间拆成最多100个子帧更新飞行器，产出当前状态图。该状态驱动所有后续缓存；高倍时间推进增加动力学成本但保持轨道与姿态连续。
3. **按需更新球面地形页。** Buffer B 接收当前状态和上一帧地形页，把像素映射到行星球面后生成高度、法线、区域、AO或阴影，产出当前地形缓存。稳定页直接复制历史，仅在年龄、分辨率、光向或调试条件变化时重建，从而把昂贵程序地形查询摊到必要帧。
4. **分区预计算大气与云。** Buffer C 已拿到状态、地形、上一帧大气和三维噪声体，按纹理区域分别积分视线散射、反射、天空光或对象照明，产出当前大气缓存。单样本最多90步，云光学厚度到12可提前停止；静态天空光区复用历史以控制成本。
5. **寻找最近的行星与对象命中。** Buffer D 使用当前三层数据，地形射线最多查询450步，再与最多40个解析primitive比较，产出最近命中和介质段。球面地形来自缓存距离估计而非严格SDF，海面还可能进入反射或水下二次段；步数上限决定远景稳定性与最坏耗时。
6. **合成完整飞行场景。** 已知命中后，本步用地形材质、阴影、天空光、空气透射和入射光着色陆地、海洋、水下、对象、太阳与星空，产出当前Buffer D主画面。D不读取自身历史，保留地址只把太阳可见性和文字比例交给后期及A的下一帧。
7. **完成视觉适应与界面。** Image 已拿到当前主画面和模拟状态，叠加glare、lens ghost、曝光、暗视觉、tone map、HMD、地图与文字，产出普通显示颜色。外部二维纹理提供字体/查找与抖动资源；缺失会使界面或量化质量退化，而非只影响底图几何。
8. **复用同一世界进入VR。** `mainVR` 接收眼内坐标，重建视线与HMD frame后继续使用同一状态、地形、大气、主画面和后期链，产出VR画面。完整体验依赖键盘状态、四个Buffer历史、三维噪声及VR入口；单帧默认预览只能代表一个初始状态。

### 关键算法

**1. Buffer A 把模拟状态当显式内存布局。** `memload/memstore` 只在指定 texel 地址读写结构字段，`pace_game` 在初始化、地点选择、转场和运行阶段确定性更新。`load_or_init` 中 `GS.stage == GS_STAGE_STORE;` 是无副作用比较而非赋值，但前两帧的 `*_load_or_init` 与 `store_const_data` 仍承担初始化；这是实现与意图冲突的真实死表达式。

**2. Buffer B 将昂贵程序地形变成局部球面页。** `SphereMap` 把屏幕地址反解为球面方向和 LOD，缓存高度、法线、zone 与阴影；相机/光向稳定时直接复制旧页。它符合[昂贵场查询的预计算加速层](../公共逻辑/昂贵场查询的预计算加速层.md)：输入是程序地形与当前局部球域，输出是 D 可重复查询的地形/阴影页，边界是相机基准、分辨率或太阳方向变化后必须重建。

**3. Buffer C 预计算的是多种光输运查询，不是单张云图。** `atm_compute_scatter` 自适应限制步长，累计 `T` 与 `I`，最多 90 次；走完整大气区间或云光学厚度 `CT50s>=12` 停止。低分辨率视线散射还把深度对数打包供 D 双边采样，对象带则按对象位置预计算散射与三方向天空光。

**4. 地形追踪消费缓存但仍有明确停止条件。** D 的 `scene_raycast_terrain` 最多 450 次 `trn_sample_baserel`，按安全坡度和最小推进量前进；符号跨越后线性插值命中，离开球面区间返回 `SCN_ZFAR`。水下射线穿出水面后更新方向并继续，二次段超过约 12 km 也停止。

**5. 主着色组合解析对象与缓存介质。** 对象循环上限由 A 写入的 primitive 数决定，最多 40；地形/海洋读取 B 的细化法线与阴影，天空、有限/无限视线散射和对象 skylight 读取 C。移除 C 并只保留解析太阳会让几何仍可见，但地平线、云、大气透视和对象环境光全部失配。

**6. Image 是显示系统而非场景生成器。** `post_get_image` 最多读取 D 的 10 个 mip 并加 4 个 lens lookup，之后叠加 HMD/地图/文字、暗视觉、shot noise、动态 gamma、色域和量化抖动。关闭 overlay 不影响飞行模拟；关闭曝光和 glare 则直接改变昼夜与太阳观感。

### 难点效果怎样形成

- **模拟层**：Kepler 行星、局部/轨道坐标转换、飞控和流体环境共同决定飞行器状态。删去子步进后高时间加速与高速大气段会先失稳。
- **行星尺度层**：局部 `SphereMap` 基准避免直接在巨大世界坐标上反复求地形。绕过 B 现场求所有噪声，结果可相似但每条主射线和阴影都会重复付费。
- **大气层**：C 分离视线散射、反射、天空光和对象样本。只保留雾颜色会丢失太阳方向、云透射和有限/无限光程差异。
- **地表/海洋层**：D 将缓存地形、解析 runway/object、海面微法线、水下吸收与大气透视合成。禁用海洋分支后陆地和飞行仍工作，但低空/入水状态缺少核心反馈。
- **仪表与视觉适应层**：HMD、夜视、地图、自动曝光、rod vision、glare 和抖动让它成为可操作模拟器。删 HUD 不伤底图，删自动曝光则从日照到夜侧时会出现不可读亮度跨度。
- **VR 层**：`mainVR` 重建眼内方向和 HMD frame，而不是另写一套世界渲染。用普通 `mainImage` 代替仍能看场景，但头显投影、裁剪和 overlay 对齐会错误。
## 其他信息

### 可复用技巧

- 用结构体拆 `VehicleState`、`PlanetState`、轨道、大气和地形状态，比全局变量堆叠更适合大型 shader。
- Buffer A 维护飞行与输入逻辑，地形/大气/云层缓存拆到后续 buffer，能降低最终 pass 复杂度。
- Kepler 轨道和行星状态共用同一尺度，有助于镜头、天体、地形和大气对齐。
- VR / 座舱 / 夜视是最终渲染层，不应污染底层模拟和地形数据结构。
- 教学拆解应先画 pass 图和状态结构，再读具体的地形或云层函数。

### 局限

- 本地预览需要正确绑定体积纹理；缺失时行星、云层或空间尺度参照会明显退化。
- 源码体量较大，教学阅读应按场景层、状态层、材质层和后处理分段，不适合从 `mainImage` 线性阅读。

### 二次复查记录

- 复查日期：2026-07-03
- 复查结论：这是一个把 Shadertoy 当“小型飞行模拟器 + 行星渲染器”使用的复杂案例，不应只按云层、地形或太空背景理解。`mainVR`、`VehicleState`、`PlanetState`、`Kepler` 轨道推进、地图模式、消息队列和成就检测都在 buffer 状态中持续演化。
- Pass 分工：Buffer A 负责游戏状态、飞行器状态、轨道/地形/输入处理与调试 buffer 显示；Buffer C/D 使用 volume noise 和大气采样缓存云层、散射、skylight、terrain/object atmosphere sample；Image 端通过 `render()`、`get_render_ray()`、`scene_raycast_terrain()`、`scene_raycast_objects()`、`ac_transmittance()` 等函数把地形、海面、天体、座舱/夜视和 VR 视角合成。
- 预览缺口：队列标成 visual-only 是合理的。它依赖 keyboard 启动/切换、volume 噪声、多个 buffer 的固定地址编码和可选 VR 入口；单帧默认预览只能看到某个初始状态，不能代表飞行、地图、起飞点选择和 VR 体验。
- 可复用价值：适合作为“把状态机塞进 RGBA buffer 的大型 shader 工程”样本，也适合作为行星大气散射、海面水下散射、Kepler 轨道/飞行器状态、VR ray 构造的参考。AI 生成类似效果时应拆成状态 buffer、地形/大气预计算 buffer、最终 shading 三层，不要试图压成单 pass。

### 质量审计记录

- 审计日期：2026-07-08
- 审计结论：本条目已经完成质量审计，可作为“大型 Shadertoy 工程架构 / 行星飞行模拟 / VR 渲染入口”案例进入教学手册；当前 visual-only 状态是合理预览限制，不代表缺少核心资产。
- 技术定位：它不是单纯的太空背景或云层 shader，而是六段式工程。Common 定义 `VehicleState`、`PlanetState`、`Kepler`、大气和地形数据结构；Buffer A 负责 simulation/update logic；Buffer B 构建 terrain elevation model；Buffer C 处理 atmospheric scattering；Buffer D 主渲染地形、对象、海面/水下和大气；Image 做 postprocess、HMD/文字 overlay。
- 运行依赖判断：metadata 中 texture 和 volume 资源均标记为 `exists`，没有 missing media；预览限制来自 keyboard 输入、VR 入口、四个 buffer 的状态地址编码和 volume noise。它不属于 musicstream/audio 缺口。
- 预览风险：默认单帧可能只看到行星或初始菜单，不能代表起飞点选择、转移序列、自由飞行、地图/调试模式和 VR 视角。前端应把它标成“可静态视觉预览，但完整行为需交互状态驱动”。
- 教学练习：先画 pass 架构图并标出 A/B/C/D/Image 数据流；只读 Buffer A 的 `vs_pace_frame`、`ps_pace` 和 start position 逻辑理解状态机；再读 Buffer C/D 的 `scene_raycast_terrain`、`ac_transmittance`、`render` 和 `get_render_ray`；最后比较 Image 的普通输出与 `mainVR`/HMD overlay 路径。
