# It's a Question of Time

```yaml
id: lljfRD
name: It's a Question of Time
author: rigel
source_url: https://www.shadertoy.com/view/lljfRD
local_folder: assets/love-top-1000/000172-lljfRD-It_s_a_Question_of_Time
render_sample: artifacts/render-samples/lljfRD-It_s_a_Question_of_Time.png
deep_status: reviewed_visual_and_code
```

## 简介

一个用 Descartes configuration 生成 Apollonian circle packing 的 2D shader。它把不同半径层级映射成钟表、齿轮和螺丝，并用 SDF fill/stroke 和时间旋转指针强化“时间机器”主题。

## 视觉理解

截图是深蓝背景上的一组彩色圆形钟表和齿轮，大小层级像 Apollonian gasket。大圆里有刻度和指针，小圆逐渐变成齿轮和螺丝，整体是数学圆堆叠与时间主题的装饰图案。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，无外部输入。主体函数 `apollonian` 使用 Descartes configuration 来寻找当前点所属的 Apollonian circle。初始配置来自对称 Steiner chain：一个负 bend 的外圆和三个相切内圆。随后最多 7 次迭代，每次找离采样点最远的圆，把它替换成 Descartes 新解，直到找到包含该点的圆或半径过小。

`scene` 根据返回的局部圆坐标和半径决定画什么。半径大于 `.3` 时画 clock：圆盘、外圈、小时/分钟刻度、两根随时间旋转的指针和中心点。半径 `.05-.3` 之间画 gear，用角度 modulo 生成齿；更小的圆画 screw。鼠标按下时可对 UV 做 circle inversion，改变 packing 的映射位置。

### 教学拆解建议

- 标签建议：Apollonian packing、Descartes configuration、circle inversion、钟表、齿轮、2D SDF 绘制。
- 手册中应画出 bend、外圆负曲率、替换最远圆的迭代思路。
- 可作为数学图案如何转成语义插画的案例。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：2D 形状函数、mask 与抗锯齿、Shader 内应用、小游戏、GUI 与文字系统。难度 3，定位：核心样本。

学习说明：

一个用 Descartes configuration 生成 Apollonian circle packing 的 2D shader。它把不同半径层级映射成钟表、齿轮和螺丝，并用 SDF fill/stroke 和时间旋转指针强化“时间机器”主题。

学习要点：
- 这篇是“数学圆堆叠 -> 语义图案”的 2D SDF 案例，Apollonian 结构只提供层级和局部坐标。
- `apollonian` 不生成全局圆列表，而是对当前像素局部迭代，找到它所属的相切圆。
- 初始配置用 Descartes configuration：外圆负 bend，三个内圆构成对称 Steiner chain。
- 每轮替换离当前点最远的圆并求 Descartes 新解，直到定位到当前层级。
- `uvApo.xy` 是所属圆局部坐标，`uvApo.z` 是半径；绘制层据此决定钟表、齿轮或螺丝。
- 大圆画钟盘和指针，中圆用角度 modulo 画齿，小圆画螺丝，半径层级直接驱动语义。
- 鼠标触发 circle inversion，改变 packing 映射方式，而不是改变绘制图标本身。

练习方向：
- 第一阶段专门学习 Descartes 配置。手动放置四个相切圆，显示 bend、圆心、半径和符号，用负曲率外圆包住三个内圆。练习重点是把“圆的半径”与“bend/曲率”的关系讲清楚，避免后面把外圆当成普通内圆处理。
- 第二阶段实现按像素局部求所属圆。不要生成全局圆列表，而是在 fragment 中对当前点迭代：找离当前点最远的圆、替换成 Descartes 新解、继续缩小所属层级。每轮把被替换圆用颜色闪一下，理解算法为什么适合像素局部判定。
- 第三阶段输出调试信息。分别显示所属圆局部坐标 `uvApo.xy`、半径 `uvApo.z`、迭代深度和最近边界距离；然后降低迭代次数观察小圆被截断的位置。这个阶段要确认层级信息稳定，再进入主题绘制。
- 第四阶段把数学层转成语义图案。先用半径阈值把大中小圆涂成三色，再逐步加入钟盘外圈、刻度、小时/分钟指针、齿轮角度 modulo、螺丝槽和 fill/stroke 抗锯齿。目标是看清“Apollonian 只提供局部坐标和层级，图案含义由绘制层赋予”。
- 第五阶段加入 circle inversion 交互。保持钟表/齿轮/螺丝绘制代码不变，只改变输入坐标映射，观察 packing 被反演拉伸、弯曲和重新分布。把它和 `mod` 网格重复做对照：一个来自相切圆递归和反演几何，一个来自线性周期空间。
- 第六阶段做原创主题替换。保留 Apollonian 层级与局部坐标，把钟表换成眼睛、机械孔、植物细胞或星图，检查哪些图案适合半径分级，哪些需要额外邻接关系。这个练习能避免把数学结构只学成单一钟表插画。
- 增加 Descartes/bend inspector。显示四圆配置、负 bend 外圆、三个内圆、圆心/半径/曲率和新解替换过程。
- 做局部所属圆迭代 stepper。每轮最远圆选择、Descartes 新圆、当前点局部坐标、半径层级、迭代深度和截断状态逐步显示。
- 建语义绘制层剥离。半径三色、钟盘外圈、刻度、指针、齿轮齿、螺丝槽、fill/stroke AA 和最终调色独立开关。
- 做 circle inversion 对照。原始 packing、鼠标反演、不同反演半径、与 `mod` 网格重复比较，说明它是反演几何而不是线性平铺。
- 前端展示建议：提供 bend-configuration diagram、circle-membership stepper、semantic-drawing layer peel、inversion interaction preview、theme-remix presets 和“数学 packing 到语义图案/CC BY 4.0”提示。

## 其他信息

### 可复用技巧

- Apollonian packing 不一定要显式生成所有圆，可以按当前点局部迭代找到所属圆。
- 半径层级可以直接驱动语义绘制：大圆画主体，小圆画装饰。
- `stroke`、`fill`、`sdfRect`、`sdfCircle` 组合足够画复杂 2D 图标。
- circle inversion 是给 2D packing 增加交互变化的有效方式。

### 局限

- 迭代深度固定，极小圆层级会被截断。
- 图案是局部判定绘制，不保留全局圆对象列表，做选择或编号不方便。
- 色彩和主题强绑定钟表装饰，作为通用 packing 可视化还要重写绘制层。

### 二次复查记录

这条应放进“圆反演、Apollonian packing 与语义绘制”章节。`apollonian` 不预生成全局圆列表，而是对当前像素局部求所属圆。初始四圆来自 Descartes configuration，一个外圆使用负 bend，三个内圆构成对称 Steiner chain；之后最多 7 次迭代，每次替换离当前点最远的圆，求 Descartes 新解。

绘制层的设计很值得学习。`apollonian` 返回的是当前点在所属圆局部坐标中的 `uvApo.xy` 和半径 `uvApo.z`，`scene` 再按半径分级：大圆画钟表，包含外圈、刻度、小时/分钟指针；中圆用角度 modulo 做齿轮；小圆画螺丝。这是“数学结构只提供层级和局部坐标，主题图案由后续语义层决定”的好例子。

鼠标交互通过 `inversion(uv, cos(radians(60.)))` 做 circle inversion，改变 packing 在平面上的映射。手册中应把它和普通 tiling 区分：这里的重复来自相切圆递归和反演几何，不是 `mod` 网格。

### 质量审计记录

审计结论：这条应归入“数学结构到语义图案”的 2D SDF 案例。它不是简单圆形装饰，而是用 Descartes configuration 局部求 Apollonian packing，再把半径层级映射成钟表、齿轮和螺丝。

教学拆解应先讲 bend。`apollonian` 使用四个相切圆的配置，外圆带负曲率，内圆由对称 Steiner chain 初始化；每次迭代找离当前像素最远的圆，把它替换为 Descartes 新解。它不需要生成全局圆列表，而是对每个像素求“我属于哪个圆”，这对 fragment shader 很重要。

绘制层应作为第二个重点。`uvApo.xy` 是点在所属圆内的局部坐标，`uvApo.z` 是半径；大圆用 `stroke/fill/sdfRect/sdfCircle` 画钟盘、刻度和指针，中圆用角度 modulo 画齿轮，小圆画螺丝。鼠标触发的 `inversion` 则演示 circle inversion 如何改变 packing 映射。

质量边界：源码标注 CC BY 4.0，可在署名条件下引用和改写。算法里对负 bend 圆的距离排序有经验性缩放，作者源码也标了疑问；教学时要说明这是面向视觉稳定的实现，不是严谨数学库。手册中可把它和普通 `mod` tiling 区分开。
