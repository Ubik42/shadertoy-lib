# [4k] Fantasy Escape

```yaml
id: 7lcczj
name: [4k] Fantasy Escape
author: NuSan
source_url: https://www.shadertoy.com/view/7lcczj
local_folder: assets/love-top-1000/000148-7lcczj-_4k_Fantasy_Escape
thumbnail: assets/love-top-1000/000148-7lcczj-_4k_Fantasy_Escape/thumbnail.jpg
render_sample: artifacts/render-samples/7lcczj-_4k_Fantasy_Escape.png
deep_status: reviewed_visual_and_code_timeline_intro
```

## 简介

Pico-8 风格 4k intro 时间轴 shader。它用整数编码像素字体和 16 色调色板做 intro/outro，用节拍变量驱动 glitch、wave、palette 量化和 KIFS/SDF 盒子场景，是学习 demoscene 时间轴编排与极简代码压缩的参考。

## 视觉理解

本地截图处于 intro 阶段：黑底上显示 PICO-8 风格像素字，内容包括 `PICO-8 FANTASY CONSOLE`、作者 `BY NUSAN - JEENIO`、`TYPE RUN TO RUN` 和命令提示符 `> RUN`。这个 shader 是时间轴型 4k intro，截图只覆盖前几秒文本阶段；后续代码会切到 palette 限制解除、SDF 几何、glitch、outro 等段落。

原始描述说明它是 nusan 和 jeenio 的 PC 4k intro，Evoke 2022 第三名。输入里有 SoundCloud musicstream，但源码实际用 `iTime` 作为 `musictime`，注释说 `iChannelTime[0]` 同步不稳定。

## 代码理解与教学拆解

### 当前代码阅读

这是 single image pass 的 demoscene 时间轴 shader，外部 `musicstream` 主要用于原始 Shadertoy/音乐同步环境；源码没有采样音频通道，本地缺少 SoundCloud 可解码音频不影响画面按 `iTime` 推进。

关键路径：

- `Letters[]` 和 `String6()` 用整数 bit mask 编码 3x5 像素字体，最多一次打印 6 个字符。
- `Pal[16]` 是 Pico-8 调色板，intro、outro 和 palette quantization 都围绕它组织。
- `time/beat/beatid/mesureid` 把整段 intro 拆成音乐小节和节拍状态，控制文本、wave、glitch、几何转场。
- `map()` 是压缩的 SDF 几何：前段是 start box，后段用 KIFS 风格的 `abs(p)-...` 迭代盒子和少量圆环。
- `cam()` 用时间和小节随机数旋转相机。
- `mainImage()` 先构造低分辨率 `fuv` 像素空间，再进行 raymarch、背景、palette quantization、intro/outro 字幕和 letterbox。

这个样本更适合归为 4k intro / timeline composition：它不是单一静态效果，而是把文本模式、Pico-8 调色、SDF 几何和音乐节拍组织成完整演出。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:musicstream https://soundcloud.com/nusan_fx/fantasy-escape | 0:4dfGRr |

### 教学拆解建议

- 增加按固定 time offset 截图能力，抽取 10s、40s、70s 等关键段落。
- 如果能镜像音乐流，再验证音乐同步与画面节拍是否一致。
- 把 `String6()` 和 Pico-8 palette 作为 retro UI/intro 技巧条目。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：音频、鼠标、键盘与交互控制、Shader 内应用、小游戏、GUI 与文字系统、空间重复、镜像、折叠与分形距离估计。难度 5，定位：参考样本。

学习说明：

Pico-8 风格 4k intro 时间轴 shader。它用整数编码像素字体和 16 色调色板做 intro/outro，用节拍变量驱动 glitch、wave、palette 量化和 KIFS/SDF 盒子场景，是学习 demoscene 时间轴编排与极简代码压缩的参考。

学习要点：
- 这篇要按完整 4k intro 时间轴学习：开场命令行、Pico-8 调色、SDF 盒子/KIFS 中段、glitch/wave、outro 字幕分别是不同段落。
- `Letters[]` 和 `String6()` 把 3x5 字体压成整数 bit mask，是小体积 shader UI 的核心技巧。
- `Pal[16]` 和 palette quantization 把连续颜色压回 Pico-8 调色板，使文字、几何和 glitch 都服从统一复古风格。
- `beatid` / `mesureid` 是演出结构的主轴，比裸 `iTime` 更适合组织转场、文本、相机和调色状态。
- metadata 有 musicstream，但源码使用 `musictime=iTime`，所以本地缺音频不影响画面推进，只影响原曲同步验证。

练习方向：
- 第一阶段做完整 storyboard。按 5s、25s、45s、70s、95s 以及关键转场点抽帧，给每段标注主要视觉状态、控制变量、调色状态、镜头状态和是否处在文本、几何、glitch、wave 或 outro 阶段。4k intro 首先是时间编排，不是单张效果图。
- 第二阶段拆整数字体。把 `Letters[]` 和 `String6()` 解包成可读的 3x5 字体绘制器，画出每个字符的 bit mask，再尝试反向压回整数。通过这个练习理解 demoscene 为了体积把 UI 字体、命令行文本和提示语压缩进少量常量。
- 第三阶段做 16 色调色板量化。实现一个最小 Pico-8 palette quantization demo，把连续渐变、SDF 几何、文字、噪声和 glitch 都压回同一套 16 色。对比量化前后，观察复古风格如何由调色约束统一，而不只是分辨率低。
- 第四阶段用节拍组织状态。用 `beatid/mesureid` 重新做一段 20 秒小 intro，把文本出现、镜头切换、glitch 强度、调色板变化和几何状态都挂到小节状态上。这个练习要避免散落的裸 `iTime` 判断。
- 第五阶段拆中段几何。单独提取 KIFS/盒子 `map()`，先做无文字、无 palette、无后期的灰模调试版本，输出距离、步数、法线和 box id；再逐步加回像素化、调色板、glitch 和 wave。
- 第六阶段研究转场语言。把命令行开场、像素化进入、几何展开、glitch 切换、palette 解锁和 outro 字幕分别做成独立开关，观察每个段落如何服务演出节奏。学习者应把它当成 shader 里的短片剪辑来读。
- 第七阶段处理音频元数据。记录 metadata 有 musicstream，但源码使用 `musictime=iTime` 推进，因此本地缺音乐不影响画面运行；若要做原曲同步验证，需要固定 time offset、批量截图和人工对齐音乐段落。
- 第八阶段写可迁移模板。把案例总结成“压缩字体 -> 固定调色板 -> 节拍时间轴 -> 几何段落 -> glitch/wave 转场 -> outro”的 intro 架构，可迁移到个人 logo、工具启动页、游戏片头和活动短演示。

### 学习拆解与前端展示补充

- 增加 4k-intro storyboard viewer。按 5s、25s、45s、70s、95s 抽帧显示命令行开场、Pico-8 调色、KIFS/盒子几何、glitch/wave 和 outro 段落。
- 做 compressed-font inspector。解包 `Letters[]` 与 `String6()` 的 3x5 bit mask，显示字符表、整数编码、像素字绘制和反向压缩过程。
- 建 palette-quantization lab。展示 `Pal[16]`、连续颜色、最近色匹配、量化误差、文本/几何/glitch 统一到 Pico-8 调色板后的变化。
- 做 beat-timeline panel。显示 `musictime=iTime`、`beatid`、`mesureid`、转场条件、相机状态、glitch 强度和几何段落开关，标注 musicstream 只影响原曲同步验证。
- 前端展示建议：提供 fixed-time screenshot strip、font bitmask visualizer、16-color palette quantizer、beat/measure timeline、geometry-only debug, glitch/wave toggles、musicstream metadata note 和“demoscene 4k intro 时间轴非音频采样响应 shader”提示。

## 其他信息

### 可复用技巧

- 字体可压成整数 bit mask，适合小体积 shader 或 intro 风格 UI。
- 先在低分辨率 `fuv` 空间构图，再按需要切回连续 `uv`，可以快速获得复古像素控制感。
- 用 `beatid` / `mesureid` 分段比到处写裸 `iTime` 更容易维护演出时间轴。
- Palette quantization 可以把任意连续颜色压回固定调色板，形成统一风格。

### 局限

- SoundCloud musicstream 没有本地音频镜像，但源码未采样该通道；当前预览能按时间推进画面，不能验证原曲同步。
- 截图只覆盖 intro 文本阶段，未抽取中后段几何和 outro 画面。
- 4k intro 代码为压缩/竞赛导向，可读性不适合直接作为普通工程模板。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 `musicstream` 缺口、预览只覆盖 intro 文本阶段和 4k intro 时间轴复杂度；需要明确缺音乐对画面的实际影响。
- Pass / 状态结构：单 Image pass。`Letters[]` 和 `String6()` 用整数 bit mask 打 3x5 字体，`Pal[16]` 固定 Pico-8 调色板；`musictime=iTime`，`beat/beatid/mesureid` 按时间切分演出段落；`map` 用盒子/KIFS 折叠和少量圆环生成中段 SDF 几何；`cam` 随小节随机旋转；`mainImage` 串联低分辨率像素空间、glitch、palette quantization、intro/outro 字幕和 letterbox。
- 资源判断：没有模型资源，也没有贴图资源；SoundCloud musicstream 在 metadata 里存在，但当前源码没有采样 `iChannel0`，并明确用 `iTime` 替代 `iChannelTime[0]`。缺音乐会影响原始演出同步验证，不阻止画面按时间推进。
- 预览边界：截图停在前几秒 PICO-8 文本阶段，不能代表后续 SDF 几何、palette 解锁、glitch 和 outro。
- 调试建议：为 renderer 增加固定 time offset 批量截图，至少抽 5s/25s/45s/70s/95s；知识库拆“整数字体压缩”“Pico-8 palette quantization”“beatid 时间轴编排”条目。

### 质量审计记录

- 审计日期：2026-07-08
- 审计结论：这条应作为 Pico-8 风格 4k intro 时间轴案例，而不是音频响应案例。缩略图显示中段已经进入像素化 KIFS/盒子场景，本地静帧只停在开场命令行文本，预览覆盖不足。
- 技术定位：单 Image pass 串起 `Letters[]` / `String6()` 整数字体、`Pal[16]` 固定调色板、`beatid` / `mesureid` 时间轴、KIFS 式盒子 `map()`、palette quantization、glitch 和 intro/outro 字幕。
- 运行依赖判断：metadata 有 SoundCloud musicstream，但 `musictime=iTime`，源码没有采样 `iChannel0`；没有模型资源、外部图片资源或真实音频输入参与画面。
- 学习拆解建议：按 5s/25s/45s/70s/95s 导出 storyboard，把“文本终端”“Pico-8 调色限制”“SDF 盒子场景”“调色板解锁 wave”“outro 字幕”拆成时间轴章节；再单独提取 `String6()` 和 palette quantization 作为复古 UI 技巧。
