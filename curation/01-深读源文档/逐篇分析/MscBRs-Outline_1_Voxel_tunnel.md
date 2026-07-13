# Outline #1: Voxel tunnel

```yaml
id: MscBRs
name: Outline #1: Voxel tunnel
author: lsdlive
source_url: https://www.shadertoy.com/view/MscBRs
local_folder: assets/love-top-1000/000138-MscBRs-Outline_1_Voxel_tunnel
thumbnail: assets/love-top-1000/000138-MscBRs-Outline_1_Voxel_tunnel/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_voxel_tunnel_dda_livecoding_deep
```

## 简介

一个 live-coding 风格的体素隧道 shader。它沿弯曲路径放置相机，用简短的距离函数定义 inverted cylinder tunnel 和移动 octahedron，但射线推进不是普通 sphere tracing，而是 3D DDA：从当前 voxel 中心开始，比较到 x/y/z 三个网格边界的距离，每次跨入最近的相邻 voxel，并用 `de(p)<0` 判断命中。体素面方向、glow accumulation、红色环和 fog 共同生成高速穿越的彩色块状隧道。

在学习地图里，它是区分 SDF raymarch 和 voxel grid traversal 的好案例：两者都可以问 `de(p)`，但前进策略完全不同，视觉风格也完全不同。

## 视觉理解

缩略图是高速穿越彩色体素隧道的画面。画面由大块红、粉、青、蓝色半透明方块组成，中心有强烈透视收缩，远处像一个不断延伸的方形通道。它不是平滑 SDF 隧道，而是明显的 voxel grid：边界呈块状、颜色按体素面变化，并带有雾化和 glow。

这个 shader 来自 demoparty shader showdown 语境，作者说明它是在 25 分钟 live-coding 竞赛里写出的。它的教学价值不在代码多完整，而在非常紧凑地展示了 3D grid traversal / DDA 如何替代普通 sphere tracing，做出体素化 tunnel。

它适合放在“体素遍历与网格 raycast”章节。对学习者来说，它能解释为什么 voxel shader 不一定要每步走一个距离场安全距离，而可以沿网格边界逐格前进。

## 代码理解与教学拆解

### 当前代码阅读

源码是单 Image pass，无外部媒体。作者注释里提到算法参考了社区实现，并声明为 Shadertoy 默认 CC-BY-NC-SA。

`path(t)` 定义隧道中心线：

```glsl
float a = sin(t*.2 + 1.5), b = sin(t*.2);
return vec2(2.*a, a*b);
```

相机 `ro` 和目标点 `ta` 都沿 z 方向高速前进，并把 xy 加上 `path(z)`，形成弯曲隧道。相机基向量由 `fwd/right/up` 组成，`rd.xy *= r2d(...)` 又加入一点滚转，让飞行更有动感。

距离函数 `de(p)` 先把点移动到当前路径中心：

```glsl
p.xy -= path(p.z);
float d = -length(p.xy) + 4.;
```

这是一条 inverted cylinder tunnel：圆柱内部和外部的符号关系被用来判断隧道空间。随后代码再添加一个移动 octahedron：

```glsl
d = min(d, dot(p, normalize(sign(p))) - 1.);
```

这不是主结构，而是竞赛中后期加入的块状扰动。`g += .015 / (.01 + d*d)` 是经典 glow accumulation 变体；在这里它不只让边缘发光，还会给颜色 patchwork 和透明体素感提供能量。

最关键的是主循环中的 3D DDA：

```glsl
vec3 p = floor(ro) + .5;
vec3 drd = 1. / abs(rd);
rd = sign(rd);
vec3 side = drd * (rd * (p - ro) + .5);
```

`p` 是当前体素中心，`drd` 是沿每个轴跨过一个 voxel 需要的 ray 参数增量，`side` 是到下一个 x/y/z voxel 边界的距离。循环里不做 sphere tracing，而是：

```glsl
mask = step(side, side.yzx) * step(side, side.zxy);
side += drd * mask;
p += rd * mask;
```

`mask` 选出最近要跨过的轴，然后把 `p` 推进到相邻体素。每经过一个 voxel，就用 `de(p) < 0.` 测试这个体素中心是否进入隧道/物体场。这样 ray 是按网格格子走的，所以画面天然呈体素块状。

着色也很简短：`mask` 决定当前命中的面方向，因此 `length(mask * vec3(1., .5, .75))` 给不同轴一个颜色权重；随后在蓝紫色之间混合，加上 `g*.4` glow、随 z 和时间变化的红色环，再用 `exp(-.001*t*t)` 做远处雾化。

### 教学拆解

建议按六步读：

1. 先读 `path` 和相机。弯曲路径决定 tunnel 的飞行方向。
2. 再读 `de`。它提供 tunnel/octrahedron 的符号测试和 glow 累积。
3. 再读 DDA 初始化：`floor(ro)+.5`、`drd`、`side` 分别代表当前体素、轴向步长和到边界距离。
4. 再读 `mask`。这是 DDA 的核心：选择最近的轴，并跨入下一个 voxel。
5. 再读 `if (de(p) < 0.) break`。这里说明命中测试发生在体素中心，而不是连续表面。
6. 最后读颜色和 fog。面方向、glow、红环和距离雾负责把几何遍历变成 demoscene 画面。

练习时可以把 sphere tracing 注释块恢复出来，对比同一个 `de` 在 sphere tracing 和 DDA 下的视觉差异；再关闭 `g`，观察 glow 对透明体素感的贡献；最后把 voxel 步长或循环次数调低，看块状隧道如何断裂。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间。辅助关联：SDF 基元、布尔组合与 Raymarching、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 2，定位：案例样本。

学习说明：

一个 live-coding 风格的体素隧道 shader。它沿弯曲路径放置相机，用简短的距离函数定义 inverted cylinder tunnel 和移动 octahedron，但射线推进不是普通 sphere tracing，而是 3D DDA：从当前 voxel 中心开始，比较到 x/y/z 三个网格边界的距离，每次跨入最近的相邻 voxel，并用 `de(p)<0` 判断命中。体素面方向、glow accumulation、红色环和 fog 共同生成高速穿越的彩色块状隧道。

在学习地图里，它是区分 SDF raymarch 和 voxel grid traversal 的好案例：两者都可以问 `de(p)`，但前进策略完全不同，视觉风格也完全不同。

学习要点：
- `de` 仍然像 SDF 一样定义弯曲 inverted cylinder tunnel、移动 octahedron 和 glow 接近度，但主循环不用距离作为步长。
- DDA 初始化中的 `floor(ro)+.5`、`drd=1./abs(rd)`、`side` 分别表示当前 voxel 中心、跨一格成本和到下个边界距离。
- `mask = step(side, side.yzx) * step(side, side.zxy)` 选择最近轴并跨入相邻 voxel，面方向 mask 同时成为体素着色信号。
- 每进入一个新 voxel 才用 `de(p)<0` 测试中心点占用，因此视觉天然是块状体素，而不是平滑表面。
- `g += .015/(.01+d*d)` 的距离接近度 glow 弥补中心采样的硬块感，形成 livecoding 风格透明能量层。

练习方向：
- 把同一个 `de` 分别用 sphere tracing 和 3D DDA 渲染，做一张推进策略对照图。同一个场函数在 sphere tracing 下会读成连续隧道，在 DDA 下会读成块状体素，这个对照是理解本篇的核心。
- 输出 `mask` 颜色图，确认每次跨格选中的轴与最终方块面方向一致。`mask` 不只是推进用的内部变量，它也直接提供体素面法线/面方向，是体素着色的基础信号。
- 关闭 `g` glow，只保留 DDA 命中颜色，再恢复 glow 观察透明体素感的来源。没有 glow 时画面会更硬、更像栅格碰撞；恢复 near-field glow 后，块状隧道会有能量层和深度感。
- 改变 voxel 尺度或最大步数，观察中心采样带来的断裂、漏判和块感变化。中心点 occupancy test 很便宜，但几何精度不等于连续表面，步数过低或格子过大时会明显漏判。
- 把 `path(z)` 固定成直线，再恢复弯曲路径和滚转，观察高速穿越感如何来自相机路径。体素遍历负责块状空间，路径函数负责飞行方向和压迫感。
- 用同一 DDA 框架替换成栅格迷宫或 Minecraft 风 occupancy，保留面方向着色。这样可以把本篇从 livecoding 隧道迁移到更通用的 voxel raycast 练习。
- 对单条 ray 做 DDA 表格：记录当前 voxel、`side.x/y/z`、被选中的 `mask`、推进轴和累计步数。体素遍历最难的是理解“为什么下一格是这个轴”，表格比只看最终画面更清楚。
- 对比中心点 occupancy 和子采样 occupancy：同一个 voxel 只测中心、测 2x2x2 子点、测近似距离最小值三版。这样能解释 livecoding 版本为何便宜，也能说明漏判来自哪里。
- 做性能/视觉边界：最大步数、voxel 尺度、glow 强度、fog 强度和路径速度逐项扫描。体素 tunnel 很容易靠 glow 掩盖几何问题，教学版要把掩盖前后的样子都展示出来。

### 学习拆解与前端展示补充

- 这篇应作为 3D DDA 体素遍历入门。前端要把同一个 `de` 的 sphere tracing 和 DDA 结果并排显示，突出推进策略差异。
- DDA 表格要逐步展示：当前 voxel、`side.x/y/z`、`drd`、选中的 `mask`、推进轴、累计步数和 `de(p)<0` occupancy。
- 面方向要可视化：`mask` 法线/颜色图、x/y/z 面权重和最终体素面着色。
- Glow 掩盖关系要拆：关闭 glow、只看 occupancy、恢复 `g`、调 fog/红环，说明 demoscene 观感如何包裹硬块几何。
- 前端展示建议：做成“Outline Voxel Tunnel DDA 页”，包含 path 相机、DDA 步进动画、center/subsample occupancy 对照、glow/fog 参数扫描和 CC-BY-NC-SA livecoding 边界提示。

## 其他信息

### 可复用技巧

- 3D DDA 适合 voxel、Minecraft 风格空间、栅格迷宫和体素隧道。
- `mask = step(side, side.yzx) * step(side, side.zxy)` 是选择最近轴的紧凑写法。
- 可以把连续距离函数用作 voxel occupancy test，让 SDF 形体呈现体素化外观。
- 在 `de` 中累计 glow 能以很低成本增加能量感和透明层次。
- 面方向 mask 可以直接转成颜色或法线，是体素着色的基础信号。

### 局限

- 作者标注为 CC-BY-NC-SA，复用需要保留非商用/署名/相同方式共享约束。
- 这是 live-coding 作品，部分结构更偏效果优先，不是严谨体素引擎。
- 命中测试在 voxel 中心进行，几何精度和连续 SDF 不同。
- 颜色和 glow 很依赖经验参数，适合 demoscene 风格，不适合物理材质参考。

### 二次复查记录

这条是“连续距离函数如何转成体素遍历视觉”的好教材。`de(p)` 本身仍像 SDF：先用 `path(p.z)` 弯曲坐标，再定义 inverted cylinder tunnel 和移动 octahedron，并在距离附近累积 `g += .015 / (.01 + d*d)`。但主循环没有用距离值作为安全步长，而是使用 3D DDA 沿网格边界跨 voxel，这就是它看起来块状、像体素隧道的根本原因。

DDA 初始化值得逐行讲：`p = floor(ro) + .5` 把起点落到当前 voxel 中心，`drd = 1. / abs(rd)` 是射线跨过一个格子的轴向参数增量，`side` 记录到下一个 x/y/z 边界的距离。循环里的 `mask = step(side, side.yzx) * step(side, side.zxy)` 选择最近边界所在轴，然后只沿这个轴推进 `side` 和 `p`。每进入一个新 voxel，就用 `de(p) < 0.` 测试中心点是否进入体积。

教学时可以把它和普通 sphere tracing 隧道并排讲：同一个场函数，march 策略不同，视觉语言完全不同。体素面方向由 `mask` 提供，因此颜色可以直接按 x/y/z 面变化；glow accumulation 则弥补 DDA 中心采样的硬块感，让画面有透明发光层。复用时适合做 voxel tunnel、栅格迷宫、Minecraft 风格 raycast 和体素化 SDF，不适合作为连续光滑表面的法线参考。

### 质量审计记录

审计结论：这是 live-coding 风格的 3D DDA 体素隧道案例，源码标注 Shadertoy 默认 CC-BY-NC-SA。它应放在 geometry.voxel-grid / voxel ray traversal 节点，而不是平滑 SDF tunnel 或普通 raymarch 分类。

教学拆解应明确“场函数”和“推进策略”分离：`de` 仍定义弯曲 inverted cylinder tunnel、octahedron 和 glow 累积，但主循环用 `floor(ro)+.5` 初始化当前 voxel，`drd` 记录轴向跨格成本，`side` 记录到下一个网格边界的距离，`mask` 选择最近轴并跨入相邻 voxel，再用 `de(p)<0` 对 voxel 中心做 occupancy test。面方向 mask 直接提供体素着色信号。

质量边界：中心点采样的几何精度不同于连续 SDF 表面，颜色和 glow 偏 demoscene 经验参数。手册中应配 sphere tracing 与 DDA 的对照流程，帮助学习者理解同一个 `de` 在不同 traversal 下会变成不同视觉。
