# Mandelbrot - distance

```yaml
id: lsX3W4
name: Mandelbrot - distance
author: iq
source_url: https://www.shadertoy.com/view/lsX3W4
local_folder: assets/love-top-1000/000186-lsX3W4-Mandelbrot_-_distance
render_sample: artifacts/render-samples/lsX3W4-Mandelbrot_-_distance.png
deep_status: reviewed_visual_and_code
```

## 简介

一个 Mandelbrot distance estimation 示例。它在迭代复数轨道的同时传播导数，逃逸后用 `|z|/|z'| * log|z|` 估算到集合边界的距离，并以连续灰阶显示边界细节。

## 视觉理解

截图是黑白 Mandelbrot 距离场。集合内部是白色实心区域，外部用灰阶距离衰减显示边界附近的枝状细节，黑色细丝围绕主 cardioid 和小圆泡展开。

这不是普通 iteration count 彩色图，而是 distance estimation 可视化，因此边界外侧有连续距离灰度。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，无外部资源。`distanceToMandelbrot` 迭代 `z = z*z + c`，同时维护导数 `dz`，最多 300 次。逃逸后使用公式 `0.5*sqrt(dot(z,z)/dot(dz,dz))*log(dot(z,z))` 估算点到 Mandelbrot 集合的距离。

`mainImage` 将像素映射到复平面，调用距离估计后用灰度曲线可视化。源码注释直接指出它来自 IQ 的 distance fractals 思路。

### 教学拆解建议

- 标签建议：Mandelbrot、distance estimation、复导数、Hubbard-Douady potential、分形距离场、版权受限学习材料。
- 手册中应给出复数形式和 vec2 GLSL 形式的对应关系。
- 可与 iteration count 彩色 Mandelbrot 对比，说明连续距离为何更适合几何化处理。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：2D 形状函数、mask 与抗锯齿。难度 3，定位：教程样本。

学习说明：

一个 Mandelbrot distance estimation 示例。它在迭代复数轨道的同时传播导数，逃逸后用 `|z|/|z'| * log|z|` 估算到集合边界的距离，并以连续灰阶显示边界细节。

学习要点：
- 这篇是 Mandelbrot distance estimation 的数学入口，不是 escape-time 彩色调色案例。
- `z = z*z + c` 迭代的同时必须传播复导数 `dz = 2*z*dz + 1`，否则无法估计连续边界距离。
- 逃逸后的 `0.5*sqrt(dot(z,z)/dot(dz,dz))*log(dot(z,z))` 对应 `|z| log|z| / |z'|`，要把公式和 GLSL `vec2` 形式对照读。
- `zoo = pow(0.5, 13*tz)` 是动态缩放，`4*d/zoo` 把距离重新归一到屏幕尺度，灰阶才不会随 zoom 失去意义。
- 连续距离比迭代次数更适合做抗锯齿、等距线、轮廓外发光和后续 SDF 混合。
- 源码许可受限，知识库应把它作为公式讲解和链接样本，而不是可复用代码片段。

练习方向：
- 第一阶段实现普通 escape-count Mandelbrot，确认复数乘法、逃逸半径、最大迭代次数和内部点判断。彩色 iteration count 只作为对照，它不是本条的最终学习目标。
- 第二阶段加入 `dz = 2*z*dz + 1` 递推，把 `z` 长度、`dz` 长度和逃逸时刻分别输出成灰度图。值迭代描述轨道位置，导数迭代描述局部变化率，两者共同决定 distance estimation。
- 第三阶段把复数公式和 GLSL `vec2` 写成同一张对照表：`z = z*z + c`、`dz = 2*z*dz + 1`、`|z| log|z| / |z'|`。先用数学符号理解，再看 shader 表达式，避免只背公式。
- 第四阶段实现 `0.5*sqrt(dot(z,z)/dot(dz,dz))*log(dot(z,z))` 距离公式，并与 escape count 并排显示。观察边界外侧连续灰阶如何替代离散色带，同时标出集合内部不能直接用这个逃逸距离。
- 第五阶段加入 zoom 归一化，测试远近尺度下同一距离阈值的线宽是否稳定。把未归一化和 `4*d/zoo` 归一化的轮廓线并排显示，理解屏幕尺度在分形 DE 可视化中的作用。
- 第六阶段用距离场做抗锯齿轮廓线、等距线和外发光三种小效果，比较它们和普通迭代色带的目标差异。距离场更适合几何边界表达，iteration count 更适合轨道层次调色。
- 第七阶段做数值稳定性实验：调逃逸半径、最大迭代、极近 zoom 和距离阈值，记录边界噪声、过暗区域和线宽跳动。分形 DE 的视觉质量很依赖尺度归一和迭代预算。
- 第八阶段保留源码强限制说明：这篇只讲复导数传播和 DE 公式，只链接来源与未修改截图定位，不把源码纳入可复用片段、训练材料或项目模板。

### 学习拆解与前端展示补充

- 这篇应作为“分形距离估计公式可视化”来展示，而不是普通 Mandelbrot 彩色图。前端要让用户同时看到 escape count、`|z|`、`|dz|`、distance estimate 和最终灰阶，才能理解连续距离和离散迭代次数的区别。
- 最关键的教学点是复导数传播。建议做一张“数学公式/GLSL vec2 写法”对照卡：`z = z*z + c`、`dz = 2*z*dz + 1`、`0.5*sqrt(dot(z,z)/dot(dz,dz))*log(dot(z,z))` 分三行显示，并在鼠标悬停时高亮代码变量。
- zoom 归一化也要单独讲。前端可以提供未归一化距离、`4*d/zoo` 归一化距离和最终线宽三种显示，让用户看到为什么同一个阈值在不同缩放层级下会变粗或变细。
- 它适合和 escape-time Mandelbrot 并排对照：左边是彩色迭代色带，右边是连续距离灰阶、等距线、外发光和抗锯齿轮廓。这个对照能把“分形图案”和“可几何化的距离场”区分开。
- 前端展示建议：做成“2D 分形距离估计实验台”，提供公式对照、复导数调试、escape count/distance 双视图、zoom 归一化开关、等距线/外发光演示，并标注源码受限，只用于公式学习和链接定位。

## 其他信息

### 可复用技巧

- 分形距离估计要同时迭代值和导数，不能只保留 escape iteration。
- 连续距离场适合做抗锯齿、轮廓、阴影和后续 SDF 混合。
- 黑白距离图比彩色 iteration 更适合解释公式。
- 该条目可作为 2D fractal distance field 的基础模板。

### 局限

- 只处理 Mandelbrot，Julia 或其他复映射要重写导数递推。
- 高迭代数在深 zoom 时仍有性能和精度压力。
- 权利标记含再分发限制，训练/公开数据集应过滤。

### 二次复查记录

这条应作为“2D 分形 distance estimation”基础案例。它和常见 escape-time Mandelbrot 的区别在于同时传播复导数 `dz`：每次 `z = z^2 + c` 前后都维护 `dz = 2*z*dz + 1`。当轨道逃逸后，用 `|z|*log|z|/|z'|` 估算当前复平面点到集合边界的距离。

`mainImage` 还包含一个随时间变化的 zoom：`zoo = pow(0.5, 13*tz)` 把屏幕尺度压到局部细节，再用 `4*d/zoo` 把距离按当前缩放归一化。这样灰阶不是单纯迭代次数，而是尺度相关的连续边界距离，适合做抗锯齿轮廓、外发光、等距线或后续 SDF 混合。

教学时应把公式和代码逐行对应，否则读者容易把 `dz` 当成普通变量。源码版权限制明确，适合链接和公式讲解，不适合作为可复制训练素材。它可以作为后续 Mandelbox、Julia、Kleinian 等 distance estimator 的数学入口。

### 质量审计记录

审计结论：这篇应归入 restricted-source 2D fractal distance estimation / Mandelbrot derivative propagation / continuous distance-field teaching reference。它是分形 DE 的基础数学入口，不是普通 escape-time 着色。

教学手册中建议把复数公式和 GLSL 同步讲：`z = z*z + c` 的同时维护 `dz = 2*z*dz + 1`，逃逸后用 `0.5*sqrt(dot(z,z)/dot(dz,dz))*log(dot(z,z))` 估计到集合边界的距离。`mainImage` 的 `zoo = pow(0.5, 13*tz)` 是动态缩放，`4*d/zoo` 把距离按当前尺度归一化，因此灰阶代表连续几何距离，而不是迭代次数。

质量边界：源码头部是 IQ 的严格限制授权，禁止托管、分发、项目使用、NFT 和神经网络训练。知识库中只做公式讲解、链接和未修改截图定位；不要把代码放入可复用片段或训练材料。
