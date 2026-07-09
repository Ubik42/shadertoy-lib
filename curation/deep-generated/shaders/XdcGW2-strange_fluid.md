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

## 视觉判断

截图是高饱和的反馈流体图案，左右近似对称，中间有红色竖向区域，外侧是青绿、紫和亮绿的块状流域，边缘有白蓝色破碎描边。它不像物理 Navier-Stokes 流体，更像反馈采样和颜色映射造成的奇异细胞/流场。

## 代码理解

Buffer A 是整个状态模拟。`step_simulation` 读取当前像素值 `val`，先加入随机 erosion，然后把 `val` 当作采样偏移的一部分，去读取周围像素并生成下一帧。具体偏移用 `sin(get_pixel(val,0)-get_pixel(-val,0)+pi)` 等形式构成，所以它是自反馈采样，而不是速度/压力场流体。

Image pass 读取 Buffer A 的标量值并做颜色映射；注释提到有部分代码 taken from `Xsd3DB`。鼠标可绘制扰动，使反馈场从局部输入扩散成复杂彩色边界。

## 重写简介

一个反馈采样式“怪流体” shader。它在 buffer 中把上一帧标量值用于偏移采样自身邻域，再加入随机 erosion 和鼠标输入，最终通过颜色映射生成对称、破碎、细胞状的流动纹理。

## 可复用技巧

- 不需要完整流体方程，自反馈采样也能生成强烈的流动错觉。
- 把当前标量值作为采样偏移，会自然产生非线性扭曲和细胞边界。
- 鼠标输入适合初始化或扰动这类反馈系统。

## 局限

- 源码中未看到明确许可声明，且注释说明部分代码取自另一个 shader。
- 它不应被标为物理流体模拟，更接近 feedback texture automaton。
- 输出高度依赖历史帧，单张截图不是完整行为。

## 二次复查记录

strange fluid 应放在“feedback texture automaton / 非物理流体错觉”的分支。它看起来像流体，但源码没有速度场、散度、压力投影或 Navier-Stokes 求解；整个系统只有 Buffer A 的标量反馈，Image pass 再把标量映射成高饱和颜色。

`step_simulation` 先读取当前像素 `val`，加入随机 erosion，然后把 `val` 作为下一次采样偏移的尺度。偏移本身来自周围像素差值的 `sin/cos`：例如沿 x 方向读 `get_pixel(val,0)` 和 `get_pixel(-val,0)`，再用它们的差构造新采样位置。也就是说，场值既是颜色/密度，又控制下一帧如何扭曲采样自己。

这种方法的教学价值在于说明：很多“流体感”来自反馈、非线性采样和颜色映射，不一定来自物理方程。鼠标输入只是在局部写入扰动，后续复杂边界由反馈自动扩散。复刻时应把它叫作 feedback field 或 texture automaton，避免误导成可控流体模拟。

## 后续复查重点

- 分类上归到 simulation-fluid 的“非物理反馈流体错觉”子类。
- 可补一张状态图：上一帧标量 -> 自身偏移采样 -> erosion/mouse -> 颜色映射。
- 后续若做教学演示，应提供暂停/重置按钮，因为历史帧决定最终图案。

## 质量审计记录

审计结论：这篇应归入 feedback texture automaton / non-physical fluid illusion。它不是 Navier-Stokes 流体，没有速度场、压力投影或散度约束；流体感来自上一帧标量对自身采样位置的非线性反馈。

教学手册中建议按状态机讲：Buffer A 读取当前像素 `val`，加 erosion/random 与鼠标扰动，然后把 `val` 用作偏移尺度去采样周围像素；`sin/cos(get_pixel(...)-get_pixel(...))` 生成下一帧采样方向，Image pass 只负责把标量映射成高饱和颜色。这个案例适合说明“看起来像流体”有时来自 feedback、延迟和颜色边界，而不是物理解算。

质量边界：源码未见明确许可证，并且 Image pass 明确注明部分光照代码 taken from `https://www.shadertoy.com/view/Xsd3DB`。输出高度依赖历史帧，前端应提供重置/暂停或至少标注 feedback-state shader。
