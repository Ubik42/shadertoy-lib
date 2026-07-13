# Lanterns

```yaml
id: 4sB3D1
name: Lanterns
author: iq
source_url: https://www.shadertoy.com/view/4sB3D1
local_folder: assets/love-top-1000/000127-4sB3D1-Lanterns
thumbnail: assets/love-top-1000/000127-4sB3D1-Lanterns/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_grid_lanterns_restricted
```

## 简介

一个使用 2D grid DDA 加速程序化灯笼场景的 raytracing 示例。每个格子隐式生成一盏灯，射线按格子遍历，只测试当前格子的球/杆，再用邻域解析公式近似 AO 和发光贡献。

## 视觉理解

画面是一片程序化灯笼/发光球森林：大量竖杆和球形灯头在暗背景中延伸，近处橙红色灯体非常明亮，远处逐渐雾化。它像一片抽象的夜间发光装置，而不是具体自然场景。

原始描述说明这是用 2D grid 加速 procedural content raytracing 的例子，光照无阴影所以速度快，ambient occlusion 半程序化半解析。源码顶部含非常严格的 iq 版权声明：只允许教育用途链接和未修改截图，不可托管/分发/改作/训练 AI 等。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass。`makeSphere(pos)` 用 grid cell 坐标 hash 出每个灯笼的位置、高度、半径和轻微动画；同一个 cell 还通过 `makeColor()` 和 `makeEmission()` 生成材质颜色和间歇发光强度。

`castRay(ro, rd)` 是性能核心：它在 xz 平面上做 2D DDA grid traversal，最多走 24 个 cell。每个 cell 只测试一个 procedural sphere 和一个竖直 cylinder/stem。命中后返回 `vec4(distance, hitType, cellX, cellZ)`，`hitType` 区分球、杆和地面。

着色阶段先计算命中物体的法线和材质，再混合两类遮蔽：一类是根据高度/法线的 procedural occlusion，另一类是 `occSphere()` 对邻近 cell 球体的解析 ambient occlusion。直接光照不是 shadow ray，而是 `emmSphere()` 对周围 8 邻域和本 cell 的发光球进行解析贡献累积。主函数还根据 `HW_PERFORMANCE` 在 2 和 8 个 VIS samples 间切换，并加入 DOF/镜头路径。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | - |

### 教学拆解建议

- 在知识库 rights 标记中突出“强限制，仅教育引用”。
- 与 grid traversal、procedural instancing、sphere AO 条目互链。
- 若前端展示源码，应提示该条不可作为生成/改写素材直接复用。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间。辅助关联：相机射线与解析几何求交、法线、阴影、AO 与基础光照、火焰、极光、闪电、等离子与能量线。难度 4，定位：核心样本。

学习说明：

一个使用 2D grid DDA 加速程序化灯笼场景的 raytracing 示例。每个格子隐式生成一盏灯，射线按格子遍历，只测试当前格子的球/杆，再用邻域解析公式近似 AO 和发光贡献。

学习要点：
- 无限/大规模重复对象场景可以用 grid traversal，只生成当前访问 cell 的几何。
- 将 cell id 作为随机种子，可让物体位置、大小、颜色和发光保持稳定。
- 周围格子的球体可用解析 AO/lighting 近似，避免发射大量 shadow rays。
- HW_PERFORMANCE 控制采样数，适合给复杂 shader 做质量/性能分级。

练习方向：
- 第一阶段做稳定 cell 实例。用 cell id 生成灯笼球的位置、高度、颜色、半径、摆动相位和发光强度，调试显示 cell 坐标、随机种子和局部坐标。镜头移动时同一格物体必须保持不跳变。
- 第二阶段实现 xz 平面 2D DDA。每进入一个 cell 只生成并测试该格的球、杆和地面，输出 traversal 顺序、当前 cell、最近命中 cell、累计步数和退出距离。核心是理解大规模重复场景的按需实例化。
- 第三阶段比较遍历与朴素实例。做一个小范围朴素遍历版本作为对照，记录对象数量、测试次数和帧率差异。让学习者看到 grid traversal 的价值不只是写法优雅，而是减少无关实例评估。
- 第四阶段拆灯笼几何。分别测试球体灯笼、细杆、地面、摆动偏移和发光半径，输出 hit id 和材质 id。程序实例场景必须能把每个 cell 内的局部几何分清。
- 第五阶段用邻域解析光照。用本格和 8 邻域解析发光贡献替代 shadow ray，分别显示近邻光照、远处雾光、环境项和 AO 近似；比较性能收益与真实遮挡缺失，说明 shadowless 解析近似的边界。
- 第六阶段建立质量档。加入 `HW_PERFORMANCE` 或等价参数，调整 DDA 步数、邻域范围、后处理强度、解析 AO 采样和最大距离；记录低、中、高三档画质与帧率差异。
- 第七阶段做原创变体。把灯笼换成路灯、萤火球、漂浮信标、城市窗格或节日灯阵，只复用 grid traversal、cell hash 实例化和解析光照近似思路，避免直接改作受限源码。
- 第八阶段写授权与边界。教学文档突出强授权限制：本条用于学习 cell traversal、稳定 hash 实例化和解析光照近似，不进入可复用代码、训练素材或模板集合。
- 增加 grid-DDA traversal viewer。显示 xz cell、当前 cell、跨越边界距离、访问顺序、最大 24 步、命中球/杆/地面和退出条件。
- 做 cell procedural instance 面板。展示 cell id hash、灯笼位置、高度、半径、颜色、发光强度、摆动相位和稳定随机种子。
- 建解析 AO/光照调试。显示 `occSphere` 邻域遮蔽、`emmSphere` 本格和 8 邻域发光贡献、shadowless 近似与真实 shadow ray 的差异。
- 做质量/权利边界页。提供 `HW_PERFORMANCE` 采样档、邻域范围、DDA 步数、DOF 开关、强限制版权说明和原创变体路线。
- 前端展示建议：提供 2D grid traversal stepper、cell-instance generator inspector、analytic AO/emission panel、quality-tier switch、rights-restricted badge 和“程序灯阵 grid traversal 概念学习非可改作素材”提示。

## 其他信息

### 可复用技巧

- 无限/大规模重复对象场景可以用 grid traversal，只生成当前访问 cell 的几何。
- 将 cell id 作为随机种子，可让物体位置、大小、颜色和发光保持稳定。
- 周围格子的球体可用解析 AO/lighting 近似，避免发射大量 shadow rays。
- `HW_PERFORMANCE` 控制采样数，适合给复杂 shader 做质量/性能分级。

### 局限

- 版权限制非常强，只应作为学习和引用 URL 使用；不要复制、改作、训练或直接集成。
- 光照是 shadowless 的解析近似，真实遮挡和全局光照都被省略。
- 每个 cell 只有一盏灯，结构规则性较强，变化主要来自 hash。

### 二次复查记录

这条的教学价值在“程序实例场景的 grid traversal”，同时权利边界必须明确。源码顶部声明非常严格，手册里应把它作为阅读、链接和概念学习案例。技术上，`makeSphere(cell)` 根据 cell id 稳定生成灯笼球的位置、高度和半径，`makeColor()`/`makeEmission()` 再给同一 cell 生成颜色和发光强度。

`castRay()` 是性能核心。它在 xz 平面做 2D DDA，射线每次跨入下一个 grid cell，只测试当前 cell 的球、杆和地面，最多 24 个 cell。这样场景看起来有大量灯笼，实际每条射线只生成并测试沿途访问到的少数 procedural objects。这个思路适合大规模重复物体、森林、灯阵、城市窗格等场景。

着色没有发 shadow ray，而是用解析近似：`occSphere()` 对周围球做 ambient occlusion，`emmSphere()` 对本格和 8 邻域发光球做直接贡献。`HW_PERFORMANCE` 控制 VIS samples，低性能走 2 sample，高性能走 8 sample。教学时可以和 `Sphere - occlusion` 互链：两者都展示解析球体遮蔽/贡献怎样替代大量采样。

### 质量审计记录

审计结论：这是大规模 procedural instance 场景的 2D grid DDA 加速案例，应放在 geometry.voxel-grid / grid traversal for procedural instances 节点。技术价值很高，但源码权利限制非常强，应作为阅读、链接和概念学习条目。

教学拆解应围绕 cell-local generation：`makeSphere(cell)` 用 cell id hash 出灯笼的位置、高度、半径和动画，`makeColor/makeEmission` 用同一 cell 生成稳定颜色和发光；`castRay()` 在 xz 平面做 DDA，最多访问 24 个 cell，每个 cell 只测试当前格子的球、杆和地面。着色阶段不用 shadow rays，而用 `occSphere()` 对邻域球做解析 AO，用 `emmSphere()` 累积本格和 8 邻域发光贡献。

质量边界：源码声明仅限教育用途链接和未修改截图，不适合复制、改作、训练或集成；光照也是 shadowless 近似。手册中应把它和解析 AO、procedural instancing、城市窗格/森林/灯阵类场景互链。
