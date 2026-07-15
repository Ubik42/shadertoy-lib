# Orbital Flights

```yaml
id: 4lVGRy
name: Orbital Flights
author: blackjero
source_url: https://www.shadertoy.com/view/4lVGRy
local_folder: assets/love-top-1000/000130-4lVGRy-Orbital_Flights
thumbnail: assets/love-top-1000/000130-4lVGRy-Orbital_Flights/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_orbital_atmosphere_camera_paths
```

## 简介

Orbital Flights 是一个单 Image pass 的地球轨道飞行 shader。它把地球、大气层、云层、太阳/月球遮挡和 8 条慢速镜头路径放进同一套空间尺度里，通过 Rayleigh/Mie 相位函数、云层贴图和 Kepler 轨道相机营造近地轨道电影感。

## 视觉理解

这是一个单 Image pass 的近地轨道飞行与大气渲染 shader，画面重点是地球曲率、云层、晨昏线、月球遮挡和慢速轨道镜头。学习上应归入“行星大气 / 云层贴图 / 轨道相机 / 键盘快进交互”，不是抽象太空纹理或分形图案。

原始标签包括：clouds, earth, space, planet, atmosphere, keplerorbit。

原始描述线索：Mouse to look around. The camera switches every 30 seconds, there are currently 8 different paths. It is meant to be slow pace / viewed at normal speed, but right arrow lets you fast forward.

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::解析射线基元求交与最近命中
引用 公共逻辑::多频信号叠加

函数 f选择轨道镜头(时间, 鼠标, 右方向键):
    有效时间 = 时间 * (右方向键按下 ? 5 : 1)
    镜头编号 = f取模(f向下取整(有效时间 / 30秒), 8)
    [1] 按镜头编号生成Kepler轨道或手写近景位置、切点朝向、滚转、视场角、曝光和云流参数
    返回 相机矩阵与材质参数

函数 f积分大气(视线):
    [2] f解析求交地球球与大气球，裁出视线在大气内且位于地表之前的区间
    如果 未命中大气、交点全在身后或相机位于地球内部: 提前返回背景或调试色
    对 51个梯形积分端点:
        f计算当前高度的Rayleigh与Mie密度
        如果 当前点不在地影中:
            f沿太阳方向解析求交大气出口
            [3] 用21个端点积分当前点到太阳的大气光学深度
            累积视线散射
        累积当前点到相机的光学深度
    f按Rayleigh和Cornette相位函数合成大气颜色
    返回 散射颜色、地表命中、视线透射

函数 f采样云壳(视线, 相机参数):
    f解析求交两层云壳得到采样区间
    对 8个固定步:
        f把球面法线映射到经纬坐标并施加地球旋转
        [4] f叠加5频贴图云与两组涡旋扰动，沿高度函数寻找云面
    返回 云密度与云法线

函数 f着色像素(像素):
    相机 = f选择轨道镜头(时间, 鼠标, 键盘)
    视线 = f从像素生成世界射线(相机)
    大气结果 = f积分大气(视线)
    如果 命中地表: f额外采样3条云影射线并计算地表镜面项
    云结果 = f采样云壳(视线, 相机参数)
    [5] f合成地表、云、云影、Rayleigh/Mie散射、月球、太阳辉光与曝光
    输出 颜色 * 镜头切换淡入淡出
```

### 逻辑梳理

1. 这是单 Image pass；`iChannel0` 是键盘纹理，`iChannel1` 是 repeat+mipmap 的蘑菇纹理。没有 Buffer、上一帧依赖或跨帧累积，每帧都从当前时间完整重算。
2. `get_earth_camera()`以 30 秒为一段在 8 个镜头间切换，右方向键把时间乘 5，鼠标只修改相机朝向。源码定义了 `get_earth_camera_path_iss()`，但当前八分支没有调用它；真正使用 Kepler 解算的是远近轨道分支。
3. 地球、大气、云层与月球都用 `sphere_trace()`解析二次方程得到近远根。函数名虽含 trace，它没有循环推进，也不是 SDF sphere tracing。
4. `calc_Iv()`在裁好的大气段上固定取 51 个梯形积分端点；每个受太阳照明的端点再调用一次 `opticalDepth()`，后者固定取 21 个端点，因此最坏有 `51×21=1071` 次太阳路径密度采样，另加 51 次视线路径密度采样。
5. 云不是物理体积积分：`cloudTrace()`在两层云壳间固定走 8 步，用程序高度 `hc`与采样点高度差判断命中；命中地表时另用 3 次 `cloudTraceFlat()`估算软云影。
6. `cloudMap()`把球面法线转为经纬 UV，组合涡旋 bombing 与两次五频纹理云。定义的 `HenyeyGreensteinPhaseFunction()`和 `key_toggle()`当前未调用；Mie 分支实际使用 `CornetteSingleScatteringPhaseFunction(g=0.8)`。
7. `earthShader()`把大气散射、地表漫反射/高光、云、云影、月面、太阳辉光和指数曝光一次性合成。默认 `SUPER_SAMPLE_HORIZON`关闭，所以每像素只调用一次 `earthShader()`。

### 关键算法

**1. 八段镜头调度把算法变成轨道叙事。** 镜头编号由 `floor(time/30) mod 8`决定，每个分支输出眼点、观察点、up、滚转、视场和材质调节；Kepler 分支用 3 次 Newton 迭代解偏近点角。`bounce_time()`在路径端部反射时间并压暗切换区，停止条件是固定三次求解而非误差收敛；偏心率若提高到源码注释所说的 0.8 以上，三次迭代可能不足。

**2. 球壳区间来自解析根筛选。** 对应公共逻辑[解析射线基元求交与最近命中](../公共逻辑/解析射线基元求交与最近命中.md)。`sphere_trace()`输入射线、球心和半径，输出近远根或 `FLT_MAX`；调用者根据相机在球壳外、壳内或地表下的位置选择积分区间。它保留负近根以支持内部起射，边界风险是调用者必须自行判断根在射线前方。

**3. 单次散射采用嵌套固定步梯形积分。** 外层 51 点累积观察方向密度与入射太阳光，内层每次 21 点求太阳到大气出口的光学深度；密度为 `exp(-h/H0)`，透射为指数衰减，最后乘 Rayleigh 和 Cornette 相位。成本上限超过一千次密度计算/像素，且源码明确物理常量经过艺术化修改；`HenyeyGreensteinPhaseFunction()`虽存在但不参与当前输出。

**4. 云层使用多频贴图高度，不维护透射率。** 对应公共逻辑[多频信号叠加](../公共逻辑/多频信号叠加.md)。每次 `cloudMap()`执行两组五频 `fbm5_tiled_clouds()`，每个频率的 `tile_tex()`取 4 次纹理来补接缝，因此单次云查询为 40 次纹理采样；视线云固定 8 查询即 320 次，地表像素的三条云影再增加 120 次。五频的频率翻倍、振幅减半，涡旋 bombing 负责大尺度旋卷，边界是它生成的是云面高度与经验亮度，不是 Beer-Lambert 体积云。

**5. 地表、遮挡和散射在 `earthShader()`中汇合。** 地表命中时用三条略微偏转的太阳射线平均云影，再算 75 次幂镜面；未命中地表时可解析命中月球。太阳耀斑固定 6 条长射线和 5 条细射线，最终用 `1-exp(-exposure*color)`压缩。`in_moon_shadow()`当前没有接入大气积分，所以源码描述中的月影能力并未完整进入主散射路径。

### 难点效果怎样形成

- **尺度层：** 6378.15 km 地球半径、20 km 大气、云高、月球距离和太阳方向共用一个坐标尺度，地平线薄边才不会失真。
- **散射层：** 高度指数密度、双程光学深度、Rayleigh 波长色与 Cornette 前向峰共同形成蓝边、晨昏线和太阳附近白亮辉光。
- **云与阴影层：** 球面贴图云经五频叠加和涡旋变形获得细节，三条偏转光线把云投到地表，避免云只是没有光照关系的白色贴花。
- **镜头层：** 30 秒路径、视场角、滚转和曝光联动，使同一物理模型依次展示近云、镜面海面、远轨道、日出和月球方向。
- **删层验证：** 关闭大气散射并将 `calc_Iv()`返回值暂时置零，地球球面、云纹理和太阳/月球解析轮廓仍在，但大气薄边与晨昏渐变消失；保留散射而删除云层、让 `cloudMap()`返回 0，则蓝边与日辉仍在，云团和地表云影同时消失，能验证散射层与云遮挡层彼此独立。

## 其他信息

### 可复用技巧

- 用解析球体交点、大气层高度和云层高度组织行星级空间尺度。
- 把 Rayleigh/Mie 相位函数、地影/月影和云影拆开，分别控制蓝边大气、日辉和云层遮挡。
- 用 Kepler orbit 和手写 look-at path 生成慢速轨道镜头，比自由相机更适合展示大尺度景观。
- 用键盘快进只改变时间推进，不破坏慢速镜头本身的构图节奏。
- 单 Image pass brute force 可以保留清晰结构，但如果工程化应考虑把大气或云层缓存到 buffer。

### 局限

- 源码体量较大，教学阅读应按场景层、状态层、材质层和后处理分段，不适合从 `mainImage` 线性阅读。

+### 历史学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：云、雾、烟与体积积分、Shader 内应用、小游戏、GUI 与文字系统、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：参考样本。

学习说明：

Orbital Flights 是一个单 Image pass 的地球轨道飞行 shader。它把地球、大气层、云层、太阳/月球遮挡和 8 条慢速镜头路径放进同一套空间尺度里，通过 Rayleigh/Mie 相位函数、云层贴图和 Kepler 轨道相机营造近地轨道电影感。

学习要点：
- 行星级空间先靠解析球体组织：地球、云层高度、大气层边界、月球和太阳方向必须处在同一尺度体系里。
- Rayleigh、Henyey-Greenstein 和 Cornette 相位函数分别服务蓝边大气、Mie 日辉和前向散射质感，不能只当作调色公式。
- 地影、月影、云影和云层贴图是独立遮挡关系，`earthShader` 的价值在于把大气、地表、云和阴影合并成可读画面。
- 镜头系统是半个作品：8 条 30 秒路径、Kepler orbit、ISS 路线、日出起飞和月球视角让算法变成轨道电影。
- 键盘右键只做时间快进，鼠标只偏移视线；交互设计服务观察慢镜头，不改变大气散射主结构。

练习方向：
- 第一阶段统一空间尺度。写地球球体、云层球壳和大气球壳的三层解析交点，用调试色显示每一层的进入/退出距离，确认地表、云层高度、大气边界、月球和太阳方向处在同一尺度体系里。
- 第二阶段拆散射相位。单独实现 Rayleigh 蓝边、Mie 日辉和 Cornette/Henyey-Greenstein 前向散射开关，比较它们对日出边缘、白色日辉和大气薄边的贡献。
- 第三阶段让云参与光照。给云层投射到地表/大气上，输出云贴图、云层遮挡、云影、地影和月影，避免云只像贴在球面上的白纹理。
- 第四阶段实现 `earthShader` 对照。分别关闭地表、云层、大气、地影/月影和曝光，观察完整行星画面由哪些遮挡与散射关系组成。
- 第五阶段写轨道相机。做一条 Kepler 轨道和一条手写 look-at 近景路径，并按 30 秒切换；加入鼠标视线偏移和快进时，确认交互只影响观察节奏。
- 第六阶段记录路径周期。录制或截图至少一个路径切换周期，标注日出边缘、云层近景、远轨道、ISS/Kepler 路径和月球视角各自展示的技术点。
- 第七阶段写工程化边界。当前是单 Image pass brute force；若做工程化，再考虑把大气或云层缓存到 buffer，但学习主线仍是空间尺度、相位函数和镜头路径。
- 第八阶段做尺度破坏测试。把云层高度、大气半径、月球距离或太阳方向故意调错，观察云贴地、厚边大气、阴影错位和镜头尺度崩坏，训练行星 shader 的单位感。
- 第九阶段做散射性能表。比较单 Image brute force、低步数散射、缓存天空/大气 LUT 三种思路，记录质量、速度和工程复杂度，作为轨道行星场景优化入口。
- 第十阶段准备前端长预览。为每条 30 秒路径抽 3 张关键帧，让静态知识库也能展示镜头系统，而不只依赖默认时刻截图。
- 增加 planetary-scale inspector。显示地球半径、云层球壳、大气边界、月球位置、太阳方向、ray 进入/退出距离和当前相机高度。
- 做散射/遮挡分层。分别展示 Rayleigh、Mie/HG、Cornette、地影、月影、云影、地表、云层贴图和最终 `earthShader` 合成。
- 建 camera-path timeline。展示 8 条 30 秒路径、Kepler/ISS/近景/日出/月球视角关键帧、鼠标 look 偏移和右键快进状态。
- 做尺度破坏对照。提供云层高度错误、大气半径错误、太阳方向错误、月球距离错误和正常值对比，帮助建立行星 shader 的单位感。
- 前端展示建议：提供 planetary shell viewer、scattering-phase graphs、earth/cloud/shadow layer toggles、camera-path keyframe strip、fast-forward/mouse state panel 和“轨道行星大气场景非抽象星云/分形图案”提示。

+### 二次复查记录

复查日期：2026-07-03

- 结构确认：这是单 Image pass 的地球轨道飞行/大气渲染 shader。它主要依赖 keyboard 和一张噪声/云纹理，不需要 buffer feedback。
- 关键实现：代码把地球半径、月球、太阳方向、大气层、云层高度和云影都放在同一套空间尺度里。`RayleighScattering`、`HenyeyGreensteinPhaseFunction`、`CornetteSingleScatteringPhaseFunction`、`calc_Iv`、`earthShader` 负责大气散射、日辉、地影/月影和云影；`cloudMap`、`cloudTrace`、`cloudTraceFlat` 负责贴图云层与云影投射。
- 镜头系统：`get_earth_camera` 每 30 秒切换一个 camera path，共 8 条路线，包含 ISS 轨道、Kepler orbit、远近轨道、云层近景、日出起飞和月球视角；鼠标可偏移视线，右方向键通过 `key_state(KEY_RIGHT)` 做 5 倍快进。
- 学习价值：适合作为“真实尺度行星渲染 + 轨道镜头调度”的样本。后续做地球、云层、日出边缘、轨道相机、Kepler 路线和空间 slow cinematic 时优先索引。

### 质量审计记录

复查日期：2026-07-08

- 分类结论：归入“行星大气 / 云层贴图 / 轨道相机 / 键盘快进交互”。不归入 path tracing、SDF raymarch、分形折叠、流体模拟或多 pass feedback；源码注释也说明大气部分本可用 buffer 加速，但当前实现是单 Image pass brute force。
- 源码证据：`RayleighScattering`、`HenyeyGreensteinPhaseFunction` 和 `CornetteSingleScatteringPhaseFunction` 构成散射相位；`cloudMap`、`cloudTrace`、`cloudTraceFlat` 负责云层和云影；`earthShader` 汇总大气、地表、云、太阳/月影和曝光。
- 镜头证据：`kepler_eq_solve`、`kepler_orbit`、`get_earth_camera_path_kepler` 计算轨道路径，`get_earth_camera` 负责每 30 秒切换 8 条路线；`KEY_RIGHT` 只做 5 倍快进，不改变渲染算法。
- 运行要求：只有 keyboard 与一张云/噪声纹理输入，默认可预览为静态路径片段；完整学习时应观察至少一个 30 秒 path 切换周期，记录日出边缘、云层近景和月球视角的差异。
