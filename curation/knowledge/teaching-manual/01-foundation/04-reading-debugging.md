# 1.4 读 ShaderToy 工程、拆函数与调试

[返回教学手册目录](../README.md)

所属阶段：基础语言：坐标、形状、随机与读代码

建立读源码顺序：先找 pass、入口、相机、map、shade、后处理，再记录可复用函数。

## 学习定位

### 要掌握的概念

- Image/Buffer/Sound pass
- mainImage
- Common
- 宏开关
- 材质 ID
- 调试视图

### 练习目标

- 给一个 shader 画函数调用图
- 把大型 shader 拆成相机/几何/材质/后期四块
- 记录一个可复用函数库

### 读法

先看最终画面和 `mainImage`，再找坐标变换、mask、调色函数。不要急着读所有宏，先把每个像素如何变色讲清楚。

### 读代码与可视化调试分层读法

这一章专门训练“看懂 shader 怎么工作”。读法要把算法过程可视化，而不是只盯最终图：

| 层级 | 代表案例 | 学习重点 |
|---|---|---|
| 交互课程 | #91 Raymarching tutorial、#646 Let's Make A Ray Marcher | 用按钮/章节切换把一个 renderer 拆成课程，学习如何按概念逐步打开复杂度。 |
| 步进可视化 | #395 SDF Tracing Visualization | 把 ray step、命中阈值、最短距离和失败路径画出来，训练调试 sphere tracing 的直觉。 |
| 元调试场景 | #152 Raymarching in Raymarching | 把算法过程本身变成可渲染几何，适合理解“看不见的循环状态”如何被外显。 |
| 场可视化 | #711 2D Vector Field Flow | 用线、粒子或颜色把向量场/速度场显示出来，适合调试流体、噪声梯度和运动方向。 |

这章的练习不是复刻画面，而是给任意复杂 shader 加 debug view：显示 uv、法线、步数、材质 ID、深度、密度或速度。先学会看中间量，后面才容易改 shader。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #91 [SH17C] Raymarching tutorial / 完全用 Shadertoy 实现的 raymarching 交互教程 | 已深读，已有二次复查记录（reviewed_visual_and_code_raymarching_courseware_cc_by_nc_sa） | 一个完全用 Shadertoy 实现的 raymarching 交互教程。它用 buffer 保存幻灯片状态和相机，用多个 scene mode 分阶段展示 SDF、ray、march step、交点、法线和光照，再用字体 pass 叠加… | [doc](../../../deep-generated/shaders/4dSfRc-_SH17C_Raymarching_tutorial.md) |
| #646 [SH17C] Let's Make A Ray Marcher / 交互式 raymarching 教程 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_tutorial） | 交互式 raymarching 教程 shader。它用 Buffer A 绘制教程文字、按钮、示意图和预览框状态，Image pass 保留用户可编辑的 _mainImage()，让学习者逐步实现 SDF、sphere tracing、… | [doc](../../../deep-generated/shaders/MdBfRK-_SH17C_Let_s_Make_A_Ray_Marcher.md) |
| #395 SDF Tracing Visualization / 用于解释 SDF sphere tracing 的可视化 sh... | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个用于解释 SDF sphere tracing 的可视化 shader。它先在 GLSL 中搭建 2D 矢量绘图层，再把 SDF 场景、射线步进、当前安全半径、等值线和方向箭头画成教学图。 | [doc](../../../deep-generated/shaders/lslXD8-SDF_Tracing_Visualization.md) |
| #152 Raymarching in Raymarching / 把 raymarching 过程本身 raymarch 出来的... | 已深读，已有二次复查记录（reviewed_visual_and_code_raymarching_process_visualization_quality） | 一个把 raymarching 过程本身 raymarch 出来的教学 shader。它先渲染球体和地板场景，再在同一 3D 空间中构造屏幕平面、射线方向、步进圆球、步长半径和路径线段，并对这些教学 gizmo 再次 raymarch，从… | [doc](../../../deep-generated/shaders/wlSGWy-Raymarching_in_Raymarching.md) |
| #711 2D Vector Field Flow / 矢量场/速度场可视化工具 | 已深读，已有二次复查记录（reviewed_visual_and_code_vector_field_visualization） | 一个矢量场/速度场可视化工具。它按固定 tile 采样向量，用隐式距离绘制抗锯齿箭头，同时把逐像素向量映射成背景颜色，适合调试流体、光流、速度 buffer 或 flow map。 | [doc](../../../deep-generated/shaders/4s23DG-2D_Vector_Field_Flow.md) |

### 横向比较顺序

- SDF 基元、布尔组合与 Raymarching：3 个。先读 #91 [SH17C] Raymarching tutorial / 完全用 Shadertoy 实现的 raymarching 交互教程、#395 SDF Tracing Visualization / 用于解释 SDF sphere tracing 的可视化 sh...、#152 Raymarching in Raymarching / 把 raymarching 过程本身 raymarch 出来的...，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- Shader 内应用、小游戏、GUI 与文字系统：1 个。先读 #646 [SH17C] Let's Make A Ray Marcher / 交互式 raymarching 教程 shader，比较输入、状态、控件绘制、字体编码、碰撞/规则和图形输出之间的职责划分。
- 2D 形状函数、mask 与抗锯齿：1 个。先读 #711 2D Vector Field Flow / 矢量场/速度场可视化工具，比较局部坐标、距离函数、填充/描边、`fwidth` 或解析过滤，以及图案如何扩展成动画或材质。

本章学习目标：建立读源码顺序：先找 pass、入口、相机、map、shade、后处理，再记录可复用函数。

## 本章技术分布

- Shader 数量：5
- 难度范围：2-3
- 角色结构：教程 5
- 预览能力：完整可预览 4，视觉可预览 1
- 整理质量：初次深读 5，二次复查 5，二次审计候选 3

高频辅助技术：

| 技术路径 | 数量 |
|---|---:|
| 技术实现/几何生成/SDF_Raymarching | 5 |
| 技术实现/运行能力/可完整预览 | 4 |
| 技术实现/音视频与输入/纹理采样 | 3 |
| 技术实现/运行能力/依赖键盘_鼠标交互 | 3 |
| 技术实现/运行能力/依赖外部媒体 | 3 |
| 技术实现/后处理/抗锯齿 | 2 |
| 技术实现/渲染与材质/法线_阴影_AO | 2 |
| 技术实现/音视频与输入/鼠标 | 2 |
| 技术实现/状态与模拟/多 Pass 管线 | 2 |
| 技术实现/后处理/色调映射 | 1 |
| 技术实现/几何生成/解析几何求交 | 1 |
| 技术实现/几何生成/曲线_线段距离 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### SDF 基元、布尔组合与 Raymarching（3）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/运行能力/可完整预览、技术实现/运行能力/依赖键盘_鼠标交互。 本章目标仍然是：建立读源码顺序：先找 pass、入口、相机、map、shade、后处理，再记录可复用函数。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #91 [SH17C] Raymarching tutorial / 完全用 Shadertoy 实现的 raymarching 交互教程 | 3 | 教程 | Shader 也可以做课件：状态 buffer + 字体 pass + 场景 pass。；教学可视化最好把同一个场景拆成多个 mode，逐步暴露概念。；交互幻灯片的状态可以存在几… |
| #395 SDF Tracing Visualization / 用于解释 SDF sphere tracing 的可视化 sh... | 3 | 教程 | 教学型 shader 可以先实现小型 2D drawing DSL，再复用它绘制算法状态。；SDF tracing 的关键可视元素是 ray、当前点、distance radiu… |
| #152 Raymarching in Raymarching / 把 raymarching 过程本身 raymarch 出来的... | 3 | 教程 | 教学可视化可以把算法状态也建成 SDF 几何，再用同一个 renderer 显示。；sceneTrace 与 gizmoTrace 分离，可避免教学对象干扰真实场景命中。；对 r… |

## 案例详解

### #91 [SH17C] Raymarching tutorial / 完全用 Shadertoy 实现的 raymarching 交互教程

- 原站：https://www.shadertoy.com/view/4dSfRc
- 深读：[doc](../../../deep-generated/shaders/4dSfRc-_SH17C_Raymarching_tutorial.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 读 ShaderToy 工程、拆函数与调试
- 难度与角色：3 / 教程，优先级 100
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_raymarching_courseware_cc_by_nc_sa）
- 技术标签：SDF 基元、布尔组合与 Raymarching、Shader 内应用、小游戏、GUI 与文字系统、多 Pass 管线、反馈 Buffer 与时间累积、解析几何求交、SDF_Raymarching、键盘、纹理采样、法线_阴影_AO
- Pass/Input：pass buffer 4，image 1；input buffer 11，texture 2，keyboard 1；预览 视觉可预览

**为什么读它**

一个完全用 Shadertoy 实现的 raymarching 交互教程。它用 buffer 保存幻灯片状态和相机，用多个 scene mode 分阶段展示 SDF、ray、march step、交点、法线和光照，再用字体 pass 叠加说明文字和代码片段。

**做法拆解**

多 pass 结构很像小型课件引擎。Buffer A 保存 slide 状态、相机、当前页和用户交互；createSlideData 定义每张幻灯片的标题、正文、代码范围、相机和场景模式。Buffer B 渲染三维场景和教程示意：map_0 到 map_6 逐步加入 ray origin、screen、intersection、march steps、normal 等教学元素，softshadow、calcAO、render 组成最终示例。 Buffer D 用字体纹理手写 drawStr 渲染标题、正文和代码，Image pass 将上一页、当前三维图和字体层按 slide fade 混合。

**独特亮点**

Shader 也可以做课件：状态 buffer + 字体 pass + 场景 pass。；教学可视化最好把同一个场景拆成多个 mode，逐步暴露概念。；交互幻灯片的状态可以存在几个 texel 寄存器里。

**学习动作**

- 给一个 shader 画函数调用图
- 把大型 shader 拆成相机/几何/材质/后期四块
- 记录一个可复用函数库

**对照阅读**

#646 [SH17C] Let's Make A Ray Marcher / 交互式 raymarching 教程 shader、#152 Raymarching in Raymarching / 把 raymarching 过程本身 raymarch 出来的...、#395 SDF Tracing Visualization / 用于解释 SDF sphere tracing 的可视化 sh...、#711 2D Vector Field Flow / 矢量场/速度场可视化工具

**边界与注意**

- 批量截图只能停留在第一页，无法代表完整教程内容。
- 需要键盘输入翻页；后续自动分析可考虑模拟按键录制多个页。
- 许可证为 CC BY-NC-SA 4.0，后续复用要注意。

### #646 [SH17C] Let's Make A Ray Marcher / 交互式 raymarching 教程 shader

- 原站：https://www.shadertoy.com/view/MdBfRK
- 深读：[doc](../../../deep-generated/shaders/MdBfRK-_SH17C_Let_s_Make_A_Ray_Marcher.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 读 ShaderToy 工程、拆函数与调试
- 难度与角色：3 / 教程，优先级 97
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_tutorial）
- 技术标签：Shader 内应用、小游戏、GUI 与文字系统、SDF 基元、布尔组合与 Raymarching、多 Pass 管线、反馈 Buffer 与时间累积、SDF_Raymarching、鼠标、纹理采样、色调映射、法线_阴影_AO
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 1；预览 完整可预览

**为什么读它**

交互式 raymarching 教程 shader。它用 Buffer A 绘制教程文字、按钮、示意图和预览框状态，Image pass 保留用户可编辑的 _mainImage()，让学习者逐步实现 SDF、sphere tracing、法线和光照，是 shader 教学界面设计的优秀参考。

**做法拆解**

这是 buffer + image 的教程容器。Image pass 中用户可编辑的 _mainImage() 初始只输出渐变；真正教程 UI、文字、按钮、示意图和状态记录在 Buffer A 中。 关键路径： - image.glsl 只有一个 _mainImage() 和不可改 wrapper。wrapper 从 iChannel3 读取教程 frame，把用户 shader 输出嵌入教程预览框，再混合 Buffer A 输出的 UI 覆盖层。 - Buffer A 顶部用注释保存最终 ray marcher 示例，包括 Sphere()、Scene()、Rotate()、ray marching loop、normal 差分和 lighting。 - text[]、lines[]、pages[] 把整篇英文教程压成 uint 数组，WallOfText() 用字体纹理绘制页面文字。 - Button() 负责上一页、下一页、缩放按钮，并把点击状态写回 buffer 的前几个像素。 - SphereMarchDiagram() 和 RayLaunchDiagram() 用 2D 图形绘制 sphere tracing 过程和 ray launch 示意图。 - Buffer A 末尾把 frame、mouse、page、button timing 写入 buffer，下一帧继续读取，实现纯 shader UI 状态。 这个样本的价值是“教学 shader 的包装方式”：它不仅展示 raymarching，还把教程文案、演示图、练习窗口和 UI 状态都内嵌进 Shadertoy。 Pass 结构如下： | Pas…

**独特亮点**

把教程 UI 做成 buffer overlay，Image pass 只保留可编辑练习代码，可以降低学习者认知负担。；用 uint 数组编码文本页和行索引，适合在 shader 内嵌长文档。；示例代码、最终答案和扩展建议可以放在注释中，运行时只绘制必要引导。；纯 shader 按钮状态可以存到 buffer 前几个像素，下一帧读取处理 click timing。

**学习动作**

- 给一个 shader 画函数调用图
- 把大型 shader 拆成相机/几何/材质/后期四块
- 记录一个可复用函数库

**对照阅读**

#91 [SH17C] Raymarching tutorial / 完全用 Shadertoy 实现的 raymarching 交互教程、#152 Raymarching in Raymarching / 把 raymarching 过程本身 raymarch 出来的...、#395 SDF Tracing Visualization / 用于解释 SDF sphere tracing 的可视化 sh...、#711 2D Vector Field Flow / 矢量场/速度场可视化工具

**边界与注意**

- 真实交互依赖 Shadertoy editor 和鼠标点击，本地 viewer 只能预览教程默认页面。
- 文本和页面数据高度压缩，不适合手工维护。
- 字体依赖外部纹理，迁移时需要一起带上字体 atlas。

### #395 SDF Tracing Visualization / 用于解释 SDF sphere tracing 的可视化 sh...

- 原站：https://www.shadertoy.com/view/lslXD8
- 深读：[doc](../../../deep-generated/shaders/lslXD8-SDF_Tracing_Visualization.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 读 ShaderToy 工程、拆函数与调试
- 难度与角色：3 / 教程，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、2D 形状函数、mask 与抗锯齿、曲线_线段距离、SDF_Raymarching、鼠标、抗锯齿、可完整预览、依赖键盘_鼠标交互
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用于解释 SDF sphere tracing 的可视化 shader。它先在 GLSL 中搭建 2D 矢量绘图层，再把 SDF 场景、射线步进、当前安全半径、等值线和方向箭头画成教学图。

**做法拆解**

单 Image pass，但内部先实现了一套类似 Cairo 的 2D 绘图 API：move_to、line_to、circle、stroke、fill、set_source_rgba、矩阵变换和 blur。前半部分用于把线、圆、箭头、路径画出来。 后半部分才是 SDF/tracing 逻辑：sphere、cone、plane 等函数构造距离，map 合成场景，循环中按当前距离推进射线并记录调试图形。debug_gradient、grad 和等值线绘制让距离场本身变成可读的图。

**独特亮点**

教学型 shader 可以先实现小型 2D drawing DSL，再复用它绘制算法状态。；SDF tracing 的关键可视元素是 ray、当前点、distance radius、等值线和命中对象。；把 map 与绘图层分离，便于替换不同 SDF primitive 做课堂演示。；调试可视化本身也能作为知识库条目，不必只整理最终美术效果。

**学习动作**

- 给一个 shader 画函数调用图
- 把大型 shader 拆成相机/几何/材质/后期四块
- 记录一个可复用函数库

**对照阅读**

#646 [SH17C] Let's Make A Ray Marcher / 交互式 raymarching 教程 shader、#91 [SH17C] Raymarching tutorial / 完全用 Shadertoy 实现的 raymarching 交互教程、#152 Raymarching in Raymarching / 把 raymarching 过程本身 raymarch 出来的...、#711 2D Vector Field Flow / 矢量场/速度场可视化工具

**边界与注意**

- 代码大量篇幅用于绘图 API，真正 tracing 逻辑被包在后半部分，阅读入口较深。
- 不是高性能渲染写法，更偏解释器/教学风格。
- 当前截图是默认状态，交互或时间变化下的步进过程还需要录制才能完整说明。

### #152 Raymarching in Raymarching / 把 raymarching 过程本身 raymarch 出来的...

- 原站：https://www.shadertoy.com/view/wlSGWy
- 深读：[doc](../../../deep-generated/shaders/wlSGWy-Raymarching_in_Raymarching.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 读 ShaderToy 工程、拆函数与调试
- 难度与角色：3 / 教程，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_raymarching_process_visualization_quality）
- 技术标签：SDF 基元、布尔组合与 Raymarching、风格化插画、海报、笔触与非真实感渲染、SDF_Raymarching、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个把 raymarching 过程本身 raymarch 出来的教学 shader。它先渲染球体和地板场景，再在同一 3D 空间中构造屏幕平面、射线方向、步进圆球、步长半径和路径线段，并对这些教学 gizmo 再次 raymarch，从而可视化 sphere tracing 的每一步。

**做法拆解**

单 Image pass。sceneMap 定义真实场景：几个球和地板；sceneTrace 对场景做普通 sphere tracing。screenMap/screenTrace 额外定义一个位于 screenZ 的屏幕平面，用来在 3D 世界中显示“屏幕/投影面”。这已经是第一层 raymarch。 第二层是 gizmo：gizmoMarching 在场景中构造表示 marching 步骤的球和线段。它从 ray origin 沿固定 ray 迭代，每次用 sceneSpheres(pos).x 作为半径/步长，画出当前步的球、路由线和命中点。gizmoTrace 又对这些可视化对象本身做 raymarch。render 按深度顺序先 trace 场景，再 trace 屏幕，再 trace marching radius/gizmo/ray direction 等辅助层，并用不同材质 shading 合成。

**独特亮点**

教学可视化可以把算法状态也建成 SDF 几何，再用同一个 renderer 显示。；sceneTrace 与 gizmoTrace 分离，可避免教学对象干扰真实场景命中。；对 raymarch 过程，用每一步的距离值作为球半径非常直观。；时间线函数可控制不同辅助层渐入，适合做分阶段解释动画。

**学习动作**

- 给一个 shader 画函数调用图
- 把大型 shader 拆成相机/几何/材质/后期四块
- 记录一个可复用函数库

**对照阅读**

#91 [SH17C] Raymarching tutorial / 完全用 Shadertoy 实现的 raymarching 交互教程、#646 [SH17C] Let's Make A Ray Marcher / 交互式 raymarching 教程 shader、#395 SDF Tracing Visualization / 用于解释 SDF sphere tracing 的可视化 sh...、#711 2D Vector Field Flow / 矢量场/速度场可视化工具

**边界与注意**

- 画面是教学演示，不是可直接复用的场景美术。
- 代码里维护大量 alpha/anim 全局变量，阅读成本主要在演示时间线。
- 如果用于后续 AI 技能库，应拆成“sphere tracing 教学可视化”独立类别。

### #711 2D Vector Field Flow / 矢量场/速度场可视化工具

- 原站：https://www.shadertoy.com/view/4s23DG
- 深读：[doc](../../../deep-generated/shaders/4s23DG-2D_Vector_Field_Flow.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 读 ShaderToy 工程、拆函数与调试
- 难度与角色：2 / 教程，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_vector_field_visualization）
- 技术标签：2D 形状函数、mask 与抗锯齿、流体、粒子、反应扩散与元胞自动机、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、纹理采样、抗锯齿、可完整预览、依赖外部媒体
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个矢量场/速度场可视化工具。它按固定 tile 采样向量，用隐式距离绘制抗锯齿箭头，同时把逐像素向量映射成背景颜色，适合调试流体、光流、速度 buffer 或 flow map。

**做法拆解**

这是单 Image pass 的 2D 调试/可视化 shader。field(pos) 当前用 cos 函数生成一个随时间变化的示例向量场，源码里还保留了从纹理读取 flow map / velocity buffer 的替代写法。 箭头绘制由 arrowTileCenterCoord() 和 arrow() 完成。每个 ARROW_TILE_SIZE 大小的格子只采样一次中心向量，把向量长度 clamp 到可见范围，再通过 signed-distance 风格的线段和箭头头部隐式形状生成抗锯齿 mask。ARROW_LINE_STYLE 画出带杆箭头，另一个分支可画 V 形箭头。mainImage() 用 1.0 - arrow(...) 把箭头压成黑色，再乘以 field(fragCoord)*0.5+0.5 形成彩色背景。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/52d2a8f514c4fd2d9866587f4d7b2a5bfa1a11a0e772077d7682deb8b3b517e5.jpg | 0:4dfGRr |

**独特亮点**

向量场可视化应分离“每 tile 的箭头采样”和“逐像素背景编码”。；箭头可以用 SDF/implicit shape 画，不必准备贴图。；对向量长度做最小值和最大值 clamp，可以避免静止区域看不见或高速区域穿格。；把 field() 替换为纹理采样，就能接入真实 flow map。

**学习动作**

- 给一个 shader 画函数调用图
- 把大型 shader 拆成相机/几何/材质/后期四块
- 记录一个可复用函数库

**对照阅读**

#91 [SH17C] Raymarching tutorial / 完全用 Shadertoy 实现的 raymarching 交互教程、#395 SDF Tracing Visualization / 用于解释 SDF sphere tracing 的可视化 sh...、#646 [SH17C] Let's Make A Ray Marcher / 交互式 raymarching 教程 shader、#152 Raymarching in Raymarching / 把 raymarching 过程本身 raymarch 出来的...

**边界与注意**

- 当前示例函数是程序生成，不是实际水流或模拟结果。
- 输入纹理在当前源码中只是备用示例，没有参与默认输出。
- 箭头密度固定为 64px tile，缩放到移动端或高 DPI 时需要参数化。
