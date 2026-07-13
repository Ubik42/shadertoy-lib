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

## 简介

一个圆柱包围内的体积尘埃盘 renderer。它用噪声扰动的扁平 disk SDF 作为密度源，沿射线累积尘埃颜色和中心恒星光，生成斜视原行星盘与星空背景。

## 视觉理解

截图是黑色星空中的橙白色原行星盘，中心亮到过曝，周围有厚重的橙色尘埃云和不规则暗洞。斜向视角让盘面呈椭圆，整体像恒星诞生区或吸积盘的体积渲染。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，输入噪声纹理和 keyboard。`pn` 通过纹理噪声实现 iq 风格 3D noise，`fpn` 叠加几层噪声。`Disk` 定义扁平盘状距离，`Ring` 定义细环，`map` 把盘面距离、环和旋转噪声通过 `smin` 混合成尘埃密度场。

主渲染先用 `Raycylinderintersect` 把 ray 限定到一个包围 cylinder，避免在空宇宙里浪费步数。随后最多 56 步 raymarch：当 `d < 0.1` 时计算局部密度 `ld`，在 `DENSE_DUST` 下还沿中心方向比较 `map(pos + 0.2*stardir)` 增强内部遮蔽感。颜色由 `computeColor(td, radius)` 根据累计密度和半径生成，中心点光按 `1 / r^3` 加入，背景用噪声生成星点。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：云、雾、烟与体积积分、Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体。难度 4，定位：核心样本。

学习说明：

一个圆柱包围内的体积尘埃盘 renderer。它用噪声扰动的扁平 disk SDF 作为密度源，沿射线累积尘埃颜色和中心恒星光，生成斜视原行星盘与星空背景。

学习要点：
- 这条是有界体积尘埃盘案例，重点是包围体优化、SDF/noise 密度和中心光源合成。
- `Raycylinderintersect` 先求 ray 与圆柱包围体的 near/far，避免在空宇宙里浪费体积步数。
- `Disk`、`Ring` 和旋转 fBM 通过 `smin` 生成尘埃密度线索，这里的 SDF 服务于体积密度而非硬表面命中。
- 只在 `d < threshold` 时把距离转成 local density，并用累计密度 `td` 控制遮蔽与透明度。
- 颜色由累计密度和到中心半径共同决定，中心恒星再按近似 `1/r^3` 加入强辉光。

练习方向：
- 先实现一个圆柱包围体求交，只在 near/far 区间中 march，并输出包围体命中段，确认空宇宙区域不会浪费体积步数。原行星盘大部分画面都是空空间，包围体能把采样限制在尘埃可能存在的区域，是体积效率的第一步。
- 用扁平 disk SDF 与 ring SDF 生成基础盘面密度，再加入旋转 fBM 打散边界，分别显示平滑盘、细环和扰动尘埃三层。这里的 SDF 不用于硬表面命中，而是告诉体积采样点离盘面、环带和尘埃结构有多近。
- 单独输出 local density、累计密度 `td`、步进抖动和最终 alpha，理解体积遮蔽、颗粒感和 banding 控制如何形成。local density 决定当前采样点贡献，累计密度决定遮蔽和透明度，抖动能打散层纹但也会引入颗粒。
- 根据半径和累计密度写一套色温映射，让中心更亮更热、外缘更灰橙，再叠加近似 `1/r^3` 恒星辉光。颜色不是科学温度模拟，但半径驱动的暖冷变化能迅速建立天体尘埃盘的视觉层次。
- 把同一有界体积模板改成星云、烟环或沙尘环，记录包围体形状、密度阈值、颜色 ramp 和噪声尺度哪些参数需要重调，并保留 CC BY-NC-SA 边界。可迁移的是 bounded volume + SDF-guided density 的结构，不是具体天体物理结论。
- 对比 cylinder bound、sphere bound 和无限 march 三版，记录空步数、边缘裁切和画面成本。盘状体积适合圆柱包围，不是所有体积目标都用球包围最合适。
- 做自遮挡开关：关闭 `DENSE_DUST` 方向采样、开启方向采样、提高采样距离三版对比。尘埃盘的厚重感很大程度来自局部遮蔽，而不只是把颜色调橙。
- 加科学可视化边界说明：半径色温、中心辉光和噪声尘埃都是艺术参数，不应被解读成真实吸积盘物理。学习价值在实时体积组织，不在天体数据准确性。

### 学习拆解与前端展示补充

- 这篇应作为有界体积尘埃盘模板。前端要先显示 ray 与 cylinder bound 的 near/far 区间、空域跳过段和实际体积步数。
- 密度构造要分层：扁平 `Disk`、细 `Ring`、旋转 fBM、`smin` 合成、local density、累计密度 `td`、最终 alpha。SDF 在这里服务密度，不是硬表面命中。
- 自遮挡要单独开关：关闭 `DENSE_DUST`、开启中心方向采样、改变采样距离三版，展示尘埃厚重感如何来自内部遮蔽。
- 调色和光源要拆：半径/累计密度色温表、中心 `1/r^3` 辉光、星点背景、dither 步进对 banding 和颗粒感的影响。
- 前端展示建议：做成“Protoplanetary Disk 有界体积页”，包含 cylinder/sphere/infinite march 对照、density 分量、累计遮蔽、自遮挡、半径调色表、keyboard zoom 状态和 CC BY-NC-SA/非科学模拟提示。

## 其他信息

### 可复用技巧

- 对局部体积目标先做 cylinder/sphere 包围相交，能显著减少空步进。
- 盘面密度可由扁平 SDF 加噪声扰动得到，比完整流体模拟简单。
- 根据累计密度和半径双变量映射颜色，能同时表达遮蔽和中心热光。
- Dithering 步长扰动可以减少体积 banding，并增加尘埃颗粒感。

### 局限

- License 是 CC BY-NC-SA 3.0，公开复用需过滤。
- 体积密度是艺术化近似，不是天体物理模拟。
- keyboard 只控制 zoom，当前静态截图不覆盖交互视角。

### 二次复查记录

Protoplanetary disk 是一个非常适合讲“有限包围体内体积积分”的样本。它没有在整个宇宙空间盲目 raymarch，而是先用 `Raycylinderintersect` 求射线和圆柱包围体的 near/far，只在尘埃盘可能存在的区间内行进。这个优化很重要：体积效果常常不是步数不够，而是大量步数浪费在空域里。

密度场本身由扁平 disk SDF、细环 SDF 和旋转噪声混合而来。`Disk` 用半径和 z 厚度描述盘面，`fpn` 叠加几层纹理噪声并随着时间旋转，把平滑圆盘撕成云状尘埃；`smin` 把 disk 和 ring 柔和合并。这里的 SDF 不是为了找硬表面，而是为了给体积采样提供“离尘埃中心有多近”的密度线索。

主循环在 `d < 0.1` 时才把距离转换成 local density，并用 `td` 累计遮蔽。`DENSE_DUST` 分支会沿着指向中心恒星的方向再采样一次密度，用前后差值增强尘埃内部的自遮挡感。颜色不是简单按高度给，而是由累计密度和到中心的半径共同控制：中心偏白蓝和高亮，外缘偏灰橙，最后再叠加 `1/r^3` 的恒星辉光。

迁移时可以把它看成“星云、吸积盘、沙尘、魔法烟环”的通用模板：先用几何包围体限定体积区域，再用低成本 SDF/noise 构造密度，最后用累计密度驱动色温和透明度。它的物理准确性有限，但对实时视觉很实用，尤其适合需要明确轮廓、中心光源和层状遮蔽的天体/尘埃类效果。

### 质量审计记录

审计结论：这篇应归入 CC BY-NC-SA bounded volumetric disk / SDF-guided dust density / noise-texture astronomical art。它是实时视觉近似，不是天体物理模拟。

教学手册中建议强调包围体优化：`Raycylinderintersect` 先求圆柱 near/far，把 raymarch 限制在尘埃盘可能存在的区间内；`Disk`、`Ring` 和 fBm 噪声通过 `smin` 形成密度线索，SDF 在这里不是硬表面，而是“离盘面/环结构多近”。主循环只在 `d<0.1` 时把距离转为 local density，`DENSE_DUST` 还沿中心方向再采样一次增强自遮挡。颜色由累计密度 `td` 和半径共同决定，中心恒星按 `1/r^3` 加入辉光。

质量边界：源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，并依赖噪声纹理和 keyboard 输入缩放。它的密度、色温和遮挡都偏艺术化；复用到星云/烟环时应保留“有界体积积分模板”的思路，而不是照搬为科学可视化。
