# Voronoi - smooth

```yaml
id: ldB3zc
name: Voronoi - smooth
author: iq
source_url: https://www.shadertoy.com/view/ldB3zc
local_folder: assets/love-top-1000/000121-ldB3zc-Voronoi_-_smooth
thumbnail: assets/love-top-1000/000121-ldB3zc-Voronoi_-_smooth/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_smooth_voronoi_min_deep
```

## 简介

一个 smooth Voronoi 教学 shader。它遍历周围 25 个 cell 特征点，计算到每个点的距离和 cell 颜色；不是使用不连续的 `min` 选最近点，而是用带宽度参数 `w` 的 smooth-min 同时融合距离和颜色。画面左侧使用近似 hard min，右侧使用 smooth min，并用三行展示距离、颜色和形体感的差异。

在学习地图里，它是学习 Worley/Voronoi 噪声时必须读的案例之一。它把“为什么普通 Voronoi 边界硬”和“如何让 cell 边界可控地软化”讲得很清楚。

## 视觉理解

画面被黑色分隔线划成六块，用同一套 Voronoi 细胞展示不同可视化方式。左半边细胞边界更硬，右半边更柔；上中下三行分别强调距离暗点、纯色 cell 和按距离成球状起伏的效果。它本质上是算法说明图，不是单一美术场景。

这个 shader 的核心是 smooth Voronoi：普通 Voronoi 使用 `min(distance)` 选择最近点，边界处导数不连续，容易产生硬折线和 aliasing；这里把 `min` 替换为 smooth-min，让距离和颜色在 cell 边界附近平滑混合。画面中右侧模糊、柔软的细胞正是这个技术效果。

它适合放在“Voronoi / Worley 噪声与平滑最小值”章节。学习者可以从它理解一件很重要的事：程序纹理的质量不只由图案决定，还由聚合函数的连续性决定。

它没有外部媒体依赖。

## 代码理解与教学拆解

### 当前代码阅读

基础 hash 函数有两个：`hash1` 输出标量，`hash2` 输出二维随机偏移。`voronoi(vec2 x,float w)` 先把输入坐标拆成格子整数部分 `n` 和格内小数部分 `f`：

```glsl
vec2 n = floor(x);
vec2 f = fract(x);
```

然后遍历当前格周围 `[-2,2]` 的 25 个候选 cell。每个候选 cell 用 `hash2(n+g)` 生成特征点偏移，并随时间做正弦动画：

```glsl
vec2 o = hash2(n + g);
o = 0.5 + 0.5*sin(iTime + 6.2831*o);
float d = length(g - f + o);
```

普通 Voronoi 会把 `m.x=min(m.x,d)`，并把颜色设置为最近 cell 的颜色。这里使用平滑版本：

```glsl
float h = smoothstep(-1.0, 1.0, (m.x-d)/w);
m.x   = mix(m.x, d, h) - h*(1.0-h)*w/(1.0+3.0*w);
m.yzw = mix(m.yzw, col, h) - h*(1.0-h)*w/(1.0+3.0*w);
```

`w` 是平滑宽度。`h` 根据当前最近距离 `m.x` 和新候选距离 `d` 的差决定混合比例。后面的 `h*(1-h)*w/(1+3w)` 是 smooth-min 的修正项，让距离在过渡区产生更圆润的融合，而不是简单线性混色。颜色 `m.yzw` 也用同样逻辑平滑混合，因此 cell 边界颜色不再突变。

`mainImage` 使用屏幕 x 中线比较两种 `w`：

```glsl
vec4 v = voronoi(6.0*p, p.x<c ? 0.001 : 0.3);
```

左边 `w=0.001` 近似普通 hard Voronoi，右边 `w=0.3` 是明显平滑版本。输出颜色先 `sqrt` 做 gamma，再按 y 分三行可视化：

```glsl
col *= 1.0 - 0.8*v.x*step(p.y,0.33);
col *= mix(v.x,1.0,step(p.y,0.66));
```

下方一行更强调距离场起伏，中间一行更接近纯 cell 颜色，上方一行强调 cell 中心暗点与边界过渡。黑色分隔线由 `smoothstep(abs(p.y-...))` 和 `abs(p.x-c)` 生成。

### 教学拆解

建议按五步读：

1. 先读 `floor/fract`。Voronoi 从网格 cell 空间开始。
2. 再读 5x5 邻域循环。每个邻近格子都有一个随机特征点。
3. 再读 `d=length(...)`。这是到特征点的距离。
4. 再读 smooth-min 公式。`w` 决定边界平滑范围。
5. 最后读主函数分屏。左硬右软、上中下三种可视化帮助理解差异。

练习时可以把 `w` 从 0.001 连续调到 0.8，观察细胞从硬边变成软团；把特征点动画注释掉，比较静态结构；也可以只平滑距离、不平滑颜色，观察两者对画面的不同影响。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：2D 形状函数、mask 与抗锯齿、Bloom、景深、运动模糊、色调映射与风格化后期。难度 1，定位：教程样本。

学习说明：

一个 smooth Voronoi 教学 shader。它遍历周围 25 个 cell 特征点，计算到每个点的距离和 cell 颜色；不是使用不连续的 `min` 选最近点，而是用带宽度参数 `w` 的 smooth-min 同时融合距离和颜色。画面左侧使用近似 hard min，右侧使用 smooth min，并用三行展示距离、颜色和形体感的差异。

在学习地图里，它是学习 Worley/Voronoi 噪声时必须读的案例之一。它把“为什么普通 Voronoi 边界硬”和“如何让 cell 边界可控地软化”讲得很清楚。

学习要点：
- 这条是 smooth Voronoi 教学图，核心是聚合函数从 hard min 变成 smooth-min。
- Voronoi 从 `floor/fract` 的 cell 空间开始，遍历邻域特征点并计算到每个点的距离。
- `w` 是平滑宽度，控制最近距离与新候选距离之间的 smooth-min 融合范围。
- 距离和颜色使用同一 smooth-min 权重更新，避免几何边界软化但颜色仍突变。
- 左硬右软、三行不同可视化说明程序纹理质量来自距离计算，也来自聚合连续性。

练习方向：
- 第一阶段实现 hard Voronoi。遍历 3x3 或 5x5 邻域，输出最近距离、最近 cell id、cell 颜色和特征点位置；先固定特征点，再加时间动画。
- 第二阶段扩展邻域验证。比较 3x3、5x5 和过小邻域在特征点运动时的断裂、漏点和边界跳变，理解 Voronoi 不是单格内局部计算。
- 第三阶段替换 smooth-min。将 `min` 改成带参数 `w` 的 smooth-min，扫描 `w=0.001` 到 `0.8`，截图记录硬边、轻微软化、软团融合和过度糊化四个阶段。
- 第四阶段同步平滑距离和颜色。分别只平滑距离、只平滑颜色、同时平滑二者，对比边界一致性，观察“距离边界软了但颜色仍跳变”和“颜色混了但几何仍硬”的差别。
- 第五阶段复刻教学分屏。做左右 hard/smooth 分屏，或上中下三行分别显示中心暗点、cell 颜色、距离起伏，让算法差异变成一张可读讲义图。
- 第六阶段做用途判断。把同一 Voronoi 点集用于离散材质编号、有机细胞纹理、软团图案和水面泡沫四种用途，判断哪些需要 hard id，哪些适合 smooth-min。
- 第七阶段对照 SDF smooth union。把 smooth Voronoi 和 SDF smooth union 放在同一页，说明它们都在改变聚合函数，但一个用于纹理信号，一个用于几何距离组合。
- 第八阶段写可复用说明。源码 MIT，适合抽成基础函数；复用时要暴露邻域范围、特征点动画、`w` 平滑宽度和颜色融合方式这四个参数。

### 学习拆解与前端展示补充

- 增加 Voronoi-neighborhood inspector。显示 `floor/fract` cell、25 个邻域点、特征点动画、距离排序、最近点和当前候选点。
- 做 smooth-min formula panel。逐步展示 `h=smoothstep(...)`、距离 mix、`h*(1-h)*w/(1+3w)` 修正项、颜色同步混合和 hard-min 对照。
- 建 `w` sweep gallery。用 0.001/0.05/0.15/0.3/0.8 五档展示硬边、轻微软化、软融合、过度糊化和 cell id 语义破坏。
- 做 usage-boundary comparison。对比离散 cell id 材质、有机细胞纹理、软泡沫、SDF smooth union 类比和 3D 扩展成本。
- 前端展示建议：提供 hard/smooth split view、neighborhood point overlay、smooth-min equation animation、distance/color toggle、MIT badge 和“基础 smooth Voronoi 聚合教程非单一美术场景”提示。

## 其他信息

### 可复用技巧

- Voronoi 的本质是“遍历邻域特征点并聚合距离”。
- 把 `min` 换成 smooth-min，可以改善边界连续性和 aliasing。
- 同一 smooth-min 权重可同时用于距离和颜色，保持视觉一致。
- 分屏对照是讲解程序纹理算法的有效方式。
- `w` 是美术控制参数，不只是抗锯齿参数。

### 局限

- 5x5 邻域比常见 3x3 更稳但更贵。
- smooth-min 会改变原始 Voronoi 的精确边界，不适合需要硬 cell ID 的场景。
- 这里只展示 2D Voronoi，3D 体纹理需要更高采样成本。
- 没有显式导数抗锯齿，主要依赖平滑聚合改善连续性。

### 二次复查记录

### 学习定位

这个 shader 应该放在“Voronoi/Worley 基础 / smooth-min 聚合”这一类。它是非常清楚的算法教学图：同一套特征点，左边用近似 hard min，右边用 smooth min，并用三行展示距离、颜色和形体感差异。源码为 MIT。

### 源码确认

`voronoi(x,w)` 先把坐标拆成 `floor` 的 cell id 和 `fract` 的局部坐标，随后遍历 `[-2,2]` 的 25 个邻居。每个邻居通过 `hash2(n+g)` 得到特征点偏移，再用正弦随时间动画。距离是 `length(g - f + o)`，颜色由当前邻居 id 的 hash 映射到线性空间。

关键不是距离计算，而是聚合方式：`h = smoothstep(-1, 1, (m.x-d)/w)`，然后距离和颜色都用同一个 smooth-min 修正项 `h*(1-h)*w/(1+3w)` 更新。主函数用 `p.x<c ? 0.001 : 0.3` 分屏显示 hard 与 smooth 的差异，再用 y 方向三段可视化不同读法。

### 和相邻案例的区别

它和普通 Voronoi 纹理的区别是显式讨论边界连续性。很多 shader 只用最近 cell id 做颜色，这会产生硬边；这个案例说明聚合函数本身就是美术控制器。它也和 Voronoise 不同，这里仍然围绕特征点距离，只是把 min 做平滑。

### 学习建议

读它时把 `w` 当成核心参数。先固定特征点动画，把 `w` 从 0.001 调到 0.8，观察边界从硬折线变成软融合。复用时要判断自己需要硬 cell id 还是软纹理：如果要做细胞编号、离散材质或拓扑区域，smooth-min 可能会破坏语义；如果要做有机纹理，它非常有用。

### 质量审计记录

- 分类确认：应放在基础信号/Voronoi-Worley 教程章节。主线不是某种视觉材质，而是 smooth-min 如何改变距离聚合的连续性。
- 技术可信度：现有分析准确覆盖 5x5 邻域、特征点动画、hard/smooth 分屏、距离和颜色同步 smooth-min。源码 MIT 信息应保留在可复用函数说明中。
- 学习价值：适合讲“程序纹理质量来自聚合函数”。读者能理解同一组 cell 点，因 min 与 smooth-min 不同会产生完全不同的边界感。
- 对照关系：可与 hard Voronoi、Voronoise、cellular water pattern、smooth union SDF 对照；本例负责把 smooth-min 从几何扩展到纹理信号。
