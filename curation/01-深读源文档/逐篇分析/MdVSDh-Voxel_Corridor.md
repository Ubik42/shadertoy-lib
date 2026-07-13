# Voxel Corridor

```yaml
id: MdVSDh
name: Voxel Corridor
author: Shane
source_url: https://www.shadertoy.com/view/MdVSDh
local_folder: assets/love-top-1000/000132-MdVSDh-Voxel_Corridor
thumbnail: assets/love-top-1000/000132-MdVSDh-Voxel_Corridor/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_voxel_dda_corridor_brick_bump_deep
```

## 简介

一个体素化隧道走廊 shader。它先用连续距离函数描述沿正弦路径弯曲的椭圆隧道和地板，再用 voxel DDA 按网格逐格穿行，把连续形体量化成方块表面；命中后用 hit face mask 得到法线，叠加 tri-planar 砖纹、程序砖缝 bump、体素 AO、体素 shadow、specular 和雾，形成湿润砖块走廊。

在学习地图里，它是“从 SDF 到 voxel aesthetic”的案例。它说明距离函数不一定只能 sphere tracing，也可以作为 voxel 占用判断，服务完全不同的视觉风格。

## 视觉理解

画面是一条由方块砖块组成的弯曲走廊，墙面、地面和天花板都呈现体素化的台阶边缘。相机沿通道向前移动，前方有蓝色雾气，砖面带湿润或金属般的高光，近处能看到清晰的砖缝和凹凸。它不是普通平滑 SDF 隧道，而是把一个连续隧道距离场离散成 voxel block 后再渲染。

这个案例的亮点是“用距离函数定义形体，但用体素 DDA 渲染外观”。`map(p)` 仍然是一个连续的椭圆隧道加地板函数；`voxelTrace` 却不是按距离连续步进，而是在整数 voxel 网格中逐格前进，测试每个 voxel 中心是否落入距离场。这样连续隧道被量化成方块走廊，保留 SDF 造型灵活性，同时得到 Minecraft 式块面美学。

它适合放在“体素 traversal 与程序建筑空间”章节。学习重点不是 brick 纹理本身，而是 DDA、hit face mask、体素 AO、体素 shadow 和 tri-planar bump 如何共同让方块墙体有可信材质。

依赖输入：`iChannel0` 是砖墙/噪声纹理，用于 tri-planar 采样和 texture bump。

## 代码理解与教学拆解

### 当前代码阅读

场景入口是 `map(vec3 p)`。它先把 xy 按 z 方向路径偏移：

```glsl
p.xy -= path(p.z);
float n = 5. - length(p.xy * vec2(1, .8));
return min(p.y + 3., n);
```

`path(z)` 是一条随 z 变化的正弦路线，决定走廊弯曲。`5 - length(...)` 定义椭圆隧道内部，`p.y + 3` 给出地板平面；`min` 让地板和隧道共同构成可占用空间。注意这里 `map` 不是直接用于平滑 raymarch 最终画面，而是给 voxel traversal 判断一个格子是否“实体”。

`voxelTrace` 是核心。它从相机所在 voxel 中心开始：

```glsl
vec3 p = floor(ro) + .5;
vec3 dRd = 1. / abs(rd);
rd = sign(rd);
vec3 side = dRd * (rd * (p - ro) + .5);
```

`side` 表示射线到下一个 x/y/z voxel 边界的距离，`dRd` 表示跨一个 voxel 后对应轴距离增加多少。循环中先测试 `map(p)<0`，如果当前 voxel 中心在隧道实体内，就认为击中；否则用 `mask` 选择最近的 voxel 边界并前进：

```glsl
mask = step(side, side.yzx) * (1. - step(side.zxy, side));
side += mask * dRd;
p += mask * rd;
```

这个 `mask` 同时记录命中来自哪个轴面。主函数用它计算 voxel 法线：

```glsl
vec3 sn = -(mask * sign(rd));
```

命中距离没有从 raymarch 累加得到，而是用命中 voxel 的 cube 面反推：

```glsl
vec3 tCube = (vPos - camPos - .5 * sign(rd)) / rd;
float t = max(max(tCube.x, tCube.y), tCube.z);
```

材质分两层。第一层是外部纹理 tri-planar：

```glsl
tex3D(iChannel0, sp * tSize0, sn)
```

它根据法线绝对值在 `yz/zx/xy` 三个投影之间混合，避免普通 2D UV 在不同墙面方向上断裂。第二层是程序砖缝 bump：`brickMorter` 生成砖缝 mask，`bumpSurf3D` 根据法线选择当前表面平面，`doBumpMap` 用小偏移差分把这个 mask 变成法线扰动。

AO 与阴影都是体素版本。`voxelAO` 在命中面附近读取四个边和四个角的占用情况，把 side/corner 是否被 `map` 判为实体转成遮蔽值；`voxShadow` 沿光线方向再做一次 voxel DDA，只要途中碰到实体就压暗。

最终光照是经验组合：纹理颜色乘 diffuse + ambient，加一点蓝白 specular，再乘距离衰减、体素 shadow 和体素 AO，最后混入蓝色远雾并开方 gamma。

### 教学拆解

建议按七步读：

1. 先读 `path(z)` 和 `map(p)`，确认连续隧道本体是什么。
2. 再读 `voxelTrace` 初始化，理解 `floor(ro)+.5`、`dRd` 和 `side`。
3. 再读 `mask` 的更新逻辑，理解如何选择下一个 voxel 边界。
4. 再读 `tCube`，理解体素命中后如何还原真实表面距离。
5. 再读 `tex3D`，学习 tri-planar 纹理如何贴到任意块面。
6. 再读 `bumpSurf3D/doBumpMap`，理解砖缝 mask 如何变成法线扰动。
7. 最后读 `calcVoxAO` 和 `voxShadow`，理解体素邻域如何提供遮蔽和硬阴影。

练习时可以把 `map` 换成球或 box，观察同一套 voxel renderer 如何渲染不同形体；再关掉 `doBumpMap(sp, sn, .15)`，比较只有贴图 bump 和加砖缝 bump 的差异。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间。辅助关联：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。

学习说明：

一个体素化隧道走廊 shader。它先用连续距离函数描述沿正弦路径弯曲的椭圆隧道和地板，再用 voxel DDA 按网格逐格穿行，把连续形体量化成方块表面；命中后用 hit face mask 得到法线，叠加 tri-planar 砖纹、程序砖缝 bump、体素 AO、体素 shadow、specular 和雾，形成湿润砖块走廊。

在学习地图里，它是“从 SDF 到 voxel aesthetic”的案例。它说明距离函数不一定只能 sphere tracing，也可以作为 voxel 占用判断，服务完全不同的视觉风格。

学习要点：
- `path(z)` 和 `map(p)` 先定义连续的弯曲椭圆隧道和地板；它们不是最终平滑表面，而是 voxel occupancy 的设计语言。
- `voxelTrace()` 用 `floor(ro)+.5`、`dRd`、`side` 和 `mask` 做规则网格 DDA，每格用 `map(p)<0` 判断 voxel 中心是否实体。
- `mask * sign(rd)` 直接给出命中方块面的法线，解释了体素渲染为什么天然有轴向块面。
- 命中后用 `tCube` 从 voxel 面反推真实表面距离，再叠加 tri-planar 砖纹、函数砖缝 bump、体素 AO 和 `voxShadow`。
- 这篇应和普通 sphere-traced tunnel 对照：同一个连续函数因为 traversal 不同，变成完全不同的视觉风格。

练习方向：
- 先把 `map` 换成球或 box，占用逻辑保持不变，确认 voxel renderer 可复用。这个练习的关键是把连续函数当成 occupancy 设计语言：当前 voxel 中心满足 `map(p)<0` 就认为它是实体，而不是用 `map` 的距离值做 sphere tracing。
- 输出 `mask` 的 RGB 面方向图，再用它作为法线做最小 diffuse。DDA 每次跨过 x/y/z 某个出口面，`mask` 就记录命中轴；乘上 `sign(rd)` 后即可得到方块面的轴向法线。这个调试图能解释体素为什么天然有硬边块面。
- 注释掉 tri-planar 砖纹和 bump，只看纯色方块走廊，分清可见性和材质层。纯几何阶段只应该看到弯曲隧道、地板和体素化轮廓；湿润砖块、缝隙和反光都属于后续材质包装，不能混淆为 traversal 算法本身。
- 分别打开砖纹、砖缝 bump、voxel AO、voxel shadow，记录每层对湿润砖块可信度的贡献。tri-planar 负责贴图方向稳定，函数 bump 负责砖缝凹凸，AO 负责块与块之间的接缝暗化，voxel shadow 负责隧道深处的遮挡感。逐层打开能看清“好看”来自哪些廉价近似。
- 与平滑 sphere tracing 版本并排截图，说明 SDF 作为 occupancy 和 SDF 作为 surface 的区别。同一个 `map(p)` 如果用于 sphere tracing，会得到平滑隧道；如果用于 voxel DDA 的中心占用判断，会得到方块化隧道。这个案例非常适合讲“几何函数”和“遍历策略”如何共同决定风格。
- 移植时给 `1./abs(rd)` 加下限保护，并说明函数 bump/纹理 bump 不会改变真实 voxel 轮廓。bump 只能改变法线和明暗，不能改变 DDA 命中的方块边界；如果要真实凹凸轮廓，需要改变 occupancy 或增加几何细分。

### 学习拆解与前端展示补充

- 这篇应作为“SDF 设计空间转 voxel occupancy”的核心实验台。前端要并排显示平滑 sphere tracing 隧道和 voxel DDA 隧道，让遍历策略差异一眼可见。
- DDA 调试要完整：当前 voxel 中心、`dRd`、`side`、下一步 `mask`、命中轴面、`tCube` 反推距离和面法线 RGB。
- 几何和材质要分层开关：纯色 voxel、tri-planar 砖纹、砖缝 bump、voxel AO、voxShadow、specular、蓝雾逐层打开。
- 体素局限要做负例：薄结构丢失、斜面阶梯、`rd` 分量接近 0、bump 只改法线不改轮廓，这些都应可视化。
- 前端展示建议：做成“Voxel Corridor DDA 实验台”，包含 SDF/sphere-trace 对照、DDA 步进动画、mask 法线图、材质层开关、voxel AO/shadow 调试和外部砖纹依赖提示。

## 其他信息

### 可复用技巧

- 连续距离函数可以被用作 voxel occupancy，而不必直接 sphere trace。
- DDA traversal 的 `mask` 不只用于前进，也可以直接给出命中面法线。
- Tri-planar 采样很适合无 UV 的 voxel/墙体/岩石表面。
- 体素 AO 可以通过查询命中面周围 side/corner 占用得到。
- 砖缝、瓷砖、墙板这类规则 bump 可以用函数差分生成，不一定要法线贴图。

### 局限

- 几何被 voxel center 采样量化，薄结构和斜面会出现块状误差。
- `1./abs(rd)` 在射线分量接近 0 时可能数值很大，移植时最好加下限保护。
- 纹理 bump 和函数 bump 都是局部法线扰动，不改变真实 voxel 轮廓。
- 场景材质强依赖外部砖纹；换纹理后走廊质感会明显变化。

### 二次复查记录

这个条目应归到“程序几何转渲染表示”的核心章节。它最值得学的不是走廊题材，而是同一个 `map(p)` 可以有两种命运：直接 sphere trace 会得到平滑隧道，拿来做 voxel occupancy 再用 DDA 穿格子，就会得到块状走廊。也就是说，SDF 在这里不是最终表面，而是体素化前的连续设计语言。

教学手册里建议把它和 `Sphere of cubes`、`Outline #1 Voxel tunnel` 放在同一小节比较：有的 shader 是直接摆放 cube，有的是后处理/描边式体素感，而本例是“连续函数定义空间，DDA 决定渲染表面”。这个区别能帮助读者理解体素 aesthetic 不只是低分辨率模型，而是一套独立的可见性、法线、AO 和阴影计算方式。

源码最好的阅读顺序是先忽略砖纹，只看 `voxelTrace`。`side` 表示到下一条网格边的距离，`mask` 选择最先穿过的轴面；命中后 `mask * sign(rd)` 直接变成方块面法线。等这条线索清楚后，再看 tri-planar 砖纹、函数砖缝 bump、体素 AO 和 `voxShadow`，就能明白材质可信度是怎样一层层补上来的。

### 质量审计记录

审计结论：这是“连续 SDF 设计空间 + voxel DDA 渲染表面”的核心样本，应放在 geometry.voxel-grid / sdf-to-voxel-rendering 节点。它不是单纯 Minecraft 风贴图，而是展示同一个 `map(p)` 如何从平滑隧道函数转成体素占用空间。

教学拆解应先屏蔽材质细节：`path(z)` 和 `map(p)` 定义弯曲椭圆通道与地板，`voxelTrace()` 用 `floor(ro)+.5`、`dRd`、`side` 和 `mask` 做规则网格穿越；当前 voxel 中心满足 `map(p)<0` 即视为实体，`mask * sign(rd)` 直接给出方块面法线。命中后再逐层加入 tri-planar 砖纹、砖缝函数 bump、体素 AO、体素 shadow、specular 和蓝色远雾，读者能看到“几何可见性”和“材质可信度”是两套叠加系统。

质量边界：体素中心采样会牺牲薄结构和斜面的连续性，外观强依赖砖纹输入。手册中应和 `Sphere of cubes`、`Outline #1: Voxel tunnel` 并列比较，形成体素渲染三种路线的学习页。
