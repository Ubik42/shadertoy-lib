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
