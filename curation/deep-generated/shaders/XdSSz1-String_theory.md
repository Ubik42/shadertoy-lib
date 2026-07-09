# String theory

```yaml
id: XdSSz1
name: String theory
author: nimitz
source_url: https://www.shadertoy.com/view/XdSSz1
local_folder: assets/love-top-1000/000128-XdSSz1-String_theory
thumbnail: assets/love-top-1000/000128-XdSSz1-String_theory/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_2d_iterative_string_lattice_deep
draft_source: curation/generated/shaders/XdSSz1-String_theory.md
```

## 视觉判断

画面是黑底上的蓝橙发光线网：左右两侧像重复的弦状波形，中间形成密集的几何织网和对称折叠结构。它不是物理“弦论”模拟，也不是 3D 分形，而是短代码 2D 迭代坐标变换生成的线状图案。

这个案例适合学习“少量 2D 变换如何叠出复杂线网”：一个线距离函数、循环平移旋转、abs 折叠和颜色取 max，就能形成强烈的程序图形。

原始标签包括：2d, iterations, fractaloid。

原始描述线索：This looks better than I expected. Try playing with the parameters。

## 代码理解

这是 single image pass，无外部媒体依赖。源码声明为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。

- GLSL 行数：49
- GLSL 字节数：1348
- 主要函数名：`f`, `mm2`, `mainImage`
- 关键技术：2D line distance、iterative coordinate transform、mirror folding、color max accumulation、time-driven symmetry

### 基础线函数

`f(p, featureSize)` 把 p.x 先用正弦随时间扭动，再返回 `smoothstep` 形式的线距离。它本质上是“当前点离一条波形线有多近”。`1 - f` 越大，线越亮。

这比直接画 sin 曲线更灵活，因为后续可以不断变换坐标，让同一个线函数在不同空间中重复出现。

### 迭代变换

主循环 26 次，每次先根据当前 p 计算一层颜色，再更新 p：

- x 方向平移 `XOFF`。
- y 方向按时间偏移。
- 乘以一个随循环编号增长的旋转矩阵。
- 对 x/y 做 abs 镜像折叠。
- 在两种折叠方式之间用 smoothstep 随时间混合。

这些操作会把同一条线复制、旋转、折叠成左右对称和中心密集的织网。

### 颜色累积方式

每层颜色 `col2` 由循环编号影响的 sin 调色决定，再乘线 mask。最终颜色用 `max(col, col2)`，不是相加。这样高亮线条不会无限过曝，而是保留清晰交叠边界。

蓝橙色分布来自不同迭代层的相位差，视觉上像多组弦线互相穿插。

## 重写简介

String theory 是一个极短的 2D 迭代线网 shader。它用一个波形线距离函数作为基本图元，在 26 次循环中不断平移、旋转、镜像折叠坐标，并用 max 方式累积不同颜色层。它说明复杂几何感不一定需要 SDF 或 raymarch，精心组织的 2D 坐标变换也能生成强烈的空间图案。

## 教学拆解

1. 先写一个“离波形线有多近”的 mask 函数。
2. 每轮先用当前坐标画一层线。
3. 再对坐标做平移、旋转和时间偏移。
4. 用 abs 折叠制造镜像对称。
5. 在两种折叠方式之间动态混合。
6. 用 max 累积颜色，避免线网过曝。

## 可复用技巧

- 短代码图案可以先固定一个简单图元，再重复变换坐标。
- `abs` 折叠是制造对称线网的高性价比方法。
- max blending 适合保留发光线条边界。
- 每层给不同色相，比最终统一调色更容易产生深度。
- 这类 shader 很适合做背景、音画视觉和抽象 UI 动效。

## 局限

- 它是 2D 图案，不包含真实几何、相机或深度。
- 参数高度敏感，稍微改动角度/偏移就会换成完全不同图案。
- 没有抗锯齿之外的真实线宽控制，细线在低分辨率下容易闪烁。
- 授权为 CC BY-NC-SA 3.0，复用时需遵守非商业和相同方式共享限制。

## 二次复查记录

这个条目应放在“2D 迭代图案/坐标折叠”章节。它没有 raymarch，也没有复杂噪声，真正的核心是：先定义一个非常简单的波形线距离函数，然后在循环里不断改变坐标系，让同一条线在不同折叠空间中重复出现。对学习者来说，这是理解“图案复杂度来自坐标变换”的好入口。

`max(col, col2)` 的累积方式很值得单独讲。很多发光线网会直接相加，结果容易过曝成一团；这里每层取最大值，能保留线条边界和颜色层次。蓝橙交织不是后处理调色，而是不同迭代层的相位色在空间中相互覆盖。

它和 KIFS 的关系也适合写进手册：两者都用 `abs` 折叠和旋转复制结构，但本例只在 2D 屏幕空间里画线，KIFS 则把折叠后的 3D 空间交给距离估计。把这两类放在一起比较，能帮助读者理解“折叠”既可以生成图案，也可以生成几何。

## 质量审计记录

审计结论：这是 CC BY-NC-SA 3.0 的 2D 迭代线网/坐标折叠案例，应放在 geometry.space-repetition-folding / 2d iterative folding patterns 节点。它不是物理弦论，也不是 3D fractal，而是用简单波形线距离函数经过多轮坐标变换生成复杂发光线网。

教学拆解应按“图元固定、空间变化”讲：`f(p, featureSize)` 只判断当前点离一条波形线有多近；主循环 26 次，每轮先画当前线 mask，再对坐标做平移、时间偏移、旋转、`abs` 镜像折叠，并在两种折叠方式间动态混合；颜色层用相位调色，最终用 `max(col,col2)` 累积，避免线网相加过曝。复杂度来自坐标系被反复改写，而不是图元本身复杂。

质量边界：参数敏感、低分辨率下细线容易闪烁，且授权为非商业相同方式共享。手册中应把它和 KIFS 对照，说明同样的折叠思想可用于 2D 图案或 3D 几何。
