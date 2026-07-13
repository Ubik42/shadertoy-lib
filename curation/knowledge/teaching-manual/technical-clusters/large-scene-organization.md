# 技术簇：大型场景组织、材质 ID、模块化与镜头

[返回技术簇规范](README.md) | [返回教学手册目录](../README.md) | [对应章节](../06-composition/02-large-scene-organization.md)

大型场景的学习重点不是“画面里东西多”，而是作者如何把复杂度拆成可维护的模块：相机、状态、几何、材质、光照、体积、后期、调试层和运行预算。读这类 shader 时，先画模块表，再看每个模块之间传递什么数据。只有弄清这些边界，后续才谈得上复刻、替换主体、改镜头或让 AI 生成同类效果。

## 学习问题

这个簇解决三个问题：

- 一个 fragment shader 没有传统引擎对象树，如何在代码里建立“场景结构”。
- `map()`、材质 ID、对象 ID、局部坐标、pass 状态和后处理之间怎样分工。
- 完整作品如何通过相机路径、时间轴、调试层和预算控制保持可读、可跑、可改。

先把一个大型 shader 写成这张表：

| 层级 | 需要找的代码 | 读法 |
|---|---|---|
| 输入/状态 | mouse、keyboard、buffer texel、时间轴、外部媒体 | 判断它是静态画面、交互系统、短片，还是小型模拟器。 |
| 相机/镜头 | `getCamera`、path、shot table、FOV、focus、jitter | 看镜头是否驱动了叙事、速度感、尺度感和遮挡关系。 |
| 粗几何 | heightfield、grid DDA、bounding box、proxy SDF | 先看粗命中和裁剪，避免直接陷入局部细节。 |
| 细几何 | `sdObject`、局部坐标、曲线、部件函数 | 看复杂对象是否按语义拆分，而不是所有距离函数混在一起。 |
| 材质 | material id、object id、`surfaceColor`、`matInfo` | 看距离命中后如何分配颜色、粗糙度、发光、透明或线稿。 |
| 光照/体积 | shadow、AO、fog、cloud、atmosphere、glow | 判断可信度来自真实光照、体积包裹，还是后期风格化。 |
| 后处理 | reprojection、motion blur、DOF、bloom、tone map | 看最终画面是否靠屏幕空间补稳定性、速度感和摄影感。 |
| 调试 | debug mode、material color、depth、normal、pass view | 大型场景必须能拆层看，否则很难学习和改写。 |

## 大型场景组织学习判别地图

大型场景不要先按“城市、森林、角色、太空”这类视觉名词分，而要先判断复杂度来自哪里：空间索引、路径骨架、对象语义、材质 ID、相机时间轴、状态 buffer、拓扑跳转，还是多 pass 后期。下面这些分支可以作为读 1000 个 shader 中复杂作品的入口。

### 1. 材质 ID 与小型场景模块入口

代表案例：`Green Field Diorama`、[`Wonderland`](../../../deep-generated/shaders/W3fBR7-Wonderland.md)。

学习目标是先建立 `map -> material/object id -> shade` 的管线。小型 diorama 适合做材质 ID 调试色；`Wonderland` 则把 Alice、兔子、蘑菇、花、城堡、彩虹桥和 portal world 都拆成对象级 SDF，再用 bounding-box bitmask 降低 `map()` 成本。读这一路时，最终画面可以先放一边，先画对象结构图、材质分支表和 bitmask 裁剪流程。

### 2. 程序城市：空间索引决定规模

代表案例：[`Infinite City`](../../../deep-generated/shaders/4df3DS-Infinite_City.md)、[`Glow City`](../../../deep-generated/shaders/XlsyWB-Glow_City.md)、[`Morning city`](../../../deep-generated/shaders/XsBSRG-Morning_city.md)、[`Shuto Highway 83`](../../../deep-generated/shaders/XdyyDV-Shuto_Highway_83.md)。

城市类不能都叫 SDF city。`Infinite City` 用 Voronoi 最近点做建筑 id，次近距离差做街道/边界；`Glow City` 用 grid DDA 只访问射线经过的街区，并用解析 box hit、窗户 hash、街道 glow 和 beacon 做夜景规模；`Morning city` 走解析平面求交路线，屋顶/墙面/地面都有局部 UV；`Shuto Highway 83` 是更完整的城市道路工程，先 DDA 找建筑 cell，再进包围盒和局部 SDF，高速路中心线同时驱动道路、标线、桥墩、灯具、建筑裁切和相机。学习重点是空间索引如何控制访问成本，而不是楼有多少。

### 3. 路径骨架与镜头共同组织场景

代表案例：[`Shuto Highway 83`](../../../deep-generated/shaders/XdyyDV-Shuto_Highway_83.md)、`ValleyRace`、`Space Race`、`Abstract Terrain Objects`。

这一类场景常有一条中心路径：道路、峡谷、赛道、飞行轨迹或相机轨道。路径不是只给相机用，它还决定地形 wrap、灯具位置、道路宽度、对象分布、速度感和镜头目标。读法是先抽 `path()` / `evalHighway()` / `getCamera()`，再看几何挂件和后期如何围绕这条骨架工作。

### 4. 自然大场景：主形、代理、天气、雾和时间稳定

代表案例：[`Rainforest`](../../../deep-generated/shaders/4ttSWf-Rainforest.md)、`Homeward`、`ValleyRace`。

自然场景的复杂度通常来自层级组合。`Rainforest` 的核心不是某棵树，而是高度场山谷、解析导数法线、远景椭球树冠代理、云层、地表云影、雾、调色和上一帧重投影共同成立。学习时要把“可近看对象”和“远景代理”分开，记录代理成立距离；再把天气、云影、雾和调色作为场景粘合层，而不是独立后期。

### 5. 语义对象 SDF 与卡通 diorama

代表案例：[`Wonderland`](../../../deep-generated/shaders/W3fBR7-Wonderland.md)、`Tribute - Journey!`、`Green Field Diorama`。

这一路适合学习很多物体如何共存。好的大型 SDF 场景会把语义对象拆成 `sdObject()` 和 `paintObject()`，并用材质 ID、局部坐标、包围盒和调试颜色维持可读性。`Wonderland` 的 portal 也提醒：有些“另一个世界”可以通过 ray 穿过圆盘后切换 world state 实现，不一定需要递归渲染。

### 6. 程序角色：解剖模块、局部 UV 与分层渲染

代表案例：[`Elephant`](../../../deep-generated/shaders/4dKGWm-Elephant.md)、[`Ishigami Kouko`](../../../deep-generated/shaders/lcV3Dt-Ishigami_Kouko.md)、`Ladybug`、`Surfer Boy`。

角色类大型 shader 的第一问题是身体如何拆模块。`Elephant` 用 ellipsoid、Bezier trunk/tusk、segment limb、thin shell 和 `matInfo` 输出局部材质参数，再把背景/重投影、前景高细节和 DOF 分 pass；`Ishigami Kouko` 用 3D SDF 建头身和头发块面，再在脸部局部 UV 用 2D SDF/Bezier 画漫画线稿，并用 buffer texel 存鼠标 quaternion。学习重点是局部坐标稳定、材质参数随距离返回、前后遮挡层，以及运行/授权边界。

### 7. 短片工程：一份状态同步镜头、画面和声音

代表案例：[`[SH16B] Mach 1`](../../../deep-generated/shaders/MttGz4-_SH16B_Mach_1.md)。

Mach 1 不是车辆模型教程，而是 shader 内短片工程。`GetSceneState` 同步车辆速度、喷射器、尾尘、相机、FOV、抖动和 Sound pass 参数；后续 buffer 做 reprojection、motion blur、DOF、bloom，Image 再合成蓝图过场和最终调色。读这一路要先画时间轴和 pass 图，再看某个局部材质。大型短片的关键是同一份状态驱动画面与声音，避免各层漂移。

### 8. 行星/飞行/VR：状态结构和资源缓存比单帧更重要

代表案例：[`Space Glider 2020 VR`](../../../deep-generated/shaders/MdGfDG-Space_Glider_2020_VR.md)。

这类工程有飞行器、行星、轨道、大气、地形、输入、HMD 和调试模式。`VehicleState`、`PlanetState`、Kepler 轨道和 Buffer A 状态机是入口；地形、大气、云层和 volume 噪声缓存是资源层；Image/VR/座舱/夜视才是 present 层。默认单帧不能代表自由飞行、起点选择、地图模式或 VR 体验，前端必须提供状态 buffer 和资源缓存视图。

### 9. Portal / 非欧拓扑：空间连接关系就是场景结构

代表案例：[`Non-Euclidean world`](../../../deep-generated/shaders/WsXcWn-Non-Euclidean_world.md)。

这里的“非欧”来自离散 face graph 和 portal transition，不是连续曲率物理模拟。`castRay()` 和 `navigate()` 必须共享同一套 face 跳转规则，才能保证相机和渲染射线处在同一个空间里。学习时先画 face graph 和状态转移，再看柱子、拱门、水面和 SSAO/outline 后处理。

### 10. 综合自然渲染工程：多技术块必须能单独调试

代表案例：[`Enscape Cube`](../../../deep-generated/shaders/4dSBDt-Enscape_Cube.md)。

这类案例把海面、体积云、SDF 物体、反射折射、泡沫、bloom、ACES、TAA 接成一个完整户外画面。学习价值在分层：Buffer A 主渲染，Buffer B bloom/曝光，Buffer C YCoCg TAA，Image 色差/暗角。黑屏或编译失败时，应该按 pass 拆：先看 Buffer A，再看 volume/`textureLod`，最后恢复 TAA 历史。它不是单一海面 shader，也不是单一云 shader。

### 判别边界

壮观画面不等于大型场景组织。单个海面、单朵云、单个分形或单个角色，如果主要靠一个公式或一个循环成立，应回到对应技术簇。反过来，最终截图很弱的复杂工程也可能非常有学习价值，只要它有清晰的状态、资源、对象、相机或 pass 分层。大型场景的教学产物应该能回答：场景由哪些语义模块组成，哪些模块是 proxy，材质 ID 如何流动，镜头如何遮蔽限制，前端能打开哪些调试层。

## 最小案例

### #436 Green Field Diorama

它不是本簇最复杂的作品，但很适合当入口：小型 diorama 场景通过材质 id、对象拆分、地块、水坑、草、道具和后期建立完整画面。学习者可以先把它改成“材质调试色”，理解 `map -> material -> shade` 的管线，再进入更大的角色和城市案例。

### #596 Infinite City

如果只想学习“大量对象如何组织”，可以从它开始。Voronoi 或 grid 关系给城市块、街道、楼高和对象 id，说明大场景经常先从空间索引开始，而不是从逐个建模开始。

## 标准案例

### #619 Shuto Highway 83

它是城市/高速路大场景的标准读法。场景不是一个全局 SDF 盲目 raymarch，而是混合了：

- 规则城市网格 DDA。
- 建筑包围盒 raytrace。
- 局部建筑 SDF。
- 全局高速路、标线、灯牌、桥墩和天空。
- `surfaceColor` 与 `shadeCity` 集中处理材质和光照。
- 多段 `getCamera` 组织镜头。

核心价值是空间加速和场景骨架。高速路中心线不只画道路，它还裁剪建筑、放路灯、安排标线、组织相机方向。读它时先画“道路骨架表”，再看建筑和材质如何挂到这条骨架上。

### #992 [SH16B] Mach 1

它是 shader 短片工程的标准案例。Cube、Buffer B/C/D、Image 和 Sound pass 分别承担环境、主渲染、重投影/景深/运动模糊、bloom、最终合成和程序音频。`SceneState` 把车辆速度、相机剪辑、尾尘、推进器强度和声音参数统一起来。

读它的重点不是车模型本身，而是“同一份状态如何驱动画面与声音”。这类工程适合作为 capstone：先画 pass 图，再画时间轴，再看哪些像素存相机历史和上一帧状态。

### #6 Rainforest

它是自然大场景组织的标准案例。地形高度场、解析导数、远景树冠 proxy、云影、雾、调色和重投影共同构成摄影感画面。它的树不是逐棵高精度建模，而是用椭球 proxy 与噪声在远景制造森林密度。

读它时把自然场景拆成四层：地形主形、植被 proxy、天空/云影、雾和调色。这样能看清它为什么像完整雨林，而不是只学到一段 fBM。

## 变体案例

### #595 Elephant

复杂角色 SDF 适合学习“对象按解剖模块拆分”。身体、头、鼻、耳、腿、象牙、眼睛由 ellipsoid、Bezier 管、segment limb、thin shell 和 smooth boolean 组合出来。`matInfo` 一类结构把距离和局部材质参数一起返回，方便命中后处理皮肤、眼睛、象牙和细节。

它的本地预览有局限，所以更适合作为结构分析案例。不要把黑屏或局部预览误判成技术失败，应该打开深读文档和源码看模块分层。

### #498 Ishigami Kouko

这是程序化漫画角色案例。它把 3D SDF 头部、身体、头发块面与局部 2D SDF/Bezier 线稿结合起来。眼睛、鼻子、嘴、疤痕、腮红不是全局三维体，而是在命中点局部 UV 里绘制的面部图形。Buffer B 用少量 texel 保存鼠标旋转、按压和恢复状态。

它说明大型角色不一定全部靠 3D 几何。很多“可读细节”可以放在局部二维域里完成，前提是有稳定的表面局部坐标和前后发片层级。

### #830 Wonderland

这是单 pass SDF diorama 的标准对象组织案例。Alice、兔子、蘑菇、城堡等对象各自有 `sdObject` 级函数，通过 bounding-box bitmask 先剔除不可能命中的对象，再在 `map()` 里组合。Portal plane 通过世界状态切换前景世界和门内世界。

它适合学习语义对象表：每个对象要有距离、材质、局部坐标和调试颜色。Portal 部分也适合和非欧世界案例对照。

### #811 Space Glider 2020 VR

这是 Shadertoy 内大型系统工程案例。Common 定义飞行器、行星、轨道、大气和地形数据结构；Buffer A 维护输入和飞行状态；后续 buffer 缓存地形、大气和主渲染；Image 处理 HMD、驾驶舱和 overlay。

它适合学习 pass budget 和状态 buffer。默认静态预览只能看到部分效果，因为完整体验依赖键盘、时间、VR/HMD 分支和多 pass 缓存。

### #871 Non-Euclidean world

它用离散 face graph 和 portal transition 建立空间感。`castRay()` 和 `navigate()` 共用同一套 face traversal 规则，所以射线和相机穿过门时保持一致。Buffer A 输出颜色、深度和 glow，Image 再做 SSAO、描边、overlay 和暗角。

它适合学习“空间拓扑也是场景组织”。这不是普通视差 shader，也不是连续曲率模拟，而是把世界拆成若干 face，再在跨面时改变局部坐标和相机路径。

## 边界案例

### 自然综合场景不是一定属于大型场景

例如单个海面、单个云洞或单个分形可以很壮观，但如果主要结构只有一个距离场或一个体积积分循环，它更适合放在水体、体积、分形或后处理簇里。大型场景簇关注多模块协作。

### 多 pass 不等于工程组织清晰

有些 shader 使用多个 buffer 只是为了模糊、反馈或缓存纹理，并不代表它是大型场景工程。判断标准是：pass 之间是否有明确状态契约，是否支撑场景、镜头、材质或交互的分层。

### 角色 SDF 不等于角色系统

单个角色静态模型适合 SDF 基元章节。只有当它出现解剖模块、局部材质、交互状态、表情、镜头、后期和调试需求时，才进入大型场景组织簇。

## 核心读法

### 1. 先找统一返回结构

大型 shader 通常不会只返回一个距离。常见结构包括：

- `vec2(distance, materialId)`。
- `vec4(distance, objectId, localId, extra)`。
- 自定义 `SurfaceInfo`、`TraceResult`、`MaterialInfo`。
- 全局变量记录最近对象和局部参数。

学习动作：把所有材质 id 输出成纯色调试图。这样可以快速知道画面是由哪些对象和材质拼出来的。

### 2. 再找空间加速层

复杂场景如果每步都评估所有对象，通常跑不动。常见加速层有：

- grid DDA：城市、体素、灯笼、重复实例。
- bounding box raytrace：先命中大盒子，再进入局部 SDF。
- bitmask：按 ray 和包围盒关系记录可能对象。
- proxy：远景树、草、云、群体物件用低成本近似。
- path skeleton：道路、河流、走廊、赛道和相机共享一条中心路径。

学习动作：在前端展示“粗命中层”和“最终材质层”，让人看到性能预算如何分配。

### 3. 把镜头当作场景的一部分

大型 shader 的镜头经常决定画面成立与否：

- #992 Mach 1 用时间轴、FOV、景深、抖动和 motion blur 建立速度感。
- #619 Shuto Highway 83 用多段相机展示高速路、楼群和夜景尺度。
- #6 Rainforest 用低视角和雾让高度场、植被 proxy 和天空连成摄影场景。
- #811 Space Glider 2020 VR 的相机和输入状态就是系统核心。

学习动作：抽出 `getCamera` 或 shot table，先固定镜头，再逐步改路径、FOV、焦点和目标点。

### 4. 区分语义模块和技术模块

语义模块是“道路、建筑、角色、森林、飞船、门”。技术模块是“SDF、DDA、heightfield、volume、postprocess”。好的大型 shader 往往让两者对齐：道路函数既提供视觉，也提供城市布局、灯光位置和相机方向。

学习动作：为每个代表 shader 写双列表，左侧是语义对象，右侧是实现手段。

### 5. 单独看调试层和预览边界

很多大型 shader 的默认画面不是最适合学习的画面。前端需要支持：

- 材质 ID 色。
- 法线/深度/AO。
- pass 输出切换。
- 相机固定与时间暂停。
- 音频、VR、键盘、外部媒体依赖说明。

学习动作：先看稳定的单帧调试层，再看完整动态效果。

## 常见误解

- 误解 1：代码长就是大型场景。真正要看模块边界和数据契约。
- 误解 2：所有对象都应该进入一个 `map()`。很多城市、体素和飞行场景会先用 DDA、包围盒或路径骨架筛选。
- 误解 3：材质 ID 只是上色。它也是调试、对象选择、AI 检索和前端教学展示的关键索引。
- 误解 4：多 pass 一定更高级。单 pass 也可以组织得很好，多 pass 也可能只是模糊和缓存。
- 误解 5：默认截图代表全部能力。Mach 1 的 Sound pass、Space Glider 的输入/VR、Ishigami Kouko 的局部预览问题都需要单独说明。

## 练习路线

### 练习 1：材质 ID 调试色

选择 #436 Green Field Diorama 或 #830 Wonderland，把最终 shading 暂时替换成材质 id 调试色。记录每种颜色对应对象、材质和局部函数。

### 练习 2：给城市加一类建筑

以 #619 Shuto Highway 83 或 #596 Infinite City 为参考，新增一种 building type。要求用 cell id 或 hash 控制出现概率，并在 `surfaceColor` 或材质函数中单独处理颜色和窗格。

### 练习 3：抽出镜头模板

从 #992 Mach 1 或 #619 Shuto Highway 83 抽出 `getCamera`，固定几何，只改镜头路径、FOV、焦点和时间段。观察速度感和空间尺度如何变化。

### 练习 4：把局部细节降级成 proxy

以 #6 Rainforest 或 #595 Elephant 为参考，为远景对象写一个低成本 proxy。比较近景高细节与远景 proxy 的视觉差异和帧率差异。

### 练习 5：写一个小型 portal 状态机

以 #830 Wonderland 和 #871 Non-Euclidean world 为参考，写两个房间和一个 portal plane。要求射线和相机都用同一套跨门规则。

## 前端展示建议

### 学习卡片

在 shader 详情页的“本 shader 学什么”里加入：

- 场景类型：自然大场景、城市道路、短片工程、角色 SDF、非欧/Portal、飞行/VR。
- 结构重点：材质 ID、空间加速、镜头路径、状态 buffer、多 pass 后期。
- 推荐读法：先画模块表，再看代表函数。

### 技术簇入口

技术簇匹配关键词应覆盖：

- `composition.large-scene-organization`
- 大型场景、场景组织、材质 ID、模块化、镜头、相机、调试层。
- `scene graph`、`material id`、`object id`、`camera path`、`shot table`、`debug layer`。
- `DDA`、`bounding box`、`bitmask`、`proxy`、`reprojection`、`motion blur`、`DOF`。
- city、road、vehicle、short film、portal、non-euclidean、planet、flight simulator、VR。

### 可视化控件

前端后续可以逐步支持：

- pass 图入口：显示每个 buffer 的职责。
- 材质 ID debug：从源码或 patch 模式输出 id 色。
- 镜头冻结：暂停时间，只观察几何和材质。
- 同簇对照：把 #619、#992、#6、#830、#871 放成对照卡片。
- 运行能力提醒：Sound pass、VR、键盘、外部媒体、预览局限单独标出。

## 推荐阅读顺序

1. #436 Green Field Diorama，先理解材质 ID 和小场景模块。
2. #596 Infinite City，学习空间索引如何生成大量对象。
3. #619 Shuto Highway 83，学习城市道路、DDA、局部 SDF 和镜头。
4. #6 Rainforest，学习自然大场景的地形、植被、云影和雾。
5. #830 Wonderland，学习语义对象、bitmask 和 portal。
6. #992 Mach 1，学习短片式多 pass、时间轴、后期和 Sound pass。
7. #811 Space Glider 2020 VR，学习大型状态系统、行星渲染和 VR 分支。
8. #871 Non-Euclidean world，学习 face graph 与空间拓扑。

## AI 检索与改写用途

当用户提出“做一个大型城市夜景”“给海面加固定镜头和云层”“把角色做成调试材质色”“做一个 portal 空间”时，AI 应先命中这个技术簇，再返回：

- 代表案例：#619、#6、#830、#992、#811、#871。
- 结构建议：模块表、材质 ID、空间加速、镜头状态、pass 分工。
- 改写路径：先固定相机和材质 id，再替换几何模块，最后调整后处理。
- 风险提醒：Sound pass、VR、外部媒体和预览局限需要单独验证。
