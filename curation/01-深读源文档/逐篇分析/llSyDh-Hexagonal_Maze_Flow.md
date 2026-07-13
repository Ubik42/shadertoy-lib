# Hexagonal Maze Flow

```yaml
id: llSyDh
name: Hexagonal Maze Flow
author: Shane
source_url: https://www.shadertoy.com/view/llSyDh
local_folder: assets/love-top-1000/000263-llSyDh-Hexagonal_Maze_Flow
render_sample: artifacts/render-samples/llSyDh-Hexagonal_Maze_Flow.png
deep_status: reviewed_visual_and_code
```

## 简介

一个六边形 Truchet 迷宫 shader。它在每个 hex cell 中选择三条候选弧之一，按随机翻转拼成连续迷宫路径，再用点阵、描边、距离场阴影和沿弧动画，把二维图案渲染成伪 3D 的流动机械纹样。

## 视觉理解

截图是一张六边形迷宫装饰图案：黄绿色管道沿六边形单元连接，背景有灰白底纹和橙色点阵，整体像伪 3D 的机械瓷砖或桌游迷宫。它是二维效果，但通过描边、阴影和纹理做出了浮雕感。

## 代码理解与教学拆解

### 当前代码阅读

`hex` 是基础六边形等值函数，`getHex` 返回当前点在最近 hex cell 的局部坐标和唯一 cell ID。`dots` 生成背景点阵，`dfPol` 定义圆弧距离，`df` 则把点阵/纹理应用到 Truchet 弧线上。

主函数先把屏幕坐标缩放并随时间平移，取出 hex cell 后用 cell ID hash 决定是否翻转局部坐标。每个六边形里比较三条候选弧 `da/db/dc` 的距离，选择最近的一条作为 Truchet 路径；随后用 `dBord`、`arcBord` 和多层距离阈值生成管道边框、迷宫墙、点阵和伪光照。流动感来自沿弧的 polar coordinate 动画。

### 教学拆解建议

- 教学书中和 Hexagons - distance 形成“hex coordinate -> hex Truchet”的递进。
- 可补“arc distance + polar angle 作为流动 UV”的解释图。
- 前端标签建议增加 hex-truchet、flowing-pattern、pseudo-3d-layering。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：空间重复、镜像、折叠与分形距离估计、风格化插画、海报、笔触与非真实感渲染。难度 3，定位：核心样本。

学习说明：

一个六边形 Truchet 迷宫 shader。它在每个 hex cell 中选择三条候选弧之一，按随机翻转拼成连续迷宫路径，再用点阵、描边、距离场阴影和沿弧动画，把二维图案渲染成伪 3D 的流动机械纹样。

学习要点：
- getHex 同时返回局部坐标和 cell ID，是做六边形图案的基础工具。
- Truchet 图案可以通过比较多条候选弧距离来决定当前像素属于哪条路径。
- 对距离场做多个阈值层，可以一次得到填充、描边、阴影和浮雕边。
- 沿弧的 polar angle 可作为纹理/流动动画坐标。

练习方向：
- 第一阶段实现六边形坐标。写 `getHex`，显示 cell id、局部 UV、最近中心、边界距离、相邻 cell 方向和 hash 翻转值；这一步要把“六边形网格不是方格旋转一下”讲清楚。
- 第二阶段单独画三条候选弧。对一个 hex cell 内的 `da/db/dc` 分别上红绿蓝，再显示最近弧、路径中心线和到边界的距离，理解 Truchet 连通来自局部弧线竞争。
- 第三阶段加入随机翻转和旋转。让相邻 cell 根据 hash 选择弧线方向，逐步打开翻转、旋转、偏移，观察迷宫连续性、断口和重复图案如何变化。
- 第四阶段建立沿弧运动坐标。把弧距离和修正后的 polar angle 组成流动 UV，让点阵、短划线或能量带沿路径前进，并重点检查 hex 边界处的相位连续。
- 第五阶段拆伪 3D 图层。用同一个距离场生成填充、边框、内阴影、外阴影、高光、hatch、暗角七个层，逐层截图记录 layer order 如何制造浮雕厚度。
- 第六阶段制作参数矩阵。横轴改路径宽度、边框厚度、点阵速度，纵轴改随机密度、阴影强度、颜色方案，比较机械纹样、霓虹电路和古代迷宫三种语义。
- 第七阶段与方格 Truchet 对照。用相同随机规则实现方格 Truchet，再和六边形版本并排，观察三弧竞争、60 度方向和 hex 局部坐标带来的路径差异。
- 第八阶段写边界说明。它是二维图案距离场与伪 3D 分层，不是解谜寻路、真实可行走几何或物理管线；适合 UI 装饰、电路纹样、动效背景和 shader 坐标教学。

### 学习拆解与前端展示补充

- 学习入口应是“hex coordinate 到 hex Truchet 的递进”。这篇的价值在于把六边形局部坐标、cell id、三条候选弧、流动 UV 和伪 3D 图层顺序串起来。
- 前端应提供坐标探针：当前 hex cell id、局部坐标、hash 翻转、三条候选弧距离、最近弧、polar angle 流动坐标和边界距离。悬停某像素时这些数值应同步高亮。
- 调试图建议包括 hex 网格、候选弧 RGB、最近路径、流动点阵、填充、内阴影、边框、高光、hatch 和最终图。复杂外观来自 layer order，必须能逐层打开。
- 可交互参数建议包括 hex scale、路径宽度、翻转随机强度、点阵速度、流动方向、边框厚度、阴影强度、高光强度和配色。还应提供方格 Truchet 对照模式。
- 前端展示建议：详情页做“坐标 / 路径 / 浮雕”三栏，左栏解释 `getHex`，中栏显示三弧竞争和流动 UV，右栏展示图层叠加后的伪 3D 效果。

## 其他信息

### 可复用技巧

- `getHex` 同时返回局部坐标和 cell ID，是做六边形图案的基础工具。
- Truchet 图案可以通过比较多条候选弧距离来决定当前像素属于哪条路径。
- 对距离场做多个阈值层，可以一次得到填充、描边、阴影和浮雕边。
- 沿弧的 polar angle 可作为纹理/流动动画坐标。

### 局限

- 它是二维伪 3D，没有真实深度或可绕行几何。
- 图案规则性强，作为自然纹理使用会显得过于装饰化。
- 迷宫连通性来自局部随机翻转，不是解谜意义上的路径规划。

### 二次复查记录

Hexagonal Maze Flow 是“六边形 Truchet 图案如何做成伪 3D 浮雕”的优秀样本。它不是 3D 迷宫，也不是解谜地图；它的重点是从 hex cell id 出发，选择局部弧线、组织边框、叠加流动点纹，并用阴影/描边把二维图案压成旧游戏式浮雕。

`getHex` 是基础层：它同时测试两套错位六边形中心，返回离当前点最近的局部坐标 `h.xy` 和唯一 cell id `h.zw`。这个 id 被 hash 成随机翻转，决定当前六边形里的 Truchet 弧朝向。随后三条候选弧 `da/db/dc` 比较距离，当前像素只跟最近弧相关。

最值得写进手册的是“流动坐标”的处理。作者没有给六边形弧线直接套普通 UV，而是用弧线的距离场值作为一个坐标，用修正后的 polar angle 作为另一个坐标。`df(vec2(q3.z, a), dir)` 因此能让点阵沿弧流动，并跨 arc 边界保持相对连续。

图层顺序也很关键：背景渐变、相邻 hex 线、迷宫边框、Truchet 阴影、管道填充、移动点阵、边框、高光、hatch 和 vignette 逐层叠加。教学时应把它作为“复杂 2D shader 不是公式复杂，而是 layer order 精准”的案例。

### 质量审计记录

审计结论：这篇应作为 hex coordinate -> hex Truchet -> pseudo-3D layering 的递进案例。截图像可走迷宫，但源码本质是二维六边形 cell 中的局部弧线选择、流动点纹和精细图层顺序。

教学重点先讲 `getHex`：它同时给局部坐标和唯一 cell id，后者用于 hash 翻转局部弧。随后三条候选弧 `da/db/dc` 竞争，最近弧给出当前 Truchet 路径；`df(vec2(q3.z, a),dir)` 把弧距离和修正 polar angle 当作流动 UV，让点阵沿弧线运动。最后的描边、阴影、hatch、vignette 才把它变成浮雕风格。

质量边界：它没有真实深度、碰撞或路径规划；迷宫连通来自局部随机规则。教学书中应把它放在二维图案/坐标系统章节，并和 `Hexagons - distance`、Truchet Kaleidoscope 对照。
