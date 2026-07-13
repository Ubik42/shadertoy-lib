# Planetary gears

```yaml
id: MsGczV
name: Planetary gears
author: AntoineC
source_url: https://www.shadertoy.com/view/MsGczV
local_folder: assets/love-top-1000/000150-MsGczV-Planetary_gears
thumbnail: assets/love-top-1000/000150-MsGczV-Planetary_gears/thumbnail.jpg
render_sample: artifacts/render-samples/MsGczV-Planetary_gears.png
deep_status: reviewed_visual_and_code
```

## 简介

Planetary gears 是一个 2D 程序齿轮动画。它用极坐标 sine 周期函数生成齿形，用数值梯度把隐式函数转成边界距离，再用 smoothstep 抗锯齿绘制多个旋转齿轮。它适合作为机械图案、SVG-like shader shape 和 polar SDF 的参考。

## 视觉理解

本地截图显示为一个金色 2D 行星齿轮机构：外圈大齿轮包住 8 个内齿轮，齿轮之间用深浅金色和软阴影分层，背景纯黑。它不是太空/行星视觉，而是一个 polar distance field 风格的机械图案动画。

这个 shader 应归入 patterns-geometry、shader-fundamentals、visual-composition。它适合学习如何用极坐标函数和距离估计绘制规则机械轮廓，以及如何用 back-to-front 顺序叠加多个 2D 形状。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，无外部输入。源码定义 `Gear` 结构，包含时间、齿轮半径、齿高、齿圆润度、齿数、内/外边界半径和颜色。

`GearFunction` 是核心形状函数：先把点转成极坐标 `r` 和 `a`，再用 `sin(g.t + g.teethCount*a)` 生成周期齿形，通过 logistic 形式压缩成较圆润的齿顶/齿根。`gearR` 和 `diskR` 的大小关系决定这是外齿轮还是内边界。`GearDe` 对 `GearFunction` 做数值梯度，使用 `f/|grad(f)|` 得到更稳定的边界距离估计。

`GearShadow` 用偏移后的半径距离生成软阴影，`DrawGear` 用 `smoothstep(eps,-eps, GearDe(...))` 把距离转成覆盖率，再把当前颜色和齿轮颜色混合。`mainImage` 先画 8 个围绕中心旋转的内齿轮，再画外圈齿轮，形成行星齿轮结构。

### 教学拆解建议

- 补一节“隐式函数、距离估计、抗锯齿覆盖率”的小教程。
- 对比 polar gear、regular polygon、flower/rose curve 的共同写法。
- 标注它是视觉啮合，不是严格机械运动约束。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：空间重复、镜像、折叠与分形距离估计。难度 2，定位：教程样本。

学习说明：

Planetary gears 是一个 2D 程序齿轮动画。它用极坐标 sine 周期函数生成齿形，用数值梯度把隐式函数转成边界距离，再用 smoothstep 抗锯齿绘制多个旋转齿轮。它适合作为机械图案、SVG-like shader shape 和 polar SDF 的参考。

学习要点：
- 规则齿形可以用 sin(teethCount*angle + time) 在极坐标里生成。
- logistic 压缩能把正弦齿形变成更接近机械齿轮的平顶/圆角轮廓。
- 对任意隐式函数做数值梯度，可用 f/|grad(f)| 得到可抗锯齿的距离估计。
- 2D shape shader 可以先画内层对象，再画外层对象，用顺序解决遮挡。

练习方向：
- 先在极坐标中画 `sin(teethCount*angle+time)`，观察齿数如何决定角向周期、转速和相位。齿轮轮廓来自角度周期函数，不需要逐个建模齿；齿数越多，角向频率越高。
- 用 logistic/压缩函数把正弦齿形变成更硬的齿顶和齿根，再和普通花瓣曲线对照。原始正弦更像花朵，压缩后平顶和圆角更接近机械齿形，这是从装饰曲线到机械图案的关键。
- 写一个非严格 `GearFunction` 内外判定，再用数值梯度近似 `f/|grad(f)|` 得到可绘制距离。很多 2D 隐式函数不是严格 SDF，但通过梯度归一化可以得到足够用于抗锯齿的距离估计。
- 用 `smoothstep(eps,-eps,d)` 做边缘覆盖率，改变 `eps=2/iResolution.y` 观察分辨率稳定性。边缘宽度应与像素尺度相关，固定世界宽度会在不同分辨率下变粗或闪烁。
- 先画内层小齿轮，再画外圈齿轮和阴影，理解 2D back-to-front 顺序如何替代真实深度。这个案例没有真正的深度缓冲，遮挡关系靠绘制顺序和 alpha 合成组织。
- 标注齿轮啮合是视觉近似，不是严格机械约束；数值梯度增加函数调用次数，复杂图案要关注性能和授权来源。它适合学习 polar implicit shape 和 AA，不是机械仿真。
- 增加相位关系练习：固定中心齿轮、外圈齿轮和小齿轮三者的角速度，分别做“视觉咬合正确”“相位错开”“完全独立旋转”三版。这样能明确它目前是图案动画，若要接近机械运动需要额外约束相邻齿的相位。
- 扫描数值梯度 epsilon：过大会把细齿抹平，过小会放大浮点噪声。把 epsilon、齿数、齿高和屏幕分辨率放进表格，记录哪些组合能保持稳定边缘。
- 给前端做参数面板草案：齿数、齿高、圆角压缩、内外半径、阴影偏移、绘制顺序和相位速度都应能调。这个 shader 很适合变成“极坐标形状函数实验台”。

### 学习拆解与前端展示补充

- 推荐学习定位：这是 2D 隐式图形的优秀小课，适合放在“坐标变换、形状函数、抗锯齿”之后，用来连接数学曲线和可控 UI 图案。
- 关键理解点：齿轮不是逐齿建模，而是在极坐标角度上施加周期函数；`GearFunction` 给内外判定，`GearDe` 再用局部梯度把它转成可绘制边界距离。
- 参数实验价值：齿数、齿高、齿顶压缩、内外半径和相位速度都很直观，适合前端做实时滑条，让用户看到公式参数如何变成机械图形语言。
- 易混点说明：它的齿轮啮合是视觉动画，不是物理机械约束；教学页可以用“相位正确 / 相位错开 / 独立旋转”三种状态帮助区分。
- 前端展示建议：做成“极坐标齿轮实验台”，左侧 shader 预览，右侧显示极坐标函数、距离估计、抗锯齿覆盖率和参数滑条。

## 其他信息

### 可复用技巧

- 规则齿形可以用 `sin(teethCount*angle + time)` 在极坐标里生成。
- logistic 压缩能把正弦齿形变成更接近机械齿轮的平顶/圆角轮廓。
- 对任意隐式函数做数值梯度，可用 `f/|grad(f)|` 得到可抗锯齿的距离估计。
- 2D shape shader 可以先画内层对象，再画外层对象，用顺序解决遮挡。
- 用 `eps = 2.0/iResolution.y` 把边缘宽度绑定到像素尺寸，能保持分辨率稳定。

### 局限

- 齿轮啮合是视觉近似，不是严格机械约束或物理模拟。
- 使用数值梯度会增加函数调用次数，复杂图案中要留意性能。
- 没有明确源码许可证标记，作为改写参考时应保留来源链接并避免直接复制完整函数。
- 本条目已完成源码和本地截图复核。

### 复核证据

- 本地截图：`artifacts/render-samples/MsGczV-Planetary_gears.png`
- 本地源码：`assets/love-top-1000/000150-MsGczV-Planetary_gears/image.glsl`
- Pass：single image pass，无外部输入。

### 二次复查记录

这篇应放在“2D 隐式形状/极坐标机械图案”的教学路径。它不是物理齿轮模拟，而是用极坐标角度 `a` 和半径 `r` 构造齿形边界。`GearFunction` 里 `sin(teethCount*a + t)` 生成齿周期，再用 logistic 压缩把正弦波变成更硬的齿顶/齿根；这比直接画三角齿更平滑，也更适合抗锯齿。

教学重点是从隐式函数到可绘制距离的转换。`GearFunction` 本身不是严格 SDF，只是一个边界函数；`GearDe` 通过数值梯度近似 `f/|grad(f)|`，把它转成可用于 `smoothstep` 的边界距离。这个技巧很通用：当你能写出“内外判定函数”但没有解析 SDF 时，可以用局部梯度得到屏幕空间稳定边缘。

它还适合讲 2D 遮挡顺序。多个内齿轮先画，再画外圈，阴影和颜色通过 back-to-front 的顺序叠加完成，而不是建立真实层级深度。对 UI、机械图标、程序 SVG 风格图形来说，这种组织方式比 3D 建模更直接。

### 质量审计记录

审计结论：这是 2D 极坐标隐式齿轮与距离估计案例，源码没有明确统一许可证。它应放在 shaping/2D implicit shape 章节，用来讲从内外函数到抗锯齿覆盖率的转换。

教学拆解应先讲 `GearFunction`：极坐标角度乘齿数得到周期齿形，logistic 压缩让正弦齿更像机械齿顶/齿根。再讲 `GearDe` 通过数值梯度近似 `f/|grad(f)|`，把非严格 SDF 转成可给 `smoothstep` 使用的边界距离。

质量边界：齿轮啮合是视觉动画，不是机械约束；数值梯度增加采样成本。手册中应把它作为“隐式函数 -> 距离估计 -> 像素稳定边缘”的教程。
