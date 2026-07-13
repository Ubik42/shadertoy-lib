# Voxel Pac-Man

```yaml
id: MlfGR4
name: Voxel Pac-Man
author: Nrx
source_url: https://www.shadertoy.com/view/MlfGR4
local_folder: assets/love-top-1000/000127-MlfGR4-Voxel_Pac-Man
thumbnail: assets/love-top-1000/000127-MlfGR4-Voxel_Pac-Man/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_voxel_pacman
```

## 简介

一个可在平滑 SDF 和体素化外观之间切换的 Pac-Man 场景。代码用 SDF 拼出 Pac-Man、gum、地面和 ghost，再用特殊追踪器在靠近表面时切入 voxel cell 检查，得到像素游戏角色变成三维方块体的效果。

## 视觉理解

缩略图是彩色体素 Pac-Man 场景：黄色 Pac-Man、绿色/青色 ghost 或 gum 物体，以及由小六边/方块感表面构成的路径。整体像电影《Pixels》风格的巨大像素游戏角色进入三维空间。

视觉重点是 voxelized 模式和 smooth 3D 模式之间的切换、Pac-Man/ghost 的 SDF 组合、以及高饱和 HSV 着色和 glow。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，无外部资源。`distScene(p, out P)` 构造场景距离和材质色相：Pac-Man 主体用球壳、眼睛和嘴部平面组合；gum 用沿 z 方向重复的球；ground 用余弦波地面；ghost 用球壳、眼睛和底部波浪裁切。返回的 `vec2(d, hue)` 同时表示距离和颜色类别。

`dist(inout p, ray, voxelized, rayLengthMax)` 是核心追踪器。它既能按普通 SDF sphere tracing 前进，也能在进入体素模式时检查当前 voxel、计算到下一个 voxel 边界的距离，并在 cell 内用 `distVoxel(fract(p+.5)-.5)` 渲染圆角小方块。这样同一套场景可以在 smooth 和 voxel 两种视觉之间切换。

`mainImage` 根据时间生成 `modeVoxel`、`mode3D` 和 `modeSwitch`，形成二维/三维、平滑/体素之间的过渡；鼠标可在 3D 模式下调整 yaw/pitch。命中后用 `normal`、diffuse/specular、阴影追踪和距离 fade 着色，并用 `glowCounter` 根据 march 次数叠加橙色 glow。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

### 教学拆解建议

- 本地动态预览，记录模式切换时间点和鼠标旋转行为。
- 抽出 smooth SDF -> voxelized render 的追踪器逻辑，作为体素化技巧卡。
- 和其它 voxel shader 对照，区分纯 voxel DDA 与本例的 SDF/voxel 混合方案。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间。辅助关联：Shader 内应用、小游戏、GUI 与文字系统、SDF 基元、布尔组合与 Raymarching、Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：核心样本。

学习说明：

一个可在平滑 SDF 和体素化外观之间切换的 Pac-Man 场景。代码用 SDF 拼出 Pac-Man、gum、地面和 ghost，再用特殊追踪器在靠近表面时切入 voxel cell 检查，得到像素游戏角色变成三维方块体的效果。

学习要点：
- `distScene` 先用平滑 SDF 定义 Pac-Man、gum、ghost 和地面，并把材质类别压到 hue；体素外观是渲染阶段切换出来的，不是原始几何定义。
- `dist` 在普通 SDF sphere tracing 和 voxel cell 检查之间切换：只有距离接近体素尺寸时才进入 `distVoxel(fract(p+.5)-.5)`。
- `modeVoxel`、`mode3D`、`modeSwitch` 让同一套 SDF 在二维/三维、平滑/体素之间演示，有助于区分“形体定义”和“视觉呈现”。
- voxel 模式会计算下一个 cell 边界距离，避免把整条射线都当纯 DDA 处理，成本比从相机一路扫格子低。
- `glowCounter` 用距离查询/march 次数近似能量光晕，不是物理体积光，但对游戏化体素风格很有效。

练习方向：
- 先只保留 `distScene` 的平滑 SDF，用纯色 hue 调试 Pac-Man、gum、ghost 和地面类别；确认角色/道具语义来自 SDF 定义，而不是体素阶段。
- 加入体素尺寸阈值，在接近表面时显示当前 cell 坐标和 `fract(p+.5)-.5` 局部位置；让学习者看到体素化只发生在表面附近。
- 写一个开关在 smooth 与 voxelized 之间切换，记录几何不变、呈现变化的部分；同一套 SDF 可以有平滑外观和方块外观两种表现。
- 对比纯 DDA 体素遍历、纯 SDF sphere tracing、接近表面切入 voxel cell 检查三种路线，说明本例为何成本更低、实现更直接。
- 输出 `glowCounter` 热力图，再和最终橙色 glow 对照，理解经验信号如何参与氛围；它是距离查询/步进次数近似，不是物理体积光。
- 分别测试 `modeVoxel`、`mode3D`、`modeSwitch`，截图记录 2D/3D、平滑/体素之间的过渡，方便教学书解释“定义”和“呈现”分离。
- 把 IP 角色替换成原创圆形怪物和道具，保留 SDF-to-voxel 追踪器作为可复用技巧。
- 记录它是 fan art 风险条目；教学重点是平滑 SDF 定义与体素化呈现的切换，不是角色资产复用。
- 做 ray step 调试表：当前 ray 长度、SDF 距离、体素边界距离、选用的前进距离、当前 cell id 和是否进入 voxel 模式逐步记录。SDF/voxel 混合追踪的关键就是每一步为什么这样走。
- 建立 cell size 敏感性实验：体素尺寸从大到小变化时，对比角色轮廓保持度、方块感、march 步数、glowCounter 强度和闪烁风险。体素化不是越细越好，太细会失去像素游戏语言。
- 前端做模式时间轴：显示 `modeVoxel`、`mode3D`、`modeSwitch` 的当前值，并允许冻结在 2D smooth、2D voxel、3D smooth、3D voxel 四个状态。这样能直接比较同一距离场的不同呈现。
- 将 `glowCounter` 单独作为热力层、最终 glow 层和关闭 glow 三版展示。它是经验增强信号，容易被误解成物理光或体积散射，需要在教学中明确来源。
- 与纯 voxel DDA 小场景做并排：一个从相机开始逐格遍历，一个先 sphere tracing 再表面附近体素检查。这个对照能说明本例适合“已有 SDF 场景转体素风格”，不适合替代所有体素世界渲染。

### 学习拆解与前端展示补充

- 这篇应作为 SDF 场景转体素风格的混合追踪案例。前端要把 smooth SDF 定义和 voxelized 呈现分开，避免把角色形体误认为原生体素资产。
- `distScene` 要有材质/hue 调试图：Pac-Man、gum、ghost、地面各自的 SDF 贡献和 hue 类别需要独立显示。
- 混合追踪步骤要逐帧记录：ray 长度、SDF 距离、当前 cell id、体素边界距离、选用步长、是否进入 voxel mode、`distVoxel` 局部坐标。
- 模式时间轴要可冻结：2D smooth、2D voxel、3D smooth、3D voxel 四个状态，加上 `modeVoxel/mode3D/modeSwitch` 当前值。
- 前端展示建议：做成“Voxel Pac-Man SDF-to-voxel 页”，包含 smooth/voxel 对照、混合追踪表、cell size 敏感性、glowCounter 热力层、纯 DDA 对照和 fan art/IP 风险提示。

## 其他信息

### 可复用技巧

- `distScene` 返回距离 + hue，可以把材质类别压进一个 `vec2`，适合短代码场景。
- 在 SDF 距离小于半个体素对角线时再进入 voxel 检查，能减少全程 DDA 的成本。
- 时间驱动的 `modeVoxel` 和 `mode3D` 可让同一 shader 演示多种渲染模式。
- `glowCounter` 用 march 调用次数估算 glow，简单但能增强体素能量感。

### 局限

- 场景是 fan art 方向，公开复用需要额外注意角色/IP 风险。
- 体素模式和 smooth 模式共用很多全局宏，扩展新角色前需要先理清距离函数组合。
- `MOUSE` 交互只在本地查看器支持鼠标输入时完整可见。

### 二次复查记录

这个条目应归到“SDF 到体素外观的混合渲染”，和纯 voxel DDA 分开。它的角色、gum 和 ghost 都先由 SDF 拼出来；体素感不是从一开始就逐格遍历整个世界，而是在距离接近体素尺寸时切换到 cell 内部的 `distVoxel` 判断。这个设计比纯 DDA 更适合已有 SDF 场景的风格化转换。

教学时要强调 `modeVoxel`、`mode3D` 和 `modeSwitch` 的意义：它不是单一静态画面，而是在二维/三维、平滑/体素之间做演示。读者可以从同一套距离函数看到两种表现，这对理解“几何定义”和“渲染呈现”之间的分离很有帮助。

`glowCounter` 是一个很 demo 的亮点。它没有真正计算体积光，而是用 march/距离查询次数估算能量感，越复杂或越接近表面的位置越容易积累橙色 glow。这个技巧不严谨，但很适合讲游戏化 shader 中常见的经验增强：当主结构已经可读时，便宜的计数信号也能承担氛围层。

### 质量审计记录

审计结论：这是 SDF 场景切换到体素外观的混合案例，应放在 geometry.voxel-grid / sdf-to-voxelized-style 节点。它不是从头做纯 voxel DDA，而是先用 SDF 定义 Pac-Man、gum、ghost 和地面，再在接近表面时进入 cell 内体素判断。

教学拆解应先看 `distScene()`：它返回距离和 hue，角色与场景都由球、平面、重复球和裁切 SDF 组合。再看 `dist()`：普通模式按 SDF sphere tracing 前进；体素模式下在距离小于体素阈值时检查当前 cell，计算到下一个 voxel 边界，并用 `distVoxel(fract(p+.5)-.5)` 渲染圆角小方块。`modeVoxel/mode3D/modeSwitch` 用时间展示 2D/3D、平滑/体素之间的过渡，`glowCounter` 用查询次数近似能量光晕。

质量边界：题材有 fan art/IP 风险，经验 glow 也不是物理体积光。手册中应把它作为“已有 SDF 如何转体素风格”的技巧卡，而不是角色资产模板。
