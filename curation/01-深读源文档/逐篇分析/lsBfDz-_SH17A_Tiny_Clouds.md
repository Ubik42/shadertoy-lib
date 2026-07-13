# [SH17A] Tiny Clouds

```yaml
id: lsBfDz
name: [SH17A] Tiny Clouds
author: stubbe
source_url: https://www.shadertoy.com/view/lsBfDz
local_folder: assets/love-top-1000/000227-lsBfDz-_SH17A_Tiny_Clouds
render_sample: artifacts/render-samples/lsBfDz-_SH17A_Tiny_Clouds.png
deep_status: reviewed_visual_and_code
```

## 简介

一个极短体积云 shader。它用宏反复采样同一噪声纹理的不同尺度，在约 200 次步进中估计云密度，并把负密度区域累积成柔和白色云海。

## 视觉理解

截图是非常柔和的白色云层，视线像在云海内部或云顶附近穿过，顶部露出一点蓝天。细节不多，但体积感和天空渐变都成立。

## 代码理解与教学拆解

### 当前代码阅读

这是对 IQ 经典 clouds shader 的 280 字符级再解释。代码只有一个宏 `T` 和一个极短 `mainImage`。`T` 从 noise texture 中采样，并在每次调用时把尺度 `s` 翻倍；主循环最多约 200 步，用 `p=.05*t*d` 得到当前采样点，`p.xz+=iTime` 推动云层漂移，`f=p.w+1.-T-T-T-T` 相当于用多层噪声估计密度。

当 `f<0` 时，代码把颜色按 `f` 累加到输出，形成白云体积；否则跳过。短代码里把 sky color、ray direction、噪声 fBm、march 和颜色累积压在几行中完成。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：性能、压缩表达、Code Golf 与 Demoscene 技巧、Hash、随机、噪声与 fBM。难度 3，定位：案例样本。

学习说明：

一个极短体积云 shader。它用宏反复采样同一噪声纹理的不同尺度，在约 200 次步进中估计云密度，并把负密度区域累积成柔和白色云海。

学习要点：
- 宏副作用如 `s+=s` 可以在短代码里隐藏 fBm octave 递增，同时让代码可读性显著下降。
- 体积云不一定需要复杂光照，正确的密度阈值和天空底色已能成立。
- `p.xz += iTime` 是最便宜的云层平移动画，适合短码云海。
- 这类短代码适合学习思路，不适合直接做可维护工程模板。
- 视觉主体依赖 noise texture；musicstream 存在但不是云体结构的核心输入。

练习方向：
- 第一阶段把宏 `T` 展开成普通函数。明确每次 noise texture 采样、octave 尺度翻倍、返回值缩放和 `s+=s` 副作用，做一版可读 fBM 云密度，先保证算法解释清楚。
- 第二阶段写 200 步左右的固定 raymarch。用 `p=.05*t*d` 沿 ray 采样，让 `p.xz` 随时间平移，先只输出采样深度、天空底色、步数和当前 p 坐标，理解短码如何用少量变量组织体积采样。
- 第三阶段用 `f = p.w + 1 - T - T - T - T` 判定云密度。只在 `f<0` 时累积白云颜色，并调云层高度偏置、阈值和曝光，观察云海如何出现、消失或变成雾墙。
- 第四阶段比较 octave 和步数。分别测试 1、2、4 个 octave 与 64、128、200 步，记录云体柔软度、性能、banding、纹理重复和画面噪声之间的关系。
- 第五阶段从可读版压回短码版。对比宏副作用、变量复用和省略命名节省了哪些字符，牺牲了哪些可维护性；在文档中保留“可读版 -> code golf 版”的映射，方便学习者拆短码。
- 最后写清资源边界：视觉主体依赖 noise texture，musicstream 不是云体核心输入；它是极短体积云/代码高尔夫案例，不是完整云光照模型或可维护工程模板。
- 做 banding 与 dithering 练习：固定步数、随机起步偏移、随像素抖动三版对比，观察短码云海中的层纹如何出现和被隐藏。体积云的“柔和”往往来自采样策略，不只来自噪声。
- 建立可读版源码旁注：把短宏、变量复用和累积公式逐行翻译成普通 GLSL 命名版本。教学书中读者应先理解可读版，再回头看 code golf 版如何压缩。
- 与生产云渲染列对照表：缺少光照方向、阴影、相位函数、天气参数、高度剖面和 temporal reprojection。这个条目适合学短码体积思路，不适合直接作为大型天空系统。

### 学习拆解与前端展示补充

- 学习入口应是“短码体积云如何压缩 fBM 和 raymarch”。这篇要先读可读展开版，再回头看宏副作用和变量复用，否则很难理解 `T` 和密度累积。
- 前端应提供短码/可读版双栏：左侧原始宏和压缩代码，右侧展开后的 noise octave、ray direction、采样点、密度判断和颜色累积。每个短变量都应有职责标注。
- 调试图建议包括 noise texture、四层 octave、密度 `f`、命中/累积 mask、步数、banding、抖动起步、天空底色和最终云海。这样能把“柔和云”拆回采样和阈值。
- 可交互参数建议包括 octave 数、步数、密度阈值、高度偏置、云层平移速度、曝光、天空色、随机起步和短码/可读版切换。另需标注 musicstream 存在但非视觉核心。
- 前端展示建议：详情页做“code golf 反编译”体验，默认显示可读版和调试图；用户点击任一宏片段时高亮它在体积采样管线中的作用，避免只展示难读短码。

## 其他信息

### 可复用技巧

- 宏副作用如 `s+=s` 可以在短代码里隐藏 fBm octave 递增。
- 体积云不一定需要复杂光照，正确的密度阈值和天空底色已能成立。
- `p.xz += iTime` 是最便宜的云层平移动画。
- 这类短代码适合学习思路，不适合直接做可维护工程模板。

### 局限

- 源码中未看到明确许可声明。
- 它是 IQ clouds 的短代码再解释，需保留来源语境。
- 视觉很依赖 noise texture，且缺少完整光照/阴影模型。

### 二次复查记录

- 复查日期：2026-07-03
- 入库理由：高优先级，原因包括复杂技术、媒体运行时审计、资源缺口和预览能力缺口；需要说明它是极短体积云复刻，musicstream 对视觉主体不是关键。
- Pass / 状态结构：单 Image pass，输入 noise texture 和 SoundCloud musicstream `https://soundcloud.com/gloom/electric-bullet`。没有 buffer、模型、视频、Sound pass 或 volume。
- 核心算法：宏 `T` 通过 `texture(iChannel0, ...)` 采样噪声并副作用式翻倍尺度 `s+=s`，压缩出 fBm octave。主循环约 200 步，`p=.05*t*d` 沿 ray 采样，`p.xz+=iTime` 做云层平移，`f=p.w+1.-T-T-T-T` 判定云密度，负值区域累积白云颜色。
- 资源判断：noise texture 是体积云必要输入；musicstream 是额外媒体通道，当前视觉主体可在无音频下分析。源码未见明确许可，需保留来源和 IQ clouds 语境。
- 预览边界：静态截图能表达云海，但缺少阴影/光照结构；极短代码很适合学习压缩技巧，不适合作为可维护云渲染模板。
- 知识库用途：适合作为“280 字符级体积云”“宏副作用 fBm”“IQ clouds reinterpretation”“noise texture driven volume”的代码高尔夫案例。

### 质量审计记录

审计结论：这篇应归入 code-golf volumetric clouds / IQ clouds reinterpretation。它是 280 字符级体积云压缩写法，学习点在宏副作用和最小体积累积，不是完整云光照模型。

教学手册中建议逐 token 拆宏：`#define T texture(...).y/(s+=s)*4.` 同时采样 noise texture 并把 octave 尺度翻倍；主循环约 200 步沿 `p=.05*t*d` 采样，`p.xz+=iTime` 推动云层，`f=p.w+1.-T-T-T-T` 相当于四层 fBm 密度判断；`f<0` 时把云色累积到输出。它适合展示短码如何把 ray direction、sky color、fBm 和 volume accumulation 压进几行。

质量边界：源码未见明确许可证，描述中说明是 IQ iconic clouds 的 two-tweet reinterpretation。归档包含 musicstream，但视觉主体只依赖 noise texture；前端应标“音频资源存在但非视觉核心输入”。
