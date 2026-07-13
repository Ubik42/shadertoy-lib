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

## 简介

一个音频响应版发光波形 shader。它保留 `1/abs(Y)` 亮线核心，用音频频谱和波形纹理扰动每条线的位置，再叠加沿 x 方向移动的脉冲和缓慢色彩循环。

## 视觉理解

截图是黑红背景上的多条粉红发光波线。五条弧形光带从左到右横跨画面，局部亮度很高，像原版 Waves 加上音频响应和 traveling pulse 后的可视化版本。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，代码非常短，是对 bonniem 的 `Waves` 思路做音频改造。`getAmp(frequency)` 从 `iChannel0` 的音频频谱纹理读取指定频段，`getWeight(f)` 对相邻五个频点求平均，让每条 wave 对一段频率更稳定响应。

主循环 `i=0..4` 绘制五条波线。每次先用 `uv.y += 0.2*sin(uv.x+i/7-iTime*0.6)` 叠加相位不同的正弦扰动，再把音频项加到 `Y`：`getWeight(i^2*20.0) * (texture(iChannel0, vec2(uvTrue.x,1)).x - 0.5)`。这让不同 wave 对不同频段和波形行有不同位移。

亮线仍然使用 `abs(lineIntensity/(150.0*Y))` 生成，`Y` 越接近 0 越亮。`lineIntensity` 由横向 `mod(uvTrue.x+i/1.3+iTime,2)` 得到，形成沿线移动的脉冲亮度。颜色三通道分别用不同时间频率的 sin/cos 调制，所以整条光带会缓慢变色。

### 教学拆解建议

- 标签建议：audio reactive、frequency spectrum、waveform texture、inverse-distance glow、traveling pulse、Waves remix。
- 手册中建议与 `4dsGzH Waves` 配对讲：一个是纯数学波线，一个是音频驱动变体。
- 前端可标注“需要 music/musicstream 输入”，方便音频支持功能排查。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制。辅助关联：2D 形状函数、mask 与抗锯齿、Bloom、景深、运动模糊、色调映射与风格化后期。难度 2，定位：核心样本。

学习说明：

一个音频响应版发光波形 shader。它保留 `1/abs(Y)` 亮线核心，用音频频谱和波形纹理扰动每条线的位置，再叠加沿 x 方向移动的脉冲和缓慢色彩循环。

学习要点：
- 音频频谱相邻采样做平均，可减少单频点跳变，让短代码的 reactive 曲线更稳定。
- 用 `i^2*20` 给多条线分配不同频段，能让每条 wave 有独立响应，不需要复杂频谱分析。
- 画面核心仍是 `1/abs(Y)` 亮线；音频只是接入 `Y` 的位置扰动和强度变化。
- traveling pulse 可以只改亮线强度，不必改变几何位置，适合给静态曲线增加流动节奏。

练习方向：
- 第一阶段复现无音频亮线。只写一条 `1/abs(Y)` 发光曲线，加入亮度钳制、曝光或简单 tonemap，确认没有音频也能形成稳定线条，并避免练习阶段过曝。
- 第二阶段写频谱采样。实现 `getAmp/getWeight`，对相邻频点做平均，再把五条曲线绑定到 `i*i*20` 一类不同频段。用 synthetic spectrum 验证低频、中频、高频响应是否分离。
- 第三阶段加入 waveform 扰动。从 waveform 行读取横向波形，把它加到 `Y` 中，让曲线位置随音乐变化；保留“只用频谱位移”和“频谱 + waveform”两版，比较频谱和波形输入语义。
- 第四阶段拆 traveling pulse。加入沿 x 方向移动的 pulse 和缓慢色相循环，分别关闭音频、pulse 和色彩，观察“音频改位置/弯曲”和“pulse 改亮度节奏”的职责区别。
- 第五阶段补本地 fallback。无 music channel 时用时间函数或合成频谱模拟频段，这样可以测试视觉结构；文档中必须标注 fallback 不代表真实音乐语义，也不能验证频谱映射质量。
- 第六阶段写 VJ 边界。它是音频参数接入示例，不是完整 VJ 系统；缺少 AA、tonemap、场景控制、节拍检测和稳定预设管理，复用时需要补这些工程层。
- 画音频纹理坐标图：标出频谱行、波形行、`frequency` 采样位置、`uvTrue.x` 对应的横向波形位置，以及五条线各自绑定的频段。很多音频 shader 的读法卡在“纹理哪一行代表什么”。
- 用合成频谱做脉冲测试：只点亮低频、中频、高频和全频四种输入，观察每条曲线的位移和亮度是否符合预期。真实音乐太复杂，教学阶段需要可控信号。
- 加入亮度安全练习：比较裸 `1/abs(Y)`、加 clamp、加 smoothstep AA、加 exposure/tonemap 四版，记录线芯过曝、外圈 glow 和背景噪声。音频可视化常见问题是亮线漂亮但不可控。
- 与 mic、musicstream 和内置合成频谱三种输入路径对照。music 适合可复现样例，mic 适合交互演示，合成频谱适合测试；三者不能混成同一个“音频支持”概念。
- 前端预览建议增加频谱条和 waveform 小窗，并允许冻结音频输入。学习者需要同时看到声音数据和曲线反应，才能判断 shader 参数映射是否合理。
- 增加 audio-texture inspector。显示频谱行、waveform 行、`getAmp` 采样坐标、`getWeight` 五点平均、每条线绑定的 `i*i*20` 频段和当前音频值。
- 做 wave displacement 面板。分别展示原始正弦线、频谱位移、waveform 横向扰动、traveling pulse、色彩循环和最终 `1/abs(Y)` 亮线。
- 建输入路径对照。提供真实 music、musicstream、mic、合成频谱和冻结音频五种状态，标明哪些适合复现实验，哪些适合交互演示。
- 做亮度/AA 安全面板。比较裸 reciprocal、clamp、epsilon、smoothstep AA、tonemap 和曝光控制，避免音频峰值导致线芯不可控过曝。
- 前端展示建议：提供 spectrum/waveform mini-scope、per-line frequency binding view、audio-freeze/synthetic controls、wave/pulse layer toggles、brightness safety compare 和“音频参数接入示例非完整 VJ 系统”提示。

## 其他信息

### 可复用技巧

- 音频频谱相邻采样做平均，可减少单频点跳变。
- 用 `i^2*20` 给多条线分配不同频段，能让每条 wave 有独立响应。
- traveling pulse 可以只改亮线强度，不必改变几何位置。
- 极短 shader 也可通过音频输入形成明显动态层次。

### 局限

- 依赖 Shadertoy 音频通道；本地静态样本没有真实音乐语义。
- 高亮无 tonemapping，容易过曝。
- 与原版 Waves 一样，它是 2D 发光曲线，不模拟真实水波。

### 二次复查记录

这条应放进“音频驱动 2D 信号：频谱采样、波形扰动与 traveling pulse”章节。它继承原版 Waves 的 `1/abs(Y)` 发光线核心，但把 `Y` 变成音频响应变量：`getAmp` 从 `iChannel0` 取频谱，`getWeight` 对相邻 5 个频点平均，减少单点跳变。

五条线用 `i*i*20` 分配不同频段，同时从 `texture(iChannel0, vec2(uvTrue.x,1)).x` 取波形行做横向相关扰动。`lineIntensity` 由横向 `mod(uvTrue.x+i/1.3+iTime,2)` 构造移动脉冲，因此音频负责线的位置/弯曲，pulse 负责沿线亮度节奏。

教学上它适合说明“音频输入不一定要重写图形结构，只要把核心距离函数的参数接到频谱/波形”。局限是本地静态截图无法验证音乐语义，高亮也没有 AA/tonemap，视觉上更像音频 reactive demo 而非完整可控 VJ 系统。

### 质量审计记录

审计结论：这是一个 music 输入驱动的极简 2D 波形可视化案例，源码没有明确统一许可证。它适合与原版 `Waves` 配对教学，展示如何把频谱/波形接入已有距离线条结构。

教学拆解应从 `getAmp/getWeight` 开始：相邻频点平均降低跳变，五条线用 `i*i*20` 绑定不同频段；波形行 `texture(iChannel0, vec2(uvTrue.x,1))` 进一步扰动 `Y`。图形核心仍是 `1/abs(Y)` 发光线，`lineIntensity` 只负责 traveling pulse。

质量边界：依赖 music channel；没有 tonemap/AA，高亮容易过曝。手册中应把它定位为“音频参数接入示例”，不是完整 VJ 系统。
