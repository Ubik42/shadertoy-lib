# The Inversion Machine

```yaml
id: 4dsGD7
name: The Inversion Machine
author: Kali
source_url: https://www.shadertoy.com/view/4dsGD7
local_folder: assets/love-top-1000/000227-4dsGD7-The_Inversion_Machine
render_sample: artifacts/render-samples/4dsGD7-The_Inversion_Machine.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑白灰的机械隧道，前景横穿一根粗暗杆，中心像一台环状机器向远处重复嵌套。画面有扫描线和胶片噪声，整体像早期 demoscene/工业科幻短片。

## 代码理解

`de` 直接体现标题里的 inversion。它先计算 `dotp=dot(p,p)`，再做 `p = p/dotp*scale`，把空间按半径平方反演，然后对坐标加时间相位并取 `sin`。距离由 `length(p.yz)-width`、`length(p.xz)-width`、`length(p.xy)-width` 和 `length(p*p*p)-width*.3` 的 min 组成，形成三轴管状/环状结构。

`raymarch` 只 march 到较短距离，但会累积 `st += max(0., .04-d)` 作为靠近结构的发光/雾量。背景、随机闪烁、扫描线和开场淡入都在同一函数里完成。Sound pass 也用一个小型“fractal sound”循环生成噪声、脉冲和启动声，说明它是音画一体的机器片段。

## 重写简介

一个带程序化声音的空间反演机器 shader。它用 `p/dot(p,p)` 反演坐标，再用正弦和三轴管状距离场生成递归机械隧道，配合短距离发光累积、随机扫描线和 fractal sound 做成黑白工业科幻片段。

## 可复用技巧

- 空间反演加三轴管距离能用很少代码制造深层机械隧道。
- 靠近距离场时累积一个 glow 标量，可以让非命中区域也有体积亮度。
- 随机扫描线和开场淡入适合强化复古机器感。
- 声音 pass 可复用同一分形/随机思想，让视觉主题和音色一致。

## 局限

- 源码中未看到明确许可声明。
- 黑白扫描线是风格选择，不代表材质真实。
- 分类时应标为 inversion fractal / industrial tunnel / shader sound。

## 二次复查记录

The Inversion Machine 是“空间反演 + 工业隧道 + 程序声音”的音画一体 shader。它的视觉结构非常少，但 `p/dot(p,p)` 反演会把近处/远处空间互换，配合三轴管状距离场得到递归机器腔体。教学时应放在 inversion fractal / shader sound，而不是普通 SDF tunnel。

`de` 是标题的核心。它先计算 `dotp=dot(p,p)`，再把 `p` 变为 `p/dotp*scale`，这是球面反演：靠近原点的点会被推到远处，远处会压回内部。随后 `p=sin(p+vec3(...))` 把反演空间周期化，距离取三组 `length(p.yz/xz/xy)-width` 的 min，再加 `length(p*p*p)-width*.3` 作为更尖锐的内部结构。最后乘 `dotp/scale` 把距离尺度拉回原空间。

`raymarch` 只推进到 `totdist>2`，但每步累积 `st += max(0., .04-d)`。这让没有真正命中的近距离区域也会产生 glow/雾感。命中时用 `normal` 和 `light` 计算灰阶 diffuse/specular；未命中时使用背景 radial glow。随机变量 `ra/rab/rac/ral` 控制噪声、扫描线、闪烁和早期淡入，`clamp(60.-iTime,0.,1.)` 让作品本身像一个有限时长的机器片段。

Sound pass 使用同一类分形/随机思路：`x=1.3/abs(x)-1.` 迭代 23 次得到尖锐混沌信号，再叠加左右声道随机噪声、指数衰减 pulse、启动噪声和 60 秒衰减。它不是从视觉 pass 采样声音，而是在声音 pass 中重新生成同主题的机械噪声。前端如果只播放图像会丢失一部分作品设计。

## 后续复查重点

- 教学书中在“程序声音 shader”章节记录它的 image/sound 双 pass 结构。
- 可补空间反演公式 `p / dot(p,p)` 对形体尺度的直观解释。
- 前端标签建议补 inversion-fractal、industrial-tunnel、distance-glow-accumulation、shader-sound-pass。
## 质量审计记录

审计结论：这篇应归入 inversion fractal tunnel / shader sound pass。它是音画一体的小型工业机器片段，视觉核心是 `p/dot(p,p)` 空间反演，声音核心是独立 sound pass 中的 fractal noise。

教学手册中建议把 image 与 sound 分别讲：Image 的 `de` 用 `dotp=dot(p,p)`、`p=p/dotp*scale` 做球面反演，再用 `sin(p+...)` 周期化空间，三轴管距离和 `length(p*p*p)` 生成机器腔体；`raymarch` 只追到短距离，但用 `st+=max(0,.04-d)` 累积靠近距离场的 glow，叠加扫描线、随机闪烁和 60 秒淡出。Sound pass 的 `mainSound` 通过 `x=1.3/abs(x)-1` 迭代、随机噪声、pulse 和启动噪声构造同主题机械声。

质量边界：源码未见明确许可证。前端如果只展示画面会漏掉作品设计的一半，应在运行能力里标为 image+sound；教学书中把它放到程序声音章节。
