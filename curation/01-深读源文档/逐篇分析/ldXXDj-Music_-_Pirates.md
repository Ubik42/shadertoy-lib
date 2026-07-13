# Music - Pirates

```yaml
id: ldXXDj
name: Music - Pirates
author: iq
source_url: https://www.shadertoy.com/view/ldXXDj
local_folder: assets/love-top-1000/000558-ldXXDj-Music_-_Pirates
render_sample: artifacts/render-samples/ldXXDj-Music_-_Pirates.png
deep_status: reviewed_visual_and_code_sound_pass_program_music_pirates_quality
```

## 简介

一个以程序音乐为核心的 shader。图像部分绘制月夜海面作为背景，声音部分用紧凑的 duration 宏和两个多声音轨合成 Pirates 风格旋律。适合学习 Shadertoy Sound pass、紧凑乐谱编码、多声部程序编曲和音乐可视背景搭配。

## 视觉理解

本地截图可信。画面是月光下的海面：大月亮、低角度海浪、高光反射和细小雪/水花粒子。视觉很完整，但这个 shader 的真正亮点在 Sound pass。

## 代码理解与教学拆解

### 当前代码阅读

Image pass 只有 73 行，用 fbm 生成海面反射/天空/月亮，作为音乐可视背景。Sound pass 278 行，作者说明这是比 Mario shader 更紧凑的音乐编排策略，支持同一 channel 内 polyphony。

`instrument(freq,time)` 合成主音色；`doChannel1`、`doChannel2` 用宏 `D(a)` 累加时间片，把大量 note duration 压缩成紧凑序列。每个音符触发时把对应频率传给 instrument，再由 `mainSound` 以左右声道不同权重混合两个 channel。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制。辅助关联：水体与海面。难度 4，定位：案例样本。

学习说明：

一个以程序音乐为核心的 shader。图像部分绘制月夜海面作为背景，声音部分用紧凑的 duration 宏和两个多声音轨合成 Pirates 风格旋律。适合学习 Shadertoy Sound pass、紧凑乐谱编码、多声部程序编曲和音乐可视背景搭配。

学习要点：
- Sound pass 可以用 duration 累加宏压缩长乐谱，把大量音符触发点写成紧凑的时间片扫描。
- 同一个 channel 内也能做 polyphony：为不同频率分别判断当前时间是否落在音符段，再把结果叠加给 `instrument`。
- 图像不必复杂，短小的月夜海面足够承载音乐主题；本例的主学习对象是程序音乐而不是海面渲染。
- 多 channel 通过左右声道不同权重混合，可以营造简单空间感，也让旋律与伴奏有层次。

练习方向：
- 第一阶段写最小 Sound pass。`instrument(freq,time)` 输出单音，Image pass 同步显示播放时间、小节位置和当前音符编号。
- 第二阶段实现 duration 宏乐谱。用 `D(a)` 或等价累加 duration 编码 8 小节旋律，验证音符触发区间、休止长度和宏展开后的时间扫描逻辑。
- 第三阶段加入第二声部。同一时间段内叠两个或多个频率，观察和弦/复调如何被累加，不依赖外部 musicstream。
- 第四阶段拆两个 channel。分别 solo channel1/channel2，再合并，导出左右 waveform 或频谱，理解旋律、伴奏和立体声权重。
- 第五阶段做程序乐谱可视化。把当前音符、频率、duration 和声部状态画在 Image pass 上，便于教学而不是只看海面背景。
- 第六阶段保持视觉背景克制。补月夜海面或其它主题背景，但让画面保留小节/音符调试信息，避免视觉抢掉程序音乐主线。
- 第七阶段导出音频摘要。生成 waveform、频谱、音符时间表或谱面摘要，给前端详情页直接展示声音内容。
- 第八阶段写展示边界。前端应把 `sound.glsl`、播放/导出音频和音频摘要放在重点位置；静态海面截图无法体现核心价值。
- 第九阶段做原创旋律替换。保留 duration 宏、多声部扫描和立体声混合结构，换成 4-8 小节原创旋律，区分程序音乐技术学习和流行文化旋律复刻。
- 第十阶段做音画同步表。把当前小节、旋律触发、低音触发、鼓点触发和画面事件画成时间轴，帮助理解 Sound pass 与 Image pass 共用时间而不是互相采样。
- 第十一阶段测试播放约束。记录浏览器手势启动、采样率差异、导出音频长度和循环边界，避免前端只给静态截图导致声音类 shader 价值消失。

### 学习拆解与前端展示补充

- 学习入口应明确写成“Sound pass 程序编曲”。静态月夜海面只是主题背景，真正的学习对象是 `sound.glsl` 中的音色函数、duration 宏、双声部扫描和左右声道混合。
- 前端必须给声音类 shader 单独的展示方式。建议提供播放按钮、生成 waveform、频谱图、小节时间轴、当前 note 表和左右声道电平，否则用户只能看到海面截图，无法理解本条为什么重要。
- 乐谱拆解应把 `D(a)` 宏展开成可读表格：开始时间、duration、频率、声部、是否复调、触发的 instrument。源码仍然保留宏写法，但教学视图应转换成“时间片谱面”。
- 可交互参数建议包括 tempo/time scale、channel1 solo、channel2 solo、左右声道权重、instrument envelope、音色谐波强度和背景海面开关。solo 声部是理解旋律/伴奏关系的关键。
- 前端展示建议：详情页把 Sound pass 放在首屏重点位置，使用“谱面时间轴 + waveform + 海面背景”三栏结构；播放时高亮当前小节和正在触发的音符，并允许导出一段短音频预览。

## 其他信息

### 可复用技巧

- Sound pass 可以用 duration 累加宏压缩长乐谱。
- 图像不必复杂，简单月夜海面足够承载音乐主题。
- 多 channel 通过左右声道不同权重混合，可以营造空间感。
- 用 fbm 月面/海面反射能快速做出“海盗/航海”氛围。

### 局限

- 音符序列硬编码，可编辑性弱。
- 图像和音乐耦合较浅，视觉不随音符结构明显变化。
- 主要价值在音乐编码，不应只按“海面 shader”分类。

### 二次复查记录

- 复查日期：2026-07-03
- 入库理由：高优先级，原因包括复杂技术、媒体运行时审计和 Top 200 深读；需要明确这是本地 Sound pass 程序音乐，不是外部音乐流缺口。
- Pass / 状态结构：Image pass 读取两张 texture，绘制月夜海面、天空和月亮；Sound pass 无输入，`mainSound()` 直接合成左右声道。没有 buffer、模型、视频、musicstream 或 volume。
- 核心算法：`instrument(freq,time)` 生成主音色；`mainSound()` 以不同左右权重混合 `doChannel1()` 与 `doChannel2()`。宏 `D(a)` 通过累加 duration 压缩乐谱时间片，同一个 channel 内允许多个音符在同一时间段叠加，形成更紧凑的 polyphony。
- 资源判断：音频完全由 `sound.glsl` 生成，当前工程支持 Sound pass 时可以本地发声；这不是爬虫没拉到音乐资源。Image 只是音乐主题背景。
- 预览边界：静态截图只能证明海面背景，无法体现核心程序音乐；前端若要学习本条，应该展示 Sound pass 源码、播放/导出音频和 waveform/谱面摘要。
- 知识库用途：适合作为“Shadertoy Sound pass 编曲”“duration 宏压缩乐谱”“polyphonic procedural music”“视觉背景与程序音乐分离”的案例。

### 质量审计记录

本轮复核把它稳定归入“Sound pass 程序音乐”，而不是海面自然渲染。样张的月夜海面质量很高，但 Image pass 只是短小的主题背景；源码核心是 `sound.glsl` 里的 `instrument()`、`doChannel1()`、`doChannel2()` 和 `mainSound()`。

学习价值在于紧凑乐谱编码。`D(a)` 宏通过累加 duration 定位音符触发点，同一个 channel 内可以为不同频率分别扫描时间片，从而在很少状态变量下得到 polyphony。`mainSound()` 用左右声道不同权重混合两个 channel，形成简单立体声安排。

资源与授权边界上，它没有外部 musicstream，音频由 Sound pass 本地生成；图像使用两张噪声/纹理通道做海面和天空。本地源码未见明确开源许可文本，且音乐主题是明确的流行文化复刻案例；知识库中按程序音乐技术分析处理，不标为可自由复用素材。
