# isovalues 3

```yaml
id: ldfczS
name: isovalues 3
author: FabriceNeyret2
source_url: https://www.shadertoy.com/view/ldfczS
local_folder: assets/love-top-1000/000349-ldfczS-isovalues_3
render_sample: artifacts/render-samples/ldfczS-isovalues_3.png
deep_status: reviewed_visual_and_code_noise_isolines_fwidth_feedback_quality
```

## 简介

一个短小的噪声等值线反馈 shader。它在三维噪声场中取时间切片，用正弦周期把噪声值分成多层等值线，再用 `fwidth` 抗锯齿并混合历史帧，形成彩色发光 contour 的流动残影。

## 视觉理解

截图是彩虹色的噪声等值线图。色带沿不规则岛状区域一圈圈堆叠，黑色背景让每条等值线看起来像发光的地形切片。

## 代码理解与教学拆解

### 当前代码阅读

两 pass。Image pass 只把 Buffer A 贴到屏幕。Buffer A 用短代码生成动画等值线：`noise3` 是三维伪 Perlin 噪声，输入的 z 轴是时间，`n = noise(vec3(U*8/R.y, .1*iTime))` 得到连续标量场。

等值线来自 `v = sin(2*pi*10*n)`，也就是在噪声值上重复 10 个周期。`fwidth(v)` 被用来把 `abs(v)` 附近的零交叉抗锯齿化，得到细线 mask。输出时混合上一帧贴图的轻微衰减/偏移和当前彩色线条，于是线条有残影和流动感。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：Hash、随机、噪声与 fBM、多 Pass 管线、反馈 Buffer 与时间累积。难度 3，定位：核心样本。

学习说明：

一个短小的噪声等值线反馈 shader。它在三维噪声场中取时间切片，用正弦周期把噪声值分成多层等值线，再用 `fwidth` 抗锯齿并混合历史帧，形成彩色发光 contour 的流动残影。

学习要点：
- 这篇讲的是“连续标量场如何变成可视化等值线”，噪声只是标量场来源，不是最终目的。
- `sin(k * scalarField)` 的零交叉会在值域上重复出现，能把任意连续 field 切成多条 contour。
- `fwidth(v)` 用屏幕导数估计当前像素覆盖的值域宽度，是防止等值线闪烁、断裂和 alias 的关键。
- 颜色应尽量绑定原始标量值或层编号，而不是绑定屏幕坐标，这样色带才表达等值线层级。
- 轻反馈只负责残影和流动感，主体仍由当前标量场决定；它和真正的状态模拟不同。

练习方向：
- 先用一个简单函数 `field = length(uv)` 生成同心圆等值线，确认 `sin(k*field)` 的零交叉含义；调大/调小 `k`，观察同一标量场如何被切成不同数量的 contour。
- 把 field 换成 2D/3D 噪声切片，先固定时间看岛状等值线，再让时间进入第三维观察山脊、岛屿和流动形态；重点是噪声只是标量场来源，不是最终显示方法。
- 分别用无抗锯齿、固定宽度 `smoothstep`、`fwidth` 三种方法画线，比较缩放、旋转和动画时的稳定性；`fwidth` 的作用是根据屏幕导数估计当前像素覆盖的值域宽度。
- 把 `v = sin(k*field)`、`abs(v)`、`fwidth(v)`、最终线条 alpha 分别输出成调试图，帮助理解等值线是怎么从连续值域变成屏幕线条的。
- 加入基于 field 或等值层编号的彩色 palette，让颜色表示层级，而不是只做随机彩虹；如果颜色绑定屏幕坐标，就失去了“等值层可视化”的教学意义。
- 最后增加一帧轻微偏移/衰减反馈，记录残影如何增强动感但不改变 contour 生成逻辑；反馈层应该能关闭，关闭后当前帧的等值线仍然成立。
- 扩展练习可以把 field 换成距离场、流体密度、音频谱或地形高度，但每次都要先显示原始 scalar field，再显示 contour，保持“标量场生成”和“等值线显示”分离。
- 在笔记中写清本条没有对应地形几何，颜色也不代表真实高度分类；它是连续标量场的可视化技巧，不是地形渲染或 GIS 等值线系统。

### 学习拆解与前端展示补充

- 增加 scalar-field-to-contour pipeline。显示原始 noise field、`sin(k*field)`、zero-crossing、`abs(v)`、`fwidth(v)`、line alpha 和 final color。
- 做 anti-aliasing comparison。对比无 AA、固定宽度 smoothstep、`fwidth` 三版在缩放/动画/高频区域的闪烁与断裂。
- 建 feedback-residue panel。展示当前 contour、上一帧偏移采样、指数衰减、mix 结果、关闭反馈和长时间残影。
- 做 field-source swap。把 field 换成 radial distance、SDF、流体密度、地形高度、音频谱四类，观察 contour 技法可迁移性。
- 前端展示建议：提供 BufferA/Image pass split、scalar-field preview、formula channel toggles、fwidth AA demo、feedback trail slider、license-unknown badge 和“连续标量场等值线可视化非真实地形/GIS 系统”提示。

## 其他信息

### 可复用技巧

- `sin(k * scalarField)` 的零交叉可以快速生成等值线。
- `fwidth` 是屏幕空间等值线抗锯齿的关键。
- 给上一帧做轻微偏移和衰减，可以让纯函数线条产生拖尾感。

### 局限

- 只输出 2D 等值线纹理，没有对应的地形或几何表面。
- 颜色是噪声值调色，不代表真实高度分类。
- 代码很短，适合作为 contour 技巧样本，不是完整可交互工具。

### 二次复查记录

这篇是“标量场等值线”的最小教学样本。它的价值不在画面复杂，而在于用非常短的代码展示三件事：如何从噪声得到连续标量场，如何把标量值切成多条等值线，如何用屏幕导数让线条在任意缩放下保持稳定。

Buffer A 先用 `noise3(vec3)` 得到伪 Perlin 噪声，输入是 `vec3(U*8./R.y, .1*iTime)`，也就是把屏幕坐标当 x/y，把时间当 z 轴切片。`v = sin(6.28*10.*n)` 把噪声值域重复成 10 个周期，`v` 的零交叉就是等值线。这个思路很通用：任何连续 scalar field 都能用 `sin(k*field)` 或 `fract(k*field)` 变成层线。

抗锯齿来自 `fwidth(v)`。代码用 `.5*abs(v)/fwidth(v)` 估计当前像素离零交叉有多远，再 `smoothstep(1.,0., ...)` 得到线条 mask。没有这一步，等值线会在高频区域闪烁和断裂。颜色则用 `.5+.5*sin(12.*n+vec4(...))` 按原始噪声值调成彩色带。

反馈部分很克制：输出在当前线条和上一帧之间 mix，上一帧采样坐标略微偏移 `(U+vec2(1,sin(t)))/R` 并乘指数衰减。这样纯函数等值线获得了流动残影，但主体仍然由当前 scalar field 决定。手册中可把它作为 contour 基础，再向地形高度线、流体压力线、SDF 截面线扩展。

### 质量审计记录

这篇应归到“噪声等值线 / fwidth 抗锯齿 / 轻反馈残影”。本地样张是高饱和彩色 contour 岛状图，黑色背景和发光色带强调标量场层线；它不是地形渲染，也没有真实高度数据。

源码两 pass：Image 只显示 Buffer A；Buffer A 用 `noise3()` 生成三维伪 Perlin 噪声，把时间作为 z 轴切片得到 `n`，再用 `v = sin(6.28*10.*n)` 在值域上重复 10 层等值线。`fwidth(v)` 把零交叉附近的线条做屏幕空间抗锯齿；输出时把当前彩色等值线和上一帧略偏移、指数衰减的 texture 混合，形成拖尾。

教学价值是最小化展示“连续 scalar field -> 周期切层 -> 导数抗锯齿 -> 历史残影”。源码未见明确标准许可证；适合作为 contour 技巧样本，不应和完整地形、流体或 GIS 分类混在一起。
