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

## 二次复查记录

Protoplanetary disk 是一个非常适合讲“有限包围体内体积积分”的样本。它没有在整个宇宙空间盲目 raymarch，而是先用 `Raycylinderintersect` 求射线和圆柱包围体的 near/far，只在尘埃盘可能存在的区间内行进。这个优化很重要：体积效果常常不是步数不够，而是大量步数浪费在空域里。

密度场本身由扁平 disk SDF、细环 SDF 和旋转噪声混合而来。`Disk` 用半径和 z 厚度描述盘面，`fpn` 叠加几层纹理噪声并随着时间旋转，把平滑圆盘撕成云状尘埃；`smin` 把 disk 和 ring 柔和合并。这里的 SDF 不是为了找硬表面，而是为了给体积采样提供“离尘埃中心有多近”的密度线索。

主循环在 `d < 0.1` 时才把距离转换成 local density，并用 `td` 累计遮蔽。`DENSE_DUST` 分支会沿着指向中心恒星的方向再采样一次密度，用前后差值增强尘埃内部的自遮挡感。颜色不是简单按高度给，而是由累计密度和到中心的半径共同控制：中心偏白蓝和高亮，外缘偏灰橙，最后再叠加 `1/r^3` 的恒星辉光。

迁移时可以把它看成“星云、吸积盘、沙尘、魔法烟环”的通用模板：先用几何包围体限定体积区域，再用低成本 SDF/noise 构造密度，最后用累计密度驱动色温和透明度。它的物理准确性有限，但对实时视觉很实用，尤其适合需要明确轮廓、中心光源和层状遮蔽的天体/尘埃类效果。

## 质量审计记录

审计结论：这篇应归入 CC BY-NC-SA bounded volumetric disk / SDF-guided dust density / noise-texture astronomical art。它是实时视觉近似，不是天体物理模拟。

教学手册中建议强调包围体优化：`Raycylinderintersect` 先求圆柱 near/far，把 raymarch 限制在尘埃盘可能存在的区间内；`Disk`、`Ring` 和 fBm 噪声通过 `smin` 形成密度线索，SDF 在这里不是硬表面，而是“离盘面/环结构多近”。主循环只在 `d<0.1` 时把距离转为 local density，`DENSE_DUST` 还沿中心方向再采样一次增强自遮挡。颜色由累计密度 `td` 和半径共同决定，中心恒星按 `1/r^3` 加入辉光。

质量边界：源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，并依赖噪声纹理和 keyboard 输入缩放。它的密度、色温和遮挡都偏艺术化；复用到星云/烟环时应保留“有界体积积分模板”的思路，而不是照搬为科学可视化。
