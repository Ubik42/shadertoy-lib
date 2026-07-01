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
