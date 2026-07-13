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

## 简介

一个以复平面/极坐标幂变换为核心的 2D 数学漩涡。它用指数参数控制 zoom 和螺旋密度，结合 ceil 分段、三角调制和颜色映射，生成宝石点阵般的 vortex。

## 视觉理解

截图是黑底上的彩色点阵漩涡，蓝色、黄色和绿色亮点沿螺旋线向中心卷入。它像数学函数画出的宝石/珠串 vortex，而不是粒子系统。

## 代码理解与教学拆解

### 当前代码阅读

Image pass 加 Common。Common 只是字体工具：从字体 atlas 取字符，鼠标交互时显示数值。Image 主体把鼠标或时间转换成角度 `t`，再通过 `n = sin(t)` 或 `1/sin(t)` 得到指数，`z = clamp(pow(500., n),...)` 得到极端 zoom。屏幕坐标乘 zoom 后转极坐标，核心变量是 `r = exp(log(length(u))/e)`、`sc=ceil(r-i)` 和 `vd=cos((sc*TAU+a)/n)`。

螺旋结构来自“半径的幂变换 + 角度分段 + ceil 轮廓”。`ts = cr+s/n*TAU` 让 segment 随时间反向旋转，颜色由 `vd` 和 `abs(sin(t))` 生成。亮度先用 `sin(ts/2)*cos(ts)` 形成两组螺旋，再用 `pow(abs(sin((r-i)*PI)), abs(e)+5)` 收窄边缘，并用 `min(c, pow(length(u)/z, -1/n))` 做中心梯度。

### 教学拆解建议

- 标签建议：极坐标、幂变换、ceil segmentation、数学漩涡、参数显示、字体 atlas。
- 手册中应把短公式展开成 `t -> n/e/z -> polar -> ceil contour -> color` 流程。
- 可与粒子 vortex 区分：本条没有粒子状态，全部是解析 2D 函数图案。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：坐标系统、时间驱动与调色、Shader 内应用、小游戏、GUI 与文字系统。难度 3，定位：核心样本。

学习说明：

一个以复平面/极坐标幂变换为核心的 2D 数学漩涡。它用指数参数控制 zoom 和螺旋密度，结合 ceil 分段、三角调制和颜色映射，生成宝石点阵般的 vortex。

学习要点：
- `exp(log(r)/e)` 比直接 `pow(r,1/e)` 更便于在极端指数下控制，也让半径幂变换的数学含义更清楚。
- `ceil(radius-angle)` 可把连续螺旋切成有节奏的分段珠串，这是“宝石点阵”读感的关键。
- 鼠标控制核心指数，再用 Common 字体显示数值，很适合数学 shader 调参和记录 preset。
- 对极端 zoom 要用 `clamp` 限制上下界，避免 NaN/Inf 污染画面。
- 它没有粒子状态；所有 vortex、珠串和颜色都来自解析极坐标函数。

练习方向：
- 第一阶段把屏幕坐标转成 `angle` 和 `radius`。用色相显示角度、亮度显示半径，并标出中心、角度跳变线和半径范围，先建立极坐标空间的调试视图。
- 第二阶段实现 `exp(log(r)/e)` 半径幂变换。分别测试 e=0.5、1、2、负值、接近 0 和随时间变化的情况，记录哪些参数会产生 NaN/Inf、中心爆亮或极端缩放。
- 第三阶段做螺旋分段。用 `ceil(r-i)`、`ceil(radius-angle)` 或类似分段函数把连续螺旋切成珠串，输出分段编号调试色，观察 jewel/vortex 的节奏如何由连续半径变成离散轮廓。
- 第四阶段加入 zoom 保护。使用 `clamp(pow(500., n), 1e-16, 1e18)` 限制上下界，并故意去掉 clamp 对比极端参数下的数值污染、闪屏和黑屏，理解数学图案 shader 的工程防护。
- 第五阶段用字体或调试面板显示当前指数 `n/e/z`。鼠标按下时显示关键参数，把它作为数学 shader 调参和记录 preset 的标准流程，而不是隐藏在公式里。
- 最后在分类中写清：它是解析 2D 极坐标幂变换图案，不是粒子 vortex、流体或历史状态模拟。可迁移的是极坐标调试、幂变换、分段等值、zoom clamp 和参数显示流程。
- 建立 preset 目录：柔和螺旋、密集珠串、中心爆亮、反向收缩、几何分段五组参数，每组记录 `n/e/z` 和截图。数学 shader 很需要可复现 preset，否则参数空间太难学习。
- 做 aliasing 检查：在极端 zoom、接近中心和高频分段处对比无 AA、手动超采样和导数平滑。宝石点阵的锐利感来自高频函数，但高频也最容易在缩略图里闪烁。
- 把 Common 字体依赖拆成可选层：核心图案无字体也能工作，参数显示需要字体 atlas。前端展示时应明确哪个资源影响调参 UI，哪个影响主体视觉。

### 学习拆解与前端展示补充

- 增加 parameter-chain panel。按 `t -> n/e/z -> polar radius/angle -> ceil contour -> color` 展开公式链，显示每一步的数值范围和风险。
- 做 polar-power field viewer。分屏显示原始半径、`exp(log(r)/e)` 后半径、angle、segment id、`vd` 明暗和最终珠串 mask。
- 建 zoom-clamp stress test。对比 clamp on/off、极小/极大 z、接近 `sin(t)=0`、NaN/Inf 污染和中心爆亮，说明数学 shader 的数值防护。
- 做 debug-font dependency panel。展示核心漩涡、鼠标调参、Common 字体显示、字体 atlas 缺失四种状态，区分主体视觉和参数 UI。
- 前端展示建议：提供 formula-step scrubber、polar coordinate debug maps、parameter preset gallery、zoom-clamp toggle、font-atlas status badge、aliasing comparison 和“解析极坐标数学漩涡非粒子/流体模拟”提示。

## 其他信息

### 可复用技巧

- `exp(log(r)/e)` 比直接 `pow(r,1/e)` 更便于在极端指数下控制。
- `ceil(radius-angle)` 可把连续螺旋切成有节奏的分段珠串。
- 鼠标控制核心指数，再用 Common 字体显示数值，很适合数学 shader 调参。
- 对极端 zoom 要用 `clamp` 限制上下界，避免 NaN/Inf 污染画面。

### 局限

- 数学表达式高度压缩，视觉变化和变量含义不直观。
- 主要是 2D 函数图案，没有空间光照或真实粒子状态。
- 字体显示依赖外部 texture channel，缺失时交互数值不可见。

### 二次复查记录

这条应放进“极坐标幂变换与数学图案调参”章节。核心参数 `t` 可由鼠标角度或极慢时间驱动，随后通过 `n = sin(t)` 或 `1./sin(t)` 得到指数，`z = clamp(pow(500., n), 1e-16, 1e18)` 控制极端 zoom。这里必须强调 clamp 的工程价值，否则极端指数很容易把画面推到 NaN/Inf。

漩涡结构来自三个步骤：屏幕坐标乘 zoom 后转极坐标，半径使用 `exp(log(length(u))/e)` 做幂变换，`sc = ceil(r-i)` 把连续半径和角度切成离散轮廓。`vd = cos((sc*TAU+a)/n)` 控制折叠明暗和颜色，`ts = cr + pow(sc+i,2.)/n*TAU` 让分段随时间反向旋转。

Common tab 的字体不是装饰。鼠标按下时用 `digit(iChannel0, uv-m, n, .2, 4., 4.)` 把当前指数显示在画面上，这对数学 shader 调参很重要。手册中可以把它作为“数学可视化最好显示当前关键参数”的小技巧。

### 质量审计记录

审计结论：这条应归入“极坐标幂变换数学图案”，而不是粒子漩涡或流体。所有珠串、折叠和 vortex 都来自解析函数，没有粒子状态、历史 buffer 或物理模拟。

教学拆解建议把参数链画清楚：鼠标或极慢时间得到 `t`，`n = sin(t)` 或 `1/sin(t)` 控制指数，`z = clamp(pow(500., n), 1e-16, 1e18)` 控制 zoom，屏幕坐标乘 z 后转极坐标，再用 `exp(log(length(u))/e)` 做半径幂变换。`ceil(r-i)` 是把连续螺旋切成珠串/分段轮廓的关键。

Common 的字体工具要作为“数学 shader 调参 UI”记录。鼠标按下时 `digit(iChannel0, uv-m, n, .2, 4., 4.)` 会显示当前指数，依赖字体 atlas 纹理；核心漩涡不依赖该显示，但没有字体资源时交互数值会缺失。源码里也有 Windows 数字取整相关注释，说明数学可视化常会碰到平台浮点细节。

质量边界：描述写明 segmentation 代码来自另一个 shader，Common 字体也引用外部字体代码；没有明确统一许可证。知识库应保留来源链，前端应把它标为 Common + Image + texture 的案例，而不是单纯无资源 Image pass。
