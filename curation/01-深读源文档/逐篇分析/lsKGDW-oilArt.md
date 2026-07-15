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

### 整体流程伪代码

```text
引用 公共逻辑::反馈状态生命周期

函数 f音频解码Buffer(当前像素, 当前音频时间, 上一帧自身, 单声道数据流):
    [1] 如果 像素超出 500 * 220 工作区则丢弃
    默认输出 = f读取上一帧自身或上一流水行(当前像素)
    采样率 = f读取上一帧保存的 pilot 检测结果()
    [2] 如果 当前像素属于重采样行:
        用半径 7 的 f窗化 sinc 对 waveform 行做 15 taps 重采样到 44.1 kHz
        写入双极性波形缓存
    [3] 如果 当前像素属于 16 行频带区:
        创建 4 个目标频带累积器
        对 160 个缓存样本:
            更新 4 个复数 DFT 累积器
        写入载波/DC 复数、4 路位置相位、48 路亮度系数或 8 路色度系数
    [4] 如果 当前像素属于 packet 定位与归约区:
        由载波过零、DC 相位和幅度阈值定位 packet
        通过两级每组 8 项归约留下稀疏候选及误差
    [5] 如果 音频时间超过 1.5 秒且候选 block 坐标匹配:
        仅在新误差更小时写回该 block 的频域数据
        原位恢复低分辨率色度并扩散尚未收到的色度
    如果 音频时间位于 1.1 到 1.5 秒:
        由 pilot 半周期保存 44.1、48、88.2 或 96 kHz 索引
    输出当前解码状态供下一帧继续

函数 f重建BufferC(像素坐标, 帧号, 当前 A, 当前 B, 上一帧 C, 噪声纹理):
    [6] 如果 帧号为 0:
        输出纸色 (0.815, 0.815, 0.815, alpha=0)
        返回
    [7] 读取当前 8 * 8 block 在 A/B 的误差，选择存在且误差更小的一路
    [8] 按 JPEG zigzag 地址读取 48 个亮度 DCT 系数并做 8 * 8 IDCT
    线性采样所选解码器的低分辨率色度，合成并钳制 RGB
    [9] 如果 block 已收到:
        用上一帧偏移颜色与新重建色按 alpha^2 混合
        alpha = f最小值(1, 上一帧 alpha + 1 / 45)
    否则:
        用噪声抖动地址，从上一帧 C 的四邻域按较弱梯度方向扩散填色
        保留 alpha
    输出当前重建颜色供下一帧继续

函数 f最终Image(像素坐标, 分辨率, 当前 A, 当前 C, 噪声纹理):
    [10] 如果分辨率小于 500 * 280:
        输出三阶二维多项式缩略图和播放图标
        返回
    把 496 * 279 图像等比缩放到窗口内
    [11] 从当前 C 读取中心与四邻域，应用高通锐化
    [12] 对 C 的 3 * 3 邻域建立 16 桶亮度直方图
    选择计数最多的桶，用其平均亮度替换原像素亮度并保留原色度
    混入 30%，再用噪声和差分压纹调制，画外区域输出黑色
```

### 逻辑梳理

1. 四个 Pass 的数据顺序是两路同构 `Buffer A/B` 解码器、`Buffer C` 图像重建、`Image` 显示；A/B 各自读取上一帧自身，C 读取当前 A/B 与上一帧自身，Image 默认读取当前 C。
2. A/B 的两个 `musicstream` 是承载同一图像 packet 的冗余数据流，不是左右声道、普通配乐、Sound Pass 自合成或 Shadertoy FFT 可视化；解码器从 waveform 行读取单声道红通道原始样本并自行做 DFT。
3. A/B 先在 pilot 时间窗识别采样率并用 15 taps sinc 统一重采样，再让 16 行片元各自对 160 样本累计 4 个频带，恢复载波、位置相位、亮度和色度系数。
4. packet locator 用载波过零与 DC 相位细化位置，跨反馈帧把候选列表分两级归约，再按 block 坐标和更小误差把系数写入 64×35 个图像块的状态区。
5. C 为每个 8×8 block 比较 A/B 误差，读取所选一路的 48 个亮度系数和低分辨率色度；已收到块用 alpha 在 45 帧内显影，缺失块从上一帧邻域持续扩散。
6. 默认大分辨率 Image 对 C 做五点高通和 3×3/16 桶 oilify；小于 500×280 时完全绕过解码结果，只画程序缩略图。A 仅在关闭状态的 decoder/sample-rate 调试分支中显示。
7. 唯一 PNG 是 256×256 RGB 随机噪声，C 用于笔刷偏移和缺块抖动，Image 用于 oilify 分桶扰动及压纹；远程音频未落成本地资产，缺流或缺少长时间运行就无法恢复原画。

### 关键算法

**1. 三条反馈状态链。** 本例真实符合[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)：A/B 通过 `iChannel1` 读取各自上一帧，按行把中间结果从 `8..23` 推到 `24..71` 并写回；C 在首帧明确写纸色，之后读取上一帧颜色/alpha、注入当前 A/B 解码块、扩散缺块再写回。A/B 没有显式 `iFrame==0` 初始化，依赖运行时初始 Buffer 内容；分辨率变化也没有重置分支。

**2. waveform 重采样而非视觉 FFT。** A/B 在 `y=0.75` 读取音频纹理 waveform 行的红通道，每个目标样本用 `n=-7..7` 共 15 次纹理采样和 Hamming 窗 sinc 权重，按检测到的采样率重采样到 44.1 kHz。超出 500 样本缓存时写 `128/255`，随后映射为 `2v-1≈0.00392` 的近零基线。没有读取 Shadertoy FFT 行，也没有左右声道处理。

**3. 160 点定频 DFT。** 每个频带区片元创建 4 个 `FFTBand`，对上一帧波形缓存的连续 160 样本循环更新，共 640 次复累积；16 行合计覆盖 61 个有效频带。幅度乘 127 得系数大小，`FFTBand_angle>=0` 提供符号；位置元数据则用 4 个频带的量化相位恢复 6 bit x/y block 地址。循环停止条件固定为 160，不是收敛迭代。

**4. packet 定位与跨帧归约。** 行 72 比较相邻三个载波/DC 复数，在载波 x 分量过零且方向正确时，以 DC 相位离 `±90°` 的误差选择 `delta=-1/0/+1`；行 73、74 每帧各把 8 项压成 1 项，多个候选冲突就拒绝。编码端的 6 packet 冗余存在于音频内容中，shader 没有六次解码循环。

**5. 误差最小写回、色度预测与 pilot 边界。** 数据阶段只接受 block 地址匹配且 `new_err<old_err` 的 packet，12 个 `vec4` 保存 48 个亮度系数，另两组保存 8 个色度系数；缺色度时四邻域平均，收到后原位做 2×2 低频 IDCT。pilot 用检测到的两个同步位置半周期匹配 160/174/320/348 样本，对应四种采样率。源码声称 pilot 时把波形直接注入 `y=8`，但后面的 `8<=y<24` DFT 分支会在同一片元再次覆盖 `fragColor`，注释与实际执行顺序冲突。

**6. C 的初始化条件。** C 在函数最后用 `iFrame==0` 覆盖所有前述计算为纸色和 alpha 0；从第二帧才开始重建。工作区只处理至约 500×280，超出片元 `discard`。这正是反馈可控初态，而不是从未定义颜色直接扩散。

**7. 双路选择。** 每个 8×8 block 从 A/B 的错误槽读取 `blockA/blockB`：两路都存在取较小者，只有 A 存在取 A，其余取 B。两条流的 GLSL 除文件首行 Pass 名外完全相同，延迟和冗余来自两个不同 musicstream 内容，不是代码中的时间偏移。

**8. 48 系数亮度 IDCT 与色度合成。** C 用 12 次 `C(x,y)*dct(...)` 向量运算展开标准 zigzag 的前 48 个 8×8 亮度频率，其余 16 个高频等同为零；`val=0.5+dot(val4,vec4(.135))` 还原亮度。色度从 A/B 的低分辨率区域线性采样并乘 `.55`，最终 RGB 钳到 `[0,1]`。

**9. 每帧推进的显影与缺块扩散。** 收到块时，C 先用噪声控制的曲线偏移读取上一帧颜色，以 block 左上状态的 `old.a^2` 混入新 IDCT 结果，并把 alpha 每帧加 `1/45`，约 45 帧完全显影。未收到块时保留 alpha，用噪声抖动后的四邻域计算横纵梯度，优先沿较弱梯度扩散并偏向竖直邻居；没有误差收敛判断，只要块缺失就每帧继续。

**10. 小窗口程序缩略图。** 任一分辨率低于 500×280 时，`drawThumbnail` 用 16 组三阶二维多项式系数、12 像素量化和解析播放三角绘图，完全不读取 C 或噪声；函数只赋 `fragColor.rgb`，alpha 未显式写入。

**11. 五点高通锐化。** 默认分支先读 C 中心，再计算 `(8*center-left-right-up-down)*0.25`，即中心权重 2、四邻域各 `-0.25`，总权重仍为 1。包括初始中心在内是 5 次 C 采样，没有 ringing 抑制的额外阈值。

**12. 16 桶 oilify 与噪声压纹。** 3×3 邻域共 9 次 C 采样，每点按 `floor(0.5+15*luma+d)` 入桶，桶中只累计亮度和计数；选最大计数桶后用 `q.x/q.y` 替换原像素亮度，保留 `org-luma` 的色度，再与锐化结果混合 30%。默认 Image 每像素合计约 15 次 C 采样和 3 次噪声采样；这不是笔刷模拟或图像解码，只是最终风格化。

### 难点效果怎样形成

- **载体层：** 图像 block 地址、48 个亮度 DCT 和 8 个色度 DCT 被编码进单声道 mp3 的频带幅度/相位；pilot、重采样、载波同步和双流冗余共同抵抗采样率与压缩链路变化。
- **状态层：** A/B 把音频窗口、DFT、定位、归约和 block 存储摊到纹理行与连续帧；C 再把“是否收到 block”转成 alpha 生命周期。成图需要音频时间推进和足够多帧，单帧不是完整算法状态。
- **重建层：** 低频优先的 48 系数 IDCT给出可读亮度，低分辨率色度补色；缺块扩散主动把暂缺数据变成方向性笔触，收到块再用 45 帧渐显覆盖。
- **美术层：** 五点高通恢复块重建锐度，oilify 用局部主亮度桶统一块面，随机纹理同时打散低样本直方图和制造压纹。
- **删层验证：** 关闭 `DO_OILIFY` 与 `DO_SHARPEN` 后仍会得到由音频 packet 恢复的彩色图像，证明油画层不是解码核心；关闭 `DO_DUAL_DECODING` 只用 A 时管线仍能工作，但丢帧或高采样率下可选 packet 更少、缺块扩散区域会更久。删除 C 的自反馈则 alpha 无法逐帧增长，缺块也不能从邻域传播，显影过程直接失效。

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
