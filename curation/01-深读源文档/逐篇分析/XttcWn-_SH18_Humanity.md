# [SH18] Humanity

```yaml
id: XttcWn
name: [SH18] Humanity
author: davidar
source_url: https://www.shadertoy.com/view/XttcWn
local_folder: assets/love-top-1000/000120-XttcWn-_SH18_Humanity
thumbnail: assets/love-top-1000/000120-XttcWn-_SH18_Humanity/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_global_ecology_simulation
```

## 简介

[SH18] Humanity 是一个全球尺度生态/气候叙事模拟。Buffer A 维护 plate id、uplift、height 和 flow accumulation；Buffer B 计算气压、温度和风场；Buffer C 做风驱动水汽、降水和 CO2 平流；Buffer D 做 soil moisture、vegetation、prey、predator 和 human colonisation；Image pass 按时间线切换地图展开、球体重包裹和多种可视化层。musicstream 是外部配乐元数据，本地 GLSL 未采样音频。

## 视觉理解

这是一个全球尺度生态/气候叙事模拟，主线是板块抬升与侵蚀、气压/温度/风场、水汽和 CO2 平流、生态种群以及人类扩张的多 buffer 系统。它应作为“科学叙事 + 多场模拟 + 交互可视化层”学习，水体、城市和生命都只是地球系统中的子层。

原始标签包括：game, simulation, global, earth, wind, human, erosion, predator, prey, ecology, climate, sh18, tectonic。

原始描述线索：A short story about humanity, from a global perspective. Followed by a minigame in the spirit of SimEarth (see below to enable). Restart to sync music. Read the comment at the top of the code for commentary and instructions.

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::反馈状态生命周期
引用 公共逻辑::多维状态纹理的线性化与分段寻址

函数 f更新地形板块(像素, 上一帧地形, 时间, 帧号, 鼠标键盘):
    [1] 如果 帧号 < 10 或 海洋出现前每 50 帧重建:
        返回 (无板块, 零抬升, f五层原行星地形(), 随机流域标记)
    读取四邻域与八邻域
    扩散抬升并执行构造抬升、热侵蚀、汇流累计、河流侵蚀和沉积
    按板块速度从邻格搬入状态，处理俯冲、裂谷与周期性重新播种
    故事结束后按鼠标和 D/U 键修改高度或抬升
    返回 (板块编号, 抬升, 地形高度, 整数汇流量 + 小数流域颜色)

函数 f更新气候四象限(当前地形, 上一帧气候, 键盘):
    [2] 左下 = f水平高斯模糊海平面气压与地形()
    左上 = f垂直高斯模糊(上一帧气候.左下)
    右下 = f季节气压与温度(上一帧气候.左上, 当前地形)
    右上 = f气压梯度与科氏偏转风(上一帧气候.右下)
    把键盘纹理前 256 列、3 行复制到输出 alpha
    返回 四象限气候纹理

函数 f更新水汽污染与风迹(当前地形, 当前气候, 上一帧自身, 上一帧生态):
    [3] 前 10 帧返回零
    在目标像素的 3x3 邻域寻找经当前风速推进后落入本像素的风迹粒子
    回溯上一帧自身场，按海洋蒸发、辐合、气压、降水和地形抬升更新水汽
    人类格增加 CO2，非人类格按植物生长吸收 CO2
    返回 (风迹位置或轨迹强度, CO2, 水汽)

函数 f更新生态(当前地形, 当前气候, 当前水汽, 上一帧生态):
    [4] 海洋出现前返回零
    按板块搬运偏移读取旧生态，更新蒸发、降水补水与海洋饱和湿度
    海洋形成期间播种植物、猎物和捕食者
    对陆地执行广义 Lotka-Volterra 增长与四邻域扩散
    在适宜湿热区随机产生或邻接传播人类，以负的 B 通道编码人类
    高温削减人类；故事结束后清除人类
    返回 (植物, 猎物, 捕食者或负人类, 土壤湿度)

函数 f生成叙事地图(当前四个状态, 时间, 键盘):
    [5] 依时间依次混合卫星、板块、河流、温度、风场和生命图层
    在故事后按 C/F/L/R/T 键选择专题图
    返回 地图颜色

函数 f最终显示(像素, 时间, 鼠标):
    [6] 如果 时间 < 20: 返回 f从球体展开到平面地图()
    如果 时间 < 103: 返回 f生成叙事地图()
    如果 时间 < 113: 返回 f把平面地图重新包回球体()
    如果 时间 < 250: 返回 f球体昼夜与CO2叠加()
    如果 启用小游戏: 返回 f交互地图或球体()
    返回 未定义颜色
```

### 逻辑梳理

1. Buffer A 以全分辨率纹理自反馈，RGBA 分别保存板块编号、抬升、原始地形高度，以及“整数汇流量 + 小数流域颜色”。它先造原行星，再持续做板块搬运、抬升、侵蚀和沉积。
2. Buffer B 把一张纹理切成四个半宽半高象限。当前帧只读取 Buffer A 的新地形，但 `pass2/3/4` 读取的是 Buffer B 上一帧相应象限，因此水平模糊、垂直模糊、温度和风之间各有一帧流水延迟。
3. Buffer C 自反馈 RG 风迹粒子、B 污染和 A 水汽。它读取当前帧 A/B，却只能读取上一帧自身与上一帧 D；水汽和 CO2 都通过风速回溯采样后再加源、汇与钳制。
4. Buffer D 读取当前 A/B/C 和上一帧自身，先随板块尝试搬运生态，再更新湿度、三种群 Lotka-Volterra 方程、四邻域扩散和人类扩张。
5. Image 读取当前帧四个 Buffer。前 113 秒把多个科学专题层按时间渐变串成平面叙事，之后转成球体、昼夜和 CO2 覆盖层。
6. `image.glsl` 顶部实际定义了 `DISABLE_SCATTERING` 与 `DISABLE_MINIGAME`：80 次内散射乘每次两组 8 次外散射的路径未编译，250 秒后的小游戏分支也未编译，届时 `fragColor` 没有被主分支赋值。

### 关键算法

**1. 多字段地球表面反馈。** 对应 `buffer_a.glsl::mainImage`。初始化时 `protoplanet` 固定执行 5 层，每层调用一次 125 邻格的 `craters` 和一次 6 octave `FBM`；进入水文阶段后，`rec` 从八方向选最陡下坡，并让流入邻格的整数汇流量参与 `flow^0.8 * slope^2` 河蚀。板块以离散四方向随机移动，5000 帧周期附近重建边界。它接入[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)：初态、邻域更新、鼠标源和钳制都在同一反馈状态内。边界是 `buf` 对 UV 使用 `fract`，全球地图横纵两轴都会回卷；这符合经度，却也把南北极直接相接。

**2. 单纹理四象限气候流水线。** 对应 `buffer_b.glsl` 的 `pass1..pass4`。左下和左上分别做 41 抽样的一维高斯模糊，右下从气压、纬度、海陆和高度得到季节温度，右上由四邻域气压梯度加 `15*sin(latitude)` 科氏旋转得到风。象限偏移 `PASS1..PASS4` 是本例的分段地址，接入[多维状态纹理的线性化与分段寻址](../公共逻辑/多维状态纹理的线性化与分段寻址.md)；区别在于这里不是线性数组，而是固定四象限。末尾把键盘的 256x3 状态复制进 alpha，Image 再从 Buffer B 的 alpha 读键，因此气候数值与输入桥接共享纹理。

**3. 风驱动水汽、污染与示踪粒子。** 对应 `buffer_c.glsl`。每个像素最多检查 3x3 九个候选；每个候选从上一帧 C 取粒子，再用当前气候风推进一像素以内。主更新另外读取中心和四邻域共 5 次风速来算散度，并回溯 `fragCoord-v` 搬运水汽与 CO2。水汽源包括早期噪声和海洋蒸发，汇包括固定 `0.005*w` 降水及 `0.3*|地形梯度|` 地形抬升；CO2 在人类格每帧加 0.015，在其他格按植物生长减去最多 0.01。

**4. 湿度、食物链和人类共用状态。** 对应 `buffer_d.glsl`。RGBA 是植物、猎物、捕食者/人类复用、湿度；人类用负 B 值表示，所以捕食者与人类不能同时保存。陆地每帧以 `dt=0.1` 更新三条乘性 Lotka-Volterra 方程，再从四邻域以 `(0.25,0.5,1.0)` 的不同扩散率混合。125 秒后且 200 秒前，人类只在湿度大于 4.9、温度 5..30 摄氏度的格点随机播种或从四邻格扩张。实现边界是 `offset` 在已有板块、无邻格搬入且无裂谷时缺少显式 `return`，该路径结果在 GLSL 中未定义。

**5. 时间驱动的专题图叙事。** 对应 `image.glsl::map` 与 `map_sat/map_plates/map_rivers/map_temp/map_flow/map_life`。Image 不改变模拟，只把同一状态解释成不同图层：高度与湿度形成卫星地表，汇流整数控制河流强度，气压/风迹形成风图，三种群形成生命图。各层通过带 `uv.x` 偏移的 `smoothstep` 从 35 秒后依次切换，因而专题切换像横向扫过地图，而不是瞬间改色。

**6. 展开、重包裹与球体昼夜显示。** 对应 `unwrap`、`rewrap`、`marble` 和 `mainImage`。前两者用解析射线球交把屏幕投影与经纬 UV 互换；球体阶段先做解析球求交，再按太阳点积混合日景和程序夜景，并在 180..230 秒间叠加 CO2 色标。源码中的大气 `in_scatter` 若启用会执行 80 个视线样本，每个样本调用两次 8 步 `optic`，但当前宏明确禁用它。当前同样禁用小游戏，所以 `iTime>=250` 没有合法输出分支，这是最终显示的硬边界。

### 难点效果怎样形成

- **“地球在演化”的主体层**来自 Buffer A 的板块搬运、抬升、侵蚀和沉积，而不是 Image 中的颜色动画。删掉板块搬运后，专题图仍会切换，但大陆与山系不再重排；删掉河蚀后，地形仍隆起，却失去由汇流量刻出的谷地和河网。
- **气候具有全球带状结构**来自纬度基准气压、41x41 可分离模糊、季节项和科氏偏转。把 `pass4` 的科氏项替换为零后，风只沿气压负梯度直冲，旋转气团与南北半球反向偏折消失。
- **云、水汽和污染能“随天气走”**来自 C 的速度回溯与源汇，而非最终噪声贴图。删掉 `texture(iChannel2, fract((fragCoord-v)/resolution))` 的回溯后，CO2 与水汽会在原地增减，不再形成被风拉开的带状输运。
- **生命与城市叙事**来自 D 的湿度/温度门控和食物链，再由 `map_night` 把负 B 通道人类状态变成道路、散点与闪烁灯光。只删 Image 的夜间城市层，人类仍继续排放 CO2 和扩张，但画面失去文明出现的直接证据。
- **电影式尺度变化**来自 Image 的展开、平面专题、重包裹和球体四阶段。固定为 `map_sat` 可保留所有模拟事实，却会失去“从地质演化过渡到全球人类故事”的镜头结构。

## 其他信息

### 可复用技巧

- 把地球系统拆成 plate/height、气压温度风、水汽 CO2、生态种群四类状态，便于逐层调试。
- 每个 buffer 只负责一类状态更新，Image pass 再按时间线决定展示方式和叙事镜头。
- 键盘可视化层适合大型模拟调试，能直接切换 CO2、wind、life、river、plates 等中间场。
- 水体、城市和生命都只是系统子层，主分类应围绕地球系统模拟和科学叙事。
- 配乐不参与本地 GLSL 采样，复用时不要把它当作音频响应系统。

### 局限

- 这条记录已完成源码主路径复核，但仍需要长时间 storyboard 来覆盖从造陆、气候、生物、人类扩张到恢复的完整叙事。
- 如果后续用于 shader 生成参考，应按 Buffer A/B/C/D 的状态场分层复用，不要把它简化成普通海面或音频响应 shader。
- 预览支持： musicstream 缺失只影响原页面配乐同步感；默认源码还定义了 `DISABLE_MINIGAME` 与 `DISABLE_SCATTERING`。
- 源码体量较大，教学阅读应按场景层、状态层、材质层和后处理分段，不适合从 `mainImage` 线性阅读。

### 二次复查记录

- 复查日期：2026-07-03
- 复查结论：自动副标题把它归成水体不够准确；它本质是全球尺度生态/气候叙事模拟，后段还带 SimEarth 风格 minigame。水体只是地球系统的一层。
- Pass 分工：Buffer A 是 plate tectonics + hydraulic erosion，维护 plate id、uplift、height、flow accumulation；Buffer B 在四个 quadrant 中实现 `pass1` 到 `pass4`，计算海平面气压、温度、季节变化和风场；Buffer C 做 wind advection、水汽、降水和 CO2 污染迁移；Buffer D 做 soil moisture、vegetation、prey、predator 与 human colonisation；Image pass 根据时间线在 unwrap/map/rewrap/marble 之间切换，并用键盘切换 CO2、wind、life、river、plates 等可视化层。
- 预览缺口：进入复审队列合理。页面音乐需要 restart 才能和固定时间线同步，但本地 GLSL 没有采样 musicstream；真正的预览难点是 keyboard/mouse、长时间 feedback 演化、人类扩张/变暖/恢复阶段，以及默认被宏关闭的 minigame/scattering 分支。
- 可复用价值：适合作为“把科学可视化叙事做成多 buffer CA/场模拟”的参考。AI 复用时应把地形演化、气候场、生态场和最终地图/球体渲染分层描述，不要把它当普通海面 shader。

### 质量审计记录

- 审计日期：2026-07-08
- 审计结论：这条是 1000 条库里少见的“科学叙事 + 多场模拟 + 交互可视化层”案例，主分类应围绕地球系统模拟/生态叙事，而不是水体或音频。缩略图显示的是全球贴图、冰盖、地形、云/水汽和气候层叠加。
- 技术定位：Buffer A 维护 plate id、uplift、height、flow accumulation；Buffer B 在四个 quadrant 里算气压、温度和风场；Buffer C 做风驱动粒子/水汽/CO2 平流；Buffer D 做 soil moisture、vegetation、prey、predator、human colonisation；Image 根据 `OCEAN_START_TIME`、`HUMAN_START_TIME`、`WARMING_START_TIME` 等时间点切换 unwrap/map/rewrap/marble 和可视化层。
- 运行依赖判断：metadata 有 musicstream，但源码主路径没有音频采样；键盘输入用于 CO2、wind、life、river、plates、sphere 等可视化层。没有模型资源，核心依赖是四个 feedback buffer 的长期状态。
- 学习拆解建议：把 RGBA 状态含义逐 pass 做成表，再按 15/20/25/30/113/125/180/200/250 秒导出 storyboard；教学时重点解释“状态场如何从地形传到气候，再传到生态和人类灯光”，而不是只看最终地球贴图。
