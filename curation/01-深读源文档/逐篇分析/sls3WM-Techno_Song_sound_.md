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
函数 f合成当前段落(歌曲时间):
    [1] 如果 0到2秒: 返回 预告音
    如果 2到34秒: 返回 32秒Verse
    如果 34到38秒: 返回 4秒Fermata与riser
    如果 38到70秒: 返回 32秒Drop
    如果 70到74秒: 返回 4秒桥段
    如果 74到90秒: 返回 Verse后半16秒
    如果 90到94秒: 返回 Fermata与chorus提示
    如果 大于94秒: 返回 8秒循环Chorus并在126到142秒淡出
    返回 静音

函数 f合成乐器层(段内时间, 音符或和弦):
    [2] MIDI音符 = f由section/pattern时间查询音符()
    频率 = 440 * 2^((MIDI音符-69)/12)
    以带色噪声、低通锯齿、FM或正弦生成声源
    以指数、window和smoothstep形成起音、衰减、释音及pumping
    以失谐、独立噪声和左右权重生成双声道
    返回 乐器信号

函数 f声音输出(采样编号, 时间秒):
    混音 = f合成当前段落(时间秒)
    [3] 输出 = 混音 * 平滑阶跃(0, 0.01, 时间秒)
    返回 输出

函数 f合成界面波形(屏幕点, 时间秒):
    [4] 用0.5秒和0.25秒周期的指数/window函数构造包络
    返回 该包络范围内的黄色填充遮罩

函数 f图像输出(片元坐标, 时间秒):
    [5] 每0.5秒计算一次固定kick高亮，2秒后启用
    绘制以33 RPM旋转的唱盘、146秒扫过的唱臂和节拍变色pad
    绘制f合成界面波形
    开平方调色并输出
```

### 逻辑梳理

1. `shader.json` 有 Image、Sound、Common 三个 pass，全部无外部通道和资源；`sound.glsl` 仅提示查看 Common，真正 `mainSound` 在 Common 内，所以声音是自合成而非music/mic/musicstream。
2. Sound 以固定秒值编码节奏：0.5秒一拍、2秒一小节，可推得120 BPM；`mainSound(int samp,float time)` 忽略 `samp`，只以绝对时间选择section。
3. 基础层有噪声、colored noise、低通saw和formant；乐器层有kick、两种snare/hat、bass、两种pad、arp、marimba和lead；phrase层再配置MIDI note、和弦、十六分音符与delay。
4. `fullSong` 按2/32/4/32/4/16/4秒的顺序推进intro、verse、fermata、drop、bridge、短verse、fermata，94秒后进入循环chorus并最终淡出。
5. 各乐器内部有包络、失真和fake sidechain pumping，但总线没有limiter、压缩或峰值归一化；只在整首开头做10毫秒淡入防click。
6. Image 不读取声音输出或音频纹理；所谓 `waveform` 是按屏幕x与 `iTime` 解析生成的装饰包络，既不是row 1 waveform，也没有FFT bin。
7. 界面只共享0.5/0.25秒等固定周期，并未完整跟随section：例如声音Verse没有kick，视觉却从2秒起持续每0.5秒闪白，因此属于节拍风格化UI而非信号级可视化。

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
