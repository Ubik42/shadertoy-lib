# Black hole with accretion disk

```yaml
id: tsBXW3
name: Black hole with accretion disk
author: set111
source_url: https://www.shadertoy.com/view/tsBXW3
local_folder: assets/love-top-1000/000161-tsBXW3-Black_hole_with_accretion_disk
render_sample: artifacts/render-samples/tsBXW3-Black_hole_with_accretion_disk.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一颗带吸积盘的黑洞。中心黑色事件视界被亮黄白色光环包围，吸积盘在透镜效应下向上弯折，背景有星点和星云纹理。

## 代码理解

单 Image pass。代码不是广义相对论精确求解，而是用迭代弯曲 ray 近似黑洞透镜和吸积盘。

背景 `background(ray)` 根据射线方向选择 uv 平面，用 value noise 的高次幂生成星点，再叠加 `iChannel0` 星云纹理。星点颜色按另一个噪声在暖色和蓝色之间混合。

吸积盘由 `raymarchDisk(ray, zeroPos)` 渲染。函数从穿过 y=0 平面的附近位置出发，沿 ray 分 12 层采样。盘面纹理用角度和半径方向的 value noise 生成，`intensity` 控制盘层厚度，`distMult` 限制内外半径。`parallel` 估计射线与盘旋转方向的关系，并转成 redShift 权重，近似多普勒偏色和亮度变化。

主循环最多 20 组、每组 6 小步推进。每小步计算到黑洞中心的距离，限制步长，并用 `bendForce = stepDist * invDistSqr * _Size * .625` 把 ray 朝中心拉弯。若距离小于阈值，视为被黑洞吞入；若超过远界，混合背景；若接近 y=0，则调用吸积盘采样并累积 alpha。沿途还按 `invDistSqr^2` 加入白色 glow。

最后做 `pow(col.rgb, vec3(0.6))` 提亮。`AA` 默认 1，可调到 2 增加质量。

## 重写简介

一个近似黑洞透镜 shader。它在循环中持续把射线朝黑洞中心弯曲，遇到盘面时分层采样噪声吸积盘，并把逃逸射线与星云背景混合。

## 可复用技巧

- 黑洞视觉可用 `ray -= force * pos` 的迭代弯曲近似，不必一开始就实现完整物理。
- 吸积盘适合沿穿盘位置做多层 alpha 合成，内外半径用 smooth clamp 控制。
- 用射线与盘切向方向的点积可以快速模拟一侧更亮的相对论式偏色。

## 局限

- 物理是艺术近似，事件视界、红移和光线路径不精确。
- 背景星云依赖输入纹理；没有纹理时只剩噪声星点和盘面。
