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

输入
    当前像素与输出尺寸：像素空间位置、像素尺寸
    帧号与两路音频时间：整数帧号、单位=秒
    音频流 A/B：两路 SoundCloud musicstream，waveform 行 R 通道承载同一图像的冗余 packet
    噪声纹理：256x256 RGB 随机纹理，repeat + mipmap，非 sRGB

输出
    Buffer A/B 当前帧：各自的音频解码反馈纹理，保存波形、DFT、packet 候选、块系数、误差与色度
    Buffer C 当前帧：496x280 附近的重建图像状态，RGB=当前画色，A=块显影进度
    最终颜色：RGBA 显示输出；小窗口分支只定义 RGB，alpha 未定义

核心数据
    解码器状态 A/B：自反馈状态，各自读取上一帧自身并写当前帧
    packet 候选：音频缓存位置与相位误差，跨行、跨帧两级归约
    图像块状态：64x35 个 8x8 亮度块，48 个亮度系数、8 个低分辨率色度系数与最小误差
    重建状态 C：上一帧颜色与 alpha，当前帧读取 A/B 后写回自身
    缺失资源风险：两路远程音频未落成本地资产，缺流时无法恢复目标绘画

Pass/模块依赖
    Buffer A 当前帧 <- 音频流 A 当前时间 + Buffer A 上一帧
    Buffer B 当前帧 <- 音频流 B 当前时间 + Buffer B 上一帧；GLSL 除 Pass 注释外与 A 相同
    Buffer C 当前帧 <- Buffer A/B 当前帧 + Buffer C 上一帧 + 当前噪声纹理
    Image 当前帧 <- Buffer C 当前帧 + 当前噪声纹理；Buffer A 当前帧仅被关闭的调试分支读取

顶层流程
    对 Buffer A 与 Buffer B 分别执行 f推进单路音频解码器:
        [1] 如果 当前像素任一坐标大于 (500, 220): discard
        当前整数位置 = floor(当前像素)
        上游历史位置 = 当前整数位置；若 y 位于 24..39、40..55、56..71 则 y -= 16
        当前输出 = 读取本解码器上一帧的上游历史位置
        pilot阶段 = 1.1 < 当前音频时间 < 1.5
        数据阶段 = 当前音频时间 > 1.5
        检测采样率 = 读取本解码器上一帧 (0,1).a，映射为 44.1/48/88.2/96 kHz，未识别时按44.1

        [2] 如果 y == 0 或 (y == 8 且 pilot阶段):
            源采样位置 = 数据阶段 ? x * 检测采样率 / 44.1 : x
            固定循环 n=-7..7:
                用 Hamming 窗 sinc 权重采 musicstream waveform 行 R 通道
            重采样值 = 加权和 / 权重和
            如果 源采样位置 >= 500: 重采样值 = 128/255
            当前输出 = (2 * 重采样值 - 1) 写满 RGBA

        [3] 如果 8 <= y < 24:
            为本行对应的 4 个目标频带建立复数 DFT 累积器
            固定循环 160 个上一帧 y=0 波形样本:
                更新 4 个复数累积器
            按行写载波/DC 复数、块位置相位、48 个有符号亮度系数或 8 个有符号色度系数
            如果 x >= 340: 当前输出 = 0
            注意：pilot 时 y=8 的重采样结果会被此分支随后覆盖

        [4] 如果 y == 72:
            比较上一帧 y=8 的相邻三个载波/DC 样本
            用载波过零定位粗 packet，用 DC 相位在 -1/0/+1 中细化，并输出位置增量与误差
        如果 y == 73 或 y == 74:
            从上一帧下一级读取 8 项，只保留恰好一个有效候选；多个候选冲突则拒绝

        [5] 如果 数据阶段:
            对当前块槽遍历本组最多 8 个候选
            如果候选块坐标匹配且新相位误差小于历史误差:
                写回 12 个 vec4 亮度系数槽和误差槽
            对匹配块的 8 个色度系数执行 2x2 低频 IDCT并原位写色度 RGB
        如果 当前像素位于色度区且历史 alpha < 0.5:
            用上一帧四邻域平均扩散尚未收到的色度
        如果 y == 1 且 pilot阶段:
            从归约候选的两个同步点测半周期，识别并保存采样率索引
        写本解码器当前帧状态

    Buffer C:
        如果 当前像素任一坐标大于 (500, 280): discard
        当前块 = floor(当前像素 / 8)
        块内坐标 = 当前像素在 8x8 块内的位置，并纵向翻转
        块历史状态 = 读取 BufferC_上一帧 的当前块左上角颜色与 alpha
        [6] 如果 帧号 == 0:
            写 BufferC_当前帧 = (0.815, 0.815, 0.815, 0)
            结束本片元
        [7] 读取 BufferA/B_当前帧 对应块误差；两路都存在时选误差较小者，仅 A 存在时选 A，否则选 B
        [8] 从所选解码器读取按 JPEG zigzag 排列的前 48 个亮度 DCT 系数，执行 8x8 IDCT
        读取并线性插值所选解码器的低分辨率色度
        新重建颜色 = clamp(重建亮度 + 0.55 * 色度, 0, 1)
        偏移历史颜色 = 用当前噪声控制曲线偏移后读取 BufferC_上一帧
        当前RGB = mix(偏移历史颜色, 新重建颜色, 块历史状态.a^2)
        [9] 如果 所选块误差 > 0.0001:
            当前alpha = min(1, 块历史状态.a + 1/45)
        否则:
            当前alpha = 块历史状态.a
            噪声抖动采样位置，从 BufferC_上一帧取中心与四邻域
            比较横纵绿色通道梯度，沿较弱梯度方向扩散，并额外偏向竖直邻居
            当前RGB = 扩散颜色
        写 BufferC_当前帧 = (clamp(当前RGB, 0, 1), 当前alpha)

    Image:
        [10] 如果 屏幕尺寸.x < 500 或 屏幕尺寸.y < 280:
            最终颜色.rgb = f绘制三阶多项式缩略图与播放图标(当前像素, 屏幕尺寸)
            返回；最终颜色.a 未写入
        画布坐标 = f把496x279图像等比内接到屏幕(当前像素, 屏幕尺寸)
        中心颜色 = texture(BufferC_当前帧, 画布坐标)
        [11] 锐化颜色 = (8 * 中心颜色 - 左 - 右 - 上 - 下) * 0.25
        [12] 固定遍历 BufferC_当前帧 的 3x3 邻域:
            以 0.33 * RGB和加噪声偏移映射到 16 个亮度桶
            每桶累计亮度和与样本数
        主桶 = 样本数最多的亮度桶
        油画颜色 = 保留中心色度，并把亮度替换为主桶平均亮度
        最终RGB = mix(锐化颜色.rgb, 油画颜色, 0.3)
        最终RGB *= 噪声亮度调制与对角差分压纹
        如果 画布坐标在 0..1 外: 最终颜色 = (0,0,0,0)
```

### 逻辑梳理

一句话心智模型：两条反馈解码器先把音频波形逐帧还原成图像块频域数据，第三条反馈把块逐帧显影并填补缺失区域，最后才叠加锐化和油画分桶。

1. **明确四个 Pass 的帧关系。** A/B 各自读取上一帧自身与各自 musicstream，C 在同帧读取 A/B 当前结果并读取自身上一帧，Image 再读取 C 当前结果；因此完整画面依赖音频时间推进和多帧状态积累，不是一次离线调用可得的普通滤镜。
2. **把两路音频视为冗余数据载体。** 两个 stream 承载同一图像的 packet，不是左右声道或配乐；A/B 的 GLSL 只有首行 Pass 名不同，各自从 waveform 行 R 通道读取原始样本，所以任一路缺失都会减少可选 packet，而两路都缺失就无法恢复原画。
3. **统一采样率后恢复频带。** pilot 时间窗先从同步点周期推断 44.1、48、88.2 或 96 kHz，数据阶段再用 15 taps 窗化 sinc 重采样到 44.1 kHz；16 行片元各对 160 个历史波形样本累积 4 个复数频带，产出载波、DC、块坐标相位及亮度/色度系数。
4. **跨帧定位并筛选 packet。** 载波过零给出粗位置，DC 相位在相邻三点中细化并形成误差；候选随后经 y=73、74 两级每组 8 项归约，只接受唯一候选，再按块坐标匹配和更小误差写入 64x35 块状态，因此更可靠 packet 可以覆盖旧结果。
5. **保留解码器的实现缺口。** A/B 没有 `iFrame==0` 初始化，初态依赖运行时反馈纹理内容；pilot 注释称 y=8 直接注入波形，但紧随其后的 `8<=y<24` DFT 分支会在同一片元覆盖输出，实际执行顺序与注释冲突。
6. **从双路频域块重建颜色。** C 对每个 8x8 块比较 A/B 当前误差，选出可用且更可靠的一路，用前 48 个 zigzag 亮度系数做 IDCT，再叠加该路低分辨率色度；首帧最终强制写纸色与 alpha 0，从第二帧才消费解码结果。
7. **用反馈制造显影与补洞。** 已收到块的 alpha 每帧增加 `1/45`，并以块左上角历史 alpha 的平方控制偏移旧色到新 IDCT 色的混合；缺块没有收敛或停止条件，每帧继续从 C 上一帧四邻域沿较弱梯度扩散，并用噪声打散采样位置。
8. **最后执行显示风格化。** 大窗口把 496x279 图像等比内接，先做中心权重 2、四邻域各 -0.25 的五点高通，再从 3x3 邻域建立 16 桶亮度直方图，保留原色度并混入 30% 主桶平均亮度，噪声同时控制分桶扰动与压纹。
9. **处理预览与资源边界。** 任一输出维度小于 500x280 时 Image 完全绕过 C，绘制程序缩略图且不写 alpha；唯一落地 PNG 只是随机噪声，两路远程 SoundCloud 音频未落成本地资产，所以缺流、音频时间不准或 warm-up 帧不足时只能看到纸色、噪声态或黑屏。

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
