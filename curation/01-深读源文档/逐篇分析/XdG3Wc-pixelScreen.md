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

函数 f缓冲区A音频状态与屏幕遮罩(像素坐标, 外部music, 上一帧A, 噪声纹理):
    弯曲坐标 = f屏幕透视弯曲(像素坐标)
    局部屏幕坐标 = f镜像主屏与四周反射(弯曲坐标)
    当前音频值 = 0
    如果 像素位于左下64×64:
        [1] Hilbert位置 = f六阶Hilbert索引(f向下取整(像素坐标)/64)
        音频横坐标 = f小数部分(3 * f量化(Hilbert位置, 1/4096))
        当前音频值 = 3*f波形样本(音频横坐标, 行=0.75)
        当前音频值 -= f左右相邻波形样本(间距=1/音频纹理宽)
    上帧状态 = f采样上一帧A(当前像素)
    如果 分辨率记录变化: 上帧状态 = 0.8 * 当前音频值
    如果 首帧: 当前音频值=0; 上帧状态=0
    帧间隔 = f由当前与上帧小数时间求最短环距()
    [2] 平滑音频x = f指数平滑(上帧状态.x, 当前音频值, 帧间隔)
    [3] 显示亮度y = f五次平滑插值采样上一帧A的64×64音频x(局部屏幕坐标)
    显示亮度y = f侧屏开关与像素罩调制(显示亮度y)
    高光z = 显示亮度y^12 * 14
    噪声与像素罩w = f像素暗角加噪声(局部屏幕坐标, 噪声纹理)
    在(0,70),(1,70),(2,70)写入分辨率与小数时间
    返回 (平滑音频x, 显示亮度y, 高光z, 噪声与像素罩w)

函数 f四倍缩减(上游当前帧, 缩减层级):
    如果 像素超出本层工作区: 丢弃
    [4] flare_z = 8次横向采样上游z，每次权重0.25
    如果 像素位于二维Bloom工作区:
        bloom_y = 5×5采样上游y，每次权重0.04
    返回 (0, bloom_y, flare_z, 0)

函数 fImage输出(当前帧A, 当前帧B, 当前帧C, 当前帧D):
    基础 = f采样A的y亮度与w噪声，并混入偏移样本产生色边
    [5] Bloom = f采样B/C/D三个4倍缩减层的y并加回基础
    雾化 = f把最粗两层y少量混入基础
    颜色 = f时间循环RGB伽马与亮度归一化(基础 + Bloom)
    颜色 *= f屏幕边缘遮罩并叠加位图Logo
    flare = f累加A/B/C/D的z横向高光
    颜色 += flare * (0.05,0.2,5) * 0.0008
    返回 f有理压缩加开方编码与通道非线性(颜色)
```

### 逻辑梳理

1. Buffer A 的 `iChannel0` 是外部 `music` 文件，代码只读取 `y=0.75` waveform，不读取 FFT 行；`iChannel2` 是重复噪声纹理，`iChannel1` 是 A 自反馈。
2. 左下 64×64 纹素通过六阶 Hilbert 曲线映射到 4096 个一维位置，再把位置绕三次后采样 waveform。音频在这里是被重排成二维数据的载体，不是单纯控制一个全局亮度。
3. A 的 x 通道保存逐格音频反馈。首帧清零，分辨率改变时让历史等于当前值的 0.8 倍；另用三个纹素保存上帧分辨率和 `fract(iTime)`。
4. 屏幕透视、主屏/侧屏镜像、64×64 重采样、像素罩、边缘、反射暗化和侧屏周期门控都在 A 中完成，结果写入 y；z 是极亮 flare mask，w 是像素罩与噪声底。
5. Buffer B、C、D 依次读取本帧上游，形成当前帧的 4×、16×、64×三层缩减链。每层 y 做 25-tap 二维核，z 做 8-tap 横向核，并把有效数据打包在缓冲区左上工作区。
6. Image 同时读取当前 A/B/C/D：A 保留锐利像素屏，三层 y 作为不同半径的 Bloom/雾，四层 z 作为蓝色占优的 anamorphic flare。
7. 最终循环 RGB gamma、边缘压暗、Logo、动态范围压缩和近似线性到 sRGB 编码共同把灰度音频屏幕变成彩色发光装置。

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
