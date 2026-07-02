# Input - Sound

```yaml
id: Xds3Rr
name: Input - Sound
author: iq
source_url: https://www.shadertoy.com/view/Xds3Rr
local_folder: assets/love-top-1000/000219-Xds3Rr-Input_-_Sound
render_sample: artifacts/render-samples/Xds3Rr-Input_-_Sound.png
deep_status: reviewed_code_preview_limited
```

## 视觉判断

本地截图几乎是黑底和底部一条浅色横带，这是因为预览环境没有真实音频输入。它不能按静帧判断艺术效果，应该作为 Shadertoy 音频输入纹理的教学样本来看。

## 代码理解

这是极小的单 pass 示例。Shadertoy 把声音上传成 `512x2` 纹理，代码根据屏幕横坐标算出 `tx`。第一行 `texelFetch(iChannel0, ivec2(tx,0), 0)` 是 FFT 频谱，注释说明 48kHz/4 被压到 512 个 texel，约每 texel 23Hz；第二行 `texelFetch(iChannel0, ivec2(tx,1), 0)` 是音频 waveform。

颜色来自频谱：`vec3(fft, 4.0*fft*(1.0-fft), 1.0-fft) * fft`。波形曲线用 `abs(wave - uv.y)` 画在图上。也就是说它同时显示频率能量和时域波形，是输入机制说明，不是完整音乐可视化作品。

## 重写简介

一个 Shadertoy 声音输入教学 shader。它读取 512x2 音频纹理的第一行作为 FFT 频谱、第二行作为波形，并把频谱转成颜色柱带，再把 waveform 叠成白色曲线。

## 可复用技巧

- 声音输入要按固定纹理布局理解：row 0 是频谱，row 1 是波形。
- `texelFetch` 比普通 `texture` 更适合读取这种离散输入数据。
- 这种样本应归到 input/API tutorial，并在索引里标注 audio input contract。

## 局限

- 本地渲染缺少 music input，只能验证代码结构，不能验证真实音频画面。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 preview limited、audio input 教学价值和 media-runtime-audit；它不是艺术样本，而是音频输入纹理契约样本。
- Pass / 状态结构：单 Image pass，输入 music texture ch0。横坐标映射到 0..511 的 `tx`，`texelFetch(iChannel0, ivec2(tx,0),0)` 读取 FFT，`texelFetch(iChannel0, ivec2(tx,1),0)` 读取 waveform；FFT 同时驱动颜色柱带，waveform 用 `abs(wave-uv.y)` 画成曲线。
- 资源判断：没有模型、贴图或外部流；需要 renderer 提供 music input texture。Synthetic audio 可验证布局，但无法说明真实频段响应。
- 当前预览问题：黑底/横带是缺少有效 music texture 的预期退化，不代表 shader 失败。
- 后续排查动作：为 audio 支持补一个固定正弦/扫频测试输入，导出 row0 FFT 与 row1 waveform 对照；知识库拆“Shadertoy 512x2 audio texture contract”“texelFetch discrete audio sampling”“audio tutorial classification”三个条目。
