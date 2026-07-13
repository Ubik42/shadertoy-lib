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

## 简介

一个 log-polar Truchet 图案练习。作者把随机旋转的 2D tile、黑色描边和多层色相叠加送进极坐标/对数坐标变换，生成像彩色拼块隧道一样向中心卷入的键盘练习 shader。

## 视觉理解

截图是高饱和的万花筒式 Truchet 图案。黄、橙、粉、蓝色块沿着螺旋透视向中心卷入，黑色粗描边把每个 tile 的 L 形、方块和圆角通道分隔开。它看起来像一张不断旋转的键盘练习涂鸦，而不是几何场景或纹理材质。

## 代码理解与教学拆解

### 当前代码阅读

这是单 pass 纯程序 2D shader。`pattern(vec2 p, float sc)` 先把坐标按 tile 分格，用 `hash21(id)` 决定每格是否旋转 90 度、选择哪一种局部拼块，再用 `box` 和 `length` 拼出 Truchet 通道、短杠和小切口。函数返回两个距离：一个用于彩色实体，一个用于略外扩的黑色描边。

主函数把屏幕坐标先整体慢速旋转，再做 `vec2(log(length(uv)), atan(...))` 的 log-polar 变换。这个变换把平面 tile 拉成向中心收束的螺旋隧道。外层循环叠四层不同 scale，每层沿 x 方向随时间偏移，用 `fwidth` 做抗锯齿，并用 `hue` 给不同深度层染色。

### 教学拆解建议

- 标签建议：CC BY-NC-SA、Truchet tile、log-polar、SDF 描边、图案语法、多层缩放。
- 教学中可把 `pattern` 与主函数坐标变换分成两个小节。
- 可与 tunnel shader、kaleidoscope、polar repeat 放在同一坐标变换谱系里。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：空间重复、镜像、折叠与分形距离估计、风格化插画、海报、笔触与非真实感渲染。难度 3，定位：核心样本。

学习说明：

一个 log-polar Truchet 图案练习。作者把随机旋转的 2D tile、黑色描边和多层色相叠加送进极坐标/对数坐标变换，生成像彩色拼块隧道一样向中心卷入的键盘练习 shader。

学习要点：
- `pattern` 在平面 tile 空间里完成局部语法：hash 旋转/选择拼块，再用 box、圆角和切口组合 Truchet 图案。
- 函数分别返回填充距离和黑色描边距离，比直接返回颜色更容易做清晰卡通边界。
- 主函数的 `vec2(log(length(uv)), atan(...))` 把普通平铺图案卷成向中心收束的螺旋隧道。
- 四层不同 scale 与 hue 叠加让同一个 tile grammar 产生纵深和高饱和装饰感。
- `fwidth` 对高对比黑边图案很关键；没有抗锯齿会出现明显闪烁和锯齿。

练习方向：
- 先在平面 tile 空间实现 `pattern`，让填充距离和黑色描边距离分开返回，不直接返回颜色。距离输出能让填充、描边和抗锯齿分别控制，比在局部函数里直接调色更可维护。
- 用 `hash21(id)` 随机旋转/选择 Truchet 拼块，再用 box、圆角和切口组合局部图案语法。局部 tile grammar 决定每个拼块的符号系统，hash 只负责让排列变化，不应破坏图案可读性。
- 用 `fwidth` 分别给填充边和黑色描边抗锯齿，观察高对比边界没有 AA 时的闪烁。Truchet 图案边界密集且对比强，AA 是画面稳定的基本条件。
- 将坐标改成 `vec2(log(length(uv)), atan(...))`，观察普通平铺如何卷成向中心收束的螺旋隧道。log-polar 变换负责全局空间错觉，局部拼块语法本身并不知道它会被卷成隧道。
- 叠加四层不同 scale 与 hue，把“局部 tile grammar”和“全局 log-polar 坐标变换”分开调试。多层 scale/hue 让同一个图案语法出现深度和装饰性，但也会增加 alias 风险。
- 标注源码 CC BY-NC-SA；复用时建议重写局部 Truchet 语法和坐标变换，不直接复制压缩实现。它是 decorative SDF grammar 和 log-polar pattern tunnel 的学习样本。
- 增加 tile grammar lab。单独显示 hash 旋转、拼块类型、填充距离、描边距离、小切口和最终 tile，让读者先在平面空间把图案语言读懂。
- 做 log-polar 网格变形视图。显示原始平铺网格、`log(length)` 轴、`atan` 角度轴和变换后的螺旋隧道，解释全局空间错觉来自坐标而不是 tile 本身。
- 建抗锯齿压力测试。关闭/开启 `fwidth`，在不同 scale、分辨率和运动速度下比较黑边锯齿、闪烁和中心 alias。
- 做多层合成剥离。四个 scale/hue 层分别开关，显示每层深度、颜色和运动偏移，避免把多层装饰误读成复杂几何。
- 前端展示建议：提供平面 tile、log-polar warp、AA compare、layer stack、palette controls 和 CC BY-NC-SA 授权提示。

## 其他信息

### 可复用技巧

- Truchet tile 不必只画弧线；用 SDF box/切口组合也能产生很强的图案语言。
- `log(length)` 加 `atan` 可以把普通平铺图案变成螺旋隧道。
- 对描边和填充分别保留距离值，比直接画颜色更容易做清晰的卡通边界。

### 局限

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 视觉重点是装饰性图案，没有物理光照、材质或空间结构。

### 二次复查记录

这条应放进“Truchet / tile grammar / 坐标变换”的图案章节。`pattern` 先在普通二维平面里完成 tile 语法：按 cell id hash 随机旋转、选择拼块类型，再用 box SDF、abs 外扩和切口组合出 L 形通道、短杠、方块和黑色描边。函数返回两个距离，一个用于填充，一个用于外轮廓，说明复杂图案最好保留结构化距离，而不是直接返回颜色。

主函数的关键是 log-polar 变换。普通 `uv` 先旋转，再变成 `vec2(log(length(uv)), atan(uv.y, uv.x)*6/PI2)`；原本平铺的 tile 因此被卷成向中心收束的螺旋隧道。后面四层 scale 叠加并沿 `uv.x` 随时间漂移，让同一个 tile grammar 产生纵深运动。

这条的教学价值在于把“局部图案设计”和“全局坐标变换”分开。学习者可以先在平面中调清楚 Truchet tile，再套 log-polar 得到完全不同的构图。它也说明 fwidth 抗锯齿对高对比黑边图案很关键。

### 质量审计记录

审计结论：这篇应归入 Truchet tile grammar / log-polar pattern tunnel / CC BY-NC-SA decorative SDF。它不是键盘输入 shader，而是作者用键盘练习写出的高密度图案语法和坐标变换案例。

教学手册中建议分两层讲：`pattern` 在平面 tile 空间里用 `hash21(id)` 随机旋转和选择拼块类型，用 `box`、`length`、`abs(d)-tk` 和切口组合出通道、方块、短杠与黑色描边，并返回填充距离/轮廓距离；主函数再把坐标变成 `vec2(log(length(uv)), atan(uv.y, uv.x)*6.0/PI2)`，把普通平铺图案卷成螺旋隧道。`fwidth` 抗锯齿和四层 scale/hue 叠加是画面清晰的关键。

质量边界：源码明确 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。知识库可学习 tile grammar、SDF 描边和 log-polar 变换，但不应把它当作无约束商用图案模板。
