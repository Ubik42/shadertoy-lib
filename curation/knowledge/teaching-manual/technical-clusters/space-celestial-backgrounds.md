# 技术簇：程序星空、行星与宇宙背景

[返回技术簇规范](README.md) | [返回教学手册目录](../README.md) | [对应章节](../04-natural/05-space-planet-nebula.md)

宇宙类 shader 最容易被题材词误导：同样叫 space、galaxy、black hole，源码可能是 hash 星点、球面天空坐标、二维银河盘面、解析行星球体、球面体积云壳、近似透镜，甚至完整广义相对论积分。学习时不要先按“太空题材”归类，而要先问：主体来自星点分布、球体求交、噪声密度、体积积分、后处理，还是物理路径积分。

本簇负责把宇宙视觉拆成可学习的层级：从最小星场，到程序星空背景，到行星球体和云壳，再到星云/银河和黑洞边界案例。

## 学习问题

- 星点背景、星图 UI、银河星云、行星渲染和黑洞视觉分别靠什么成立。
- 何时用屏幕/方向坐标，何时用解析球体求交，何时需要体积 march 或多 pass 缓存。
- 程序星空如何避免“星点贴在屏幕上”，行星如何避免“只是一个圆形贴图”。
- 哪些案例是可复用背景模板，哪些只适合高阶参考或受授权限制。
- AI 接到“做一个太空背景/行星/黑洞”时，应先返回哪类技术路线。

## 快速判别表

| 类型 | 判断标准 | 代表案例 |
|---|---|---|
| 廉价星场穿越 | 2D grid/hash 给每个 cell 随机星点或深度 | Interstellar |
| 程序天空盒/星图 | ray direction 转球面坐标，星点、银河、网格共享天球 | Stars and galaxy |
| 分形银河/星云 | Kaliset/fBM/spiral noise 给星点密度和尘埃带 | Night's Backbone、Dusty nebula |
| 解析行星 | ray-sphere 求交，地表/大气/背景三路径分流 | Kepler 256o |
| 多 pass 程序行星 | buffer 生成高度/云带，再投影到球体 | Protoplanet、Jupiter and Io |
| 球面云壳 | planet sphere 外套 atmosphere/cloud shell 做体积积分 | Tiny Planet Clouds |
| 物理黑洞高阶参考 | 测地线积分、吸积盘体积采样、HDR bloom | Kerr Newman Black Hole |

## 最小案例

### #100 Interstellar

最适合讲“很多星点不一定需要粒子列表”。它用 2D 网格和每格随机深度制造星点穿越感，RGB 通道沿深度错相生成廉价速度拖影。

读法：先看 screen ray 如何穿过网格 cell，再看随机 z、局部星点权重和 RGB offset。它不是黑洞，也不是星云，只是高效星场骨架。

### #373 Stars and galaxy

最适合讲“星空背景应该绑定在方向上”。它把视线方向转成球面天空坐标，再叠 hash 星点、fBM 银河、大气渐变、行星/月球遮挡和经纬网格。

读法：先只显示球面经纬网格，确认星点不会跟屏幕 UV 滑动；再逐层打开 stars、galaxy、sky、grid 和 tone map。

## 标准案例

### #821 Kepler 256o

解析行星球体标准案例。内球负责地表、云、水面反射，外层球负责大气路径、edge glow 和太阳方向散射；背景星空和水面反射共用环境函数。

学习重点不是纹理好不好看，而是“内外两个 sphere intersection 如何把地表/大气/背景分开”。

### #749 Protoplanet

多 pass 程序行星标准案例。Buffer A 在经纬度贴图上预计算 crater height map，Image pass 对球体求交，采样高度扰动法线，再按高度和 heat 项渲染早期行星。

它适合讲“先生成材质，再渲染物体”：昂贵地貌不必每帧重算。

### #916 Night's Backbone

程序银河标准案例。Kaliset 折叠迭代贡献小尺度星点和亮带，fBM 与屏幕方向变量给大尺度尘埃盘面，鼠标缩放只是方向重映射，不是进入真实体积。

它适合讲“大尺度遮罩 + 小尺度分形细节”的银河构图。

### #158 Tiny Planet Clouds

球面地形与体积云壳标准案例。地形是 `length(pos)-radius-heightNoise`，云层被限制在行星外部的 atmosphere/cloud shell，用 Beer-Lambert 更新透射率、颜色和 alpha。

它适合讲“云在球体外壳上方，而不是贴在地表纹理上”。

## 变体案例

### #685 No Man's Starfield

比 Interstellar 更接近可探索星图。它沿视线遍历 3D chunk grid，用 noise/hash 决定每个 chunk 是否含星星或黑洞，再解析绘制星核、辉光和黑洞扭曲。

适合从“2D 网格星场”过渡到“3D chunk 星图”。

### #831 Space Orb

2D 风格化行星 renderer。它不是严格球体大气，而是用球面坐标、domain-warped fBM、分层阈值、blur glow 和 ACES 做出海报式行星。

适合讲风格化行星和真实解析行星的取舍。

### #365 Jupiter and Io

远景行星 billboard。Buffer A 用反馈和噪声导数生成会流动的 Jupiter 云带，Image 从屏幕圆盘恢复球面法线和经纬 UV，再加 Io、星云背景和大气 halo。

适合讲“远景行星不一定要真 3D 球体，圆盘恢复法线也足够”。

### #240 Kerr Newman Black Hole

高阶 capstone。它不是普通黑洞效果，而是 Kerr-Newman 时空中的测地线 RK4、吸积盘体积采样、Doppler/引力红移、键盘状态和多级 HDR bloom。

适合放在物理渲染参考，不应压缩成简单教程。

## 边界案例

### 公式黑洞不是物理黑洞

Singularity、Accretion 等短码黑洞更适合归入“公式意象/密度短码”。它们用 log-polar 和调色制造黑洞感，没有测地线积分或真实吸积盘体积。

### 太空背景不一定是宇宙模拟

Stars and galaxy、Night's Backbone 是程序背景和构图，不是天文星表或真实尺度模型。学习时吸收结构，不要把输出当科学模拟。

### 行星贴图和行星渲染要分开

Kepler 依赖纹理，但有清楚的解析球体和大气路径；Protoplanet 程序生成 height map；Jupiter and Io 用 billboard 圆盘。它们解决的是不同层级的问题。

### 星云和普通体积云有重叠但目标不同

Dusty nebula、Type 2 Supernova 和 Tiny Planet Clouds 都有体积积分，但星云更强调球形/盘状体积、中心亮核和尘埃色彩；天气云更强调云底、太阳透射和地表遮挡。

## 核心读法

### 1. 先确定坐标空间

宇宙视觉常见坐标：

- 屏幕 UV：适合短码星盘、UI 线场、海报式行星。
- ray direction：适合全天空星图、星空背景、球面坐标。
- 解析 sphere hit：适合行星地表、大气边缘、水面反射。
- 球壳区间：适合行星云层、大气、超新星残骸。
- chunk/grid：适合星场飞行、星图探索。

### 2. 再拆视觉层

一个完整太空画面通常有：

- 背景星点。
- 大尺度银河/星云/尘埃。
- 主体行星或黑洞。
- 大气、环、云、吸积盘或地平线。
- bloom、ACES、gamma、暗角。
- UI 网格或观测仪表。

学习动作：每次只开一层，记录它解决的是尺度、主体、光照还是信息感。

### 3. 行星先看几何分流

解析行星的基本路径：

1. ray 与大气球相交。
2. ray 与地表球相交。
3. 命中地表：算法线、UV、材质、反射。
4. 穿过大气：算路径长度、edge glow、散射。
5. 未命中：采背景星空。

这个分流比具体纹理更重要。

### 4. 星云先看密度边界

体积星云要先找采样范围：球体、盒体、盘面、云壳还是全空间。没有边界的星云容易整屏发雾；有边界后再看 spiral noise、fBM、Kaliset 或 hash 星点。

### 5. 高阶物理另开参考层

Kerr-Newman 这类黑洞要作为 capstone：先画 pass 图和积分状态，再看吸积盘与 bloom。不要把它塞进普通“太空背景”教程里。

## 常见误解

- 误解 1：space 标签说明技术相同。星点、行星、星云、黑洞可能完全不同。
- 误解 2：星空是贴图背景。高质量程序星空通常绑定在 ray direction 或球面坐标上。
- 误解 3：行星一定要 raymarch。简单球体优先解析求交，便宜且边缘稳定。
- 误解 4：星云就是噪声。星云还需要边界、密度映射、颜色半径和 tone map。
- 误解 5：黑洞视觉都是物理模拟。多数只是公式意象或近似透镜。

## 练习路线

### 练习 1：最小星场

从 Interstellar 开始，用 hash 替代噪声纹理，实现 2D grid + random z + RGB offset trail。目标是理解大量星点的低成本生成。

### 练习 2：全天空星图

实现 ray direction -> spherical coordinate，画经纬网格、hash stars、fBM galaxy 和 tone map。对比屏幕 UV 版本，观察相机旋转时的稳定性。

### 练习 3：解析行星

写内球和外层大气球求交。先用纯色地表和大气 edge glow，再加入纹理或程序地貌。

### 练习 4：程序 crater height map

在 buffer 或离屏贴图中生成 crater height map，再投影到球体上扰动法线。记录 silhouette 不变这一边界。

### 练习 5：球面云壳

在行星外层 atmosphere shell 中做最小 Beer-Lambert 云层，并把云影投到地表。对比“贴图云”和“体积云壳”。

### 练习 6：星云/银河分层

用大尺度盘面 mask + 小尺度分形星点做银河，再与球形体积星云对照。写清哪个是屏幕方向构图，哪个是体积积分。

## 前端展示建议

### 星空/星图

- spherical coordinate grid。
- stars / galaxy / atmosphere / grid layer toggles。
- camera rotation stability test。
- tone map before/after。
- mixed-license badge。

### 行星

- inner sphere / atmosphere sphere intersection view。
- land/cloud/water/reflection layer toggles。
- planet UV and polar distortion view。
- atmosphere path length and edge glow debug。

### 程序地貌

- crater height map preview。
- large/small crater layer split。
- original normal vs perturbed normal。
- silhouette unchanged warning。

### 星云/黑洞

- volume bounds viewer。
- density slice and accumulated alpha。
- formula black hole vs physical black hole contrast。
- capstone mode queue for Kerr-Newman states。

## 推荐阅读顺序

1. #100 Interstellar，学习最小星场穿越。
2. #373 Stars and galaxy，学习球面天空坐标和程序星图。
3. #821 Kepler 256o，学习解析行星和大气边缘。
4. #749 Protoplanet，学习程序 crater height map 缓存。
5. #916 Night's Backbone，学习分形星点与银河盘面。
6. #158 Tiny Planet Clouds，学习球面地形和体积云壳。
7. #240 Kerr Newman Black Hole，作为高阶物理渲染 capstone。

## AI 检索与改写用途

当用户提出“做一个太空背景”“给场景加星空”“做一个小行星”“做银河星云”“做黑洞效果”时，AI 应先命中本簇，并返回：

- 技术路线选择：星场、程序星图、解析行星、多 pass 行星、体积星云、公式黑洞或物理黑洞。
- 代表案例：Interstellar、Stars and galaxy、Kepler、Protoplanet、Night's Backbone、Tiny Planet Clouds、Kerr Newman。
- 可迁移模块：spherical coordinates、hash stars、fBM dust、ray-sphere intersection、atmosphere shell、crater height map、Beer-Lambert cloud shell。
- 风险提醒：纹理依赖、混合授权、物理黑洞复杂度、公式意象和真实模拟的差异。
