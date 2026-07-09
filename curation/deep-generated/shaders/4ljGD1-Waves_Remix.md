# Waves Remix

```yaml
id: 4ljGD1
name: Waves Remix
author: ADOB
source_url: https://www.shadertoy.com/view/4ljGD1
local_folder: assets/love-top-1000/000158-4ljGD1-Waves_Remix
render_sample: artifacts/render-samples/4ljGD1-Waves_Remix.png
deep_status: reviewed_visual_and_code_audio_input
```

## 视觉判断

截图是黑红背景上的多条粉红发光波线。五条弧形光带从左到右横跨画面，局部亮度很高，像原版 Waves 加上音频响应和 traveling pulse 后的可视化版本。

## 代码理解

单 Image pass，代码非常短，是对 bonniem 的 `Waves` 思路做音频改造。`getAmp(frequency)` 从 `iChannel0` 的音频频谱纹理读取指定频段，`getWeight(f)` 对相邻五个频点求平均，让每条 wave 对一段频率更稳定响应。

主循环 `i=0..4` 绘制五条波线。每次先用 `uv.y += 0.2*sin(uv.x+i/7-iTime*0.6)` 叠加相位不同的正弦扰动，再把音频项加到 `Y`：`getWeight(i^2*20.0) * (texture(iChannel0, vec2(uvTrue.x,1)).x - 0.5)`。这让不同 wave 对不同频段和波形行有不同位移。

亮线仍然使用 `abs(lineIntensity/(150.0*Y))` 生成，`Y` 越接近 0 越亮。`lineIntensity` 由横向 `mod(uvTrue.x+i/1.3+iTime,2)` 得到，形成沿线移动的脉冲亮度。颜色三通道分别用不同时间频率的 sin/cos 调制，所以整条光带会缓慢变色。

## 重写简介

一个音频响应版发光波形 shader。它保留 `1/abs(Y)` 亮线核心，用音频频谱和波形纹理扰动每条线的位置，再叠加沿 x 方向移动的脉冲和缓慢色彩循环。

## 可复用技巧

- 音频频谱相邻采样做平均，可减少单频点跳变。
- 用 `i^2*20` 给多条线分配不同频段，能让每条 wave 有独立响应。
- traveling pulse 可以只改亮线强度，不必改变几何位置。
- 极短 shader 也可通过音频输入形成明显动态层次。

## 局限

- 依赖 Shadertoy 音频通道；本地静态样本没有真实音乐语义。
- 高亮无 tonemapping，容易过曝。
- 与原版 Waves 一样，它是 2D 发光曲线，不模拟真实水波。

## 二次复查记录

这条应放进“音频驱动 2D 信号：频谱采样、波形扰动与 traveling pulse”章节。它继承原版 Waves 的 `1/abs(Y)` 发光线核心，但把 `Y` 变成音频响应变量：`getAmp` 从 `iChannel0` 取频谱，`getWeight` 对相邻 5 个频点平均，减少单点跳变。

五条线用 `i*i*20` 分配不同频段，同时从 `texture(iChannel0, vec2(uvTrue.x,1)).x` 取波形行做横向相关扰动。`lineIntensity` 由横向 `mod(uvTrue.x+i/1.3+iTime,2)` 构造移动脉冲，因此音频负责线的位置/弯曲，pulse 负责沿线亮度节奏。

教学上它适合说明“音频输入不一定要重写图形结构，只要把核心距离函数的参数接到频谱/波形”。局限是本地静态截图无法验证音乐语义，高亮也没有 AA/tonemap，视觉上更像音频 reactive demo 而非完整可控 VJ 系统。

## 后续复查重点

- 标签建议：audio reactive、frequency spectrum、waveform texture、inverse-distance glow、traveling pulse、Waves remix。
- 手册中建议与 `4dsGzH Waves` 配对讲：一个是纯数学波线，一个是音频驱动变体。
- 前端可标注“需要 music/musicstream 输入”，方便音频支持功能排查。

## 质量审计记录

审计结论：这是一个 music 输入驱动的极简 2D 波形可视化案例，源码没有明确统一许可证。它适合与原版 `Waves` 配对教学，展示如何把频谱/波形接入已有距离线条结构。

教学拆解应从 `getAmp/getWeight` 开始：相邻频点平均降低跳变，五条线用 `i*i*20` 绑定不同频段；波形行 `texture(iChannel0, vec2(uvTrue.x,1))` 进一步扰动 `Y`。图形核心仍是 `1/abs(Y)` 发光线，`lineIntensity` 只负责 traveling pulse。

质量边界：依赖 music channel；没有 tonemap/AA，高亮容易过曝。手册中应把它定位为“音频参数接入示例”，不是完整 VJ 系统。
