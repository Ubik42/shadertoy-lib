# Techno Song (sound)

```yaml
id: sls3WM
name: Techno Song (sound)
author: athibaul
source_url: https://www.shadertoy.com/view/sls3WM
local_folder: assets/love-top-1000/000185-sls3WM-Techno_Song_sound_
render_sample: artifacts/render-samples/sls3WM-Techno_Song_sound_.png
deep_status: reviewed_visual_and_code_sound_limited
```

## 简介

一个 GPU techno song + 可视化界面。Common 中实现鼓、贝斯、琶音、lead、verse/drop/chorus 编排，Sound pass 输出整首歌，Image pass 绘制唱盘、pad 和波形作为音乐 UI；当前已完成视觉和代码审阅，音频部分仍需要实际播放或导出样本做听感验证。

## 视觉理解

截图是黑底的唱盘/合成器 UI：上方有黄色波形，左侧是 6x5 彩色 pad，右侧是黑胶唱片和唱臂。左下角显示 `image, sound, common`，说明它真正的核心包含 Sound pass。

视觉预览正常，但静态截图只能确认界面和 pass 装配，不代表音频合成结果已经被听觉验证。

## 代码理解与教学拆解

### 整体流程伪代码

```text
输入
    采样编号：整数标识，Sound 提供但源码未使用
    时间：标量，单位=秒，Sound 与 Image 各自读取
    当前像素：二维位置，像素空间，仅 Image 使用
    屏幕尺寸：二维尺寸，单位=像素，仅 Image 使用
输出
    声音样本：双声道标量，Sound 逐采样生成，无总线限幅
    最终颜色：RGBA，显示空间近似值，alpha=1
核心数据
    歌曲段落：标识，取 intro/verse/fermata/drop/bridge/chorus
    段内时间：标量，单位=秒，由绝对时间按段落平移或循环
    音符事件：记录<MIDI音高, 事件内时间>，供乐器频率与包络消费
    界面包络：标量遮罩，范围近似0..1，由解析时间公式生成而非音频采样

Pass/模块依赖
    Common：定义声音工程与 Image 共用数学函数；自身不输出纹理
    Sound：无通道、无历史状态；入口 mainSound 实际定义在 Common
    Image：无通道、无历史状态；不读取 Sound、FFT 或 waveform

顶层流程
    Sound Pass：
        [1] 歌曲段落, 段内时间 = f按绝对秒选择歌曲段落(时间, 边界=2/34/38/70/74/90/94秒)
        如果 时间 > 94秒：段内时间按 8 秒循环 chorus；126..142秒逐渐淡出，之后保持静音
        [2] 音符事件 = f按段落与Pattern查询音符事件(歌曲段落, 段内时间)
        乐器混音 = f用包络失谐声像与声源合成各乐器(音符事件, 歌曲段落, 段内时间)
        [3] 声音样本 = 乐器混音 * smoothstep(0, 0.01秒, 时间)

    Image Pass：
        屏幕坐标 = f把像素转换为居中等比例坐标(当前像素, 屏幕尺寸)
        [4] 界面包络 = f由四分之一秒与半秒周期合成装饰波形遮罩(屏幕坐标, 时间)
        [5] 固定节拍高亮 = 时间 > 2秒 ? exp(-10 * mod(时间, 0.5秒)) : 0
        唱盘颜色 = f绘制三十三转唱盘与一百四十六秒唱臂(屏幕坐标, 时间, 固定节拍高亮)
        Pad颜色 = f绘制六乘五节拍变色Pad(屏幕坐标, 时间, 固定节拍高亮)
        最终颜色 = vec4(sqrt(f按遮罩合成界面(唱盘颜色, Pad颜色, 界面包络)), 1)
```

### 逻辑梳理

一句话心智模型：Common 按绝对时间把 Pattern、乐器和段落组装成一首歌，Image 则用独立的固定节拍公式绘制唱盘界面。

1. **确定模块和媒体边界。** Common 保存声音主体，Sound 只借它暴露 `mainSound`，Image 也使用其中的数学工具；三个 Pass 都没有外部通道或帧间状态。由此产出的是自合成立体声和独立像素颜色，不存在 music、mic 或 Sound 输出回读。
2. **把绝对时间映射到歌曲段落。** Sound 忽略采样编号，以 0.5 秒一拍、2 秒一小节建立 120 BPM 网格，再按固定秒边界选择 verse、drop 等段落。段落选择同时产出局部时间，供下一步查询 Pattern。
3. **从 Pattern 取得可演奏事件。** 段内时间查询 MIDI 音符、和弦与十六分槽，形成“音高 + 事件内时间”记录。它们继续驱动 kick、snare、hat、bass、pad、arp、marimba 和 lead 的频率及包络。
4. **把乐器层混成整曲。** 乐器用带色噪声、低通锯齿、formant、FM 或正弦产生音色，并以失谐、声像、包络和局部 pumping 形成双声道。各段直接求和，只有开头 10 毫秒淡入；总线没有 limiter、压缩或峰值归一化。
5. **完成编曲时间线。** `fullSong` 依次消费前述段落混音，在 94 秒后循环 8 秒 chorus，并于 126 到 142 秒淡出至静音。严格不等号会使精确边界采样瞬时落空，但不会形成可听长度的间隙。
6. **独立生成界面动画。** Image 消费像素和时间，以 33 RPM 旋转唱盘、146 秒移动唱臂，并从 2 秒后每 0.5 秒产生固定高亮。黄色“波形”由 0.5/0.25 秒解析包络填充，完全不是 FFT 或音频 waveform。
7. **辨认同步的近似边界。** 唱盘、Pad 与装饰波形合成为最终显示颜色，但它们只共享基础周期，不消费段落结果；例如 Verse 没有 kick 时界面仍持续闪白。因此画面是节拍风格化 UI，而非完整编曲或信号级可视化。

### 关键算法

**1. `fullSong` 是严格的绝对秒section调度器。** 0–2秒 `verseTeller`；2–34秒 `fullVerse`；34–38秒 `fermata1`；38–70秒 `fullDrop1`；70–74秒bass/pad桥段；74–90秒 `fullVerse(time+16)`；90–94秒fermata+teller；94秒后 `fullChorus` 每8秒循环。Chorus局部时间32–48秒淡出，对应整曲126–142秒，之后乘数为0。各判断使用严格不等号，精确边界采样可能瞬时为空，但不会形成可听长度的段落。

**2. note/frequency、包络和左右声道在乐器/phrase两层分工。** `midicps` 将MIDI note转Hz；Drop bass以0.125秒十六分槽查询64槽pattern，Chorus按每2秒换和弦并每0.25秒跳八度。kick用50 Hz基频加指数下滑与8 kHz click，snare/hat用colored noise，bass和lead用formant或三路低通saw，pad/arp用四音和弦。左右差异来自 `noise2`、锯齿失谐、和弦声像权重及delay换声道；各层以指数、`smoothstep`、`window` 和note末尾淡出避免click。

**3. `mainSound` 只有开头淡入，没有总线保护。** `samp` 未使用，所有相位和随机噪声都由 `time` 推导；返回值是 `fullSong(time)*smoothstep(0,0.01,time)`。kick、snare、lead内部使用 `sig/(1+abs(sig))`，bass使用 `sin(sig)` 失真，pad/arp通过pumping模拟sidechain，但section求和后没有soft clip或clamp；drop与chorus叠层峰值、左右平衡和转场click仍需实际音频导出确认。

**4. Image 的 `waveform` 是合成图形。** `t=p.x+iTime` 后，用 `exp(-10*mod(t,0.5))`、0.25秒附加脉冲和window相加得到包络，再以 `abs(p.y)<sqrt(env)*0.7` 形成填充带。它完全不访问512×2音频纹理，所以没有FFT行、waveform行、bin地址、音频平滑或静音基线；即使Sound关闭，这条黄色“波形”仍照常移动。

**5. 界面同步只覆盖基础周期。** `kickin=exp(-mod(iTime,0.5)*10)` 在2秒后持续作用于唱盘、pad和波形配色；唱盘按 `33/60` 转每秒旋转，唱臂在146秒内从-0.2转到-0.6弧度。声音的kick只在38–70秒Drop及94秒后Chorus出现，故固定高亮在Verse/Fermata也继续，不能把它解释为真实kick检测或完整arrangement timeline。

### 难点效果怎样形成

音乐的丰富度来自工程分层：基础波形限定频谱材料，乐器函数封装音色和包络，phrase把MIDI音符与和弦映射到固定时间槽，section再决定何时从稀疏Verse转到逐层加入snare/hat的Drop，最后进入含kick、bass、pad、arp和lead的Chorus。双声道由每个声部各自构造，fake pumping给kick留出动态空间，但最终总线仍是直接求和。

删除 `leadchorus` 后，94秒后的鼓、bass、pad和arp仍完整，主旋律与三抽头delay消失；把最终返回替换为 `v/(1+abs(v))` 会限制峰值，但会整体改变混音动态。视觉中关闭 `kickin` 只会移除周期闪白，不影响唱盘几何和Sound；把装饰 `waveform` 替换成真实row 1采样才会成为信号可视化，同时需要另行定义静音时的基线和输入缺失处理。

## 其他信息

### 可复用技巧

- 声音 shader 应把 instrument、phrase、song structure 分层，便于读谱式整理。
- `mainSound -> fullSong -> section` 是比直接堆波形更可维护的组织方式。
- 可视化界面可以共享 song timing，让画面和声音保持语义同步。
- 文档中要区分 visual verification 与 audio verification。

### 局限

- 这份深读没有做完整听感评估，sound 质量主要基于代码结构判断。
- 936 行音频/视觉混合代码，单篇文档无法覆盖所有乐器细节。
- 转场和编曲参数需要实际播放才能评估。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 Sound pass 媒体运行时审计和旧 `sound_limited` 状态；静态能力为 `complete`，但仍缺听感样本。
- Pass / 输入：Image + Sound + Common。Sound pass 本身很薄，主体在 Common 的 `mainSound(int samp, float time)`；没有外部 music/musicstream/mic、texture、video、volume 或 mesh/model 资源。
- 源码确认：Common 按 UTILS、WAVEFORMS、INSTRUMENTS、PHRASES/SONG PARTS 分层；`kick1`、`snare1/2`、`hat1/2`、`bass1`、`pad1/2`、`arp1`、`leadchorus` 等乐器最终由 `fullSong()` 串成 verse、drop、fermata、chorus；Image pass 只画唱盘、pad、波形和随节奏变化的 UI。
- 预览判断：静态截图证明视觉 pass 正常，但不能证明 Sound pass 的采样率、声道、起始 click、转场和最终 mix 质量。它应该进入“音频导出/播放验证”队列，而不是单纯视觉复查。
- 教学补充：补一个 WebAudio 或离线 WAV 导出样本，至少检查 0-10 秒启动、drop 前后、final chorus 三个时间段；知识库可拆“GPU song structure”“sound shader instrument layering”“visual timing sync”。

### 质量审计记录

审计结论：这篇应归入 sound-pass composition system / GPU techno arrangement / visual timing UI reference。它的核心资产是 `mainSound -> fullSong -> section/instrument` 的声音结构，视觉界面只是同步展示层。

教学手册中建议把 Common 当作“合成器工程”讲：UTILS 提供 MIDI 到频率、hash/noise、window 等基础；WAVEFORMS 提供 colored noise、formant、低通 saw；INSTRUMENTS 组织 kick、snare、hat、bass、pad、arp、lead；PHRASES/SONG PARTS 再把 verse、drop、fermata、chorus 串成 `fullSong(time)`。Image pass 的 `turningDisk/waveform/squarePad` 使用同一时间轴画唱盘、pad 和波形，但并不分析 sound 输出。

质量边界：源码未见明确许可证。当前审计只确认 Sound pass 结构和视觉 UI，未做离线 WAV 导出或听感验证；文档应保留 `sound_limited` 风险，后续需要至少抽 0-10 秒、drop、final chorus 三段检查 click、mix、转场和采样率。
