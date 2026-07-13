# Noise animation - Flow

```yaml
id: MdlXRS
name: Noise animation - Flow
author: nimitz
source_url: https://www.shadertoy.com/view/MdlXRS
local_folder: assets/love-top-1000/000225-MdlXRS-Noise_animation_-_Flow
render_sample: artifacts/render-samples/MdlXRS-Noise_animation_-_Flow.png
deep_status: reviewed_visual_and_code
```

## 简介

一个归一化向量场驱动的 flow-noise 螺旋火焰 shader。它用简单 grid 场生成旋转位移，让多层噪声形成强烈漩涡，再叠加对数螺旋遮罩得到明亮的火焰曲线。

## 视觉理解

截图是暗红熔岩噪声背景上叠加一条明亮黄色螺旋曲线，中心向外卷出 S 形。相比 Lava 版本，这个更强调旋涡和曲线结构。

## 代码理解与教学拆解

### 当前代码阅读

这个版本同样是 flow noise，但它用 `grid(p)=sin(p.x)*cos(p.y)` 构造一个简单二维向量场，而不是用噪声梯度。`flow` 里把两个 grid 采样组成向量 `gr`，然后做 `normalize(gr)*0.4`，注释也提醒 normalization 会制造 swirls，但不总是适合所有噪声。这个归一化方向场再经过旋转矩阵和多 octave 累加，得到强旋转流动。

`spiral` 使用 `log(r)` 和角度 `atan` 构造对数螺旋遮罩，主函数把 flow 结果乘以 `(6.-spiral(p,3.))`，因此画面中出现明亮的螺旋火线。它和 `lslXRS` 属同一系列：一个偏标准梯度平流，一个偏归一化向量场旋涡。

### 教学拆解建议

- 教学书中建立 nimitz flow-noise 小节，对照 gradient advection、normalized grid swirl、spiral mask 三个要素。
- 可补参数对照表：Lava 的 `.77` 平流强度 vs Flow 的 `.5` 和 normalize。
- 前端标签建议补 flow-noise-series、normalized-vector-field、spiral-mask、cc-by-nc-sa。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：火焰、极光、闪电、等离子与能量线、2D 形状函数、mask 与抗锯齿。难度 3，定位：教程样本。

学习说明：

一个归一化向量场驱动的 flow-noise 螺旋火焰 shader。它用简单 grid 场生成旋转位移，让多层噪声形成强烈漩涡，再叠加对数螺旋遮罩得到明亮的火焰曲线。

学习要点：
- 归一化位移向量会强化旋涡方向，但也可能牺牲噪声自然性。
- 对数螺旋遮罩可以把普通流动纹理变成明确的图形主题。
- 与 Lava 版本对照时，可以学习 flow noise 中“梯度场”和“归一化 grid 场”的差异。
- 使用同一调色公式可以让一组噪声实验形成系列感。
- 这篇偏“图形化旋涡”，Lava 偏“熔岩材质”；两者应作为同一 flow-noise 技法组学习。
- `normalize(gr)` 是有意的风格化选择，不是所有 flow noise 都该归一化。

练习方向：
- 先写 `grid(p)=sin(p.x)*cos(p.y)`，用两次采样组成二维方向场并可视化；方向用 hue，幅度用亮度，先看控制场本身。
- 比较 `gr` 原始幅度和 `normalize(gr)` 后的方向场，观察旋涡感、细节自然性和幅度信息丢失；`normalize(gr)` 是风格化选择，不是通用 flow noise 规则。
- 在多 octave flow 中使用 `p/bp` 双坐标，并把 `mix(bp,p,.5)` 做成可调参数；记录混合比例如何影响纹理被方向场拖拽的程度。
- 实现 `spiral(p,k)`：用 `log(r)` 和 `atan` 构造对数螺旋遮罩；单独显示 spiral distance，再和流动噪声相乘形成亮火线。
- 把同一红橙倒数调色分别应用到 Lava 的梯度平流和本篇的 normalized grid swirl，做成对照页；一个偏材质，一个偏图形化旋涡。
- 做一组无螺旋遮罩、弱螺旋、强螺旋版本，观察几何主题如何把普通 flow texture 变成明确图案。
- 在系列页中标注 CC BY-NC-SA 和技法差异：这篇是 2D 图形化旋涡，不是体积火焰、真实流体或粒子系统。
- 学习结论写成“噪声纹理 + 方向场 + 几何遮罩 + 统一调色”的四段式，而不是只归为火焰颜色。
- 画方向场流线图：用短线或粒子点显示 normalized grid field 的局部方向，再叠加最终火焰纹理。这样能说明旋涡不是由颜色公式产生，而是由坐标被方向场持续拖拽产生。
- 做 `bp` 与 `p` 双坐标调试：分别输出基础坐标、被 flow 后的坐标、`mix(bp,p,ratio)` 后坐标和最终采样点。flow noise 的关键是坐标演化，不只是噪声函数本身。
- 建立参数矩阵：normalize 开关、flow 强度、octave 数、`mix` 比例、螺旋强度和调色曝光分别变化，记录旋涡感、自然性、图形主题和过曝。这个系列很适合用表格讲“参数决定气质”。
- 与真实流体模拟和 feedback advection 对照：本篇没有速度场状态、压力投影或跨帧输运，只是每帧程序化坐标扭曲。优点是稳定便宜，缺点是没有真实涡量历史。
- 前端可把 Lava、Flow 和其它 nimitz noise animation 做成系列页，并提供同一参数名的对照滑块。学习者能看到“同一框架换位移场/遮罩”带来的风格差异。

### 学习拆解与前端展示补充

- 这篇应作为 nimitz flow-noise 系列的“normalized grid swirl + spiral mask”分支。前端要和 Lava 同屏对照，而不是单独归成火焰纹理。
- 方向场必须可视化：`grid(p)`、原始 `gr` 幅度、`normalize(gr)` 后方向、局部流线和最终被拖拽的采样坐标。旋涡感来自坐标流动，不是调色公式。
- 双坐标 `bp/p` 要拆出来：基础坐标、flow 后坐标、`mix(bp,p,ratio)` 后坐标、每个 octave 的贡献都应显示，帮助用户理解 flow noise 的坐标演化。
- 参数矩阵建议包含 normalize 开关、flow 强度、octave 数、`mix` 比例、螺旋强度、曝光。每一项都影响“自然湍流 vs 图形化旋涡”的气质。
- 前端展示建议：做成“Flow Noise 系列实验台”，包含 Lava/Flow 对照、normalized grid field 流线、双坐标调试、对数螺旋 mask、参数矩阵和 CC BY-NC-SA 授权提示。

## 其他信息

### 可复用技巧

- 归一化位移向量会强化旋涡方向，但也可能牺牲噪声自然性。
- 对数螺旋遮罩可以把普通流动纹理变成明确的图形主题。
- 与 Lava 版本对照时，可以学习 flow noise 中“梯度场”和“归一化 grid 场”的差异。
- 使用同一调色公式可以让一组噪声实验形成系列感。

### 局限

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 这是 2D 程序纹理，不是体积火焰。
- 后续分类应与 `lslXRS` 合并到 nimitz flow-noise animation 系列。

### 二次复查记录

Noise animation - Flow 是 nimitz flow-noise 系列里偏“旋涡图形化”的版本。它和 Lava 使用相近的 ridged fBm 与红橙倒数调色，但位移场不是噪声梯度，而是 `grid(p)=sin(p.x)*cos(p.y)` 组成的简单方向场，并且主动 `normalize(gr)` 来强化 swirl。教学时应和 Lava 成对讲：同一 flow-noise 框架如何因为位移场选择而变成不同气质。

`flow` 中每个 octave 都先让基础坐标 `bp += time*1.5`，再构造 `gr = vec2(grid(p*3.-time*2.), grid(p*3.+4.-time*2.))*0.4`。这两个 grid 采样相当于一个人造二维向量场，`normalize(gr)*0.4` 会把方向信息保留、幅度统一，导致纹理更容易形成卷涡而不是自然湍流。随后 `gr` 还会被位置和时间驱动的旋转矩阵扭转。

噪声本体仍来自 `texture(iChannel0, x*.01).x`，每层用 `sin(noise(p)*8.)*.5+.5` 变成 ridged 亮暗，再按 `1/z` 累加。`p = mix(bp,p,.5)` 比 Lava 的 0.77 更弱，说明这个版本虽然有强方向场，但每层会更快回到基础坐标，避免完全失控。尺度上 `p *= 2.5` 和矩阵 `m2` 让细节持续旋转放大。

主函数额外加入 `spiral(p,3.)`：用 `log(r)` 和 `atan` 构造对数螺旋距离，再乘到 `rz` 上，形成画面中明亮的螺旋火线。独特亮点是“把无主题的 flow noise 变成明确图形主体”。源码为 CC BY-NC-SA 3.0，教学书应把它归入 animated procedural texture 而不是 3D fire。

### 质量审计记录

审计结论：这篇应归入 nimitz flow-noise series / normalized vector-field swirl / spiral mask。它和 Lava 是同一系列，但通过归一化 grid 向量场和对数螺旋遮罩，把普通流动纹理变成强主题图形。

教学手册中建议和 Lava 做参数对照：本篇 `grid(p)=sin(p.x)*cos(p.y)` 产生人造方向场，`normalize(gr)*0.4` 牺牲幅度信息以强化旋涡；`p=mix(bp,p,.5)` 比 Lava 的 `.77` 更弱，避免方向场完全拖垮纹理；`spiral` 用 `log(r)` 与 `atan` 构造对数螺旋距离，最终 `rz *= (6.-spiral(p,3.))*.9` 叠出亮火线。它是“把程序纹理加一个几何主题”的好例子。

质量边界：源码为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。前端应与 Lava 合并到 flow-noise 教学组，并标注 normalized vector field 不是通用最佳做法，而是偏视觉化的选择。
