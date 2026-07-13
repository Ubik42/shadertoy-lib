# Non-Euclidean world

```yaml
id: WsXcWn
name: Non-Euclidean world
author: tmst
source_url: https://www.shadertoy.com/view/WsXcWn
local_folder: assets/love-top-1000/000123-WsXcWn-Non-Euclidean_world
thumbnail: assets/love-top-1000/000123-WsXcWn-Non-Euclidean_world/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_non_euclidean_keyboard_feedback
```

## 简介

Non-Euclidean world 是一个以 face traversal 和 portal transition 构建的非欧几里得走廊场景。Buffer A 在多个 face 之间追踪射线和相机路径，生成柱体、拱门、地形、水面、激光和光照；Image pass 再加 SSAO、outline、glow 与键盘调试层。适合作为“非欧空间”“传送门拓扑”“SDF 建筑交互”的高价值样本。

## 视觉理解

这是一个非欧几里得空间走廊/遗迹场景。缩略图里能看到拱门、柱子、地面、水面或岩石材质，以及穿过空间的激光/发光路径。画面不是普通重复迷宫，而是通过“面之间的跳转”和曲率设定制造出不符合直觉的连接关系：高柱对应正曲率，拱柱对应负曲率，摄影机和激光沿闭合测地线运动。

它适合归入“非欧几里得空间”“portal/face traversal”“SDF 建筑”“键盘交互”“SSAO/outline 后处理”参考组。对 AI 检索尤其重要，因为用户问“空间弯曲、传送门、无限走廊、非欧式世界”时，它比普通 SDF 隧道更贴题。

原始标签：portal, laser, ssao, curvature, noneuclidean, geodesic。交互输入包括 Mouse、S、D、F。

## 代码理解与教学拆解

### 当前代码阅读

代码分 Common、Buffer A、Image。Common 定义键盘码、RGB565 打包/解包、SDF 基元、hit interval、距离函数和若干几何辅助。Buffer A 是主要渲染层，Image 做 SSAO、outline、叠加显示和 vignette。

Buffer A 的核心不是传统 raymarch 一个连续场，而是 `castRay()` 在多个 face 之间追踪。场景被拆成 face 0..3，每个 face 有自己的柱、拱、地形和水面。射线前进时遇到边界会通过 portal/face transition 进入另一个面，从而形成非欧几里得连接。`navigate()` 用同样规则推进摄像机和测地线路径，使相机运动也遵守空间拓扑。

几何上，`sdPillar()`、`sdArchA()`、`sdArchB()`、`sdFace0()` 到 `sdFace3()` 负责柱体、拱门和面内结构；`floorH()` 使用纹理生成地形/水面高度。命中后会做 POM 式地面细节、二次 cast 计算阴影/光照，并把颜色通过 `packColor()` 压进 buffer，同时把 glow 和 depth 写到额外通道。

Image pass 读取 Buffer A，解包颜色、深度和 glow。`ssao()` 使用 16 个邻域采样做屏幕空间遮蔽，`outline()` 生成轮廓增强。键盘 S 会切换叠加/灰度显示，D 和 F 分别影响 glow/light 的显示状态。鼠标可用来沿测地线路径 scrub。

Pass 结构：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 1: keyboard<br>0: buffer `4dXGR8` | 0: `4dfGRr` |
| Buffer A | buffer | `buffer_a.glsl` | 0: texture `52d2...17e5.jpg`<br>1: keyboard | 0: `4dXGR8` |
| Common | common | `common.glsl` | - | - |

### 教学拆解建议

- 作为“非欧几里得/portal 空间”的高优先参考样本保留。
- 二次深读应画出 face graph 和 `castRay()` 的状态转移，帮助人类学习。
- 本地查看器后续可增加键盘提示，方便测试 S/D/F 三个开关。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：相机射线与解析几何求交、多 Pass 管线、反馈 Buffer 与时间累积、Shader 内应用、小游戏、GUI 与文字系统、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：参考样本。

学习说明：

Non-Euclidean world 是一个以 face traversal 和 portal transition 构建的非欧几里得走廊场景。Buffer A 在多个 face 之间追踪射线和相机路径，生成柱体、拱门、地形、水面、激光和光照；Image pass 再加 SSAO、outline、glow 与键盘调试层。适合作为“非欧空间”“传送门拓扑”“SDF 建筑交互”的高价值样本。

学习要点：
- 非欧几里得效果可以通过 face graph 和 portal transition 实现，不必真的构建三维曲面。
- castRay() 和 navigate() 共享空间跳转规则，保证渲染和相机路径一致。
- Buffer 中打包颜色、depth、glow，再在 Image pass 做 SSAO/outline，是复杂场景的实用拆法。
- 键盘输入可以作为调试开关，控制 glow、light、overlay 等可视化层。

练习方向：
- 第一阶段先画 face graph，而不是读单个 SDF primitive。把 face 0..3 之间的 loop、side、inner、outer portal 连接画成有向图，标出穿越后位置、方向和 face id 如何变化。这个图是理解非欧效果的入口。
- 第二阶段实现最小 `traverseFace`。让射线在一个 face 内推进，检测普通 SDF 命中和 portal 边界；遇到 portal 时改写位置、方向、累计距离和 face id，再继续在新 face 中推进。先用纯色显示当前 face，确认拓扑跳转稳定。
- 第三阶段让 `castRay()` 和 `navigate()` 共享同一套 transition 规则。相机位置和渲染射线必须处在同一个离散拓扑里；如果相机只做普通欧式移动，而画面 ray 单独 portal 跳转，空间感会立刻崩掉。建议录制一段相机穿越调试视频。
- 第四阶段拆 Buffer A 的输出。把 packed color、depth、glow 和 face id 分别解包成调试图，确认复杂空间先生成可复用的 screen-space 数据，再交给 Image pass 统一做 SSAO、outline、overlay、glow 和 vignette。
- 第五阶段实现键盘调试层。用 S/D/F 或自定义按键切换 overlay、glow、light、face id、portal 边界和 depth，可视化状态变化。这里的交互不是装饰 UI，而是理解非欧拓扑和光路是否一致的必要工具。
- 最后在文档中写清边界：本例的“非欧”来自离散 face graph 与 portal transition，不是连续黎曼几何模拟。它适合游戏中的门后空间、不可能建筑、拓扑走廊和交互空间学习，不适合作为真实曲率物理模型。

## 其他信息

### 可复用技巧

- 非欧几里得效果可以通过 face graph 和 portal transition 实现，不必真的构建三维曲面。
- `castRay()` 和 `navigate()` 共享空间跳转规则，保证渲染和相机路径一致。
- Buffer 中打包颜色、depth、glow，再在 Image pass 做 SSAO/outline，是复杂场景的实用拆法。
- 键盘输入可以作为调试开关，控制 glow、light、overlay 等可视化层。
- 闭合测地线适合生成循环镜头，方便展示空间拓扑。

### 局限

- 代码量大，几何、拓扑和后处理耦合较深，初学者不适合从这里入门 raymarch。
- 本地预览若没有键盘/鼠标输入，只能看到默认自动路径，不能完整验证所有交互状态。
- 非欧效果来自离散 face 跳转，和物理意义上的连续曲率空间不是同一层级。
- 依赖纹理输入生成地面材质，缺失时地面细节会变弱。

### 二次复查记录

这篇适合放在“离散拓扑空间 / portal traversal”的高级章节。它最值得学习的不是单个拱门或柱子的 SDF，而是把场景拆成多个 face，再让射线、相机和激光都遵守同一套 face transition 规则。视觉上的非欧几里得感来自连接关系，而不是某个扭曲后处理滤镜。

源码里 face 是核心抽象。`sdFace0()` 到 `sdFace3()` 定义不同面内的柱、拱、地形和水面；`traverseFace0()` 到 `traverseFace3()` 负责在当前 face 内推进，检测 SDF 命中、loop portal、side portal、inner/outer portal，并在穿越边界时改写位置、方向和 face 编号。`castRay()` 只是不断根据当前 face 调用对应 traversal。

`navigate()` 和 `castRay()` 共享这套规则非常关键。相机沿闭合测地线移动时也调用 traversal，所以“人眼位置”和“渲染光线”处在同一个离散空间里。如果只对图像做 portal 后处理，相机运动和射线命中会不一致，空间感就会崩。

渲染管线也有教学价值。`Buffer A` 把颜色压成 RGB565 风格的两通道数据，用额外通道保存 glow 和 depth；`Image` 再解包，做 SSAO、outline、overlay、vignette，并用键盘 S/D/F 控制调试层、glow 和 light 显示。复杂空间先输出可复用的 screen-space G-buffer，再统一后处理，是工程上可借鉴的拆法。

手册里应明确它的“非欧”是离散面图和 portal transform，不是连续黎曼几何模拟。这个客观边界反而有价值：游戏里很多“非欧空间”“不可能建筑”“门后空间”正是用这种拓扑拼接实现的，成本和可控性都比真实曲率空间更适合实时效果。

### 质量审计记录

审计结论：这是离散 face graph / portal transition 实现非欧空间的高级案例，应放在 composition.large-scene-organization / portal topology traversal 节点。它的“非欧”不是连续曲率物理模拟，而是多个 face 之间的连接关系改变了射线、相机和激光路径。

教学拆解应把 face 当核心抽象：`sdFace0..3` 定义每个面内的柱、拱、地形和水面；`traverseFace0..3` 在当前 face 中推进，检测 SDF 命中、loop/side/inner/outer portal，并在穿越边界时改写位置、方向和 face id；`castRay()` 按当前 face 调用 traversal；`navigate()` 与 `castRay()` 共享规则，因此相机和渲染射线在同一拓扑中运动。Buffer A 输出 packed color/depth/glow，Image pass 再做 SSAO、outline、overlay 和键盘调试层。

质量边界：代码量大且交互依赖键盘/鼠标；非欧效果来自离散拓扑拼接。手册中应画 face graph 和 state transition，而不是从单个 SDF primitive 入手。
