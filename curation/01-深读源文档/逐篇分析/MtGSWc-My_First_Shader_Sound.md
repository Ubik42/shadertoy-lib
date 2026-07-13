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
```

## 简介

一个完整的 shader sound 示例。Image pass 用 144 BPM 驱动重复 hex 几何的呼吸动画，Sound pass 用 GLSL 直接合成鼓、贝斯、lead、pad 和噪声效果，并通过宏编排成循环音乐。

## 视觉理解

缩略图是浅绿色背景上一圈白色小球/六边柱状物，像随节拍扩张的环形音序器或粒子矩阵。画面很克制，真正重点是它带有 Sound pass，是一个“shader 合成声音 + 同步视觉”的早期示例。

视觉重点是 BPM 驱动的几何脉冲、重复 hex/box 图案、简洁 GI/AO 光照，以及与 sound pass 共用的 144 BPM 节奏。

## 代码理解与教学拆解

### 当前代码阅读

这个 shader 有 Image 和 Sound 两个 pass，二者都没有外部输入。Image pass 是普通 SDF/raymarch 视觉：`phase = iTime * bpm / 60 * 2pi`，`map(p)` 用 `repXZ` 重复空间并用 `fHex` 生成两组错位 hex 柱/小块，尺寸 `bs` 随 `sin(phase*.5-length(p)*.2)` 呼吸变化。`trace` 做最多 60 步 raymarch，`lighting` 用环境光、方向光、soft shadow、GI 和 AO 着色，主函数还做简单三点镜头模糊。

Sound pass 里 `mainSound(samp, t)` 直接合成 stereo 音频，不是读取外部音乐。基础函数包括噪声、软削波 sine/saw、MIDI note 到频率 `n2f`、ADSR 和指数衰减。`bd`、`hh`、`sn`、`rev`、`cym`、`bs`、`sq`、`pd` 分别生成 kick、hi-hat、snare、reverse noise、cymbal、bass、square lead 和 pad/chord。宏 `S`、`LOOP` 负责 song arrangement：20 小节后进入 8 小节循环。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |
| Sound | sound | `sound.glsl` | - | 0:XsfGRr |

### 教学拆解建议

- 用本地 Web 查看器播放 30 秒音频，记录听感和是否有削波/过载。
- 把 sound pass 的乐器函数拆成“shader 合成鼓/贝斯/lead”学习页。
- 验证前端音频 badge 和 sound 输出路径是否能定位到本条。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制。辅助关联：SDF 基元、布尔组合与 Raymarching、大型场景组织、材质 ID、模块化与镜头、法线、阴影、AO 与基础光照。难度 4，定位：进阶样本。

学习说明：

一个完整的 shader sound 示例。Image pass 用 144 BPM 驱动重复 hex 几何的呼吸动画，Sound pass 用 GLSL 直接合成鼓、贝斯、lead、pad 和噪声效果，并通过宏编排成循环音乐。

学习要点：
- 声音与视觉可共享 bpm 和 phase，不需要外部音频输入就能同步节奏。
- mainSound 可以按乐器函数拆分，再用小型宏系统编排段落和循环。
- 简单的噪声 + ADSR + note-to-frequency 已足够构建基本电子乐结构。
- Image pass 的 gi 近似用法适合短代码 SDF 场景快速增加接触阴影和色彩回弹。

练习方向：
- 第一阶段实现最小 Sound pass。让 `mainSound` 输出单个 sine，再加入 `n2f`、ADSR 和噪声，做 kick、hihat、snare 三个最小乐器。
- 第二阶段导出乐器调试。每个乐器单独导出波形和频谱，检查包络、瞬态、噪声量和峰值，避免一开始就混成整首歌。
- 第三阶段拆四层结构。把 Sound pass 拆成“波形/包络 -> 乐器函数 -> pattern -> loop”四层，复刻一个 4 小节 144 BPM 循环；用表格记录每小节触发的音符和鼓点。
- 第四阶段共享视觉节拍。让 Image pass 和 Sound pass 共用 `bpm` 与 phase，用几何尺寸、材质亮度或相机脉冲跟随同一节拍；确认二者不是互采样，而是共享时间系统。
- 第五阶段加入混音检查。增加混音限幅、音量归一化和削波调试，检查多乐器相加后的峰值、DC 偏移和左右声道平衡。
- 第六阶段做前端 runtime 基准。实现播放、暂停、静音、导出短 WAV，并记录浏览器权限/自动播放限制，用本条作为 shader sound runtime 的基准样本。
- 第七阶段写分类边界。明确它代表“生成声音”而不是“响应声音”；后续可和 musicstream/mic 视觉化案例分开索引。
- 第八阶段做节拍可视化。Image pass 显示当前 beat、bar、pattern id 和触发乐器，让声音教学能通过画面理解时间结构。
- 第九阶段做原创 pattern 练习。保留乐器函数，重写鼓组、贝斯、lead 和 pad 的 4 小节 pattern，训练“合成器”和“编曲宏”分离。
- 第十阶段做导出文档。保存每个乐器的波形图、频谱图、pattern 表和最终混音波形，作为前端声音详情页的标准素材。

### 学习拆解与前端展示补充

- 推荐学习定位：这是 Shader Sound 入门核心样本，重点是生成声音和视觉共享 BPM，而不是外部音乐响应。
- 前端展示应支持声音：播放、暂停、静音、短 WAV 导出、波形图、频谱图和 pattern 表都应作为该类 shader 的标准详情。
- 分层学习建议：把 Sound pass 拆成波形/包络、乐器函数、pattern 编排、loop 结构；Image pass 则拆成 144 BPM 几何脉冲和 SDF 舞台光照。
- 关键边界：Sound 与 Image 没有互相采样，同步来自同一个时间/节拍系统；页面应明确“生成声音”与“响应声音”的分类差异。
- 前端展示建议：做成“Shader Sound 基准页”，预览旁显示当前 beat/bar、触发乐器、混音峰值和几何脉冲 phase。

## 其他信息

### 可复用技巧

- 声音与视觉可共享 `bpm` 和 phase，不需要外部音频输入就能同步节奏。
- `mainSound` 可以按乐器函数拆分，再用小型宏系统编排段落和循环。
- 简单的噪声 + ADSR + note-to-frequency 已足够构建基本电子乐结构。
- Image pass 的 `gi` 近似用法适合短代码 SDF 场景快速增加接触阴影和色彩回弹。

### 局限

- 声音是程序合成，听感需要本地播放器/浏览器权限实际验证；本轮只完成源码初析。
- Sound pass 没有和 Image pass 直接互采样，二者同步主要靠相同 BPM 和时间。
- 源码中未看到明确授权，复用前需要回查页面和作者信息。

### 二次复查记录

My First Shader Sound 是教学手册里解释 Shader Sound 的好入口，因为它把视觉和音乐都控制在同一个 GLSL 时间系统里。Image pass 用 `phase = iTime * bpm / 60 * 2pi` 驱动重复 hex 几何呼吸；Sound pass 用同一个 144 BPM，把鼓、镲、军鼓、贝斯、lead 和 pad 编排成段落。它不是“音频可视化”，而是“声音和画面都由 shader 生成，并共享节拍”。

Sound pass 的结构很适合拆给学习者看：`n2f` 把 MIDI note 转频率，`rr/adsr` 做指数衰减和包络，`ssin/ssaw/noiz` 提供基础波形，随后每个乐器函数只负责一个声音角色。kick 用下滑频率的削波正弦，hi-hat/snare/cymbal 主要用噪声包络，bass 和 lead 用 note pattern + 调制。宏 `L/D/E/S/LOOP` 则把小型 tracker/step sequencer 写进 shader。

Image pass 也不是随便配图：`map` 中 hex 柱体的尺寸 `bs` 会按相位和到中心距离改变，形成从中心向外传播的几何脉冲；相机绕场景慢慢旋转，三次 trace 做简易 lens blur，GI/AO/soft shadow 让极简几何有舞台感。虽然 Sound 和 Image 没有互相采样，但它们共用 BPM 后，观众会感到两者在同一节奏系统里。

迁移时可以把它拆成两套模板：一套是 shader sound 的最小电子乐器库，另一套是节拍驱动的几何动画。真正做项目时应增加全局混音限幅、音量归一化和可视化调试，因为 GLSL 里多个乐器相加很容易削波；如果前端查看器支持 sound pass，本条也应该作为测试音频播放、暂停、静音、导出 WAV 的基准样本。

### 质量审计记录

- 分类确认：应归入系统/音频交互/Shader Sound 教程。它不是音频可视化，而是声音和画面都由 shader 同步生成。
- 技术可信度：已有分析准确覆盖 Image 的 BPM 几何脉冲、Sound pass 乐器函数、ADSR、note-to-frequency、宏编排和 144 BPM 同步。需要后续用本地 sound runtime 抽检听感。
- 学习价值：适合作为 sound pass 入门样本。读者能理解 GLSL 可以直接合成鼓、贝斯、lead、pad，并用同一时间系统驱动画面。
- 对照关系：可与 Cell、Gameboy、3D Audio Visualizer 和 Rough Seas Porthole sound pass 对照；本例代表“生成声音”而不是“响应声音”。
