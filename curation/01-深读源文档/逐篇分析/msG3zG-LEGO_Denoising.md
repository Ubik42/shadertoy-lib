# LEGO Denoising

```yaml
id: msG3zG
name: LEGO Denoising
author: Mathis
source_url: https://www.shadertoy.com/view/msG3zG
local_folder: assets/love-top-1000/000188-msG3zG-LEGO_Denoising
thumbnail: assets/love-top-1000/000188-msG3zG-LEGO_Denoising/thumbnail.jpg
render_sample: artifacts/render-samples/msG3zG-LEGO_Denoising.png
deep_status: reviewed_visual_and_code_sdf_volume_denoising_pipeline
```

## 简介

这是一个把“LEGO SDF 场景”和“实时路径追踪降噪管线”结合起来的高级案例。它先把由程序 primitive 和 brick 列表描述的 LEGO 房间注入 cubemap SDF volume，再用 primary ray 生成 G-buffer、间接光、阴影和反射的 noisy 估计，之后通过历史重投影、SVGF、wavelet filter、TAA 和 ACES tone mapping 输出干净画面。它的学习价值在于完整展示：复杂几何加速、采样噪声来源、几何感知滤波和最终合成如何在 Shadertoy 多 pass 里协作。

## 视觉理解

缩略图是一个 LEGO 室内小场景：白色、橙色、绿色、蓝色半透明面板、门、墙、圆柱凸点和桌面构成一个积木房间。画面里有强阳光、软阴影、明亮白墙上的曝光、高光和略带 glossy 的反射。它不是普通 SDF still life，而是专门用 LEGO 几何来展示实时降噪：积木凸点、硬边、透明面板和室内间接光都在考验采样噪声、阴影边缘、反射和 TAA。

本地自动预览目前黑屏/只显示标签，原因很明确：它需要 cubemap SDF volume 构建、七帧 BuildFrames、四个 buffer 的历史反馈、键盘/鼠标状态和 TAA 历史。元数据里 cubemap 六面资源有部分 404，但代码本身会在 Cube A 中逐帧把 LEGO SDF 写进 cubemap volume；自动截图若没有跑完整构建阶段，后续 `SampleSDF` 就没有可用几何。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::反馈状态生命周期
引用 公共逻辑::随机积分的跨帧累积与历史有效性
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::立方体贴图中的三维体数据分页
引用 公共逻辑::昂贵场查询的预计算加速层

输入
    当前像素、屏幕尺寸、时间、帧号：运行条件
    键盘与鼠标：相机和太阳交互输入
    Buffer A/D/Cube_上一帧：相机、间接光、moments、SDF 体与 TAA 历史
    224 条 Brick 常量与 13 色表：程序场景描述，无 mesh 输入

输出
    最终颜色：RGBA，显示空间，alpha=1

核心数据
    SDF 体缓存：Cube A 前两个 face 的分页体数据；RG=本 y 层距离/颜色索引，BA=下一 y 层距离/颜色索引
    相机状态：Buffer A 首行 x0..10，包含当前帧和两级历史视线/位置
    G-buffer：Buffer A；xy=压缩间接光，z=打包世界法线，w=射线距离，天空全为 -1
    降噪信号：B/C/D 在间接光、阴影、反射和 moments 间复用通道
    TAA 历史：Cube A 其余 face；RGB=线性颜色均值，A=样本计数 1..31

Pass/模块依赖
    Buffer A_当前帧 <- Buffer A_上一帧 + Cube A_上一帧 + Buffer D_上一帧 + 键盘鼠标
    Buffer B_当前帧 <- Buffer A_当前帧 + Cube A_上一帧 + Buffer D_上一帧；声明的 Buffer B_上一帧未采样
    Buffer C_当前帧 <- Buffer A_当前帧 + Buffer B_当前帧 + Buffer D_上一帧
    Buffer D_当前帧 <- Buffer A/B/C_当前帧 + Buffer D_上一帧
    Cube A_当前帧 <- Cube A_上一帧 + Buffer A/D_当前帧
    Image_当前帧 <- Cube A_当前帧

顶层流程
    [1] SDF体构建协议 = 帧0..1清空，帧2..8每帧注入32条Brick，帧9复制相邻y层，之后冻结缓存
    [2] Buffer A 首行 = f推进两级相机与太阳状态(Buffer A_上一帧, 键盘, 鼠标)
    如果 帧号 <= 10 或当前像素在首两行: Buffer A 画面区 = 0或状态
    否则:
        [3] 主命中 = f在体SDF中步进射线(Cube A_上一帧, 最多512步, 命中阈值=0.001, 停止于体包围盒远端)
        间接光样本 = f追踪余弦半球漫反射与太阳可见性(Cube A_上一帧, 默认最多再2条512步射线)
        [4] 历史间接光 = f按法线四点重投影(Buffer A_上一帧, 当前世界点)
        Buffer A_当前帧 = f以当前1份和历史最多23份混合并写GBuffer(间接光样本, 历史间接光, 主命中)

    [5] Buffer B_当前帧 = f追踪阴影反射并做首层间接光滤波(Buffer A_当前帧, Cube A_上一帧, Buffer D_上一帧)
    [6] Buffer C_当前帧 = f以大尺度过滤三类信号(Buffer A_当前帧, Buffer B_当前帧, Buffer D_上一帧)
    Buffer D_当前帧 = f以小尺度过滤并合成最终线性光(Buffer A/B/C_当前帧, Buffer D_上一帧)

    如果 Cube 地址属于 SDF 页:
        帧0..1清为(distance,color)=(1000,1000)
        帧2..8每帧遍历32条 Brick，把最近(distance,colorIndex)写入RG
        帧9把相邻 y 层RG复制到BA；之后保持缓存
    [7] 否则如果 Cube 地址属于屏幕TAA页:
        当前线性颜色 = f解码D并按A重建的世界点乘Brick颜色(Buffer D_当前帧, Buffer A_当前帧, SDF页)
        历史颜色 = f投影到上一相机并读取Cube历史(静止时1点，否则9点Catmull-Rom)
        历史颜色 = clamp(历史颜色, 当前A/D的3x3颜色最小值, 当前A/D的3x3颜色最大值)
        Cube A_当前帧 = f更新计数封顶31的运行均值(当前线性颜色, 历史颜色)

    [8] 最终颜色 = f对当前Cube的TAA均值应用ACES与0.45次幂()

关键子过程
    函数 f追踪阴影反射并做首层间接光滤波(当前A, 上一Cube, 上一D) -> Buffer B记录:
        对有效表面，抖动太阳锥并最多384步追踪阴影距离
        抖动反射锥并最多384步追踪反射；命中时最多再用384步追踪太阳可见性
        从上一帧D重投影moments估计方差
        用5x5邻域、步距16按平面/法线/方差过滤间接光
        返回 (过滤间接光RGB压缩, 阴影命中距离, noisy反射RGB压缩, 反射命中距离)

    函数 f以大尺度过滤三类信号(当前A, 当前B, 上一D) -> Buffer C记录:
        分别执行三个5x5去中心邻域循环
        反射和阴影半径由锥角与命中距离投影，最大32像素
        间接光使用步距4，并由上一帧moments提供方差权重
        返回 (过滤间接光RGB压缩, 阴影可见度, 过滤反射RGB压缩)

    函数 f以小尺度过滤并合成最终线性光(当前A, 当前B, 当前C, 上一D) -> Buffer D记录:
        再执行三组5x5去中心循环；反射/阴影半径最大8，间接光步距1
        最终线性光 = f组合直接光间接光与Schlick反射()
        moments = 屏内 ? (20 * 上一帧moments + 当前亮度一二阶矩) / 24 : (0, 8)
        返回 (压缩最终线性光RGB, moments)；屏内历史不验证深度或法线
```

### 逻辑梳理

一句话心智模型：先把 224 块 LEGO 烘成可快速采样的体 SDF，再生成带随机阴影、反射和间接光的 G-buffer，经过多尺度几何滤波与最终 TAA 得到稳定画面。

1. **分批构建体场景。** Cube A 把 224 条 Brick 常量映射到世界盒内的分页体纹素：前两帧清空，接着 7 帧每帧注入 32 块，第 9 帧补齐相邻 y 层，产出可单次近似三线性采样的距离和颜色索引。部分零件类型只返回 10000 或没有活动分支，属于未实现占位；颜色索引随距离插值还会在边界渗色。
2. **等待缓存并推进相机状态。** Buffer A 首行把鼠标、视角、位置、太阳和两级历史相机写入固定纹素；首帧只显式初始化 x0..5，其余历史由后续反馈补齐。画面区要求 `iFrame>10`，所以首个真实渲染帧是 11；移动碰撞用体 SDF 梯度剔除朝墙分量。
3. **生成主命中与随机间接光。** 每个表面像素先用最多 512 步的体 SDF 射线得到深度和法线，再发余弦半球漫反射射线并检查太阳可见性，产出单帧间接光。默认最多三次 `Trace`；启用 `SecondBounce` 后最多五次，每次都以 0.001 命中或越过体盒远端停止。
4. **重投影短记忆间接光。** 当前世界点投回上一相机，四点采样上一帧 A，并主要按法线验证后与当前样本按约 23:1 混合。位置测试在源码中乘了零，实际不起拒绝作用，也没有样本计数或相机跳变清空，因此遮挡变化可能留下历史拖影。
5. **分别产生阴影与反射信号。** Buffer B 从当前 G-buffer 发阴影、反射和反射命中点太阳可见性三类随机射线，每条最多 384 步，并对间接光做第一层 5×5 过滤。它产出带命中距离的阴影/反射和过滤间接光，声明的自反馈通道没有使用。
6. **按信号尺度完成空间降噪。** Buffer C 和 D 各自对反射、阴影、间接光运行三组 5×5 核；间接光步距从 16 经 4 缩到 1，反射和阴影则按锥角与命中距离把最大半径从 32 缩到 8。D 合成直接光、间接光与 Fresnel 反射，并更新未经几何验证的亮度 moments。
7. **做最终颜色乘法与 TAA。** Cube 的屏幕页把 D 解码成线性光，并按 A 重建世界点后乘 Brick 色；投影历史用一次最近邻或九点 Catmull-Rom，再被当前 3×3 色域夹住，产出计数封顶 31 的运行均值。历史只检查屏幕范围，不比较目标像素深度或法线，构建期也没有单独重置 TAA 页。
8. **输出显示颜色。** Image 只读取当前 Cube 的 TAA 页，应用 ACES 和 0.45 次幂后输出 alpha 1。Cube 元数据路径形如重复的 `/media/a//media/previz/...`，本地也没有六面静态资源；正确运行依赖反馈 Cube 自行完成 SDF 构建与历史更新。

### 关键算法

**1. 七批 Brick 注入与单采样三线性近似。** 参见[立方体贴图中的三维体数据分页](../公共逻辑/立方体贴图中的三维体数据分页.md)和[昂贵场查询的预计算加速层](../公共逻辑/昂贵场查询的预计算加速层.md)。每个构建帧、每个体纹素固定遍历32个 brick，`MIN(Output.xy,vec2(distance,colorIndex))` 只保留最近者；7帧总计224次零件SDF评估。帧9把相邻y层复制到BA，运行时 cubemap 的线性过滤处理平面内插值，`mix(TexC.x,TexC.z,fract(SVal))` 再沿y混合，因此 `SampleSDF()` 只需一次 cubemap lookup。颜色索引跟随最近距离却也经纹理插值，边界会 color bleeding；类型63..71、77..83、85..88、95..96的活动分支不计算零件SDF或根本没有匹配，属于未实现占位。

**2. 状态纹素的两级相机流水。** 这部分符合[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)。A 读取自身上一帧：x2/x3生成本帧视线与位置，x6/x7复制上一帧x2/x3，x9/x10再复制上一帧x6/x7。A 的渲染区仍读取上一帧x2/x3作为当前G-buffer相机、x6/x7作为历史相机；下游 B/C/D 读取当前A的x6/x7和x9/x10，恰好与该G-buffer对齐。移动碰撞先看候选点SDF，小于0.1时用6次差分求梯度，并从四个移动方向中剔除朝墙分量。

**3. 体SDF主射线与G-buffer成本。** 对应[SDF 光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)。A 的 `Trace()` 先与世界盒求交，最多512步，每步一次 `SampleSDF()`；以 `dfs<0.001` 命中或 `t` 越过盒远端停止，命中后再用6次SDF查询求法线并读一次颜色索引。默认每个表面像素最多调用三次 `Trace()`：主射线、一次余弦半球漫反射、漫反射命中点到太阳的可见性，总步进上限1536；启用 `SecondBounce` 后增加第二反弹和第二次太阳可见性，最多五次。透明蓝面板没有透明路径，LEGO logo也未进入体模型。

**4. 间接光历史是受限固定权重重投影。** 参见[随机积分的跨帧累积与历史有效性](../公共逻辑/随机积分的跨帧累积与历史有效性.md)。`ManualBilinear()` 固定读取上一帧A的4个纹素，主要用法线一致性与非天空标记给权；源码中的位置测试乘了 `0.`，实际不参与拒绝。混合式为 `(current+23*confidence*history)/(1+23*confidence)`，没有样本计数，也没有相机跳变重置，属于约1/24当前权重的短记忆历史。屏外拒绝和法线权重能减轻错误历史，但遮挡变化仍会 ghosting。

**5. 每像素三条随机可见性路径。** B 的阴影、反射、反射命中点太阳可见性各最多调用一次384步 `Trace()`，最坏1152步；即使调用者只需要可见性，`Trace()` 命中仍会支付6次法线查询和材质读取。反射若能投到上一帧屏幕，会在上一帧D取得间接光，并以当前G-buffer法线/深度验证；否则只保留世界空间硬太阳直射。B 的间接光5x5核跳过中心，最多检查24个邻居。

**6. 三类信号使用不同空间核与历史。** C 与 D 各有三组 `5x5-中心` 循环，最坏各72个邻居候选。反射核用 `RefMaterial=0.075`、反射距离和锥内命中测试；阴影核用 `SunCR=0.05`、遮挡距离和太阳锥测试；间接光核用深度平面差、法线和方差。D 的 moments 仅检查重投影是否在屏内，源码也注明“without attributes we can't validate”；更新 `(20*Last+current)/24` 还带额外衰减，不是严格运行平均。

**7. 最终TAA的有效性与预算。** Cube 将当前D解码后乘当前表面 brick 色，把世界点投到上一相机。历史地址几乎不动时1次 nearest，否则 `SampleTextureCatmullRom()` 9次上一Cube采样；随后固定检查当前D/A的3x3邻域，并对每个几何邻居再读体颜色，共至少18次当前buffer读取和最多9次体页读取。历史只验证屏幕边界，没有比较上一帧目标像素深度/法线；3x3 min/max clamp 是主要防拖影手段。alpha计数封顶31，更新为真正的运行均值。构建期也会更新TAA页，没有独立首个有效渲染帧重置。

**8. Image 保持为纯显示层。** Image 一次读取当前Cube TAA页，执行 ACES 曲线和 `pow(...,0.45)`。删除 Image 只会失去显示映射；直接显示D会保留空间降噪结果，却失去最终TAA与表面颜色乘法。断开B的未用自反馈通道不会改变画面。

### 难点效果怎样形成

- **细密 LEGO 几何来自“先建体、后追踪”。** Stud、空洞、门、把手和墙板先被224个条目注入体页，实时射线只查体。绕过Cube、让每条射线遍历全部brick会恢复更精确零件边界，却把单步成本从一次纹理查询变成最多224次零件SDF。
- **硬边能在强降噪下保留。** A 的法线/深度、B/C/D 的平面与法线权重、反射锥和太阳锥共同阻止跨墙角扩散。把三层核改成无条件均值后噪声会更快消失，但stud、门框和阴影边界会明显糊开。
- **稳定画面来自多级时间与空间协作。** A 先稳定单样本间接光，B/C/D 在16/4/1尺度滤波，Cube 再做计数上限31的TAA。删除Cube TAA仍能看到D的空间降噪结果，但子像素抖动和低频残噪更明显；删除A重投影则会把噪声压力传给后面三层。
- **反射和阴影不是固定半径模糊。** 命中距离越远、锥越宽，投影半径越大；邻居还必须通过锥内几何测试。把半径固定为1像素会保边但留下大尺度噪声，固定为32像素则会在近处造成泄漏。
- **材质与透明度有明确边界。** 主表面颜色直到Cube TAA才乘入最终光照；蓝面板仍是不透明色材质。删除这次颜色乘法会保留光照、反射与阴影形状，但整个房间趋向无材质白光；真正透明需要独立穿透/分层协议，不能靠调低蓝色完成。

## 其他信息

### 可复用技巧

- 复杂程序 SDF 可以先写入 volume/cubemap，加速后续 sphere tracing。
- 用固定 texel 保存相机、太阳和历史相机状态，能支撑重投影和交互移动。
- Denoiser 必须依赖 G-buffer 属性：深度、法线、材质/颜色和 motion/reprojection。
- 间接光适合 SVGF/moments/variance，反射和软阴影适合按 cone/hit distance 的 wavelet filter。
- TAA 需要 neighborhood clamp，否则重投影历史容易在遮挡变化处拖影。
- 把 Image pass 保持为 tone mapping，有助于逐层调试复杂 pipeline。

### 局限

- 当前本地预览失败，需要跑完 Cube A BuildFrames、cubemap 兼容和多 buffer 历史才能验证最终画面。
- SDF volume 是近似加速结构，带来几何质量下降、颜色 bleeding 和 LEGO logo 缺失。
- 透明窗没有完整实现，蓝色面板并非真正物理透明。
- 这是降噪架构学习样本，不适合直接当作高保真 LEGO 模型资源。

### 原有代码阅读（归档）

这是一个完整的 SDF 体积加降噪渲染管线，pass 关系比普通 raymarch 复杂：

- Common：定义相机、采样、Fresnel、编码/解码、LEGO SDF primitive、brick 列表和颜色表。
- Cube A：构建 SDF volume，并把 TAA 历史也存进 cubemap。
- Buffer A：维护相机/太阳状态，做 primary ray、G-buffer、间接 diffuse 初始采样和历史重投影。
- Buffer B：追踪 noisy reflections 和 soft shadows，并做第一层 SVGF/大半径滤波。
- Buffer C：继续对反射、阴影和间接 diffuse 做 wavelet/SVGF 风格过滤。
- Buffer D：最后一层降噪与 composition，输出最终光照并更新 moments。
- Image：从 cubemap TAA 区域读取最终颜色，做 ACES filmic 和 gamma。

Common 的 LEGO 几何非常值得学习。`DFBrick` 不是一个简单 box：它包含圆形 stud、底部空洞、内部支撑线等细节；还有 `DFPanel`、`DFDoor`、`DFHandle`、`DFGrip`、`DFDisk`、斜坡、圆砖和墙板等部件。场景不是导入模型，而是 `BrickArray0/1` 中的 BRICK 数据驱动：每个 brick 有位置、方向、颜色索引和部件类型，Cube A 根据类型调用不同 SDF 函数。

Cube A 是性能关键。它把 3D 场景映射到 cubemap 的二维展开区域，按 `BuildFrames=7` 分批把 brick 注入 SDF volume。每一帧处理 32 个 brick，用 `MIN(Output.xy, vec2(distance, colorIndex))` 保存最近距离和颜色索引。后面还复制相邻层到 `Output.zw`，让 trilinear-like 采样只需要更少纹理读取。这样主渲染不必每条射线遍历所有 LEGO primitive，而是用 `SampleSDF` 查询预构建体积。

Buffer A 先在 y=0 的一行 texel 保存状态：鼠标、玩家视角、眼向量、玩家位置、太阳角和太阳方向，并保存上一帧/上上帧相机信息。WASD 和鼠标可移动视角，M/N 转太阳。渲染区里，它调用 `Trace(Pos, Dir)` 对 SDF volume 做 sphere tracing，输出距离、法线和材质颜色，同时对间接 diffuse 做一次随机半球采样。它还通过上一帧位置和法线做 weighted bilinear reprojection，把历史间接光混入当前帧，降低单样本噪声。

Buffer B 负责两个 noisy 量：软阴影和 glossy reflection。阴影不是硬 shadow ray，而是在太阳方向附近用 `SunCR` 抖动采样，得到遮挡距离 `ShadowLen`；反射方向用 Schlick/Fresnel 相关的 cone radius `RefCR` 抖动，得到反射颜色和距离。随后它使用 G-buffer 的深度、法线、颜色差和 moments/variance 做 SVGF 过滤，避免跨边界糊掉。

Buffer C 和 Buffer D 是 wavelet 式多级过滤。C 使用更大半径（如反射/阴影半径最大到 32）收集邻域，D 使用较小半径继续收敛并最终 composition。两者都会用法线一致性、深度平面距离、反射锥/太阳锥的几何关系来判断邻居是否可信。D 最后把直接光、间接 diffuse 和反射按 Schlick Fresnel 混合，写出压缩后的颜色和 moments。

Image pass 的注释直接说明了设计取舍：透明蓝面板本应透明，但为了编译时间没有完整实现；SDF volume 提升性能但降低几何质量并去掉 LEGO logo；SVGF 有三 pass，反射和阴影使用 wavelet filters；屏幕空间二次反弹默认开启，宏 `SecondBounce` 可切换成真正第二次射线。Image 自身只负责读取 Cube A 中 TAA 累积的最终颜色，并做 ACES 输出。

### 教学拆解

### 1. 为什么用 LEGO 做降噪样本

LEGO 场景有大量硬边、凸点、重复小圆柱、彩色材质和室内遮挡。软阴影会被 stud 和墙体切碎，反射会在 glossy 表面产生噪声，间接光会在彩色积木之间互相染色。相比一个简单球体房间，它能更清楚地暴露 denoiser 是否跨边界、是否糊掉硬边、是否造成 ghosting。

### 2. SDF volume 解决什么问题

如果每条 ray 都直接遍历上百个 brick primitive，编译和运行都会很重。Cube A 用若干帧把所有 brick 的距离写进体积纹理，主渲染时 `SampleSDF` 只查 volume。代价是几何精度下降、颜色索引会在体素点插值导致 color bleeding，LEGO logo 等细节被牺牲。这个取舍非常典型：复杂程序几何可以先烘焙成加速结构，再让实时路径使用。

### 3. G-buffer 在 shader denoising 中的角色

Buffer A 输出的不只是颜色，而是距离、法线、材质/光照编码和历史相机状态。后面的滤波需要这些属性判断“邻居像素是不是同一个表面”。如果只按颜色模糊，stud 边缘、墙角和门框都会被抹掉；有了深度和法线，SVGF/wavelet 才能沿同一平面扩散噪声，而不是跨几何边界扩散。

### 4. 历史重投影如何降低采样噪声

间接光每帧只有少量随机样本，单帧必然很吵。Buffer A 把当前表面点投回上一帧屏幕空间，用 weighted bilinear 取历史光照，再按 confidence 混合。Cube A/Image 还保存最终 TAA 历史，用 Catmull-Rom 或 nearest 取上一帧并做 neighborhood clamp。重投影的本质是“把时间当作更多采样”，但代价是 disocclusion 和错误匹配会产生白色 ghosting，源码注释也明确承认这个问题。

### 5. SVGF 和 wavelet 的分工

SVGF 的关键是 moments 和 variance：高方差区域少信任邻域，低方差区域可以更大胆地滤波。Buffer B/C/D 对 indirect diffuse 使用法线、深度、颜色差和 variance 权重；对 reflection/shadow 使用更专门的 cone radius 和 hit distance 来决定滤波半径。也就是说，它不是一个统一 blur，而是给不同噪声来源定制不同的滤波规则。

### 6. 反射和软阴影为什么单独处理

Glossy reflection 的模糊范围与反射锥和 hit distance 有关；软阴影的模糊范围与太阳角半径和遮挡距离有关。两者都不能只按屏幕固定半径滤波。代码把这些几何量转换成屏幕空间半径，再在邻域里验证 hit point 是否落在同一反射/阴影 cone 内。这个思路很值得复用：滤波半径应来自采样分布本身，而不是拍脑袋定一个像素值。

### 7. 为什么最终 Image 很薄

大型渲染 pipeline 的最终 pass 应该尽量只做 display。这里 Image 只从 cubemap 中读取 TAA 后颜色，做 ACES filmic 和 gamma。这样前面的 buffer 可以被分别调试：先看 SDF volume，再看 G-buffer，再看 noisy lighting，再看 denoised lighting，最后看 tone mapped image。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 多 Pass 管线、反馈 Buffer 与时间累积。辅助关联：法线、阴影、AO 与基础光照、SDF 基元、布尔组合与 Raymarching、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：综合案例。

学习说明：

这是一个把“LEGO SDF 场景”和“实时路径追踪降噪管线”结合起来的高级案例。它先把由程序 primitive 和 brick 列表描述的 LEGO 房间注入 cubemap SDF volume，再用 primary ray 生成 G-buffer、间接光、阴影和反射的 noisy 估计，之后通过历史重投影、SVGF、wavelet filter、TAA 和 ACES tone mapping 输出干净画面。它的学习价值在于完整展示：复杂几何加速、采样噪声来源、几何感知滤波和最终合成如何在 Shadertoy 多 pass 里协作。

学习要点：
- 复杂程序 SDF 可以先写入 volume/cubemap，加速后续 sphere tracing。
- 用固定 texel 保存相机、太阳和历史相机状态，能支撑重投影和交互移动。
- Denoiser 必须依赖 G-buffer 属性：深度、法线、材质/颜色和 motion/reprojection。
- 间接光适合 SVGF/moments/variance，反射和软阴影适合按 cone/hit distance 的 wavelet filter。

练习方向：
- 第一阶段做小型 LEGO 场景。只实现少量 brick primitive 和颜色表，直接 sphere trace 一版，再预写入 cubemap/volume 一版，对比命中距离、步数和构建成本。
- 第二阶段建立状态 texel。用固定 texel 保存当前相机、历史相机、太阳方向、构建帧和交互状态，为重投影、TAA、太阳调节和相机移动提供稳定数据。
- 第三阶段输出完整 G-buffer。Buffer A 输出深度、法线、材质/颜色、motion vector、reprojection 坐标和 object/material id；故意缺一项观察 denoiser 失败模式。
- 第四阶段分通道降噪。对 indirect diffuse 用 moments/variance/SVGF，对 noisy reflection 与 soft shadow 用 cone 或 hit distance 引导的 wavelet filter，分别显示滤波前后和边缘保留。
- 第五阶段做最终 TAA 合成。加入 history validation、neighborhood clamp、ACES/gamma 和透明蓝面板的已知限制，对比无遮挡变化、快速移动、遮挡切换下的历史拖影。
- 第六阶段写管线边界。把它作为 SDF volume + G-buffer + 重投影 + SVGF/wavelet/TAA 的 capstone，不是普通 LEGO 静态场景；本地样张要跑完 volume 构建和多帧历史才有代表性。

### 学习拆解与前端展示补充

- 推荐学习定位：这是“shader 工程管线”压轴案例，应放在多 pass、状态纹理、G-buffer、重投影和降噪之后学习；单看最终画面会低估它的价值。
- 数据流展示重点：Common 生成 LEGO primitive 和采样工具，Cube A 构建 SDF volume，Buffer A 生成 G-buffer 与历史重投影，Buffer B/C/D 做 SVGF/wavelet 过滤，Image 只负责显示。
- 前端需要单独说明本地预览条件：如果没有跑完 BuildFrames 和多帧历史，黑屏或噪声画面并不代表 shader 失效。展示页应把“构建期、收敛期、稳定期”分开标记。
- 可做成调试播放器：按 pass 展示 SDF volume、G-buffer、noisy indirect、denoised reflection/shadow、final TAA；每个 pass 配一个简短解释。
- 前端展示建议：把它设为“多 pass 降噪管线专题页”，默认展示流程图与已渲染样张，预览按钮旁显示构建帧和历史帧需求。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：路径追踪/降噪主题的高价值样本；自动预览未完成 cubemap volume 构建。
- Pass / 状态结构：Common 定义 LEGO SDF 和采样工具；Cube A 构建 SDF volume 与 TAA 历史；Buffer A 做状态、primary ray、G-buffer 和间接光重投影；Buffer B/C/D 做反射、阴影、SVGF/wavelet 降噪和合成；Image 做 ACES/gamma。
- 资源判断：没有 mesh 模型；cubemap 是 SDF volume / TAA 存储和 previz 输入，主体几何由程序 primitive 与 brick 数组生成。
- 预览边界：cubemap 六面资源有部分 404，且自动截图未完整跑 BuildFrames 和历史反馈，黑屏不代表源码无效。
- 教学定位：放入“路径追踪降噪 / SDF 加速结构 / TAA 与 SVGF / shader 渲染管线工程”章节。

### 质量审计记录

审计结论：这篇应归入 multi-pass SDF-volume rendering pipeline / LEGO procedural geometry / TAA-SVGF-wavelet denoising capstone。它是管线工程教材，不是普通静态 SDF 小场景。

教学手册中建议按数据流讲：Common 定义 LEGO primitive、brick 数组、颜色表和采样工具；Cube A 在 `BuildFrames=7` 内分批把 brick 注入 cubemap SDF volume，并把后续 TAA 历史也存进 cubemap；Buffer A 维护相机/太阳状态，做 primary ray、G-buffer、间接 diffuse 单样本和历史重投影；Buffer B/C/D 分别对反射、软阴影和 indirect diffuse 做 SVGF/moments/wavelet 过滤；Image pass 只读取 TAA 后颜色并做 ACES/gamma。最重要的学习点是：G-buffer 属性、历史重投影和几何感知滤波如何合作保边降噪。

质量边界：源码未见明确许可证。metadata 中 cubemap 既是预览输入也是 SDF volume/TAA 存储通道，keyboard 参与相机和太阳交互；主体不是 mesh 模型，而是程序 primitive 和 brick list。蓝色面板在源码注释中明确没有完整透明实现，本地截图必须跑完 cubemap 构建和多帧历史才有代表性。
