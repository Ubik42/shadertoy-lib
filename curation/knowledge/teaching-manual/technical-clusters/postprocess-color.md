# 技术簇：Bloom、景深、运动模糊与风格化后期

[返回技术簇目录](README.md)

对应章节：[Bloom、景深、运动模糊、色调映射与风格化后期](../03-material/05-postprocess-color.md)

后处理不要只按画面名字学习。真正需要区分的是：输入来自哪里、采样沿什么方向扩散、是否需要额外 buffer、是否依赖深度/速度/亮度/遮挡 mask，以及最后是否在线性空间和显示空间之间正确转换。这个章节里的 shader 可以拆成六条主线：亮度扩散、景深 blur、运动时间积分、色彩量化、屏幕材质、径向光束。

## 后处理学习判别地图

后处理的第一问题不是“画面变亮/变糊/变复古了吗”，而是这个效果读取什么输入、沿什么方向采样、需要什么中间通道。解析 glow、屏幕 bloom、景深、运动模糊、dither、CRT、VCR、god rays、lens flare 可能都发生在最终画面之后，但它们的数据需求完全不同。先按输入和采样结构判断，再进入具体簇。

| 学习分支 | 先问的问题 | 代表案例 | 核心差异 | 适合学到什么 |
|---|---|---|---|---|
| 解析 glow / 发光公式 | 光晕是否每个像素直接按距离、半径和衰减公式算出来？ | [GLOW TUTORIAL](../../../deep-generated/shaders/3s3GDn-GLOW_TUTORIAL.md)、[glow shader test 2](../../../deep-generated/shaders/4dSfDK-glow_shader_test_2.md) | 没有亮部提取、邻域 blur 或多尺度 pass；它是距离场亮度函数，不是 bloom。 | aspect 修正、`radius/distance` 衰减、epsilon、tonemap、multi-source/metaball。 |
| 屏幕 bloom / 多尺度亮度扩散 | 是否先有 HDR/亮部源图，再做 blur 金字塔或 atlas 合成？ | [Buffer pass bloom](../../../deep-generated/shaders/lsBfRc-Buffer_pass_bloom.md)、[Gargantua With HDR Bloom](../../../deep-generated/shaders/lstSRS-Gargantua_With_HDR_Bloom.md) | 发光来自已有画面亮部扩散；关键是 bright source、colorRange/HDR、linear 合成、mip/atlas 和 tonemap。 | Buffer A/B/Image 数据流、bright pass、多尺度 blur、gamma/linear、曝光稳定。 |
| 普通 blur / 大半径滤波 | 是否只是固定核或 mip 辅助滤波，不理解场景深度？ | [One Sample Blur](../../../deep-generated/shaders/MsdGD2-One_Sample_Blur.md)、[Single-pass gaussian blur - fast](../../../deep-generated/shaders/ltScRG-Single-pass_gaussian_blur_-_fast.md)、[Gaussian Blur](../../../deep-generated/shaders/XdfGDH-Gaussian_Blur.md) | 这类关心采样核、权重、mip/LOD 和性能；没有焦平面、速度或遮挡语义。 | bilinear trick、separable/one-pass blur、mip LOD、核权重和边界采样。 |
| 后处理 DOF / defocus blur | 是否用 depth、focus error 或 defocus radius 控制 blur 半径？ | [Three Pass DOF Example](../../../deep-generated/shaders/MsG3Dz-Three_Pass_DOF_Example.md)、[Blurry Spheres](../../../deep-generated/shaders/4scBW8-Blurry_Spheres.md)、[Fractal Explorer DOF](../../../deep-generated/shaders/MdyGRW-Fractal_Explorer_DOF.md) | 景深不是整图模糊；核心是把离焦半径写进 alpha/G-buffer，再用多 pass 或 cone tracing 保护前景。 | defocus alpha、focus distance、aperture、foreground protection、bokeh kernel。 |
| 时间采样 motion blur | 画面是否在快门时间内多次重画场景或积分运动轨迹？ | [Motion Blur Visualization](../../../deep-generated/shaders/XdXXz4-Motion_Blur_Visualization.md)、[Pistons with Motion Blur](../../../deep-generated/shaders/7lsGRf-Pistons_with_Motion_Blur.md) | 重点是 shutter interval 与时间采样；不是把当前帧沿屏幕方向拖开。 | frame quantization、sample count、shutter length、速度/曝光关系。 |
| 解析几何 motion blur | 是否把时间作为求交变量，直接求运动几何覆盖率？ | [Analytical Motionblur 3D](../../../deep-generated/shaders/MdB3Dw-Analytical_Motionblur_3D.md)、[Analytic Motionblur 2D](../../../deep-generated/shaders/MdSGDm-Analytic_Motionblur_2D.md) | 适合球、圆、线段等可解析运动体；轮廓覆盖准，但复杂遮挡/旋转/形变很难套。 | moving intersection、coverage、brute-force 对照、遮挡边界。 |
| Dither、量化和感知混色 | 是否在处理低位深、调色板、色带或颜色插值空间？ | [dithering: Color Banding Removal](../../../deep-generated/shaders/MslGR8-dithering_Color_Banding_Removal.md)、[oklab - optimized color mix](../../../deep-generated/shaders/ttcyRS-oklab_-_optimized_color_mix.md)、[Palette Dithering Test](../../../deep-generated/shaders/MtjGRd-Palette_Dithering_Test.md) | 这类不一定改变几何或光照，而是控制量化误差、噪声频谱和感知色彩路径。 | bit depth、ordered/blue-noise/hash dither、triangular PDF、RGB vs OKLab、palette mapping。 |
| CRT/LCD/像素艺术显示管线 | 是否在模拟显示设备，而不是生成画面内容本身？ | [FixingPixelArt](../../../deep-generated/shaders/XsjSzR-FixingPixelArt.md)、[GM Shaders: CRT](../../../deep-generated/shaders/DtscRf-GM_Shaders_CRT.md)、[Meta CRT](../../../deep-generated/shaders/4dlyWX-Meta_CRT.md) | 低分辨率内容和屏幕设备是两层：采样网格、横向滤波、scanline、RGB mask、warp、vignette。 | emulated resolution、shadow mask、scanline、screen warp、sRGB/linear 和输入授权。 |
| VCR/Glitch/信号破坏 | 是否在模拟视频信号、行同步、色度错位或数字故障？ | [VCR distortion](../../../deep-generated/shaders/ldjGzV-VCR_distortion.md)、[Hex Glitch](../../../deep-generated/shaders/lfscD7-Hex_Glitch.md)、[Glitch transform](../../../deep-generated/shaders/XtyXzW-Glitch_transform.md) | 这类更偏“信号层”而不是显示器结构：行偏移、时间抖动、噪声条、色差、对象遮罩或局部破坏。 | line offset、sync loss、chromatic shift、temporal noise、mask-driven glitch。 |
| Screen-space god rays / radial blur | 是否沿屏幕上光源到像素的方向反复采样遮挡 mask？ | [Simpler dither godrays](../../../deep-generated/shaders/ltsyWl-Simpler_dither_godrays.md)、[Full Scene Radial Blur](../../../deep-generated/shaders/XsKGRW-Full_Scene_Radial_Blur.md)、[Light rays](../../../deep-generated/shaders/lljGDt-Light_rays.md) | 这是 radial blur 后处理，不是真实体积散射；核心是光源位置、occlusion mask、采样步长、decay 和 dither。 | mask -> radial accumulation、Bayer jitter、sample count、bufferless vs cached mask、体积光边界。 |
| Lens flare / 镜头 artifact | 是否在模拟镜头内部 ghost、halo、starburst、aperture 形状，而不是场景光照？ | [Lens Flare Example](../../../deep-generated/shaders/4sX3Rs-Lens_Flare_Example.md)、[Circle & Polygon Lens Flare](../../../deep-generated/shaders/Xlc3D2-Circle_Polygon_Lens_Flare_.md)、[Camera Obsession #1](../../../deep-generated/shaders/MssXDn-Camera_Obsession_1.md) | Lens flare 是镜头工艺/缺陷语言；它可以叠在画面上，但不改变真实光照路径。 | ghost placement、radial streak、aperture polygon、chromatic offset、摄影包装边界。 |
| NPR/描边/局部后处理 | 是否从深度、法线、raymarch 步进历史或对象 mask 中提取边缘？ | [Fast edge detection](../../../deep-generated/shaders/4s2XRd-Fast_edge_detection.md)、[Glitch transform](../../../deep-generated/shaders/XtyXzW-Glitch_transform.md) | 这类通常不是全屏均匀滤镜，而是依赖对象、边缘或几何历史；应和普通 blur/bloom 分开读。 | edge mask、min distance history、object mask、局部故障、NPR outline。 |

推荐学习顺序：

1. 从 `GLOW TUTORIAL` 开始，理解“每像素直接算出来的辉光”与后处理 bloom 的区别。
2. 读 `Buffer pass bloom`，把 HDR 源、blur atlas、多尺度合成和 tonemap 作为真正 bloom 管线。
3. 读 `One Sample Blur` 和 `Single-pass gaussian blur - fast`，掌握采样核、双线性和 mip LOD 这些通用滤波工具。
4. 读 `Three Pass DOF Example`，理解景深需要 defocus 半径和前景保护，不是普通 blur。
5. 读 `Motion Blur Visualization` 与 `Analytical Motionblur 3D`，区分时间采样、解析覆盖和屏幕 smear。
6. 读 `dithering: Color Banding Removal` 与 `oklab - optimized color mix`，把色彩后处理从“调色好看”推进到量化误差和感知空间。
7. 读 `FixingPixelArt` 和 `GM Shaders: CRT`，学习显示设备模型；再读 VCR/glitch，学习信号破坏。
8. 最后读 `Simpler dither godrays`、`Lens Flare Example`，把屏幕空间光束和镜头 artifact 作为摄影包装层，而不是场景真实光照。

常见误分边界：

- 解析 glow 没有邻域采样；bloom 必须从已有亮部扩散，二者数据流完全不同。
- 景深不是整张图模糊；没有 depth/defocus/focus 的 blur 不应标成 DOF 主线。
- Motion blur 的核心是曝光时间内的积分；radial blur、feedback 拖尾和 velocity blur 都只是不同近似。
- Dither 的目标是分散量化误差，不是单纯加噪点；静帧、动画、TAA 和显示位深都会改变优劣。
- CRT 不是 scanline overlay；内容分辨率、采样网格、电子束/子像素结构和曲面屏是不同层。
- God rays 后处理不等于体积散射；没有深度介质积分时，应标为 screen-space radial accumulation。
- Lens flare 是镜头 artifact，不应当反推成场景里真的有那些光斑或光束。

前端和 AI 检索建议：

- 后处理详情页先显示“输入依赖”：source color、HDR/bright pass、depth/defocus、velocity/time、occlusion mask、palette/bit depth、device grid。
- 对每个后处理 shader 给出 pass graph：source -> intermediate buffer/atlas/mask -> final composite；无法画 pass graph 的单 pass 也要标出隐含输入和采样方向。
- AI 查询“加 bloom”“做景深”“做运动模糊”“做 CRT”“做 god rays”时，应先按输入条件判断可行方案，再返回代表案例和最小改写路径。

## 簇 1：解析 Glow 与屏幕后处理 Bloom

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何区分“公式直接算出来的光晕”和“从亮部图像向外扩散的 bloom 管线”。 |
| 最小案例 | `GLOW TUTORIAL` |
| 标准案例 | `Buffer pass bloom` |
| 变体案例 | `GM Shaders: CRT` 的 Image pass bloom、`Lens Flare Example` |
| 边界案例 | `Light rays`：也有亮部扩散感，但核心是沿光源方向的径向采样，不是 bloom atlas。 |

核心读法：

1. 先找亮度来源：是距离函数直接生成 glow，还是场景 HDR 颜色先写入 buffer。
2. 观察是否有 bright pass、亮度阈值、曝光或 `colorRange` 一类 HDR 压缩。
3. 看 blur 是单次近似、双 pass separable blur，还是像 `Buffer pass bloom` 那样把不同半径的 blur 存成 atlas/mip 层。
4. 检查合成阶段是否在线性空间相加，再做 tone map/gamma。
5. 对比解析 glow：它通常依赖距离、衰减和颜色函数，适合符号、能量线、UI 和极简图形；bloom 更适合真实亮部溢出。

常见误解：

- Glow 和 bloom 不是同一个技术。前者可以完全没有 buffer，后者通常是屏幕空间后处理。
- Bloom 不是给画面叠白雾；它应该从亮部能量扩散出来。
- 在 gamma 空间直接 blur 和相加会改变能量关系，教学时要明确这是简化还是错误。

练习路线：

1. 用一个圆形 SDF 写距离衰减 glow。
2. 把同一个圆写入 HDR buffer，只保留亮部做 blur。
3. 做 3 个不同半径的 bloom 层并调权重。
4. 加曝光、tone map 和 gamma 开关，观察过曝、灰雾和高光边缘的区别。

前端展示建议：

- source HDR、bright pass、blur level、final composite 四栏。
- bloom radius、threshold、exposure、gamma 开关。
- 显示线性空间/显示空间合成差异。
- 对 `Buffer pass bloom` 展示 Buffer A/B/Image 的 pass 图。

## 簇 2：Blur、景深与大半径滤波

| 字段 | 内容 |
|---|---|
| 学习问题 | 固定 blur、mip 辅助 blur、按景深半径变化的 blur 有什么不同。 |
| 最小案例 | `One Sample Blur` |
| 标准案例 | `Three Pass DOF Example` |
| 变体案例 | `Single-pass gaussian blur - fast`、`Blurry Spheres`、`post: bokeh blur, octagon 4pass` |
| 边界案例 | `Bokeh Paralax`：像 bokeh 背景，但不是从真实场景深度推出的景深。 |

核心读法：

1. 先确认 blur 的输入：最终画面、某个中间 buffer，还是带 depth/defocus 的 G-buffer。
2. 固定 blur 只关心核大小和采样权重；景深 blur 还要知道焦平面、景深半径和前后景遮挡。
3. `Three Pass DOF Example` 的关键是 Buffer A 把 defocus radius 写进 alpha，后续 pass 根据 alpha 做方向性 blur。
4. `Single-pass gaussian blur - fast` 依赖 mipmap 和 `textureLod` 降低采样成本，它是工程近似，不等价于精确高斯卷积。
5. 大半径 bokeh 要注意形状：圆形、六边形、八边形、旋转采样都会改变光斑语言。

常见误解：

- 景深不是“整张图模糊一点”，它需要焦点、深度或 defocus 半径。
- 多 pass blur 的中间 alpha/权重经常比最终颜色更值得读。
- Mip 辅助 blur 很实用，但会引入能量、边缘和细节损失。

练习路线：

1. 写 9-tap 固定 blur。
2. 用 `textureLod` 做一个低采样大半径 blur。
3. 在简单 raymarch 场景里输出 depth/defocus alpha。
4. 做近景遮挡保护：让前景物体不要被背景颜色错误渗入。

前端展示建议：

- 原图、defocus alpha、horizontal/diagonal blur、final DOF 分屏。
- focus distance、aperture、blur radius slider。
- mip LOD 可视化。
- bokeh kernel 形状预览。

## 簇 3：运动模糊：屏幕采样、解析覆盖与真实时间积分

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何理解曝光时间内的积分，而不是把画面随便拖影。 |
| 最小案例 | `Motion Blur Visualization` |
| 标准案例 | `Analytical Motionblur 3D` |
| 变体案例 | `Analytic Motionblur 2D`、`Pistons with Motion Blur` |
| 边界案例 | `Full Scene Radial Blur`：方向性拖拽很强，但本质是屏幕径向采样，不是物体速度积分。 |

核心读法：

1. 先问 shader 有没有时间 shutter：颜色是否来自一段时间内的多次采样或解析覆盖。
2. 屏幕空间运动模糊通常需要 velocity/depth；解析运动模糊直接对移动几何和光线求覆盖或积分。
3. `Analytical Motionblur 3D` 用移动球体和射线在快门时间内的相交关系算覆盖，适合看“解析覆盖”如何替代 brute force 多采样。
4. `Pistons with Motion Blur` 更适合读机械周期运动：运动轨迹清楚，方便比较无模糊、低采样、多采样或解析近似。
5. 如果只是叠上一帧反馈拖尾，它更接近 temporal feedback，不应直接当作物理运动模糊。

常见误解：

- 运动模糊不是后期 smear 的同义词；关键是曝光时间和运动路径。
- 解析做法通常只适合特定几何，迁移到任意复杂场景会困难。
- 径向 blur、god rays、反馈拖尾都可能像运动模糊，但学习问题不同。

练习路线：

1. 固定相机，用多时间采样渲染一个移动圆。
2. 把多采样结果和解析覆盖结果对比。
3. 加 shutter angle slider，观察速度和曝光时间如何共同影响拖尾长度。
4. 尝试把解析球体扩展成 moving capsule 或 2D segment。

前端展示建议：

- brute force samples、analytic coverage、final composite 三栏。
- shutter interval 可视化。
- 速度方向/长度 overlay。
- 单帧、多采样、解析近似切换。

## 簇 4：Dither、色带、调色与感知混色

| 字段 | 内容 |
|---|---|
| 学习问题 | 为什么低位深、调色板、渐变和混色会出现色带，以及如何用噪声或感知空间缓解。 |
| 最小案例 | `dithering: Color Banding Removal` |
| 标准案例 | `dithering: Color Banding Removal` |
| 变体案例 | `oklab - optimized color mix`、`Palette Dithering Test`、`Photoshop blends` |
| 边界案例 | 单纯低分辨率像素风 shader：可能用了调色板，但学习重点未必是误差扩散或色带控制。 |

核心读法：

1. 先找 quantization：颜色是被压到 8-bit、低位阶、固定 palette，还是某个通道被阈值化。
2. `dithering: Color Banding Removal` 的价值在于诊断：它把 subtle gradient、量化和多种 dither 方法放在一起比较。
3. 区分 ordered/Bayer、screen-space noise、blue noise、triangular PDF、RGB offset 的视觉代价。
4. `oklab - optimized color mix` 的重点不是噪声，而是感知色彩空间里的插值更符合人眼预期。
5. `Photoshop blends` 适合学习 blend mode 数学，但不要把它误当成色彩管理完整教程。

常见误解：

- Dither 不是让画面更“脏”，而是在空间上分散量化误差。
- Palette art、CRT、Gameboy 风格经常同时出现 dither，但它们的学习主线可以不同。
- RGB 线性插值和感知均匀插值会产生完全不同的中间色。

练习路线：

1. 做一条暗部渐变，压到 16 级，观察色带。
2. 分别加 Bayer dither、hash noise、blue noise。
3. 做 RGB 插值和 OKLab 插值对比。
4. 用固定 palette 重建一张简单图，比较 nearest palette 与 dither palette。

前端展示建议：

- 原始渐变、量化、不同 dither 方法同屏。
- bit depth、noise strength、palette size 控件。
- RGB/OKLab interpolation toggle。
- 放大局部像素网格。

## 簇 5：CRT、VCR、Glitch 与屏幕材质

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何把“显示设备”本身作为材质：像素网格、扫描线、RGB mask、曲面屏、信号扰动共同作用。 |
| 最小案例 | `FixingPixelArt` |
| 标准案例 | `GM Shaders: CRT` |
| 变体案例 | `VCR distortion`、`Video Glitch`、`Hex Glitch`、`Gameboy`、`The Typist` |
| 边界案例 | 有 scanline 或 chromatic aberration 的普通场景：只用了一个效果，不一定构成完整屏幕材质管线。 |

核心读法：

1. 先区分内容生成和屏幕模拟：Buffer A 可能只是源图，后续 buffer 才模拟显示设备。
2. `GM Shaders: CRT` 里应重点看曲率、vignette、RGB subpixel mask、chromatic aberration、pulse 和最终 bloom 如何串联。
3. `FixingPixelArt` 适合从采样格点学起：低分辨率图像如何在高分辨率屏幕上保持边缘和像素感。
4. VCR/glitch 更偏信号层：行偏移、时间抖动、噪声条、色度错位、帧扰动。
5. Gameboy/palette 风格更偏硬件限制：分辨率、灰阶/调色板和显示采样。

常见误解：

- CRT 不是一个 scanline overlay；真实观感来自采样、mask、曲面、失真和亮度响应一起工作。
- Glitch 不是随机噪声越多越好，需要有“信号被破坏”的方向性。
- 像素风要先决定采样分辨率，再决定滤波；否则容易变成糊图。

练习路线：

1. 固定低分辨率采样网格，做 nearest 与平滑采样对比。
2. 加 scanline 和 RGB mask。
3. 加曲面屏 UV 扭曲与边缘 vignette。
4. 做行级 offset glitch，并用时间和噪声控制强度。

前端展示建议：

- source image、screen warp、RGB mask、scanline、final 分层开关。
- 输出像素网格放大镜。
- glitch line offset timeline。
- CRT curvature、mask scale、scanline strength 控件。

## 簇 6：屏幕空间光束、镜头光斑与径向采样

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何沿光源到像素方向采样遮挡/亮度，做出 god rays、radial blur 和镜头光斑。 |
| 最小案例 | `Light rays` |
| 标准案例 | `Simpler dither godrays` |
| 变体案例 | `Full Scene Radial Blur`、`Lens Flare Example`、`Circle & Polygon Lens Flare` |
| 边界案例 | 体积云雾/大气散射：也能出现光束，但真实体积积分与屏幕空间后处理不是一回事。 |

核心读法：

1. 先找光源屏幕位置，以及从当前像素指向光源的采样方向。
2. 看输入是遮挡 mask、亮度 buffer，还是直接在同一 pass 里构造的程序遮挡。
3. `Simpler dither godrays` 的重点是用廉价径向采样和 dither 把条带感隐藏掉。
4. Lens flare 更偏镜头模型：ghost、halo、streak、polygon aperture、chromatic offset。
5. 如果 shader 真的在体积中积分密度和光照，应归到体积云雾/大气，而不是屏幕空间 god rays。

常见误解：

- God rays 后处理是屏幕近似，不等同于真实 volumetric scattering。
- Radial blur 的方向来自光源或中心点，不应和物体速度方向混淆。
- Lens flare 是镜头 artifact；它可以很有风格，但不改变场景真实光照。

练习路线：

1. 用黑白遮挡 mask 和固定光源做 24 tap radial blur。
2. 加随机 jitter/dither，降低采样条带。
3. 把光源拖出屏幕，处理衰减和裁剪。
4. 增加 ghost/halo 元素，区分光束和镜头光斑。

前端展示建议：

- occlusion mask、sample rays、radial accumulation、final composite 分屏。
- light position、sample count、decay、jitter 控件。
- 屏幕空间 god rays 与体积雾案例的对照入口。
