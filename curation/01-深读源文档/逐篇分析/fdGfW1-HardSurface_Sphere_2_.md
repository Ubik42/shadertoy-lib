# HardSurface Sphere [2]

```yaml
id: fdGfW1
name: HardSurface Sphere [2]
author: tdhooper
source_url: https://www.shadertoy.com/view/fdGfW1
local_folder: assets/love-top-1000/000120-fdGfW1-HardSurface_Sphere_2_
thumbnail: assets/love-top-1000/000120-fdGfW1-HardSurface_Sphere_2_/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_geodesic_voronoi_sphere
```

## 简介

一个把三角 Voronoi 面板真正雕进球面距离场的硬表面 shader。它先在 Buffer A 生成三角网格 Voronoi 数据，再在 Image pass 中用二十面体折叠把局部图案铺到球面，最后通过 SDF 布尔/圆角运算塑造装甲板、缝隙、发光线和金属反射。适合学习球面铺装、程序 greeble 和多 pass 数据场驱动建模。

## 视觉理解

缩略图是一颗漂浮在灰白背景中的硬表面球体。球面不是普通贴图，而是被切成大量三角、六边形和不规则面板：白色装甲块有厚度，缝隙里露出深色底层，局部有青绿色发光线条，外侧背景还有同源的几何纹样做呼应。

从学习角度看，它应放在“球面域折叠 + 三角 Voronoi + SDF greeble/硬表面”的组合章节。它的独特之处不是“在球上画 Voronoi”，而是先构造可重复的二值/距离数据场，再把该数据场映射回二十面体折叠后的球面基本域，用距离场运算真正改变表面高度和缝隙。

## 代码理解与教学拆解

### 当前代码阅读

这是 Common + Buffer A + Image 的多 pass shader。Common 提供时间 easing、`primaryAxis` 等基础函数；Buffer A 生成三角 Voronoi 数据贴图；Image pass 负责球面 SDF、raymarch、材质和最终背景。

- Buffer A 的 `gridTransformation`、`gridTransformation2` 用缩放、旋转、平移构造两层三角网格变换。第二层只在 `tile == 0` 时覆盖，制造大小层级不同的面板细节。
- `voronoi` 不是普通欧式点距离。它用 `sdTriEdges` 把点放进三角网格的 barycentric/edge 距离空间，第一遍找最近 cell，第二遍计算到 cell 边界的距离。
- Buffer A 输出 `vec4(d, id, tile, mask)`：`d` 是到边界距离，`id` 区分第一/第二层图案，`tile` 给三类面板状态，`mask` 来自输入纹理并影响金属度。
- Image pass 的 `init` 和 `fold` 建立二十面体域镜像。`fold` 反复把点反射进一个基本三角域，使一个局部图案能以类似 geodesic sphere 的方式铺满整个球面。
- `pReflect` 进一步把基本域切到更小的对称区域，再根据 `p / dot(p, face)` 投影到面片平面，用 `uu/vv/ww` 基向量得到局部 `uv`。
- `map` 先从 `length(p)-2.0` 得到基础球面，再读取 Buffer A 的 `data`。`data.r` 作为 border 距离，`data.b` 作为 tile 类型，`data.g` 作为 id，`data.a` 作为 mask。
- 表面造型不是位移贴图，而是把 `border` 和 `length(p)-r` 放进二维距离构造 `p2`，再用 `smin`、`smax`、`cmin`、`cmax` 做面板斜边、凹槽、切角和内缩。
- `ito` 根据时间和 tile 类型改变半径，形成局部装甲块呼吸/弹出的感觉；`tile == 1` 时还会生成青绿色 emissive 线条。
- `metallic` 由边界距离和 mask 决定。夜间模式下还会用 cubemap `iChannel1` 的反射颜色强化金属感；普通模式则以灰白装甲和青绿补光为主。
- 背景也复用了 Buffer A 数据：屏幕坐标转成极坐标后经过 `triTile`，再采样同一张数据贴图画出淡青色几何纹样，让主体和背景属于同一套设计语言。
- raymarch 先用 `iSphere` 做包围球求交，只对可能命中球的光线进入最多 100 步 marching，这对复杂 SDF 面板非常重要。

### 教学拆解

建议按五个层级学习：

1. 先只看 Buffer A，把它当作“面板设计图”。红色距离、id、tile、mask 这些通道不是颜色，而是后续建模要读取的参数。
2. 再看三角 Voronoi。普通 Voronoi 用点到点距离划分 cell；这里用三角边界距离和 `sdBorder` 得到适合三角网格的边线，天然更接近 geodesic/科幻面板。
3. 再看球面域折叠。`fold` 把空间折进二十面体基本域，局部 `uv` 只需要定义一次，就能镜像铺满球面，避免直接在球面经纬度上出现极点拉伸。
4. 再看 SDF 面板塑形。`border` 不是颜色边线，而是用于构造距离场的输入；用它可以挖缝、推高板块、做倒角和切角，这是“图案变几何”的关键。
5. 最后看材质与背景统一。青绿 emissive、cubemap 金属反射、背景几何纹样都来自同一套面板数据，作品因此不会像“球体 + 随机背景”。

一个好的练习路径是：先把 Buffer A 直接显示出来确认通道语义；再把 Image pass 中的 `d` 简化为 `length(p)-2.0` 看裸球；然后逐步打开 border 挖槽、tile 分支、emissive 和 metallic。这样能清楚看到数据场如何一步步变成硬表面造型。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：SDF 基元、布尔组合与 Raymarching、PBR、BRDF、粗糙度与金属度、多 Pass 管线、反馈 Buffer 与时间累积、Hash、随机、噪声与 fBM。难度 5，定位：参考样本。

学习说明：

一个把三角 Voronoi 面板真正雕进球面距离场的硬表面 shader。它先在 Buffer A 生成三角网格 Voronoi 数据，再在 Image pass 中用二十面体折叠把局部图案铺到球面，最后通过 SDF 布尔/圆角运算塑造装甲板、缝隙、发光线和金属反射。适合学习球面铺装、程序 greeble 和多 pass 数据场驱动建模。

学习要点：
- Buffer A 不是贴图颜色，而是面板数据场：`d/id/tile/mask` 分别服务边界距离、层级、面板状态和材质遮罩。
- Image pass 的 `fold` / `pReflect` 用二十面体基本域把局部三角图案铺到球面，避免普通经纬度 UV 的极点拉伸。
- `border` 进入 SDF 布尔/圆角运算后真正雕出缝隙、倒角、切角和内缩板块，这才是“图案变几何”的关键。
- `tile == 1` 的青绿 emissive、`metallic` mask 和 cubemap 反射都读取同一套数据场，让几何、材质和背景语言统一。
- 通道契约复杂是本例最大学习点：多 pass 数据含义必须先画清楚，否则改 Image pass 很容易破坏 Buffer A 的语义。

练习方向：
- 第一阶段直接显示 Buffer A 四个通道。把 distance、id、tile、mask 分别映射成调试图，写清每个通道的取值范围、语义和后续 Image pass 的消费位置。
- 第二阶段建立通道契约表。列出 d/id/tile/mask 对 border、凹槽、面板层级、发光线、metallic mask 和背景图案的影响，先固定数据语义再改几何。
- 第三阶段在 Image pass 中做裸球。把球体简化为 `length(p)-2.0`，再逐步打开 border 挖槽、tile 分支、emissive 和 metallic mask，观察数据场如何进入几何与材质。
- 第四阶段调试二十面体折叠。输出基本域局部 `uv`、face id、镜像边界和反射次数，确认球面铺装没有经纬度极点拉伸，并记录对称重复的可见程度。
- 第五阶段比较贴图面板和真实 greeble。把 `border` 只当颜色遮罩用一次，再当 SDF 几何输入用一次，对比近距离、侧光、AO 和 silhouette 下的差异。
- 第六阶段加入材质统一。让青绿 emissive、metallic mask、cubemap 反射和暗色面板都读取同一数据场，验证几何、材质和背景语言一致。
- 第七阶段复用数据画背景。用 Buffer A 数据生成低对比度背景纹样，观察主体/背景同源设计语言如何建立完整感，同时避免背景抢主体。
- 第八阶段写迁移边界。迁移前先固定通道契约；Buffer A 分辨率、cubemap、mask 纹理和折叠域都会影响最终硬表面质量。

### 学习拆解与前端展示补充

- 增加 data-field contract panel。把 Buffer A 的 `d/id/tile/mask` 分成四个通道图、取值范围、消费函数、影响的几何/材质分支和背景复用路径。
- 做 icosahedral-folding viewer。显示裸球、基本三角域、fold/pReflect 后的局部 uv、镜像边界、face id 和铺装重复，专门解释为什么不用经纬度 UV。
- 建 greeble-from-distance demo。对比 `border` 仅上色、`border` 挖槽、板块抬升、倒角/切角、青绿 emissive 线和 metallic mask，说明图案如何变成几何。
- 做 material-background-unity split。展示主体装甲、深色缝隙、cubemap 金属反射、mask 纹理、青绿补光和同源背景纹样的联动。
- 前端展示建议：提供 BufferA/Image pass split、channel-contract table、fold domain overlay、SDF greeble toggles、emissive/metallic channel views、background reuse switch、resource dependency badges 和“多 pass 数据场驱动硬表面球体非贴图面板”提示。

## 其他信息

### 可复用技巧

- 多 pass 可以把复杂图案预计算成数据场，再在主 pass 中当作几何参数读取。
- 球面程序纹理如果怕经纬度拉伸，可以考虑多面体折叠/基本域镜像，而不是直接用 spherical UV。
- Voronoi 的输出距离可以进入 SDF 运算，成为缝隙、倒角、内嵌槽，而不只是颜色遮罩。
- 通道设计要有明确语义：distance、layer id、tile kind、material mask 分开放，后续建模和材质才好扩展。
- 背景若复用主体图案语言，可以增强作品完整度，但应降低对比度，避免抢主体。

### 局限

- 结构复杂，Common、Buffer A 和 Image 之间的隐式通道契约较多，新手直接改容易破坏数据语义。
- 它没有真实 mesh 或模型资源；硬表面细节来自 SDF 和数据场，适合程序造型，不适合直接替代可编辑建模资产。
- 二十面体折叠能得到漂亮的对称铺装，但也会带来镜像重复，若要自然磨损或非对称结构需要额外随机层。
- 面板质量依赖 Buffer A 分辨率和采样，极近距离会暴露图案数据场的精度限制。
- AA、复杂 SDF、cubemap 反射和多 pass 会增加成本；移动端预览需要降级采样和步数。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：优先级 94；它是 top 1000 中硬表面/球面铺装/程序 greeble 结合度很高的案例，适合补进教学手册的几何生成章节。
- 视觉复查：灰白装甲球体，球面有三角 Voronoi 面板、深色凹槽和青绿色发光线；背景有淡青几何纹样。
- Pass / 状态结构：Common + Buffer A + Image。Image 输入 Buffer A 和 cubemap；Buffer A 输入两张纹理作为 hash/mask 资源。
- 源码关键点：Buffer A 的 `voronoi` 输出 `d/id/tile/mask`；Image 的 `fold` 和 `pReflect` 做二十面体基本域；`map` 读取数据场并用 SDF 运算生成面板厚度、缝隙、emissive 和 metallic。
- 资源判断：没有模型资源；主体球和装甲细节均由程序距离场生成。外部资源包括 cubemap、hash/噪声纹理和 mask 纹理。
- 后续可扩展笔记：拆成“triangle Voronoi data field”“icosahedral domain folding”“SDF greeble from texture channels”“multi-pass procedural hard surface”四个教学条目。

### 质量审计记录

- 分类确认：应放在球面铺装/程序硬表面/多 pass 数据场建模章节。它不是贴图面板，而是数据场进入 SDF 布尔运算后的几何 greeble。
- 技术可信度：现有分析准确覆盖 Buffer A 的 d/id/tile/mask、三角 Voronoi、二十面体折叠、SDF 缝隙/倒角/发光线和材质背景统一。需要强调通道契约复杂。
- 学习价值：适合作为“图案变几何”的高级案例。学习者能看到距离纹理不是只能上色，还可以控制面板高度、缝隙和材质分支。
- 对照关系：可与 yoke 多面体装饰、Simple Greeble、普通 sphere displacement 和 texture mask 材质对照；本例代表球面硬表面铺装的完整管线。
