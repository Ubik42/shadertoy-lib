# 技术簇：纹理、Cubemap、视频、Volume 与外部媒体

[返回技术簇目录](README.md)

对应章节：[纹理、Cubemap、视频与外部媒体](../05-systems/04-texture-media.md)

这个技术簇的核心问题不是“shader 有没有用贴图”，而是输入资源进入计算链路之后承担了什么角色。纹理可以只是颜色，也可以是滤波对象、随机采样入口、几何高度、cubemap 环境、伪 3D texture、初始化缓存、视频信号、音频数据流或缺资源风险点。读这一类 shader 时，先画输入资源和 pass 数据流，再判断它是在解决采样质量、材质去重复、几何位移、image based rendering、体数据打包，还是媒体信号驱动。

## 纹理与媒体学习判别地图

先不要把所有 `iChannel` 都看成“贴图”。同样是 `texture(iChannel0, uv)`，它可能在做颜色采样、mipmap/footprint 实验、随机偏移去重复、SDF 位移、视频高度、cubemap 环境重投影、体数据数据库、音频 packet 解码或缺资源 fallback。学习这一簇时先给每个 channel 写角色字典：来源是什么、进入哪个函数、最终影响颜色/几何/状态/缓存/媒体诊断中的哪一层。

| 学习分支 | 代表案例 | 先学什么 | 判别要点 |
|---|---|---|---|
| 基础采样与放大过滤 | [`Texture - Better Filtering`](../../../deep-generated/shaders/XsfGDn-Texture_-_Better_Filtering.md) | texel 小数坐标、硬件 bilinear、权重 remap。 | 它只改变单次采样的 texel 内权重，不是 mipmap、各向异性过滤或 bicubic。 |
| 去重复与导数保持 | [`Texture Repetition V`](../../../deep-generated/shaders/Xtl3zf-Texture_Repetition_V.md)、[`Texture Repetition I`](../../../deep-generated/shaders/4tsGzf-Texture_Repetition_I.md) | 随机 offset、Voronoi 3x3、contrast preserving average、`textureGrad`。 | 去重复是重组已有纹理；强语义图案、文字、方向纹理仍会重影。 |
| 程序纹理 footprint | [`Filtering procedurals`](../../../deep-generated/shaders/MdjGR1-Filtering_procedurals.md) | 主射线/邻射线与切平面求 footprint，只 supersample 程序纹理函数。 | 程序纹理没有现成 mipmap，也要解决远景闪烁；它不是全场景超采样。 |
| 纹理写入 SDF 距离 | [`Raymarched Surface Displacement`](../../../deep-generated/shaders/4dj3Dw-Raymarched_Surface_Displacement.md) | triplanar、纹理红通道到 distance、重算法线/AO/阴影。 | 一旦纹理进入距离函数，命中点和轮廓都会变；距离场也可能不再保守。 |
| 视频/图片变成几何 | [`Extruded Video Image`](../../../deep-generated/shaders/tsdXDB-Extruded_Video_Image.md) | 原视频帧、灰度高度、量化柱体、自适应细分。 | 它不是视频滤镜，而是 media-driven geometry；黑屏先查视频帧。 |
| 2D 纹理伪体积 | [`Tissue`](../../../deep-generated/shaders/XdBSzd-Tissue.md) | 圆柱坐标、沿 `uv.z` 扫描高度阈值、层深调色。 | 它找阈值命中层，不是真实体素密度积分；还要标 restricted 学习边界。 |
| Cubemap 环境重投影 | [`Reprojection II`](../../../deep-generated/shaders/Msf3z4-Reprojection_II.md) | skybox、代理几何、`SceneColor` 投影、模糊 cubemap 反射。 | 这是手调 proxy geometry 的 IBR，不是自动 3D 重建；失败模式是拉伸、错位、视差反转。 |
| Cubemap/atlas 体数据缓存 | [`Asteroid Debris`](../../../deep-generated/shaders/tsGXWm-Asteroid_Debris.md)、[`Geometric Cellular Surfaces`](../../../deep-generated/shaders/Wt33zH-Geometric_Cellular_Surfaces.md)、[`Copper / Flesh`](../../../deep-generated/shaders/WljSWz-Copper_Flesh.md) | 3D 坐标到 face/slice/channel、初始化标记、8 角插值、Cube pass baking。 | Cubemap 在这里是数据库，不是背景；先看 pack/unpack 和初始化，再看最终材质。 |
| 生成 atlas 与多 pass 媒体健康 | [`STARRY NIGHT`](../../../deep-generated/shaders/3dlfWs-STARRY_NIGHT.md) | Buffer A 状态像素、Buffer B 3D 噪声 atlas、月面/云图通道、最终体积云。 | 黑屏可能是 atlas 或状态 buffer 没初始化；单看 Image 截图无法判断算法。 |
| 视频作为亮度 mask | [`Matrix Rain Shader`](../../../deep-generated/shaders/lsXSDn-Matrix_Rain_Shader.md) | 列相位、伪字符 hash、亮头/尾迹、输入视频 luminance。 | 视频不是最终画面，而是控制雨幕密度；可加无视频 fallback 验证程序雨本身。 |
| 视频/图像字符化 | [`Ascii Art`](../../../deep-generated/shaders/lssGDj-Ascii_Art.md)、[`Digital Rain`](../../../deep-generated/shaders/ldccW4-Digital_Rain.md) | 块采样、灰度到字符索引、整数 bitmask 字体或字体 atlas。 | 字符系统和普通像素化不同；视频为空时黑屏是资源链路问题。 |
| 自定义资源清单 | [`Load Custom Textures`](../../../deep-generated/shaders/lsGGDd-Load_Custom_Textures.md) | channel manifest、地表/云/夜光贴图、CORS、本地归档、fallback。 | 当前蓝球预览不是完整地球效果；教学重点是资产注入和通道语义。 |
| 音频/媒体流作为数据 | [`oilArt`](../../../deep-generated/shaders/lsKGDW-oilArt.md) | `musicstream` packet、DCT/IDCT、缺块补全、长帧 warm-up。 | `musicstream` 可能是数据通道，不是普通音乐可视化；缺资源时最终画面无法恢复。 |

### 学习路线建议

1. 先读 `Texture - Better Filtering`，建立“采样坐标和过滤权重也可以设计”的心智模型。
2. 再读 `Texture Repetition V/I`，学习随机 offset、Voronoi 邻域和 `textureGrad` 为什么要一起出现。
3. 读 `Filtering procedurals`，把过滤问题从图片纹理推进到程序纹理 footprint。
4. 读 `Raymarched Surface Displacement`，确认纹理进入 distance 后会改变命中、法线、AO 和阴影。
5. 读 `Extruded Video Image` 与 `Tissue`，比较“视频高度挤出”和“2D 纹理层扫描伪体积”的差异。
6. 读 `Reprojection II`，学习 cubemap 作为环境图、投影材质和模糊反射三种职责。
7. 读 `Asteroid Debris`、`Geometric Cellular Surfaces`、`Copper / Flesh`，把 cubemap 从背景图升级成可读写的体数据缓存。
8. 读 `STARRY NIGHT`，理解生成 atlas 与最终体积云之间的 pass 健康检查关系。
9. 最后读 `Matrix Rain Shader`、`Ascii Art`、`Load Custom Textures`、`oilArt`，把视频/音频/外部资源统一纳入 manifest 和预览诊断。

### 容易混淆的边界

- 纹理采样问题、材质去重复问题和资源归档问题是三件事：画面像“贴图效果”不代表学习重点相同。
- Cubemap 可以是 skybox、反射环境、重投影材质、GI/体数据缓存或初始化数据库；必须看它在哪个函数里被读写。
- 视频输入可以是最终内容、亮度 mask、几何高度、字符化源图或预览健康检查对象。
- 纹理进入 normal map 只改 shading；纹理进入 distance/height 会改变几何命中和遮蔽。
- 伪体积层扫描和真实体积积分要分开讲：前者找阈值层，后者累积密度、透射和散射。
- “完整可预览”只说明 pass 类型能跑，不保证自定义 Dropbox/NASA/video/musicstream 资源已归档。
- 资源许可、源码许可、输入资产许可和输出图像许可要分开记录；restricted 案例只做学习分析。
- 媒体 shader 的首帧截图经常不可信。视频要看当前帧，musicstream 要看 packet/warm-up，多 pass atlas 要看初始化状态。

### 前端与 AI 索引建议

- 每个 shader 详情页增加 channel manifest：channel、类型、来源、用途、是否必需、授权、本地路径、fallback 和预览状态。
- 对采样类案例提供 sampling lab：LOD、导数、footprint、采样次数、去重复 offset 和左右分屏。
- 对几何类案例提供 signal-to-geometry 面板：原图/视频、灰度高度、distance/height 写入位置、法线/AO/阴影影响。
- 对 cubemap/atlas 类案例提供 volume layout viewer：face、slice、tile、RGBA channel、3D 坐标反查、初始化标记和插值误差。
- 对视频/音频类案例提供 media health panel：原始帧、luminance/mask、FFT/waveform/musicstream packet、warm-up 帧和失败原因。
- AI 检索要先问“资源在这里承担什么角色”：颜色纹理、几何信号、环境重投影、体数据缓存、媒体 mask、数据流或缺资源风险。不同角色返回的改写路径完全不同。

## 簇 1：纹理采样、过滤、LOD 与去重复

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何让同一张小纹理在放大、缩小、远近透视和大面积平铺时更稳定、更少重复、更少闪烁。 |
| 最小案例 | `Texture - Better Filtering` |
| 标准案例 | `Texture Repetition I`、`Texture Repetition V` |
| 变体案例 | `Fractal Texturing`、`Filtering procedurals` |
| 边界案例 | 普通噪声叠加或颜色扰动：能遮一点重复，但没有解决导数、mipmap、footprint 和采样成本问题。 |

核心读法：

1. 先确认采样目标：放大低分辨率纹理、远景 minification、程序纹理抗锯齿，还是大面积去平铺。
2. `Texture - Better Filtering` 只改 texel 内小数权重，仍然是单次硬件 bilinear fetch，适合讲“采样坐标本身也能设计”。
3. `Texture Repetition I` 用 Voronoi 3x3 邻域、随机 offset、距离权重和 contrast preserving average 打散 tile 周期。
4. `Texture Repetition V` 用低频随机纹理选两个 offset，再用 `textureGrad` 保留原始导数，让随机偏移不破坏 mipmap。
5. `Fractal Texturing` 用 `log(depth)` 取连续尺度索引，混合三个指数尺度，解决自然纹理远近尺度不连续。
6. `Filtering procedurals` 不是贴图 mipmap，而是用主像素/邻像素射线与切平面求 footprint，只 supersample 程序纹理函数。

常见误解：

- 去重复采样不是程序生成新材质，只是重组已有纹理；强语义图案、文字、方向性木纹仍可能重影或错位。
- `textureGrad` 的价值不是“更高级”，而是在随机 offset、多尺度 UV 和图集采样时保留正确导数。
- 程序纹理也需要过滤；没有贴图 mipmap 不代表可以忽略 footprint。
- 单次 smooth bilinear 不能替代 mipmap、各向异性过滤或 bicubic。

练习路线：

1. 做左右分屏：默认 bilinear、`Texture - Better Filtering`、普通 mip、fractal texturing 四种并排。
2. 写 no-tile 采样函数，显示 cell、随机 offset、权重、`textureGrad` 导数和 contrast preserving 开关。
3. 对草、石头、墙面、砖、文字、UI 图标做适用性矩阵，记录哪些纹理适合去重复。
4. 对程序棋盘和木纹实现 footprint 过滤，对比全屏超采样、只过滤纹理函数和无过滤三种成本。

前端展示建议：

- Texture sampling lab：放大倍率、LOD、导数、footprint、采样次数、左右分屏拖拽线。
- No-tile inspector：3x3 Voronoi 邻域、offset id、权重热力图、`textureGrad` 对照和发灰修正开关。
- 纹理适用性矩阵：自然纹理、规则砖墙、文字/图标、方向性纹理、噪声遮罩。
- 程序纹理 filtering 页：ray differential 示意、采样点分布、primary-ray 限制和成本表。

## 簇 2：纹理进入几何和距离场

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何让图像或视频不只是贴在表面，而是变成高度、位移、挤出体、命中层或伪体积结构。 |
| 最小案例 | `Raymarched Surface Displacement` |
| 标准案例 | `Extruded Video Image` |
| 变体案例 | `Tissue`、`Load Custom Textures` |
| 边界案例 | 普通 normal map 或颜色贴图：只改 shading，不改 raymarch 命中位置、轮廓、AO 和阴影。 |

核心读法：

1. 先问纹理值最终进入哪里：只进颜色、进 normal、进距离函数、进高度场，还是进媒体驱动的状态系统。
2. `Raymarched Surface Displacement` 用 triplanar 采样把纹理红通道加进 SDF 距离，命中位置、有限差分法线、AO 和软阴影都会响应。
3. `Extruded Video Image` 把视频灰度量化为 box extrusion 高度，并在高对比区域自适应细分；它是 media-driven geometry，不是普通视频滤镜。
4. `Tissue` 用 2D 纹理高度阈值沿圆柱坐标扫描 128 层，制造 texture-driven pseudo volume；它不是医学组织模型，也不是真实体积积分。
5. `Load Custom Textures` 的地球示例说明外部贴图还会承担材质通道：地表、云层、夜光、云影、海面高光和大气层互相协作。

常见误解：

- 把纹理加进 SDF 之后，距离函数不再天然保守；位移幅度过大可能漏采样或破面。
- 视频挤出不是从视频生成通用 3D 模型，只是把亮度解释成高度。
- 伪体积切片和真实密度积分不同：一个找阈值命中层，一个沿射线累积密度和透射。
- 自定义纹理的教学价值常在资产绑定、通道语义和缺资源诊断，而不是最终画面本身。

练习路线：

1. 在简单 box/sphere SDF 上加 `BUMP_FACTOR=0/.01/.03/.06/.1`，记录轮廓、AO、shadow 和步进稳定性。
2. 做 triplanar inspector，显示 yz/xz/xy 三平面采样、`abs(normal)` 权重和接缝。
3. 把静态图片或视频帧转灰度高度，先显示 height map，再挤出成柱体，最后加法线、AO、阴影和原图回填。
4. 用同一张灰度纹理做平面、圆柱、螺旋管三种 mapping，比较伪体积空间感来自哪里。

前端展示建议：

- Distance-displacement 对照：只扰动 normal、写入 distance、关闭位移三版并排。
- Video extrusion 面板：原视频、灰度高度、量化层级、自适应细分、柱体命中、最终合成。
- Texture pseudo-volume stepper：层深、阈值命中、圆柱 UV、层数成本、restricted 案例提示。
- Asset checklist：贴图来源、尺寸、授权、绑定通道、缺失 fallback 和当前预览是否完整。

## 簇 3：Cubemap 环境、重投影和 image based rendering

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何让 cubemap 既提供环境反射，又通过代理几何制造近似 3D 视差。 |
| 最小案例 | `Reprojection II` |
| 标准案例 | `Reprojection`、`Reprojection II` |
| 变体案例 | `Fidget Cube`、`Human Document` 中的 IBL/环境相关 pass |
| 边界案例 | 普通 skybox：只按方向取背景，没有把环境图投回几何表面，也没有代理几何误差。 |

核心读法：

1. 区分 cubemap 的两种用法：方向采样环境 vs. 粗几何代理的重投影材质。
2. `Reprojection II` 用 floor、pillar、column、building side 等解析代理几何追踪命中，再把清晰 cubemap 投回表面。
3. 模糊 cubemap 负责反射或环境光近似，清晰 cubemap 负责投影材质；二者目的不同。
4. 代理几何越贴合原环境图，视差越可信；偏差会表现为拉伸、裂缝、错位和视差反转。
5. 网格 debug 是重投影 shader 的核心学习工具，因为失败模式必须显性暴露。

常见误解：

- Cubemap 重投影不是自动 3D 重建、NeRF 或 photogrammetry。
- 代理几何通常为特定环境图手调，换图之后可能整体失效。
- 反射 cubemap 不等于 PBR 完整 IBL；许多 shader 只是做视觉近似。

练习路线：

1. 先把 cubemap 当 skybox 直接显示，确认方向、光照和相机初始朝向。
2. 用 debug 色显示 floor、pillar、column、building side 的解析命中和法线。
3. 把命中点投回 cubemap，逐项调代理几何，让柱子、地面、墙面与原图对齐。
4. 添加模糊环境反射、网格 overlay 和代理复杂度对照，记录穿帮模式。

前端展示建议：

- Reprojection layer viewer：skybox、代理几何、投影材质、模糊反射、最终合成。
- Proxy geometry toggles：floor、pillar、column、building side、back building 分层开关。
- Error gallery：拉伸、裂缝、错位、视差反转、相机移动穿帮。
- Cubemap dependency badge 和授权提示。

## 簇 4：Cubemap/atlas 作为伪 3D texture 和体数据缓存

| 字段 | 内容 |
|---|---|
| 学习问题 | Shadertoy 里没有通用可写 3D texture 时，如何把 3D 距离场、体素场或昂贵程序场打包进 cubemap/2D atlas。 |
| 最小案例 | `Asteroid Debris` 的单通道体场读取实验 |
| 标准案例 | `Asteroid Debris`、`Geometric Cellular Surfaces` |
| 变体案例 | `Copper / Flesh`、`Voxel Cone Tracing`、`Human Document` 的数据纹理思路 |
| 边界案例 | 常规 volume raymarch：每步实时计算密度，不涉及预计算 atlas、通道打包和初始化标记。 |

核心读法：

1. 先读数据布局，不要先看最终画面：3D 坐标、Z slice、tile 行列、face、RGBA 通道和分辨率标记。
2. `Asteroid Debris` 把 100^3 体数据按 Z 切片铺到 1024^2 cubemap face，RGB 三通道存三套距离/密度场。
3. `Geometric Cellular Surfaces` 把 160^3 cellular isovalue 打包进 cubemap，RGBA 四通道存 x 方向相邻体素，并手写 8 角插值。
4. `Copper / Flesh` 把程序 SDF 头部烘成 cubemap 体缓存，再在 Image pass 中读取、位移、重算法线和材质。
5. 这类 shader 的 bug 常来自 pass 初始化、face 协议、坐标映射和上一帧复用，而不是最终 raymarch 公式。

常见误解：

- Cubemap 在这里不是环境贴图，而是伪体数据数据库。
- packed volume 的细节上限由体素分辨率、通道打包和插值方式决定，不能等同于高精度实时 SDF。
- 初始化 pass 读空或 face 映射不一致时，预览失败不能说明算法思路无效。
- 把昂贵场预计算到 texture 后，成本从公式计算转移到内存读取、插值和 pass 状态管理。

练习路线：

1. 从 16^3 球形 field 开始，写入 2D atlas，显示 3D 坐标、slice、UV 和误差图。
2. 加 RGBA 四通道打包，验证 channel 选择、边界 clamp、face seam 和三线性插值。
3. 做初始化标记和 reset 逻辑，显示当前 frame 是否完成 cubemap baking。
4. 把 packed field 用于一个最小 isosurface raymarch，再逐层加入材质、bump、AO 和 glow。

前端展示建议：

- Cubemap volume layout diagram：face、slice、tile、channel、3D 坐标反查。
- Atlas sampler debugger：输入 3D 点，输出 8 邻域 texel、权重、插值结果和误差。
- Cube pass 初始化审计：alpha 标记、三通道缩略图、上一帧复用状态。
- Data layer vs shading layer 分屏：体场、通道组合、路径切削、材质和后处理。

## 簇 5：视频、webcam、musicstream 与媒体作为信号

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何把视频、摄像头或音频流当作亮度 mask、几何高度、数据包或图像重建来源，而不是简单播放媒体。 |
| 最小案例 | `Matrix Rain Shader` |
| 标准案例 | `Extruded Video Image`、`oilArt` |
| 变体案例 | webcam/mic 输入教程、音频交互簇中的 `Input - Sound`、`Sound - Always With Me` |
| 边界案例 | 普通音乐可视化：只读取 FFT 改颜色或位移，没有媒体数据解码、视频 mask 或跨 pass 重建。 |

核心读法：

1. 先确认媒体输入的语义：亮度 mask、height map、音频 FFT、waveform、musicstream packet、webcam 图像还是 mic 实时输入。
2. `Matrix Rain Shader` 用视频亮度调制绿色代码雨，视频提供人物轮廓，字符雨本身由列相位和伪字形 hash 生成。
3. `Extruded Video Image` 把视频灰度变为 SDF 柱体高度，媒体输入影响几何，不只是最终颜色。
4. `oilArt` 把两路 `musicstream` 当低带宽数据通道，解码 packet、DCT/IDCT、缺块补全和 oilify 后处理；它不是普通油画滤镜。
5. `music/musicstream/mic` 是否可展示，取决于本地查看器是否能提供波形/FFT/时间推进/长帧 warm-up，而不是单纯 shader 代码能否编译。

常见误解：

- video shader 黑屏往往先查输入帧、画幅适配和 CORS/归档，不要直接判定渲染算法坏了。
- musicstream 与 music 可视化不同：前者可能承载外部音频流和数据，缺资源时无法恢复最终画面。
- 媒体驱动 shader 的截图通常不是充分证据；需要运行时间、输入状态和中间 buffer。
- webcam/mic 带有权限和运行时依赖，知识库应同时记录可学习机制和本地预览边界。

练习路线：

1. 为每个媒体 shader 先做输入诊断页：原视频/音频波形/FFT/亮度/mask 是否有效。
2. 把 Matrix rain 拆成列相位、伪字符、尾迹强度、视频亮度四层，再恢复最终合成。
3. 对 `Extruded Video Image` 先用静态图片替代视频，验证高度和柱体，再接视频帧。
4. 对 `oilArt` 只看解码状态：sample rate、packet locator、block alpha、IDCT 重建、oilify 前后。

前端展示建议：

- Runtime media status：每个 channel 的类型、绑定资源、是否播放、当前时间、是否 fallback。
- Video mask lab：原视频、luminance、纯效果、media-driven 合成四联视图。
- Musicstream decode panel：packet、block coverage、A/B decoder 误差、warm-up 帧数和失败原因。
- 权限/资源提示：mic/webcam 需要用户授权；musicstream 需要可访问音频；长帧积累不能用单帧截图评价。

## 簇 6：资源依赖、授权和本地可复现边界

| 字段 | 内容 |
|---|---|
| 学习问题 | 当 shader 依赖外部 texture、cubemap、video、volume、musicstream 或受限许可时，知识库如何保证人能学、AI 能检索、本地预览能解释失败原因。 |
| 最小案例 | `Load Custom Textures` |
| 标准案例 | `Texture Repetition I`、`Reprojection II`、`Tissue`、`oilArt` |
| 变体案例 | 自定义字体图集、NASA 地球贴图、SoundCloud 音频流、预计算 cubemap face |
| 边界案例 | 完全程序生成 shader：资源缺失不会影响画面主体，但仍可能有授权和源码复用限制。 |

核心读法：

1. 对每个外部资源记录：类型、channel、来源、尺寸、授权、本地路径、fallback、是否影响最终视觉。
2. `Load Custom Textures` 是资产流程案例：源码注释要求手动挂 Earth/cloud/night-light 三张贴图，metadata 缺输入时本地蓝球不是完整效果。
3. `Reprojection II` 依赖清晰/模糊 cubemap 和对应代理几何，换图或缺图会改变整个空间。
4. `Tissue` 是受限许可学习案例，只记录机制分析和链接，不把源码抽成可复用库。
5. `oilArt` 的主要资产是两路 `musicstream`，缺音频和 warm-up 时只能看到纸色/噪声态。

常见误解：

- “完整可预览”只说明当前运行器能执行 pass 类型，不等于所有自定义资源都已归档。
- 缺资源 fallback 不是失败噪声；它应该告诉学习者缺哪种资源、为什么影响画面、仍能学到什么。
- 资源许可、源码许可和最终图像许可可能不同，不能混成一个标签。
- AI 检索需要知道运行风险：用户问“给我这个效果”时，应同时返回可复现资源路径和替代方案。

练习路线：

1. 给一个外部资源 shader 写 asset manifest：channel、type、source、license、local path、fallback、preview status。
2. 做缺资源四联图：无输入、只绑定部分输入、完整输入、替代程序 fallback。
3. 为受限许可案例写“学习笔记可用、源码不可复用、图像不可再分发”的明确边界。
4. 把资源依赖转成 AI 检索 chunk：效果需求、必要资源、可替代资源、改写风险和本地预览步骤。

前端展示建议：

- Asset manifest card：每个 channel 的资源语义、绑定状态、授权和本地路径。
- Missing-media warning：显示缺失输入、影响层级、可学习部分和下一步补资源建议。
- License boundary badge：MIT/CC/restricted/unknown 分开显示，并区分源码、输入资产和输出图像。
- AI query helper：用户要求改写时返回“需要哪些资源、能否程序替代、预览是否可靠”。

## 推荐阅读顺序

1. `Texture - Better Filtering`：先理解单次采样权重和 texel 小数坐标。
2. `Texture Repetition V` 和 `Texture Repetition I`：再学 no-tile、随机 offset、`textureGrad` 和对比度保持。
3. `Fractal Texturing` 与 `Filtering procedurals`：补 LOD、footprint 和程序纹理过滤。
4. `Raymarched Surface Displacement`：看纹理如何进入 SDF 距离场。
5. `Extruded Video Image` 和 `Tissue`：比较视频高度挤出与纹理切片伪体积。
6. `Reprojection II`：学习 cubemap 作为环境图和 IBR 材质。
7. `Asteroid Debris`、`Geometric Cellular Surfaces`、`Copper / Flesh`：学习 cubemap/atlas 作为体数据缓存。
8. `Matrix Rain Shader`、`oilArt`、`Load Custom Textures`：学习媒体信号、数据通道和资源复现边界。

## 和其他技术簇的关系

- 和 [体素、DDA、网格遍历与离散空间](voxel-grid.md) 的交叉点是 packed volume、cubemap 体缓存和体素场读取。
- 和 [多 Pass、反馈 Buffer 与时间累积](multipass-feedback.md) 的交叉点是 Cube pass 初始化、上一帧复用、音频/视频解码 buffer 和状态积累。
- 和 [音频与交互](audio-interaction.md) 的交叉点是 FFT/waveform、musicstream 数据通道、mic/webcam 权限和输入诊断。
- 和 [反射、折射、Fresnel 与透明材质](reflection-refraction.md) 的交叉点是 cubemap 反射、IBL、环境近似和透明材质的背景采样。
- 和 [Hash、噪声、fBM 与域扭曲](noise-fbm-domain-warp.md) 的交叉点是 no-tile cell hash、程序纹理、Voronoi field、domain-warp displacement。
