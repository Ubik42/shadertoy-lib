# My First Shader Sound

```yaml
id: MtGSWc
name: My First Shader Sound
author: keim
source_url: https://www.shadertoy.com/view/MtGSWc
local_folder: assets/love-top-1000/000117-MtGSWc-My_First_Shader_Sound
thumbnail: assets/love-top-1000/000117-MtGSWc-My_First_Shader_Sound/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_shader_sound
draft_source: curation/generated/shaders/MtGSWc-My_First_Shader_Sound.md
```

## 视觉判断

缩略图是浅绿色背景上一圈白色小球/六边柱状物，像随节拍扩张的环形音序器或粒子矩阵。画面很克制，真正重点是它带有 Sound pass，是一个“shader 合成声音 + 同步视觉”的早期示例。

视觉重点是 BPM 驱动的几何脉冲、重复 hex/box 图案、简洁 GI/AO 光照，以及与 sound pass 共用的 144 BPM 节奏。

## 代码理解

这个 shader 有 Image 和 Sound 两个 pass，二者都没有外部输入。Image pass 是普通 SDF/raymarch 视觉：`phase = iTime * bpm / 60 * 2pi`，`map(p)` 用 `repXZ` 重复空间并用 `fHex` 生成两组错位 hex 柱/小块，尺寸 `bs` 随 `sin(phase*.5-length(p)*.2)` 呼吸变化。`trace` 做最多 60 步 raymarch，`lighting` 用环境光、方向光、soft shadow、GI 和 AO 着色，主函数还做简单三点镜头模糊。

Sound pass 里 `mainSound(samp, t)` 直接合成 stereo 音频，不是读取外部音乐。基础函数包括噪声、软削波 sine/saw、MIDI note 到频率 `n2f`、ADSR 和指数衰减。`bd`、`hh`、`sn`、`rev`、`cym`、`bs`、`sq`、`pd` 分别生成 kick、hi-hat、snare、reverse noise、cymbal、bass、square lead 和 pad/chord。宏 `S`、`LOOP` 负责 song arrangement：20 小节后进入 8 小节循环。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |
| Sound | sound | `sound.glsl` | - | 0:XsfGRr |

## 重写简介

一个完整的 shader sound 示例。Image pass 用 144 BPM 驱动重复 hex 几何的呼吸动画，Sound pass 用 GLSL 直接合成鼓、贝斯、lead、pad 和噪声效果，并通过宏编排成循环音乐。

## 可复用技巧

- 声音与视觉可共享 `bpm` 和 phase，不需要外部音频输入就能同步节奏。
- `mainSound` 可以按乐器函数拆分，再用小型宏系统编排段落和循环。
- 简单的噪声 + ADSR + note-to-frequency 已足够构建基本电子乐结构。
- Image pass 的 `gi` 近似用法适合短代码 SDF 场景快速增加接触阴影和色彩回弹。

## 局限

- 声音是程序合成，听感需要本地播放器/浏览器权限实际验证；本轮只完成源码初析。
- Sound pass 没有和 Image pass 直接互采样，二者同步主要靠相同 BPM 和时间。
- 源码中未看到明确授权，复用前需要回查页面和作者信息。

## 二次复查记录

My First Shader Sound 是教学手册里解释 Shader Sound 的好入口，因为它把视觉和音乐都控制在同一个 GLSL 时间系统里。Image pass 用 `phase = iTime * bpm / 60 * 2pi` 驱动重复 hex 几何呼吸；Sound pass 用同一个 144 BPM，把鼓、镲、军鼓、贝斯、lead 和 pad 编排成段落。它不是“音频可视化”，而是“声音和画面都由 shader 生成，并共享节拍”。

Sound pass 的结构很适合拆给学习者看：`n2f` 把 MIDI note 转频率，`rr/adsr` 做指数衰减和包络，`ssin/ssaw/noiz` 提供基础波形，随后每个乐器函数只负责一个声音角色。kick 用下滑频率的削波正弦，hi-hat/snare/cymbal 主要用噪声包络，bass 和 lead 用 note pattern + 调制。宏 `L/D/E/S/LOOP` 则把小型 tracker/step sequencer 写进 shader。

Image pass 也不是随便配图：`map` 中 hex 柱体的尺寸 `bs` 会按相位和到中心距离改变，形成从中心向外传播的几何脉冲；相机绕场景慢慢旋转，三次 trace 做简易 lens blur，GI/AO/soft shadow 让极简几何有舞台感。虽然 Sound 和 Image 没有互相采样，但它们共用 BPM 后，观众会感到两者在同一节奏系统里。

迁移时可以把它拆成两套模板：一套是 shader sound 的最小电子乐器库，另一套是节拍驱动的几何动画。真正做项目时应增加全局混音限幅、音量归一化和可视化调试，因为 GLSL 里多个乐器相加很容易削波；如果前端查看器支持 sound pass，本条也应该作为测试音频播放、暂停、静音、导出 WAV 的基准样本。

## 后续复查重点

- 用本地 Web 查看器播放 30 秒音频，记录听感和是否有削波/过载。
- 把 sound pass 的乐器函数拆成“shader 合成鼓/贝斯/lead”学习页。
- 验证前端音频 badge 和 sound 输出路径是否能定位到本条。

## 质量审计记录

- 分类确认：应归入系统/音频交互/Shader Sound 教程。它不是音频可视化，而是声音和画面都由 shader 同步生成。
- 技术可信度：已有分析准确覆盖 Image 的 BPM 几何脉冲、Sound pass 乐器函数、ADSR、note-to-frequency、宏编排和 144 BPM 同步。需要后续用本地 sound runtime 抽检听感。
- 学习价值：适合作为 sound pass 入门样本。读者能理解 GLSL 可以直接合成鼓、贝斯、lead、pad，并用同一时间系统驱动画面。
- 对照关系：可与 Cell、Gameboy、3D Audio Visualizer 和 Rough Seas Porthole sound pass 对照；本例代表“生成声音”而不是“响应声音”。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/MtGSWc-My_First_Shader_Sound.md`
- Local folder: `assets/love-top-1000/000117-MtGSWc-My_First_Shader_Sound`
- Thumbnail: `assets/love-top-1000/000117-MtGSWc-My_First_Shader_Sound/thumbnail.jpg`
