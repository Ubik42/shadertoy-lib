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

## 视觉判断

截图是黑底上的横向彩虹能量束，几条红绿蓝黄青紫色正弦光带叠在一起，右侧有更亮的发射口/光晕。整体像 2D 激光特效，而不是物理光束。

## 代码理解

单 Image pass。`Strand` 生成一条彩色正弦曲线：根据 `fragCoord.x*hscale + iTime*timescale + hoffset` 算中心 y，`curve=1-abs(fragCoord.y-center)` 转成中心线亮度，再用 `glow=0.06*iResolution.y` 给线条加外发光。主函数调用 6 次 `Strand`，每条颜色、水平频率、垂直幅度和速度略不同，并且 `hoffset` 都被 `sin(iTime)*30` 共同调制，让光束整体扭动。

`Muzzle` 在屏幕右侧生成发射口。它以右边缘附近为中心计算极角 `theta`，用 `sin(theta*20+floor(iTime*20)*-35)` 改变放射长度，再用不同频率的 sin/cos 给 RGB 三通道做闪烁。最终颜色是多条 strand 加上 clamp 后的 muzzle。

## 重写简介

一个屏幕空间彩虹激光特效。它把多条不同相位和颜色的正弦光带叠加，再在右侧添加径向闪烁的发射口。

## 可复用技巧

- 用 `1-abs(y-center)` 可以快速把曲线中心线变成亮度场。
- 每条光带改变频率/速度/幅度，叠加后会比单条正弦丰富很多。
- 发射口用极角调制长度和颜色，成本低但动态强。
- glow 尺度绑定 `iResolution.y`，不同分辨率下线宽相对稳定。

## 局限

- 光束完全是 2D 屏幕空间，没有遮挡、深度或真实体积散射。
- 亮度直接累加，局部容易过曝。
- `floor(iTime*20)` 会带来刻意的跳帧闪烁，平滑动画需求下要调整。

## 二次复查记录

这条应放进“屏幕空间能量束与曲线 glow”章节。`Strand` 是核心小函数：用 `sin(fragCoord.x*hscale + iTime*timescale + hoffset)` 得到中心线 y，再用 `1.0-abs(fragCoord.y-center)` 转成线条亮度。外层 `glow = 0.06*iResolution.y` 给中心线加分辨率相关的软光。

主函数叠了 6 条不同颜色、频率、幅度和速度的 strand，并用共同的 `sin(iTime)*30` 推动相位，使整个彩虹束一起扭动。这个方法非常适合 2D UI/VFX：没有 geometry，也不需要粒子，只要多条参数略不同的曲线。

`Muzzle` 用右侧屏幕位置和极角 `theta` 生成发射口。`sin(theta*20 + floor(iTime*20)*-35)` 改变径向长度，RGB 三通道各自用不同频率闪烁。教学中应说明它是屏幕空间装饰型发光，不处理遮挡和体积。

## 后续复查重点

- 标签建议：laser beam、screen-space VFX、sine strand、glow、muzzle flare、rainbow。
- 手册中应把 strand 和 muzzle 分成两张小图讲：曲线发光 + 端点发射口。
- 可与体积光束区分：本条是 2D 特效，适合 HUD/技能效果原型。

## 质量审计记录

审计结论：这是一个屏幕空间彩虹激光 VFX，主要由多条正弦中心线辉光和右侧 muzzle flare 组成。它适合归入“2D 屏幕特效/光束”而不是体积光或音频可视化。

教学拆解应把 `Strand` 作为主函数：用曲线中心线、距离衰减和颜色偏移生成光束，再叠加多条不同相位与颜色的 strand。`Muzzle` 则负责右侧发射口的极坐标闪光，是独立的 flare 部件。

质量边界：源码没有明确统一许可证；描述里提到 sound，但实际元数据没有音频输入，当前效果按无声动画理解更准确。它的高亮和闪烁偏强，适合当作短小 VFX 技巧，不适合作为物理光束模型。
