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

输入
    当前像素：二维位置，像素空间；全球场采样通常以 fract 同时回卷 x/y
    屏幕尺寸：二维尺寸，单位=像素；气候有效地图分辨率由 MAP_LOD/MAP_ZOOM 降采样
    帧号与时间：帧序号、秒；固定叙事节点为 15、20、25、30、113、125、180、200、220、230、250 秒
    鼠标与键盘纹理：地形编辑和专题图选择；键盘状态还被复制进 Buffer B alpha
    musicstream：Buffer A 的 iChannel1 外部配乐绑定，但全部 GLSL 未采样
    四个 Buffer 历史纹理：各自反馈状态

输出
    Buffer A 当前帧：RGBA 地表状态；R=板块编号，G=抬升，B=原始高度，A=整数汇流量+小数流域标记
    Buffer B 当前帧：四象限气候；左下=横向气压中间量，左上=纵向气压中间量，右下=气压/地表温度/海平面温度，右上=风速xy
    Buffer C 当前帧：RGBA 大气状态；RG=风迹粒子位置或衰减轨迹，B=CO2，A=水汽
    Buffer D 当前帧：RGBA 生态状态；R=植物，G=猎物，B=捕食者或负值人类，A=土壤湿度
    最终颜色：RGBA 地图或地球叙事画面；默认编译下时间>=250秒的 RGB 未定义，末尾仅强制 alpha=1

核心数据
    地表反馈：Buffer A 跨帧读写，全分辨率周期网格；高度值再由 MAP_HEIGHT 换算为露出海面的近似高度
    气候流水线：Buffer B 四象限跨帧推进，每级读取上一帧前一象限，具有逐级一帧延迟
    水汽与CO2：Buffer C 跨帧按当前风回溯上一帧自身，并读取上一帧生态作为人类/植物源汇
    生态反馈：Buffer D 从自身上一帧搬运，在同帧消费当前 A/B/C；B通道的捕食者与人类状态互斥

Pass/模块依赖
    Buffer A 当前帧 <- Buffer A 上一帧 + 鼠标/键盘；musicstream 绑定未读取
    Buffer B 当前帧 <- Buffer A 当前帧 + Buffer B 上一帧 + 键盘
    Buffer C 当前帧 <- Buffer A/B 当前帧 + Buffer C 上一帧 + Buffer D 上一帧
    Buffer D 当前帧 <- Buffer A/B/C 当前帧 + Buffer D 上一帧
    Image 当前帧 <- Buffer A/B/C/D 当前帧

顶层流程
    对 Buffer A 每个像素并行：
        [1] 地表状态 = f更新周期地形板块与水文(当前像素, Buffer A 上一帧, 帧号, 时间)
        若帧号<10，或时间<15秒且帧号每50帧命中一次，则重建原行星高度、无板块状态和随机流域标记
        否则按时间执行抬升扩散、热侵蚀、八邻域汇流、河蚀沉积、板块搬运/俯冲/裂谷与5000帧边界重播种
        故事结束后可用鼠标配合 D/U 修改高度或抬升；写 Buffer A 当前帧

    对 Buffer B 每个像素并行：
        [2] 气候值 = f推进四象限气候流水线(当前象限, Buffer A 当前帧, Buffer B 上一帧, 时间)
        左下对当前地形派生海平面气压并横向采样41点；左上纵向采样上一帧左下41点
        右下从上一帧左上计算季节气压和温度；右上从上一帧右下四邻域计算气压梯度与科氏偏转风
        若当前地址位于前256列、前3行，则以键盘纹理值覆盖 alpha；写 Buffer B 当前帧

    对 Buffer C 每个像素并行：
        [3] 若帧号<10则写零，否则更新风迹、水汽与CO2
        在 3x3 邻域中查找上一帧风迹经当前 Buffer B 风速推进后首次落入本像素的候选
        从“当前像素-当前风速”回溯 Buffer C 上一帧，更新海洋蒸发、辐合/气压、0.5%降水和地形抬升损失
        从 Buffer D 上一帧读取人类与湿度：人类格每帧增加0.015 CO2，否则按植物适生度最多吸收0.01
        水汽和CO2分别钳制到 [0,3]；写 Buffer C 当前帧

    对 Buffer D 每个像素并行：
        [4] 若时间<15秒则写零，否则更新湿度、食物链与人类
        搬运偏移 = f根据当前板块状态寻找生态来源(Buffer A 当前帧, 当前像素)
        注意：若已有板块且没有邻格搬入或裂谷，源码 offset 缺少 return，来源坐标未定义
        从 Buffer D 上一帧搬入生态，以当前 C 水汽补水、温度蒸发和海洋饱和更新湿度
        25秒前散列播种三种群；之后陆地用 dt=0.1 更新广义 Lotka-Volterra 方程并做四邻域扩散
        125..200秒在适宜湿热区随机或邻接传播人类，以负 B 编码；高温削减人类，250秒后清除
        写 Buffer D 当前帧

    [5] 叙事地图颜色 = f按时间与键盘解释当前四场(当前像素, 时间, Buffer A/B/C/D 当前帧)
    地图层在卫星、板块、河流、温度、风迹、生命和CO2之间按带横向偏移的 smoothstep 混合
    [6] 若时间<20秒，则把球面展开到平面；否则若时间<103秒，显示叙事地图
    否则若时间<113秒，则把平面重包回球体；否则若时间<250秒，显示昼夜地球并叠加时间窗内CO2
    默认定义 DISABLE_MINIGAME 与 DISABLE_SCATTERING：250秒后没有颜色赋值，大气80x(2x8)采样路径不编译
    对可能未定义的颜色执行 pow(RGB, 1/1.5)，强制 alpha=1；写 Image
```

### 逻辑梳理

一句话心智模型：让地形先驱动延迟气候流水线，再由风搬运水汽和CO2、由水热条件推进生态与人类，最后按固定时间轴把同一组全球状态讲成地图到地球的故事。

1. **生成并持续改写地表。** Buffer A 从原行星噪声开始，把 RGBA 解释为板块、抬升、高度和汇流/流域；15秒后邻域更新逐步加入构造抬升、热侵蚀、河蚀沉积和板块搬运。产出的当前地形同时进入气候、生态和最终地图；`fract` 采样让经纬两个方向都首尾相接，包括不真实的南北极连接。
2. **用四象限跨帧生成气候。** Buffer B 左下从当前 A 横向模糊气压，左上读取上一帧左下做纵向模糊，右下再隔帧计算季节温度，右上继续隔帧从气压梯度和纬度科氏项得到风。最终气候因此不是同帧瞬时求解，而是有多级一帧延迟的流水线，并在 alpha 的小区域兼作键盘状态桥。
3. **按当前风回溯大气状态。** Buffer C 消费当前 A/B 与自身上一帧，在 3x3 邻域搬运风迹，并从逆风位置读取旧水汽和CO2；海洋、气压辐合、降水与地形梯度分别形成水汽源汇。CO2 源汇读取的是 D 上一帧，所以人类排放和植物吸收比本帧生态更新晚一步。
4. **把水热条件推进成生态和人类。** Buffer D 同帧消费当前 A/B/C，先尝试按板块位移从自身上一帧搬入生态，再更新湿度、三种群增长和四邻域扩散；适宜湿热区域会播种或传播人类，并以负 B 覆盖捕食者通道。`offset()` 的部分路径没有返回值，可能让生态来源坐标未定义，这是模拟状态的硬风险。
5. **把四类状态解释为专题地图。** Image 读取当前四个 Buffer，把高度湿度转成卫星地表、汇流转成河网、气候转成温度与风迹、生态负 B 转成人类灯光和CO2影响。时间控制的横向渐变依次切换这些图层，键盘在故事后可选择专题，但不会反向改变默认故事阶段的模拟主链。
6. **用投影切换闭合叙事镜头。** 0..20秒由球面展开，20..103秒显示平面专题，103..113秒重包裹，113..250秒显示昼夜地球与CO2覆盖。源码默认关闭昂贵大气散射和小游戏，因此外部配乐只负责页面同步感，而250秒后 RGB 没有任何分支赋值，最终 `pow` 会继续处理未定义颜色。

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
