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

## 视觉判断

截图是非常柔和的白色云层，视线像在云海内部或云顶附近穿过，顶部露出一点蓝天。细节不多，但体积感和天空渐变都成立。

## 代码理解

这是对 IQ 经典 clouds shader 的 280 字符级再解释。代码只有一个宏 `T` 和一个极短 `mainImage`。`T` 从 noise texture 中采样，并在每次调用时把尺度 `s` 翻倍；主循环最多约 200 步，用 `p=.05*t*d` 得到当前采样点，`p.xz+=iTime` 推动云层漂移，`f=p.w+1.-T-T-T-T` 相当于用多层噪声估计密度。

当 `f<0` 时，代码把颜色按 `f` 累加到输出，形成白云体积；否则跳过。短代码里把 sky color、ray direction、噪声 fBm、march 和颜色累积压在几行中完成。

## 重写简介

一个极短体积云 shader。它用宏反复采样同一噪声纹理的不同尺度，在约 200 次步进中估计云密度，并把负密度区域累积成柔和白色云海。

## 可复用技巧

- 宏副作用如 `s+=s` 可以在短代码里隐藏 fBm octave 递增。
- 体积云不一定需要复杂光照，正确的密度阈值和天空底色已能成立。
- `p.xz += iTime` 是最便宜的云层平移动画。
- 这类短代码适合学习思路，不适合直接做可维护工程模板。

## 局限

- 源码中未看到明确许可声明。
- 它是 IQ clouds 的短代码再解释，需保留来源语境。
- 视觉很依赖 noise texture，且缺少完整光照/阴影模型。

## 二次复查记录

- 复查日期：2026-07-03
- 队列原因：P1 来自 complex-technique、media-runtime-audit、missing-media 和 preview-capability-gap；需要说明它是极短体积云复刻，musicstream 对视觉主体不是关键。
- Pass / 状态结构：单 Image pass，输入 noise texture 和 SoundCloud musicstream `https://soundcloud.com/gloom/electric-bullet`。没有 buffer、模型、视频、sound pass 或 volume。
- 核心算法：宏 `T` 通过 `texture(iChannel0, ...)` 采样噪声并副作用式翻倍尺度 `s+=s`，压缩出 fBm octave。主循环约 200 步，`p=.05*t*d` 沿 ray 采样，`p.xz+=iTime` 做云层平移，`f=p.w+1.-T-T-T-T` 判定云密度，负值区域累积白云颜色。
- 资源判断：noise texture 是体积云必要输入；musicstream 是额外媒体通道，当前视觉主体可在无音频下分析。源码未见明确许可，需保留来源和 IQ clouds 语境。
- 当前预览问题：静态截图能表达云海，但缺少阴影/光照结构；极短代码很适合学习压缩技巧，不适合作为可维护云渲染模板。
- 知识库用途：适合作为“280 字符级体积云”“宏副作用 fBm”“IQ clouds reinterpretation”“noise texture driven volume”的代码高尔夫案例。
## 质量审计记录

审计结论：这篇应归入 code-golf volumetric clouds / IQ clouds reinterpretation。它是 280 字符级体积云压缩写法，学习点在宏副作用和最小体积累积，不是完整云光照模型。

教学手册中建议逐 token 拆宏：`#define T texture(...).y/(s+=s)*4.` 同时采样 noise texture 并把 octave 尺度翻倍；主循环约 200 步沿 `p=.05*t*d` 采样，`p.xz+=iTime` 推动云层，`f=p.w+1.-T-T-T-T` 相当于四层 fBm 密度判断；`f<0` 时把云色累积到输出。它适合展示短码如何把 ray direction、sky color、fBm 和 volume accumulation 压进几行。

质量边界：源码未见明确许可证，描述中说明是 IQ iconic clouds 的 two-tweet reinterpretation。归档包含 musicstream，但视觉主体只依赖 noise texture；前端应标“音频资源存在但非视觉核心输入”。
