# pixelScreen

```yaml
id: XdG3Wc
name: pixelScreen
author: and
source_url: https://www.shadertoy.com/view/XdG3Wc
local_folder: assets/love-top-1000/000216-XdG3Wc-pixelScreen
render_sample: artifacts/render-samples/XdG3Wc-pixelScreen.png
deep_status: reviewed_code_audio_led_screen_black_render_explained
```

## 视觉判断

本地截图几乎全黑，只能看到极暗的显示区域边界。缩略图显示目标画面应是琥珀色 LED 像素屏，屏幕里有由音频频谱映射出的块状亮度结构。结合源码和 pass 结构判断，本地黑屏不是目标画面，而是预览缺少或未正确驱动 music texture、FFT 行和反馈状态导致的受限采样。

## 代码理解

这是多 buffer 音频可视化。Buffer A 负责音频 filtering/shaping、帧率计算和 LED 屏 mask。它读取 music texture，把音频能量映射到 Hilbert curve 上，再扭曲 UV 做假 3D 屏幕、侧屏反射、单像素 vignette 和边缘遮罩，并把结果写入反馈 buffer。Buffer B/C/D 是三级 4x reduction，用来做 bloom 和横向 anamorphic flare。

Image pass 做最终合成：读取 Buffer A 的 base/offset 颜色做色差和 fringing，叠加 base noise、三级 bloom、横向 flare、色彩和 tone mapping，并绘制 AND'16 bitmap logo。它应该归为“音频驱动 LED 屏/后处理管线”，不是普通静态图案。

## 重写简介

一个 LED 屏幕音频可视化与 bloom 管线。shader 把音乐频谱沿 Hilbert curve 映射成像素屏内容，再通过多级降采样生成 bloom 和 anamorphic flare，最终叠加色差、噪声、logo 和 tone mapping。

## 可复用技巧

- Hilbert curve 可把一维音频频谱铺到二维 LED 屏，保留局部连续性。
- 多级 4x reduction 是在 Shadertoy 里做 bloom/flare 的经典做法。
- 音频可视化条目必须记录输入限制，不能用黑屏截图否定源码价值。

## 局限

- 本地渲染缺少有效 music 输入或反馈初始化，当前 render sample 接近黑屏。
- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 preview limited、多 buffer feedback、music input、LED 屏映射和 bloom/flare 后处理管线；需要把黑屏归因到音频/反馈初始化，而不是视觉价值低。
- Pass / 状态结构：Buffer A 是主视觉/状态层，读取 music texture，经 filtering/shaping 后把频谱映射到 Hilbert curve/LED pixel screen，并写入带屏幕 mask、vignette、侧屏反射和反馈状态的 base buffer。Buffer B/C/D 做多级 4x reduction，分别为 bloom、blur 和 anamorphic flare 提供低分辨率亮度。Image 读取 base 与降采样层，叠加 fringing、noise、bloom、flare、tone mapping 和 AND'16 logo。
- 资源判断：没有模型资源；核心依赖是本地 music input texture 与多帧 feedback。缺音频或第一帧未 settle 时会接近黑屏。
- 当前预览问题：需要真实或 synthetic FFT 输入、足够 settle 帧和中间 buffer 可视化，单帧黑屏不能作为质量判断。
- 后续排查动作：导出 Buffer A、B/C/D、Image 四阶段；知识库拆“Hilbert curve audio-to-LED mapping”“Shadertoy reduction bloom chain”“audio feedback preview requirements”三个条目。

## 质量审计记录

审计日期：2026-07-08

主分类应归入“材质与物体 / 机械_装置_显示设备”或相邻屏幕设备类，而不是 Bloom 后处理。Bloom、flare、fringing 是末端合成层；画面主体是一个音频驱动 LED 像素屏，缩略图里的琥珀色块状图案来自 Hilbert curve 把一维频谱铺到二维像素矩阵。

技术标签保留“音乐 FFT”“反馈 Buffer”“多 Pass 管线”“Bloom_Glow”“色散_RGB Shift”“色调映射”“纹理采样”“本地预览异常待排查”。这里的黑屏已解释为音频/反馈预览条件问题，不代表源码不可用；前端应优先显示 thumbnail，并把 render sample 标成黑屏诊断样本。

教学定位：适合放进“音频可视化 / LED 屏映射 / Shadertoy bloom reduction chain”章节。学习时按 Buffer A 的 Hilbert 映射和状态写入、Buffer B/C/D 的 4x reduction、Image 的最终合成三段拆。
