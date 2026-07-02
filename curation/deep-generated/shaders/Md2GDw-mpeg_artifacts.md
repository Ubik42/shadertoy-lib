# mpeg artifacts

```yaml
id: Md2GDw
name: mpeg artifacts
author: kusma
source_url: https://www.shadertoy.com/view/Md2GDw
local_folder: assets/love-top-1000/000165-Md2GDw-mpeg_artifacts
render_sample: artifacts/render-samples/Md2GDw-mpeg_artifacts.png
deep_status: reviewed_code_local_preview_issue
```

## 视觉判断

本地截图同样是黑底，原因是原作依赖视频输入 `iChannel0` 和噪声纹理 `iChannel1`，当前视频纹理没有正常渲染。源码实际是视频 glitch/mpeg artifact 后处理。

## 代码理解

单 Image pass。代码先按 16x16 像素划分 block，得到 `block` id，再用 `block/64` 加时间 seed 去噪声纹理中取随机值。多个 `fract(iTime*...)` 形成时间阈值，控制某些帧、某些块、某些扫描线是否触发故障。

触发 block 故障时，RGB 三个通道会分别从偏移后的 `uv_r/uv_g/uv_b` 采样，产生色差和错位。有些块会丢失色彩，只保留灰度或绿色；有些横线会被染绿；还有一段逻辑用 scanline mask 交替保留 R/G/B，模拟视频编码坏块和压缩条纹。

这种实现不是 MPEG 解码模拟，而是把最容易被人识别的压缩故障特征拆成块随机、通道偏移、亮度丢失和横向线条几类视觉规则。

## 重写简介

一个视频故障后处理 shader。它用块级随机、通道错位、灰度/绿色污染和扫描线 mask，模拟 MPEG 压缩坏块和数字视频 glitch。

## 可复用技巧

- 压缩伪影适合以编码块为单位做随机，而不是对每个像素独立随机。
- RGB 通道采用不同 uv 偏移，可以低成本制造色散和画面撕裂。
- 多个时间阈值叠加能让故障“偶发”，比持续噪声更像真实视频问题。

## 局限

- 当前本地视频输入不可用，截图无法验证最终视觉。
- 这是风格化故障，不模拟真实 MPEG 编码流程、运动补偿或量化误差。
