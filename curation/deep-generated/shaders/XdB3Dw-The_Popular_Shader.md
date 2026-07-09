# The Popular Shader

```yaml
id: XdB3Dw
name: The Popular Shader
author: fizzer
source_url: https://www.shadertoy.com/view/XdB3Dw
local_folder: assets/love-top-1000/000164-XdB3Dw-The_Popular_Shader
render_sample: artifacts/render-samples/XdB3Dw-The_Popular_Shader.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是红橙霓虹格子房间里的行走机器人，带强烈 motion/舞台感和反射地面。它复刻 “The Popular Demo” 的 disco robot 风格。

## 代码理解

单 Image pass。机器人是 SDF 组合：`capsuleDist` 画腿和手臂，`boxDist` 画躯干，`sphereDist` 画头，`smin` 做软连接。`solve` 是二维两段骨骼 IK，给定脚/手目标和两段长度求膝/肘位置。`pyramid`、`circ` 和 `time*wc_scale` 驱动行走周期，生成两条腿和两只手臂的摆动。

`robot(ro,rd)` 设置骨骼点后做 15 步 sphere tracing，返回机器人命中距离。房间不是 SDF，而是解析 ray/box/slab 和 ray/circle 交。`room` 计算当前 ray 命中的墙面、地面或柱体，并用 `squaresTex`、`squaresColours` 生成彩色方格灯墙；还会给反射方向再次采样 room，用于墙面/机器人反光。

`scene` 构建旋转相机和向前滚动的走廊，先求机器人命中，再求房间命中。如果机器人在房间前方，就用机器人法线和反射房间颜色着色；否则直接用房间颜色加二次反射。最后叠加随屏幕位置和时间变化的霓虹光带。主函数设置 bob、scroll、uv，调用 `scene` 后加 vignette。

## 重写简介

一个 demoscene 风格的机器人舞台 shader。它把 IK 行走机器人 SDF、解析 disco 房间、彩色方格纹理和反射组合在单 pass 中，生成高速霓虹走廊。

## 可复用技巧

- 两段 IK 可以很低成本地给 SDF 角色做周期步行动画。
- 场景不必全部 raymarch：角色用 SDF，房间用解析交点，能显著省步数。
- 反射可通过二次调用房间采样近似实现，尤其适合高亮图案环境。

## 局限

- 机器人结构绑定当前骨骼和比例，不是通用角色系统。
- 注释提到 mosaic/faceted 效果因编译成本被禁用，最终版本少了一层原计划细节。

## 二次复查记录

这条应放进“混合渲染管线：SDF 角色、解析房间与 demoscene 动画”章节。机器人由 capsule、box、sphere 和 `smin` 软并集组成，`solve` 负责二维两段 IK，`pyramid` 与 `circ` 提供周期步态信号。它展示了 SDF 并不只能做静态雕塑，也可以承担角色肢体动画。

房间部分故意不用 SDF raymarch。`room` 通过解析 slab、circle/box 交点求墙、地、柱体，再用 `squaresTex` 和 `squaresColours` 生成 disco 方格灯墙。`scene` 先求机器人距离，再求房间命中；如果机器人更近，就用机器人法线和房间反射颜色着色，否则直接渲染房间并追加反射采样。

教学上应突出它的工程取舍：角色是适合 sphere tracing 的软形体，房间是适合解析求交的规则环境，两者在同一个 `scene` 里按距离合成。它比“所有东西都 raymarch”更高效，也更接近 demoscene 里按对象选择最便宜表示法的思路。

## 后续复查重点

- 标签建议：SDF character、two-bone IK、hybrid intersection、disco room、procedural reflection、demoscene robot。
- 手册中建议对比 robot SDF 管线和 room analytic intersection 管线。
- 可补充说明反射是二次房间采样近似，不是完整递归路径追踪。

## 质量审计记录

审计结论：这是一个 demoscene remake 综合案例，源码没有明确统一许可证。它的关键不是单一 SDF 技巧，而是把 SDF 角色、两段 IK、解析房间交点、程序灯墙和反射近似组合在单 pass 中。

教学拆解应突出“按对象选择表示法”：机器人四肢和身体适合 capsule/box/sphere SDF 与 `smin`，房间墙面、地面和柱体适合解析 slab/circle 求交。`solve` 给腿和手臂提供两段 IK，`pyramid/circ` 提供周期步态，`room` 的 `squaresTex/squaresColours` 提供高亮环境让反射成立。

质量边界：机器人不是通用角色系统，反射是二次 room 采样，mosaic/faceted 逻辑在源码中被禁用。手册中应把它作为混合管线与 demoscene 动画案例，不要拆成单纯 raymarch 角色教程。
