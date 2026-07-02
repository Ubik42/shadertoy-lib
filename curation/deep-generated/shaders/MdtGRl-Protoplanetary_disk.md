# Protoplanetary disk

```yaml
id: MdtGRl
name: Protoplanetary disk
author: Duke
source_url: https://www.shadertoy.com/view/MdtGRl
local_folder: assets/love-top-1000/000181-MdtGRl-Protoplanetary_disk
render_sample: artifacts/render-samples/MdtGRl-Protoplanetary_disk.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑色星空中的橙白色原行星盘，中心亮到过曝，周围有厚重的橙色尘埃云和不规则暗洞。斜向视角让盘面呈椭圆，整体像恒星诞生区或吸积盘的体积渲染。

## 代码理解

单 Image pass，输入噪声纹理和 keyboard。`pn` 通过纹理噪声实现 iq 风格 3D noise，`fpn` 叠加几层噪声。`Disk` 定义扁平盘状距离，`Ring` 定义细环，`map` 把盘面距离、环和旋转噪声通过 `smin` 混合成尘埃密度场。

主渲染先用 `Raycylinderintersect` 把 ray 限定到一个包围 cylinder，避免在空宇宙里浪费步数。随后最多 56 步 raymarch：当 `d < 0.1` 时计算局部密度 `ld`，在 `DENSE_DUST` 下还沿中心方向比较 `map(pos + 0.2*stardir)` 增强内部遮蔽感。颜色由 `computeColor(td, radius)` 根据累计密度和半径生成，中心点光按 `1 / r^3` 加入，背景用噪声生成星点。

## 重写简介

一个圆柱包围内的体积尘埃盘 renderer。它用噪声扰动的扁平 disk SDF 作为密度源，沿射线累积尘埃颜色和中心恒星光，生成斜视原行星盘与星空背景。

## 可复用技巧

- 对局部体积目标先做 cylinder/sphere 包围相交，能显著减少空步进。
- 盘面密度可由扁平 SDF 加噪声扰动得到，比完整流体模拟简单。
- 根据累计密度和半径双变量映射颜色，能同时表达遮蔽和中心热光。
- Dithering 步长扰动可以减少体积 banding，并增加尘埃颗粒感。

## 局限

- License 是 CC BY-NC-SA 3.0，公开复用需过滤。
- 体积密度是艺术化近似，不是天体物理模拟。
- keyboard 只控制 zoom，当前静态截图不覆盖交互视角。
