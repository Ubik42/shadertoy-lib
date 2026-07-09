# Quadtree Truchet

```yaml
id: 4t3BW4
name: Quadtree Truchet
author: Shane
source_url: https://www.shadertoy.com/view/4t3BW4
local_folder: assets/love-top-1000/000140-4t3BW4-Quadtree_Truchet
thumbnail: assets/love-top-1000/000140-4t3BW4-Quadtree_Truchet/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_quadtree_truchet_multiscale_deep
draft_source: manual_code_visual_review
```

## 视觉判断

缩略图是多尺度 Truchet 编织图案：黑色底上铺满黄绿到青蓝的弯曲带状纹样，大小不同的弧线、圆点和通道互相接续，局部像迷宫，整体又像装饰织物或拓扑地图。能明显看到大块 tile 和小块 tile 同时存在，而且小 tile 不是简单覆盖大 tile，而是被组织成连续的多尺度结构。

原草稿把它归为自然地形是不准确的。它是程序纹样和 2D 距离场构图案例，来源说明也写明基于 Christopher Carlson 的 Multi-Scale Truchet Patterns。教学价值在于 quadtree 层级、随机 tile 选择、重叠 tile 和 under-over weave 如何共同构成复杂图案。

鼠标按下可以显示底层 quadtree grid，源码也专门生成了 grid line 和 vertex circle。这个交互对学习非常重要，因为它能把“看起来连续的装饰图案”还原成“不同层级 cell 的铺贴结果”。

## 代码理解

源码是单 Image pass，但注释很完整。作者明确说明它是 multiscale、multitile、overlapped、weaved Truchet pattern。核心思路是：先在大网格随机铺一部分 tile，剩下空间再细分成四份，在更小尺度继续随机铺 tile，重复三层。

`hash22` 为 cell id 生成两个随机值。`rndTh[3]` 每层有两个参数：`.x` 控制 Truchet 翻转阈值，`.y` 控制该尺度 tile 出现概率。三层概率分别约为 `.35`、`.7`、`1`，最后一层必须填满剩余空间。

主循环：

```glsl
for(int k=0; k<3; k++)
```

对应 quadtree 的三个尺度。`dim` 从 1 开始，每层乘 2，代表 tile 频率翻倍。每层内部还扫 3x3 邻域，这是因为 tile 会重叠到邻居 cell，只看当前 cell 会漏掉跨边界的弧线。

为了避免小 tile 覆盖已经被大 tile 占用的区域，代码会计算父层 cell 的随机值：

```glsl
rndIJ2 = hash22(floor((ip + vec2(i,j))/2.));
rndIJ4 = hash22(floor((ip + vec2(i,j))/4.));
```

当父层 tile 已经渲染时，当前层跳过。这就是 quadtree 逻辑的核心：大 tile 优先，小 tile 填剩余空间。

每个 tile 生成两套距离场 `d` 和 `d2`。第一套是 Truchet 弧线或可选线段，第二套是顶点圆/背景色。局部坐标 `p` 会根据随机值交换 x/y、翻转 x，再构造弧线：

```glsl
c = abs(length(p - vec2(-.5,.5)/dim) - .5/dim) - .5/3./dim;
c2 = abs(length(p - vec2(.5,-.5)/dim) - .5/dim) - .5/3./dim;
```

这类公式是 2D SDF 里的“圆环带”：`length(...) - radius` 生成圆，外面再 `abs(...)-width` 生成有厚度的线。不同角落的圆弧拼起来就是 Truchet tile。

默认路径不是简单把三层直接画出来，而是组合 `d` 和 `d2`，形成一条连续曲面：

```glsl
d.x = max(d2.x, -d.x);
d.x = min(max(d.x, -d2.y), d.y);
d.x = max(min(d.x, d2.z), -d.z);
```

这段比较难读，但作用是把不同层级的正负距离场按顺序合并，保留 under-over weave 的连接关系。后续 `sin(d.x*...)` 生成线性装饰纹，`smoothstep` 用距离场画边、描边和高亮。

按下鼠标时，代码会用 `grid.x/y/z/w` 显示 cell 边界和顶点圆，让人看到 quadtree 分割结构。

## 重写简介

一个多尺度 quadtree Truchet 图案 shader。它在三层 quadtree 尺度上随机选择 tile，优先铺大 tile，再在剩余区域铺小 tile；每个 tile 用 2D 距离场构造圆弧、顶点圆和可选线段，并通过正负距离场组合形成连续的编织通道。最终着色用 `smoothstep`、距离条纹和色彩渐变表现黑底上的黄绿青蓝多尺度纹样，鼠标可显示底层 quadtree grid。

在学习地图里，它是程序纹样章节的重点案例：它说明复杂装饰图案不一定来自噪声，而可以来自“层级网格 + tile 语法 + 距离场组合”。

## 教学拆解

建议按六步读：

1. 先读注释和 `rndTh`。理解三层 tile 出现概率和最后一层填满的必要性。
2. 再读 `dim *= 2.`。这是 quadtree 尺度递进的骨架。
3. 再读父层跳过逻辑。它解释了为什么小 tile 不会乱盖大 tile。
4. 再读 Truchet arc 的距离场。圆环带是所有弯曲通道的基础。
5. 再读 `d/d2` 的组合。这里决定多层 tile 如何连接成连续 weave。
6. 最后按住鼠标看 grid。把 visual pattern 和 quadtree cell 对齐，理解会快很多。

练习时可以先只保留 `k=0` 一层，观察普通 Truchet；再开启 `k=1/2`；最后把 `rndTh` 改成更高或更低概率，观察大 tile 和小 tile 的比例变化。

## 可复用技巧

- 多尺度 Truchet 可以用 quadtree 递归思想实现，不必依赖外部图案贴图。
- 有重叠 tile 时要检查邻居 cell，否则跨边界弧线会被截断。
- 父层占用检测是多尺度铺贴里避免覆盖冲突的关键。
- Truchet 弧线本质上是圆环距离场，适合用 SDF 方式描边、填充和装饰。
- 鼠标调试显示底层网格，对这类层级算法非常有帮助。

## 局限

- 源码未看到明确许可声明，论文/灵感来源也需要在复用时保留引用。
- 默认代码为了多种选项和重叠处理牺牲了可读性，学习时应先关掉宏和部分层级。
- 它是 2D 图案生成，不是 raymarching 或自然地形；草稿里的自然分类应忽略。

## 二次复查记录

这条是多尺度程序纹样的重点案例。它不是普通随机 Truchet，而是三层 quadtree：每层 `dim` 翻倍，`rndTh` 控制本层 tile 出现概率，最后一层强制填满；在 k=1/2 时会检查父层 hash，若父层已占用就跳过，避免小 tile 覆盖大 tile。这是“层级铺贴”的核心。

每个 tile 的形状仍然是清楚的 2D SDF：局部坐标经随机交换/翻转后，用圆环带距离构造 Truchet 弧线，并用 `d/d2` 维护主通道、顶点圆和次级颜色。后半段复杂的 `max/min` 组合负责把不同尺度的正负距离场组织成 under-over weave，而不是简单叠色。按下鼠标显示 `grid`，可以直接看到 quadtree cell 和图案之间的关系。

教学手册里应把它放在“层级图案语法”章节：复杂装饰来自 quadtree 占用、邻居扫描、父层跳过和距离场组合，而不是噪声。它适合启发 UI 纹样、地图风格线网、织物装饰，但复用要注意原始灵感来源和许可不明。

## 质量审计记录

审计结论：这是多尺度 quadtree Truchet 纹样和 under-over weave 距离场组合案例，源码未见明确许可证，灵感来源需保留引用。它应放在 geometry.space-repetition-folding / hierarchical 2D pattern 节点，而不是自然地形或噪声纹理。

教学拆解应按层级铺贴讲：三层 quadtree 中 `dim` 逐层翻倍，`rndTh` 控制 tile 出现概率，父层 hash 检查避免小 tile 覆盖大 tile，3x3 邻域扫描保证跨 cell 弧线不断裂。每个 tile 内部用圆环 SDF 构造 Truchet 弧线和顶点圆，`d/d2` 的 max/min 组合负责把多尺度距离场合成为编织通道。鼠标显示 grid 是理解算法的关键调试入口。

质量边界：代码为展示多种选项而较复杂，教学时应先关闭部分层级和装饰，逐步恢复 quadtree、重叠和 weave。手册中应突出“复杂图案来自层级占用和距离场语法”，而不是把它当普通花纹贴图。
