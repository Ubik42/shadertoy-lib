# Rainbow Laser Beam

```yaml
id: XtBXW3
name: Rainbow Laser Beam
author: epicabsol
source_url: https://www.shadertoy.com/view/XtBXW3
local_folder: assets/love-top-1000/000168-XtBXW3-Rainbow_Laser_Beam
render_sample: artifacts/render-samples/XtBXW3-Rainbow_Laser_Beam.png
deep_status: reviewed_visual_and_code
```

## 简介

一个屏幕空间彩虹激光特效。它把多条不同相位和颜色的正弦光带叠加，再在右侧添加径向闪烁的发射口。

## 视觉理解

截图是黑底上的横向彩虹能量束，几条红绿蓝黄青紫色正弦光带叠在一起，右侧有更亮的发射口/光晕。整体像 2D 激光特效，而不是物理光束。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass。`Strand` 生成一条彩色正弦曲线：根据 `fragCoord.x*hscale + iTime*timescale + hoffset` 算中心 y，`curve=1-abs(fragCoord.y-center)` 转成中心线亮度，再用 `glow=0.06*iResolution.y` 给线条加外发光。主函数调用 6 次 `Strand`，每条颜色、水平频率、垂直幅度和速度略不同，并且 `hoffset` 都被 `sin(iTime)*30` 共同调制，让光束整体扭动。

`Muzzle` 在屏幕右侧生成发射口。它以右边缘附近为中心计算极角 `theta`，用 `sin(theta*20+floor(iTime*20)*-35)` 改变放射长度，再用不同频率的 sin/cos 给 RGB 三通道做闪烁。最终颜色是多条 strand 加上 clamp 后的 muzzle。

### 教学拆解建议

- 标签建议：laser beam、screen-space VFX、sine strand、glow、muzzle flare、rainbow。
- 手册中应把 strand 和 muzzle 分成两张小图讲：曲线发光 + 端点发射口。
- 可与体积光束区分：本条是 2D 特效，适合 HUD/技能效果原型。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：2D 形状函数、mask 与抗锯齿、风格化插画、海报、笔触与非真实感渲染。难度 1，定位：案例样本。

学习说明：

一个屏幕空间彩虹激光特效。它把多条不同相位和颜色的正弦光带叠加，再在右侧添加径向闪烁的发射口。

学习要点：
- 用 `1-abs(y-center)` 可以快速把曲线中心线变成亮度场，适合做 2D 激光、能量束和 UI 光带原型。
- 每条光带改变频率、速度、幅度、相位和颜色，叠加后会比单条正弦丰富很多，同时仍保持很低成本。
- 右侧 `Muzzle` 是独立的发射口模块：把局部坐标转极角后调制径向长度和 RGB 闪烁。
- `glow` 尺度绑定 `iResolution.y`，不同分辨率下线宽相对稳定；这是屏幕空间特效容易漏掉的细节。
- `floor(iTime*20)` 带来刻意跳帧闪烁，适合能量爆发，不适合要求平滑的激光光束。

练习方向：
- 先写一个 `Strand`：用正弦中心线、`1-abs(y-center)` 和外层 glow 做单条彩色光带，并单独调中心线宽与发光宽度；先看单条线是否稳定，再复制。
- 复制 6 条 strand，分别改变颜色、频率、幅度、速度和相位，再加一个共同相位偏移，让整体像一束彩虹能量线一起扭动；保持主方向一致，避免变成杂乱丝带。
- 写一个右侧 `Muzzle`：把局部坐标转极坐标，用角度调制径向 flare 长度，并给 RGB 三通道不同闪烁频率；发射口应作为独立模块，可单独开关。
- 调整 glow 与 `iResolution.y` 的关系，确认不同分辨率下线宽保持相对稳定；屏幕空间光带如果只用像素距离，很容易在分辨率变化时粗细失控。
- 比较连续时间闪烁、`floor(iTime*20)` 跳帧闪烁和高亮 clamp/tone map，决定它更适合能量爆发还是平滑激光；跳帧闪烁适合冲击，不适合稳定 UI 激光。
- 加一版背景遮挡或 alpha 合成测试，把光束叠到深色/浅色背景上，观察 halo、中心线和 muzzle 是否仍可读。
- 与音频可视化做边界说明：描述里提到 sound 不等于当前 shader 真有音频输入，本例按无声屏幕 VFX 学习。
- 文档中归为 2D 光束/能量线小技巧，不是体积光、物理激光或后处理 bloom；许可未明时只保留学习分析。
- 增加 Strand 参数表。为每条光带列出颜色、hscale、vscale、timescale、phase、中心线 y 和 glow 半径，帮助学习者看清多条正弦如何组成一束光。
- 做亮度剖面图。沿一条垂直扫描线显示中心线距离、`1-abs` 主亮度、glow 外沿、clamp 前后颜色和最终合成，解释光束读感来自中心线与软光晕叠加。
- 做 Muzzle 单独调试页。输出极角 `theta`、径向长度、跳帧相位、RGB 三通道闪烁和最终发射口 mask，说明端点 flare 是独立模块。
- 做可控路径版本。把正弦中心线替换成手绘贝塞尔、鼠标路径或音频曲线，测试 Strand 思路如何从固定横向光束迁移到技能轨迹。
- 前端学习页建议提供 “strand stack / muzzle / flicker mode / alpha composite / final beam” 五个开关，适合作为 2D 技能特效入门样本。

## 其他信息

### 可复用技巧

- 用 `1-abs(y-center)` 可以快速把曲线中心线变成亮度场。
- 每条光带改变频率/速度/幅度，叠加后会比单条正弦丰富很多。
- 发射口用极角调制长度和颜色，成本低但动态强。
- glow 尺度绑定 `iResolution.y`，不同分辨率下线宽相对稳定。

### 局限

- 光束完全是 2D 屏幕空间，没有遮挡、深度或真实体积散射。
- 亮度直接累加，局部容易过曝。
- `floor(iTime*20)` 会带来刻意的跳帧闪烁，平滑动画需求下要调整。

### 二次复查记录

这条应放进“屏幕空间能量束与曲线 glow”章节。`Strand` 是核心小函数：用 `sin(fragCoord.x*hscale + iTime*timescale + hoffset)` 得到中心线 y，再用 `1.0-abs(fragCoord.y-center)` 转成线条亮度。外层 `glow = 0.06*iResolution.y` 给中心线加分辨率相关的软光。

主函数叠了 6 条不同颜色、频率、幅度和速度的 strand，并用共同的 `sin(iTime)*30` 推动相位，使整个彩虹束一起扭动。这个方法非常适合 2D UI/VFX：没有 geometry，也不需要粒子，只要多条参数略不同的曲线。

`Muzzle` 用右侧屏幕位置和极角 `theta` 生成发射口。`sin(theta*20 + floor(iTime*20)*-35)` 改变径向长度，RGB 三通道各自用不同频率闪烁。教学中应说明它是屏幕空间装饰型发光，不处理遮挡和体积。

### 质量审计记录

审计结论：这是一个屏幕空间彩虹激光 VFX，主要由多条正弦中心线辉光和右侧 muzzle flare 组成。它适合归入“2D 屏幕特效/光束”而不是体积光或音频可视化。

教学拆解应把 `Strand` 作为主函数：用曲线中心线、距离衰减和颜色偏移生成光束，再叠加多条不同相位与颜色的 strand。`Muzzle` 则负责右侧发射口的极坐标闪光，是独立的 flare 部件。

质量边界：源码没有明确统一许可证；描述里提到 sound，但实际元数据没有音频输入，当前效果按无声动画理解更准确。它的高亮和闪烁偏强，适合当作短小 VFX 技巧，不适合作为物理光束模型。
