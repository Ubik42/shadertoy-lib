# Jeweled Vortex

```yaml
id: fdjfDc
name: Jeweled Vortex
author: ChunderFPV
source_url: https://www.shadertoy.com/view/fdjfDc
local_folder: assets/love-top-1000/000172-fdjfDc-Jeweled_Vortex
render_sample: artifacts/render-samples/fdjfDc-Jeweled_Vortex.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑底上的彩色点阵漩涡，蓝色、黄色和绿色亮点沿螺旋线向中心卷入。它像数学函数画出的宝石/珠串 vortex，而不是粒子系统。

## 代码理解

Image pass 加 Common。Common 只是字体工具：从字体 atlas 取字符，鼠标交互时显示数值。Image 主体把鼠标或时间转换成角度 `t`，再通过 `n = sin(t)` 或 `1/sin(t)` 得到指数，`z = clamp(pow(500., n),...)` 得到极端 zoom。屏幕坐标乘 zoom 后转极坐标，核心变量是 `r = exp(log(length(u))/e)`、`sc=ceil(r-i)` 和 `vd=cos((sc*TAU+a)/n)`。

螺旋结构来自“半径的幂变换 + 角度分段 + ceil 轮廓”。`ts = cr+s/n*TAU` 让 segment 随时间反向旋转，颜色由 `vd` 和 `abs(sin(t))` 生成。亮度先用 `sin(ts/2)*cos(ts)` 形成两组螺旋，再用 `pow(abs(sin((r-i)*PI)), abs(e)+5)` 收窄边缘，并用 `min(c, pow(length(u)/z, -1/n))` 做中心梯度。

## 重写简介

一个以复平面/极坐标幂变换为核心的 2D 数学漩涡。它用指数参数控制 zoom 和螺旋密度，结合 ceil 分段、三角调制和颜色映射，生成宝石点阵般的 vortex。

## 可复用技巧

- `exp(log(r)/e)` 比直接 `pow(r,1/e)` 更便于在极端指数下控制。
- `ceil(radius-angle)` 可把连续螺旋切成有节奏的分段珠串。
- 鼠标控制核心指数，再用 Common 字体显示数值，很适合数学 shader 调参。
- 对极端 zoom 要用 `clamp` 限制上下界，避免 NaN/Inf 污染画面。

## 局限

- 数学表达式高度压缩，视觉变化和变量含义不直观。
- 主要是 2D 函数图案，没有空间光照或真实粒子状态。
- 字体显示依赖外部 texture channel，缺失时交互数值不可见。
