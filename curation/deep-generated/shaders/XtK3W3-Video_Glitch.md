# Video Glitch

```yaml
id: XtK3W3
name: Video Glitch
author: dyvoid
source_url: https://www.shadertoy.com/view/XtK3W3
local_folder: assets/love-top-1000/000125-XtK3W3-Video_Glitch
thumbnail: assets/love-top-1000/000125-XtK3W3-Video_Glitch/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_video_glitch_rgb_shift_deep
draft_source: curation/generated/shaders/XtK3W3-Video_Glitch.md
```

## 视觉判断

画面是视频源上的模拟故障效果：人物视频被横向错位、色彩通道轻微分离，屏幕上有水平线、干扰噪声和类似老电视信号不稳的压缩拖影。它不是纯程序图案，而是一个依赖 video 输入的后处理 shader。

这个案例适合学习“视频故障效果的基本层级”：按扫描线生成噪声位移，采样错位后的源视频，再叠加随机干扰、水平线和 RGB shift。

原始标签包括：noise, video, displacement, distortion, tv, glitch, rgbshift。

原始描述线索：Simulated video glitches. Random simplex noise displacement, RGB shifting and horizontal line patterns.

## 代码理解

这是 single image pass，依赖一个本地 video 输入。源码内含 Ashima/Ian McEwan 的 2D simplex noise 实现，用来驱动每条扫描线的错位强度。

- GLSL 行数：109
- GLSL 字节数：3443
- 主要函数名：`snoise`, `rand`, `mainImage`, `mod289`, `permute`
- 关键技术：视频采样、scanline displacement、simplex noise、RGB channel shift、水平线干扰、随机亮度噪声

### 噪声不是作用在每个像素，而是作用在每条横线

主函数先用 `uv.y` 和时间采样 simplex noise。大尺度噪声负责偶发的大横向错位，小尺度噪声叠加细碎抖动。由于输入坐标主要依赖 `uv.y`，同一水平线上的像素会获得接近的 x 偏移，所以画面会出现电视故障中常见的横向撕裂。

这个点很关键：glitch 通常不是二维均匀扰动，而是按扫描线、块、帧段组织。

### 位移采样

代码计算 `xpos = uv.x - noise * noise * 0.25`，用噪声平方增强强故障区域，再从视频纹理采样。噪声小的地方几乎不动，噪声大的地方会横向错出明显距离。

随后再把随机干扰混进颜色。干扰值以 `uv.y * time` 为输入，因此也偏向按行变化，而不是每个像素完全独立闪烁。

### 水平线和 RGB shift

水平线效果很直接：每隔一定像素行，把颜色乘暗，且暗化强度随 glitch noise 增强。

RGB shift 则对绿色和蓝色通道进行二次采样：

- 绿色从略向右偏移的位置取样，并和红色混合。
- 蓝色从略向左偏移的位置取样，并和红色混合。

这样人物边缘会出现轻微彩边，增强模拟视频信号错位的感觉。

## 重写简介

Video Glitch 是一个经典视频故障后处理 shader。它读取 video 输入，用按扫描线变化的 simplex noise 生成横向位移，再叠加随机行干扰、水平扫描线和红绿蓝通道错位。它的学习价值在于把 glitch 拆成可控的几层：线性撕裂、噪声干扰、暗线节奏和色彩通道偏移。

## 教学拆解

1. 准备一个视频或图像输入，先保证基础采样正确。
2. 用时间和 y 坐标生成按行变化的噪声。
3. 把噪声转成 x 方向 UV 偏移，得到横向撕裂。
4. 在强噪声区域混入随机亮度或颜色干扰。
5. 按像素行周期性压暗，模拟扫描线。
6. 分别偏移 G/B 通道，得到 RGB shift 彩边。

## 可复用技巧

- 故障位移按 `uv.y` 组织，比全屏二维噪声更像视频信号问题。
- 对噪声平方可以让弱扰动保持稳定、强扰动更突出。
- RGB shift 不一定要偏移所有通道，保留红通道能让人脸仍然可读。
- 水平线暗化最好随故障强度变化，避免成为静态条纹贴图。
- 视频类 shader 要把媒体输入视为核心资产，而不是可忽略依赖。

## 局限

- 效果依赖 video 输入；没有视频时只能看到无意义采样或预览缺口。
- 这是屏幕空间后处理，不理解视频内容，也不会跟踪物体边缘。
- 所有故障都是横向线性撕裂，缺少块压缩、掉帧、色带和时间反馈。
- 如果用于实时工具，应把噪声强度、RGB 偏移和扫描线频率暴露为参数。

## 二次复查记录

### 学习定位

这个 shader 应该放在“视频后处理 / 扫描线故障与 RGB shift”这一类。它的主体不是程序场景，而是对 `iChannel0` 视频输入做屏幕空间扰动。学习价值在于把 glitch 拆成几层非常具体的操作：横向行撕裂、随机干扰、扫描线暗化、通道错位。

### 源码确认

源码内置 Ashima/Ian McEwan 的 simplex noise。主函数把 `iTime` 放大成 `time`，再主要用 `uv.y` 参与噪声采样：大尺度 `snoise(vec2(time, uv.y * 0.3))` 负责偶发的强位移，小尺度 `snoise(vec2(time*10.0, uv.y * 2.4))` 负责细碎抖动。因为噪声几乎按行变化，同一水平线会整体横移，形成视频信号错位感。

实际采样位置是 `xpos = uv.x - noise * noise * 0.25`。噪声平方让弱扰动保持稳定，强扰动区域被明显放大。随后 `rand(vec2(uv.y * time))` 混入行级随机干扰，`floor(mod(fragCoord.y * 0.25, 2.0))` 生成扫描线暗化。最后 G/B 通道分别从 `xpos + noise * 0.05` 和 `xpos - noise * 0.05` 取样，并与红通道混合，形成彩边。

### 和相邻案例的区别

它和纯噪声图案不同，视频输入是核心资产；没有源视频，效果就失去语义。它也不是通用图像修复或内容感知后处理，不理解人物轮廓，只在 UV 层面制造信号错误。因此它适合学习“风格化屏幕后处理”，不适合当成视频分析或真实压缩故障模拟。

### 学习建议

读这个案例时建议先保留单一 `xpos` 位移，确认行撕裂成立；再逐层打开随机干扰、扫描线和 RGB shift。改效果时优先暴露四个参数：大噪声强度、小噪声强度、扫描线频率、通道偏移距离。这样它就能从固定 demo 变成可调的视频故障滤镜。

## 质量审计记录

审计结论：这是视频输入上的扫描线故障与 RGB shift 后处理案例，应放在 material.postprocess-color / video glitch line displacement 节点。它的核心不是程序场景，而是按行组织 UV 位移、噪声干扰、扫描线暗化和通道错位。

教学拆解应抓住“故障按行发生”：simplex noise 主要用 `uv.y` 和时间采样，大尺度噪声制造偶发横向撕裂，小尺度噪声加细抖；`xpos=uv.x-noise*noise*.25` 用噪声平方放大强扰动区域；行级 `rand` 加随机干扰，周期行压暗生成扫描线；G/B 通道从左右偏移位置采样并与红通道混合，形成彩边。视频输入亮度和内容是效果语义的核心。

质量边界：没有时间 feedback、掉帧、块压缩或内容感知，只是 UV 层面模拟信号错误。手册中应和 VCR distortion 对照：本条偏行撕裂/RGB shift，VCR 偏屏幕曲率和磁带劣化。
