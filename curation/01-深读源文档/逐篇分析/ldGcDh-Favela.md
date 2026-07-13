# Favela

```yaml
id: ldGcDh
name: Favela
author: duvengar
source_url: https://www.shadertoy.com/view/ldGcDh
local_folder: assets/love-top-1000/000143-ldGcDh-Favela
thumbnail: assets/love-top-1000/000143-ldGcDh-Favela/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_cc_by_nc_sa_3_musicstream_unused
```

## 简介

Favela 是一个“六边形网格里的等距城市生成器”。它没有真实 3D 几何，而是用 hex cell 的局部坐标和大量 2D 距离函数画出房屋三面、窗户、屋顶设施和树，再用 hash/noise 让每个格子略有不同。JSON 里的 musicstream 不是当前画面的实际依赖。

## 视觉理解

Favela 是一个等距视角的 2D 程序城市拼贴。缩略图中大量六边形 tile 被画成堆叠的小房子，包含窗户、屋顶、水箱、树、坡地、彩色墙面和日夜灯光变化。它不是 3D raymarch，而是在六边形网格里用距离函数和条件分支逐块绘制等距建筑面。

原始标签包括：2d, isometric, tiling, hexagons。

原始描述线索：作者强调在小 hexagons 里绘制细节的过程很有趣。

Shader JSON 中有一个 SoundCloud musicstream 输入，但当前 GLSL 源码没有采样 `iChannel0`，也没有使用音频频谱控制画面。因此本地缺失 musicstream 会影响能力矩阵记录，但不会阻塞默认视觉渲染。

## 代码理解与教学拆解

### 当前代码阅读

代码结构为 Common + Image，复杂度为 medium/high。Common 提供 hash、value noise、fBm 和调色函数；Image 负责六边形坐标、tile 分类、窗户/门/树/水箱绘制、面片阴影和日夜后处理。

主要技术归类为：hexagonal tiling、isometric 2D drawing、procedural city generation、hash-based tile variation、distance-field shapes、fBm wall texture、day-night palette/light transition。

- GLSL 行数：508
- GLSL 字节数：17754
- 主要函数名：`dfDiamond`, `fbm`, `getHex`, `hash`, `hash2`, `hex`, `mainImage`, `noise`, `palette`, `rect`, `rem`, `stripes`

- bufferReads: 0
- textureSamples: 0
- loops: 0
- noiseMentions: 20
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 1
- derivativeMentions: 1

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:musicstream https://soundcloud.com/dj-schasko/dj-schasko-bossa-and-brazilian | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |

核心链路：

- `getHex(pos)` 把连续坐标分配到最近的六边形中心，返回局部坐标 `h.xy` 和格子 id `h.zw`；后续所有建筑随机性都来自格子 id。
- `hex(h.xy)`、`dfDiamond`、`rect` 和 `stripes` 组成 2D SDF/距离绘图工具，用来画六边形边界、菱形屋面、窗户条纹、门和水箱。
- `rem(iResolution)` 根据屏幕高度和 `LOWRES` 计算缩放，让图案密度随分辨率保持相对稳定。
- 每个 tile 通过 `hash2(h.zw*...)`、`noise(h.zw)` 和 `pol.x` 判断是否翻转、是否空房、是否是坡地/树、是否有门窗。等距三面由 `pol.x <= 1/3`、`pol.x >= 2/3`、中间区域分开处理。
- 窗户由多组不同旋转角度的 `stripes` 相交得到：右面、左面、内缩 mask、bevel 分别计算，再根据 tile 类型点亮。
- 墙面颜色先叠加 `fbm((uv-motion)*...)` 形成噪声纹理，再用 `paint=vec3(cos(...), cos(...), noise(...))` 给房屋随机色彩。
- 阴影/高光是纯 2D fake lighting：`fao` 来自六边形边缘距离，`shw` 来自 diamond 距离，`sun=cos(T*.3)` 控制日夜过渡和窗户点亮概率。
- 树由 trunk 多段 `hex` 和 crown 圆形/六边形 mask 组成；屋顶可出现水箱或风扇，全部由 tile 的 `tilt` 条件控制。
- 最终 day/night 两套颜色混合，夜景会把窗户 `lights/blights` 加亮，形成城市闪烁效果。

### 教学拆解建议

- 本地 viewer 应在媒体提示里说明 musicstream 输入存在但源码未采样，减少“画面缺音乐就坏了”的误解。
- 适合归入 patterns-geometry、visual-composition、texture-media 和 rights-sensitive/CC 样本。
- 可作为“2D 伪 3D 城市/地图 tile”生成参考。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：Hash、随机、噪声与 fBM、大型场景组织、材质 ID、模块化与镜头、风格化插画、海报、笔触与非真实感渲染。难度 4，定位：核心样本。

学习说明：

Favela 是一个“六边形网格里的等距城市生成器”。它没有真实 3D 几何，而是用 hex cell 的局部坐标和大量 2D 距离函数画出房屋三面、窗户、屋顶设施和树，再用 hash/noise 让每个格子略有不同。JSON 里的 musicstream 不是当前画面的实际依赖。

学习要点：
- 六边形最近中心坐标 getHex 很适合做等距 tile world，每个 cell id 可直接作为随机种子。
- 用 pol.x 把一个六边形局部空间分成三个等距面，可以在纯 2D 中画出立体小方块。
- 条纹函数相交能快速生成窗户阵列，再用偏移 mask 做内缩和 bevel。
- 局部 hash 控制 tile 类型，能在没有数据结构的情况下生成复杂城市分布。

练习方向：
- 第一阶段实现 `getHex`。把局部坐标 `h.xy`、cell id `h.zw`、最近中心、边界距离和邻格方向用颜色显示，确认六边形等距 tile 空间稳定。hex 坐标是整个城市生成器的地基。
- 第二阶段画单个等距房屋。用 `pol.x` 把一个 hex cell 切成右墙、左墙和屋顶三面，先只画纯色面块、边线和简易阴影，建立 2D 伪 3D 读法。这个阶段不要急着加门窗。
- 第三阶段补门窗和屋顶细节。用 `dfDiamond`、`rect`、`stripes` 在三个面上画门、窗户阵列、水箱、墙面纹理和屋顶设施，并用偏移 mask 做内缩、bevel 和边缘暗化。
- 第四阶段让 cell id 驱动城市变化。用 hash/noise 控制空房、坡地、树、翻转、墙面颜色、门窗数量、屋顶设施和建筑高度，形成无显式数据结构的城市分布。输出 tile 类型图帮助调试。
- 第五阶段组织城市层次。分别显示房屋、树、坡地、空地、前景暗块和远景雾化，观察贫民窟密度来自 tile 类型、颜色杂糅和局部细节，而不是 3D 模型复杂度。
- 第六阶段加入气氛层。只在颜色层做 day/night、窗户点亮、太阳角度、环境色和远处雾，观察不改几何也能改变城市叙事。夜景版本尤其适合测试窗户点亮规则。
- 第七阶段与 3D 城市对照。把它和真实 3D raymarch 城市、体素城市、Cyberspace data warehouse 并排讲：本例是 2D 等距程序插画，优势是轻量和细节密度，弱点是不能自由旋转。
- 第八阶段写边界。标注它无法导出真实模型或自由相机；metadata 中 musicstream 未被源码采样，缺音频不影响画面；授权按 CC BY-NC-SA 处理。

### 学习拆解与前端展示补充

- 增加 hex-tile coordinate inspector。显示 `getHex` 最近中心、local `h.xy`、cell id `h.zw`、边界距离、邻格和 hash seed。
- 做 isometric-face builder。把一个 hex cell 切成右墙、左墙、屋顶三面，逐步打开 `dfDiamond`、`rect`、`stripes`、门窗、水箱、树和坡地。
- 建 city-variation map。输出空房、坡地、树、翻转、墙色、窗户、屋顶设施、day/night light mask 等 tile 类型图。
- 做 media-dependency note。展示 JSON 声明 musicstream、源码未采样 `iChannel0`、缺音频不影响画面、能力矩阵应区分“声明输入”和“实际依赖”。
- 前端展示建议：提供 hex grid overlay、tile-id inspector、face/layer toggles、day-night slider、window-light mask、CC BY-NC-SA badge 和“2D 六边形等距城市插画非 3D 城市/音频驱动画面”提示。

## 其他信息

### 可复用技巧

- 六边形最近中心坐标 `getHex` 很适合做等距 tile world，每个 cell id 可直接作为随机种子。
- 用 `pol.x` 把一个六边形局部空间分成三个等距面，可以在纯 2D 中画出立体小方块。
- 条纹函数相交能快速生成窗户阵列，再用偏移 mask 做内缩和 bevel。
- 局部 hash 控制 tile 类型，能在没有数据结构的情况下生成复杂城市分布。
- day/night 不必重算几何，只需在最终颜色层混合并对窗户 mask 加亮。

### 局限

- 源码头部声明 CC BY-NC-SA 3.0，复用需署名、非商用和同方式共享。
- JSON 中的 musicstream 缺失不会影响当前源码画面，但会让能力矩阵标记为 资源缺口；后续可考虑在预览能力中识别“声明输入但未采样”的情况。
- 几何完全是 2D 绘制，无法自由旋转相机或导出真实模型。
- 代码大量使用条件分支和重复 mask，适合学习构图流程，但不适合作为简洁库函数直接复用。

### 二次复查记录

这篇适合放在“2D 程序插画 / 伪 3D 城市 tile”的核心章节。它不是用 raymarch 生成城市，而是把一个六边形 cell 当成等距小方块，在同一个局部坐标里画右面、左面、顶面、窗户、门、屋顶水箱、树和坡地。

源码的关键是 `getHex(pos)`。它在两套错位网格中选最近中心，返回 cell 局部坐标 `h.xy` 和 cell id `h.zw`；随后 `hash2(h.zw)`、`noise(h.zw)` 和 `tilt` 决定每个格子是否翻转、是否空房、是否是坡地、是否出现门窗或树。这是“无数据结构城市生成”的好例子：地图状态完全由 tile id 推出。

等距感来自局部极角切面。`pol.x` 被分成三个区间，分别对应右墙、左墙和屋顶；`dfDiamond()`、`rect()`、`stripes()` 再在这些面上画窗户阵列、门、水箱和墙面纹理。窗户不是一个个手写，而是由不同旋转方向的条纹相交，再用偏移 mask 切出内缩和 bevel。

它的光照也是 2D 绘画式的。`fao` 来自六边形边缘距离，`shw` 来自菱形距离，`sun=cos(T*.3)` 控制昼夜过渡；夜景并不改变几何，只把 `lights/blights` 的窗户 mask 加亮。这个处理很适合教学“程序图案如何通过后处理获得时间气氛”。

手册中应强调它的独特价值：它是 hex tiling、hash-driven variation、2D SDF 绘图和色彩后处理合成的综合案例。它也能解释为什么有些 Shadertoy 的“城市/场景”并不需要真实 3D。

### 质量审计记录

审计结论：这是 CC BY-NC-SA 3.0 的六边形等距 2D 程序城市插画案例，JSON 声明 musicstream 但当前 GLSL 未采样音频。它应放在 2D 伪 3D 城市/tile world/程序插画章节。

教学拆解应以 `getHex` 为根：连续坐标被映射到最近六边形中心，`h.xy` 是局部坐标、`h.zw` 是 tile id；hash/noise 由 id 决定空房、坡地、树、窗户、屋顶设施和翻转。`pol.x` 把六边形局部区域切成右墙、左墙、屋顶三面，`dfDiamond/rect/stripes` 在各面绘制门窗、水箱和墙面纹理，最终 day/night 只在颜色层混合并点亮窗户。

质量边界：无真实 3D 几何，不能自由旋转相机；musicstream 缺失不影响当前画面，但会影响能力矩阵解读。手册中应明确“声明输入未采样”的媒体边界，并保留授权提示。
