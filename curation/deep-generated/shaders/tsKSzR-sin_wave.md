# sin_wave

```yaml
id: tsKSzR
name: sin_wave
author: skaplun
source_url: https://www.shadertoy.com/view/tsKSzR
local_folder: assets/love-top-1000/000162-tsKSzR-sin_wave
render_sample: artifacts/render-samples/tsKSzR-sin_wave.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑底白线的正弦波高度场。多条沿深度方向重复的线段组成一个起伏曲面，像用切片线框观察一张随时间摆动的波面。

## 代码理解

两 pass，但 Common 主要是共享结构体和相机工具：`rayDirection`、`viewMatrix`、`calcLookAtMatrix` 负责从相机位置和目标点生成射线。

Image pass 的核心是 `heightAtPos(p)`。它先计算 `p.x + sin(p.z*.5+iTime)*3`，并 clamp 到 `[-PI, PI]`，再取 cos 映射到 0..1，随后 `pow(abs(val),4)` 强化峰谷，最后乘以 `sin(p.z*.5+iTime)*3` 得到沿 z 方向变化的高度。

`world(p)` 把这个高度函数转成距离场式的线框切片。它设定 z 方向 spacing 为 `.2`，通过 `mod(mp.z, spacing)-spacing*.5` 取得当前切片内偏移 `v`，再用两次 `opSubtraction` 把一个薄 z 条带和高度面组合起来，留下接近波面高度的细线。

`march` 最多 128 步，每步前进 `hit*.25`，阈值 `.001`。因为距离场不是严格 SDF，步长保守缩小。`color` 根据当前位置 y 与 `heightAtPos(pos)-.05` 的距离给白色，离波面越近越亮。

相机从 `(0,10,10)` 看向原点，输出没有复杂光照、材质或后处理，重点是把一个简单高度函数展示成可读的线框波面。

## 重写简介

一个黑白正弦高度场切片 shader。它用随 z 和时间变化的高度函数定义波面，再用周期 z 条带只保留细线，raymarch 出线框式波浪。

## 可复用技巧

- 高度函数可以通过薄切片距离场转成 3D 线框，适合做教学和可视化。
- 非严格 SDF 的场景可以用小于 1 的步长系数保守 march。
- 单色线框不需要复杂光照，距离到目标曲面本身就能作为亮度。

## 局限

- 视觉表达很克制，几乎没有材质和阴影信息。
- `world` 不是精确距离场，步数和步长对稳定性比较敏感。

## 二次复查记录

这条应放进“函数可视化：高度场、薄切片和保守 raymarch”章节。它的核心不是材质或光照，而是把 `heightAtPos(p)` 定义的正弦高度函数变成可观察的三维线框。`p.x` 与随 z/time 变化的相位一起进入 cos，再通过 `pow(abs(val),4)` 强化峰谷。

`world(p)` 用 z 方向 `spacing=.2` 的周期条带切片高度面：`mod(mp.z, spacing)-spacing*.5` 得到当前条带偏移，两个 `opSubtraction` 把高度面和薄 z 线段相交，只留下贴近波面的白线。因为这个场不是严格 SDF，`march` 每步只走 `hit*.25`，用保守步长换稳定性。

教学上它适合做“如何把数学函数变成空间可视化”的简单案例。Common 中的 `rayDirection/viewMatrix/calcLookAtMatrix` 给出标准相机工具，Image pass 则几乎只保留高度函数、切片和亮度判断，方便学习者专注于场函数本身。

## 后续复查重点

- 标签建议：function visualization、height field、wire slice、conservative raymarch、sine wave、minimal shading。
- 手册中建议逐步展示“连续高度面”和“z 切片线框”的差别。
- 可标注“非严格 SDF”，说明为什么步长系数小于 1。

## 质量审计记录

审计结论：这是一个数学函数可视化教程型 shader，源码没有明确统一许可证。它的价值是把简单正弦高度函数转成三维线框切片，适合放在 heightfield/tracing 入门前置位置。

教学拆解应先单独绘制 `heightAtPos` 的连续曲面，再讲 `world` 如何用 z 方向周期薄条带与高度面相交，留下线框。`march` 使用 `hit*.25` 是因为该场不是严格 SDF，保守步进比速度更重要。

质量边界：几乎没有材质、阴影或场景叙事，重点是可视化方法。手册中应把 Common 的相机工具作为附带知识，不要让读者误以为它是复杂 raymarch 场景。
