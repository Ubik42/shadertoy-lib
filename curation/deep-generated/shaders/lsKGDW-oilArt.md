# oilArt

```yaml
id: lsKGDW
name: oilArt
author: and
source_url: https://www.shadertoy.com/view/lsKGDW
local_folder: assets/love-top-1000/000349-lsKGDW-oilArt
render_sample: artifacts/render-samples/lsKGDW-oilArt.png
deep_status: reviewed_code_render_limited
```

## 视觉判断

本地截图是黑屏，渲染报告没有记录显式编译错误，但文件体积很小。结合源码和原描述，这个 shader 需要从外部音频流中解码图像，当前本地预览很可能没有成功加载/积累音频解码数据，因此截图不能代表原效果。

## 代码理解

这是非常特殊的多 pass 图像解码工程。原图被编码进 mp3 音频流。Buffer A 和 Buffer B 分别从两个 SoundCloud 输入读取频谱/相位，`FFTBand_update` 累积指定频段的复数响应，`decodePhase`、`windowedSinc` 和相位差逻辑尝试恢复编码数据。

Buffer C 把两路解码结果合并，选择更可信的一路，并对 8x8 block 做 DCT 重建。Image pass 再从重建图像中采样，先可选 sharpen，再用 `oilify3` 对邻域按亮度分桶统计，形成油画化的笔触/色块效果。小分辨率下还有 `drawThumbnail`，用三阶多项式直接画一个缩略近似。

## 重写简介

一个把图像藏进音频再在 shader 中解码的实验。它从 mp3 音频频谱中恢复相位编码数据，用双路 FFT 解码和 DCT block 重建图像，最后加锐化与 oilify 分桶滤镜，把恢复出的绘画变成油画风格画面。

## 可复用技巧

- 音频频谱可以作为数据通道，不只用来做可视化。
- 双路解码并按 block 可信度选择结果，可以提高脆弱编码的容错性。
- oilify 的核心是邻域亮度分桶，取高频桶/主桶形成笔触色块。

## 局限

- 当前本地截图黑屏，需要音频流可访问、播放时间足够和 buffer 积累成功后复核。
- 描述提到原始绘画作者，媒体版权与再利用边界需要单独处理。
- 这类 shader 的价值主要是“音频编码图像”和滤镜流程，不适合当普通视觉截图样本。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：Top 200 复查候选；`deep_status=reviewed_code_render_limited`；两个 SoundCloud `musicstream` 都是核心数据源，缺失时本地渲染只能得到黑屏或调试态。
- Pass / 状态结构：Buffer A、Buffer B 是两路独立音频解码器，读取相位、采样率和包位置；Buffer C 对两路 block 可信度做选择，执行 JPEG-like IDCT、缺块扩散和绘画式 reveal；Image pass 做缩略图 fallback、锐化和 `oilify3` 分桶滤镜。
- 资源判断：没有外部模型资源；图像数据被编码在音频流里，`musicstream` 不是背景音乐，而是作品的主要资产载体。
- 当前预览问题：离线截图黑屏符合预期风险，因为没有音频波形、`iChannelTime` 推进和足够多帧 buffer 积累，DCT block 不会被恢复。
- 后续排查动作：优先支持 `musicstream` 的本地缓存/合成波形回放，再提供长帧 warm-up；复查时同时保存 decoder debug 图、IDCT 重建图和最终 oilify 输出。
