# Pretty Hip

```yaml
id: XsBfRW
name: Pretty Hip
author: Hadyn
source_url: https://www.shadertoy.com/view/XsBfRW
local_folder: assets/love-top-1000/000199-XsBfRW-Pretty_Hip
render_sample: artifacts/render-samples/XsBfRW-Pretty_Hip.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是蓝白色的 2D 几何图案，中心最亮，外侧有重复菱形和方框层层扩散。画面像动效背景、音乐视觉元素或 CineShader 风格片头，不涉及 3D 光照。

## 代码理解

代码非常短。它把屏幕坐标按宽度归一化，绕中心旋转 45 度，再放大成 10x10 方格。`fract(pos)` 得到每个格子内坐标，`dist` 表示到最近格子边界的距离，`squareDist` 表示当前格子中心到整体中心的距离。

时间项 `edge = fract((iTime - squareDist*0.5)*0.25)*2` 让波从中心向外或从外向内推进。`value = fract(dist*2.0)` 形成方框线，再用 `step` 和 `smoothstep` 让不同距离的方框翻转明暗。最终在白色和浅蓝之间 mix，并把 alpha 设为 value 的一部分。

## 重写简介

一个极简 2D 菱形方格动效。它把屏幕旋转成 45 度网格，用格内边界距离生成方框线，再按每个格子到中心的距离延迟时间相位，形成蓝白菱形波纹向外扩散的图案。

## 可复用技巧

- `fract` 方格坐标加中心距离相位，能快速做可循环的网格波纹。
- 把正方形网格整体旋转 45 度，就能获得更强的图形设计感。
- 纯 2D 图案适合作为背景、mask、转场或视觉节拍素材。

## 局限

- 技术结构很单一，主要价值在图案构成和简洁性。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

## 二次复查记录

这条应放在“极简 2D 网格节拍图案”的入门位置。它没有复杂噪声或材质，主要展示如何用很少代码把 `fract` 网格、45 度旋转和中心距离相位组合成节奏图形。屏幕先按宽度归一化，再整体旋转 45 度，普通方格因此变成菱形阵列，设计感立刻增强。

图案线条来自 `dist = 2*min(rep.x,1-rep.x,rep.y,1-rep.y)`，这是 cell 内到最近边界的归一化距离；`fract(dist*2.0)` 把边界距离变成重复方框线。`squareDist` 是当前 cell 中心到整体中心的距离，进入 `edge = 2*fract(((iTime-squareDist*0.5)*0.5)*0.5)` 后，每个 cell 的明暗翻转有中心向外传播的延迟。

教学价值在于它非常适合做 UI 背景、节拍 mask、转场底纹。学习者能看到：纯 2D 坐标变换、cell 内距离和 per-cell phase 就足以产生可循环动效，不必上 raymarch。

## 后续复查重点

- 标签建议：2D 网格、菱形图案、fract cell、中心相位、循环动效、UI 背景。
- 教学中可作为 `fract/floor` 网格章节的简短练习。
- 可与 Overly satisfying、Truchet、isoline 图案放在同一 2D pattern 路径。

## 质量审计记录

审计结论：这篇应归入 minimal 2D fract-grid rhythm pattern / rotated cell distance / UI-background exercise。它的价值在极简坐标构成，不是复杂图形系统。

教学手册中建议把它作为 `fract/floor` 网格练习：屏幕坐标按宽度归一化后旋转 45 度，`pos=10*uv` 进入方格空间；`fract(pos)` 得到 cell 内坐标，`dist=2*min(...)` 表示到最近格子边界的距离，`fract(dist*2)` 生成重复方框线；`squareDist` 用 cell 中心到整体中心的距离给时间相位加延迟，让明暗翻转从中心向外传播。最终只在白色和浅蓝之间混合，并用 alpha 输出可叠加的图形层。

质量边界：源码未见明确许可证。它是纯 2D pattern，适合 UI 背景、转场、mask 和节拍练习；学习书中应放在 shaping/coordinates 基础路径，而不是当作 shader 场景或材质案例。
