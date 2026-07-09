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

## 二次复查记录

这条应放进“极坐标幂变换与数学图案调参”章节。核心参数 `t` 可由鼠标角度或极慢时间驱动，随后通过 `n = sin(t)` 或 `1./sin(t)` 得到指数，`z = clamp(pow(500., n), 1e-16, 1e18)` 控制极端 zoom。这里必须强调 clamp 的工程价值，否则极端指数很容易把画面推到 NaN/Inf。

漩涡结构来自三个步骤：屏幕坐标乘 zoom 后转极坐标，半径使用 `exp(log(length(u))/e)` 做幂变换，`sc = ceil(r-i)` 把连续半径和角度切成离散轮廓。`vd = cos((sc*TAU+a)/n)` 控制折叠明暗和颜色，`ts = cr + pow(sc+i,2.)/n*TAU` 让分段随时间反向旋转。

Common tab 的字体不是装饰。鼠标按下时用 `digit(iChannel0, uv-m, n, .2, 4., 4.)` 把当前指数显示在画面上，这对数学 shader 调参很重要。手册中可以把它作为“数学可视化最好显示当前关键参数”的小技巧。

## 后续复查重点

- 标签建议：极坐标、幂变换、ceil segmentation、数学漩涡、参数显示、字体 atlas。
- 手册中应把短公式展开成 `t -> n/e/z -> polar -> ceil contour -> color` 流程。
- 可与粒子 vortex 区分：本条没有粒子状态，全部是解析 2D 函数图案。

## 质量审计记录

审计结论：这条应归入“极坐标幂变换数学图案”，而不是粒子漩涡或流体。所有珠串、折叠和 vortex 都来自解析函数，没有粒子状态、历史 buffer 或物理模拟。

教学拆解建议把参数链画清楚：鼠标或极慢时间得到 `t`，`n = sin(t)` 或 `1/sin(t)` 控制指数，`z = clamp(pow(500., n), 1e-16, 1e18)` 控制 zoom，屏幕坐标乘 z 后转极坐标，再用 `exp(log(length(u))/e)` 做半径幂变换。`ceil(r-i)` 是把连续螺旋切成珠串/分段轮廓的关键。

Common 的字体工具要作为“数学 shader 调参 UI”记录。鼠标按下时 `digit(iChannel0, uv-m, n, .2, 4., 4.)` 会显示当前指数，依赖字体 atlas 纹理；核心漩涡不依赖该显示，但没有字体资源时交互数值会缺失。源码里也有 Windows 数字取整相关注释，说明数学可视化常会碰到平台浮点细节。

质量边界：描述写明 segmentation 代码来自另一个 shader，Common 字体也引用外部字体代码；没有明确统一许可证。知识库应保留来源链，前端应把它标为 Common + Image + texture 的案例，而不是单纯无资源 Image pass。
