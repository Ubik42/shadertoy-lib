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

### 整体流程伪代码

```text
引用 公共逻辑::共享节拍时间轴的音画同步
引用 公共逻辑::固定轮数仿射KIFS与终端基元
引用 公共逻辑::Shader常量中的紧凑静态数据解码

函数 f计算时间轴(宿主时间):
    音乐时间 = 宿主时间
    时间 = min(音乐时间, 106)
    [1] 节拍编号 = floor(时间 * 2); 小节编号 = floor(时间 / 4 - 0.5 * step(58, 时间 * 2))
    返回 音乐时间, 时间, 节拍编号, 小节编号

函数 f查询演出几何(世界点, 时间轴):
    原点 = 世界点; 距离 = 999
    展开尺度 = f按节拍54与76选择折叠平移幅度()
    [2] 循环 5 轮:
        世界点.xz = f旋转(世界点.xz, 时间 * 0.3 + 轮号)
        世界点.yz = f旋转(世界点.yz, 时间 * 0.2 - 轮号 * 0.3)
        距离 = min(距离, f盒距离(世界点, 0.3))
        如果 节拍编号 > 69 且 轮号 == 2: 合并环形基元
        世界点 = abs(世界点) - 0.5 - f时间控制平移(展开尺度)
    如果 节拍编号 < 48:
        距离 = f起始大盒(原点)
        如果 节拍编号 > 39: 从大盒切出三轴槽
    返回 距离

函数 f追踪几何(起点, 方向):
    位置 = 起点
    循环 最多100次:
        场值 = f查询演出几何(位置)
        如果 场值 < 0.001 或 场值 > 100: 退出
        位置 += 方向 * 场值
    [3] 返回 位置, length(位置 - 起点)

函数 f像素化与调色(连续坐标, 颜色, 时间轴):
    逻辑坐标 = floor(连续坐标 * 128)
    波面 = f正弦波计算分辨率解锁边界()
    如果 节拍编号 > 91 且 像素位于波面内: 使用连续逻辑坐标并关闭有限调色
    如果 启用有限调色:
        [4] 阈值偏移 = f四轮随机化Bayer层级(逻辑坐标)
        颜色 += 阈值偏移
        颜色 = f搜索16色中RGB距离最近者(颜色)
    返回 逻辑坐标, 颜色

函数 f绘制压缩文字(颜色, 字符坐标, 六字符整数):
    字符坐标 = floor(字符坐标)
    循环 6 个字符槽:
        字符编号 = 六字符整数 mod 32
        [5] 位值 = (Letters[字符编号-1] >> (x + 3*y)) & 1
        如果 位值有效: 颜色 = Pal[文字色]
        字符坐标.x -= 4; 六字符整数 /= 32
    返回 颜色

函数 f主图像(片元坐标, 宿主时间):
    时间轴 = f计算时间轴(宿主时间)
    逻辑坐标 = f应用像素化波面outro位移与glitch(片元坐标, 时间轴)
    起点, 方向 = f旋转固定相机(逻辑坐标, 时间轴)
    命中点, 深度 = f追踪几何(起点, 方向)
    颜色 = f生成分段背景()
    如果 深度 < 100: 颜色 = f用当前位置后退一单位后的场值着色()
    颜色 = f像素化与调色(逻辑坐标, 颜色, 时间轴)
    [6] 颜色 = f叠加开场圆形命令行中段letterbox与结尾字幕(颜色, 时间轴)
    返回 颜色 - max(宿主时间 - 107, 0)
```

### 逻辑梳理

1. 这是单 Image pass；`shader.json` 的 `iChannel0` 是 SoundCloud musicstream，但源码明确使用 `musictime=iTime`，没有 `texture(iChannel0, ...)` 或 `iChannelTime[0]` 的有效读取。
2. `time` 被钳到 106 秒，`beatid=floor(2*time)` 形成 120 BPM 网格，`mesureid` 以约 4 秒为镜头和调色单位；变量 `beat=fract(2*time)` 被赋值后从未读取。
3. 屏幕先降到 `128` 单位的逻辑像素；随时间传播的波面局部解除取整和有限调色，35.5 秒附近再按扫描线加入横向 glitch，78 秒后整体扭曲为 outro 波。
4. 3D 中段从固定相机出发，最多 100 轮追踪五层旋转、镜像、平移的盒体层级；早期段落会用单个大盒覆盖该分形距离，40 拍后再切槽。
5. 当 `depth<100` 时，表面颜色不是标准法线光照，而是对 `p-r` 再调用一次 `map` 得到标量灰度；后半段将其乘以调色板色和深度项。
6. 有限调色分支先用四层随机化 Bayer-like 数值扰动颜色，再遍历 16 色寻找欧氏 RGB 最近色；它不是只在有序相邻色之间二选一。
7. 最后按时间覆盖开场圆点和命令行、片尾制作名单、彩虹文字与 letterbox；107 秒后对 RGB 线性减暗。

### 关键算法

**1. 视觉节拍由固定程序时钟派生。** 这里对应[共享节拍时间轴的音画同步](../公共逻辑/共享节拍时间轴的音画同步.md)的外部音轨边界：视觉按 `iTime*2` 得到 120 BPM 节拍编号，SoundCloud 只由播放器同步播放，Image 不采样声音。`mesureid` 在 58 拍后减去半拍再取整，用于调整后段换镜时刻。

**2. 五轮 KIFS 在每轮变换前并入一个盒。** 每轮做两次正交旋转、`abs` 镜像与平移，没有统一缩放，所以累计尺度保持 1；距离是五个层级盒的并集，且第 3 轮可加一个 `length(abs(p.xy)-1)-0.1` 环。它是[固定轮数仿射KIFS与终端基元](../公共逻辑/固定轮数仿射KIFS与终端基元.md)的逐轮基元变体，固定 5 轮决定层级，没有逃逸收敛判断。

**3. 追踪停止由场值而非累计距离控制。** 循环最多 100 次，`d<0.001` 视作命中，`d>100` 视作远离并退出；源码没有显式累计 `t` 上限。追踪最多调用 `map` 100 次，只要最终 `depth<100`，着色就再调用一次 `map(p-r)`，即每像素最多约 101 次场查询，每次通常含 5 轮变换。

**4. 调色是扰动后全表最近色搜索。** 四轮 `curdiv=8,4,2,1` 组合出 0 到 255 的空间阈值，并把其映射到约 `0.1..0.3` 的亮度偏移；随后固定执行 16 次 RGB 距离比较。随机项改变传统 Bayer 的规则周期，因此呈现更活跃的像素噪点。

**5. 字体以 15 位位图和 5 位字符编号压缩。** 这是[Shader 常量中的紧凑静态数据解码](../公共逻辑/Shader常量中的紧凑静态数据解码.md)的位段分支：`Letters` 的每个整数存一个 `3x5` 字形；`String6` 从文本整数每次取低 5 位，最多展开 6 个字符。一次调用最多检查 6 个槽，每个有效字符只读一个像素位，不需要字体纹理。

**6. 主函数按覆盖顺序完成剪辑。** 先算 3D 和背景，再调色，然后圆形/文本段落直接改写颜色；`time<7.5` 的开场和 `time>70` 的片尾因此覆盖中间渲染。`time>78 && beatid<172` 的彩虹滤镜只存在 78 到 86 秒，之后进入另一套结尾状态。

### 难点效果怎样形成

- 复古统一感同时依赖逻辑像素化与 16 色最近色。删除 `floor(uv*128)` 但保留调色板，颜色仍是 Pico-8 色，却失去块状像素边界；关闭最近色搜索则保留低分辨率，但连续渐变会破坏主机配色感。
- 几何展开来自 `s` 在 54、76 拍处改变，以及五轮 `abs(p)-offset` 的层级复制。把循环从 5 轮替换为 1 轮，仍能看到旋转盒，但深层重复、环形穿插和隧道密度明显减少，单次 `map` 成本也近似降到五分之一。
- 波面通过同时切换坐标取整和 `bay` 标志，把“分辨率解锁”和“调色解锁”绑成同一转场。只关闭 `bay` 而继续使用整数 `fuv`，会变成低分辨率真彩区域，不再有从幻想主机逃逸到连续画面的效果。
- 文字可读性来自 `String6` 覆盖顺序、固定调色板和 prompt 闪烁。移除全部文字分支后，3D 中段仍完整运行，但作品会失去命令行启动与制作名单所建立的叙事结构。
- `map(p-r)` 是极廉价的伪明暗。替换为有限差分法线和方向光会提升体积感，却至少增加数次 `map` 调用，直接违背 4KiB intro 的成本取舍。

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

### 原有教学拆解记录

#### 教学拆解建议

- 增加按固定 time offset 截图能力，抽取 10s、40s、70s 等关键段落。
- 如果能镜像音乐流，再验证音乐同步与画面节拍是否一致。
- 把 `String6()` 和 Pico-8 palette 作为 retro UI/intro 技巧条目。

#### 学习拆解与改写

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

#### 学习拆解与前端展示补充

- 增加 4k-intro storyboard viewer。按 5s、25s、45s、70s、95s 抽帧显示命令行开场、Pico-8 调色、KIFS/盒子几何、glitch/wave 和 outro 段落。
- 做 compressed-font inspector。解包 `Letters[]` 与 `String6()` 的 3x5 bit mask，显示字符表、整数编码、像素字绘制和反向压缩过程。
- 建 palette-quantization lab。展示 `Pal[16]`、连续颜色、最近色匹配、量化误差、文本/几何/glitch 统一到 Pico-8 调色板后的变化。
- 做 beat-timeline panel。显示 `musictime=iTime`、`beatid`、`mesureid`、转场条件、相机状态、glitch 强度和几何段落开关，标注 musicstream 只影响原曲同步验证。
- 前端展示建议：提供 fixed-time screenshot strip、font bitmask visualizer、16-color palette quantizer、beat/measure timeline、geometry-only debug, glitch/wave toggles、musicstream metadata note 和“demoscene 4k intro 时间轴非音频采样响应 shader”提示。
