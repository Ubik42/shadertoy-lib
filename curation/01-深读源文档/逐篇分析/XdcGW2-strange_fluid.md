# strange fluid

```yaml
id: XdcGW2
name: strange fluid
author: capsadmin
source_url: https://www.shadertoy.com/view/XdcGW2
local_folder: assets/love-top-1000/000223-XdcGW2-strange_fluid
render_sample: artifacts/render-samples/XdcGW2-strange_fluid.png
deep_status: reviewed_visual_and_code
```

## 简介

一个反馈采样式“怪流体” shader。它在 buffer 中把上一帧标量值用于偏移采样自身邻域，再加入随机 erosion 和鼠标输入，最终通过颜色映射生成对称、破碎、细胞状的流动纹理。

## 视觉理解

截图是高饱和的反馈流体图案，左右近似对称，中间有红色竖向区域，外侧是青绿、紫和亮绿的块状流域，边缘有白蓝色破碎描边。它不像物理 Navier-Stokes 流体，更像反馈采样和颜色映射造成的奇异细胞/流场。

## 代码理解与教学拆解

### 当前代码阅读

Buffer A 是整个状态模拟。`step_simulation` 读取当前像素值 `val`，先加入随机 erosion，然后把 `val` 当作采样偏移的一部分，去读取周围像素并生成下一帧。具体偏移用 `sin(get_pixel(val,0)-get_pixel(-val,0)+pi)` 等形式构成，所以它是自反馈采样，而不是速度/压力场流体。

Image pass 读取 Buffer A 的标量值并做颜色映射；注释提到有部分代码 taken from `Xsd3DB`。鼠标可绘制扰动，使反馈场从局部输入扩散成复杂彩色边界。

### 教学拆解建议

- 分类上归到 simulation-fluid 的“非物理反馈流体错觉”子类。
- 可补一张状态图：上一帧标量 -> 自身偏移采样 -> erosion/mouse -> 颜色映射。
- 后续若做教学演示，应提供暂停/重置按钮，因为历史帧决定最终图案。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积。难度 3，定位：核心样本。

学习说明：

一个反馈采样式“怪流体” shader。它在 buffer 中把上一帧标量值用于偏移采样自身邻域，再加入随机 erosion 和鼠标输入，最终通过颜色映射生成对称、破碎、细胞状的流动纹理。

学习要点：
- 这篇的“流体感”来自 feedback texture automaton，而不是速度场、压力投影或 Navier-Stokes 方程。
- Buffer A 中的标量值同时充当状态、采样偏移和未来颜色依据；一个通道被反复反馈后就能产生复杂边界。
- 用周围像素差值的 `sin/cos` 构造下一帧采样方向，会把局部状态差异放大成非线性扭曲。
- erosion/random 让反馈系统持续失稳，避免图案很快收敛成静态块状区域。
- 鼠标输入只是局部扰动源，后续扩散和破碎来自历史帧反馈；前端学习时最好提供重置、暂停和单步观察。

练习方向：
- 写一个单通道标量 feedback buffer，让当前 `val` 决定下一帧采样偏移，先只显示灰度状态而不是最终调色。这个案例的所有复杂边界都来自历史帧状态反复回采样；如果灰度状态看不懂，最终彩色图案也只能停留在“好看但不可控”。
- 逐步加入 erosion/random 和鼠标写入扰动，观察局部输入如何在历史反馈中扩散成破碎细胞边界。随机 erosion 让系统持续失稳，鼠标只是局部注入源；真正的扩散、破碎和卷曲来自反馈循环本身。
- 把同一标量场分别映射成灰度、热力图和高饱和颜色，说明“流体感”主要来自非线性反馈和颜色边界，而不是速度/压力求解。颜色映射会极大放大边界观感，容易让人误以为存在物理流体结构。
- 增加暂停、重置和单步推进按钮，训练自己读出历史帧依赖，而不是只看最终漂亮图案。feedback shader 必须能冷启动、暂停和逐帧推进，否则很难判断某个形态来自当前公式还是历史残留。
- 与一个简化 advection 流体并排比较：记录 feedback automaton 可控性弱、视觉强烈、物理意义有限的特点。它能快速做破碎、细胞、黏液和梦幻流动，但没有速度场、压力投影、散度约束和质量守恒。
- 标注源码许可未明且部分代码来自其它 shader；教学中只保留状态图和原创重写思路。它适合做“非物理反馈纹理自动机”教材，不适合作为可直接复用的流体 solver。
- 增加单步记录器。保存冷启动、鼠标注入后 1/8/32/128 帧的灰度状态和最终调色，帮助读者判断图案来自历史积累而不是当前帧公式一次生成。
- 做 displacement field 视图。把 `val` 参与构造的采样偏移画成箭头或 HSV 方向图，显示 `sin/cos` 周围差值如何把局部状态推成非线性流向。
- 建颜色映射对照。灰度、热力图、高饱和 palette 和边缘增强并排显示，说明“流体感”有相当一部分来自边界色彩放大。
- 做稳定性/失稳实验。调 erosion、反馈强度、mouse 注入半径和初始化噪声，记录系统是收敛、爆炸、冻结还是形成细胞流域。
- 前端展示建议：提供 reset/pause/step、state grayscale、offset vector field、palette compare 和 physical-fluid comparison，把它明确标为 feedback automaton。

## 其他信息

### 可复用技巧

- 不需要完整流体方程，自反馈采样也能生成强烈的流动错觉。
- 把当前标量值作为采样偏移，会自然产生非线性扭曲和细胞边界。
- 鼠标输入适合初始化或扰动这类反馈系统。

### 局限

- 源码中未看到明确许可声明，且注释说明部分代码取自另一个 shader。
- 它不应被标为物理流体模拟，更接近 feedback texture automaton。
- 输出高度依赖历史帧，单张截图不是完整行为。

### 二次复查记录

strange fluid 应放在“feedback texture automaton / 非物理流体错觉”的分支。它看起来像流体，但源码没有速度场、散度、压力投影或 Navier-Stokes 求解；整个系统只有 Buffer A 的标量反馈，Image pass 再把标量映射成高饱和颜色。

`step_simulation` 先读取当前像素 `val`，加入随机 erosion，然后把 `val` 作为下一次采样偏移的尺度。偏移本身来自周围像素差值的 `sin/cos`：例如沿 x 方向读 `get_pixel(val,0)` 和 `get_pixel(-val,0)`，再用它们的差构造新采样位置。也就是说，场值既是颜色/密度，又控制下一帧如何扭曲采样自己。

这种方法的教学价值在于说明：很多“流体感”来自反馈、非线性采样和颜色映射，不一定来自物理方程。鼠标输入只是在局部写入扰动，后续复杂边界由反馈自动扩散。复刻时应把它叫作 feedback field 或 texture automaton，避免误导成可控流体模拟。

### 质量审计记录

审计结论：这篇应归入 feedback texture automaton / non-physical fluid illusion。它不是 Navier-Stokes 流体，没有速度场、压力投影或散度约束；流体感来自上一帧标量对自身采样位置的非线性反馈。

教学手册中建议按状态机讲：Buffer A 读取当前像素 `val`，加 erosion/random 与鼠标扰动，然后把 `val` 用作偏移尺度去采样周围像素；`sin/cos(get_pixel(...)-get_pixel(...))` 生成下一帧采样方向，Image pass 只负责把标量映射成高饱和颜色。这个案例适合说明“看起来像流体”有时来自 feedback、延迟和颜色边界，而不是物理解算。

质量边界：源码未见明确许可证，并且 Image pass 明确注明部分光照代码 taken from `https://www.shadertoy.com/view/Xsd3DB`。输出高度依赖历史帧，前端应提供重置/暂停或至少标注 feedback-state shader。
