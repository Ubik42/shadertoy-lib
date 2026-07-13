# Digital Brain

```yaml
id: 4sl3Dr
name: Digital Brain
author: srtuss
source_url: https://www.shadertoy.com/view/4sl3Dr
local_folder: assets/love-top-1000/000367-4sl3Dr-Digital_Brain
render_sample: artifacts/render-samples/4sl3Dr-Digital_Brain.png
deep_status: reviewed_visual_and_code_voronoi_tech_network_texture_quality
```

## 简介

一个 Voronoi 科技网络纹理。它用 Chebyshev Voronoi 的距离差生成矩形细胞边界，再叠加多频八度、时间移动的小尺度 Voronoi 和闪烁强度，把抽象噪声塑造成类似电子脑/神经电路的发光图案。

## 视觉理解

截图是暗底上发光的蓝白网络纹理。它看起来像神经网络、电子脑或电路网，但画面没有节点对象或真实图结构，主要是大量 Voronoi 边界和移动亮点叠出的科技感。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass。`voronoi` 使用 Chebyshev 距离，返回最近和次近细胞距离差，因此天然得到方形/矩形感的细胞边界。`mainImage` 先做缓慢缩放、旋转和时间平移，再叠加三层不同频率的 Voronoi。

低频层提供大结构，较高频层额外采样一个随时间移动的 Voronoi，形成作者注释里的“moving electrons-effect”。边缘通过 `1.0 - smoothstep(...)` 变尖，`noise1` 被当作强度映射，`flicker` 让第一层轻微闪烁。最终颜色来自输入纹理的低频采样，作为三个通道的指数 `cexp`，对累积强度 `v` 做幂次调色。

### 教学拆解建议

- 教学书中和 Hexagonal Maze Flow、Circuit 类 shader 对照，整理“Voronoi 网、六边形网、电路线”的不同生成逻辑。
- 可补一个距离度量对比图：Euclidean、Manhattan、Chebyshev 对科技感的影响。
- 前端标签应强调 Voronoi network、tech texture、procedural glow。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：2D 形状函数、mask 与抗锯齿、火焰、极光、闪电、等离子与能量线。难度 2，定位：核心样本。

学习说明：

一个 Voronoi 科技网络纹理。它用 Chebyshev Voronoi 的距离差生成矩形细胞边界，再叠加多频八度、时间移动的小尺度 Voronoi 和闪烁强度，把抽象噪声塑造成类似电子脑/神经电路的发光图案。

学习要点：
- `nearest2 - nearest1` 的 Voronoi 距离差天然在细胞边界处变小，经过反向 smoothstep 后就能得到发光线网。
- Chebyshev 距离让细胞边界更方、更像电路板；换成 Euclidean 会更像泡沫或生物细胞。
- 低频 Voronoi 负责大网络结构，高频移动 Voronoi 叠在边界上，形成“电子沿网络流动”的错觉。
- `flicker` 和噪声强度控制让线网不是静态贴图，而是有轻微电流闪烁。
- 用输入纹理采样得到 RGB 幂次指数，再对灰度强度 `v` 做 `pow`，能把单通道网络变成蓝白科技发光。

练习方向：
- 实现 Chebyshev Voronoi，并分别显示最近距离、次近距离和 `nearest2 - nearest1` 边界差，确认发光线网来自二阶距离差。边界线不是手动画的连线，而是两个最近特征点竞争区域的距离差；距离差越小，越接近 cell 交界。
- 对比 Euclidean、Manhattan、Chebyshev 三种度量，观察同一 Voronoi 在生物细胞感、城市街区感和电路板感上的区别。Chebyshev 会让边界更方、更矩形化，因此更像电路、数字网络或城市块；欧氏距离则更像泡沫和细胞。
- 叠加三层不同频率的 Voronoi：低频负责大网络结构，中频负责分叉细节，高频随时间平移并只在低频边界附近发光。多尺度结构能让单一 Voronoi 图案从静态分块变成有层次的科技网络。
- 加 `flicker`、噪声强度和移动电子层，让线网从静态技术纹理变成带轻微电流感的“数字脑”背景。闪烁和移动层只改变能量表现，不代表真实电信号或图数据；这一点要在分类里写清。
- 用不同 RGB 幂次、蓝白调色和 vignette 映射同一强度图，练习把抽象距离场转成科技 UI 背景，同时记录它不是真实图结构。它适合做 digital brain / circuitry 视觉语言，不应归为 AI 模型、神经科学或真实电路拓扑。
- 做距离度量矩阵：横轴 Euclidean、Manhattan、Chebyshev，纵轴低频/中频/高频层，组合成九张小图。这个矩阵能让“为什么它像数字网络”从感觉变成可比较的设计选择。
- 做电子层调试：只显示移动高频层、只显示低频边界、显示二者相乘后的亮点。所谓 moving electrons 是局部强度调制，不是真实粒子沿边追踪。
- 做 UI 背景迁移实验：把它放进仪表盘背景、全息面板、科幻地面材质三种容器，分别降低对比度和动画强度。程序纹理如果用于界面，必须让信息可读性优先于发光强度。
- 增加 Voronoi-metric inspector。切换 Euclidean、Manhattan、Chebyshev，显示最近距离、次近距离、`nearest2-nearest1` 边界差和网络形态变化。
- 做 octave-network layer 面板。分别展示低频大结构、中频细节、高频 moving-electron 层、flicker 和各层相乘/相加后的强度。
- 建 glow-color mapping 调试。显示灰度强度 `v`、输入纹理采样得到的 RGB 幂次指数、`pow(v, cexp.rgb)` 和蓝白发光调色。
- 做“真实图结构”边界说明。对比 Voronoi 纹理、真实节点边列表、粒子沿边运动和电路拓扑数据，避免误归类为 AI/脑科学/真实电路。
- 前端展示建议：提供 distance-metric comparison、Voronoi boundary-difference viewer、octave/electron layer toggles、glow-power color panel、UI readability presets 和“Voronoi 科技纹理非真实神经网络/电路拓扑”提示。

## 其他信息

### 可复用技巧

- `nearest2 - nearest1` 的 Voronoi 差值适合画细胞边和电路线。
- 高频移动 Voronoi 叠在低频结构上，可以模拟电流沿网络流动。
- 用强度的不同幂次控制 RGB，能把灰度结构变成彩色发光。

### 局限

- 它不是真实神经网络或图布局，只是 Voronoi 纹理。
- 颜色依赖输入纹理采样，换纹理会改变整体色调。
- 没有 pass 状态，动态主要来自坐标平移和闪烁。

### 二次复查记录

Digital Brain 是“程序纹理如何被读成科技网络”的清晰样本。它没有节点数据、边列表或真实脑结构，全部建立在 Voronoi 距离场上；但 Chebyshev 距离、距离差边界、多 octave 叠加和幂次发光调色足以让人读成电路/神经网络。教学时应把它归到 2D procedural texture，而不是图系统或粒子系统。

核心函数 `voronoi` 返回最近点与次近点距离差 `res.y - res.x`。这个差值天然在细胞边界附近变小，经过 `1.0 - smoothstep(...)` 后就变成亮线。作者选择 Chebyshev 距离，使细胞带有方形/电路板味道；如果换成欧氏距离，视觉会更像生物细胞或泡沫。

动态层并不复杂。主函数对 uv 做缩放、旋转和平移，然后跑三层 octave。第一层提供低频大网格和 flicker；高频层额外采样 `voronoi(uv * f * .5 + 50.0 + iTime)`，与原始边界相乘后形成“电子沿网络移动”的错觉。最后从噪声纹理取 `cexp`，用 `pow(v, cexp.rgb)` 把同一张强度图映射成蓝白发光。

这篇适合讲“如何把抽象噪声定向成设计语言”。网络感来自距离度量和边界提取，电子感来自高频移动层，屏幕感来自暗底、vignette 和幂次颜色。复用时可以把 Voronoi 层单独做成材质节点，用于 UI 背景、全息纹理或科幻表面，但不要期望它表达真实连接拓扑。

### 质量审计记录

这篇应归到“Voronoi 科技网络 / 程序发光纹理 / 距离度量设计”。本地样张是蓝白发光网状纹理，像电子脑或神经网络，但源码没有真实节点图、连边数据或电路拓扑。

源码的关键是 `voronoi()` 返回最近与次近 Chebyshev 距离差 `res.y - res.x`，这个差值在细胞边界处形成线网。主函数叠加三层 octave：低频层决定大结构，高频层把 `voronoi(uv * f * .5 + 50.0 + iTime)` 叠到边界上，制造移动电子感；`noise1()` 提供闪烁和强度变化；最后用 `iChannel0` 的低频纹理采样作为 RGB 幂次指数，把灰度强度映射成蓝白发光。

教学价值是展示“同一 Voronoi 算法如何因距离度量、octave、动态层和调色而变成科技设计语言”。源码未见明确标准许可证；适合学习程序纹理构造，不应分类成 AI、脑科学或真实电路。
