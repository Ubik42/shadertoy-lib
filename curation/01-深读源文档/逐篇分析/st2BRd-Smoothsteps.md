# Smoothsteps

```yaml
id: st2BRd
name: Smoothsteps
author: iq
source_url: https://www.shadertoy.com/view/st2BRd
local_folder: assets/love-top-1000/000133-st2BRd-Smoothsteps
thumbnail: assets/love-top-1000/000133-st2BRd-Smoothsteps/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_smoothstep_family_mit_deep
```

## 简介

一个 smoothstep 家族函数的可视化教材 shader。它实现九种过渡函数，并为每种函数显示 smoothstep 曲线、inverse smoothstep、一阶导数和二阶导数。左侧面板展示值域映射和反函数，右侧面板展示速度和曲率变化，让学习者能比较 polynomial、rational、piecewise 和 trigonometric 过渡在端点平滑度、中心斜率和连续性上的差异。

在学习地图里，它应作为“塑形函数与边缘控制”的基础参考。很多高级 shader 的材质边缘、体积淡出、动画曲线和 SDF 软边，最后都会落到这类 0..1 过渡函数的选择。

## 视觉理解

缩略图是一个 3x3 教学图表。每个 smoothstep 变体占两个小面板：左侧画 smoothstep 曲线和 inverse smoothstep，右侧画一阶导数和二阶导数。蓝色、绿色、黄色、红色曲线分别对应 smoothstep、inverse、first derivative、second derivative。整体更像数学/函数图谱，而不是传统视觉特效。

这是非常重要的基础条目。`smoothstep` 在 shader 中无处不在：画边缘、做遮罩、混合材质、控制动画缓入缓出、构造 SDF 软边、做阈值过渡。这个 shader 把九种 smoothstep 家族函数放在同一界面里比较，适合放在“基础塑形函数”章节。

源码带 MIT License，且对应 iq 的 smoothsteps 文章。它可以作为本知识库中少数“理论公式 + 可视化 + 可复用代码”都比较完整的基础教材。

## 代码理解与教学拆解

### 当前代码阅读

核心函数是：

```glsl
vec3 my_smoothstep(float x, int id)
```

返回值 `.x` 是 smoothstep 函数值，`.y` 是 inverse smoothstep，`.z` 是一阶导数。九个 `id` 对应九类曲线：

1. Cubic Polynomial：经典 `x*x*(3-2*x)`。
2. Quartic Polynomial：非对称四次式。
3. Quintic Polynomial：常见 smootherstep，端点更平滑。
4. Quadratic Rational。
5. Cubic Rational。
6. General Rational，带参数 `k`。
7. Piecewise Polynomial。
8. Piecewise Quadratic。
9. Trigonometric：`0.5-0.5*cos(pi*x)`。

这个函数的教学重点是：smoothstep 不是单一公式，而是一类“从 0 到 1、端点可控、导数形状不同”的过渡函数。不同公式在端点速度、中心斜率、对称性、是否有闭式 inverse、二阶导数连续性上都不同。

`mainImage` 先把屏幕分成 3x3：

```glsl
ivec2 id2 = ivec2(p*3.0);
id = id2.y*3 + id2.x;
p = fract(p*3.0);
```

每个格子再分成左右两块。左块 `pa` 画 identity 灰线、smoothstep 蓝线和 inverse 绿线。曲线到像素的距离不是简单 `abs(y-f)`，而是除以 `sqrt(1+df*df)`，等价于按曲线斜率修正的近似法向距离，让不同斜率下线宽更稳定。

右块 `pb` 画导数。`dy1 = f.z` 是一阶导数，缩放后用黄色曲线显示；`dy2` 通过对一阶导数做有限差分得到，用红色曲线显示；代码还算了 `dy3` 来给二阶导数曲线做斜率修正。piecewise 变体在中点有二阶导数不连续，源码用一个小条件隐藏尖锐断点。

因此这不是单纯把公式列出来，而是把函数、逆函数、一阶导数和二阶导数的关系同时可视化。对于 shader 学习，它能解释为什么有些过渡看起来更柔，有些更硬，有些在端点附近更平。

### 教学拆解

建议按六步读：

1. 先读 `my_smoothstep` 的 id 列表。建立九种函数的名字和公式对应关系。
2. 再对比 cubic 与 quintic。理解端点导数和端点平滑度为什么重要。
3. 再读 rational 版本。它们通过分式改变中心斜率和两端压缩感。
4. 再读 inverse smoothstep。很多交互映射和重参数化都需要反函数。
5. 再读导数面板。黄色是一阶导数，说明变化速度；红色是二阶导数，说明加速度/曲率。
6. 最后看线宽计算。按曲线斜率修正距离，是画函数曲线时保持视觉稳定的小技巧。

练习时可以把某个 shader 中的经典 `smoothstep` 换成 quintic、trigonometric 或 rational 版本，观察边缘/动画的手感变化；也可以单独显示导数，理解为什么两个过渡看起来同样从 0 到 1，但运动感不同。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：读 ShaderToy 工程、拆函数与调试。难度 1，定位：教程样本。

学习说明：

一个 smoothstep 家族函数的可视化教材 shader。它实现九种过渡函数，并为每种函数显示 smoothstep 曲线、inverse smoothstep、一阶导数和二阶导数。左侧面板展示值域映射和反函数，右侧面板展示速度和曲率变化，让学习者能比较 polynomial、rational、piecewise 和 trigonometric 过渡在端点平滑度、中心斜率和连续性上的差异。

在学习地图里，它应作为“塑形函数与边缘控制”的基础参考。很多高级 shader 的材质边缘、体积淡出、动画曲线和 SDF 软边，最后都会落到这类 0..1 过渡函数的选择。

学习要点：
- smoothstep 家族可用于遮罩边缘、动画 easing、材质混合和 SDF 软边。
- inverse smoothstep 适合做重参数化，把输出值反推回输入空间。
- 一阶导数描述速度，二阶导数描述曲率，调动画时比只看函数值更可靠。
- 画函数曲线时使用斜率修正距离，可以避免斜率大处线条变粗。

练习方向：
- 第一阶段画函数值曲线。把 cubic、quintic、trigonometric、rational 和 piecewise smoothstep 放在同一图里，先只比较端点贴合、中段斜率、对称性和输出范围。
- 第二阶段画一阶/二阶导数。观察端点速度、中心加速度、曲率连续性和突变点，说明动画手感不能只凭函数值曲线判断。
- 第三阶段做实际替换实验。在 SDF 圆边、两种材质混合、体积淡出和时间 easing 中替换 smoothstep 公式，记录软边宽度、过渡停顿、闪烁和响应速度。
- 第四阶段实现 inverse smoothstep。用输出值反推输入参数，测试滑条映射、颜色校正、基于结果反查阈值和动画时间重参数化；标出哪些变体没有简单闭式反函数。
- 第五阶段复刻斜率修正线宽。画曲线距离时除以 `sqrt(1+df*df)`，比较修正前后斜率大处的线宽、抗锯齿和视觉一致性。
- 第六阶段整理公式卡片。每个 smoothstep 变体记录闭式 inverse、导数连续阶数、中心斜率、端点速度、适合场景和不适合边界。
- 第七阶段建立 shader 反向链接。把后续 SDF 软边、体积雾淡出、材质 mask、UI 动画和镜头转场都链接回这条；它是基础塑形函数工具页。
- 最后保留 MIT 来源，并明确它是理论/工具条目，需要和具体 shader 结合才能看到美术影响。
- 增加交互曲线探针。鼠标在任一小图中移动时显示 x、f(x)、inverse、f'(x)、f''(x)、端点距离和当前函数 id，让函数图谱可被数值阅读。
- 做导数优先选择练习。先只看黄色一阶导数和红色二阶导数，预测边缘/动画手感，再回看蓝色函数值；训练用速度和曲率选择过渡函数。
- 做 inverse 精度测试。对有闭式反函数的变体做 `inv(f(x))-x` 误差曲线，对占位或非闭式变体标注不可直接反查的使用风险。
- 做实际应用四宫格。左上 SDF 软边、右上材质混合、左下动画 easing、右下体积淡出，同步切换九种 smoothstep，直观看到同一函数族如何影响不同场景。
- 前端学习页建议将它做成基础公式库卡片：函数值、inverse、导数、应用预览和许可来源同屏展示，供其他 shader 条目反向链接。

### 学习拆解与前端展示补充

- 推荐学习定位：放在 GLSL 零基础到 shape/mask 之间的公式工具页。学习者应先理解 `mix`、`clamp`、`step`，再用它建立“过渡函数不只是从 0 到 1，而是控制边缘、速度和曲率”的意识。
- 前端分层建议：把界面解释为 3x3 函数家族矩阵，每格再拆成函数/inverse 与一阶/二阶导数两个面板。核心标签应是 shaping function、inverse mapping、derivative reading、curve plotting，而不是普通视觉特效。
- 关键运行展示：增加鼠标探针或静态读数，显示当前 id、x、f(x)、inverse、f'(x)、f''(x)。前端还可以把九种函数同步应用到 SDF 圆边、材质混合、动画 easing 和体积淡出四个小示例。
- 参数实验建议：替换 cubic、quintic、trigonometric、rational、piecewise 公式，记录端点速度、中心斜率、二阶导突变和视觉手感。让学习者先看导数预测动画，再回看函数值验证。
- 前端展示建议：作为基础公式库被其他 shader 反向链接；详情页应突出 MIT、公式卡片、适用场景与不适用边界，避免把它误放成普通 gallery 视觉作品。

## 其他信息

### 可复用技巧

- `smoothstep` 家族可用于遮罩边缘、动画 easing、材质混合和 SDF 软边。
- inverse smoothstep 适合做重参数化，把输出值反推回输入空间。
- 一阶导数描述速度，二阶导数描述曲率，调动画时比只看函数值更可靠。
- 画函数曲线时使用斜率修正距离，可以避免斜率大处线条变粗。
- MIT 许可让这篇成为可复用基础公式库的好来源。

### 局限

- 这是函数图谱，不是最终视觉效果案例，需要结合其它 shader 才能看到实际美术影响。
- 部分 inverse 没有闭式解，源码用 `-1` 占位，不能直接用于所有变体。
- Piecewise 变体在中点可能有导数连续性问题，使用时要根据视觉需求选择。

### 二次复查记录

### 学习定位

这个条目是基础塑形函数章节的索引型教材。它帮助学习者把 `smoothstep` 从“一个 GLSL 内置函数”扩展为“一类 0..1 过渡函数”，并通过导数理解边缘、速度、曲率和手感差异。

### 源码确认

源码为 MIT License。`my_smoothstep(x,id)` 同时返回函数值、反函数和一阶导数，九个 id 覆盖 cubic、quartic、quintic、quadratic/cubic/general rational、piecewise polynomial、piecewise quadratic 和 trigonometric。`mainImage` 把画面切成 3x3，每格左侧画函数和 inverse，右侧用有限差分画一阶、二阶导数，并用斜率修正距离保持曲线线宽稳定。

### 和相邻案例的区别

它和 `Smoothstep Integral` 一起构成时间函数基础，但本条目偏函数族比较，Integral 偏具体运动错误修正。它也应该和 SDF 软边、材质混合、体积淡出条目建立交叉引用，因为这些高级效果本质都在选择合适的 0..1 映射。

### 学习建议

教学时可以要求学习者先只看黄色导数曲线，再猜蓝色曲线的“运动手感”。实践练习是把某个 shader 的 `smoothstep` 换成 trigonometric 或 quintic，比较边缘厚度、动画缓入和高光淡出的变化。

### 质量审计记录

审计结论：这是 MIT 授权的 smoothstep 家族函数图谱和可复用塑形函数教材，应放在 foundation.shaping-2d / shaping functions 核心节点。它不是最终视觉效果，而是后续遮罩、SDF 软边、材质混合和动画 easing 的基础工具。

教学拆解应按“函数值、反函数、导数”三层讲：`my_smoothstep` 把九种 polynomial、rational、piecewise、trigonometric 过渡统一到同一接口；左侧面板比较函数与 inverse，右侧面板比较一阶导数和二阶导数；斜率修正的曲线距离说明画函数图也要考虑线宽稳定。通过导数读曲线，比只看 0..1 输出更能解释边缘硬度、运动速度和曲率手感。

质量边界：它是理论/工具条目，需要和具体 shader 结合才能看到美术影响；部分 inverse 只是占位或非闭式。手册中应把它作为 smoothstep 替换练习的基础，并保留 MIT 来源。
