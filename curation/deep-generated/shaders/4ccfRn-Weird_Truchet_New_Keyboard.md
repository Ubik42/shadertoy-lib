# Weird Truchet | New Keyboard

```yaml
id: 4ccfRn
name: Weird Truchet | New Keyboard
author: byt3_m3chanic
source_url: https://www.shadertoy.com/view/4ccfRn
local_folder: assets/love-top-1000/000213-4ccfRn-Weird_Truchet_New_Keyboard
render_sample: artifacts/render-samples/4ccfRn-Weird_Truchet_New_Keyboard.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是高饱和的万花筒式 Truchet 图案。黄、橙、粉、蓝色块沿着螺旋透视向中心卷入，黑色粗描边把每个 tile 的 L 形、方块和圆角通道分隔开。它看起来像一张不断旋转的键盘练习涂鸦，而不是几何场景或纹理材质。

## 代码理解

这是单 pass 纯程序 2D shader。`pattern(vec2 p, float sc)` 先把坐标按 tile 分格，用 `hash21(id)` 决定每格是否旋转 90 度、选择哪一种局部拼块，再用 `box` 和 `length` 拼出 Truchet 通道、短杠和小切口。函数返回两个距离：一个用于彩色实体，一个用于略外扩的黑色描边。

主函数把屏幕坐标先整体慢速旋转，再做 `vec2(log(length(uv)), atan(...))` 的 log-polar 变换。这个变换把平面 tile 拉成向中心收束的螺旋隧道。外层循环叠四层不同 scale，每层沿 x 方向随时间偏移，用 `fwidth` 做抗锯齿，并用 `hue` 给不同深度层染色。

## 重写简介

一个 log-polar Truchet 图案练习。作者把随机旋转的 2D tile、黑色描边和多层色相叠加送进极坐标/对数坐标变换，生成像彩色拼块隧道一样向中心卷入的键盘练习 shader。

## 可复用技巧

- Truchet tile 不必只画弧线；用 SDF box/切口组合也能产生很强的图案语言。
- `log(length)` 加 `atan` 可以把普通平铺图案变成螺旋隧道。
- 对描边和填充分别保留距离值，比直接画颜色更容易做清晰的卡通边界。

## 局限

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 视觉重点是装饰性图案，没有物理光照、材质或空间结构。

## 二次复查记录

这条应放进“Truchet / tile grammar / 坐标变换”的图案章节。`pattern` 先在普通二维平面里完成 tile 语法：按 cell id hash 随机旋转、选择拼块类型，再用 box SDF、abs 外扩和切口组合出 L 形通道、短杠、方块和黑色描边。函数返回两个距离，一个用于填充，一个用于外轮廓，说明复杂图案最好保留结构化距离，而不是直接返回颜色。

主函数的关键是 log-polar 变换。普通 `uv` 先旋转，再变成 `vec2(log(length(uv)), atan(uv.y, uv.x)*6/PI2)`；原本平铺的 tile 因此被卷成向中心收束的螺旋隧道。后面四层 scale 叠加并沿 `uv.x` 随时间漂移，让同一个 tile grammar 产生纵深运动。

这条的教学价值在于把“局部图案设计”和“全局坐标变换”分开。学习者可以先在平面中调清楚 Truchet tile，再套 log-polar 得到完全不同的构图。它也说明 fwidth 抗锯齿对高对比黑边图案很关键。

## 后续复查重点

- 标签建议：CC BY-NC-SA、Truchet tile、log-polar、SDF 描边、图案语法、多层缩放。
- 教学中可把 `pattern` 与主函数坐标变换分成两个小节。
- 可与 tunnel shader、kaleidoscope、polar repeat 放在同一坐标变换谱系里。

## 质量审计记录

审计结论：这篇应归入 Truchet tile grammar / log-polar pattern tunnel / CC BY-NC-SA decorative SDF。它不是键盘输入 shader，而是作者用键盘练习写出的高密度图案语法和坐标变换案例。

教学手册中建议分两层讲：`pattern` 在平面 tile 空间里用 `hash21(id)` 随机旋转和选择拼块类型，用 `box`、`length`、`abs(d)-tk` 和切口组合出通道、方块、短杠与黑色描边，并返回填充距离/轮廓距离；主函数再把坐标变成 `vec2(log(length(uv)), atan(uv.y, uv.x)*6.0/PI2)`，把普通平铺图案卷成螺旋隧道。`fwidth` 抗锯齿和四层 scale/hue 叠加是画面清晰的关键。

质量边界：源码明确 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。知识库可学习 tile grammar、SDF 描边和 log-polar 变换，但不应把它当作无约束商用图案模板。
