# 技术簇：复古媒体管线、像素调色与 CRT/VHS 显示

[返回技术簇规范](README.md) | [返回教学手册目录](../README.md) | [后处理章节](../03-material/05-postprocess-color.md) | [应用与文字章节](../05-systems/05-shader-app-game-ui.md)

复古效果不能只理解成“加扫描线”或“降低分辨率”。真正可学的结构是一条媒体管线：内容先被组织成低分辨率屏幕、sprite、字符、视频帧或 3D G-buffer；再被调色板、dither、像素规则或 ASCII 字符重映射；然后经过 CRT/LCD/电视/VCR 这类显示设备或模拟信号层；最后才是 bloom、暗角、曲面、噪声和故障包装。

这个簇的目标是把“像素美术”“复古屏幕”“视频故障”“ASCII 后处理”“chiptune+sprite 复刻”分开讲清楚。它们经常出现在同一张画面里，但学习入口完全不同。

## 学习问题

这个簇解决五个问题：

- 低分辨率像素感来自哪里：逻辑分辨率、采样网格、tile/world 坐标，还是最终显示器 mask。
- 有限调色板和 dither 如何把连续渲染结果转成 C64、Game Boy、Pico-8、NES 这类媒介语言。
- CRT/LCD/VCR/TV 效果分别模拟什么：显示器采样结构、屏幕几何、模拟信号故障、视频输入劣化。
- 字符、ASCII、sprite、chiptune 和 Sound pass 如何组成完整复古媒体流程。
- 前端/AI 检索如何区分“内容生成”“显示器后处理”“视频信号故障”“商业复刻边界”。

先把任意复古 shader 写成这张表：

| 层级 | 需要找的代码 | 读法 |
|---|---|---|
| 内容源 | sprite/tile、video、music、3D scene、ASCII source、Buffer A | 先确认画面内容来自程序、外部媒体、游戏状态还是 3D 几何。 |
| 逻辑分辨率 | `floor(uv*res)/res`、tile coord、low-res G-buffer、emulated resolution | 判断像素风是内容层低分辨率，还是最终屏幕滤镜。 |
| 调色/字符 | palette、Bayer、dither、bitmask font、ASCII threshold、sprite decoder | 看连续颜色如何被离散成有限颜色、字符或 sprite index。 |
| 显示设备 | CRT warp、scanline、RGB mask、shadow mask、LCD gap、screen curvature | 区分显示器结构模拟和内容本身。 |
| 信号故障 | VCR drift、line offset、static、RGB split、vertical jerk、chroma shift | 看故障是改变采样坐标、颜色通道、时间，还是叠噪声。 |
| 完整媒体 | Sound pass、chiptune、关卡时间轴、BPM、loader、terminal | 复古作品常是音画系统，不是单层后处理。 |

## 快速判别

| 类型 | 代表案例 | 核心判断 |
|---|---|---|
| 像素艺术显示修复 | [FixingPixelArt](../../../deep-generated/shaders/XsjSzR-FixingPixelArt.md) | 低分辨率输入先锁到 emulated grid，再做 horizontal filter、scanline、warp 和 shadow mask。 |
| CRT 后处理教程 | [GM Shaders: CRT](../../../deep-generated/shaders/DtscRf-GM_Shaders_CRT.md) | 源图、CRT pass、bloom 三段职责清楚，适合学显示器采样结构。 |
| 三维 CRT 系统 | [Meta CRT](../../../deep-generated/shaders/4dlyWX-Meta_CRT.md) | 字符显存、低分辨率屏幕内容、三维外壳、TAA、DOF/MB 组成完整屏幕物体。 |
| VHS/VCR/TV 故障 | [VCR distortion](../../../deep-generated/shaders/ldjGzV-VCR_distortion.md)、[Distorted TV](../../../deep-generated/shaders/ldXGW4-Distorted_TV.md) | 水平拉扯、垂直跳帧、静电、RGB split、scanline 属于模拟视频/电视信号层。 |
| 3D 转像素美术 | [Pixel Art Aesthetics](../../../deep-generated/shaders/tt3yR2-Pixel_Art_Aesthetics.md) | 先输出低分辨率几何信息，再用调色板、描边、Bayer 和 CRT 显示翻译成像素美术。 |
| 有限调色板/抖动 | [Palette Dithering Test](../../../deep-generated/shaders/MtjGRd-Palette_Dithering_Test.md) | 连续光照后接 palette index，再用 Bayer 阈值在相邻色间空间混合。 |
| 复古仪表 UI | [Gameboy](../../../deep-generated/shaders/XdlGzr-Gameboy_.md) | 音频纹理被约束进 Game Boy 网格、有限色板、位图字体和 LCD 像素语法。 |
| ASCII/字符后处理 | [Ascii Art](../../../deep-generated/shaders/lssGDj-Ascii_Art.md) | 视频按块采样，灰度选 5x5 bitmask 字符；视频缺失会黑屏。 |
| sprite + sound + CRT 复刻 | [[SIG15] Mario World 1-1](../../../deep-generated/shaders/XtlSD7-_SIG15_Mario_World_1-1.md) | 压缩 sprite、关卡时间轴、chiptune Sound pass 和 CRT 后期共同组成 NES 媒体管线。 |

## 最小案例

### #209 FixingPixelArt

这是最适合作为入口的复古显示管线。它不生成像素图，而是把输入像素图按 emulated resolution 重新采样，再用横向高斯、三线扫描线、屏幕弯曲和 RGB shadow mask 模拟 CRT 显示。三栏对比让“原始采样、扫描线滤波、完整 CRT”差异一眼可见。

学习动作：先只实现 `Fetch` 的低分辨率采样，再加 `Horz3/Horz5`、`Scan/Tri`、`Warp` 和 `Mask`。每一步都做并排图，确认图像内容和显示器结构是两层。

### #220 Palette Dithering Test

这是有限调色板和有序抖动入口。SDF 几何只是测试载体，真正重点是把连续 shade 映射到 C64 子调色板索引，再用 Bayer threshold 在相邻两色间做空间混色。左侧 palette preview 是很好的自检 UI。

学习动作：输出连续 shade、浮点 palette index、lower/upper color、Bayer 阈值和最终选择色。再对比无抖动、随机噪声、Bayer、蓝噪声。

## 标准案例

### #128 GM Shaders: CRT

这是结构清楚的 CRT 后处理教程。Buffer A 是源图案，Buffer B 做曲率、vignette、RGB 子像素 mask、色差和横向 pulse，Image pass 做 bloom。它适合学习“源画面 -> 显示器模拟 -> 亮部扩散”的顺序。

读它时注意 bloom 位置：放在 CRT 前像源图发光，放在 CRT 后则让 mask、色差和扫描线后的亮部一起扩散。两者语义不同。

### #122 Pixel Art Aesthetics

这是 3D 到像素美术的标准案例。Buffer A 不输出最终颜色，而是低分辨率几何信息：材质 ID、漫反射亮度、曲面/抖动强度和高光。Buffer B 用调色板、四邻域描边和 Bayer 抖动把结构信息翻译成像素画。Image pass 再做 CRT scanline 和 slot mask。

它说明像素艺术不是把最终图缩小，而是先把几何语义转成离散美术判断。平面保持干净色块，曲面用 dithering 表现体积，边缘由邻域关系决定。

### #400 Meta CRT

这是完整三维 CRT 系统。Buffer A 是 C64/BASIC 字符显存和命令行状态机，Buffer B 生成低分辨率屏幕内容，Buffer C 把内容贴到弧面 CRT 电视上并渲染外壳/玻璃/反射，Buffer D 做 TAA，Image 做 DOF、motion blur、vignette 和 tonemap。

读它时按“内容层、物体层、时域层、镜头层”拆。它不是单层 scanline 滤镜，本地近黑预览也不能代表原作；应看缩略图、pass 链路和中间状态。

## 变体案例

### #129 VCR distortion

它是单 pass VHS/VCR 视频劣化。`getVideo` 用移动 y-window 做局部水平拉扯，用 `vShift + mod` 做垂直同步跳动；后面再叠 stripes、滚动 snow noise、scanline、vignette 和 screen curvature。没有 frame feedback，所以真实磁带残影有限。

它适合讲“视频采样坐标故障”和“老屏幕观看层”的区别。

### #156 Distorted TV

它把 TV glitch 拆成模块开关：vertical movement、vertical jerk、horizontal fuzz、static snow、RGB split、scanline。非常适合前端做 solo layer 调试，让用户看到复杂故障其实由简单偏移、噪声和通道采样组成。

它依赖有效 `iChannel0`。输入过暗会让结果像黑屏，这属于资源/预览问题，不是算法失效。

### #122 Gameboy

它把音频数据装进 Game Boy 风格 UI。`floor(uv*res)/res` 固定约 60 列屏幕网格，音频纹理一行做 FFT 柱，一行做 waveform 亮线，标题用浮点常数 bit 字体，颜色全部来自有限绿色 palette。

它说明同一套音频输入可以被媒介风格约束成仪表，而不是总做抽象发光线。

### #153 Ascii Art

它是视频到 ASCII 的最小闭环：按字符块采样视频，灰度阈值选 `: * o & 8 @ #` 等 5x5 bitmask 字符，再输出彩色或黑白字符。历史黑屏主要来自 video 输入缺失；输入帧有效时算法不需要 warm-up。

它适合放在“字符后处理”和“视频输入链路验证”交叉位置。

### #536 [SIG15] Mario World 1-1

它是完整复古媒体复刻：屏幕量化到 NES 像素网格，`SPRITE_DEC` 解码压缩 sprite，`DrawGame` 用 world/tile coordinate 和时间轴推进关卡，Sound pass 合成 chiptune 旋律/低音/鼓点/音效，最后 CRT 曲面、扫描线和暗角统一显示风格。

教学中要把它当作“sprite -> 关卡脚本 -> Sound pass -> CRT”的媒体管线，不是可直接复用的商业游戏素材。

## 边界案例

### AsciiArt Teapot 不是 ASCII 后处理

[AsciiArt Teapot](../../../deep-generated/shaders/XsSGzG-AsciiArt_Teapot_-_1117ch.md) 标题容易误导。它实际是 code-golf 风格 Utah teapot SDF：整数数组打包控制点，宏解码二维轮廓，再 raymarch 红色茶壶。应归入压缩建模/Code Golf，不应当作 ASCII/字符后处理教材。

### Pixel Shader Dungeon 是游戏状态机，不只是复古像素画

[[SH17B] Pixel Shader Dungeon](../../../deep-generated/shaders/Xs2fWD-_SH17B_Pixel_Shader_Dungeon.md) 视觉是像素地牢，但核心是多 pass 游戏状态：GameState texel schema、地图更新、敌人 AI、sprite 分层和 UI 日志。它可以引用复古 sprite 语法，但主学习簇应是 shader 小游戏/状态机。

### Scanline 不等于 CRT

很多 shader 只叠一层横线或轻微色差。这只能算风格化后处理。完整 CRT/LCD/电视显示至少要说明源分辨率、采样网格、mask/scanline、曲面/暗角、色彩空间和亮度响应中的哪些部分被模拟。

### 有 musicstream 不等于 chiptune 管线

`Gameboy` 真实采样 music texture，`Mario` 自己合成 Sound pass，`Fantasy Escape` 和 `Sync Cord` 更多是固定时间/BPM 同步。前端和 AI 索引要把 live audio、Sound pass、fixed BPM、metadata-only 分开。

## 核心读法

### 1. 先分内容层和显示层

`Pixel Art Aesthetics` 的像素美术规则在 Buffer B，CRT 在 Image；`FixingPixelArt` 的输入像素图是内容，scanline/mask 是显示；`GM Shaders CRT` 的 Buffer A 是源图，Buffer B 才是 CRT pass。不要把最终显示器效果误认为内容生成。

学习动作：每个案例都先输出“内容源图/低分辨率内容”，再输出“显示器处理后图”。两张图必须可单独观察。

### 2. 低分辨率要有明确语义

低分辨率可能表示：

| 语义 | 案例 | 说明 |
|---|---|---|
| 输入内容分辨率 | FixingPixelArt | 低分辨率像素图被高分辨率 CRT 显示。 |
| 内部 G-buffer 分辨率 | Pixel Art Aesthetics | 3D 几何先在低分辨率结构图里决策。 |
| 硬件屏幕格 | Gameboy | 音频仪表全部服从掌机 LCD 格子。 |
| 关卡 tile/world 坐标 | Mario World 1-1 | sprite、关卡和时间轴服从 NES 风格世界坐标。 |
| 字符块 | Ascii Art | 每个字符块对应一个源图灰度。 |

学习动作：把 `res`、tile size、char block、emulated resolution 和 screen resolution 全部标出来，避免“只是 pixelate”。

### 3. 调色板和 dither 是美术决策

`Palette Dithering Test`、`Pixel Art Aesthetics` 和 `Gameboy` 都使用有限颜色，但目的不同：C64 palette 用有序抖动保留 3D 明暗；像素美术用 palette 管理材质和边缘；Game Boy 用绿色 LCD palette 统一音频 UI。

学习动作：固定几何/音频/视频，只换 palette，观察媒介风格如何变化。再固定 palette，改变 dither 或描边规则。

### 4. CRT/VCR/TV 是三类不同问题

| 类别 | 关注点 | 代表 |
|---|---|---|
| CRT 显示器结构 | 曲面、scanline、RGB/shadow mask、黑电平、bloom | GM Shaders CRT、FixingPixelArt |
| 三维屏幕物体 | 外壳、玻璃、emissive screen、反射、TAA、镜头 DOF | Meta CRT |
| VCR/TV 信号故障 | 行偏移、垂直同步跳帧、静电、RGB split、噪声条 | VCR distortion、Distorted TV |

学习动作：每个效果都要能说清它改变的是“采样坐标、颜色通道、显示器几何、时间历史、噪声层”中的哪一个。

### 5. 复古复刻要保留版权/素材边界

`Mario World 1-1` 适合学习 sprite 解码、关卡时间轴、Sound pass 和 CRT 后期，但原始游戏素材、关卡和旋律都有明确商业来源。教学练习应做原创 sprite、原创 tile 和原创 4 小节旋律，保留方法，不搬表达。

## 常见误解

- 误解 1：复古就是降分辨率。真实复古感通常来自分辨率、调色板、dither、字体/sprite、显示器采样和声音共同约束。
- 误解 2：CRT 就是 scanline。CRT 至少还涉及子像素 mask、曲面、亮度响应、暗角、色差、bloom 和输入分辨率。
- 误解 3：VHS/TV glitch 是随机噪声。核心常常是行级采样坐标偏移、垂直同步跳动和 RGB/chroma 信号错位。
- 误解 4：像素艺术可以由最终图后处理得到。高质量像素风通常需要先把几何/材质语义转成低分辨率美术规则。
- 误解 5：ASCII 标题一定是 ASCII 渲染。要看源码是否真的做块采样、灰度选字符和 bitmask/字体输出。

## 练习路线

### 练习 1：显示器管线最小版

用一张低分辨率图实现 nearest、linear、scanline、RGB mask、warp 五种输出，并排显示。记录源分辨率、屏幕分辨率和 mask scale。

### 练习 2：palette + ordered dithering

定义 C64、Game Boy、Pico-8 三套 palette。把同一个 3D 球体光照和 2D 渐变分别压进三套 palette，并用 Bayer、随机噪声、蓝噪声对照。

### 练习 3：3D 到像素美术

仿照 `Pixel Art Aesthetics`，Buffer A 输出材质 ID、亮度、曲面标记和高光；Buffer B 做 palette、轮廓和 dithering；Image 再加可关闭的 CRT。

### 练习 4：VCR/TV 故障层栈

用固定视频或测试图做 line offset、vertical jerk、static、RGB split、scanline、vignette 六个模块。要求每层可 solo，且显示 UV distortion heatmap。

### 练习 5：ASCII 后处理

写 5x5 bitmask 字符表，按 8x8 或 10x10 块采样图片灰度，输出黑白 ASCII、彩色 ASCII 和绿色终端三版。加入输入缺失 fallback。

### 练习 6：原创 sprite + chiptune + CRT

用 `Mario` 的结构做原创小样：8x8 原创 sprite、10 个 tile 的滚动关卡、20 秒时间轴、2 声部 chiptune 和 CRT 后期。目标是复用媒体管线，不复用商业素材。

## 前端展示建议

### 学习卡片

在 shader 详情页的“本 shader 学什么”里加入：

- 媒体类型：像素显示、CRT、VCR/TV glitch、palette/dither、ASCII、Game Boy/LCD、sprite+chiptune。
- 管线层级：内容源、逻辑分辨率、调色/字符、显示设备、信号故障、音频。
- 推荐读法：先看内容源和逻辑分辨率，再看显示设备和故障层。

### 技术簇入口

技术簇匹配关键词应覆盖：

- retro、pixel art、CRT、VHS、VCR、TV glitch、scanline、shadow mask、RGB mask、subpixel、Game Boy、C64、Pico-8、NES。
- palette、dither、Bayer、ordered dithering、pixelate、ASCII、bitmask font、sprite、tile、chiptune、Sound pass。
- FixingPixelArt、GM Shaders CRT、Meta CRT、VCR distortion、Distorted TV、Pixel Art Aesthetics、Palette Dithering Test、Gameboy、Ascii Art、Mario World 1-1.

### 可视化控件

前端后续可以逐步支持：

- pipeline strip：source -> low-res content -> palette/dither -> display mask -> signal noise -> final。
- pixel magnifier：放大单个逻辑像素、CRT mask、ASCII cell、Bayer cell。
- palette inspector：显示 palette、子 palette、当前像素索引、阈值和最终色。
- UV distortion heatmap：VCR/TV 案例显示采样坐标如何被拉扯。
- audio/media badges：区分 video、music texture、Sound pass、musicstream metadata 和 fallback。
- license/remake badge：商业游戏复刻、CC BY-NC-SA、public domain、未知许可分开显示。

## 推荐阅读顺序

1. #209 FixingPixelArt，先理解输入像素和显示设备的分离。
2. #128 GM Shaders CRT，学习三段 CRT 后处理管线。
3. #220 Palette Dithering Test，学习有限调色板和 Bayer dithering。
4. #122 Pixel Art Aesthetics，学习 3D 信息如何转像素美术规则。
5. #122 Gameboy，学习音频仪表如何服从掌机屏幕语法。
6. #153 Ascii Art，学习视频到字符的最小后处理链。
7. #129 VCR distortion 和 #156 Distorted TV，学习模拟信号/故障层。
8. #400 Meta CRT，学习完整三维屏幕系统和时域/镜头后期。
9. #536 Mario World 1-1，学习 sprite、关卡时间轴、chiptune 和 CRT 的完整复古媒体流程。

## AI 检索与改写用途

当用户提出“做一个复古 CRT 滤镜”“把 3D 场景变成像素画”“给视频加 VHS 故障”“做 Game Boy 风格音频仪表”“把 shader 画面变 ASCII”“做一个 NES 风格短片”时，AI 应先命中这个技术簇，再返回：

- 案例路线：FixingPixelArt、GM Shaders CRT、Palette Dithering Test、Pixel Art Aesthetics、VCR distortion、Gameboy、Ascii Art、Mario World 1-1。
- 结构建议：先确定内容源和逻辑分辨率，再决定 palette/dither、显示设备、信号故障和声音。
- 改写路径：保留管线层级，替换输入图、palette、sprite、tile、字符表、故障强度或 Sound pass。
- 风险提醒：外部 video/music 缺失会导致黑屏或静态 fallback；商业游戏/音乐复刻只学习结构；CRT、VCR、ASCII、pixel-art 是不同技术层，不能互相混称。
