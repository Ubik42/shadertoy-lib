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
输入
    采样编号：整数标识，Sound 提供但源码未使用
    时间：标量，单位=秒，Sound 与 Image 各自读取
    当前像素：二维位置，像素空间，仅 Image 使用
    屏幕尺寸：二维尺寸，单位=像素，仅 Image 使用
输出
    声音样本：双声道标量，逐采样自合成，无最终总线限幅
    最终颜色：RGBA，显示空间，alpha=1
核心数据
    乐谱时间：标量，单位=秒，绝对时间减去4秒 boot-up
    拍位置：标量，单位=拍，100 BPM 下每拍0.6秒
    音符事件：记录<MIDI音高, 触发后时间>，供音色和包络消费
    连续相位：标量周期，范围=0..1，由瞬时频率积分得到

Pass/模块依赖
    Common：定义 mainSound、乐器、Pattern 与视觉共用时间工具；不输出纹理
    Sound：无通道、无历史状态；sound.glsl 仅提示入口位于 Common
    Image：无通道、无历史状态；不读取 Sound、FFT 或 waveform

关键子过程
    [1] 函数 f按Pattern查询并合成立体声乐器(
        乐谱时间: 标量<秒>, 拍位置: 标量<拍>
    ) -> 记录<音符事件, 双声道乐器层>
        查询鼓点、五声音阶琶音、Bassline、和弦与Lead事件
        用低通锯齿、FM、正弦、带色噪声、包络与声像合成乐器层

    [2] 函数 f积分分段线性滑音频率(
        音符事件: 记录<MIDI音高, 触发后时间>, 乐谱时间: 标量<秒>
    ) -> 标量相位<范围0..1>
        对起止频率之间的分段线性瞬时频率积分，再对1取模

顶层流程
    Sound Pass：
        [3] 如果 时间 < 4秒：声音样本 = f合成机器按键与加速琶音启动声(时间)
        否则：
            乐谱时间 = 时间 - 4秒
            拍位置 = 乐谱时间 / 0.6秒
            音符事件, 乐器层 = f按Pattern查询并合成立体声乐器(乐谱时间, 拍位置)
            连续相位 = f积分分段线性滑音频率(音符事件, 乐谱时间)
            乐器层 = f把连续相位用于FM滑音Lead(乐器层, 连续相位)
            [4] 段落混音 = f按拍位置逐层编排琶音鼓组铜管Riser与Tom(乐器层, 边界=8/16/40/44拍)
            如果 拍位置 > 48：段落混音 += f叠加Crash滑音Lead与Bass合唱(乐谱时间)
            声音样本 = f用鼓与Tom局部压低段落混音(段落混音)

    Image Pass：
        屏幕坐标 = f把像素转换为居中等比例坐标(当前像素, 屏幕尺寸)
        乐谱时间 = 时间 - 4秒
        拍位置 = 乐谱时间 / 0.6秒
        [5] 第一场景颜色 = f绘制由已知事件时间驱动的网格太阳与十七个琶音点(屏幕坐标, 乐谱时间)
        场景颜色 = 第一场景颜色
        [6] 如果 拍位置 > 47：场景颜色 = f生成一拍内衰减的白闪(拍位置)
        如果 拍位置 > 48：场景颜色 = f绘制落日天空网格城市跑车与节拍灯杆(屏幕坐标, 乐谱时间)
        最终颜色 = vec4(pow(1 - exp(-场景颜色), 1 / 2.2), 1)
```

### 逻辑梳理

一句话心智模型：同一条 100 BPM 乐谱时间分别驱动程序化歌曲和两幕 Synthwave 画面，但视觉重算事件时刻而不采样声音。

1. **划分 Common、Sound 与 Image。** Common 同时提供声音入口和时间工具，Sound 与 Image 都没有输入通道或上一帧状态。这个协议产出两条可独立求值的管线，因此声音关闭后视觉时间线仍会运行。
2. **建立四秒后的乐谱轴。** Sound 忽略采样编号，先消费绝对时间生成 0 到 4 秒 boot-up，再令乐谱时间等于绝对时间减 4 秒。100 BPM 把它换成每拍 0.6 秒的拍位置，供后续 Pattern 与段落共同使用。
3. **把 Pattern 变成乐器信号。** 拍位置查询鼓点、五声音阶琶音、bassline、和弦与 lead 事件，产出 MIDI 音高和触发后时间。音高经频率转换，触发后时间进入包络；低通锯齿、FM、正弦、带色噪声及左右声像随后形成各乐器双声道。
4. **保持滑音相位连续。** Lead 需要从一个频率滑到另一个频率，因此源码积分分段线性瞬时频率，而非直接插值相位。得到的 0..1 周期相位继续供 FM lead 使用，避免音符切换处的相位跳变。
5. **按拍数逐层编曲。** 乐器信号先组成琶音，8 拍后加入鼓、16 拍后加入 brass、40 拍附近加入 riser/clap、44 拍后加入 tom fill，48 拍后再叠加 chorus。鼓和 tom 只做局部 ducking，注释掉的总线 soft clip 不参与输出，峰值仍需实际音频验证。
6. **用事件时刻绘制第一幕。** Image 自行重算最近 kick、snare 和十七个琶音点的触发时间，用衰减亮度驱动透视网格、太阳和指示点。这里没有 FFT、waveform 或静音基线，产出只是与乐谱语义同步的 HDR 第一场景。
7. **在一拍内完成换幕。** 第 47 拍后白闪覆盖第一幕，第 48 拍后第二幕替换为落日、天空网格、城市、跑车与灯杆，同时 Sound 开始 chorus。最终经指数色调映射和 gamma 输出；源码中未调用的车轮绘制路径不参与画面。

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
