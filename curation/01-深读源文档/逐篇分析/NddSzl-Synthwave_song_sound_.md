# Synthwave song (sound)

```yaml
id: NddSzl
name: Synthwave song (sound)
author: athibaul
source_url: https://www.shadertoy.com/view/NddSzl
local_folder: assets/love-top-1000/000153-NddSzl-Synthwave_song_sound_
render_sample: artifacts/render-samples/NddSzl-Synthwave_song_sound_.png
deep_status: reviewed_visual_and_code
```

## 简介

一个完整 GPU synthwave 音画 demo。音频部分在 Common 中手写鼓、bass、pad、lead、riser 和编曲结构；画面部分按乐曲阶段切换 synthwave 网格太阳和跑车场景，并让 kick/snare/arp 控制视觉强度。

## 视觉理解

截图是典型 synthwave 场景：紫粉色透视网格地面、橙色条纹太阳和深色天空。渲染样本表现正常，主题和 sound 标题一致。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::节拍小节与包络驱动的程序编曲

函数 f生成乐器与Pattern(绝对时间, 触发后时间, 音符或和弦):
    [1] 由MIDI音符计算频率，以低通锯齿、正弦、FM或带限噪声生成声源
    以指数、曲线或平滑阶跃形成起音和释放包络
    以双振荡器失谐、独立噪声或声像权重形成左右声道
    返回 立体声乐器信号

函数 f连续滑音相位(时间, 起始频率, 结束频率, 滑音起止):
    [2] 对分段线性瞬时频率积分
    返回 对1取模后的连续相位

函数 f完整歌曲(时间秒):
    [3] 合成0到4秒的机器按键与加速琶音boot-up
    乐谱时间 = 时间秒 - 4
    [4] 在乐谱时间上依次加入琶音、8拍后鼓、16拍后brass、40拍后riser/clap、44拍后tom fill
    如果 乐谱时间 > 48拍: 叠加crash、FM lead、bass chorus
    返回 局部ducking后的双声道混音

函数 f第一视觉场景(屏幕坐标, 乐谱时间):
    [5] 投影并滚动透视网格，按最近kick增强网格
    绘制条纹太阳和halo，按最近snare增强太阳
    循环17个五声音阶指示点，按各自音符时间衰减亮度
    返回 HDR颜色

函数 f图像输出(片元坐标, 时间秒):
    乐谱时间 = 时间秒 - 4
    颜色 = f第一视觉场景(片元坐标, 乐谱时间)
    [6] 如果 乐谱时间 > 47拍: 输出一次白闪衰减
    如果 乐谱时间 > 48拍: 改为落日、天空网格、skyline、跑车与节拍灯杆场景
    指数色调映射并做gamma输出
```

### 逻辑梳理

1. `shader.json` 有 Image、Sound、Common 三个 pass，全部无外部通道或资源；`sound.glsl` 只有说明注释，真正的 `mainSound` 位于 Common，因此这是 Sound pass 自合成而非 music/mic/musicstream。
2. Common 以 `bpm=100` 得到 `beatdur=0.6 s`；`mainSound(int samp,float t)` 忽略采样编号，只用绝对秒坐标，先生成4秒 boot-up，再把时间平移到歌曲乐谱轴。
3. 音源层包含低通 saw、FM、正弦和 colored noise；乐器层为 kick、snare、hat、tom、clap、bass、brass、lead、crash 等；pattern 层再提供鼓组、五声音阶琶音、bassline、和弦和 lead phrase。
4. `introSequence` 分阶段加入各层，`fullSong` 在48拍后叠加 chorus；局部用鼓/tom 做幅度 ducking，但 `mainSound` 末尾的总线 soft clip 已注释掉。
5. Image 不读取 Sound 输出，也不计算 FFT/waveform；它重复同一 `beatdur` 和已知 pattern 时间，推导“距离最近 kick/snare/arp 多久”来驱动亮度。
6. 乐谱第47拍先用白闪覆盖第一场景，第48拍切到跑车场景；相同的第48拍也是声音叠加 chorus 的边界。
7. 视觉最后进行 `1-exp(-col)` 色调映射和 `pow(1/2.2)` gamma；没有跨帧反馈或音频纹理静音基线。

### 关键算法

**1. 乐器层同时定义频率、包络与立体声。** `midicps` 把 MIDI note 变成 Hz；kick 对下滑频率积分成相位并叠加20 kHz噪声 click，snare 组合180 Hz body、白噪声与6.5 kHz colored noise，bass/brass/arp 使用 `lpfSaw3`，lead 使用 FM。`coloredNoise2` 为左右声道采用不同噪声种子，bass 用延迟和 `(-1,1)` 权重展宽，brass 把四个和弦频率分配到不同声像。包络由 `exp`、`curve`、`percEnv` 和 `smoothstep` 明确限制起音/释放；`kick` 中算出的 `ifreq` 未被后续使用，snare 的 `click` 也因加法被注释而不进入输出。

**2. `phasePortamento` 对频率积分以保持相位连续。** 先用 `rampIntegral(clamp式斜坡)` 积分从 `f1` 到 `f2` 的线性频率，再加 `f1*t` 并对1取模。`fmLead` 以该相位生成滑音、双声道微失谐、5.5 Hz vibrato 与多层FM；直接插值两端相位会在 note 切换处产生不连续，当前公式则让频率变化而相位不断裂。

**3. `mainSound` 的采样坐标和混音边界完全由时间决定。** `samp` 未用；0到4秒为 `bootUp`，4秒后进入 `fullSong`。`mainSound` 中计算的 `pumping` 没有被使用。最终立体声直接返回，注释掉的 `sig /= 1+0.5*abs(sig)` 表明总线没有 limiter；只有 kick/snare/tom 等乐器内软饱和，以及 intro 中 `sig/(1+3*abs(drumSig))` 和 `sig/(1+2*abs(fill))` 的局部 ducking/失真。

**4. 编曲是可计算的 section 时间线。** 以歌曲轴计，琶音从0拍开始，鼓在8拍加入，brass在16拍加入，riser/clap在40拍附近出现，tom fill 在44拍后进入；48拍即 `28.8 s` 歌曲时间、绝对 `32.8 s` 时，`chorusPattern` 叠加 crash、FM lead 和 bass。`pentatonicArp` 每次循环8个旧音符尾音，每个 `sawLead` 调两次滤波 saw；带三抽头的 `pentatonicArpVerb` 单次最多形成48次 `lpfSaw3` 调用，是主要音频成本之一。它展示了[节拍、小节与包络驱动的程序编曲](../公共逻辑/节拍小节与包络驱动的程序编曲.md)中“段落选择+事件尾音”的高成本变体。

**5. 第一场景用“已知事件时间”伪装成音频响应。** `timeSinceKick` 和 `timeSinceSnare` 只对固定鼓点周期取模，网格/太阳分别按指数衰减增亮；17次循环重建琶音点的触发时间。没有频谱 bin、waveform 行、平滑或动态压缩，静音 Sound pass 时画面仍按100 BPM变化，因此音频影响层级是共享时间语义，而不是信号驱动画面。

**6. 47到48拍是一拍长的显式转场。** 第47拍后先以 `10*exp(-8*tClap)*smoothstep(1,0,tClap)` 覆盖为快速衰减白闪；第48拍后 `sceneTwo` 完全替换 `sceneOne`，同时声音开始 chorus。第二场景的太阳、天空网格、随机 skyline、跑车和灯杆均为2D解析绘制；`wheelPos/drawWheel` 没有被 `mainImage` 调用，是遗留的死路径。

### 难点效果怎样形成

声音的完整感来自分层工程而非单个复杂振荡器：colored noise 和低通 saw 提供频谱材料，包络把材料塑成具体乐器，pattern 负责节奏与音符，intro/chorus 再控制何时叠加。双声道主要来自独立噪声、失谐延迟、左右权重和多抽头回声。视觉没有分析这些信号，而是复用固定 BPM、section 边界和事件表，让网格、太阳、琶音点、白闪、跑车场景与乐曲在语义上同步。

删除 `chorusPattern` 后，32.8秒起画面仍切到跑车，但声音不会加入 crash、lead 和 bass，音画 section 对齐会明显断裂；把注释掉的总线 soft clip 恢复可压住叠层峰值，但也会改变鼓击时其它声部的动态。视觉中把 `timeSinceKick/timeSinceSnare` 替换为常数，网格和太阳仍存在但节拍脉冲消失；关闭47拍白闪则两场景直接硬切，转场冲击层被拿掉。

## 其他信息

### 可复用技巧

- 复杂 Sound pass 可按“基础波形 -> 乐器 -> pattern -> song structure”分层组织。
- `phasePortamento` 用频率积分而不是直接插值相位，可避免滑音不连续。
- 图像可复用同一 `beatdur` 和 score time，让视觉事件准确卡音乐结构。
- 用 boot-up 段给音频和画面留出进入状态，适合 demo 开场。

### 局限

- 音频函数较多，移植成本主要在维护 pattern 常量和时间结构。
- Image pass 是搭配这首歌写的，单独复用视觉时节拍依赖要拆出来。
- Sound pass 没有额外文件，工具链需要支持 Common 中定义 `mainSound`。

### 二次复查记录

这篇应该作为“GPU 音乐工程/音画同步”的重点样本，而不是只归为 synthwave 视觉。它的代码层级很完整：底层是振荡器、噪声、包络、低通 saw、portamento；中层是 kick、snare、hihat、clap、bass、brass、FM lead、riser 等乐器；上层是 `introSequence`、`chorusPattern`、`bootUp`、`fullSong` 的编曲结构。这样的分层比单个 `mainSound` 函数堆公式更适合教学。

音画同步的核心是共享节拍时间。Common 里定义 `beatdur`，Image pass 使用同一套 score time 去驱动网格、太阳、闪白、光杆和跑车场景切换。48 拍后画面进入第二场景，声音也叠加 chorus。学习时要把它看作一个 miniature demo timeline：声音不是背景，画面也不是纯独立动画，而是共享乐曲结构的两条输出。

独特亮点是它把 Shadertoy 的 Common 用成了“音频引擎和时间总线”。`sound.glsl` 本身很薄，真正的 `mainSound` 在 Common 末尾，这会影响本地工具链和前端查看器：如果只按文件名寻找 `sound.glsl` 里的 `mainSound`，就会漏判。这篇很适合推动我们工程里对音频 pass、Common 内 `mainSound`、节拍同步元数据的识别。

### 质量审计记录

审计结论：这是完整 GPU 音乐与音画同步工程，源码没有明确统一许可证。它应作为音频章节的核心案例，用来展示从波形、乐器、pattern 到 song structure 的分层组织。

教学拆解应从 Common 的音频架构讲起：MIDI/节拍和相位积分是时间基础，kick/snare/hihat/bass/brass/FM lead/riser 是乐器层，intro/chorus/boot-up/fullSong 是编曲层。Image pass 则读取同一节拍结构，驱动网格、太阳、闪白、跑车和场景切换。

质量边界：`mainSound` 定义在 Common 末尾，工具链如果只检查 sound pass 会漏判；视觉强依赖乐曲时间。手册和前端都应把它标记为“Common 内音频引擎 + Image 同步可视化”。
