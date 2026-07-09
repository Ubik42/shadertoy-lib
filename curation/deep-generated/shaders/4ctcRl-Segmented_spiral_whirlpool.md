# Segmented spiral whirlpool

```yaml
id: 4ctcRl
name: Segmented spiral whirlpool
author: ChunderFPV
source_url: https://www.shadertoy.com/view/4ctcRl
local_folder: assets/love-top-1000/000189-4ctcRl-Segmented_spiral_whirlpool
render_sample: artifacts/render-samples/4ctcRl-Segmented_spiral_whirlpool.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑底上由大量发光小方块/点阵构成的漩涡地表。蓝紫色和黄白色点列沿螺旋线排布，近处点块较大，远处密集收束，形成一个向中心旋入的 whirlpool。

它不是粒子系统，而是 raymarch 出来的程序几何阵列：每个发光段都有稳定的空间位置和透视尺度。

## 代码理解

单 Image pass，无外部资源。`map` 先把 `u.xy` 转为极坐标：角度和半径组成新的平面坐标；随后用循环分段 `y` 行、对角度 `x` 做 `2*pi` 重复，并用 `sdRoundBox` 生成每个发光段的圆角盒距离。

`mainImage` 用相机射线做短 raymarch，命中后根据步进距离、法线近似和距离场值调色。核心技巧是“极坐标展开 + 行列分段”：普通网格在极坐标下变成旋涡。

## 重写简介

一个短小的极坐标分段 SDF 漩涡。它把空间坐标映射为角度/半径，再沿角度和半径重复圆角盒，raymarch 后得到发光点阵般的螺旋 whirlpool。

## 可复用技巧

- 极坐标变换适合把线性重复图案弯成漩涡、隧道或旋臂。
- `round` 分段比 `mod` 更容易做居中重复块。
- 小体块用 `sdRoundBox` 能自然形成发光牌/灯珠效果。
- 这类 shader 可以先拆成 `polar transform -> repetition -> primitive` 三步讲解。

## 局限

- 结构主要是规则重复，长时间观看会暴露周期性。
- 几何和调色耦合在短代码里，改色时容易影响明暗层次。
- 无外部资源和交互，视觉变化主要依赖时间驱动。

## 二次复查记录

这条应放入“极坐标重复与短代码 raymarch”章节。`map` 的核心不是复杂 primitive，而是坐标设计：先交换 y/z，再把 `u.xy` 变成 `atan` 和 `length`，也就是把平面展开为角度和半径。在线性空间里像行列重复的圆角盒，进入极坐标后自然变成螺旋、环带和向心收束。

分段逻辑很紧凑。循环只跑 5 层，用 `round(max(p.y-i,0)/l)*l+i` 选出当前径向行，`p.x *= y` 让角向密度随半径改变，`round(p.x/2pi)` 负责角度重复，`sqrt(y*t*t*2)` 和 `sqrt(y/w)*w` 分别制造旋转推进和内部 z 弯曲。最终 `sdRoundBox` 只是发光段的形状载体。

渲染上它也不是纯硬表面命中。主循环中每一步都会把 `min(s, exp(-s/.08)) * H(...)` 加入颜色，所以 raymarch 同时承担了命中搜索和 glow 积分。教学时可以把它拆成“极坐标网格生成”和“沿 ray 积累发光距离场”两部分，避免读者只看到压缩宏而错过结构。

## 后续复查重点

- 标签建议：极坐标重复、螺旋网格、圆角盒 SDF、发光积分、短代码结构、whirlpool。
- 可补一张从 Cartesian grid 到 polar spiral 的映射图。
- 如果后续做练习，可让读者替换 `sdRoundBox` 为圆柱、线段或文字块观察变化。

## 质量审计记录

审计结论：这篇应归入 polar-coordinate repetition / segmented rounded-box SDF / emissive distance accumulation。它是短代码里非常清楚的“坐标变换先于 primitive”的案例。

教学手册中建议先把 `u.xy = vec2(atan(u.x,u.y), length(u.xy))` 单独画出来：笛卡尔平面被展开成角度和半径后，普通行列重复就会变成旋涡。循环中的 `y = round(max(p.y-i,0.)/l)*l+i` 选择径向行，`p.x *= y` 让角向密度随半径变化，`round(p.x/6.2832)` 做角度周期分段，最后 `sdRoundBox` 只负责把每个分段变成发光块。主循环里的 `c += min(s, exp(-s/.08)) * H(...)` 让 raymarch 同时完成求交和近场 glow 积分。

质量边界：源码未见明确许可证，且几何、调色、glow 和相机写得很压缩。学习书中适合把它拆成“polar transform -> repetition -> rounded box -> emissive accumulation”的练习，而不是直接作为可维护模板。
