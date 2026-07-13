# 技术簇：媒体输入依赖、资源语义与本地预览诊断

[返回技术簇规范](README.md) | [返回教学手册目录](../README.md) | [纹理媒体章节](../05-systems/04-texture-media.md) | [纹理媒体总簇](texture-media.md) | [音频交互簇](audio-interaction.md)

这一簇关注一个容易被低估的问题：Shadertoy 里的 `iChannel` 不只是“贴图槽”。它可能是材质贴图、视频帧、音频波形/FFT、musicstream 数据包、cubemap 环境、伪 3D 体数据、上一帧 feedback、键鼠输入纹理，或者源码注释里要求手动加载但 metadata 没有记录的外部资产。

学习目标是给每个媒体依赖建立可验证的资源语义：它是不是画面主体，是否改变几何，是否只是观看语境，缺失时应该怎样 fallback，前端应该如何提示，AI 改写时能否用程序信号替代。

## 学习问题

- 如何判断外部输入是核心资产、辅助材质、运行时状态还是 metadata-only。
- 为什么本地预览“完整可运行”不等于资源已经完整归档。
- 如何区分 `music`、`musicstream`、`Sound pass`、固定 BPM 和真正采样音频纹理。
- video/webcam 缺帧、musicstream 缺数据、cubemap face 错配、atlas 未初始化时，应该看哪些中间量。
- AI 给用户生成或改写效果时，应该返回哪些资源、fallback 和风险说明。

先用这张表审计任意媒体 shader：

| 角色 | 代表案例 | 判断标准 |
|---|---|---|
| 自定义资产注入 | [Load Custom Textures](../../../deep-generated/shaders/lsGGDd-Load_Custom_Textures.md) | 源码要求手动加载地表、云层、夜光贴图；metadata 没有正式 inputs 时，本地蓝球不是完整效果。 |
| Cubemap + 代理几何 | [Reprojection II](../../../deep-generated/shaders/Msf3z4-Reprojection_II.md) | 清晰/模糊 cubemap 和手调代理几何配套；不是自动 3D 重建。 |
| Video 作为几何数据 | [Extruded Video Image](../../../deep-generated/shaders/tsdXDB-Extruded_Video_Image.md) | 视频灰度先变 height，再进入 SDF box extrusion；黑屏先查 video frame。 |
| Video/Webcam 作为内容源 | [Ascii Art](../../../deep-generated/shaders/lssGDj-Ascii_Art.md)、[notebook drawings](../../../deep-generated/shaders/XtVGD1-notebook_drawings.md) | 输入帧决定最终语义；算法只是字符化或笔触化后处理。 |
| Music texture 作为仪表信号 | [Gameboy](../../../deep-generated/shaders/XdlGzr-Gameboy_.md) | 真实采样音频纹理的 FFT/waveform 行，画成复古屏幕 UI。 |
| Musicstream 作为数据载体 | [oilArt](../../../deep-generated/shaders/lsKGDW-oilArt.md) | 两路 SoundCloud musicstream 承载图像 packet，缺音频和 warm-up 时只能看到纸色/噪声。 |
| Musicstream 仅观看语境 | [[4k] Fantasy Escape](../../../deep-generated/shaders/7lcczj-_4k_Fantasy_Escape.md)、[Then and Before](../../../deep-generated/shaders/3ddGzn-Then_and_Before_-_PC4k_by_Altair.md) | metadata 有 musicstream，但视觉 GLSL 主要用 `iTime`、BPM 或 scene table。 |
| 生成型媒体缓存 | [STARRY NIGHT](../../../deep-generated/shaders/3dlfWs-STARRY_NIGHT.md)、[Copper / Flesh](../../../deep-generated/shaders/WljSWz-Copper_Flesh.md) | Buffer/Cube pass 生成 atlas 或 cubemap volume；最终黑屏要先查初始化和采样映射。 |

## 资源语义分层

### 1. 核心内容源

输入本身就是画面语义。`Ascii Art` 的人物/视频来自 video，`notebook drawings` 的线稿来自 video/webcam，`Load Custom Textures` 的地球地表来自外部图像。缺资源时，shader 可能仍然编译，但视觉主题已经不存在。

审计动作：

- 截一张原始输入帧。
- 显示宽高比修正后的采样图。
- 显示输入灰度、mask 或主要通道。
- 标注缺输入时的 fallback 画面。

### 2. 几何驱动源

输入先被解释成几何数据。`Extruded Video Image` 把视频亮度量化成柱体高度；`Raymarched Surface Displacement` 把纹理扰动写进 SDF；`Tissue` 把 2D 纹理层扫描成伪体积。

审计动作：

- 显示 height/displacement map。
- 显示命中高度、量化层级和 SDF 距离。
- 比较只贴颜色、扰动法线、写入距离三种版本。
- 记录暗色语义区域被压低、位移过大破坏步进等边界。

### 3. 环境和材质源

输入不是主体，但显著影响空间可信度。`Reprojection II` 的 cubemap 是投影材质和反射环境；`Copper / Flesh` 的 cubemap 体数据是模型缓存；很多 SDF 场景用 texture/cubemap 提供 bump、反射和细节。

审计动作：

- 显示资源直接采样结果。
- 显示代理几何或采样方向。
- 标注资源是否能替换，以及替换后哪些参数需要重调。
- 记录授权、来源、分辨率和 face/channel 绑定。

### 4. 音频信号和数据通道

`Gameboy` 直接读取 music texture 的 FFT 和 waveform；`oilArt` 把 musicstream 当低带宽图像数据通道；`Fantasy Escape` 和 `Then and Before` 的 musicstream 更多是原始观演语境或节奏参考，不等于视觉代码采样音频。

审计动作：

- 标注 `music`、`musicstream`、`Sound pass`、fixed BPM、metadata-only。
- 显示 waveform/FFT 或 packet decode 状态。
- 记录是否需要长时间 warm-up、准确 `iChannelTime`、WebAudio sample rate。
- 前端给无音频 fallback，不把缺音频误报成渲染算法失败。

### 5. 生成型缓存

有些“媒体”不是外部文件，而是 shader 自己生成的 atlas、volume 或上一帧状态。`STARRY NIGHT` 的 Buffer B 首帧生成 6x6 tile 的 3D Perlin-Worley atlas；`Copper / Flesh` 用 Cube pass 把复杂头部 SDF 烘成 cubemap 体数据。

审计动作：

- 先看生成 pass，不先看 final Image。
- 显示 atlas layout、tile、slice、channel、halo 和初始化标记。
- 导出首帧与 settle 后状态。
- 把黑屏诊断从 final Image 移到 Buffer/Cube 健康检查。

## 最小案例

### #153 Ascii Art

这是 video 输入诊断的最小闭环。算法只有“块采样视频 -> 灰度选字符 -> 5x5 bitmask 输出”。历史黑屏优先归因于 video 帧为空；一旦 `iChannel0` 有画面，ASCII 输出不需要 warm-up。

学习动作：

- 显示原视频帧、块状灰度、字符索引、字形 mask、最终输出。
- 加 video-missing fallback，明确资源链路问题。
- 用静态图片替代 video，验证算法本身。

### #122 Gameboy

这是 audio texture 作为实时仪表的入口。它读取 music 纹理的一行做 FFT 柱，另一行做 waveform 线，再把结果锁进 Game Boy 像素网格、绿色 palette 和位图字体。

学习动作：

- 显示 audio channel 类型、FFT 行、waveform 行和采样坐标。
- 提供 synthetic FFT fallback，前端缺真实音频时仍能展示媒介语法。
- 把它和普通炫光音频可视化对照：同一数据可以被不同媒介风格约束。

### #168 Load Custom Textures

这是资源 manifest 的最小样本。源码要求手动挂三张贴图，metadata 却没有正式 inputs。本地暗蓝球体说明几何跑通，但地球材质资源没有归档。

学习动作：

- 写 asset manifest：ground、cloud、night lights 的来源、尺寸、授权、通道用途和本地路径。
- 做无输入、只地表、地表+云、完整地球四联图。
- 把 CORS/Dropbox 旧链接风险转成长期本地 assets 归档任务。

## 标准案例

### #159 Extruded Video Image

这是 media-driven geometry 的标准样本。视频不是贴在表面，而是先转灰度高度、量化为网格柱体、在高对比处自适应细分，再用 SDF raymarch、法线、AO、软阴影和原图颜色回填。

读法：

1. 先输出原 video frame 和画幅适配。
2. 再看 height map、量化层级和大格/小格细分。
3. 只保留柱体 SDF，不加 sparkle 和材质。
4. 最后加回原图颜色、AO、shadow、sparkles。

这类案例不能只看黑屏样张。预览失败时第一步是确认视频帧是否非黑。

### #195 Reprojection II

这是 cubemap 资源和代理几何互相绑定的标准样本。清晰 cubemap 负责投影材质，模糊 cubemap 负责反射/环境，`TraceFloor/TraceColumn/TracePillar` 等解析几何为指定环境图手调。

读法：

- 先直接显示 cubemap，确认方向。
- 再用 debug 色显示代理几何命中。
- 再把 hit position 投回 cubemap。
- 最后加入模糊反射和网格 overlay。

边界：它不是 NeRF、photogrammetry 或自动 3D 重建。换 cubemap 后代理几何大概率要重调。

### #349 oilArt

这是 musicstream 作为数据通道的标准样本。Buffer A/B 从两路音频流中做 pilot sample-rate detection、windowed-sinc 重采样、频带相位解码和 packet 定位；Buffer C 做 JPEG-like 8x8 IDCT、缺块补全和 brush reveal；Image 才做 sharpen/oilify。

读法：

- 先看 samplerate debug、packet locator 和 block alpha。
- 再看 A/B 两路 decoder 误差和选择。
- 再关闭 oilify，只看 Buffer C 的 raw IDCT。
- 最后恢复 sharpen、oilify 和纸面显影。

边界：缺两路 musicstream、缺准确 `iChannelTime` 或缺足够 warm-up 时，纸色/噪声态是正常失败形态。

### #163 STARRY NIGHT

这是生成型媒体缓存的标准样本。Buffer B 首帧生成 6x6 tile 的 3D Perlin-Worley atlas，蓝通道保存云图，alpha 保存月面；Image pass 才做月光体积云散射。

读法：

- 先看 Buffer A 状态像素和 Buffer B atlas。
- 再看云图、Perlin-Worley RG、月面 alpha。
- 再看体积云 density slice 和 lightRay。
- 最后才评价最终黑屏或夜景。

边界：final Image 黑屏不证明云算法失败，可能只是 atlas 初始化或通道绑定失败。

## 变体案例

### notebook drawings

它把 video/webcam 输入变成多方向梯度笔触，再叠半调随机纹理、方格纸和 vignette。它不是语义绘画生成；同一算法换输入视频会得到完全不同线稿。

前端需要提供原帧、宽高比修正、灰度、梯度、线稿、纸面合成，而不是只看最终纸张。

### Copper / Flesh

它把复杂程序头部 SDF 烘进 cubemap 伪 3D texture，再在 Image pass 读回体数据、叠近表面 fBM 位移、重新求法线/AO/材质。它说明媒体缓存可以是 shader 内生成的 volume database。

前端需要提供 cubemap-volume layout、face/channel/slice 映射、Cube pass baking、mapTex sampler debugger。

### Fantasy Escape 和 Then and Before

这类 4K intro 可能带 musicstream metadata，但视觉 GLSL 多数靠 `iTime`、fixed BPM、`beatid/mesureid` 或 scene bitmask 推进。音频缺失会影响“原始观演同步验证”，但不一定影响本地视觉结构学习。

前端需要把“metadata 有 musicstream”和“源码采样音频纹理”分开显示。

### Mystery Mountains

它声明 musicstream，但源码没有采样；真正核心资源是纹理高度输入。这个案例适合训练“不要只看 metadata，要看源码实际读取哪个 channel”。

## 边界案例

### 编译成功不等于完整预览

`Load Custom Textures` 可以跑出球体，`Ascii Art` 可以编译，`oilArt` 可以显示纸色，`STARRY NIGHT` 可以产生暗图；这些都只能证明 pass 没崩，不能证明媒体资源完整。

### 外部资源不是模型资源

当前这一组代表主要依赖 texture、video、music、musicstream、cubemap、feedback buffer 和生成型 atlas。它们不是传统 mesh/model 资源。若用户问“能不能拿模型”，要先看资源类型；Shadertoy 常见做法是用程序几何、SDF、体数据缓存或纹理高度替代 mesh。

### Metadata 不是最终事实

`musicstream` 可能只是原作播放语境；`texture` 可能是核心高度场；源码注释里的 `SetTexture` 可能没有进入 metadata。最终判断要同时看 metadata、source、deep doc、local sample 和 input binding。

### Fallback 是学习工具

媒体依赖 shader 必须有可解释 fallback：缺 video 显示测试图，缺 audio 显示合成 FFT，缺 cubemap 显示方向色，缺 texture 显示棋盘或错误色。fallback 是学习工具，不是临时占位。

## 核心读法

### 1. 先写 channel manifest

每个 channel 固定记录：

| 字段 | 内容 |
|---|---|
| Channel | iChannel0/1/2/3、Buffer、Cube、Keyboard、Sound |
| Type | texture、video、music、musicstream、cubemap、volume、buffer、keyboard |
| Source | 本地路径、URL、生成 pass、metadata、源码注释 |
| Role | content、geometry、material、environment、data carrier、state、metadata-only |
| Required | hard、soft、debug-only、watch-context |
| Fallback | synthetic、checker、direction color、silent audio、static frame |
| License | source code、input asset、output image 分开记录 |

### 2. 看源码是否真的采样

搜索：

- `texture(iChannel`
- `texelFetch`
- `iChannelTime`
- `iMouse`
- keyboard key codes
- `mainSound`
- `SetTexture` 注释
- `iFrame` / feedback init

metadata 和缩略图只能辅助，不能替代源码判断。

### 3. 做预览健康检查

按资源类型输出：

| 类型 | 健康检查 |
|---|---|
| texture | 原图、尺寸、色彩空间、mipmap、wrap/filter、fallback。 |
| video/webcam | 当前帧、播放时间、宽高比、是否黑帧、是否权限/解码失败。 |
| music | waveform、FFT、采样行、当前时间、合成 fallback。 |
| musicstream | 可访问性、`iChannelTime`、packet/beat/debug 状态、warm-up。 |
| cubemap | face/方向、清晰/模糊版本、seam、代理几何匹配。 |
| generated atlas | 初始化帧、tile layout、channel 内容、上一帧复用。 |
| buffer state | 状态像素、reset 条件、resolution changed、settle 帧数。 |

### 4. 区分可替换与不可替换

| 资源角色 | 替换难度 | 原因 |
|---|---|---|
| 通用噪声/blue noise | 低 | 可用程序噪声或本地默认纹理替代。 |
| 材质 bump/detail | 中 | 形体仍成立，但质感会变。 |
| 视频/照片内容源 | 高 | 画面语义来自输入内容。 |
| Cubemap + 手调 proxy | 高 | 代理几何和环境图绑定。 |
| Musicstream 数据包 | 极高 | 内容编码在音频里，缺资源无法恢复。 |
| 生成型 atlas | 不可直接替换 | 必须先保证生成 pass 正常。 |

## 常见误解

- 误解 1：能跑就说明资源完整。很多媒体 shader 缺资源也能输出 fallback 或近黑画面。
- 误解 2：musicstream 都是音频响应。必须看源码是否采样 audio texture 或只用 `iTime`。
- 误解 3：video shader 黑屏是算法坏了。先查 video frame、宽高比、CORS/解码和 fallback。
- 误解 4：cubemap 就是天空盒。它可能是投影材质、反射环境，也可能是伪 3D texture 数据库。
- 误解 5：缺纹理可以随便换一张。若纹理进入高度、代理几何、色度或 packet 解码，替换会改变算法语义。

## 练习路线

### 练习 1：资产 manifest

为 `Load Custom Textures` 写完整 manifest，并做四联预览：无输入、只地表、地表+云、地表+云+夜光。

### 练习 2：video 输入诊断

用 `Ascii Art` 或 `Extruded Video Image` 做输入诊断页：原帧、宽高比、灰度、block/height、最终输出。让黑屏能明确落到“视频帧为空”或“算法层失败”。

### 练习 3：music 类型对照

把 `Gameboy`、`oilArt`、`Fantasy Escape` 放在一页对照：music texture 实时可视化、musicstream 数据通道、metadata-only 观演语境。显示各自需要的前端运行能力。

### 练习 4：cubemap 双角色

用 `Reprojection II` 和 `Copper / Flesh` 对照：一个 cubemap 是环境/材质图，一个 cubemap 是伪 3D volume。分别画采样方向、face/channel、代理几何和数据布局。

### 练习 5：黑屏排查表

选 `STARRY NIGHT`，按顺序导出 Buffer A 状态、Buffer B atlas、云图、月面 alpha、Image。写出“最终黑屏但中间 buffer 正常/异常”两种结论路径。

## 前端展示建议

### 媒体状态卡片

在 shader 详情页显示：

- channel 类型和本地绑定状态。
- 资源角色：content、geometry、material、environment、data、state、metadata-only。
- 是否 hard dependency。
- 当前 fallback。
- 许可状态和本地路径。

### 输入预览 Strip

每个媒体案例都应能展示：

- raw input。
- normalized/aspect-corrected input。
- derived signal：gray、height、FFT、packet、cubemap direction、atlas slice。
- final output。

### 失败原因提示

预览异常时用具体原因：

- video frame missing。
- audio/musicstream unavailable。
- channel metadata mismatch。
- generated atlas not initialized。
- cubemap/proxy pair incomplete。
- custom SetTexture assets not archived。

### AI 检索 Chunk

把媒体依赖拆成可检索 chunk：

- 资源 chunk：channel、type、source、license、local path。
- 角色 chunk：content/geometry/material/environment/data/state。
- 预览 chunk：当前能力、fallback、缺口、warm-up。
- 改写 chunk：可替代资源、不可替代资源、推荐 fallback。

## 推荐阅读顺序

1. #153 Ascii Art，理解 video 输入缺失和最小字符化后处理。
2. #122 Gameboy，理解 music texture 的 FFT/waveform 仪表。
3. #168 Load Custom Textures，理解自定义贴图归档和 manifest。
4. #159 Extruded Video Image，理解 video 如何进入几何。
5. #572 notebook drawings，理解 video/webcam 后处理对输入质量的依赖。
6. #195 Reprojection II，理解 cubemap + 代理几何。
7. #223 Copper / Flesh，理解 cubemap 作为伪 3D volume。
8. #163 STARRY NIGHT，理解生成型 atlas 和黑屏诊断。
9. #349 oilArt，理解 musicstream 数据通道和长帧 warm-up。
10. #148 Fantasy Escape / #275 Then and Before，理解 metadata-only musicstream 与固定时间线。

## AI 检索与改写用途

当用户提出“这个 shader 黑屏是不是坏了”“musicstream 未支持是不是爬虫没拉到”“这个效果能不能不用视频”“能不能替换 cubemap/贴图”“我想把视频变 3D 浮雕”“这个 shader 是否用了模型资源”时，AI 应先命中本簇，并返回：

- 资源审计：channel manifest、源码采样证据、当前本地绑定状态。
- 预览判断：缺资源、缺权限、缺 warm-up、atlas 未初始化还是算法失败。
- 替代方案：synthetic audio、static frame、checker texture、direction cubemap、程序噪声、生成型 fallback。
- 风险说明：许可证、外部资产、metadata-only、不可替换数据通道、非模型资源。
