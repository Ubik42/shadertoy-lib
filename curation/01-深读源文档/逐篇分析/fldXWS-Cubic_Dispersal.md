# Cubic Dispersal

```yaml
id: fldXWS
name: Cubic Dispersal
author: Tater
source_url: https://www.shadertoy.com/view/fldXWS
local_folder: assets/love-top-1000/000149-fldXWS-Cubic_Dispersal
thumbnail: assets/love-top-1000/000149-fldXWS-Cubic_Dispersal/thumbnail.jpg
render_sample: artifacts/render-samples/fldXWS-Cubic_Dispersal.png
deep_status: reviewed_visual_and_code_interactive_note
```

## 简介

动态递归细分立方阵列 shader。它在片元中用 `subdiv()` 递归切分平面区域，再把每个 cell 挤出成不同高度和颜色的 box SDF，用 raymarch、AO、specular 与简化次表面散射渲染出彩色积木地表。

## 视觉理解

本地截图是一大片青色、蓝紫色、洋红色的小立方块阵列，像被递归切分后的城市地表或像素积木地形。每个矩形 cell 的高度和颜色不同，边缘有圆角和高光，远处逐渐密集。原始说明提到按住鼠标可以 reveal perspective，本地截图使用默认视角，预览为完整视觉但没有做交互视角抽检。

原始标签包括：3d、raymarching、subdivision。描述说明它是 2D 版本的 3D extension，并引用了多个 subdivision / octree traversal 灵感来源。

## 代码理解与教学拆解

### 当前代码阅读

这是 single image pass。核心不是传统网格细分，而是在 shader 内递归切分 2D 区域，然后把切分结果挤出成 3D box SDF 进行 raymarch。

关键路径：

- `subdiv(vec2 p, float seed)` 从一个大矩形范围开始，按时间变化的 hash/sin 分割线递归切分区域，返回当前点所在 cell 的 center、dim、id 和面积。
- `ebox()` 是 IQ 风格 box SDF，用于圆角立方块距离。
- `map(vec3 p)` 调用 `subdiv(p.xz, seed)` 找到当前横截面 cell，再把 cell 的尺寸、id、时间扰动转成一组 box 距离和材质 id。
- `dibox()` 根据 ray direction 估计当前 box cell 的可跳步距离，是减少细分阵列 marching 成本的关键。
- `norm()` 对 `map()` 做中心差分获取法线。
- `mainImage()` 建相机、处理 `iMouse` 交互旋转、执行最多 `STEPS = 164` 次 raymarch，然后用 palette、diffuse、specular、AO 和简化 SSS 进行上色。

这个 shader 的学习重点是“对每个查询点动态算它属于哪个递归 cell”，而不是保存 subdivision 结果。它非常适合作为 procedural city / voxel field / recursive layout 的形态参考。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

### 教学拆解建议

- 与 `W3VXWc` 对照，整理 Tater / Shane 两种 subdivision traversal 写法差异。
- 尝试固定时间和相机，导出为可复用 procedural block landscape 模板。
- 把 `subdiv()` 抽成二维布局生成条目，供 UI/城市/镶嵌图案复用。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：体素、网格遍历与离散空间、半透明、次表面散射与有机材质、Hash、随机、噪声与 fBM。难度 4，定位：核心样本。

学习说明：

动态递归细分立方阵列 shader。它在片元中用 `subdiv()` 递归切分平面区域，再把每个 cell 挤出成不同高度和颜色的 box SDF，用 raymarch、AO、specular 与简化次表面散射渲染出彩色积木地表。

学习要点：
- 不需要保存 subdivision 树；对每个采样点重新遍历 split 规则，就能得到稳定 cell id 和尺寸。
- 用 cell 体积、id 或 hash 控制颜色和高度，可以快速生成程序城市、方块地形或抽象数据地貌。
- 对规则 box 阵列可加入 dibox() 这类 ray-to-cell-boundary 跳步估计，减少无效小步 raymarch。
- 鼠标交互只控制相机，不影响核心生成逻辑，便于把效果改成固定视角展示。

练习方向：
- 第一阶段只写 `subdiv(p, seed)`。每次查询点都重新走递归 split 规则，返回 cell center、dim、id、面积和 split depth，用 2D 调试色检查布局不会随视角或时间跳变。
- 第二阶段把 cell 数据挤出成 box field。用 cell id、面积、时间和 hash 控制高度、颜色和扰动，并单独输出 height、cell id、cell size 三张图，确认视觉变化来自同一套 cell 数据。
- 第三阶段拆形体读感。分别开关 `ebox()` 圆角、cell 缝隙、顶部高度扰动和侧面 bevel，对比普通方块阵列、圆角积木、城市地貌和数据柱状图四种读法。
- 第四阶段优化 tracing。实现 `dibox()` 或类似 ray-to-cell-boundary 跳步估计，把固定小步、普通 SDF marching 和 cell-aware marching 的步数/误差显示出来。
- 第五阶段恢复材质展示。加入 palette、AO、specular、简化 SSS、相机鼠标视角和时间动画，观察布局、几何、光照哪一层最影响彩色方块地表的成立。
- 第六阶段写工程边界。说明它没有保存 subdivision tree，也不是体素网格；学习重点是纯函数递归布局、局部 cell 数据和规则阵列中的跳步估计。
- 增加单点 subdivision 追踪器。点击一个位置时逐层显示 split 方向、split 位置、当前矩形范围、seed/id 和最终 cell，帮助理解“每次查询重新走树”而不是读取预存结构。
- 做时间固定与时间动画对照。固定 `iTime` 后把它当程序城市/数据地貌模板；打开时间后观察 cell 高度、颜色和 split 的稳定性，记录哪些参数适合做动画，哪些会造成结构跳变。
- 做 cell-aware marching 性能表。统计固定步进、普通 SDF raymarch、`dibox` 跳步三种方式的平均步数、漏检情况和边缘质量，形成规则 box field 的性能教学样本。
- 做布局迁移练习。把同一 `subdiv()` 数据分别映射成 3D 方块地形、2D UI 拼贴、城市楼块和抽象数据图，说明纯函数递归布局的价值不局限于 raymarch 场景。
- 前端学习页建议提供 2D subdivision 地图和 3D box field 联动；鼠标在 2D 地图选 cell，3D 视图高亮对应盒子，并显示 center、dim、id、height、material。

### 学习拆解与前端展示补充

- 增加 subdivision-query tracker。点击一个 2D 点时逐层显示 split axis、split position、current rect、seed/id、center、dim、area 和最终 cell。
- 做 2D-layout-to-3D-field linked view。左侧显示 `subdiv()` cell 地图，右侧高亮对应 box，高度、颜色、圆角、材质都由同一个 cell 数据驱动。
- 建 cell-aware marching benchmark。对比固定步进、普通 SDF raymarch、`dibox` 边界跳步的平均步数、miss/overstep 风险、边缘质量和帧率。
- 做 time-and-camera control panel。提供固定时间、动画时间、默认相机、鼠标 perspective reveal 四种状态，区分生成逻辑和交互视角。
- 前端展示建议：提供 2D/3D linked subdivision inspector、cell data table、height/material debug maps、marching performance chart、mouse perspective toggle、license-unknown badge 和“纯函数递归布局挤出方块地貌非预存体素树”提示。

## 其他信息

### 可复用技巧

- 不需要保存 subdivision 树；对每个采样点重新遍历 split 规则，就能得到稳定 cell id 和尺寸。
- 用 cell 体积、id 或 hash 控制颜色和高度，可以快速生成程序城市、方块地形或抽象数据地貌。
- 对规则 box 阵列可加入 `dibox()` 这类 ray-to-cell-boundary 跳步估计，减少无效小步 raymarch。
- 鼠标交互只控制相机，不影响核心生成逻辑，便于把效果改成固定视角展示。

### 局限

- 代码注释中说明优化不多，`STEPS = 164` 对较弱设备可能偏重。
- 交互视角依赖 `iMouse`，本批只验证默认视角截图。
- 递归切分靠时间驱动，若用于静态设计资产，需要固定 `iTime` 或抽出 seed。

### 二次复查记录

这篇应放在“递归细分布局 -> 3D box field”的专题里。它不是预生成 subdivision tree，而是每次查询点时在 `subdiv(p.xz, seed)` 中重新走一遍切分规则，得到当前点所属 cell 的中心、尺寸、id 和面积。这个思路很适合 shader：不用存数据，只要 split 规则确定，任何采样点都能自洽地知道自己在哪个块里。

`map` 把二维 cell 结果挤出成三维 box，高度、颜色和扰动都来自 cell id/面积/时间。`dibox` 是很关键的优化提示：规则盒阵列里可以估算 ray 到当前 cell 边界的距离，减少在空隙或大块内部的小步前进。这让它不仅是漂亮积木地形，也能作为程序城市、数据地貌、递归 UI 布局的基础思路。

教学时要把它和普通 voxel grid 分开。这里没有固定分辨率体素，也没有八叉树存储；“递归细分”是一个纯函数布局，每个像素、每个 raymarch 采样点按同样规则重新计算。这种思想对 shader 很重要。

### 质量审计记录

审计结论：这是纯函数递归细分布局挤出为 3D box field 的案例，源码没有明确统一许可证。它应放在“递归布局/程序城市/数据地貌”交叉章节，而不是普通 voxel 或网格细分。

教学拆解应先讲 `subdiv(p.xz, seed)`：每次查询点都重新走同一套 split 规则，得到当前 cell 的中心、尺寸、id 和面积；`map` 再把 cell 挤出成不同高度/颜色的圆角 box；`dibox` 利用当前 cell 边界估计跳步，减少规则阵列中的无效小步。

质量边界：没有保存 subdivision tree，也不是固定分辨率体素；默认时间和鼠标影响展示。手册中应把它与 `Random Subdivision Traversal` 对照，总结两类 subdivision traversal 写法。
