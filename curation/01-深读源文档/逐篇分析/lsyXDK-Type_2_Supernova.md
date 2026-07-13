# Type 2 Supernova

```yaml
id: lsyXDK
name: Type 2 Supernova
author: Duke
source_url: https://www.shadertoy.com/view/lsyXDK
local_folder: assets/love-top-1000/000143-lsyXDK-Type_2_Supernova
thumbnail: assets/love-top-1000/000143-lsyXDK-Type_2_Supernova/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_type2_supernova_volumetric_remnant
manual_focus: bounded_volumetric_supernova
```

## 简介

Type 2 Supernova 是一个单 pass 超新星残骸体积渲染。它用球形边界限制 raymarch 范围，在包围球内部用噪声、fBM 和 spiral noise 生成爆炸密度，再沿射线累积发光、吸收、尘埃边缘和 filmic tone mapping，形成橙红色超新星/星云 remnant。

## 视觉理解

缩略图是橙红色超新星残骸/体积爆炸：中心有白热亮核，外圈是厚重的火焰状尘埃、丝状星云和暗部裂纹，背景是黑色星空。它不是天空大气散射，也不是普通云层；视觉主体是球形边界内的 volumetric explosion / supernova remnant。

原始标签包括：cloud, explosion, volumetric, nebula, supernova, dust, remnant, filament。

原始描述线索：Finally I found the time to finish this shader. It is a combination of [url=https://www.shadertoy.com/view/MdKXzc]Supernova remnant[/url] and [url=https://www.shadertoy.com/view/lsySzd]Volumetric explosion[/url] shaders.

本地没有生成 本地样张，因此当前视觉判断以缩略图、metadata 和源码为准。后续若补样张，应采集默认视角和键盘 1/2/3 调整后的几组状态。

## 代码理解与教学拆解

### 当前代码阅读

这是单 Image pass 的体积爆炸 shader。`RaySphereIntersect` 先求相机射线与爆炸包围球的 near/far，让主循环只在球体内部采样，避免无效步进。`VolumetricExplosion` 把球形距离、纹理噪声、`fbm` 和 `SpiralNoiseC` 混合成带丝状涡旋的密度场，`map()` 再随时间缩放爆炸结构。

主循环沿射线累积密度、发光和吸收。`computeColor()` 根据密度与半径把内核、外壳和尘埃层染成黄白到橙红的渐变；iChannel0 参与基础噪声，iChannel2 扰动碎片/尘埃边缘。末尾叠加星空噪声，用 `ToneMapFilmicALU` 做 filmic tone mapping。iChannel1 是 keyboard，1/2/3 会改变视角/状态强度。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 2:texture /media/a/0a40562379b63dfb89227e6d172f39fdce9022cba76623f1054a2c83d6c0ba5d.png<br>0:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png<br>1:keyboard /presets/tex00.jpg | 0:4dfGRr |

### 教学拆解建议

- 第一层只看边界：`RaySphereIntersect()` 把 raymarch 限定在半径约 `sqrt(8)` 的球体内，先避免在黑色星空中无效采样。
- 第二层看密度：`VolumetricExplosion()` 以球体 SDF 为骨架，再叠加贴图噪声、`fbm()` 和 `SpiralNoiseC()`，形成超新星残骸的丝状/卷曲尘埃。
- 第三层看积分：主循环用 `d<h` 判断进入介质薄层，累加 `td`、`sum.a` 和 emission；步长按距离和光源距离调节，不是固定体素采样。
- 第四层看显示：`computeColor(td,lDist)` 负责白热核心到橙红外壳的颜色，背景星点和 `ToneMapFilmicALU()` 只在最后提升画面读图性。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：云、雾、烟与体积积分、Hash、随机、噪声与 fBM、Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：核心样本。

学习说明：

Type 2 Supernova 是一个单 pass 超新星残骸体积渲染。它用球形边界限制 raymarch 范围，在包围球内部用噪声、fBM 和 spiral noise 生成爆炸密度，再沿射线累积发光、吸收、尘埃边缘和 filmic tone mapping，形成橙红色超新星/星云 remnant。

学习要点：
- 包围球相交先给出可积分区间，raymarch 只在超新星体积内部进行，这是体积爆炸比全屏噪声星云更可控的第一步。
- `VolumetricExplosion` 把球体距离、3D 噪声、fBM 和 `SpiralNoiseC` 合成密度场，核心不是“云纹理”，而是有边界的发光介质。
- Spiral noise 提供丝状、卷曲、放射性的尘埃结构，适合学习爆炸残骸和星云 filament 的造型语言。
- `computeColor(td,lDist)` 同时看累计密度和离中心距离，让白热核心、橙红外壳和暗部尘埃形成层次。
- 它依赖 noise/keyboard 等外部通道；学习时要把纹理扰动、键盘状态和 tone mapping 一起记录，不能只截默认帧。

练习方向：
- 实现一个包围球 raymarch，只在射线进入/离开球体之间累积简单密度，并把球外区域留给星空背景；单独输出 near/far、步进次数和球内 alpha，先把“有边界的体积爆炸”与全屏噪声云区分开。
- 把渲染输出切成密度、累计 alpha、发光颜色和最终 tone mapping 四个调试视图，逐步检查 `VolumetricExplosion`、吸收/发光累积、`computeColor` 和 `ToneMapFilmicALU` 各自的作用，避免直接在最终橙红画面里盲调。
- 在普通 fBM 星云上加入 `SpiralNoiseC` 或等价螺旋噪声，分别比较纯云状结构、丝状卷曲结构、放射状爆炸残骸三版；同时记录两张噪声/扰动纹理对碎片边缘和密度破碎的贡献。
- 用半径和密度共同驱动调色，做出中心白热、外层橙红、边缘暗尘的三层效果；再故意改成只按密度调色，观察画面为什么会失去“爆炸残骸由内到外”的空间层次。
- 做步数和 jitter 对照。比较低步数、默认步数、加起点抖动和无抖动版本下的层状 banding、噪声和性能。爆炸体积的厚度感很容易受采样预算影响。
- 导出默认状态和键盘 1/2/3 状态下的预览图，整理每个状态改变的是视角、缩放、强度还是颜色。最后在文档里写清它依赖两张纹理和 keyboard，且属于经验式体积爆炸/星云 remnant，不是物理 Type II 超新星模拟。
- 与无边界星云、火球、等离子球做对照。它的关键是包围球内体积积分与半径调色，而不是单纯橙红噪声图。

### 学习拆解与前端展示补充

- 这篇要和普通爆炸火球区分展示：它是带星空背景和丝状尘埃的超新星残骸体积，不是单纯橙色噪声球。前端应把“有边界球形体积”和“星云/爆炸 remnant 视觉语言”同时呈现。
- 学习拆解可沿四层组织：包围球 near/far、爆炸密度场、发光/吸收积分、星空与 filmic tone mapping。每层都应能单独开关，避免用户只看到最终橙红图却不知道体积结构从哪里来。
- `SpiralNoiseC` 和纹理扰动是丝状尘埃成立的关键。前端可以并排显示纯 fBM、fBM+spiral、加入扰动纹理后的三版，说明 filament、破碎边缘和放射感分别来自哪些项。
- 键盘状态和资源依赖要展示清楚：这篇依赖两张噪声/扰动纹理和 keyboard，当前本地若缺少多状态样张，前端至少应标出默认缩略图来源与待补状态。
- 前端展示建议：做成“超新星体积 remnant 实验台”，包含包围球积分区间、密度/alpha/emission/tone map 四视图、spiral noise 对比、半径-密度调色控制、星空背景开关和键盘 1/2/3 状态槽位。

## 其他信息

### 可复用技巧

- 先用包围球裁剪 raymarch 范围，是体积爆炸/星云类 shader 的基础优化。
- Spiral noise 适合制造丝状、卷曲、放射性的星云尘埃结构。
- 半径与密度一起调色，可以让中心白热、外层橙红、暗部尘埃同时成立。
- 单 pass 体积效果也能保留键盘预设，用少量状态切换不同镜头/强度。

### 局限

- 当前缺本地样张，视觉证据来自缩略图和源码；后续应补默认帧和键盘状态样张。
- 这是经验式体积爆炸，不是物理超新星模拟；密度、颜色和发光都以视觉控制为主。
- 依赖两张噪声/扰动纹理，移植时需要替换对应随机纹理输入。

### 二次复查记录

复查日期：2026-07-03

- 结构确认：这是单 Image pass 的超新星/星云体积渲染，视觉分类以 space、volumetric、explosion、nebula、filament 为主。
- 关键实现：`VolumetricExplosion` 把球体距离、3D noise 和 `SpiralNoiseC` 组合成爆炸密度场；`RaySphereIntersect` 先限制射线只在爆炸包围球内行进，然后主循环沿射线采样 `map(pos)`，把密度、发光、吸收和颜色逐步累积。
- 纹理与交互：`noise` 使用 iChannel0 纹理，循环中还用 iChannel2 给碎片/尘埃边缘做扰动；iChannel1 是 keyboard，1/2/3 会修改 `key`，用于调节视角/状态强度。末尾 `ToneMapFilmicALU` 做 filmic tone mapping，并叠加星空噪声。
- 学习价值：适合作为“球形边界内体积爆炸”的标准参考。后续做超新星、爆炸尘埃、星云 remnant、filament 亮边和 volumetric glow 时优先索引。

### 质量审计记录

- 审计日期：2026-07-08
- 视觉证据：缩略图是橙红超新星残骸和黑色星空背景，不是大气散射或普通云层；早期自动摘要里的 cloud/atmosphere 口径会误导主分类。
- 分类结论：视觉主分类应是“宇宙与科幻 / 能量场_激光_等离子”或星云/爆炸分支，学习主章节“星空、星云、行星与宇宙尺度”正确。
- 源码证据：`RaySphereIntersect` 裁剪球形体积，`VolumetricExplosion` 组合球体距离、纹理噪声、`fbm` 和 `SpiralNoiseC`，主循环累积密度/发光/吸收，`computeColor` 控制半径颜色，`ToneMapFilmicALU` 做最终调色。
- 运行能力：单 Image pass，依赖 keyboard 和两张 texture；没有模型、sound、musicstream、video 或 volume。当前缺本地样张，应补几张键盘状态下的体积爆炸截图。
- 教学定位：放在“有边界的体积爆炸/星云”小节。它比完整大气散射简单，比纯噪声星云更有空间边界，适合作为爆炸体积积分的入门案例。
