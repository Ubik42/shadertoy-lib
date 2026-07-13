# Phyllotaxes

```yaml
id: wllczX
name: Phyllotaxes
author: tdhooper
source_url: https://www.shadertoy.com/view/wllczX
local_folder: assets/love-top-1000/000143-wllczX-Phyllotaxes
thumbnail: assets/love-top-1000/000143-wllczX-Phyllotaxes/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code
```

## 简介

Phyllotaxes 可作为“程序化植物器官 + 路径追踪摄影感”的高质量案例。复刻时建议先做 phyllotaxis cell 布局和单片叶 SDF，再做多 bloom 组合；路径追踪、bokeh 和后期调色可以后置。

## 视觉理解

Phyllotaxes 是一个多肉植物 / 莲座叶序的路径追踪作品：多个 succulent bloom 以螺旋叶片排布占满画面，叶片带粉紫、蓝绿、灰白色调，表面有细小斑点、边缘染色、景深和柔和全局光。

原始标签包括：plant, phyllotaxis, succulent, exegfx, nova2020。

原始描述线索：4k executable graphics entry for Nova 2020

它的核心不是普通自然景观，而是 phyllotaxis 叶序建模、SDF 叶片塑形、多 bounce 随机采样和逐帧累积。静态缩略图能体现最终效果，但代码学习价值主要在 `Buffer A`。

## 代码理解与教学拆解

### 当前代码阅读

代码结构是 SDF succulent model + path tracing accumulation + final color grading，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；procedural-noise-fbm: procedural noise / fbm；voronoi-cellular: Voronoi / cellular；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter。

- GLSL 行数：674
- GLSL 字节数：18128
- 主要函数名：`Luma`, `aces`, `basisMatrix`, `bokeh`, `calcCellData`, `calcNormal`, `calcPhyllotaxis`, `fbm`, `getConeSample`, `getSampleBiased`, `hash`, `hash12`, `hash22`, `hash31`, `hash33`, `mainImage`, `noise31`, `ortho`, `pR`, `rangec`, `shade`, `smax`, `smin`, `voronoi3`

- bufferReads: 3
- textureSamples: 0
- loops: 9
- noiseMentions: 8
- raymarchMentions: 3
- sdfMentions: 3
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer01.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | - | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:XsXGR8 |
| Common | common | `common.glsl` | - | - |

核心链路：

- `calcPhyllotaxis` 根据 `vec2(5,8)` 生成旋转和缩放矩阵，把球面角坐标映射到叶序网格。
- `mBloom` 把局部点转成经纬角 cell，遍历邻近 3x3 cell，调用 `calcCellData` 得到叶片位置和生长时间，再用 `leaf` 生成每片叶子的 SDF。
- `leaf` 通过 smooth min/max、wedge、slice、point 等参数控制叶片厚度、尖端、弯曲和边缘，`BloomSpec` 则定义不同植物的大小、宽度、厚度、颜色倾向。
- `map` 组合三组 bloom：大莲座、左侧偏长叶片、前景小莲座，形成缩略图里的三团植物。
- `Buffer A` 做最多 4 bounce 的路径追踪：`march` 找 SDF 命中，`shade` 用 Voronoi、fbm 和 cell 参数生成叶片斑点/边缘色，再向太阳方向采样阴影并进行 diffuse bounce。
- `Buffer B` 把 `Buffer A` 每帧样本累加，`Image` 用 `iFrame+1` 求平均后做 lift/gain/gamma、luma mix、ACES。

### 教学拆解建议

- 可抽取 `calcPhyllotaxis`、`leaf`、`mBloom` 为“程序化叶序建模”技术页。
- 前端源码入口应优先展示 `buffer_a.glsl` 的 modeling 区和 `Image` 的 ACES 调色。
- 如果做生成任务，可把它标记为“植物/多肉/叶片 SDF/路径追踪”参考。
- 教学书中应和普通 terrain/noise 自然景观区分，单独归入“程序化器官/植物结构”。
- 可补一张叶片 SDF 示意：cell -> local leaf frame -> slice/wedge/thickness -> material attributes。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：PBR、BRDF、粗糙度与金属度、多 Pass 管线、反馈 Buffer 与时间累积、Hash、随机、噪声与 fBM。难度 5，定位：参考样本。

学习说明：

Phyllotaxes 可作为“程序化植物器官 + 路径追踪摄影感”的高质量案例。复刻时建议先做 phyllotaxis cell 布局和单片叶 SDF，再做多 bloom 组合；路径追踪、bokeh 和后期调色可以后置。

学习要点：
- phyllotaxis 不必显式生成 mesh，角坐标 cell + 邻域遍历就能在 SDF 中排布叶片。
- 把“叶片几何参数”和“植物整体布局参数”分成 leaf 与 BloomSpec，便于生成多个品种。
- Voronoi + fbm 适合做多肉叶片的斑点、粉霜、边缘染色。
- 路径追踪、bokeh 和后期调色应作为摄影层后置，先保证叶序结构和单片叶 SDF 可读。

练习方向：
- 第一阶段先实现 `calcPhyllotaxis` 布局。用角坐标 cell 显示每片叶子的中心、生长序号、生长时间、旋转角和邻近 3x3 cell 查询范围；先看叶序点阵，不渲染叶片。
- 第二阶段写单片叶 SDF。把叶子放进局部坐标系，逐项调 `thickness`、`width`、`slice`、`wedge`、`pointy` 和 smooth min/max，让厚度、尖端、弯曲、边缘先成立。
- 第三阶段串联 `calcCellData`、leaf frame 和 `mBloom`。只渲染一朵莲座，调叶片数量、生长时间、局部旋转和缩放，确认叶片不会穿插到不可读，也不会只剩规则扇形。
- 第四阶段拆 `BloomSpec`。用多组整体参数生成不同尺寸、密度、色相和生长阶段的 bloom，输出每组 bloom id 和参数；理解整体植物品种和单片叶参数应分层控制。
- 第五阶段加入多肉材质。用 Voronoi/fBM、edge、cellt、uv 生成粉霜、斑点、边缘染色和微小粗糙度；分开验证结构层和材质层，避免用花纹掩盖叶片几何问题。
- 第六阶段加入摄影层。最后才打开路径追踪累积、太阳 cone sample、bokeh、ACES 和后期调色；保存无摄影层和最终层对照，明确摄影感是后置增强。
- 第七阶段测试收敛和视角。记录 1/16/64/256 帧噪声、不同焦距下的莲座轮廓和 bokeh 强度；前端展示应等待积累稳定。
- 最后把 `calcPhyllotaxis`、`leaf`、`mBloom` 抽成技术页：它是程序化植物器官与叶序布局案例，不是植物学精确生长模拟。

## 其他信息

### 可复用技巧

- phyllotaxis 不必显式生成 mesh，角坐标 cell + 邻域遍历就能在 SDF 中排布叶片。
- 把“叶片几何参数”和“植物整体布局参数”分成 `leaf` 与 `BloomSpec`，便于生成多个品种。
- Voronoi + fbm 适合做多肉叶片的斑点、粉霜、边缘染色。
- 用独立 buffer 累积路径追踪样本，再由 image pass 做摄影调色，是静态高质量 shader 的通用结构。
- bokeh jitter 直接扰动相机原点，可以低成本制造景深。

### 局限

- 依赖逐帧累积，低帧数会噪声明显；预览截图需要等待足够样本。
- SDF 叶片是视觉拟合，不是植物学精确建模；叶片交叠和遮挡靠局部参数调出来。
- `Common` 只放预览宏，真正逻辑集中在 `buffer_a.glsl`；前端不要误导用户去看 common。
- no external media dependency detected

### 二次复查记录

Phyllotaxes 是“程序化植物建模 + 路径追踪摄影感”的高级样本。它不是用噪声堆出一团植物，而是先建立叶序坐标系统，再在每个 cell 中生成单片叶子的 SDF。教学上应该先讲 phyllotaxis 布局，再讲叶片造型，最后才讲多 bounce 和调色。

`calcPhyllotaxis` 用 `vec2(5,8)` 构造旋转与缩放矩阵，把球面角坐标变成近似斐波那契/叶序格。`mBloom` 把点转成经纬角后，只遍历附近 3x3 cell；每个 cell 通过 `calcCellData` 得到叶片中心和生长时间，再把当前点旋到叶片局部空间交给 `leaf`。这说明复杂植物不一定要生成 mesh，局部坐标和邻域查询就能在 SDF 中隐式铺开大量叶片。

`leaf` 是本条最值得教学拆解的函数。它用长度、生长时间、厚度、宽度、pointy、slice、wedge、smooth min/max 控制叶片从核心到尖端的轮廓、弯曲、边缘和厚度。`BloomSpec` 则把不同莲座的尺寸、拉伸、厚度、颜色倾向分离出来，最终 `map` 组合三团 bloom，形成多肉盆栽式构图。

材质不是后贴贴图，而是从叶片的 `edge`、`slice`、`cellt`、`uv` 和 Voronoi/fbm 噪声生成粉霜、斑点、边缘染色和品种差异。路径追踪部分再用 bokeh 抖动相机原点、太阳 cone sample、阴影 march 和多 bounce 累积，把程序模型拍成一张“微距照片”。这条适合用来说明：高质量自然物体往往是结构规律、局部形态和摄影采样共同作用的结果。

### 质量审计记录

审计结论：这是程序化叶序/多肉植物 SDF 建模与路径追踪摄影感案例，源码没有明确统一许可证。它应放在“程序化器官/植物结构”章节，而不是普通自然景观或噪声材质分类。

教学拆解应先讲建模：`calcPhyllotaxis` 把球面角坐标映射到叶序格，`mBloom` 只遍历邻近 3x3 cell，`calcCellData` 得到叶片中心和生长时间，`leaf` 用 thickness、width、slice、wedge、pointy 与 smooth min/max 控制单片叶子的形体。`BloomSpec` 再分离不同莲座的整体参数，材质用 Voronoi/fbm、edge、cellt 和 uv 生成粉霜、斑点和边缘染色。

质量边界：依赖逐帧累积，低帧数噪声明显；SDF 叶片是视觉拟合，不是植物学精确模型。手册中应把 `calcPhyllotaxis`、`leaf`、`mBloom` 抽成技术页，并把 path tracing/ACES 放在后置摄影层。
