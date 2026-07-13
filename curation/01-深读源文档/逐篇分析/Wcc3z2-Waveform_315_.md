# Waveform [315]

```yaml
id: Wcc3z2
name: Waveform [315]
author: Xor
source_url: https://www.shadertoy.com/view/Wcc3z2
local_folder: assets/love-top-1000/000146-Wcc3z2-Waveform_315_
thumbnail: assets/love-top-1000/000146-Wcc3z2-Waveform_315_/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_codegolf_waveform
```

## 简介

一个极短的霓虹波形 raymarch。它不读取真实音频，而是用多频正弦在三维采样点上扰动 y 坐标，再通过镜像折叠和调色衰减做出发光声波与倒影。

## 视觉理解

画面是黑底霓虹波形：一条黄绿到洋红的发光曲线横向穿过画面，下面有柔化的镜面倒影，整体像音频可视化、示波器或夜景中的发光水线。

原始标签包括：color, abstract, glow, golf。原始描述在抱怨 SoundCloud 支持失效，源码里也保留了一行被注释掉的 `iChannel0` 音频采样；当前实际渲染不依赖音频输入，是“音频外观”的程序波形。

## 代码理解与教学拆解

### 当前代码阅读

这是一个单 Image pass 的代码高尔夫式 raymarch shader。`mainImage` 用 90 步循环沿视线前进，`p = z * normalize(...)` 构造当前采样点，随后把 `p.y` 做镜像折叠来得到倒影区域。

核心形状来自内部正弦倍频循环：`d` 从 1 开始不断翻倍，累加 `cos(p*d + 2.*iTime*cos(d) + z).x / d` 到 `p.y` 上，形成多层横向波纹。步进距离由波线附近距离、倒影柔化项和深度裁剪共同决定；颜色使用 `cos(z*.5 + iTime + vec4(...))` 生成相位错开的霓虹调色，并按 `1/d/z` 衰减。最后 `tanh(O/9e2)` 做高光压缩。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

### 教学拆解建议

- 做一个音频输入版本，对比程序波形和真实频谱驱动差异。
- 拆出“波形函数、倒影距离、霓虹调色”三个独立片段，便于前端效果库调用。
- 记录它与其他 audio visualizer 条目的差异：本条是 audio-like，不是 audio-reactive。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：火焰、极光、闪电、等离子与能量线、2D 形状函数、mask 与抗锯齿。难度 2，定位：案例样本。

学习说明：

一个极短的霓虹波形 raymarch。它不读取真实音频，而是用多频正弦在三维采样点上扰动 y 坐标，再通过镜像折叠和调色衰减做出发光声波与倒影。

学习要点：
- 这篇是 audio-like 程序波形，不是当前可用的 audio-reactive shader；源码里的音频采样线处于注释状态。
- 外层 90 步沿 depth 推进，内层倍频正弦/余弦把 `p.y` 扭成类似示波器的发光曲线。
- `d=1,2,4,8...` 的倍频累加用少量代码制造多尺度波纹，比真实 FFT 更像“视觉化声波语言”。
- 镜像折叠坐标让下半部分成为柔化反射，不需要单独再画一条倒影线。
- `cos(z*.5+iTime+vec4(...))` 把深度和时间转成霓虹相位色，`tanh(O/9e2)` 压住强 glow。
- 如果后续接入 music/musicstream/mic，应让音频控制振幅、频率或相位，而不是把本条误判为已经随声音变化。

练习方向：
- 第一阶段写 2D 程序波形函数。只用倍频正弦/余弦累加生成横向曲线，逐项显示 1、2、4、8 倍频对线条形态的贡献，先建立 audio-like 视觉语言，不接真实音频。
- 第二阶段放进 depth 循环。把波形放进短 raymarch/depth 循环，用像素到波线的距离倒数累积成霓虹亮线；输出距离场、单步贡献和累计颜色，理解它不是单条 2D polyline。
- 第三阶段加入镜像倒影。加入镜像折叠和反射衰减，比较无倒影、强倒影、柔化倒影三版空间感；明确倒影来自坐标折叠和权重变化，而不是独立再画一套波形。
- 第四阶段拆霓虹调色。将 `cos(vec4 phase)` 调色、深度衰减和 `tanh` 高光压缩分别开关，记录霓虹外观的关键步骤；没有高光压缩时 glow 很容易爆白。
- 第五阶段做语义展开版。把 code-golf 变量改名为 depth、frequency、waveOffset、glow、mirrorWeight 等，作为教学版源码，帮助读者从压缩写法回到可维护结构。
- 第六阶段接真实音频改造。用频谱低频控制振幅、中频控制扰动、高频控制 glow，再和原始 audio-like 版本对照，训练 audio-like 与 audio-reactive 的区别。
- 第七阶段写分类边界。文档中明确当前原始版本音频采样被注释，不应标成已音频响应；它适合放在程序波形/音频视觉语言章节。
- 增加 audio-like/audio-reactive 对照。原版程序倍频波形、恢复注释音频采样、合成频谱 fallback 三栏并排，明确哪些画面变化来自数学相位，哪些来自真实输入。
- 做倍频贡献面板。单独显示 `d=1/2/4/8/16` 每层余弦对 `p.y` 的位移贡献和最终合成波形，解释短码如何伪造复杂声波线。
- 建倒影权重调试。显示原始波线、镜像折叠区域、倒影衰减、下半部柔化 glow 和最终合成，避免把反射误解为第二套独立几何。
- 做霓虹高光链路。把 phase color、depth attenuation、distance inverse glow、`tanh` 压缩分开开关，说明黑底霓虹感的来源。
- 前端展示建议：提供 code/readable toggle、frequency layers、mirror reflection debug、audio input retrofit、neon color stack 和“当前非真实音频响应”提示。

## 其他信息

### 可复用技巧

- 用倍频正弦叠加快速生成音频波形或电流线感的曲线。
- 镜像折叠坐标后改变步长权重，可以用很少代码做出倒影柔化。
- `cos(vec4 phase)` 调色适合生成连续循环的多色霓虹。
- 若要改成真音频响应，可把源码中注释的 `texture(iChannel0, ...)` 思路接到 music/musicstream 输入。

### 局限

- 当前没有实际音频输入，不能随音乐变化。
- 代码高尔夫写法变量复用很重，可读性差，适合拆解后再复用。
- 视觉主体只有一组波线，扩展成完整 UI 需要额外叠加网格、刻度或频谱层。

### 二次复查记录

这条要明确标成“音频视觉语言”，而不是当前可用的真实音频响应。源码里有一行 `texture(iChannel0...)` 的音频采样被注释掉，实际画面主要靠 nested sine/cosine 生成波形。主循环是极短 codegolf raymarch：外层推进 z/depth，内层用 `for(d=1.; d<3e1; d+=d)` 累加不同频率的余弦位移，把空间中的线不断弯成类似示波器/声波的形状。

颜色上，`O += (cos(z*.5+iTime+vec4(0,2,4,3))+1.3)/d/z` 把深度、距离和相位直接合成霓虹亮度，最后 `tanh(O/9e2)` 压高光，得到比较稳定的 glow。`reflect` 相关坐标让下半部分像柔和反射，而不是再独立画一条线。它的独特亮点是用极短代码把“波形、霓虹、反射、空间推进”合成在一个循环里，适合讲 codegolf shader 如何用数学相位替代显式几何。

教学时需要把它和真正 audio-reactive shader 分开：当前本地版本没有活跃音频输入，波形不会随 music/musicstream/mic 数据变化。如果未来给 viewer 接入音频通道，可以把被注释的采样线恢复或改写成输入调制，让频谱控制波形振幅/频率。现在更适合作为“如何生成类似音频波形的程序图形”案例，而不是音频系统验证样本。

### 质量审计记录

审计结论：这是 code-golf 风格的程序波形霓虹视觉，当前不是 audio-reactive shader。它应放在“音频视觉语言/程序波形”章节，而不是音频输入支持样本。

教学拆解应把压缩循环还原成三部分：外层 raymarch 推进 depth，内层倍频正弦/余弦累加扰动 y 坐标形成声波线，镜像折叠制造下方柔化反射，`cos(vec4 phase)` 调色和 `tanh` 压缩形成霓虹 glow。被注释的 `iChannel0` 音频采样只能作为未来改造入口。

质量边界：无真实 music/musicstream/mic 输入，不会随声音变化；代码变量复用强，适合先写语义展开版。手册中应明确标注 audio-like 与 audio-reactive 的区别。
