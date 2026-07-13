# Music - Always With Me

```yaml
id: t3cfWf
name: Music - Always With Me
author: iq
source_url: https://www.shadertoy.com/view/t3cfWf
local_folder: assets/love-top-1000/000137-t3cfWf-Music_-_Always_With_Me
thumbnail: assets/love-top-1000/000137-t3cfWf-Music_-_Always_With_Me/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_sound_fanart_rights_sensitive
```

## 简介

Music - Always With Me 的价值在两个方向：视觉上展示“如何把 SVG/Bezier 图像打包成 GLSL 常量数组并用 SDF 抗锯齿重绘”；音频上展示“如何不用外部音频，仅用乐谱数组和物理近似钢琴模型生成完整音乐”。它是 audiovis shader，但不是可自由复用的素材库条目。

## 视觉理解

Music - Always With Me 是一个手工矢量化动画静帧 + 程序钢琴音乐 shader。缩略图是《千与千寻》风格的近景人物画面：两张脸、眼泪、扁平色块和清晰线稿。它不是 3D 程序几何，而是把一张图手工转换成 Bezier path 后在 fragment shader 中重绘。

原始标签包括：2d, sound, music, vectors, piano, movie, svg, ghibili。

原始描述线索：One of my favorite songs and films.

代码注释说明画面来自手工 InkScape 矢量化，音乐是 “Always With Me” from “Spirited Away”，MIDI performance by Youmi Kimura 并经过作者修改。因此知识库中应把它作为“shader 内矢量图渲染 + 程序钢琴合成”的机制样本，版权层面只做学习记录。

## 代码理解与教学拆解

### 当前代码阅读

代码结构为 Image + Sound，复杂度为 high。Image pass 渲染压缩在整型数组中的矢量图；Sound pass 解码乐谱并用物理近似钢琴模型合成双声道声音。

主要技术归类为：procedural vector image、Bezier SDF antialiasing、winding fill、encoded SVG-like paths、procedural piano synthesis、encoded MIDI score、sound pass、fan-art rights-sensitive。

- GLSL 行数：588
- GLSL 字节数：57420
- 主要函数名：`bezier`, `evalBezier`, `fm`, `getNode`, `line`, `mainImage`, `mainSound`, `note2freq`, `piano`, `play`, `rgb`, `sig`

- bufferReads: 0
- textureSamples: 0
- loops: 5
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 2
- lightingMentions: 1
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |
| Sound | sound | `sound.glsl` | - | - |

核心链路：

- Image 注释写明：矢量图由 845 个 cubic Bezier、116 条 path 组成，编码在 2999 个整数中，未做复杂压缩。
- `getNode` 从整型 path data 中用 bit 操作解出坐标；每条 path 的第一个 int 同时存 Bezier 数量和颜色。
- `evalBezier` 计算三次 Bezier 点，`bezier` 将曲线细分成 10 段，用 `line` 同时更新最近距离和 winding number。
- `mainImage` 对每条 path 先做 bounding box 剔除，再计算当前像素到 path 的距离/内外关系，用 `smoothstep` 做 SDF 抗锯齿填充；最后加轻微 zoom animation 和 letterbox。
- Sound 中 `piano` 从 MIDI key 计算频率，加入钢琴 stretch tuning、Fletcher stiff string inharmonicity、1 到 24 次谐波、敲弦位置衰减、双/三弦 detune、短暂 FM 和 hammer kick。
- `kMusic[1573]` 存编码乐谱；`play` 逐项解码 delta time、sustain、MIDI note 和力度扰动，累加所有已经发生且仍在衰减的音符；`mainSound` 输出 `0.3*play(time)`。

### 教学拆解建议

- Web 查看器应给这篇显示 sound pass 播放入口，同时标出 rights-sensitive。
- 可拆成两个学习条目：`Bezier path SDF rendering` 和 `procedural piano from encoded score`。
- 若后续做相似检索，应该和 SVG/vector shader、sound shader、fan-art rights-risk 分别关联。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制。辅助关联：2D 形状函数、mask 与抗锯齿、Shader 内应用、小游戏、GUI 与文字系统、风格化插画、海报、笔触与非真实感渲染。难度 5，定位：参考样本。

学习说明：

Music - Always With Me 的价值在两个方向：视觉上展示“如何把 SVG/Bezier 图像打包成 GLSL 常量数组并用 SDF 抗锯齿重绘”；音频上展示“如何不用外部音频，仅用乐谱数组和物理近似钢琴模型生成完整音乐”。它是 audiovis shader，但不是可自由复用的素材库条目。

学习要点：
- 静态矢量插画可以编码成 path 数组，shader 端用 Bezier 距离和 winding number 实时填色。
- 每条 path 先做 bounding box 剔除，可以避免对所有 Bezier 都计算距离。
- SDF 距离 + winding fill 适合在 fragment shader 中做干净的线稿/扁平色块抗锯齿。
- 乐谱可用 delta/sustain/note 的紧凑整数格式存储，在 Sound pass 中按时间流式解码。

练习方向：
- 先用一个自制小 Bezier 图形练习 path 编码：整数数组 -> `getNode` 解码 -> Bezier 细分 -> winding fill；不要从具体 fan-art 图像开始。
- 给每条 path 加 bounding box 剔除，再比较全量曲线求距和剔除后的成本；矢量插画 shader 的瓶颈通常是路径数量。
- 用 `smoothstep` 把曲线距离变成抗锯齿填色，拆出线稿、填充、winding、bbox 命中四个 debug 视图。
- 用 4 个音符构造最小 `kMusic`，练习 delta time、sustain、MIDI note 和力度扰动解码；先验证乐谱流式读取，再扩展曲子。
- 单独实现 `piano` 的谐波、非谐性、detune 和 hammer transient，并分别开关；理解音色不是单个正弦，而是一组随时间衰减的谐波。
- 把图像路径系统和声音乐谱系统画成两张流程图：Image pass 负责矢量重绘，Sound pass 负责程序钢琴，两者都是内嵌数据驱动。
- 做一个原创图标 + 原创短旋律的安全改写练习，保留机制但替换 fan-art 图像和电影歌曲语境。
- 文档中标注 rights-sensitive：具体图像、旋律和乐谱不应复用；学习目标是 path 编码、winding fill、乐谱解码和程序钢琴模型。
- 增加 path 数据解码面板。选中一条 path 时显示原始 int、颜色、Bezier 数量、bbox、解码控制点和 winding 贡献，帮助理解 SVG-like 数据如何进入 shader。
- 做 Bezier 细分误差测试。比较 4、8、10、20 段细分下的曲线距离、边缘 AA 和性能，说明完整插画成本来自大量路径与分段。
- 做 Sound pass 最小谱例。用 4 个原创音符展示 delta time、sustain、note、velocity 解码，再逐项打开谐波、detune、hammer transient 和非谐性。
- 做图像/音频权利替换清单。列出需要替换的 fan-art 图形、旋律、乐谱和文本标注，再列保留的机制：path encoding、winding fill、score decoding、piano synthesis。
- 前端学习页建议分成 “Vector Image / Sound Synthesis / Rights Notes” 三页签，默认展示机制图和原创最小示例，再链接完整条目的来源说明。

### 学习拆解与前端展示补充

- 推荐学习定位：放在“内嵌数据驱动的视听 shader”终案例。它不适合作为零基础音频或 2D path 入门第一篇，而适合在 Bezier SDF、winding fill、Sound pass 和乐谱编码都有基础后阅读。
- 前端分层建议：拆成 Vector Image、Sound Synthesis、Rights Notes 三个页签。Vector Image 展示 path data、bbox、Bezier 细分、winding、AA；Sound Synthesis 展示 score decoding、piano harmonics、detune、hammer transient；Rights Notes 标注 fan-art 与歌曲语境。
- 关键运行展示：提供原创小 path 与 4 音符最小谱例作为安全可复刻版本，再链接完整作品。完整作品预览应显示 sound pass 播放状态，并允许单独静音查看矢量图渲染。
- 参数实验建议：视觉侧调 Bezier 细分段数、bbox 剔除、AA 宽度、path 数量；音频侧调谐波数量、非谐性、detune、hammer kick、sustain。重点记录边缘质量、性能、音色明亮度和失真。
- 前端展示建议：索引中保留 rights-sensitive 标签，避免作为可复用素材推荐；同类案例应分两路连接到 SVG/vector shader 和 procedural music/sound shader，AI 改写建议应要求替换原创图像与原创旋律。

## 其他信息

### 可复用技巧

- 静态矢量插画可以编码成 path 数组，shader 端用 Bezier 距离和 winding number 实时填色。
- 每条 path 先做 bounding box 剔除，可以避免对所有 Bezier 都计算距离。
- SDF 距离 + winding fill 适合在 fragment shader 中做干净的线稿/扁平色块抗锯齿。
- 乐谱可用 delta/sustain/note 的紧凑整数格式存储，在 Sound pass 中按时间流式解码。
- 程序钢琴可从谐波、非谐性、阻尼、弦组 detune 和 hammer transient 近似，而不是只用单个 sine。

### 局限

- 画面和音乐都来自明确的电影/歌曲 fan-art 语境；知识库中只作为本地学习材料和机制分析，不作为可复用素材或训练语料。
- Image pass 的 path data 是针对这张图手工生成的，换图需要重新矢量化和编码。
- Sound pass 虽然纯程序生成，但乐谱来源和旋律本身需要单独考虑版权。
- 作者注释也说明钢琴模拟听感仍偏木琴，缺少桥/琴体共振；音色学习价值高，但不是高保真物理钢琴。
- no external media dependency detected

### 二次复查记录

### 学习定位

这个条目应作为“矢量图编码渲染”和“程序音乐合成”的双主题样本，同时标记为 rights-sensitive。它的技术价值很高，但教学材料中应只讲机制，不把具体图像和旋律当作可复用素材。

### 源码确认

Image pass 注释说明画面来自手工 InkScape 矢量化，数据为 845 个 cubic Bezier、116 条 path、2999 个 int。`bezier` 把三次曲线细分成 10 段，`line` 同时更新距离和 winding number，`mainImage` 先用 path bounding box 剔除，再用 SDF 距离和 winding 填充路径。Sound pass 中 `kMusic[1573]` 存乐谱，`play` 解码 delta time、sustain 和 MIDI note，`piano` 用多谐波、非谐性、detune、hammer transient 合成钢琴近似音色。

### 和相邻案例的区别

它和普通 SDF 字体/图标不同，路径数据规模大且来自完整插画；它和音频可视化 shader 也不同，声音不是从外部音频纹理读取，而是在 Sound pass 中直接生成。它是 audio-visual shader 中少见的“图像和音乐都内嵌编码”的复杂案例。

### 学习建议

教学手册应拆成两节：先用一个小三次 Bezier path 讲 winding fill 和 SDF AA，再用三四个音符讲 `kMusic` 编码和 `piano` 合成。完整条目适合作为最终案例，不适合作为入门直接阅读。

### 质量审计记录

审计结论：这是 shader 内编码矢量插画和程序钢琴合成的高价值机制案例，但图像与旋律都有明确 fan-art/电影歌曲语境，应标记 rights-sensitive。它应放在 systems.audio-interaction / encoded audiovisual artwork，同时与 2D Bezier path rendering 交叉引用。

教学拆解应拆成两节：Image pass 中，整数数组保存 SVG-like path，`getNode` 解码坐标，`bezier/line` 细分三次 Bezier 并更新距离与 winding number，bounding box 剔除和 `smoothstep` 完成抗锯齿填色；Sound pass 中，`kMusic` 编码乐谱，`play` 解码 delta/sustain/MIDI note，`piano` 用多谐波、非谐性、detune 和 hammer transient 合成钢琴近似。它展示了“图像和声音都可以纯 GLSL 内嵌生成”。

质量边界：具体图像、旋律和乐谱不应作为可复用素材；音色也不是高保真钢琴物理。手册中应只抽象 path 编码、winding fill、乐谱解码和程序钢琴模型，完整条目作为机制终案例。
