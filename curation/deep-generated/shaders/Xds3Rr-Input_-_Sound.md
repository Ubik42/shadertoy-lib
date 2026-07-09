# Input - Sound

```yaml
id: Xds3Rr
name: Input - Sound
author: iq
source_url: https://www.shadertoy.com/view/Xds3Rr
local_folder: assets/love-top-1000/000219-Xds3Rr-Input_-_Sound
render_sample: artifacts/render-samples/Xds3Rr-Input_-_Sound.png
deep_status: reviewed_visual_and_code_audio_contract
```

## 视觉判断

原站缩略图是黑底上的音频可视化：左侧有密集的红绿蓝频谱柱，画面中央横向穿过一条粗白色 waveform 曲线。它不是完整音乐演出、频谱雕塑或节奏驱动场景，而是把 Shadertoy 的声音输入纹理布局直接画出来的教学样本。

本地截图只剩黑底和底部浅色横带，原因是本地预览没有提供真实 music texture。这个退化结果可以说明运行时音频输入没有接上，但不能说明 shader 本身失败。阅读时应该以源码和原缩略图为准，把它当作 audio input contract 的最小案例。

## 代码理解

这是极小的单 Image pass。Shadertoy 把声音上传成 `512x2` 纹理，代码把屏幕横坐标映射为 `tx = int(uv.x * 512.0)`，然后用 `texelFetch` 精确读取离散 texel。

- `texelFetch(iChannel0, ivec2(tx, 0), 0).x` 读取第一行 FFT 频谱。源码注释说明 48kHz/4 被压进 512 个 texel，约每个 texel 23Hz。
- `texelFetch(iChannel0, ivec2(tx, 1), 0).x` 读取第二行 waveform，单个 texel 是一个 mono sample。
- 频谱值转成 `vec3(fft, 4.0*fft*(1.0-fft), 1.0-fft) * fft`，形成随能量增强的红绿蓝柱带。
- waveform 用 `1.0 - smoothstep(0.0, 0.15, abs(wave - uv.y))` 叠加到颜色上，因此白色曲线就是“当前 x 对应的时域采样值”。

这段代码的关键不是视觉复杂度，而是说明音频输入不是普通贴图。row 0 和 row 1 语义不同，坐标应按离散索引读；如果用平滑采样读取，会把相邻频段/采样混在一起，教学意义会变差。

## 重写简介

一个 Shadertoy 声音输入教学 shader。它读取 512x2 音频纹理的第一行作为 FFT 频谱、第二行作为 waveform，并把频谱转成彩色竖条，把 waveform 叠成白色曲线。适合学习 Shadertoy 音频输入契约、`texelFetch` 离散采样和最小音频可视化结构。

## 教学拆解

学习这个 shader 时应按三步读：

1. 先把 iChannel0 当作数据表，不要当普通图片；横向是 512 个样本，纵向只有两行。
2. 再区分频域和时域：FFT 更适合驱动颜色、柱状图、粒子强度；waveform 更适合画波形线、示波器和相位类效果。
3. 最后再把这个最小例子扩展到真实音乐可视化：可以对低频/中频/高频分段积分，也可以对 waveform 做平滑、峰值保持或时间反馈。

## 可复用技巧

- 声音输入要按固定纹理布局理解：row 0 是频谱，row 1 是波形。
- `texelFetch` 比普通 `texture` 更适合读取这种离散输入数据。
- FFT 频谱适合做能量驱动，waveform 适合做示波器式曲线，两者不要混成一个含义。
- 本地 viewer 如果没有接入 music texture，可以先用合成正弦/扫频填充 512x2 纹理来验证 shader 逻辑。
- 这种样本应归到 input/API tutorial，而不是归为普通音乐视觉作品。

## 局限

- 本地渲染缺少真实 music texture 时只能验证代码结构，无法验证真实频段响应。
- 它没有做频段聚合、峰值保持、时间平滑或 beat detection，不能代表完整音频可视化设计。
- 原始样本是 API 教学，视觉构图非常直接；复用到作品时需要另外设计节奏、调色和空间层次。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

## 二次复查记录

- 复查日期：2026-07-07
- 队列原因：音频输入是本工程前端支持的关键能力，且该 shader 是 Shadertoy 声音纹理契约的最小、最清晰样本。
- Pass / 状态结构：单 Image pass，输入 music texture ch0。横坐标映射到 0..511 的 `tx`，`texelFetch(iChannel0, ivec2(tx,0),0)` 读取 FFT，`texelFetch(iChannel0, ivec2(tx,1),0)` 读取 waveform；FFT 驱动颜色柱带，waveform 用 `abs(wave-uv.y)` 画成曲线。
- 资源判断：没有模型、普通贴图或外部几何资源；依赖一个 mp3 music 输入，本地 metadata 已记录该 music 资源存在。
- 当前预览问题：黑底/横带是缺少有效 music texture 的预期退化，不代表 shader 失败。
- 后续排查动作：为 audio 支持补固定正弦、扫频和脉冲三种测试输入，导出 row0 FFT 与 row1 waveform 对照；知识库可以拆“Shadertoy 512x2 audio texture contract”“texelFetch discrete audio sampling”“audio tutorial classification”三个条目。

## 质量审计记录

审计结论：这篇应归入 Shadertoy audio input contract / 512x2 music texture / API tutorial。它的价值不在视觉复杂度，而在准确说明 row 0 FFT、row 1 waveform 的输入布局。

教学手册中建议作为音频章节第一节：横坐标映射 `tx=int(uv.x*512.0)`，`texelFetch(iChannel0, ivec2(tx,0),0)` 读取频谱，`texelFetch(iChannel0, ivec2(tx,1),0)` 读取时域波形；FFT 用于彩色柱状能量，waveform 用 `abs(wave-uv.y)` 画示波器曲线。这里必须强调 `texelFetch` 的离散语义，避免普通 `texture` 插值把频段和采样混掉。

质量边界：源码未见明确许可证。本地预览黑底横带是缺少有效 music texture 的预期退化；前端要把它作为音频输入测试用例，而不是当作“视觉失败”样本。
