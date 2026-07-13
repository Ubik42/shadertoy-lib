# oilArt

```yaml
id: lsKGDW
name: oilArt
author: and
source_url: https://www.shadertoy.com/view/lsKGDW
local_folder: assets/love-top-1000/000349-lsKGDW-oilArt
thumbnail: assets/love-top-1000/000349-lsKGDW-oilArt/thumbnail.jpg
render_sample: artifacts/render-samples/lsKGDW-oilArt.png
deep_status: reviewed_visual_and_code_audio_image_codec_cc_by_nc_sa
```

## 简介

一个把图像藏进 mp3 音频流、再在 Shadertoy 中恢复成油画画面的工程实验。Buffer A/B 从两路音频流中做 pilot 采样率检测、windowed-sinc 重采样、频带相位解码和 DCT packet 定位；Buffer C 选择更可靠的解码结果并做 JPEG-like 8 x 8 IDCT 与缺块补全；Image pass 最后做 sharpen、oilify 分桶和画笔式显影。适合学习“音频不只是反应源，也可以是数据载体”。

## 视觉理解

当前缩略图和本地样本都接近灰白噪声/纸面底色，没有呈现完整油画。这不是普通“shader 画坏了”的情况，而是作品机制决定的：图像数据被编码在两个 SoundCloud `musicstream` 中，需要音频时间推进、相位解码、buffer 积累和缺块补全之后才会逐步形成画面。单帧离线预览缺少音频数据源时，只会看到初始化纸色、噪声态或黑屏。

从作品描述和源码看，最终目标是一张被音频数据恢复出来的绘画图像，再叠加 sharpen、oilify 和 brush reveal。它更像一个“用 Shadertoy 做数据传输/图像解码”的工程实验，而不是常规图像处理滤镜。学习价值主要在音频编码、packet 定位、DCT/IDCT 重建和最终风格化之间的管线关系。

## 代码理解与教学拆解

### 当前代码阅读

这是 Image + Buffer A + Buffer B + Buffer C 的四 pass 系统。它没有模型资源；关键外部资产也不是普通背景音乐，而是两路 `musicstream`，图像内容被编码在音频频谱/相位里。两个解码 pass 之后，Buffer C 才把恢复出的块重建成图像，Image pass 再做最终显示和油画化。

Buffer A 和 Buffer B 是同一套音频解码器。作者在注释里说明：音频流由 160 samples 的 packet 组成，每 6 个 packet 做冗余，以抵抗 mp3 压缩、浏览器 WebAudio analyzer 的 512 buffer 限制和帧率波动。编码中可用 61 个频带：一个低频 carrier 做 packet 同步，4 个频带用量化相位编码图像 block 位置，48 个频带交错存亮度 DCT 系数，8 个频带存色度系数。

解码器首先用开头 pilot tone 推断采样率。因为 Shadertoy 不能稳定拿到真实 WebAudio sample rate，代码在 `iChannelTime[0]` 的 1.1 到 1.5 秒之间检测 pilot，再在 44.1、48、88.2、96 kHz 中选择。随后用 `windowedSinc` 对输入波形重采样到 44.1 kHz，保证 packet 解析和 FFT 频带位置一致。

频带分析由 `FFTBand_create` / `FFTBand_update` 完成。每个 band 维护一个复数累积器，`FFTBand_angle` 给相位，`FFTBand_amplitude` 给幅度。位置编码不用幅度，而用 `decodePhase` 从四个相位恢复 block 坐标；这是因为 mp3 会显著改变低频幅度，但相位量化相对更可靠。代码还用 fundamental 和 DC 分量做 packet locator，在 carrier 过零/相位接近 90 度的位置判断一个 packet 是否有效。

解出的 packet 并不会直接变成像素。Buffer A/B 先把 packet 分配到对应 block，并记录误差、是否有 DC、亮度 DCT 系数和色度预测。Buffer B 之所以存在，是为了用稍有延迟的第二路音频流冗余解码，当帧率掉落或采样率较高时提高可靠性。

Buffer C 是图像重建层。它比较 Buffer A/B 对同一个 block 的误差，选择更可信的一路；然后按 JPEG-like zigzag 顺序取 8 x 8 亮度 DCT 系数，调用 `dct` 权重做 IDCT，恢复 496 x 280 图像平面的亮度。色度来自解码器重建的低频色度块，再叠加到亮度上。缺失 block 则用周围像素扩散和带噪声的 stylized fill-in 填补，已有 block 的 alpha 会逐帧增长，形成“画笔逐步显影”的 reveal 效果。

Image pass 才是最终美术处理。小分辨率或预览模式下，`drawThumbnail` 用三阶二维多项式直接画一个近似缩略图，并叠加播放按钮；正常模式下，它从 Buffer C 取恢复图像，先用高通滤波做 sharpen，再用 `oilify3` 做 3 x 3 邻域的 16 桶亮度直方图，选择像素最多的亮度桶作为主笔触色。这个 oilify 不是解码核心，只是让恢复图像更像油画块面。

### 教学拆解

建议按六层学习：

1. 先把它当作数据传输系统，而不是画图 shader。核心问题是“如何把一张图拆成 packet，塞进 mp3，再从 WebAudio analyzer 中恢复出来”。
2. 再读音频预处理。pilot tone、sample rate 推断和 windowed-sinc 重采样解决的是浏览器和 SoundCloud 链路不稳定的问题。
3. 再读频带解码。`FFTBand_update` 是小型 DFT 累积器，amplitude 用于可信度，phase 用于 block 坐标和符号编码。
4. 再读 packet / block 映射。160 samples packet、6 packet 冗余、carrier 同步、DC 校验和 error minimization 共同决定某块数据能否被接受。
5. 再读 Buffer C 的 IDCT。这里把频域亮度系数恢复成 8 x 8 像素块，并用色度插值和缺块扩散让不完整数据也能逐渐可读。
6. 最后读 Image pass 的 oilify。油画效果是后处理：亮度分桶、主桶平均色、噪声微扰和高通锐化共同形成笔触感。

练习时可以先打开 `DEBUG_SAMPLERATE` 和 `DEBUG_DECODER` 看解码内部状态；再在 Buffer C 只显示 block alpha，观察哪些块被接收；然后关闭 oilify，仅看 IDCT 重建；最后恢复 sharpen/oilify，对比滤镜前后的图像结构。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制。辅助关联：纹理、Cubemap、视频与外部媒体、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：进阶样本。

学习说明：

一个把图像藏进 mp3 音频流、再在 Shadertoy 中恢复成油画画面的工程实验。Buffer A/B 从两路音频流中做 pilot 采样率检测、windowed-sinc 重采样、频带相位解码和 DCT packet 定位；Buffer C 选择更可靠的解码结果并做 JPEG-like 8 x 8 IDCT 与缺块补全；Image pass 最后做 sharpen、oilify 分桶和画笔式显影。适合学习“音频不只是反应源，也可以是数据载体”。

学习要点：
- 这是音频数据通道/图像编解码工程案例，不是普通油画滤镜；两路 musicstream 是主资产载体。
- Buffer A/B 是冗余解码器：pilot sample-rate detection、`windowedSinc` 重采样、`FFTBand_update` 小型 DFT、`decodePhase` 相位坐标解码共同定位 packet。
- 对压缩音频承载数据时，phase 有时比 amplitude 更可靠；160 samples packet、6 packet redundancy 和 error minimization 是抗 WebAudio/SoundCloud 不稳定的关键。
- Buffer C 做 JPEG-like 8x8 IDCT、色度重建、缺块扩散和 brush reveal，把频域 packet 变成可逐帧显影的图像。
- Image pass 的 sharpen 与 `oilify3` 是最后美术层；学习时应先看解码和重建，再看油画化。

练习方向：
- 第一阶段打开 samplerate/debug 视图。确认 pilot tone 能识别 44.1/48/88.2/96 kHz 之一，并记录 `iChannelTime` 与实际播放时间是否同步。
- 第二阶段检查音频 packet。只显示 packet locator、block id、packet error 和 block alpha，观察哪些图像块被音频数据成功接收。
- 第三阶段比较两路冗余。分别关闭一路 musicstream、只用 A、只用 B、两路合并，记录误差选择和缺块扩散如何影响恢复结果。
- 第四阶段做 8x8 DCT/IDCT 小实验。重建一个灰度块，再对照 Buffer C 的块状图像恢复，先理解频域图像块再看油画滤镜。
- 第五阶段拆 Buffer C 重建。关闭 sharpen/oilify，只看原始 IDCT 重建图，再逐步打开缺块扩散、brush reveal 和色度重建。
- 第六阶段拆 Image 美术层。逐步打开 sharpen、`oilify3` 16 桶滤镜、纸面显影和最终调色，确认油画只是最后美术层。
- 第七阶段模拟运行失败。测试缺一路 musicstream、两路都有、帧数不足、sample rate 错误四种情况，记录画面从纸色/噪声到完整图像的差异。
- 第八阶段写媒体边界。明确它是音频流承载图像数据和 shader 内解码案例，不是普通油画滤镜；图像来源、源码和音频资产授权需要分别处理。

### 学习拆解与前端展示补充

- 学习入口应是“音频流作为图像数据载体”。这篇的核心不是 oilify，而是两路 musicstream -> packet/phase 解码 -> DCT/IDCT 图像重建 -> 油画后处理。
- 前端应提供解码状态面板：pilot sample rate、packet locator、两路 decoder 误差、block id、block alpha、A/B 选择、IDCT 重建、缺块扩散、brush reveal、oilify 前后。缺音频时要明确显示失败原因。
- 调试图建议包括 samplerate debug、FFT band amplitude/phase、packet map、block coverage、raw IDCT、chroma reconstruction、missing block fill、sharpen、oilify bucket 和最终图。
- 可交互参数建议包括真实/合成音频源、warm-up 帧数、只用 A/只用 B/合并、显示 block alpha、关闭 oilify、关闭 sharpen、sample rate 假设和 debug mode。它需要长帧运行，不适合单帧评价。
- 前端展示建议：详情页做“媒体解码管线”而不是普通 shader 预览，首屏显示当前是否拿到两路 musicstream、解码进度和 block 覆盖率；油画成图放在最后一层。

## 其他信息

### 可复用技巧

- 音频/FFT 纹理可以作为低带宽数据通道，不只用于音乐可视化。
- 对压缩音频中的数据，phase 有时比 amplitude 更适合承载离散编码。
- 真实平台链路不稳定时，pilot tone、冗余 packet、双路解码和 error minimization 比单次解码更可靠。
- JPEG-like 的 DCT/IDCT 思路可以用在 shader 里做块状图像重建或渐进式加载。
- 缺块补全不一定追求真实，可用周围扩散、噪声和笔刷 alpha 把技术缺陷转化为风格。
- Oilify 的核心是局部亮度直方图主桶，不需要复杂笔刷纹理也能产生块面感。

### 局限

- 本地没有拿到两路 SoundCloud 音频数据时，预览会停在纸色、噪声或黑屏，不能代表完整作品。
- 它强依赖 WebAudio analyzer、`iChannelTime`、多帧反馈和足够长的播放时间，离线截图要专门做长帧 warm-up。
- 作品描述标注原始绘画来源，源码注释为 CC BY-NC-SA 3.0；再利用时要单独处理图像和代码许可。
- 这不是通用图片加载方案，工程成本高，适合作为“shader 数据载体”研究样本。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：高优先级；它是 top 1000 中极少见的“音频流承载图像数据 + shader 内解码”案例，适合补入“音频/媒体作为数据通道”和“图像重建”章节。
- 视觉复查：本地和缩略图接近灰白纸面/噪声态，符合缺少音频数据时的初始化表现；最终目标应是解码后的绘画图像及油画化处理。
- Pass / 状态结构：Buffer A/B 两路冗余音频解码；Buffer C 选择可信 block、执行 IDCT、缺块扩散和 brush reveal；Image 做缩略 fallback、sharpen、oilify 和调试显示。
- 源码关键点：160 samples packet、6 packet redundancy、pilot tone sample-rate detection、`windowedSinc` 重采样、`FFTBand_update` 频带累积、`decodePhase` 相位位置编码、8 x 8 IDCT、16 桶 oilify。
- 资源判断：没有模型资源；`musicstream` 是主资产载体，外部 texture 主要用于噪声/辅助采样。
- 后续可扩展笔记：拆成“Shadertoy 音频数据通道”“mp3 相位编码与 packet 同步”“shader 中的 DCT/IDCT 图像重建”“Oilify 分桶滤镜”四个教学条目。

### 质量审计记录

- 审计日期：2026-07-08
- 审计结论：这条是音频数据通道/图像编解码工程案例，不应按“油画滤镜”或普通 music visualizer 处理。本地黑屏或纸面噪声是缺少两路 SoundCloud 数据和长时间 warm-up 的结果，不能代表最终画面。
- 技术定位：Buffer A/B 是两路冗余解码器，从 `musicstream` 波形中做 pilot sample-rate detection、`windowedSinc` 重采样、`FFTBand_update()` 小型 DFT、`decodePhase()` 相位坐标解码、packet locator 和 8x8 block DCT 系数写入；Buffer C 选择误差更低的一路、执行 JPEG-like IDCT、色度重建、缺块扩散和 brush reveal；Image pass 再做 sharpen、`oilify3()` 16 桶亮度直方图和调试视图。
- 运行依赖判断：两路 musicstream 是主资产，缺失时无法恢复图像；texture 主要提供噪声/辅助采样，buffer 历史用于跨帧积累。这个案例对本地查看器的要求不是“播放音乐”，而是稳定提供可解码音频波形、准确 `iChannelTime` 和足够长的反馈帧数。
- 许可判断：源码注释标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，且作品涉及原始绘画来源；知识库可作为技术拆解，复用成品图像或源码需单独处理授权。
- 学习拆解建议：先用 debug samplerate 看 pilot 是否识别，再看 packet locator / block alpha，再关闭 oilify 只看 Buffer C 的 IDCT 重建，最后比较 sharpen/oilify 前后效果。教学手册里应把它放到“音频/媒体作为数据载体”和“shader 内图像重建”交叉章节。
