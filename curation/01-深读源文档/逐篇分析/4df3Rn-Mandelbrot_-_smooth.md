# Mandelbrot - smooth

```yaml
id: 4df3Rn
name: Mandelbrot - smooth
author: iq
source_url: https://www.shadertoy.com/view/4df3Rn
local_folder: assets/love-top-1000/000141-4df3Rn-Mandelbrot_-_smooth
thumbnail: assets/love-top-1000/000141-4df3Rn-Mandelbrot_-_smooth/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_mandelbrot_smooth_iteration_deep
```

## 简介

一个用于讲解 Mandelbrot 平滑迭代计数的基础 shader。它先用 cardioid/bulb 测试跳过必然在集合内部的像素，再执行复数二次迭代判断逃逸；普通模式用整数迭代次数着色，平滑模式用逃逸半径修正出连续迭代值，并通过时间在两者之间切换。画面中的蓝色连续外场和发光边界展示了平滑着色如何减少 banding。

在学习地图里，它是“分形为什么需要平滑着色”的标准入口。读完它以后，再看 Mandelbox、Kali set、IFS 或三维 fractal raymarch，会更容易理解“迭代次数不是只能当离散整数使用”。

## 视觉理解

缩略图是经典 Mandelbrot 集：主体区域为纯黑色，外部是蓝色渐变势场，边界周围有细密的白蓝发光枝状结构。黑色大 cardioid、圆形 bulb 和不断重复的小型分形结构都很清楚，说明它不是随意的抽象噪声，而是标准复平面迭代图。

这个 shader 的重点不是“画出 Mandelbrot”本身，而是比较普通迭代计数着色和平滑迭代计数着色。普通迭代计数会形成明显色带，因为每个像素只得到整数迭代次数；平滑计数把逃逸时的半径也纳入计算，让颜色在相邻迭代层之间连续过渡。缩略图里蓝色外场的柔和梯度和边界附近的细节正是这一点的视觉结果。

它适合放在“分形迭代基础”章节。学习者可以通过它理解三个基础问题：如何从屏幕坐标映射到复平面，如何判断点是否逃逸，如何把逃逸过程转成连续颜色。

## 代码理解与教学拆解

### 当前代码阅读

源码是单 Image pass。开头有作者的教育用途限制说明，并给出 smooth iteration count 的文章链接。核心函数 `mandelbrot(c)` 接收复平面坐标 `c`，返回一个用于着色的迭代值。

函数先做两个快速内部测试：

- `256.0*c2*c2 - 96.0*c2 + 32.0*c.x - 3.0 < 0.0` 跳过主 cardioid 内部。
- `16.0*(c2+2.0*c.x+1.0) - 1.0 < 0.0` 跳过 period-2 bulb 内部。

这些点确定不会逃逸，所以直接返回 0，节省最多 512 次迭代。这个优化对 Mandelbrot 很典型：黑色集合内部区域很大，如果每个内部像素都跑满迭代，会浪费大量时间。

正式迭代是标准公式：

```glsl
z = vec2(z.x*z.x - z.y*z.y, 2.0*z.x*z.y) + c;
```

这里用 `vec2` 表示复数，`z.x*z.x - z.y*z.y` 是实部，`2*z.x*z.y` 是虚部。逃逸阈值使用 `B=256`，当 `dot(z,z) > B*B` 时停止。若跑满 512 次仍未逃逸，就认为在集合内部并返回 0。

普通着色会直接使用整数 `n`。平滑着色使用：

```glsl
float sn = n - log2(log2(dot(z,z))) + 4.0;
```

直观理解是：同样在第 n 次逃逸的像素，逃逸半径更大说明它其实“逃得更快”，应该在颜色上更接近前一个层级；逃逸半径更小则更接近后一个层级。`log(log(|z|))` 把这个连续信息补回整数迭代之间。

`al = smoothstep(-0.1, 0.0, sin(0.5*6.2831*iTime))` 会随时间在普通 `n` 和平滑 `sn` 之间切换。这个设计让作品本身成为对照实验：同一套 fractal，整数计数时会出现硬 band，平滑计数时颜色过渡更连续。

`mainImage` 负责相机和颜色。`zoo = pow(0.62 + 0.38*cos(.07*time), 8.0)` 让画面在某个区域做周期性缩放；中心点固定在 `vec2(-.745,.186)` 附近，这是 Mandelbrot 常用的细节区域。颜色使用 cosine palette：

```glsl
0.5 + 0.5*cos(3.0 + l*0.15 + vec3(0.0,0.6,1.0))
```

`AA=2` 时会做 2x2 超采样，并给每个子样本一个很小的时间偏移，减少边界闪烁和走样。

### 教学拆解

建议按五步读：

1. 先读屏幕坐标到 `c` 的映射。理解缩放、旋转和中心点如何决定观察的复平面区域。
2. 再读内部跳过测试。它们不改变图像，只减少对黑色内部区域的无效迭代。
3. 再读 `z = z*z + c`。这是所有 Mandelbrot 变体的核心递推。
4. 再比较 `n` 和 `sn`。这是本 shader 的重点：整数逃逸层和平滑逃逸层的视觉差别。
5. 最后读 cosine palette 和 AA。颜色和抗锯齿让数学结果变成可读图像。

练习时可以把 `return mix(n, sn, al)` 改成只返回 `n`，观察色带；再只返回 `sn`，观察平滑边界；最后改变中心点和 zoom，寻找新的细节区域。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：2D 形状函数、mask 与抗锯齿、Bloom、景深、运动模糊、色调映射与风格化后期。难度 2，定位：教程样本。

学习说明：

一个用于讲解 Mandelbrot 平滑迭代计数的基础 shader。它先用 cardioid/bulb 测试跳过必然在集合内部的像素，再执行复数二次迭代判断逃逸；普通模式用整数迭代次数着色，平滑模式用逃逸半径修正出连续迭代值，并通过时间在两者之间切换。画面中的蓝色连续外场和发光边界展示了平滑着色如何减少 banding。

在学习地图里，它是“分形为什么需要平滑着色”的标准入口。读完它以后，再看 Mandelbox、Kali set、IFS 或三维 fractal raymarch，会更容易理解“迭代次数不是只能当离散整数使用”。

学习要点：
- 这篇是二维 escape-time 分形入门，不是 3D distance estimator；学习顺序应是复平面映射、内部快速测试、`z=z*z+c` 迭代、逃逸着色。
- cardioid 和 period-2 bulb 测试能提前排除大量确定在集合内的黑色区域，避免这些像素跑满 512 次。
- 普通 `n` 是整数逃逸层，会产生色带；`sn = n - log2(log2(dot(z,z))) + 4.0` 用逃逸半径修正出连续迭代值。
- `al` 随时间在整数计数和平滑计数之间切换，让同一画面直接对比 banding 和 smooth coloring。
- cosine palette 和 2x2 AA 负责把连续标量稳定显示出来；它们改善可读性，但不改变 Mandelbrot 集的数学边界。

练习方向：
- 写一个最小 Mandelbrot：屏幕坐标映射到复平面，执行 `z=z*z+c`、逃逸半径判断和整数 `n` 着色，先故意保留明显色带。这个阶段要让离散迭代层级清楚可见，后面才能理解平滑计数解决了什么。
- 加入 cardioid/bulb 快速测试，统计开启前后集合内部像素的平均迭代次数和性能变化，确认优化不改变黑色集合边界。内部快速测试只跳过确定不会逃逸的区域，不应改变分形边界或外部着色结果。
- 分别输出整数 `n`、平滑计数 `sn`、二者差值三张图，再做时间切换对比色带和平滑过渡，理解 smooth coloring 的视觉收益。平滑计数用逃逸时的半径继续估计“跨过整数层级后的连续位置”，它改善颜色带，不改变集合数学边界。
- 改变 center/zoom、最大迭代数和逃逸半径，记录平滑计数在深 zoom 边界处的稳定性、闪烁和浮点精度问题。深 zoom 时坐标精度和迭代上限都会影响细节，平滑公式也会暴露数值范围问题。
- 重写一个自有实现用于教程，保留机制说明和受限源码边界；再加入 cosine palette 与 2x2 AA，形成可公开的基础分形教学版本。这个条目应作为 escape-time fractal 的入口，再连接到 Mandelbox、IFS 和三维分形 raymarch。
- 增加 escape radius 对照。固定位置和迭代数，改变逃逸半径和公式中的 log 修正项，观察平滑色带是否保持连续，帮助理解平滑计数依赖逃逸时的半径信息。
- 做 palette 独立练习。用同一个 smooth iteration 值分别接灰度、cosine palette、周期色带和等值线，说明分形数值场和艺术调色应分开看。
- 做交互学习控件。暴露 center、zoom、maxIter、smooth 开关和 AA 开关，作为所有 escape-time 分形章节的基础调试面板。

- 增加复平面映射面板。显示屏幕 UV、center、zoom、复数 `c`、当前观察窗口、maxIter 和逃逸半径，作为 escape-time 分形基础控件。
- 做内部快速测试可视化。分别显示 cardioid、period-2 bulb、跳过区域、未跳过迭代区域和开启前后平均迭代次数，说明优化不改边界。
- 建整数/平滑计数对照。输出 `n`、`sn`、差值、色带图、平滑图、时间 mix 和 escape radius 对 `log(log(|z|))` 修正的影响。
- 做 palette/AA 独立调试。比较灰度、cosine palette、等值线、2x2 AA 开关、深 zoom 精度问题和边界闪烁。
- 前端展示建议：提供 complex-plane navigator、cardioid/bulb skip overlay、integer-vs-smooth count slider、palette/AA controls、escape-radius experiment、restricted-education-source badge 和“二维 escape-time 入门非 3D 分形 DE”提示。

## 其他信息

### 可复用技巧

- Mandelbrot 内部可以先做 cardioid/bulb 快速测试，避免内部像素跑满迭代。
- 平滑迭代计数能把离散 escape time 转成连续颜色参数。
- cosine palette 很适合分形，因为它能把一个标量连续映射成周期色带。
- 低倍超采样对分形边界特别有效，边界细节密集时比单点采样稳定。

### 局限

- 作者源码声明为教育用途限制，不能当作可自由复用的商业/非商业代码素材。
- 这是 2D Mandelbrot 讲解案例，不涉及距离估计、orbit trap 或 3D fractal raymarch。
- 平滑计数改善的是外部逃逸颜色，不会改变集合本身的数学边界。

### 二次复查记录

这条是“分形迭代如何变成连续颜色”的基础课程样本。`mandelbrot(c)` 先做 cardioid 和 period-2 bulb 内部快速测试，跳过确定不会逃逸的大量黑色区域；正式递推是标准 `z = z*z + c`，最多 512 次，逃逸半径阈值为 256。这里已经能讲清 Mandelbrot 的三件事：复平面映射、逃逸判断、内部优化。

重点在 smooth iteration count。普通迭代次数 `n` 是整数，会产生明显色带；`sn = n - log2(log2(dot(z,z))) + 4.0` 用逃逸时的半径修正整数层级，让颜色在相邻逃逸层之间连续。`al` 随时间在 `n` 与 `sn` 之间切换，让作品本身成为“色带 vs 平滑”的对照实验。cosine palette 和 2x2 AA 则负责把连续标量变成可读图像。

教学手册里应把它放在二维分形第一课或第二课：先看离散 escape time，再看平滑逃逸值。它不是 Mandelbulb、distance estimator 或 orbit trap，不该和 3D 分形 raymarch 混为一类。源码有教育用途限制，只能作为机制分析和链接参考；若要做可复用 Mandelbrot 教程，应重写自有实现。

### 质量审计记录

审计结论：这是二维 Mandelbrot 平滑迭代计数的基础教学样本，源码有作者教育用途限制。它应放在 fractal iteration / escape-time 着色入门节点，而不是 3D fractal、distance estimator 或 orbit-trap 分支。

教学拆解应按数学流程讲：屏幕坐标映射到复平面 `c`，cardioid 和 period-2 bulb 测试提前排除集合内部点，标准 `z = z*z + c` 判断逃逸；普通 `n` 给出整数层级，`sn = n - log2(log2(dot(z,z))) + 4.0` 用逃逸半径修正出连续迭代值；`al` 让画面在普通计数和平滑计数之间切换，cosine palette 和 2x2 AA 则负责把连续标量变成稳定颜色。

质量边界：它解释的是平滑 escape-time 着色，不解释 Mandelbrot 全部高级技法。手册中应明确：平滑计数改善颜色 banding，不改变分形集合边界；可复用教程需要重写自有实现。
