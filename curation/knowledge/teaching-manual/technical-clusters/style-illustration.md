# 技术簇：风格化插画、海报、笔触与非真实感渲染

[返回技术簇目录](README.md)

对应章节：[风格化插画、海报、笔触与非真实感渲染](../06-composition/01-style-illustration.md)

风格化 shader 不能只按“好看”“像插画”归类。学习时要先判断风格来自哪里：是平面图形层、有限色板、纸张媒介、笔刷路径、G-buffer 轮廓、固定相机作弊，还是 CRT/像素/年代滤镜。很多强风格画面并不依赖复杂几何，而依赖清楚的构图符号、遮挡顺序、线条来源和后期语法。

读这一簇时，先拆三层：

1. 图像组织：背景、中景、主体、前景、装饰、暗角如何分层。
2. 风格语法：色板、线宽、纸感、颗粒、扫描线、笔触方向和色阶如何统一。
3. 技术来源：2D SDF、raymarch G-buffer、视频梯度、buffer 重采样、alpha plane、progressive rendering 具体承担什么。

## 风格化学习判别地图

风格化案例最容易误读成“这个画面好看，所以归一类”。真正适合学习的第一步，是先判断风格来源。`Cyber Fuji 2020` 的风格来自平面符号和有限色板；`Ohanami Stipple` 来自 buffer-to-paint 重采样；`Noise Contour` 来自 normal/depth G-buffer；`Pixel Art Aesthetics` 来自低分辨率语义 buffer 和像素美术规则；`Waterfall` 则来自固定视角程序插画与渐进采样。来源不同，练习入口也不同。

| 学习分支 | 先读案例 | 风格来源 | 容易误读 | 练习入口 |
|---|---|---|---|---|
| 平面海报与 2D 分层插画 | [Cyber Fuji 2020](../../../deep-generated/shaders/Wt33Wf-Cyber_Fuji_2020.md)、[up in the cloud sea](../../../deep-generated/shaders/Ndc3zl-up_in_the_cloud_sea.md)、[Painting with Code Demo](../../../deep-generated/shaders/dtSfzR-Painting_with_Code_Demo.md) | 屏幕空间图层、有限色板、符号剪影、远中近遮挡和 2D parallax。 | 有云/山/花就当自然模拟；有透视网格就当 3D 地面。 | 先画 layer stack：背景、主体、前景、暗角和每层色板。 |
| 纸雕、灯箱与 2.5D 舞台 | [Paper-cut Light Box](../../../deep-generated/shaders/tsfGW4-Paper-cut_Light_Box.md)、[Paper scroll](../../../deep-generated/shaders/WtjGRc-Paper_scroll.md) | 多张 alpha mask 放在不同深度，配合盒体、背光、打包通道和小幅视差。 | 视觉像 3D 就当真实森林/真实空间；忽略 layer packing 和侧视角边界。 | 先显示 mask atlas、layer depth、buffer/channel 映射和正视/侧视对照。 |
| 2D SDF 矢量角色与图标 | [Power (Chainsaw Man)](../../../deep-generated/shaders/cljGR3-Power_Chainsaw_Man_.md)、[Windows 95](../../../deep-generated/shaders/XstXR2-Windows_95.md) | Common 工具箱、局部坐标、fill/stroke/mask、Bezier 局部重复和图层合成。 | 把角色 fan art 当可复用素材；把图标 shader 当低级图形。 | 先做 toolbox atlas，再按绘制顺序开关 fill、stroke、mask 和 alpha。 |
| 程序笔刷、点描、水彩与纸面 | [Brush Experiment 2](../../../deep-generated/shaders/lt23D3-Brush_Experiment_2.md)、[Ohanami Stipple](../../../deep-generated/shaders/4tVcWR-Ohanami_Stipple.md)、[watercolor](../../../deep-generated/shaders/ltyGRV-watercolor.md) | 距离到 stroke 与路径进度、源 buffer 重采样、视频梯度方向、纸纹、颗粒和媒介层。 | 加一层 noise 就叫笔刷；把点描当随机撒点；把水彩当物理水流。 | 拆 source/geometry、采样轨迹、媒介层和最终纸面合成。 |
| 3D/SDF 到 NPR 轮廓和墨色 | [Hand-drawn Sketch](../../../deep-generated/shaders/MsSGD1-Hand-drawn_Sketch.md)、[Noise Contour](../../../deep-generated/shaders/MscSzf-Noise_Contour.md)、[[SH18] Ink Drawing](../../../deep-generated/shaders/MltcDB-_SH18_Ink_Drawing.md) | raymarch edge、normal/depth G-buffer edge、几何阶段墨色权重、排线和纸面扰动。 | 把 NPR 当最终 Sobel；忽略几何信号和风格信息前置。 | 并排显示 raymarch edge、normal/depth edge、color edge 和 inkWeight。 |
| 复古屏幕、像素风与显示管线 | [80's raymarching](../../../deep-generated/shaders/lsVSRt-80_s_raymarching.md)、[Pixel Art Aesthetics](../../../deep-generated/shaders/tt3yR2-Pixel_Art_Aesthetics.md)、[Meta CRT](../../../deep-generated/shaders/4dlyWX-Meta_CRT.md) | 逻辑低分辨率、调色板、Bayer 抖动、CRT 子像素/扫描线、屏幕曲面和后期镜头。 | 以为像素风就是降分辨率；以为 CRT 就是一层 scanline；把弱 music 输入当音频可视化。 | 分成几何/内容 buffer、美术映射、显示器后处理三层。 |
| 固定视角程序插画与渐进出片 | [Waterfall - Procedural GFX](../../../deep-generated/shaders/ts2cWD-Waterfall_-_Procedural_GFX.md)、[Red Crash - Procedural GFX](../../../deep-generated/shaders/ssBGRG-Red_Crash_-_Procedural_GFX.md) | 固定构图、SDF 模块、视角作弊、progressive tile accumulation、版画/海报笔触。 | 当自然瀑布或普通 3D 场景；忽略相机轻移会露馅；把未收敛预览当失败。 | 先固定相机和目标构图，再做模块开关、sample 收敛和破坏测试。 |

横向判断时先问四个问题：

1. 风格是否能离开原图层顺序。如果不能，优先按海报/插画 layer stack 读。
2. 风格是否依赖中间 buffer。如果是，先看 Buffer A 原图、G-buffer、mask atlas 或低分辨率语义图。
3. 风格线索来自几何还是图像。如果来自 normal/depth、raymarch edge 或 inkWeight，就不要把它简化成最终滤镜。
4. 风格是否包含授权、致敬或训练边界。fan art、受限源码、电影/游戏致敬和强作者表达案例只学习方法，不把造型当素材库。

## 学习顺序

1. 从 `Cyber Fuji 2020` 和 `up in the cloud sea` 进入，先理解平面海报和 2D parallax。
2. 再读 `Painting with Code Demo`，学习画布式从背景到前景逐层覆盖。
3. 读 `Power (Chainsaw Man)`，理解 2D SDF 如何像矢量插画工具箱。
4. 读 `Brush Experiment 2`、`Ohanami Stipple`、`watercolor`，把“笔触”和“媒介”拆成距离、路径进度、源图重采样和纸纹合成。
5. 读 `Hand-drawn Sketch`、`Noise Contour`、`[SH18] Ink Drawing`，理解 3D/SDF 场景如何转成 NPR 线稿、排线和墨色块。
6. 最后读 `Paper-cut Light Box` 和 `Waterfall - Procedural GFX`，把它们当作 2.5D/固定视角程序插画工程案例。

## 簇 1：2D 分层插画、海报构图与有限色板

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何不用 3D 场景，只用屏幕空间形状、色块、层级和固定构图做出完整海报。 |
| 最小案例 | [`Cyber Fuji 2020`](../../../deep-generated/shaders/Wt33Wf-Cyber_Fuji_2020.md)、`Windows 95` |
| 标准案例 | [`Painting with Code Demo`](../../../deep-generated/shaders/dtSfzR-Painting_with_Code_Demo.md)、[`up in the cloud sea`](../../../deep-generated/shaders/Ndc3zl-up_in_the_cloud_sea.md) |
| 变体案例 | `Paper scroll`、`Toon Cloud`、`Creepy Mountains`、`Industry` |
| 边界案例 | 有自然题材不等于自然模拟。`up in the cloud sea` 是 2D 云海插画，不是体积云；`Cyber Fuji 2020` 是 2D SDF 海报，不是地形渲染。 |

核心读法：

1. 先列画面语义层。`Cyber Fuji 2020` 是网格、条纹太阳、富士山、雪顶、云线、深蓝背景；`up in the cloud sea` 是远景云层、桥/列车剪影、前景雾。
2. 再看每层的最小图形来源：圆盘、梯形、线段、box、fBM 高度轮廓、`fract` 重复和 `smoothstep` 遮罩。
3. 看色板是否有限。Synthwave 依赖黑蓝、粉紫、白色和 glow；云海依赖橙红色阶和白雾；向日葵插画依赖天空、远山和花田分区。
4. 最后看运动是否服务构图。网格流动、太阳条纹、云层错速、前景雾柔化都应该强化层次，而不是制造随机动效。

常见误解：

- 平面海报不是“低级 3D”，它有自己的图层、色板和符号语法。
- fBM 云轮廓按阈值分色，不等于体积散射。
- 透视网格可以用屏幕坐标反比变换做出来，不一定需要真实地面模型。
- 强风格画面常常先设计符号层，再写 shader，而不是从物理公式自然长出来。

练习路线：

1. 用 4 到 5 种颜色做一张无噪声海报：背景、主体、前景、装饰分层清楚。
2. 加透视网格、条纹太阳或云层阈值，做一个可控符号层。
3. 为每层增加开关和 alpha 输出，检查遮挡顺序。
4. 替换题材：把富士山换成城市天际线，把列车换成灯塔或飞船，保留构图结构。
5. 做三版色板迁移：日落暖色、夜晚冷色、复古霓虹。

前端展示建议：

- Layer stack scrubber：逐层显示背景、主体、前景、暗角和最终色。
- Palette editor：限制色板数量，显示每层使用颜色。
- Symbol toggles：网格、太阳、山、云、桥、列车、前景雾独立开关。
- Parallax speed slider：展示 2D 层级速度差如何制造纵深。

## 簇 2：纸雕、剪贴、2.5D alpha plane 与舞台空间

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何用多张 2D mask 放在不同深度，形成纸雕、灯箱、皮影或舞台布景式空间。 |
| 最小案例 | `Paper scroll`、`Just snow` 的 2D 视差层 |
| 标准案例 | [`Paper-cut Light Box`](../../../deep-generated/shaders/tsfGW4-Paper-cut_Light_Box.md) |
| 变体案例 | `Noise Holes`、剪贴纸片、层级云、屏幕空间粒子雪 |
| 边界案例 | 单张剪影后处理不等于 2.5D 纸雕。必须能看到多层 mask、深度分离、遮挡和视差。 |

核心读法：

1. 先确认每张纸片是什么：二值/灰度 mask、树、草、边框、月亮、前景框，还是随机粒子层。
2. 再看 mask 如何打包。`Paper-cut Light Box` 用 Buffer B/C/D 各打包 4 层，总共恢复 12 层纸片。
3. 再看 Image pass 如何制造空间。重点是 parallelogram plane 求交、layer index、alpha 混合、暖色背光和盒体边框。
4. 最后看视角边界。小幅相机移动能增强真实视差，侧视角过大则暴露平面层。

常见误解：

- 视觉上像 3D 不代表有真实 3D 森林。纸雕空间本质是 2.5D alpha planes。
- 多 buffer 不只是渲染拆分，也可能是为了承载很多 layer mask 和缓存昂贵图案。
- 纸张质感主要来自分层、暖色背光、边框遮挡和颗粒，不是物理纸张散射。

练习路线：

1. 做 4 层黑白剪影：远山、树、草、前景框。
2. 把每层放到不同深度的平面上，做 ray-plane intersection。
3. 增加背光、纸张颜色、层间阴影和暗角。
4. 把 4 层扩展成 8 或 12 层，并尝试打包进 RGBA。
5. 做视角破坏测试，记录可用相机范围。

前端展示建议：

- Layer mask atlas：显示每层原始 mask、打包通道和解包结果。
- 2.5D box view：显示每张 alpha plane 的深度位置。
- Camera parallax comparison：正视、小角度、侧视露馅三种状态。
- Packing debugger：layer index 到 buffer/channel 的映射表。

## 簇 3：2D SDF 矢量插画、角色肖像与图标动效

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何用 2D SDF、Bezier、描边和图层合成，把 shader 写成矢量插画工具。 |
| 最小案例 | `Windows 95`、`Toon Cloud` |
| 标准案例 | [`Power (Chainsaw Man)`](../../../deep-generated/shaders/cljGR3-Power_Chainsaw_Man_.md) |
| 变体案例 | `KITTIES!!`、`Shadertext proportional spacing`、logo/motion graphic 类 shader |
| 边界案例 | 角色 fan art 有学习价值，但不能直接当通用可复用素材。应学习工具箱和图层流程，而不是搬运 IP 形象。 |

核心读法：

1. 先读 Common 工具箱：circle、box、capsule、Bezier、hook、stroke、mask、alpha blend。
2. 再读图层顺序。角色通常按背景、身体、后发、脸、嘴、牙齿、前发、液滴、噪声抖动绘制。
3. 看描边如何来自同一个距离场。fill 区和 stroke 区分开着色，黑描边不是后期粗暴膨胀。
4. 重点读曲线局部坐标。`Power` 中嘴部沿 Bezier 唇线重复三角牙齿，是“曲线上重复图形”的高价值技巧。

常见误解：

- 2D SDF 插画不是 pattern shader。复杂度来自图层、遮罩、描边和局部坐标。
- Common pass 的工具箱比最终截图更值得索引，否则用户只会看到一个角色。
- fan art 案例要转成原创练习，保留工具链和流程，替换形象、配色和局部结构。

练习路线：

1. 先用圆、胶囊、Bezier 画一个原创头像轮廓。
2. 给每个图形输出 fill、stroke、mask 三层。
3. 用 Bezier 局部坐标重复牙齿、发丝或装饰。
4. 加少量 fBM 到边缘和背景，让硬边插画不那么机械。
5. 把最终角色替换成原创形象，记录哪些函数可复用。

前端展示建议：

- SDF toolbox atlas：每个 2D primitive 一个最小示意。
- Layer-order timeline：按绘制顺序显示 alpha 和遮挡。
- Fill/stroke/mask split：拆出填充、描边和遮罩。
- Bezier local-coordinate viewer：曲线参数、局部坐标和重复单元。

## 簇 4：程序笔刷、点描、水彩与纸面媒介

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何让 shader 看起来像笔刷、点描、水彩或纸面绘画，而不是干净的数字边缘。 |
| 最小案例 | [`Brush Experiment 2`](../../../deep-generated/shaders/lt23D3-Brush_Experiment_2.md) |
| 标准案例 | [`Ohanami Stipple`](../../../deep-generated/shaders/4tVcWR-Ohanami_Stipple.md)、[`watercolor`](../../../deep-generated/shaders/ltyGRV-watercolor.md) |
| 变体案例 | `ballpoint sketch`、`notebook drawings`、`Brush Experiment 3` |
| 边界案例 | 加一层 noise 不等于笔刷媒介。要能解释 noise 是纤维、纸面、半调、颜料 wash，还是采样扰动。 |

核心读法：

1. `Brush Experiment 2` 的核心是两个量：像素到 stroke 的距离，以及像素沿 stroke 的路径进度。纤维、干湿、笔锋和渗墨都从这两个量扩展。
2. `Ohanami Stipple` 是 buffer-to-paint：Buffer A 先渲染清晰樱花树语义图，Image pass 再从源图采样颜色和亮度，重绘成大/小圆点、边缘暗化和纸面噪声。
3. `watercolor` 是视频梯度导向滤镜：轮廓沿梯度法线采样，颜色 wash 沿梯度方向扩散，再叠加纸张纹理。
4. `notebook drawings` 是视频到铅笔线稿：多方向梯度采样、随机半调、方格纸和暗角共同构成笔记本风格。

常见误解：

- 笔刷不是只有距离场，还需要路径进度、方向、速度或纸面坐标。
- 绘画后处理需要清晰源图。底图语义混乱，点描或水彩只会放大问题。
- 纸张媒介通常是最后合成层，但它会强烈改变风格判断。
- 视频风格化要看时间稳定性，单帧好看不代表实时播放稳定。

练习路线：

1. 固定一条线段，输出距离场和路径进度。
2. 加高频纤维、中频刷痕、低频墨色和全局纸面 bleed。
3. 用一张清晰底图做 stipple，分别显示大圆点、小圆点和边缘暗化。
4. 用视频帧做梯度方向和法线方向采样，比较素描、水彩两种采样路线。
5. 做媒介层开关：纸纹、颗粒、暗角、半调、暖白底色。

前端展示建议：

- Stroke lab：控制点、距离到 stroke、路径进度、alpha、纤维层。
- Buffer-to-paint split：源图、材质 ID、点描采样、大/小圆点、轮廓。
- Gradient-guided sampling view：梯度方向、梯度法线、采样轨迹、最终 wash。
- Paper media toggles：纸纹、颗粒、暗角、半调逐层开关。

## 簇 5：3D/SDF 场景到 NPR 轮廓、排线、墨色与卡通块面

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何把 3D/SDF 几何信号转成线稿、排线、墨色块、卡通阴影和手绘抖动。 |
| 最小案例 | [`Hand-drawn Sketch`](../../../deep-generated/shaders/MsSGD1-Hand-drawn_Sketch.md) |
| 标准案例 | [`Noise Contour`](../../../deep-generated/shaders/MscSzf-Noise_Contour.md)、[`[SH18] Ink Drawing`](../../../deep-generated/shaders/MltcDB-_SH18_Ink_Drawing.md) |
| 变体案例 | `deadly_halftones`、`ballpoint sketch`、`[SH18] Woman` |
| 边界案例 | 只做颜色 posterize 不等于 NPR。稳定 NPR 通常需要 normal、depth、diffuse、距离趋势或材质权重。 |

核心读法：

1. `Hand-drawn Sketch` 利用 raymarch 过程中的距离趋势记录轮廓，再用屏幕空间正弦排线按 diffuse 控制密度。
2. `Noise Contour` 更接近通用后处理：Buffer A 输出 normal/depth/diffuse，Buffer B 做边缘检测，Image pass 加噪声扰动、线条断裂和块面明暗。
3. `[SH18] Ink Drawing` 证明风格化不只是最终滤镜。`distScene` 在几何阶段输出 `colorVariation` 墨色权重，头发、眉眼、睫毛从 SDF 内部就被标成墨色区域。
4. 对比三种轮廓来源：raymarch 内部 edge、normal/depth G-buffer edge、几何阶段材质/墨色权重。

常见误解：

- 手绘线条不是简单 Sobel。不同项目会从 SDF 距离趋势、G-buffer 差异或手工材质权重取得线索。
- NPR 需要稳定底层几何信号。没有 normal/depth/材质权重时，纯颜色边缘很容易误判。
- `[SH18] Ink Drawing` 可迁移的是风格信息前置，不是具体女性头像参数。
- 排线是屏幕空间画法，极端缩放和视角下不等同于真实铅笔方向场。

练习路线：

1. 给一个 SDF 静物输出 diffuse、normal、depth 和 raymarch edge。
2. 用 diffuse 阈值控制两组斜向排线密度。
3. 做 normal-only、depth-only、normal+depth、color-only 四种边缘检测对照。
4. 给距离函数增加一个 `inkWeight` 输出，让几何局部决定墨色。
5. 把线稿、块面阴影、纸纹、噪声抖动和最终调色逐层显示。

前端展示建议：

- G-buffer tabs：normal、depth、diffuse、材质/墨色权重。
- Edge-source compare：raymarch edge、normal/depth edge、color edge、inkWeight。
- Hatching debugger：方向、频率、阈值、diffuse 映射。
- NPR layer peel：灰模、轮廓、排线、墨色、纸纹、高光、最终图。

## 簇 6：复古屏幕、像素风、CRT/VHS 与年代语法

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何用分辨率、色板、扫描线、RGB shift、网格、低帧率和 postprocess 建立特定年代风格。 |
| 最小案例 | `Gameboy`、`Windows 95`、`FixingPixelArt` |
| 标准案例 | [`80's raymarching`](../../../deep-generated/shaders/lsVSRt-80_s_raymarching.md)、`Cyber Fuji 2020` |
| 变体案例 | `Meta CRT`、`GM Shaders: CRT`、`pixelScreen`、`Matrix Rain Shader` |
| 边界案例 | 有 music input 不代表音频可视化。`80's raymarching` 的 music 影响很弱，核心仍是 synthwave 场景和 CRT 后处理。 |

核心读法：

1. 先抽风格语法：synthwave 是低机位网格、粉色太阳、蓝紫雾、霓虹线和 CRT；Gameboy 是低分辨率、有限绿阶和像素网格。
2. 再分清主场景和后处理。`80's raymarching` 的 Buffer A 是干净网格日落，Image pass 的 RGB shift、扫描线和噪声才形成旧屏幕质感。
3. 看分辨率策略。像素风和 CRT 不是简单模糊，而是采样格、线宽、子像素、扫描线和调色共同作用。
4. 如果有音频、视频或外部纹理，读源码确认它们是主驱动还是轻微氛围输入。

常见误解：

- CRT/VHS 风格不应和主几何混在一起调。后处理独立，才容易替换成干净输出、像素化或扫描线版本。
- 年代风格的关键常在限制：色数少、分辨率低、运动规则简单、符号高度固定。
- 复古画面不一定是低技术，很多细节在采样、抗锯齿、线宽和色彩管理。

练习路线：

1. 在同一主场景上做干净输出、CRT、VHS、像素化、Gameboy 五种后处理。
2. 分别开关 RGB shift、扫描线、噪声、暗角、bloom、子像素偏移。
3. 限制色板到 4 色、8 色、16 色，观察主体是否仍可读。
4. 做弱音频输入显示：采样值、实际影响强度、有无 fallback。

前端展示建议：

- Style grammar cards：每种年代风格的关键限制和符号。
- Buffer A/Image split：主场景与后处理对照。
- CRT layer toggles：RGB shift、scanline、noise、vignette、subpixel。
- Palette/resolution simulator：色板数量、像素格、采样缩放。

## 簇 7：固定视角程序插画、版画笔触与渐进渲染

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何为了目标画面固定镜头、手工组织 SDF 模块、用渐进采样和笔触把复杂场景变成程序插画。 |
| 最小案例 | `Giant Ventifacts Of Calientis V` 等固定构图插画 |
| 标准案例 | [`Waterfall - Procedural GFX`](../../../deep-generated/shaders/ts2cWD-Waterfall_-_Procedural_GFX.md) |
| 变体案例 | Escher/版画/4k intro 风格、固定镜头建筑插画、程序场景海报 |
| 边界案例 | 这种作品不是自由相机 3D 场景。相机稍动就可能暴露不可能几何和裁切作弊。 |

核心读法：

1. 先看目标构图，而不是先看单个 SDF。`Waterfall` 服务的是 Escher 风格固定视角图像。
2. 再看模块：水渠、房屋、水车、瀑布、阶梯、前景、背景如何分别写成 SDF 并在 `map` 中组合。
3. 看“作弊”方式：旋转/复制/裁切让水渠在固定视角下形成不可能循环。
4. 看渐进渲染。Buffer A 分 tile 自反馈累积采样，Image pass 只做平均显示。
5. 看版画质感。连续照明值被多方向噪声 stroke 转成黑白/棕褐线稿。

常见误解：

- 固定视角程序插画和可探索 3D 场景是两种目标。前者可以为画面服务，允许空间作弊。
- 渐进 tile 预览早期有噪声或缺块，不代表 shader 失败。
- “瀑布”只是构图主题，不代表该 shader 应归入水体模拟。

练习路线：

1. 先固定相机，画出构图草图和主要透视关系。
2. 分模块写 SDF：建筑、桥、水、轮、前景、背景。
3. 每个模块输出 debug 色，确认遮挡和视角成立。
4. 加 progressive tile accumulation，记录 1、4、16、64、256 samples 的收敛。
5. 加版画 stroke，比较干净光照和线稿结果。
6. 小幅移动相机，记录空间作弊何时露馅。

前端展示建议：

- Composition storyboard：目标图、模块分区、固定相机说明。
- Module toggles：水渠、房屋、水车、瀑布、阶梯、前后景。
- Progressive render timeline：样本数和 tile 收敛过程。
- Fixed-camera break test：轻微移动相机显示不可能几何露馅。

## 和其他技术簇的关系

- 和 [后处理/景深/CRT](postprocess-color.md) 的区别：后处理簇关注通用屏幕处理公式；本簇关注这些处理如何服务明确风格和完整作品语法。
- 和 [SDF 基元与组合](sdf-composition.md) 的区别：SDF 簇关注距离函数和几何命中；本簇关注 SDF 如何变成插画图层、角色描边、NPR 墨色或固定视角构图。
- 和 [纹理/Cubemap/媒体](texture-media.md) 的区别：媒体簇关注外部输入采样契约；本簇关注视频/纸纹/噪声如何被组织成水彩、笔记本、纸面和年代媒介。
- 和后续大型场景组织的关系：大型场景更关注模块化、材质 ID、镜头和工程结构；本簇先关注“风格语言如何成立”。

## 总体前端入口建议

风格化章节的前端最好做成“分层实验台”，而不是只显示最终截图：

- 图层剥离：背景、主体、前景、后处理、纸纹、暗角。
- 风格来源标签：平面海报、纸雕、矢量插画、笔刷媒介、NPR、复古屏幕、固定视角插画。
- 中间量：mask、distance、path progress、normal/depth、edge、inkWeight、gradient direction、palette index。
- 对照视图：干净底图 vs 风格化结果，低噪声 vs 完整媒介，Buffer A vs Image pass。
- 改写入口：换色板、换主体剪影、换纸纹、换描边来源、换 CRT 后处理。
