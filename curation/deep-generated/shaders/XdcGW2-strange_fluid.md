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
