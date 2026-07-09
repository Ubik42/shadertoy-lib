# VCR distortion

```yaml
id: ldjGzV
name: VCR distortion
author: ryk
source_url: https://www.shadertoy.com/view/ldjGzV
local_folder: assets/love-top-1000/000129-ldjGzV-VCR_distortion
thumbnail: assets/love-top-1000/000129-ldjGzV-VCR_distortion/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_vcr_video_cc_by_nc_sa_4
draft_source: curation/generated/shaders/ldjGzV-VCR_distortion.md
```

## 视觉判断

这是一个 VHS/VCR 磁带劣化风格的视频后处理。缩略图是灰黑色视频画面，带明显噪声、横向扫描线、画面弯曲、拖影和暗角，像老录像带暂停或信号不稳时的残影。它适合做“复古监控”“损坏录像”“CRT/VHS 氛围”的基础滤镜。

源码标注 CC BY-NC-SA 4.0。输入包括原视频和噪声纹理，所有失真都在 Image pass 内完成，没有反馈 buffer。

原始标签：video, crt, scanline, vhs, vcr。

## 代码理解

`noise(p)` 从噪声纹理 `iChannel1` 采样，并用 `iTime` 滚动坐标制造时变雪花。`onOff()` 用多个正弦组合生成间歇开关，驱动偶发的水平漂移和垂直跳帧。`ramp()` 与 `stripes()` 生成横向亮条，用来模拟磁带噪声带。

`getVideo(uv)` 是核心失真函数。它先构造随时间移动的 window，让某些 y 区域产生更强的 x 偏移；再用 `vShift` 对 y 坐标做周期跳动，模拟磁带垂直同步不稳。`screenDistort()` 则对 uv 做桶形/屏幕曲率变形，让画面更像老显示器。

主函数按顺序执行屏幕曲率、视频采样、条纹叠加、噪声叠加、暗角和扫描线调制。扫描线来自 `(12.+mod(uv.y*30.+iTime,1.))/13.`，是很便宜的行亮度变化。

Pass 结构：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 1: texture `0c7b...6f5.png`<br>0: video `3405...153.ogv` | 0: `4dfGRr` |

## 重写简介

VCR distortion 是一个单 pass 老录像带劣化滤镜。它对视频 uv 做屏幕曲率、水平漂移、垂直跳帧、横向噪声条、雪花噪声、暗角和扫描线调制。适合作为“VHS/CRT 风格化”“视频故障”“复古监控画面”的实现参考。

## 可复用技巧

- 用低频时间 window 控制局部水平偏移，可以模拟磁带拉扯。
- 垂直坐标取 `mod()` 后整体跳动，能快速做 VCR 同步丢失感。
- 噪声条、雪花和扫描线分开叠加，调参时更直观。
- 桶形 uv 变形加暗角，是复古屏幕滤镜的基础组合。

## 局限

- 复用受 CC BY-NC-SA 4.0 约束。
- 这是单帧后处理，不包含真实磁带拖尾的时间反馈。
- 风格强依赖输入视频亮度；过暗或过亮素材需要重新调噪声和暗角。
- 没有色散/RGB 分离，若要更像 VHS 可另加 chroma shift。

## 后续复查重点

- 可作为 video runtime 的稳定样本，验证视频帧更新、噪声纹理和屏幕空间滤镜。
- 二次深读优先拆 `getVideo()` 的 window/shift 逻辑。
- 适合和 GM Shaders CRT、80's raymarching 的 old screen pass 对照。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/ldjGzV-VCR_distortion.md`
- Local folder: `assets/love-top-1000/000129-ldjGzV-VCR_distortion`
- Thumbnail: `assets/love-top-1000/000129-ldjGzV-VCR_distortion/thumbnail.jpg`

## 二次复查记录

### 学习定位

这个 shader 应该放在“VHS/VCR 单帧视频后处理”这一类。它不使用反馈 buffer，而是用当前视频帧、噪声纹理和一组时间函数模拟录像带的水平拉扯、垂直同步跳动、噪声条、雪花、暗角和扫描线。

### 源码确认

源码声明 CC BY-NC-SA 4.0。`noise(p)` 从 `iChannel1` 噪声纹理采样，并让采样坐标随 `iTime` 滚动。`onOff(a,b,c)` 用嵌套 sin/cos 生成偶发开关，驱动 glitch 发生时机。`stripes(uv)` 用 `ramp(mod(...), .5, .6)` 生成横向磁带噪声条，再乘噪声强度。

`getVideo(uv)` 是核心失真层。它构造一个随时间沿 y 移动的 window，在该局部区域内把 x 加上正弦扰动；同时 `vShift` 对 y 做周期跳动并 `mod` 回 0..1，模拟垂直同步不稳。主函数先用 `screenDistort` 做桶形曲率，再按顺序叠加条纹、噪声、暗角和扫描线亮度调制。

### 和相邻案例的区别

它和 `Video Glitch` 都是视频故障，但 `Video Glitch` 更强调按扫描线的 RGB shift 和横向撕裂；这个案例更像旧录像带/CRT 屏幕整体劣化，包含屏幕曲率、暗角和同步跳动。它没有时间反馈，所以真实拖影和磁带残留感有限。

### 学习建议

读它时把 `getVideo` 和后处理层分开。先关闭噪声、扫描线和暗角，只观察 uv shift；再逐层打开 `stripes`、`noise`、vignette。复用时可再补 chroma shift 和 frame feedback，让 VHS 感更完整。

## 质量审计记录

审计结论：这是 CC BY-NC-SA 4.0 的单 pass VCR/VHS 视频劣化滤镜，应放在 material.postprocess-color / analog video distortion 节点。它不依赖反馈历史，而是用当前视频帧、噪声纹理和时间函数模拟老录像带的同步不稳、磁带噪声和屏幕显示缺陷。

教学拆解应按 uv 失真和屏幕合成两层讲：`getVideo()` 用随时间移动的 y-window 造成局部水平拉扯，用 `vShift` 和 `mod` 模拟垂直同步跳动；`screenDistort()` 做桶形屏幕曲率；后处理再依次叠加横向 `stripes()`、滚动雪花噪声、暗角和扫描线亮度调制。学习者应先只观察 uv shift，再逐层恢复噪声与屏幕层。

质量边界：没有 frame feedback，因此真实磁带拖尾和残影有限；素材亮度也会影响噪声观感。手册中应把它和 CRT、Video Glitch、chroma shift 类条目对照，形成模拟视频风格化小节。
