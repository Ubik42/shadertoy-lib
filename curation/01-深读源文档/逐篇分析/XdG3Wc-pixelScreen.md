# pixelScreen

```yaml
id: XdG3Wc
name: pixelScreen
author: and
source_url: https://www.shadertoy.com/view/XdG3Wc
local_folder: assets/love-top-1000/000216-XdG3Wc-pixelScreen
render_sample: artifacts/render-samples/XdG3Wc-pixelScreen.png
deep_status: reviewed_code_audio_led_screen_black_render_explained
```

## 简介

一个 LED 屏幕音频可视化与 bloom 管线。shader 把音乐频谱沿 Hilbert curve 映射成像素屏内容，再通过多级降采样生成 bloom 和 anamorphic flare，最终叠加色差、噪声、logo 和 tone mapping。

## 视觉理解

本地截图几乎全黑，只能看到极暗的显示区域边界。缩略图显示目标画面应是琥珀色 LED 像素屏，屏幕里有由音频频谱映射出的块状亮度结构。结合源码和 pass 结构判断，本地黑屏不是目标画面，而是预览缺少或未正确驱动 music texture、FFT 行和反馈状态导致的受限采样。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::反馈状态生命周期
引用 公共逻辑::当前帧屏幕空间加权邻域Bloom
引用 公共逻辑::音频纹理的频谱与波形双行采样

输入
    当前像素：二维位置，像素空间，单位=像素
    屏幕尺寸、各通道尺寸：二维尺寸，单位=像素
    时间、帧号：标量；时间单位=秒
    iChannel0@Buffer A：音频采样器，外部 MP3 `music`；代码只读取 y=0.75 waveform
    iChannel1@Buffer A：状态采样器，Buffer A 上一帧，linear+clamp
    iChannel2@Buffer A：采样器，重复随机纹理，用于黑位噪声
    iChannel0@Buffer B/C/D：采样器，当前帧前一级 Buffer
    iChannel0..3@Image：采样器，当前帧 A/B/C/D

输出
    Buffer A：当前帧 RGBA；R=平滑音频/元数据，G=屏幕亮度，B=高光遮罩，A=像素罩与噪声底
    Buffer B/C/D：当前帧缩减结果；G=Bloom，B=横向 flare，其余通道为 0
    Image：RGBA 显示颜色；源码不显式写 A

核心数据
    音频表状态：Buffer A 左下 64×64 的 R 通道，跨帧读取上一帧并写当前帧
    元数据状态：Buffer A 的 (0,70)/(1,70)/(2,70) R 通道，保存上一帧分辨率与 `fract(iTime)`
    屏幕亮度：当前帧 A.G，来自上一帧 A.R 的弯曲镜像重采样，因此比新音频状态晚一帧
    高光遮罩：当前帧 A.B，非负 HDR 标量 `A.G^12*14`
    缩减链：当前帧瞬时 Pass 产物，B/C/D 依次约为 4×/16×/64×尺度，无反馈

Pass/模块依赖
    Buffer A 当前帧 = f更新音频状态并生成屏幕(Buffer A上一帧, music当前帧, 噪声纹理)
    Buffer B 当前帧 = f四倍缩减(Buffer A当前帧)
    Buffer C 当前帧 = f四倍缩减(Buffer B当前帧)
    Buffer D 当前帧 = f四倍缩减(Buffer C当前帧)
    Image 当前帧 = f合成发光屏幕(Buffer A/B/C/D当前帧)

顶层流程
    [1] 映射协议 = 六阶 Hilbert 曲线把左下 64×64 单元映射到 waveform，并绕三次后做三点高通
    [2] 反馈协议 = A.R 按自定义帧间隔做一阶平滑，首帧清零且分辨率变化时重置历史
    [3] 显示协议 = A.G 从上一帧 64×64 音频表重采样并强对比塑形，A.B/A.A 派生高光与噪声
    [4] 缩减协议 = B/C/D 每层对 G 做 25-tap 均值、对 B 做 8-tap 横向累加
    [5] 合成协议 = Image 回加三层 Bloom、四层 flare、色散、循环伽马与色调映射

    弯曲坐标, 局部屏幕坐标 = f建立透视弯曲与镜像屏幕坐标(当前像素, 屏幕尺寸)
    当前音频值 = 0
    如果 当前像素位于左下 64×64：
        Hilbert位置 = f计算六阶Hilbert索引(floor(当前像素) / 64, 固定循环=6)
        音频横坐标 = fract(3 * floor(Hilbert位置 * 4096) / 4096)
        当前音频值 = 3 * f采样Waveform(音频横坐标)
        当前音频值 -= f采样Waveform(音频横坐标 - 1/音频纹理宽)
        当前音频值 -= f采样Waveform(音频横坐标 + 1/音频纹理宽)
    上一帧A = f采样BufferA上一帧(当前像素)
    如果 记录分辨率 != 当前分辨率：上一帧A = vec4(0.8 * 当前音频值, 0, 0, 0)
    如果 帧号=0：当前音频值=0；上一帧A=0
    帧间隔 = f由当前与上一帧小数时间求最短环距()
    平滑系数 = f由帧间隔换算指数平滑系数(目标60fps参数=27.57142)
    Buffer A.R = mix(上一帧A.R, 当前音频值, 平滑系数)

    采样坐标 = f把局部屏幕坐标映射到64×64状态表(局部屏幕坐标)
    Buffer A.G = f以五次连续smoothstep改造双线性采样(Buffer A上一帧.R, 采样坐标)
    Buffer A.G = f应用侧屏门控像素罩六次smoothstep与三次幂(Buffer A.G)
    Buffer A.B = pow(Buffer A.G, 12) * 14
    Buffer A.A = f生成像素暗角并叠加随机黑位噪声(局部屏幕坐标, iChannel2)
    在指定元数据纹素把 Buffer A.R 改写为当前宽、高与 `fract(时间)`

    Buffer B = f缩减亮度与横向高光(Buffer A当前帧, 层级=1)
    Buffer C = f缩减亮度与横向高光(Buffer B当前帧, 层级=2)
    Buffer D = f缩减亮度与横向高光(Buffer C当前帧, 层级=3)

    基础颜色 = f由BufferA当前帧两次采样生成灰度色边与噪声底()
    Bloom = 0.2 * sum(f采样BufferB/C/D当前帧的G通道)
    合成颜色 = f把Bloom与最粗两层雾化回加基础颜色(基础颜色, Bloom)
    合成颜色 = f应用循环RGB伽马亮度归一化屏幕边缘与位图Logo(合成颜色, 时间)
    flare = Buffer A.B + f采样BufferB当前帧.B + f采样BufferC当前帧.B + f采样BufferD当前帧.B
    合成颜色 += flare * (0.05, 0.2, 5) * 0.0008
    Image.RGB = f有理压缩开方编码与逐通道非线性(合成颜色)

关键子过程
    函数 f缩减亮度与横向高光(上游: 当前帧采样器, 层级) -> RGBA瞬时结果：
        如果 当前像素超出本层横向工作区：discard
        高光 = 0
        循环横向 tap 0..7，共 8 次：高光 += 0.25 * f采样上游B通道(层级坐标)
        如果 当前像素位于本层二维工作区：
            Bloom = 0
            循环 5×5 共 25 次：Bloom += 0.04 * f采样上游G通道(层级坐标)
        返回 (0, Bloom, 高光, 0)
        高光权重总和=2，逐层放大；Bloom 权重总和=1
```

### 逻辑梳理

一句话心智模型：先用 Hilbert 曲线把 waveform 写入跨帧 64×64 音频表，再把上一帧表投影成像素屏，最后用当前帧三级缩减链制造 Bloom 与横向 flare。

1. **确认音频与反馈输入。** Buffer A 的 iChannel0 是外部 MP3 `music`，源码只读 `y=0.75` waveform；iChannel1 是 A 上一帧，iChannel2 是重复噪声纹理。没有 Sound Pass，音频既是被空间重排的数据，也不是单一全局亮度控制。
2. **把一维波形铺成二维状态表。** 左下 64×64 纹素通过固定 6 次 Hilbert 迭代映射到 4096 个线性位置，再绕三次并读取中心与左右邻居做三点高通。产出的当前音频值只写入 A.R 的状态区，供后续帧形成屏幕。
3. **按帧间隔推进平滑状态。** A 从三个元数据纹素读取上一帧分辨率和 `fract(iTime)`，首帧清零，分辨率改变时把历史重置为当前值的 0.8 倍，再计算帧率补偿的一阶平滑。时间差为 0 时存在除零；先写入 A.G 的 `last.x*exp_scale` 随后被纹理采样覆盖，因此 `exp_scale` 不影响最终画面。
4. **从上一帧状态生成当前屏幕。** 弯曲、镜像后的屏幕坐标回采上一帧 A.R，所以 A.G 比本帧新写的平滑音频再晚一帧；五次插值塑形、六次强对比、像素罩、边缘与侧屏门控把它变成亮度。A.B 保存 `G^12*14` 高光，A.A 保存像素罩与随机噪声，成为后期输入。
5. **建立当前帧多尺度链。** Buffer B、C、D 依次读取本帧上游，形成约 4×、16×、64×尺度的工作区；每层 G 做 25-tap 单位权重核，B 做 8-tap 总权重 2 的横向核。它们没有反馈或收敛条件，当前帧 D 完成后即可统一合成。
6. **按用途回收四层信号。** Image 两次读取 A 保留锐利屏幕与轻微色边，三层缩减 G 形成不同半径 Bloom 和雾，A/B/C/D 的 B 通道形成蓝色占优的 anamorphic flare。删除三层 G 回加仍保留屏幕、色边与 flare，但大面积光晕和雾状介质会消失。
7. **完成发光装置外观。** 循环 RGB gamma、亮度归一化、边缘压暗、位图 Logo、有理动态范围压缩、开方编码与逐通道非线性依次消费合成颜色。源码不显式写 Image alpha，但 RGB 数据流完整闭合为彩色像素屏。

### 关键算法

**1. Hilbert 曲线把 waveform 变成二维屏幕。** `[1]` 对应 `hilbertCurve` 与 A 左下角分支，并复用[音频纹理的频谱与波形双行采样](../公共逻辑/音频纹理的频谱与波形双行采样.md)中的 waveform 行契约。六次循环把 64×64 格映射到 `[0,1)` 的 4096 个线性索引，量化后乘 3 并取小数，使同一波形沿曲线重复三次。每格读取中心、左邻、右邻三个 `y=0.75` 样本：

```text
f = 3*wave(l) - wave(l-1/W) - wave(l+1/W)
```

注释称其为 high-pass，但系数和为 1，不会消除常量。若宿主 waveform 的静音基线是 0.5，则输出仍为 0.5；若缺失音频返回 0，则输出为 0。它没有 FFT bin、频带压缩或音量归一化，视觉结构来自 waveform 样本本身。

**2. 帧率补偿的一阶反馈。** `[2]` 对应 A 的 `mix(last,fragColor,exp_alpha)`，复用[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)。源码用相邻帧 `fract(iTime)` 的最短环距估算 `delta_time`，再令 `exp_n=27.57142*(1/60)/delta_time`、`alpha=2/(1+exp_n)`。x 通道因此随帧间隔调整平滑速度。首帧和分辨率变化有明确重置，但时间差为 0 时会出现除零；源码没有 epsilon 防护。紧接着写入 `fragColor.y=last.x*exp_scale` 的值随后被另一条纹理采样无条件覆盖，`exp_scale` 对最终画面没有作用。

**3. 上一帧音频状态生成当前屏幕遮罩。** `[3]` 对应五次连续 `smoothstep` 塑形的改造双线性采样。A 在同一 pass 中只能从 `iChannel1` 读取上一帧 x，因此 y 显示比本帧刚写入的平滑 x 再晚一帧。64×64 状态先按弯曲、镜像后的 UV 重采样，再经过六次 `smoothstep` 和三次幂形成极端二值亮度；z=`y^12*14` 只保留最亮区域。音频先成为空间 mask，之后才进入发光后期，这是本例最重要的数据层级。

**4. 三层当前帧缩减核。** `[4]` 对应 B/C/D，并复用[当前帧屏幕空间加权邻域 Bloom](../公共逻辑/当前帧屏幕空间加权邻域Bloom.md)。每层 y 的 5×5 核固定 25 次采样，权重 `0.04` 总和为 1，没有额外 bright-pass；但上游 y 已被强对比塑形成亮 mask，所以表现得像亮部 Bloom。z 的 8 个横向 tap 每个权重 0.25，总权重为 2，故意逐层放大 flare。B、C、D 均无反馈和停止条件，位于工作区的像素分别执行最多 33 次纹理采样。

**5. 多尺度回加、色散与色调链。** `[5]` 对应 Image。基础 A 采样 2 次，Bloom 3 次，flare 再采样 B/C/D 3 次；加上直接复用的 `base_clr.z`，每像素共 8 次纹理读取。三层 y 先以 `0.2*(level1+level2+level3)` 回加，再把粗层少量混成雾；z 四层以蓝色权重 `(0.05,0.2,5)` 回加。之后的 `1.5*c/(1+c)` 压缩没有显式负值保护，依赖上游亮度非负。删除三层 y 回加后屏幕图案、色边和 flare 仍在，但大面积光晕与雾状介质消失。

### 难点效果怎样形成

**它不是频谱柱，而是音频数据重排。** Hilbert 曲线保持一维邻近关系的大部分局部连续性，64×64 像素因此沿曲线呈现 waveform 的明暗路径。改成普通行优先索引后，音频响应仍存在，但会变成横向扫描带，失去空间填充曲线的有机连接。

**发光分成二维 Bloom 与横向 flare 两条链。** y 通道经归一化 5×5 核跨三个尺度扩散，z 通道先用 `y^12` 提亮部，再用不归一化横向核累积。关闭 z 链，圆润 Bloom 仍保留，但蓝色长条耀斑消失；关闭 y 链则 flare 仍横向拉开，屏幕周围不再有均匀光雾。

**静音并不必然等于纯黑。** 三点所谓高通保留常量基线，w 通道还持续注入噪声；宿主若把静音 waveform 编码为 0.5，屏幕会保留经过反馈和强对比后的底图。只有音频纹理缺失并返回 0 时，x/y 主图才趋黑，但噪声底、Logo开关和后期结构仍可存在。
## 其他信息

### 可复用技巧

- Hilbert curve 可把一维音频频谱铺到二维 LED 屏，保留局部连续性。
- 多级 4x reduction 是在 Shadertoy 里做 bloom/flare 的经典做法。
- 音频可视化条目必须记录输入限制，不能用黑屏截图否定源码价值。

### 局限

- 本地渲染缺少有效 music 输入或反馈初始化，当前本地样张接近黑屏。
- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制。辅助关联：Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积、2D 形状函数、mask 与抗锯齿。难度 5，定位：进阶样本。

学习说明：

一个 LED 屏幕音频可视化与 bloom 管线。shader 把音乐频谱沿 Hilbert curve 映射成像素屏内容，再通过多级降采样生成 bloom 和 anamorphic flare，最终叠加色差、噪声、logo 和 tone mapping。

学习要点：
- Hilbert curve 可把一维音频频谱铺到二维 LED 屏，保留局部连续性，比简单逐行扫描更像有组织的像素矩阵。
- Buffer A 是主视觉/状态层，既做音频 filtering/shaping，也写入 LED 屏 mask、vignette、侧屏反射和反馈状态。
- 多级 4x reduction 是在 Shadertoy 里做 bloom/flare 的经典做法，Buffer B/C/D 分别服务亮部下采样、模糊和横向 flare。
- 音频可视化条目必须记录输入限制，不能用黑屏截图否定源码价值；本条需要真实或 synthetic FFT、反馈 settle 和中间 buffer 复查。

练习方向：
- 第一阶段建立 synthetic FFT。准备无音频时的合成频谱模式，确保本地 viewer 没有 music texture 时也能看到 LED 屏。
- 第二阶段映射频谱到 LED。把一维频谱采样映射到二维像素屏，对比行扫描、蛇形扫描和 Hilbert curve 的局部连续性。
- 第三阶段拆 Buffer A。加入音频 filtering/shaping、屏幕 mask、假 3D UV 扭曲、侧面反射和反馈写回，并导出频谱原值、LED mask、反馈后画面三张图。
- 第四阶段做 settle 对照。记录第 1、8、32、128 帧的反馈状态，说明黑屏/未 settle 与源码价值无关。
- 第五阶段实现 reduction chain。做 B/C/D 三级 4x reduction，逐级观察 bloom、blur 和 anamorphic flare 的亮度来源。
- 第六阶段拆 Image 合成。独立开关色差、fringing、底噪、AND bitmap logo 和 tone mapping，比较纯 LED 图和摄影化最终图。
- 第七阶段记录输入状态。分别记录真实 music texture、synthetic FFT、缺音频、反馈未 settle 四种状态，给前端详情页显示诊断信息。
- 第八阶段写展示要求。前端应优先显示 thumbnail/合成 FFT 预览和中间 buffer；静态黑屏样张只能作为诊断，不代表音频可视化失败。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括预览受限、多 buffer feedback、music input、LED 屏映射和 bloom/flare 后处理管线；需要把黑屏归因到音频/反馈初始化，而不是视觉价值低。
- Pass / 状态结构：Buffer A 是主视觉/状态层，读取 music texture，经 filtering/shaping 后把频谱映射到 Hilbert curve/LED pixel screen，并写入带屏幕 mask、vignette、侧屏反射和反馈状态的 base buffer。Buffer B/C/D 做多级 4x reduction，分别为 bloom、blur 和 anamorphic flare 提供低分辨率亮度。Image 读取 base 与降采样层，叠加 fringing、noise、bloom、flare、tone mapping 和 AND'16 logo。
- 资源判断：没有模型资源；核心依赖是本地 music input texture 与多帧 feedback。缺音频或第一帧未 settle 时会接近黑屏。
- 预览边界：需要真实或 synthetic FFT 输入、足够 settle 帧和中间 buffer 可视化，单帧黑屏不能作为质量判断。
- 调试建议：导出 Buffer A、B/C/D、Image 四阶段；知识库拆“Hilbert curve audio-to-LED mapping”“Shadertoy reduction bloom chain”“audio feedback preview requirements”三个条目。

### 质量审计记录

审计日期：2026-07-08

主分类应归入“材质与物体 / 机械_装置_显示设备”或相邻屏幕设备类，而不是 Bloom 后处理。Bloom、flare、fringing 是末端合成层；画面主体是一个音频驱动 LED 像素屏，缩略图里的琥珀色块状图案来自 Hilbert curve 把一维频谱铺到二维像素矩阵。

技术标签保留“音乐 FFT”“反馈 Buffer”“多 Pass 管线”“Bloom_Glow”“色散_RGB Shift”“色调映射”“纹理采样”“本地预览受限”。这里的黑屏已解释为音频/反馈预览条件问题，不代表源码不可用；前端应优先显示 thumbnail，并把本地样张标成黑屏诊断样本。

教学定位：适合放进“音频可视化 / LED 屏映射 / Shadertoy bloom reduction chain”章节。学习时按 Buffer A 的 Hilbert 映射和状态写入、Buffer B/C/D 的 4x reduction、Image 的最终合成三段拆。
