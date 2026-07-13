# Homecomputer

```yaml
id: XdVGWt
name: Homecomputer
author: nimitz
source_url: https://www.shadertoy.com/view/XdVGWt
local_folder: assets/love-top-1000/000151-XdVGWt-Homecomputer
thumbnail: assets/love-top-1000/000151-XdVGWt-Homecomputer/thumbnail.jpg
render_sample: artifacts/render-samples/XdVGWt-Homecomputer.png
deep_status: reviewed_visual_and_code_audio_input_cc_by_nc_sa_3
```

## 简介

Homecomputer 是一个 SoundCloud 音乐可视化 shader。它把音频频谱先滤波成稳定控制信号，再用多 buffer 保存粒子速度和位置，最后用反馈拖尾与 CRT 后处理形成浅色电子屏幕上的青绿色粒子轨迹。适合学习音频纹理预处理、GPU 粒子状态存储和 feedback trail。

## 视觉理解

本地截图显示一个浅色 CRT/网格质感的音乐可视化画面，青绿色粒子轨迹在左侧和中部拖出雾状残影，最终 Image pass 又叠加了横竖 scanline 和暗角。由于 SoundCloud 原始流没有本地可直接解码文件，当前截图使用合成 FFT/waveform fallback，动态强度会和原曲版本有差异。

它不是云天空，而是多 buffer 粒子状态模拟 + 音频驱动的可视化 shader。适合归入 multi-pass-feedback、simulation-fluid、audio-sound、postprocessing、texture-media 和 visual-composition。

## 代码理解与教学拆解

### 当前代码阅读

共有三个 buffer 和一个 Image pass。Buffer C 是音频预处理层，从 musicstream 纹理读取 FFT 和 waveform，输出 `x=fft`、`y=waveform`、`z=filtered waveform`、`w=filtered fft sum`，用上一帧数据做低通滤波，让后续粒子运动不会过于抖动。

Buffer A 管理粒子状态。前 30 行像素存 velocity，其余行存 position，`update` 根据粒子 id 生成 hypotrochoid 式轨迹，再把音频滤波值和 hash 扰动混入速度。初始化阶段写入固定初始状态，之后每 300 帧重置位置，避免反馈无限飘远。

Buffer B 负责渲染粒子和拖尾。它读取 Buffer A 的 100 个粒子位置/速度，每帧对每个粒子做 9 个子步采样，让高速运动也能留下连续轨迹。然后把新粒子亮度和上一帧 Buffer B 以 0.91 的比例混合，并用音频值偏移采样坐标，形成晃动、拖影和周期性反色。

Image pass 很薄，只读取 Buffer B，叠加横纵 scanline 和暗角，输出复古屏幕观感。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、流体、粒子、反应扩散与元胞自动机、Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：参考样本。

学习说明：

Homecomputer 是一个 SoundCloud 音乐可视化 shader。它把音频频谱先滤波成稳定控制信号，再用多 buffer 保存粒子速度和位置，最后用反馈拖尾与 CRT 后处理形成浅色电子屏幕上的青绿色粒子轨迹。适合学习音频纹理预处理、GPU 粒子状态存储和 feedback trail。

学习要点：
- 这条是音频真正参与控制的多 buffer 粒子可视化，不同于只声明 musicstream 的背景音乐案例。
- Buffer C 先把 FFT/waveform 预处理成低通 waveform 和频段和，避免原始音频直接驱动画面抖动。
- Buffer A 把 buffer 行当作结构化状态表，前 30 行存 velocity，其余行存 position。
- Buffer B 对 100 个粒子每帧绘制 9 个子步，并与上一帧以高比例混合形成 feedback trail。
- Image pass 集中做 scanline、暗角和 CRT 化，明确区分状态模拟和最终屏幕风格。

练习方向：
- 单独显示 Buffer C 的 `fft`、`waveform`、`filtered waveform`、`filtered fft sum` 四通道。这个 shader 的音频不是背景装饰，而是先经过预处理再驱动粒子；把原始和滤波后的信号分开看，才能判断画面抖动是音乐本身还是控制信号太噪。
- 用两行或多行 buffer 存粒子 velocity/position，写一个最小跨帧粒子状态表。Buffer A 把纹理行当作结构化数据表，前几行存速度，后几行存位置；这个布局是理解多 buffer 粒子系统的入口。
- 给高速粒子加入每帧多子步绘制，对比单点绘制和 9 子步拖尾的连续性。粒子移动快时，只画当前位置会断成点；一帧内补多个子步可以形成连续轨迹，再和 feedback trail 叠加。
- 调整 Buffer B trail 混合系数，从 0.5 到 0.95 观察残影长度和画面糊化。混合系数低，轨迹短而清楚；系数高，残影长但更容易糊成一片。这个参数决定电子屏幕拖尾质感。
- 用 synthetic FFT 和真实音频两种输入对比，记录管线可用性与音乐节奏真实性的差异。合成频谱能验证粒子状态、反馈和 CRT 后期，但不能代表原曲节奏、频段分布和真实音画关系。
- 前端详情要区分真实 musicstream 和 synthetic fallback；截图只能说明粒子系统成立，不能评价“跟歌”质量。这个条目应作为真实音频输入驱动的多 buffer 粒子可视化样本，而不是普通粒子屏保。

## 其他信息

### 可复用技巧

- 音频不要直接驱动画面，先在 buffer 中做低通或频段求和，视觉会稳定很多。
- 可以把 buffer 的不同行当作结构化状态表，例如前几行存速度，其余行存位置。
- 对高速粒子每帧做多个子步绘制，比单点绘制更容易得到连续拖尾。
- 用上一帧颜色高比例混合可以快速得到持续残影。
- 最终屏幕感可以用 scanline、暗角和周期性反色集中在 Image pass 处理。

### 局限

- 原始 SoundCloud 音频没有本地镜像时只能使用 synthetic FFT fallback，不能还原 Dubmood remix 的真实频谱响应。
- 粒子状态使用低分辨率 buffer 坐标编码，可扩展性有限。
- 画面依赖反馈积累，刚启动或重置后需要一小段时间进入稳定状态。
- 源码标注为 CC BY-NC-SA 3.0，复用时需要保留署名、非商业和相同方式共享限制。
- 本条目已完成源码和本地截图复核。

### 复核证据

- 本地截图：`artifacts/render-samples/XdVGWt-Homecomputer.png`
- 本地源码：`assets/love-top-1000/000151-XdVGWt-Homecomputer/buffer_a.glsl`、`buffer_b.glsl`、`buffer_c.glsl`、`image.glsl`
- 输入资源：`buffer` x7、`texture` x1、`musicstream` x1；musicstream 当前走合成 FFT fallback。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 音乐流缺口、授权风险复核、多 buffer feedback 和音频可视化价值；已有有效截图，但需要明确真实音频与合成 fallback 的差异。
- Pass / 状态结构：Buffer C 是音频预处理层，采样 SoundCloud FFT/waveform，输出 `x=fft`、`y=waveform`、`z=filtered waveform`、`w=filtered fft sum`，并用上一帧做低通；Buffer A 用前 30 行存 velocity、后续行存 position，读取 Buffer C 的滤波音频驱动 hypotrochoid 粒子；Buffer B 对 100 个粒子做每帧 9 个子步绘制，并和上一帧 trail 混合；Image 只做 scanline、暗角和最终屏幕合成。
- 资源判断：没有模型资源；唯一真正缺口是 SoundCloud musicstream。噪声纹理是扰动辅助，主体视觉来自 GPU 粒子状态和 feedback trail。
- 预览边界：本地 synthetic FFT fallback 能验证粒子和拖尾结构，但不能还原 Dubmood remix 的频段响应和节拍。
- 调试建议：如果能镜像音频，导出真实音频版和 synthetic fallback 对比；知识库拆“音频低通控制信号”“buffer 粒子状态表”“feedback trail + CRT 输出”三个条目。

### 质量审计记录

- 审计日期：2026-07-08
- 审计结论：本条目已经完成源码与教学质量审计，可作为“真实音频输入驱动的多 buffer 粒子可视化”案例进入教学手册；它和前面那些仅有背景音乐槽的 shader 不同，音频纹理是核心控制信号。
- 技术定位：Buffer C 采样 `iChannel1` 的 FFT/waveform，并输出滤波后的 waveform 与多频段 FFT sum；Buffer A 把这些信号混入粒子速度；Buffer B 使用 100 个粒子、9 个子步和上一帧 feedback 形成连续拖尾；Image 只做 scanline、暗角和 CRT 化。
- 运行依赖判断：缺失 SoundCloud 原曲会改变动态节奏和频段响应；synthetic FFT fallback 只能验证管线、粒子状态和反馈拖尾，不能代表 Dubmood remix 的真实音画关系。噪声纹理已本地存在，是初始化/扰动辅助。
- 预览风险：截图只能证明粒子系统和屏幕后处理成立，不能评价音乐可视化是否“跟歌”。前端应在详情中区分“synthetic fallback 预览”和“真实音频待补全”。
- 教学练习：先单独显示 Buffer C 的 `fft/nwave/fwave/ffts` 四通道；固定 `ffts` 看粒子轨迹退化；把 Buffer B 的 trail 混合系数从 `0.91` 改低观察残影长度；关闭 Image pass scanline 区分状态模拟和屏幕风格。
