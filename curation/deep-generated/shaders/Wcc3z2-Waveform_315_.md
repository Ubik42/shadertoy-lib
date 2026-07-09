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
draft_source: curation/generated/shaders/Wcc3z2-Waveform_315_.md
```

## 视觉判断

画面是黑底霓虹波形：一条黄绿到洋红的发光曲线横向穿过画面，下面有柔化的镜面倒影，整体像音频可视化、示波器或夜景中的发光水线。

原始标签包括：color, abstract, glow, golf。原始描述在抱怨 SoundCloud 支持失效，源码里也保留了一行被注释掉的 `iChannel0` 音频采样；当前实际渲染不依赖音频输入，是“音频外观”的程序波形。

## 代码理解

这是一个单 Image pass 的代码高尔夫式 raymarch shader。`mainImage` 用 90 步循环沿视线前进，`p = z * normalize(...)` 构造当前采样点，随后把 `p.y` 做镜像折叠来得到倒影区域。

核心形状来自内部正弦倍频循环：`d` 从 1 开始不断翻倍，累加 `cos(p*d + 2.*iTime*cos(d) + z).x / d` 到 `p.y` 上，形成多层横向波纹。步进距离由波线附近距离、倒影柔化项和深度裁剪共同决定；颜色使用 `cos(z*.5 + iTime + vec4(...))` 生成相位错开的霓虹调色，并按 `1/d/z` 衰减。最后 `tanh(O/9e2)` 做高光压缩。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

一个极短的霓虹波形 raymarch。它不读取真实音频，而是用多频正弦在三维采样点上扰动 y 坐标，再通过镜像折叠和调色衰减做出发光声波与倒影。

## 可复用技巧

- 用倍频正弦叠加快速生成音频波形或电流线感的曲线。
- 镜像折叠坐标后改变步长权重，可以用很少代码做出倒影柔化。
- `cos(vec4 phase)` 调色适合生成连续循环的多色霓虹。
- 若要改成真音频响应，可把源码中注释的 `texture(iChannel0, ...)` 思路接到 music/musicstream 输入。

## 局限

- 当前没有实际音频输入，不能随音乐变化。
- 代码高尔夫写法变量复用很重，可读性差，适合拆解后再复用。
- 视觉主体只有一组波线，扩展成完整 UI 需要额外叠加网格、刻度或频谱层。

## 后续复查重点

- 做一个音频输入版本，对比程序波形和真实频谱驱动差异。
- 拆出“波形函数、倒影距离、霓虹调色”三个独立片段，便于前端效果库调用。
- 记录它与其他 audio visualizer 条目的差异：本条是 audio-like，不是 audio-reactive。

## 二次复查记录

这条要明确标成“音频视觉语言”，而不是当前可用的真实音频响应。源码里有一行 `texture(iChannel0...)` 的音频采样被注释掉，实际画面主要靠 nested sine/cosine 生成波形。主循环是极短 codegolf raymarch：外层推进 z/depth，内层用 `for(d=1.; d<3e1; d+=d)` 累加不同频率的余弦位移，把空间中的线不断弯成类似示波器/声波的形状。

颜色上，`O += (cos(z*.5+iTime+vec4(0,2,4,3))+1.3)/d/z` 把深度、距离和相位直接合成霓虹亮度，最后 `tanh(O/9e2)` 压高光，得到比较稳定的 glow。`reflect` 相关坐标让下半部分像柔和反射，而不是再独立画一条线。它的独特亮点是用极短代码把“波形、霓虹、反射、空间推进”合成在一个循环里，适合讲 codegolf shader 如何用数学相位替代显式几何。

教学时需要把它和真正 audio-reactive shader 分开：当前本地版本没有活跃音频输入，波形不会随 music/musicstream/mic 数据变化。如果未来给 viewer 接入音频通道，可以把被注释的采样线恢复或改写成输入调制，让频谱控制波形振幅/频率。现在更适合作为“如何生成类似音频波形的程序图形”案例，而不是音频系统验证样本。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/Wcc3z2-Waveform_315_.md`
- Local folder: `assets/love-top-1000/000146-Wcc3z2-Waveform_315_`
- Thumbnail: `assets/love-top-1000/000146-Wcc3z2-Waveform_315_/thumbnail.jpg`

## 质量审计记录

审计结论：这是 code-golf 风格的程序波形霓虹视觉，当前不是 audio-reactive shader。它应放在“音频视觉语言/程序波形”章节，而不是音频输入支持样本。

教学拆解应把压缩循环还原成三部分：外层 raymarch 推进 depth，内层倍频正弦/余弦累加扰动 y 坐标形成声波线，镜像折叠制造下方柔化反射，`cos(vec4 phase)` 调色和 `tanh` 压缩形成霓虹 glow。被注释的 `iChannel0` 音频采样只能作为未来改造入口。

质量边界：无真实 music/musicstream/mic 输入，不会随声音变化；代码变量复用强，适合先写语义展开版。手册中应明确标注 audio-like 与 audio-reactive 的区别。
