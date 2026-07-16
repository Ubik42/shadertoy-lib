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

## 简介

一个 Shadertoy 声音输入教学 shader。它读取 512x2 音频纹理的第一行作为 FFT 频谱、第二行作为 waveform，并把频谱转成彩色竖条，把 waveform 叠成白色曲线。适合学习 Shadertoy 音频输入契约、`texelFetch` 离散采样和最小音频可视化结构。

## 视觉理解

原站缩略图是黑底上的音频可视化：左侧有密集的红绿蓝频谱柱，画面中央横向穿过一条粗白色 waveform 曲线。它不是完整音乐演出、频谱雕塑或节奏驱动场景，而是把 Shadertoy 的声音输入纹理布局直接画出来的教学样本。

本地截图只剩黑底和底部浅色横带，原因是本地预览没有提供真实 music texture。这个退化结果可以说明运行时音频输入没有接上，但不能说明 shader 本身失败。阅读时应该以源码和原缩略图为准，把它当作 audio input contract 的最小案例。

## 代码理解与教学拆解

### 整体流程伪代码

```text
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    音乐纹理：采样器，固定逻辑布局=512×2；第 0 行 R=FFT 频谱，第 1 行 R=单声道波形
输出
    最终颜色：RGBA，频谱底色与灰白波形的直接加法，alpha=1
核心数据
    归一化坐标：二维位置，屏幕纹理空间，范围约为 0..1
    音频列地址：整数索引，预期范围=0..511
    频谱值：标量，音乐纹理第 0 行红通道，未做时间平滑
    波形值：标量，音乐纹理第 1 行红通道，作为屏幕纵向曲线高度

顶层流程
    归一化坐标 = 当前像素 / 屏幕尺寸
    [1] 音频列地址 = int(归一化坐标.x * 512)
    [2] 频谱值 = texelFetch(音乐纹理, (音频列地址, 0), mip=0).x
    波形值 = texelFetch(音乐纹理, (音频列地址, 1), mip=0).x
    [3] 频谱颜色 = (频谱值, 4 * 频谱值 * (1 - 频谱值), 1 - 频谱值) * 频谱值
    [4] 波形遮罩 = 1 - smoothstep(0, 0.15, abs(波形值 - 归一化坐标.y))
    最终颜色 = (频谱颜色 + (波形遮罩, 波形遮罩, 波形遮罩), 1)
    输出 最终颜色
```

### 逻辑梳理

一句话心智模型：屏幕每个 x 列选择同一个音频纹素，同时把第 0 行频谱画成彩色底带、把第 1 行波形画成横向灰白曲线。

1. **确认单 Pass 音频输入。** `shader.json` 只有 Image Pass，`iChannel0` 绑定外部 `music` MP3，经 Shadertoy 暴露为 512×2 音频纹理；它不是 Sound Pass、麦克风或本 Shader 生成的声音。
2. **让屏幕列对齐音频列。** 当前像素除以屏幕尺寸得到归一化坐标，x 再乘 512 并截断为整数地址；产出的每个屏幕列地址供频谱和波形共用，y 则继续作为画线高度。
3. **读取两种同列音频数据。** 同一整数地址从第 0 行取得 FFT，从第 1 行取得单声道波形，每像素固定执行两次 `texelFetch`；整数读取绕过 metadata 中的 linear 过滤，不发生相邻列插值。
4. **把频谱映射成底色。** 频谱值直接进入 RGB 多项式并再乘自身，产出随频段强度变化的蓝绿红底色；源码没有跨 bin 聚合、对数压缩、时间平滑或峰值保持。
5. **把波形值变成曲线。** 当前波形样本与屏幕 y 的差经过宽度 `0.15` 的 `smoothstep`，产出灰白遮罩；每个音频列只有一个离散高度，因此横向连接效果依赖屏幕采样密度而非显式插值。
6. **相加两层并输出。** 波形遮罩等量加入频谱颜色三个通道，得到最终 RGBA；没有反馈或上一帧状态，缺失或无效音乐资源时两行数据失去可信来源，画面也不会自行生成替代信号。

### 关键算法

**1. 离散 bin 地址保持音频数据表语义。** `tx=int(uv.x*512.0)` 在正常片元中心范围内得到 `0..511`。源码注释把 row 0 描述为约 `48 kHz / 4` 覆盖 512 texel，即约 `23 Hz/bin`；这里没有对低、中、高频分段积分。若把地址改为归一化 `texture` 采样，linear filter 会混合相邻 bin 和两行边界，读到的就不再是原始离散槽值。

**2. 两行是两种数据，不是图片的上下半区。** `texelFetch(... ivec2(tx,0) ...)` 读取 FFT，`texelFetch(... ivec2(tx,1) ...)` 读取一个 mono waveform sample；每像素各调用一次，总计两次纹理读取。代码没有读取左右声道，也没有从 Sound pass 回采样。外部 MP3 是否真正上传为 `512x2` 运行时纹理决定了本地预览能否工作。

**3. FFT 直接映射彩色能量柱。** `vec3(fft, 4*fft*(1-fft), 1-fft)*fft` 令红色约为 `fft²`、绿色在中等能量更突出、蓝色约为 `fft*(1-fft)`；三个通道都随 `fft=0` 回到黑色。它既没有 `log`/`pow` 动态范围压缩，也没有跨帧平滑，所以真实输入噪动会逐帧原样反映在整列颜色上。

**4. waveform 是覆盖在频谱上的示波线。** `abs(wave-uv.y)` 测量像素高度到采样值的距离，`1-smoothstep(0,0.15,...)` 生成较粗软边线，并以标量同时加到 RGB。若运行时静音行返回 `wave=0`，频谱也为零，结果就是黑底和贴近底边的浅色带；若通道根本未按音频契约填充，退化外观只能证明输入缺失，不能证明公式失败。

### 难点效果怎样形成

观感只有两层，但两层使用了音频纹理的不同语义。底层是每个 FFT bin 对应的一整列彩色能量，既承担频率位置也承担亮度；上层是同一横向地址的时域采样曲线，粗白线让 waveform 在彩色柱上仍清晰可读。两者都直接作用于最终颜色，FFT 不改变曲线位置，waveform 也不改变频谱强度。

删掉 waveform 遮罩后只剩 512 列原始 FFT 色带，可以单独验证 row 0；把 FFT 颜色设为零后只剩示波线，可以验证 row 1 和静音基线。若把 `texelFetch` 替换为 linear `texture`，柱边和相邻采样会被插值，API 教学所强调的离散 bin 对应关系会消失。

## 其他信息

### 可复用技巧

- 声音输入要按固定纹理布局理解：row 0 是频谱，row 1 是波形。
- `texelFetch` 比普通 `texture` 更适合读取这种离散输入数据。
- FFT 频谱适合做能量驱动，waveform 适合做示波器式曲线，两者不要混成一个含义。
- 本地 viewer 如果没有接入 music texture，可以先用合成正弦/扫频填充 512x2 纹理来验证 shader 逻辑。
- 这种样本应归到 input/API tutorial，而不是归为普通音乐视觉作品。

### 局限

- 本地渲染缺少真实 music texture 时只能验证代码结构，无法验证真实频段响应。
- 它没有做频段聚合、峰值保持、时间平滑或 beat detection，不能代表完整音频可视化设计。
- 原始样本是 API 教学，视觉构图非常直接；复用到作品时需要另外设计节奏、调色和空间层次。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：音频输入是本工程前端支持的关键能力，且该 shader 是 Shadertoy 声音纹理契约的最小、最清晰样本。
- Pass / 状态结构：单 Image pass，输入 music texture ch0。横坐标映射到 0..511 的 `tx`，`texelFetch(iChannel0, ivec2(tx,0),0)` 读取 FFT，`texelFetch(iChannel0, ivec2(tx,1),0)` 读取 waveform；FFT 驱动颜色柱带，waveform 用 `abs(wave-uv.y)` 画成曲线。
- 资源判断：没有模型、普通贴图或外部几何资源；依赖一个 mp3 music 输入，本地 metadata 已记录该 music 资源存在。
- 预览边界：黑底/横带是缺少有效 music texture 的预期退化，不代表 shader 失败。
- 调试建议：为 audio 支持补固定正弦、扫频和脉冲三种测试输入，导出 row0 FFT 与 row1 waveform 对照；知识库可以拆“Shadertoy 512x2 audio texture contract”“texelFetch discrete audio sampling”“audio tutorial classification”三个条目。

### 质量审计记录

审计结论：这篇应归入 Shadertoy audio input contract / 512x2 music texture / API tutorial。它的价值不在视觉复杂度，而在准确说明 row 0 FFT、row 1 waveform 的输入布局。

教学手册中建议作为音频章节第一节：横坐标映射 `tx=int(uv.x*512.0)`，`texelFetch(iChannel0, ivec2(tx,0),0)` 读取频谱，`texelFetch(iChannel0, ivec2(tx,1),0)` 读取时域波形；FFT 用于彩色柱状能量，waveform 用 `abs(wave-uv.y)` 画示波器曲线。这里必须强调 `texelFetch` 的离散语义，避免普通 `texture` 插值把频段和采样混掉。

质量边界：源码未见明确许可证。本地预览黑底横带是缺少有效 music texture 的预期退化；前端要把它作为音频输入测试用例，而不是当作“视觉失败”样本。
