# sound - acid jam

```yaml
id: ldfSW2
name: sound - acid jam
author: srtuss
source_url: https://www.shadertoy.com/view/ldfSW2
local_folder: assets/love-top-1000/000336-ldfSW2-sound_-_acid_jam
thumbnail: assets/love-top-1000/000336-ldfSW2-sound_-_acid_jam/thumbnail.jpg
render_sample: artifacts/render-samples/ldfSW2-sound_-_acid_jam.png
deep_status: reviewed_visual_and_code_sound_pass_acid_synth_deep_quality
```

## 简介

一个完整的 Shadertoy Sound pass acid techno 小合成器。Sound 端用纯 GLSL 生成 303 风格低音线、909 倾向底鼓、开镲、噪声特效和带 echo 的高音线；Image 端用 SDF 按钮、旋钮、电路线和点阵示波器画出同步的硬件面板。它展示了 Shadertoy 里“声音就是 shader 输出”的另一条路线：不是采样外部音乐，而是在 `mainSound` 中直接写合成器、节拍器和混音。

在学习地图里，它是音频章节的核心案例之一。读懂它以后，学习者会明白 GLSL 产声的几个基本部件：时间到节拍、音高到频率、谐波合成、包络、滤波、失真、鼓声瞬态、手工 echo 和视觉同步。

## 视觉理解

画面是一块暗色电子乐合成器面板：几个发光方形按键、三个旋钮、细线电路纹理，以及右上角的小型点阵示波器。视觉服务于声音，不是独立叙事场景。它把一个纯 GLSL Sound pass 包装成“正在播放的硬件合成器”，让浏览者即使静音看截图，也能理解它是在做 acid techno 风格的声音实验。

缩略图里两个按钮发出绿色强光，右上角屏幕显示白色点阵波形，旋钮带有简单法线高光。它的视觉语言明显借用鼓机、合成器和模块电路板，和 Sound pass 里的 303 bassline、909 kick、hat、echo 等结构对应。

这个 shader 适合放在“GLSL 产声与合成器界面”章节。它不是音频可视化输入案例，而是 shader 自己生成声音：`sound.glsl` 输出左右声道，`image.glsl` 则用同一套时间节奏画出控制面板。

## 代码理解与教学拆解

### 当前代码阅读

工程结构有两个 pass：

| Pass | File | 作用 |
|---|---|---|
| Image | `image.glsl` | 绘制合成器面板、按钮、旋钮、电路纹理和示波器点阵 |
| Sound | `sound.glsl` | 生成 acid bass、kick、hat、噪声特效、旋律音和 echo 混音 |

### Image pass

视觉端大量使用 2D SDF。`box` 画按钮和屏幕外框，`f0/f1/f2` 描述旋钮的圆形外壳、齿状边缘和指针槽。`n0/n1/n2` 用有限差分近似法线，再和固定 `sun` 做点乘，给旋钮一点伪 3D 高光。

`button(out vec4 bcol, inout vec3 acol, vec2 uv, float i1)` 是发光按键。它先用 `box` 得到方形圆角按钮的距离，再根据 `i1` 向 `acol` 加绿色指数辉光。`pixel` 函数里通过四个节拍量 `i1..i4` 控制四个按钮依次亮起：

```glsl
float i1 = bf(fract(0.75 + te));
float i2 = bf(fract(0.5 + te));
float i3 = bf(fract(0.25 + te));
float i4 = bf(fract(0.0 + te));
```

`circuit(vec3 p)` 是一个递归切分式电路纹理。它反复用伪随机平面切割空间，记录离切割线最近的距离，最后用很窄的 smoothstep 画出面板上的细线。右上角示波器不是读取 Sound pass 输出，而是用点阵网格和正弦曲线直接画出“正在发声”的仪表感。

### Sound pass

声音端的入口是：

```glsl
vec2 mainSound(in int samp, float time)
```

返回值是左右声道。全曲时间被折成 16 步序列：

```glsl
float tb = mod(time * 9.0, 16.0);
```

`synth(float tseq, float t)` 是 303 风格 bassline 核心。它先把当前步的小数部分当作音符包络时间 `tnote`，再用 `nse(floor(tseq))` 为每一步生成伪随机音高。`ntof` 把 MIDI note 转成频率：

```glsl
float n = 20.0 + floor(seqn * 38.0);
float f = ntof(n);
```

音色不是一个简单波形，而是 256 个谐波相加：

```glsl
for(int i = 0; i < NSPC; i++)
{
    float h = float(i + 1);
    float inten = 1.0 / h;
    inten = mix(inten, inten * mod(h, 2.0), sqr);
    inten *= _filter(h, flt, 4.0);
    v.x += inten * sin((pi2 + 0.01) * (t * base * h));
    v.y += inten * sin(pi2 * (t * base * h));
}
```

这里 `1/h` 是类锯齿波的谐波衰减，`sqr` 会把它推向更方波的奇次谐波结构，`_filter` 是手写的共振低通频率响应。左右声道的相位略有差异，提供一点立体声宽度。最后 `dist` 用硬削波把声音推向 acid bass 的粗糙质感。

鼓组也完全程序化。`kick` 使用快速衰减的低频正弦，加上一段噪声瞬态，再硬削波，得到偏 909 的重底鼓。`hat` 用高频噪声和指数衰减做开镲。`expl` 是 oldschool 爆炸/噪声特效。`synth2` 和 `gate1` 生成另一条高音节奏线。

由于 Sound pass 是纯函数，没有历史状态，echo 不是从延迟缓冲读取，而是手动多次调用过去时间的合成函数：

```glsl
mx += synth(tb, time - et) * ec * vec2(1.0, 0.5);
ec *= fb;
et += tm;
```

`synth1_echo` 和 `synth2_echo` 都采用这种“重算过去声音”的方式，并用左右声道权重交替制造空间感。`mainSound` 最后根据长周期门控决定哪些段落里 bass、kick、hat、explosion 和 synth2 出现，再整体削波输出。

### 教学拆解

建议按七步读：

1. 先读 pass 结构。确认 Image 和 Sound 是两个独立入口。
2. 再读 `mainSound`。它是整首 loop 的编曲和混音入口。
3. 再读 `tb=mod(time*9.0,16.0)`。所有节奏都围绕这个时间网格展开。
4. 再读 `ntof`、`nse` 和 `synth`。理解随机音序、MIDI 频率和谐波合成。
5. 再读 `kick`、`hat`、`expl`。观察鼓声如何由正弦、噪声、包络和削波构成。
6. 再读 echo。纯函数式 Sound pass 需要通过重复调用过去时间来做延迟。
7. 最后读 Image pass。按钮闪烁、示波器和旋钮让声音结构变成可见界面。

练习时可以先把 `NSPC` 从 256 改成 32 或 64，听音色和性能变化；再单独输出 `kick` 或 `synth`，分离每个声部；最后修改 `nse(floor(tseq))` 的音高范围，做自己的 acid bassline。

### 教学拆解建议

- 前端最好提供 Sound pass 播放/静音按钮，否则这篇的核心学习价值会缺一半。
- 源码重点跳转 `mainSound()`、`synth()`、`kick()`、`synth1_echo()`、Image 的 `pixel()`。
- 可加练习：降低 `NSPC`、单独输出每个声部、修改 `nse()` 音序范围。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制。辅助关联：Shader 内应用、小游戏、GUI 与文字系统、2D 形状函数、mask 与抗锯齿。难度 4，定位：核心样本。

学习说明：

一个完整的 Shadertoy Sound pass acid techno 小合成器。Sound 端用纯 GLSL 生成 303 风格低音线、909 倾向底鼓、开镲、噪声特效和带 echo 的高音线；Image 端用 SDF 按钮、旋钮、电路线和点阵示波器画出同步的硬件面板。它展示了 Shadertoy 里“声音就是 shader 输出”的另一条路线：不是采样外部音乐，而是在 `mainSound` 中直接写合成器、节拍器和混音。

在学习地图里，它是音频章节的核心案例之一。读懂它以后，学习者会明白 GLSL 产声的几个基本部件：时间到节拍、音高到频率、谐波合成、包络、滤波、失真、鼓声瞬态、手工 echo 和视觉同步。

学习要点：
- 这条是纯 GLSL Sound pass 合成器案例，不是读取外部音乐再做可视化。
- `mainSound(samp,time)` 是编曲和混音入口，时间被折成 16 步节拍网格来驱动 bass、kick、hat 和 synth2。
- `ntof` 将 MIDI note 转频率，`nse(floor(tseq))` 生成随机音序，是程序化 acid bassline 的骨架。
- 256 个谐波、共振滤波、包络和硬削波共同构造 303 风格粗糙低音。
- 没有延迟缓冲时，echo 通过重复调用过去时间点的合成函数实现，符合 Sound pass 纯函数约束。

练习方向：
- 单独输出 `kick`、`hat`、`synth`、`synth2` 和 `expl`，每次只让一个声部进入 `mainSound`。同时在 Image pass 或外部录音里记录波形/响度，确认每个函数分别承担低频冲击、高频噪声、主 bassline、旋律线和噪声特效。
- 将 `NSPC` 从 256 降到 32、64、128，再恢复到 256，对比音色、CPU/GPU 成本和失真后的粗糙程度。这个练习要帮助学习者理解谐波数量不是越大越好，而是音色密度和实时成本之间的取舍。
- 先手写一条固定 16 步音序，再替换成 `nse(floor(tseq))` 的随机音序，最后用 `ntof` 调整根音和音域。目标是把“节拍网格 -> note id -> frequency -> synth”这条链路拆清楚。
- 拆开 acid bass 的信号链：原始谐波叠加、共振滤波、包络、硬削波、左右声道相位差分别开关。每次只打开一层，听它如何从普通波形变成 303 风格粗糙低音。
- 实现一个无缓冲 echo：多次调用 `time-delay` 的声音函数并逐级衰减，再给左右声道不同权重。练习时注意它是“重算过去时间点”的纯函数方案，不是有状态 delay buffer。
- 在 Image pass 中用同一套 16 步节拍网格点亮按钮、旋转旋钮或画点阵示波器，并把每个 UI 反馈对应到实际声部门控。这样可以理解视觉同步不一定要采样音频输出，也可以直接共享编曲时间结构。
- 增加 Sound stem mixer。bass、kick、hat、expl、synth2、echo wet/dry 分别 solo/mute，并显示每个声部的波形、包络和频谱缩略图。
- 做 16-step sequencer 面板。当前 `tb`、步号、随机音高、门控、按钮亮度和 Image UI 状态同屏，连接声音结构和视觉面板。
- 建谐波合成诊断。`NSPC`、奇偶谐波混合、`_filter` 响应、distortion 前后波形和左右相位差逐层显示，解释 acid bass 的形成。
- 做纯函数 echo 图。延迟时间点、每次重算的声音、衰减系数、左右声道权重和最终叠加路径画成时间线。
- 前端展示建议：提供 Sound pass 播放/静音、stem solo、sequencer grid、harmonic/filter inspector、echo timeline 和“纯 GLSL 合成器”标签。

## 其他信息

### 可复用技巧

- GLSL Sound pass 可以把合成器、鼓机、编曲和混音写在同一个纯函数里。
- `ntof` 是从 MIDI note 到频率的通用桥梁，适合程序化音序。
- 叠加谐波、共振滤波、包络和硬削波，是构造 acid bass 的关键组合。
- 鼓声可以用低频正弦、噪声瞬态和指数衰减快速搭建。
- 没有延迟缓冲时，可以重算 `time - delay` 的声音来模拟 echo。
- Image pass 不一定读取音频，只要共享时间和节拍，也能画出可信的同步界面。

### 局限

- `NSPC=256` 的谐波循环成本高，音质和性能需要取舍。
- 滤波器是频率响应近似，不是物理或电路级 303 模拟。
- 音序、段落和 UI 参数都写死在 shader 里，交互编辑能力有限。
- 静态截图只能验证界面，不能评估实际声音的混音、响度和失真舒适度。
- echo 通过重复计算过去声音实现，结构清晰但不适合复杂长反馈。

### 二次复查记录

这篇适合放在“GLSL Sound pass 入门到完整合成器”的核心章节。它已经不是普通音频可视化，而是一个完整的纯函数电子乐 loop：`mainSound(samp,time)` 直接返回左右声道，Image pass 只是用同一套节拍语言画合成器面板。

Sound 端最适合按信号链拆。`tb=mod(time*9.0,16.0)` 是全曲节拍网格；`synth()` 用 `nse(floor(tseq))` 生成随机 acid bass 音序，`ntof()` 把 MIDI note 转频率，256 个谐波按 `1/h` 衰减并经过 `_filter()`，最后用 `dist()` 硬削波形成 303 式粗糙低音。

鼓声和 echo 都很适合教学。`kick()` 是快速下滑低频正弦加噪声瞬态，`hat()` 是高频噪声包络，`expl()` 是 oldschool 噪声爆发。由于 Sound pass 没有延迟缓冲，`synth1_echo()` 和 `synth2_echo()` 通过反复调用 `time-et` 的旧时间点来“重算过去声音”，这是 Shadertoy 产声里非常实用的模式。

Image pass 的价值在“视觉同步但不采样声音”。`button()`、`knob()`、`circuit()`、点阵示波器都由时间和节拍控制，形成硬件合成器界面。它说明 sound shader 的视觉不一定要分析声波，也可以把编曲结构可视化成控制面板。

手册中应把它作为音频章节的实操起点：读者可以先静音理解 `mainSound` 的声部结构，再逐个 solo bass/kick/hat/synth2，最后把 Image 的按钮节奏和 Sound 的门控对应起来。

### 质量审计记录

这篇应放在“GLSL Sound pass / 纯函数合成器”章节。它不是导入 musicstream，也不是读取外部音频再做可视化；Sound pass 自己用 `mainSound(samp,time)` 生成双声道 acid techno loop，Image pass 只是画一个同步的合成器控制面板。

音频结构可以按声部拆解。`synth()` 用节拍网格和随机音序生成 acid bass，`ntof()` 做音高到频率转换，`NSPC=256` 的谐波循环、共振滤波近似和 `dist()` 硬削波组成核心音色。`kick()`、`hat()`、`expl()` 分别用低频下滑、噪声包络和爆发噪声补鼓组。

最值得写进教材的是无延迟缓冲的 echo 方案：`synth1_echo()` 和 `synth2_echo()` 通过重复调用过去时间点的合成函数来重算旧声音。这不是通用音频引擎里的反馈 delay，但非常符合 Shadertoy Sound pass 的纯函数约束。

当前知识库如果只显示静态图，会漏掉它的核心价值。前端教学应提供 Sound pass 播放、静音和声部说明；源码未发现标准开源许可，复用代码需谨慎。
