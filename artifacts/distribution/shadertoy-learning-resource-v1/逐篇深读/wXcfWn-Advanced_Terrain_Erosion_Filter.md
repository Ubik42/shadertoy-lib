# Advanced Terrain Erosion Filter

```yaml
id: wXcfWn
name: Advanced Terrain Erosion Filter
author: runevision
source_url: https://www.shadertoy.com/view/wXcfWn
local_folder: assets/love-top-1000/000144-wXcfWn-Advanced_Terrain_Erosion_Filter
thumbnail: assets/love-top-1000/000144-wXcfWn-Advanced_Terrain_Erosion_Filter/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_terrain_erosion_filter
```

## 简介

Advanced Terrain Erosion Filter 是一个程序地形侵蚀滤镜。它先用基础 FBM 高度场生成山体，再用 `ErosionFilter()` 叠加多层沿坡向组织的 faded gullies，输出高度偏移、坡度变化、侵蚀强度和 ridge map。Image pass 读取这些 packed 数据做高度场 ray marching、树木/排水纹理、天空雾化和材质光照。它适合放入“地形生成 / 侵蚀地貌 / 高度场渲染”的核心教材，而不是水面或 path tracing 样本。

## 视觉理解

缩略图是一块被切开的程序地形：山脉、峡谷、排水沟、岩壁层理、植被色块和远处雾化山体都很明确。它不是海面、水体、星云或抽象图案；视觉主体是高度场地形经过沟蚀滤镜后的地貌结构。

原始标签包括：terrain, landscape, erosion。

原始描述线索：Advanced terrain erosion filter based on stacked faded gullies, with controls for erosion strength, detail, ridge and crease rounding, and with a ridge map for e.g. water drainage. https://blog.runevision.com/2026/03/fast-and-gorgeous-erosion-filter.html

本地目前没有 本地样张，因此前端只能用 thumbnail 和源码说明作为视觉证据。缩略图与源码一致：Buffer A 生成侵蚀后的高度图、ridge map 和树木/调试数据，Image pass 以高度场 ray marching 渲染山体剖面和光照。

## 代码理解与教学拆解

### Pass 与数据流

代码结构初判为 buffer + image，复杂度为 high。

主要技术归类为：height-field / terrain tracing；procedural noise / FBM；Phacelle Noise；多 octave faded gullies；ridge map；PBR-ish terrain shading；sky / fog / tonemapping；keyboard 对比切换。它不是 path tracing，也不是体积云/体积渲染；`FractalNoise` 是多层噪声函数名，不是分形折叠几何。

数据流分成三层。Buffer A 是地形数据层：`Heightmap()` 先生成基础 fBM 高度，再调用 `ErosionFilter()` 得到高度偏移、侵蚀强度、ridge map、树木权重和 debug 值，并用 `pack4()` 把多个标量压进输出通道。Buffer B 提供补充噪声/detail texture。Image pass 是渲染层：marching 过程中只调用便宜的 `mapHeight()` 取高度，命中后才调用完整 `map()` 解包法线、侵蚀量、ridge、树木和调试数据，最后交给天空、雾和 BRDF 材质。

- GLSL 行数：1411
- GLSL 字节数：52544
- 主要函数名：`AnimateLoHi`, `AnimateTo`, `AnimateWaveTo`, `CameraRay`, `CameraRotation`, `D_GGX`, `ErosionFilter`, `F_Schlick`, `Fd_Burley`, `Fd_Lambert`, `FractalNoise`, `GetChannel0`, `GetChannel0Data`, `GetChannel1`, `GetMouseWorldPos`, `GetRay`, `GetReflection`, `GetTreesAmount`, `GetUV`, `Heightmap`, `PhacelleNoise`, `PhaseMie`, `PhaseRayleigh`, `Shade`, `SkyColor`, `Tonemap_ACES`, `V_SmithGGXCorrelated`, `boxIntersection`, `ease_out`, `hash`, `mainImage`, `map`, `mapHeight`, `march`, `noised`, `pack4`, `pow5`, `pow_inv`, `safe_normalize`, `smooth_start`, `unpack4`

- bufferReads: 5
- textureSamples: 3
- loops: 7
- noiseMentions: 23
- raymarchMentions: 5
- sdfMentions: 3
- lightingMentions: 42
- derivativeMentions: 8

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 1:keyboard /presets/tex00.jpg | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | - | 0:XsXGR8 |
| Common | common | `common.glsl` | - | - |

### 核心函数与带注释代码

`Heightmap()` 是读这篇的入口。它先用 `FractalNoise()` 建基础山体，再把高度归一到 `n.x`，随后把基础高度、fade target 和一组侵蚀参数交给 `ErosionFilter()`。教学时应先看关闭侵蚀的 `n.x`，再看 `h.x` 如何改变坡面。

```glsl
vec4 Heightmap(vec2 p, bool erosion)
{
    vec3 n = FractalNoise(pHeight, HEIGHT_FREQUENCY, HEIGHT_OCTAVES,
                          HEIGHT_LACUNARITY, HEIGHT_GAIN)
             * HEIGHT_AMP * vec3(heightFunctionScale, 1.0, 1.0);

    float fadeTarget = clamp(n.x / (HEIGHT_AMP * 0.6), -1.0, 1.0);
    n = n * 0.5 + vec3(0.5, 0, 0);

    vec4 h = ErosionFilter(p, n, fadeTarget, ..., ridgeMap, debug);
    if (!erosion) {
        h = vec4(0.0);       // Enter 对比开关：只看原始高度
        ridgeMap = 1.0;
    }
}
```

`ErosionFilter()` 不是水量/泥沙守恒的物理模拟，而是一个视觉地貌滤镜：多层 faded gullies 按坡向、cell scale、strength、ridge rounding、crease rounding 等参数叠加，输出“看起来像被侵蚀”的高度偏移和 ridge 数据。它最适合教可控地貌生成，而不是教完整 hydraulic erosion。

`Heightmap()` 最后把侵蚀结果和材质辅助量打包。`eroded` 是真正被 Image pass 用来求交的高度；packed 通道同时保存侵蚀量、ridge map、trees 和 debug。这里展示了一个重要工程习惯：把昂贵的地貌分析放到预计算 buffer，渲染 pass 只读取结果。

```glsl
float offset = mix(TERRAIN_HEIGHT_OFFSET.x, -fadeTarget,
                   TERRAIN_HEIGHT_OFFSET.y) * h.w;
float eroded = n.x + h.x + offset;

float packed = pack4(vec4(
    clamp01(h.x / h.w * 0.5 + 0.5),      // erosion delta
    clamp01(ridgeMap * 0.5 + 0.5),       // ridge / drainage mask
    clamp01(trees * 0.5 + 0.5),          // vegetation weight
    clamp01(debug * 0.5 + 0.5)           // debug view
));
return vec4(eroded, 0.0, 0.0, packed);
```

Image pass 把“找表面”和“解释表面”分开。`march()` 每一步只取 `mapHeight()`，命中后才调用 `map()` 解包完整数据并求法线、材质、树木和调试值。改写时如果把 `map()` 放进每一步 marching，画面可能相同，但成本会明显上升。

```glsl
float mapHeight(vec2 uv)
{
    return GetChannel0(uv).x;            // marching 阶段只读高度
}

vec4 map(vec2 uv, out float erosion,
         out float ridgemap, out float trees, out float debug)
{
    vec4 data;
    vec3 tex = GetChannel0Data(uv, data); // 命中后解包完整地貌数据
    erosion = data.x * 2.0 - 1.0;
    ridgemap = data.y;
    trees = data.z;
    debug = data.w;
    return vec4(tex.x, normal);
}
```

### 教学拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景。辅助关联：高度场追踪：海面、地形与单值表面、多 Pass 管线、反馈 Buffer 与时间累积、PBR、BRDF、粗糙度与金属度、云、雾、烟与体积积分。难度 5，定位：参考样本。

学习说明：

Advanced Terrain Erosion Filter 是一个程序地形侵蚀滤镜。它先用基础 FBM 高度场生成山体，再用 `ErosionFilter()` 叠加多层沿坡向组织的 faded gullies，输出高度偏移、坡度变化、侵蚀强度和 ridge map。Image pass 读取这些 packed 数据做高度场 ray marching、树木/排水纹理、天空雾化和材质光照。它适合放入“地形生成 / 侵蚀地貌 / 高度场渲染”的核心教材，而不是水面或 path tracing 样本。

学习要点：
- 用 Buffer A 预计算高度、侵蚀量、ridge map 和树木分布，再让 Image pass 专注渲染。
- 沿坡向叠加多 octave gullies，比单纯 height noise 更像真实侵蚀沟和排水纹。
- ridge map 可以同时服务排水、植被、材质分层和调试视图。
- 高度场 ray marching 只需要快速 mapHeight()，命中后再读取完整 packed 数据，可降低渲染成本。
- `ErosionFilter()` 是主线，`FractalNoise`、天空散射和 BRDF 都是辅助；分类和学习都应围绕侵蚀滤镜展开。
- 它是视觉近似侵蚀，不是完整水力侵蚀模拟；学习目标是可控地貌滤镜和数据打包。

练习方向：
- 先生成基础 fBM heightmap，并显示原始高度、坡度和法线三张 debug 图；没有侵蚀前的基线，无法判断沟蚀滤镜到底改变了什么。
- 实现一层 faded gully：沿坡向生成沟线并控制 onset、cell scale、gully weight；先只输出单层沟线 mask，确认沟线跟随坡向而不是随机贴在地形上。
- 叠加多 octave gullies，逐项调 strength、detail、ridge rounding、crease rounding；每个参数单独截图，建立“沟更深、脊更圆、细节更多”的视觉词汇。
- 输出 ridge map、erosion magnitude、tree weight 和 debug 值，验证它们如何被材质、排水纹理、植被分布和调试视图复用；这些 packed 数据是多 pass 架构的核心。
- Buffer A 负责预计算高度、侵蚀量、ridge 和植被权重，Image pass 用快速 `mapHeight()` 求交，命中后读取 packed 数据做地形材质；练习时要保持这两层职责分离。
- 对比关闭侵蚀、只开单层 gully、全量多层侵蚀三张地形图，观察山体从噪声坡面变成有排水沟和山脊逻辑的地貌。
- 加入天空雾、BRDF、树木和排水纹理前，先完成纯地形 shaded view；附加材质不能掩盖侵蚀滤镜本身的结构质量。
- 文档中标清它是视觉近似侵蚀滤镜，不是完整水力侵蚀模拟；学习目标是可控地貌滤镜、数据打包和高度场渲染流程。

## 其他信息

### 可复用技巧

- 用 Buffer A 预计算高度、侵蚀量、ridge map 和树木分布，再让 Image pass 专注渲染。
- 沿坡向叠加多 octave gullies，比单纯 height noise 更像真实侵蚀沟和排水纹。
- ridge map 可以同时服务排水、植被、材质分层和调试视图。
- 高度场 ray marching 只需要快速 `mapHeight()`，命中后再读取完整 packed 数据，可降低渲染成本。
- Enter 键对比开关和 `SHOW_RIDGEMAP` / `SHOW_BUFFER` / `SHOW_NORMALS` 宏适合做教学拆分。

### 局限

- 当前没有本地样张，前端预览应使用 thumbnail，并标记为 visual-only。
- 这是侵蚀近似滤镜，不是完整水力侵蚀模拟；没有水量、沉积物传输或迭代流场守恒。
- `FractalNoise`、`SkyColor`、`PhaseMie` 等函数名容易触发误分类，索引时应以 `ErosionFilter()` 和 `Heightmap()` 为主线。
- 参数很多，学习时应先固定一组默认值，再逐项观察 strength、gully weight、ridge rounding、crease rounding 和 cell scale。

### 二次复查记录

复查日期：2026-07-03

- 结构确认：这是地形侵蚀算法演示，不是水体或星云类效果。Buffer A 生成高度图和侵蚀数据，Buffer B 生成补充噪声/detail texture，Image pass 读取两者做高度场 raymarch、材质、树、排水/ridge map、水面和调试视图。
- 关键实现：`ErosionFilter` 是核心，基于 Phacelle Noise 叠加多层 faded gullies，并输出 height delta、slope delta、erosion magnitude 和 ridge map；`Heightmap` 把基础 FBM 高度场、侵蚀强度、gully weight、detail、ridge/crease rounding、onset、cell scale 等参数组合起来，最后用 `pack4` 把侵蚀偏移、ridge map、trees、debug 打包到 Buffer A。
- 交互与演示：Enter 键可关闭侵蚀对比，Common 里还保留 `SHOW_RIDGEMAP`、`SHOW_BUFFER`、`SHOW_NORMALS` 等调试宏；相机默认绕地形自动运动，鼠标按下可控制 orbit 角度。
- 学习价值：适合作为“程序地形后处理滤镜”的高价值样本。后续生成山谷、沟壑、排水纹、侵蚀地貌时，应优先索引它的多 octave gully、ridge map、packed data 和 height-field renderer 拆分。

### 质量审计记录

审计日期：2026-07-08

主分类应保持“自然与环境 / 地形 / 山脉_峡谷”。缩略图和源码都指向山体沟蚀、排水纹、地形剖面和植被分布，不应归入水体、太空、星云、抽象图案或后处理滤镜主类。

技术标签保留“高度场追踪”“程序噪声 / FBM”“法线_阴影_AO”“PBR_BRDF”“键盘交互”“多 Pass 管线”“仅视觉预览”。移除 path tracing、volumetric rendering、space-energy、fractal-folding 和 optimization-code-golf 误判：`march()` 是高度场 ray marching，不是 Monte Carlo path tracing；`PhaseRayleigh` / `PhaseMie` 只服务天空背景；`FractalNoise` 是多 octave 噪声名称，不是 fractal folding；源码体量大也不是 code golf。

教学定位：这是程序地形章节的高优先级案例。它最适合讲“从基础 heightmap 到侵蚀地貌”的中间层：不是物理水力侵蚀，而是用坡向、cellular/Phacelle noise、gully fade、ridge map 和 packed buffer 快速做出可控地貌。
