# 4.4 Sphere Tracing、命中条件与法线估计

[返回教学手册目录](../说明.md)

所属阶段：04 距离场建模与 Raymarching

掌握步长、epsilon、最大距离、有限差分法线和漏步风险。

## 学习定位

### 要掌握的概念

- Sphere Tracing、命中条件与法线估计
- 掌握步长、epsilon、最大距离、有限差分法线和漏步风险。

### 练习目标

- 在源码中定位“Sphere Tracing、命中条件与法线估计”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先找 ray setup 和几何查询函数，再看命中条件、距离语义、空间变换和法线。把查询路径画出来比逐行抄公式更重要。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #365 Ray Marching: Part 1 / SDF ray marching 入门教程 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个 SDF ray marching 入门教程 shader。它只渲染一个单位球，用最短距离步进演示如何从相机射线找到表面命中，并用红/黑二值颜色展示命中结果。 | [doc](../../../01-深读源文档/逐篇分析/llt3R4-Ray_Marching_Part_1.md) |
| #800 RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架 | 已深读，已有二次复查记录（reviewed_visual_and_code_raymarch_template_mit） | 一个结构清晰的 SDF raymarch 入门骨架。它把 shape、distance query、march、normal、camera ray 和 basic shading 都拆成独立函数，适合作为新 shader 的最小起点。 | [doc](../../../01-深读源文档/逐篇分析/WtGXDD-RayMarching_starting_point.md) |
| #470 [SH17C] Let's Make A Ray Marcher / 交互式 raymarching 教程 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_tutorial） | 交互式 raymarching 教程 shader。它用 Buffer A 绘制教程文字、按钮、示意图和预览框状态，Image pass 保留用户可编辑的 _mainImage()，让学习者逐步实现 SDF、sphere tracing、… | [doc](../../../01-深读源文档/逐篇分析/MdBfRK-_SH17C_Let_s_Make_A_Ray_Marcher.md) |
| #392 SDF Tracing Visualization / 用于解释 SDF sphere tracing 的可视化 sh... | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个用于解释 SDF sphere tracing 的可视化 shader。它先在 GLSL 中搭建 2D 矢量绘图层，再把 SDF 场景、射线步进、当前安全半径、等值线和方向箭头画成教学图。 | [doc](../../../01-深读源文档/逐篇分析/lslXD8-SDF_Tracing_Visualization.md) |
| #425 Ray Marching: Part 2 / ray marching 教程 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_raymarching_tutorial_part2） | 一个 ray marching 教程 shader。它用最小 SDF 场景渲染单个球体，完整展示从相机射线、sphere tracing、有限差分法线到 Phong 光照的基础流程。 | [doc](../../../01-深读源文档/逐篇分析/lt33z7-Ray_Marching_Part_2.md) |
| #383 SH - visualizer / MIT 许可的 spherical harmonics 教学可视化 | 已深读，可直接学习（reviewed_visual_and_code_spherical_harmonics_mit） | 一个 MIT 许可的 spherical harmonics 教学可视化。它把 l=0..3 的 16 个 real SH 基函数写成显式公式，用 radius = abs(Y_lm(direction)) 构造 SDF lobes，并用… | [doc](../../../01-深读源文档/逐篇分析/lsfXWH-SH_-_visualizer.md) |
| #524 Raymarching Basic / 极简 raymarching 基础示例 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个极简 raymarching 基础示例。它用一个 map 函数混合重复圆管和正弦墙面，沿时间前进的相机做 sphere tracing，再用距离和 ray 方向直接上色，展示 SDF marcher 的最小可运行结构。 | [doc](../../../01-深读源文档/逐篇分析/Ml2XRD-Raymarching_Basic.md) |
| #767 Raymarching in Raymarching / 把 raymarching 过程本身 raymarch 出来的... | 已深读，已有二次复查记录（reviewed_visual_and_code_raymarching_process_visualization_quality） | 一个把 raymarching 过程本身 raymarch 出来的教学 shader。它先渲染球体和地板场景，再在同一 3D 空间中构造屏幕平面、射线方向、步进圆球、步长半径和路径线段，并对这些教学 gizmo 再次 raymarch，从… | [doc](../../../01-深读源文档/逐篇分析/wlSGWy-Raymarching_in_Raymarching.md) |

### 横向比较顺序

- SDF 表面查询与光线步进：13 个。先读 #365 Ray Marching: Part 1 / SDF ray marching 入门教程 shader、#3 Mycorrhizae [294] / code-golf 风格的菌丝隧道密度 shader、#800 RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- 反馈纹理与状态生命周期：1 个。先读 #470 [SH17C] Let's Make A Ray Marcher / 交互式 raymarching 教程 shader，比较 pass 图、状态纹理布局、初始化条件、上一帧读取、衰减/注入规则和最终合成。
- 显式图层、文字与 NPR 合成：1 个。先读 #561 Noise Contour / 这是一个三 Pass 的非真实感轮廓渲染案例，比较输入、状态、控件绘制、字体编码、碰撞/规则和图形输出之间的职责划分。

本章学习目标：掌握步长、epsilon、最大距离、有限差分法线和漏步风险。

## 本章技术分布

- Shader 数量：15
- 难度范围：1-5
- 角色结构：教程 9，核心 3，案例 1，参考 1，进阶 1
- 预览能力：完整可预览 15
- 整理质量：初次深读 14，二次复查 14，二次审计候选 7

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| SDF 基元与距离函数语义 | 7 |
| 镜面反射、环境贴图与二次射线 | 3 |
| Buffer 管线、反馈初始化与状态生命周期 | 3 |
| Diffuse、Specular、Rim 与经验补光 | 3 |
| 扭曲、弯曲、位移与非严格距离场 | 2 |
| 平铺、极坐标、对称与重复图案 | 2 |
| 性能预算、压缩表达与 Demoscene | 2 |
| 预计算缓存、昂贵查询复用与加速层 | 2 |
| Shaping、阈值、Mask 与图层混合 | 2 |
| 包围代理、分层查询与混合加速 | 1 |
| 材质载荷、对象装配与复杂 Map 查询 | 1 |
| 差分凹凸、Triplanar 与无 UV 纹理投影 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### SDF 表面查询与光线步进（13）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 SDF 基元与距离函数语义、镜面反射、环境贴图与二次射线、Diffuse、Specular、Rim 与经验补光。 本章目标仍然是：掌握步长、epsilon、最大距离、有限差分法线和漏步风险。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #365 Ray Marching: Part 1 / SDF ray marching 入门教程 shader | 1 | 教程 | 最小可教学 ray marcher 应只保留 SDF、射线方向和距离步进。；命中阈值 EPSILON 与最大距离 MAX_DIST 是理解稳定性的第一组参数。；用纯色输出能让初学… |
| #3 Mycorrhizae [294] / code-golf 风格的菌丝隧道密度 shader | 2 | 案例 | code-golf shader 要先还原变量职责，再谈视觉。；旋转隧道可由 z 相关的 xy 旋转快速得到。；1/distance 式亮度累积很适合发光细丝。；多尺度 cosi… |
| #800 RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架 | 1 | 教程 | 保持 GetDist() 独立，后续替换几何时不用动 march 和 shading。；MAX_STEPS / MAX_DIST / SURF_DIST 是调试性能和质量的核心开… |
| #524 Raymarching Basic / 极简 raymarching 基础示例 | 2 | 教程 | 入门 shader 可以只保留 map、rot、march loop 三块，便于讲清 raymarching。；mod(p.xy, period) 是快速生成无限重复管线的常用手… |
| #425 Ray Marching: Part 2 / ray marching 教程 shader | 2 | 教程 | shortestDistanceToSurface 是最标准的 SDF march 模板，适合新 shader 从这里扩展。；estimateNormal 的三轴有限差分是 SD… |
| #981 Cheap curvature / 用少量 SDF 采样估计表面曲率并把它用于着色的技术教学 sh... | 3 | 教程 | SDF 曲率可以从邻域采样估计，不一定需要解析二阶导数。；如果已经在做四面体法线采样，可以顺便复用这些采样点构造低成本曲率指标。；5 tap/7 tap 的差别本质是成本与方向精… |

## 案例详解

### #365 Ray Marching: Part 1 / SDF ray marching 入门教程 shader

- 原站：https://www.shadertoy.com/view/llt3R4
- 深读：[doc](../../../01-深读源文档/逐篇分析/llt3R4-Ray_Marching_Part_1.md)
- 学习位置：04 距离场建模与 Raymarching / Sphere Tracing、命中条件与法线估计
- 难度与角色：1 / 教程，优先级 98
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：SDF 基元与距离函数语义
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 SDF ray marching 入门教程 shader。它只渲染一个单位球，用最短距离步进演示如何从相机射线找到表面命中，并用红/黑二值颜色展示命中结果。

**做法拆解**

### 当前代码阅读 sphereSDF(samplePoint) 返回 length(samplePoint)-1.0，sceneSDF 目前只是调用球体。rayDirection 根据视场角、分辨率和像素坐标构造从相机出发的归一化射线。shortestDistanceToSurface 从 MIN_DIST 开始，每步把当前点到 sceneSDF 的距离加到 depth 上，如果小于 EPSILON 就认为命中，否则超过 MAX_DIST 放弃。 主函数中相机在 (0,0,5)，看向 -z，命中时输出红色，未命中时输出黑色。源码注释还列出练习题，例如把圆改黄、改变半径、移动相机或用 iTime 让大小振荡。 ### 教学拆解建议 - 教学书中把它作为“最小 ray marcher”，后接 Part 2/法线/光照/布尔章节。 - 可补伪代码：depth += sceneSDF(eye + depth * dir)。 - 前端标签建议补 raymarching-basics、sphere-sdf-tutorial、educational-scaffold。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：读 ShaderToy 工程、拆函数与调试。难度 1，定位：教程样本。 学习说明： 一个 SDF ray marching 入门教程 shader。它只渲染一个单位球，用最短距离步进演示如何从相机射线找到表面命中，并用红/黑二值颜色展示命中结果。 学习要点： - 最小 ray marcher 只需要三个概念：SDF…

**独特亮点**

最小可教学 ray marcher 应只保留 SDF、射线方向和距离步进。；命中阈值 EPSILON 与最大距离 MAX_DIST 是理解稳定性的第一组参数。；用纯色输出能让初学者先看懂几何命中，再加入光照。

**学习动作**

- 在源码中定位“Sphere Tracing、命中条件与法线估计”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#800 RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架、#425 Ray Marching: Part 2 / ray marching 教程 shader、#470 [SH17C] Let's Make A Ray Marcher / 交互式 raymarching 教程 shader、#383 SH - visualizer / MIT 许可的 spherical harmonics 教学可视化

**边界与注意**

- 源码中未看到明确许可声明，且它关联外部教程文章。
- 这是教程第一步，不包含法线、光照、阴影或布尔建模。
- 分类时应标为 educational raymarching basics。

### #800 RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架

- 原站：https://www.shadertoy.com/view/WtGXDD
- 深读：[doc](../../../01-深读源文档/逐篇分析/WtGXDD-RayMarching_starting_point.md)
- 学习位置：04 距离场建模与 Raymarching / Sphere Tracing、命中条件与法线估计
- 难度与角色：1 / 教程，优先级 98
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_raymarch_template_mit）
- 技术标签：镜面反射、环境贴图与二次射线、Diffuse、Specular、Rim 与经验补光、SDF 基元与距离函数语义、扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个结构清晰的 SDF raymarch 入门骨架。它把 shape、distance query、march、normal、camera ray 和 basic shading 都拆成独立函数，适合作为新 shader 的最小起点。

**做法拆解**

### 当前代码阅读 这是单 Image pass，无外部输入。常量 MAX_STEPS、MAX_DIST、SURF_DIST 给出 raymarch 的三项基础控制。sdBox(p, vec3(1)) 定义中心立方体，GetDist(p) 当前只返回这个 box SDF。 RayMarch(ro, rd) 是标准 sphere tracing：从 dO=0 开始，反复在 ro + rd*dO 处查询距离，累加步长，直到超过最大距离或距离小于表面阈值。GetNormal(p) 用三个反向偏移采样近似法线。GetRayDir() 根据相机位置 p、look-at 点 l 和焦距 z 构造屏幕射线。 mainImage() 将相机放在 vec3(0,3,-3)，用 iMouse 旋转 ro.yz 和 ro.xz，然后 raymarch。命中后只做一个半兰伯特漫反射 dot(n, normalize(vec3(1,2,3)))*.5+.5，最后 gamma 校正输出。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | ### 教学拆解建议 - 前端主题补充 raymarch-template, mit, art-of-code, sdf-basics。 - 与更复杂 SDF 条目建立“从模板到完整场景”的学习路径。 - 可在知识库中作为 AI 生成 raymarch shader 的基础上下文。 ### 学习拆解与改写 主学习章节：…

**独特亮点**

保持 GetDist() 独立，后续替换几何时不用动 march 和 shading。；MAX_STEPS / MAX_DIST / SURF_DIST 是调试性能和质量的核心开关。；鼠标旋转相机可在模板阶段快速检查法线和 SDF 是否正确。；命中后再计算 normal，避免在空射线上浪费差分采样。

**学习动作**

- 在源码中定位“Sphere Tracing、命中条件与法线估计”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#981 Cheap curvature / 用少量 SDF 采样估计表面曲率并把它用于着色的技术教学 sh...、#123 Fractal Flythrough / 程序分形建筑飞行 shader、#365 Ray Marching: Part 1 / SDF ray marching 入门教程 shader、#470 [SH17C] Let's Make A Ray Marcher / 交互式 raymarching 教程 shader

**边界与注意**

- 只有单个 box，没有阴影、AO、材质、反射或复杂布尔操作。
- GetNormal() 采用偏简单的差分写法，复杂场景可能需要更稳定版本。
- 这是模板条目，知识库引用时应标为基础骨架而非完整视觉效果。

### #470 [SH17C] Let's Make A Ray Marcher / 交互式 raymarching 教程 shader

- 原站：https://www.shadertoy.com/view/MdBfRK
- 深读：[doc](../../../01-深读源文档/逐篇分析/MdBfRK-_SH17C_Let_s_Make_A_Ray_Marcher.md)
- 学习位置：04 距离场建模与 Raymarching / Sphere Tracing、命中条件与法线估计
- 难度与角色：3 / 教程，优先级 97
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_tutorial）
- 技术标签：Buffer 管线、反馈初始化与状态生命周期、字形寻址、位图数据与 Shader 排版、SDF 基元与距离函数语义
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 1；预览 完整可预览

**为什么读它**

交互式 raymarching 教程 shader。它用 Buffer A 绘制教程文字、按钮、示意图和预览框状态，Image pass 保留用户可编辑的 _mainImage()，让学习者逐步实现 SDF、sphere tracing、法线和光照，是 shader 教学界面设计的优秀参考。

**做法拆解**

### 当前代码阅读 这是 buffer + image 的教程容器。Image pass 中用户可编辑的 _mainImage() 初始只输出渐变；真正教程 UI、文字、按钮、示意图和状态记录在 Buffer A 中。 关键路径： - image.glsl 只有一个 _mainImage() 和不可改 wrapper。wrapper 从 iChannel3 读取教程 frame，把用户 shader 输出嵌入教程预览框，再混合 Buffer A 输出的 UI 覆盖层。 - Buffer A 顶部用注释保存最终 ray marcher 示例，包括 Sphere()、Scene()、Rotate()、ray marching loop、normal 差分和 lighting。 - text[]、lines[]、pages[] 把整篇英文教程压成 uint 数组，WallOfText() 用字体纹理绘制页面文字。 - Button() 负责上一页、下一页、缩放按钮，并把点击状态写回 buffer 的前几个像素。 - SphereMarchDiagram() 和 RayLaunchDiagram() 用 2D 图形绘制 sphere tracing 过程和 ray launch 示意图。 - Buffer A 末尾把 frame、mouse、page、button timing 写入 buffer，下一帧继续读取，实现纯 shader UI 状态。 这个样本的价值是“教学 shader 的包装方式”：它不仅展示 raymarching，还把教程文案、演示图、练习窗口和 UI 状态都内嵌进 Shadertoy。 Pass …

**独特亮点**

把教程 UI 做成 buffer overlay，Image pass 只保留可编辑练习代码，可以降低学习者认知负担。；用 uint 数组编码文本页和行索引，适合在 shader 内嵌长文档。；示例代码、最终答案和扩展建议可以放在注释中，运行时只绘制必要引导。；纯 shader 按钮状态可以存到 buffer 前几个像素，下一帧读取处理 click timing。

**学习动作**

- 在源码中定位“Sphere Tracing、命中条件与法线估计”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#561 Noise Contour / 这是一个三 Pass 的非真实感轮廓渲染案例、#800 RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架、#796 ᴇ  s  ᴄ  ʜ  ᴇ  ʀ  ᴡ  ᴀ  ᴠ  ᴇ / 重建模量的 SDF 人物/雕塑 shader、#365 Ray Marching: Part 1 / SDF ray marching 入门教程 shader

**边界与注意**

- 真实交互依赖 Shadertoy editor 和鼠标点击，本地 viewer 只能预览教程默认页面。
- 文本和页面数据高度压缩，不适合手工维护。
- 字体依赖外部纹理，迁移时需要一起带上字体 atlas。

### #392 SDF Tracing Visualization / 用于解释 SDF sphere tracing 的可视化 sh...

- 原站：https://www.shadertoy.com/view/lslXD8
- 深读：[doc](../../../01-深读源文档/逐篇分析/lslXD8-SDF_Tracing_Visualization.md)
- 学习位置：04 距离场建模与 Raymarching / Sphere Tracing、命中条件与法线估计
- 难度与角色：3 / 教程，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用于解释 SDF sphere tracing 的可视化 shader。它先在 GLSL 中搭建 2D 矢量绘图层，再把 SDF 场景、射线步进、当前安全半径、等值线和方向箭头画成教学图。

**做法拆解**

### 当前代码阅读 单 Image pass，但内部先实现了一套类似 Cairo 的 2D 绘图 API：move_to、line_to、circle、stroke、fill、set_source_rgba、矩阵变换和 blur。前半部分用于把线、圆、箭头、路径画出来。 后半部分才是 SDF/tracing 逻辑：sphere、cone、plane 等函数构造距离，map 合成场景，循环中按当前距离推进射线并记录调试图形。debug_gradient、grad 和等值线绘制让距离场本身变成可读的图。 ### 教学拆解建议 - 标签建议：SDF 可视化、sphere tracing 教学、矢量绘图 DSL、等值线、梯度、over-relaxation。 - 可在手册中抽出 map -> distance circle -> t += h 的流程图。 - 后续前端若支持动图，可录制鼠标移动时 tracing 圆如何变化。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 读 ShaderToy 工程、拆函数与调试。辅助关联：SDF 基元、布尔组合与 Raymarching、2D 形状函数、mask 与抗锯齿。难度 3，定位：教程样本。 学习说明： 一个用于解释 SDF sphere tracing 的可视化 shader。它先在 GLSL 中搭建 2D 矢量绘图层，再把 SDF 场景、射线步进、当前安全半径、等值线和方向箭头画成教学图。 学习要点： - 教学型 shader 可以先实现小型 2D drawing DSL，再复用它绘制算法状态。 - SDF tracing 的关键可视元素是 r…

**独特亮点**

教学型 shader 可以先实现小型 2D drawing DSL，再复用它绘制算法状态。；SDF tracing 的关键可视元素是 ray、当前点、distance radius、等值线和命中对象。；把 map 与绘图层分离，便于替换不同 SDF primitive 做课堂演示。；调试可视化本身也能作为知识库条目，不必只整理最终美术效果。

**学习动作**

- 在源码中定位“Sphere Tracing、命中条件与法线估计”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#470 [SH17C] Let's Make A Ray Marcher / 交互式 raymarching 教程 shader、#800 RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架、#561 Noise Contour / 这是一个三 Pass 的非真实感轮廓渲染案例、#767 Raymarching in Raymarching / 把 raymarching 过程本身 raymarch 出来的...

**边界与注意**

- 代码大量篇幅用于绘图 API，真正 tracing 逻辑被包在后半部分，阅读入口较深。
- 不是高性能渲染写法，更偏解释器/教学风格。
- 当前截图是默认状态，交互或时间变化下的步进过程还需要录制才能完整说明。

### #425 Ray Marching: Part 2 / ray marching 教程 shader

- 原站：https://www.shadertoy.com/view/lt33z7
- 深读：[doc](../../../01-深读源文档/逐篇分析/lt33z7-Ray_Marching_Part_2.md)
- 学习位置：04 距离场建模与 Raymarching / Sphere Tracing、命中条件与法线估计
- 难度与角色：2 / 教程，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_raymarching_tutorial_part2）
- 技术标签：SDF 基元与距离函数语义
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 ray marching 教程 shader。它用最小 SDF 场景渲染单个球体，完整展示从相机射线、sphere tracing、有限差分法线到 Phong 光照的基础流程。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部资源。代码结构清晰，基本按教学顺序展开：定义常量、球体 SDF、场景 SDF、sphere tracing、生成相机射线、估算法线、Phong 光照，最后在 mainImage 输出。 shortestDistanceToSurface 是核心 ray marching 循环，最多 255 步，从 MIN_DIST 到 MAX_DIST 沿射线前进，每次增加当前 SDF 距离，距离小于 EPSILON 视为命中。estimateNormal 对 sceneSDF 做三轴有限差分得到法线。 光照由 phongIllumination 汇总环境光和两个移动点光源，phongContribForLight 计算 diffuse/specular。相机位于 (0,0,5)，FOV 为 45 度，场景只有半径为 1 的球。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | ### 教学拆解建议 - 和 Part 1、Part 3 等教程条目建立知识库链接。 - 作为“AI 生成 raymarch 基础模板”的首选参考片段。 - 补一张函数调用流程图，帮助人类学习。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：读 ShaderToy 工程、拆函数与调试、法线、阴影、AO 与基础光照。…

**独特亮点**

shortestDistanceToSurface 是最标准的 SDF march 模板，适合新 shader 从这里扩展。；estimateNormal 的三轴有限差分是 SDF 法线入门必备写法。；先用单球体跑通相机、命中、法线、光照，比直接写复杂场景更稳定。；两个移动点光源能让初学者直观看到 diffuse/specular 的区别。

**学习动作**

- 在源码中定位“Sphere Tracing、命中条件与法线估计”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#365 Ray Marching: Part 1 / SDF ray marching 入门教程 shader、#800 RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架、#383 SH - visualizer / MIT 许可的 spherical harmonics 教学可视化、#811 Neural Stanford Bunny (5 kb) / 用隐式神经网络压缩的 Stanford Bunny

**边界与注意**

- 只有一个球，没有阴影、AO、反射、材质系统或复杂组合运算。
- 教学代码优先可读性，不代表高性能或完整渲染框架。
- 源码中未看到明确授权，公开复用前需要回查页面和原教程信息。

### #383 SH - visualizer / MIT 许可的 spherical harmonics 教学可视化

- 原站：https://www.shadertoy.com/view/lsfXWH
- 深读：[doc](../../../01-深读源文档/逐篇分析/lsfXWH-SH_-_visualizer.md)
- 学习位置：04 距离场建模与 Raymarching / Sphere Tracing、命中条件与法线估计
- 难度与角色：3 / 教程，优先级 95
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_spherical_harmonics_mit）
- 技术标签：平铺、极坐标、对称与重复图案、球、平面、盒与解析最近命中、SDF 基元与距离函数语义
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 MIT 许可的 spherical harmonics 教学可视化。它把 l=0..3 的 16 个 real SH 基函数写成显式公式，用 radius = abs(Y_lm(direction)) 构造 SDF lobes，并用正负号给材质配色。

**做法拆解**

### 当前代码阅读 这是单 Image pass 的球谐函数可视化。源码显式写出 SH_0_0 到 SH_3_6 共 16 个 real spherical harmonics 基函数，常量来自 Wikipedia 表格。map(p) 把世界空间分成 16 个中心点，每个点相对坐标归一化为方向 n，计算对应 SH 值 r，再把距离场定义为 length(p_i) - abs(r)，因此正负 lobes 的半径都来自函数绝对值，sign(r) 存到材质通道用于配色。 intersect() 先用大盒子裁剪 raymarch 范围，再最多 100 步 marching，步长乘 0.3 以稳定捕捉薄瓣。命中后 calcNormal() 差分法线，材质在橙黄和蓝绿之间按符号混合。光照很简洁：基于 normal.y 的环境项、背向视线的 SSS/fresnel 近似和少量 occlusion。鼠标 x 可以改变相机绕阵列旋转。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | ### 教学拆解建议 - 加入 SH 公式和 lobes 排列的图解页。 - 与 PBR/IBL 中的 spherical harmonics irradiance 条目建立概念链接。 - 生成正负色、纯球体和默认形状三种截图，帮助人类学习。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Ray…

**独特亮点**

数学函数可直接转为 SDF：方向函数决定半径，距离为 length(p)-radius。；将函数符号存入材质通道，便于把正负区域可视化。；先用 bounding box 限制 raymarch 范围，适合展示许多小物体。；这是学习 SH / atomic orbital 形状的好基准条目。

**学习动作**

- 在源码中定位“Sphere Tracing、命中条件与法线估计”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#800 RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架、#425 Ray Marching: Part 2 / ray marching 教程 shader、#365 Ray Marching: Part 1 / SDF ray marching 入门教程 shader、#697 Extruded Video Image / 把视频亮度转成 3D 挤出像素柱的 raymarch shader

**边界与注意**

- 可视化只到三阶 band，没有展示高阶 SH 或系数组合。
- 形状是函数图像，不是具体材质或场景。
- SHOW_SPHERES 分支默认关闭，若要讲解函数值映射可做对比图。

### #524 Raymarching Basic / 极简 raymarching 基础示例

- 原站：https://www.shadertoy.com/view/Ml2XRD
- 深读：[doc](../../../01-深读源文档/逐篇分析/Ml2XRD-Raymarching_Basic.md)
- 学习位置：04 距离场建模与 Raymarching / Sphere Tracing、命中条件与法线估计
- 难度与角色：2 / 教程，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简 raymarching 基础示例。它用一个 map 函数混合重复圆管和正弦墙面，沿时间前进的相机做 sphere tracing，再用距离和 ray 方向直接上色，展示 SDF marcher 的最小可运行结构。

**做法拆解**

### 当前代码阅读 单 Image pass，只有 45 行。map 混合了两类距离：w1/w2 是带正弦扰动的平面/墙体项，s1/s2 是 mod 重复后的圆形截面项，形成周期性柱/管和波状墙面。rot 是二维旋转。 mainImage 把屏幕坐标变成 ray direction，并随时间两次旋转/换轴，让相机在 pos = vec3(0,0,time) 中向前移动。主循环 100 步，t += map(...) * 0.45，命中阈值 0.001。颜色用 sqrt(t*0.1) 和 abs(dir) 做简单映射，并加了 map(ip - 0.1) - tt 形成近似边缘/法线感；alpha 写成 1/(t^4)。 ### 教学拆解建议 - 标签建议：raymarch 入门、重复圆管、非严格距离场、保守步进、方向着色。 - 手册中应作为基础例子，接在“ray setup”和“sphere tracing loop”之后。 - 可与高质量 SDF 场景区分：本条用于理解骨架，不用于讲完整光照。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：读 ShaderToy 工程、拆函数与调试、空间重复、镜像、折叠与分形距离估计。难度 2，定位：教程样本。 学习说明： 一个极简 raymarching 基础示例。它用一个 map 函数混合重复圆管和正弦墙面，沿时间前进的相机做 sphere tracing，再用距离和 ray 方向直接上色，展示 SDF marcher 的最小可运行结构。 学习要点： - 入门 shader …

**独特亮点**

入门 shader 可以只保留 map、rot、march loop 三块，便于讲清 raymarching。；mod(p.xy, period) 是快速生成无限重复管线的常用手段。；没有显式法线时，也可以用相邻 SDF 值差做一点边缘强调。；多次旋转和轴置换能让简单重复结构变得更有空间变化。

**学习动作**

- 在源码中定位“Sphere Tracing、命中条件与法线估计”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#3 Mycorrhizae [294] / code-golf 风格的菌丝隧道密度 shader、#365 Ray Marching: Part 1 / SDF ray marching 入门教程 shader、#800 RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架、#425 Ray Marching: Part 2 / ray marching 教程 shader

**边界与注意**

- 没有真实法线、光照、阴影和材质。
- 距离函数混合不严格，t += d*0.45 只是保守推进。
- alpha 的 1/t^4 更像视觉实验，实际合成中未必有意义。

### #767 Raymarching in Raymarching / 把 raymarching 过程本身 raymarch 出来的...

- 原站：https://www.shadertoy.com/view/wlSGWy
- 深读：[doc](../../../01-深读源文档/逐篇分析/wlSGWy-Raymarching_in_Raymarching.md)
- 学习位置：04 距离场建模与 Raymarching / Sphere Tracing、命中条件与法线估计
- 难度与角色：3 / 教程，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_raymarching_process_visualization_quality）
- 技术标签：相机基底、视锥与射线生成
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个把 raymarching 过程本身 raymarch 出来的教学 shader。它先渲染球体和地板场景，再在同一 3D 空间中构造屏幕平面、射线方向、步进圆球、步长半径和路径线段，并对这些教学 gizmo 再次 raymarch，从而可视化 sphere tracing 的每一步。

**做法拆解**

### 当前代码阅读 单 Image pass。sceneMap 定义真实场景：几个球和地板；sceneTrace 对场景做普通 sphere tracing。screenMap/screenTrace 额外定义一个位于 screenZ 的屏幕平面，用来在 3D 世界中显示“屏幕/投影面”。这已经是第一层 raymarch。 第二层是 gizmo：gizmoMarching 在场景中构造表示 marching 步骤的球和线段。它从 ray origin 沿固定 ray 迭代，每次用 sceneSpheres(pos).x 作为半径/步长，画出当前步的球、路由线和命中点。gizmoTrace 又对这些可视化对象本身做 raymarch。render 按深度顺序先 trace 场景，再 trace 屏幕，再 trace marching radius/gizmo/ray direction 等辅助层，并用不同材质 shading 合成。 ### 教学拆解建议 - 教学书中应作为 raymarching/SDF 基础章节的可视化核心案例。 - 可补一张“sceneTrace 与 gizmoTrace 分离”的架构图。 - 前端标签建议增加 sphere-tracing-visualization、debug-gizmo、teaching-shader。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 读 ShaderToy 工程、拆函数与调试。辅助关联：SDF 基元、布尔组合与 Raymarching、风格化插画、海报、笔触与非真实感渲染。难度 3，定位：教程样本。 学习说明： 一个把 ray…

**独特亮点**

教学可视化可以把算法状态也建成 SDF 几何，再用同一个 renderer 显示。；sceneTrace 与 gizmoTrace 分离，可避免教学对象干扰真实场景命中。；对 raymarch 过程，用每一步的距离值作为球半径非常直观。；时间线函数可控制不同辅助层渐入，适合做分阶段解释动画。

**学习动作**

- 在源码中定位“Sphere Tracing、命中条件与法线估计”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#697 Extruded Video Image / 把视频亮度转成 3D 挤出像素柱的 raymarch shader、#470 [SH17C] Let's Make A Ray Marcher / 交互式 raymarching 教程 shader、#392 SDF Tracing Visualization / 用于解释 SDF sphere tracing 的可视化 sh...、#365 Ray Marching: Part 1 / SDF ray marching 入门教程 shader

**边界与注意**

- 画面是教学演示，不是可直接复用的场景美术。
- 代码里维护大量 alpha/anim 全局变量，阅读成本主要在演示时间线。
- 如果用于后续 AI 技能库，应拆成“sphere tracing 教学可视化”独立类别。

### #981 Cheap curvature / 用少量 SDF 采样估计表面曲率并把它用于着色的技术教学 sh...

- 原站：https://www.shadertoy.com/view/Xts3WM
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xts3WM-Cheap_curvature.md)
- 学习位置：04 距离场建模与 Raymarching / Sphere Tracing、命中条件与法线估计
- 难度与角色：3 / 教程，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cheap_sdf_curvature）
- 技术标签：镜面反射、环境贴图与二次射线、Diffuse、Specular、Rim 与经验补光、扭曲、弯曲、位移与非严格距离场、鼠标、键盘与交互状态
- Pass/Input：pass image 1；input cubemap 1；预览 完整可预览

**为什么读它**

一个用少量 SDF 采样估计表面曲率并把它用于着色的技术教学 shader。它先 raymarch 一个正弦扰动球，再用 5 tap/7 tap 的拉普拉斯近似得到曲率量，最后把曲率映射为颜色和等值线。适合学习 SDF 法线采样、曲率近似、调试可视化和基于几何微分量的材质控制。

**做法拆解**

### 当前代码阅读 这是单 Image pass，结构非常集中：map 定义扰动球，march 做 sphere tracing，norcurv/curv/curv2 估计曲率，mainImage 把曲率转成颜色和等值线。 - map 从 length(p)-1.0 的单位球开始，用 p.x += sin(p.y*4.0 + time + sin(p.z))*0.15 做低频扭动，再用三层嵌套 sin 加高频表面起伏。 - march 是标准 SDF marching：从相机 ro 沿 rd 累积距离，最多 80 步，命中阈值 0.001，最大距离 FAR=10.0。 - norcurv 使用四个四面体方向采样加中心点采样。四个偏移点既能组合出 normal，也能通过 t1+t2+t3+t4-4*map(p) 估计一个拉普拉斯型曲率量。 - curv 是单独的 5 tap 曲率函数，允许传入 epsilon 宽度；它和 norcurv 的曲率思路相同。 - curv2 是更准确的 7 tap 版本：沿 x/y/z 正负方向各采样一次，再减去 6 倍中心值。源码最后实际用 crv = curv2(pos, 0.01) 覆盖 norcurv 返回的曲率。 - 作者注释明确说明这里更准确地说是 SDF 的 Laplacian approximation，且是 mean curvature 相关的量，不是 Gaussian curvature。 - 着色中 clamp(crv*80.0,0.0,1.0) 控制颜色相位，曲率越高颜色越偏亮金/蓝；sin(crv*200.0) 再叠加等值线，让曲率变化以线条形式显现。 - 物…

**独特亮点**

SDF 曲率可以从邻域采样估计，不一定需要解析二阶导数。；如果已经在做四面体法线采样，可以顺便复用这些采样点构造低成本曲率指标。；5 tap/7 tap 的差别本质是成本与方向精度的取舍，教学时应并排比较。；曲率适合驱动边缘磨损、凹槽积尘、等值线、细节 mask、材质颜色或 stylized contour。；epsilon 是视觉尺度参数：太小会对噪声敏感，太大会抹平细节。

**学习动作**

- 在源码中定位“Sphere Tracing、命中条件与法线估计”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#800 RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架、#123 Fractal Flythrough / 程序分形建筑飞行 shader、#470 [SH17C] Let's Make A Ray Marcher / 交互式 raymarching 教程 shader、#561 Noise Contour / 这是一个三 Pass 的非真实感轮廓渲染案例

**边界与注意**

- 这里的“curvature”是 SDF 拉普拉斯/平均曲率近似，不是完整的高斯曲率分析。
- 对非理想 SDF、强噪声位移或距离场梯度不稳定区域，曲率值会变得很脏。
- 多次额外采样会增加成本；复杂场景中需要选择性启用或降低分辨率。

### #796 ᴇ  s  ᴄ  ʜ  ᴇ  ʀ  ᴡ  ᴀ  ᴠ  ᴇ / 重建模量的 SDF 人物/雕塑 shader

- 原站：https://www.shadertoy.com/view/wtf3RM
- 深读：[doc](../../../01-深读源文档/逐篇分析/wtf3RM-_s_.md)
- 学习位置：04 距离场建模与 Raymarching / Sphere Tracing、命中条件与法线估计
- 难度与角色：5 / 参考，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_escherwave_feedback）
- 技术标签：光学界面、折射、Fresnel 与全反射、Buffer 管线、反馈初始化与状态生命周期、材质载荷、对象装配与复杂 Map 查询、SDF 基元与距离函数语义、Shaping、阈值、Mask 与图层混合
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个重建模量的 SDF 人物/雕塑 shader。它的重点不是通用 raymarch 框架，而是如何用大量基础隐式体和 smooth boolean 雕出复杂头像，再用螺旋距离场做形式化切割，最后通过自反馈缓存降低静态高成本画面的运行压力。

**做法拆解**

### 当前代码阅读 这是 Buffer A 自反馈加 Image 输出的结构。Image pass 只读取 Buffer A 并输出，主要渲染逻辑在 buffer_a.glsl。 Buffer A 里保留了 HG_SDF 风格的建模工具函数：fBox、fDisc、fHalfCapsule、sdRoundCone、ellip、smin/smax 等。主体建模由 mHead() 完成，里面用大量椭球、圆锥、半胶囊、平面裁剪和 smooth boolean 拼出头骨、脸颊、下颌、鼻子、嘴唇、眼睑、眼球等局部结构。helix() 根据极角和 z 方向生成螺旋距离场，mce() 把头部距离场与螺旋结构相交/裁剪，形成被螺旋切开的 Escher-wave 主体。 mBg() 生成重复背景球/点阵，map() 在背景、远平面和主体之间选择最近距离并附带材质 id。march() 用最多 300 步的 sphere tracing；碰到背景外壳时可折射并翻转 inside，最终用 IQ cosine palette spectrum() 按高度/normal 生成彩色材质。mainImage() 使用 Buffer A 的上一帧作为缓存：如果上一帧 alpha 非 0 且 iFrame > 2，直接返回上一帧，避免持续重算这个昂贵模型。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer /media/previz/buffer00.png | 0:4d…

**独特亮点**

复杂角色 SDF 可以拆成脸部器官级函数，逐段用 smin/smax 调整局部体积。；用 helix() 一类数学距离场裁剪具象模型，可以快速得到强风格化结构。；对静态或近静态昂贵画面，可以用自反馈 buffer 缓存第一批帧的结果。；cosine palette 适合把 normal、高度或材质 id 转成 vaporwave 色带。

**学习动作**

- 在源码中定位“Sphere Tracing、命中条件与法线估计”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#470 [SH17C] Let's Make A Ray Marcher / 交互式 raymarching 教程 shader、#123 Fractal Flythrough / 程序分形建筑飞行 shader、#561 Noise Contour / 这是一个三 Pass 的非真实感轮廓渲染案例、#811 Neural Stanford Bunny (5 kb) / 用隐式神经网络压缩的 Stanford Bunny

**边界与注意**

- 建模参数高度手调，不适合作为可泛化角色系统直接复用。
- 自反馈缓存对时间变化不友好，若改成动态镜头或动态模型，需要重做失效策略。
- 当前本地源码未见明确开源许可证，知识库中按学习分析条目处理。

### #697 Extruded Video Image / 把视频亮度转成 3D 挤出像素柱的 raymarch shader

- 原站：https://www.shadertoy.com/view/tsdXDB
- 深读：[doc](../../../01-深读源文档/逐篇分析/tsdXDB-Extruded_Video_Image.md)
- 学习位置：04 距离场建模与 Raymarching / Sphere Tracing、命中条件与法线估计
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_code_local_preview_issue）
- 技术标签：Soft Shadow 与方向可见度步进、Cubemap、视频、体纹理与外部数据解码、预计算缓存、昂贵查询复用与加速层、性能预算、压缩表达与 Demoscene、平铺、极坐标、对称与重复图案
- Pass/Input：pass image 1；input video 1；预览 完整可预览

**为什么读它**

一个把视频亮度转成 3D 挤出像素柱的 raymarch shader。它按网格采样输入视频，将亮度量化为高度，并在高对比区域自动细分小块，再用法线、阴影、AO 和 sparkle 做浮雕式视频画面。

**做法拆解**

### 当前代码阅读 单 Image pass，但逻辑并不简单。注释说明它受 flockaroo 的 voxel video 启发，用 raymarched extrusion 做单 pass 版视频图像浮雕。源码默认开启 SUBDIVIDE、SPARKLES 和 GRAYSCALE，目标是把视频亮度变成立体方块高度。 getTex(p) 从 iChannel0 采样视频纹理，并做宽高适配和颜色平方；hm(p) 把采样色转成灰度高度。blocks(q3) 是核心建模函数：屏幕平面按 1/16 尺度分块，每个格子的高度来自对应视频像素。高度先量化到 15 级左右，再通过 IQ 风格 box SDF 和 opExtrusion 生成从地板向上的方形柱。 如果开启 SUBDIVIDE，函数还会采样当前大格四个角的高度。当高度差超过阈值时，把大格拆成四个小块，各自用对应高度挤出。这样平坦区域保持大像素块，高对比边缘自动细分，减少视频轮廓过糊。 map(p) 把地面和 blocks 合并，并记录 gID/objID。trace 用最多 64 步 raymarch，步长乘 0.7 稳定前进。命中后计算法线、软阴影、AO、灯光和相机光；物体颜色来自视频采样或灰度，高度块上还可用 hash 加闪烁 sparkles。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体。辅助关联：SDF 基元、布尔组合与 Raymarching、高度场追踪：海面、地形与单值表面。难度 4，定位：核心样本。 学习说明： 一个把视频亮度转成 3D 挤出像素柱的 raymarch …

**独特亮点**

视频/图像的灰度可直接作为高度场或柱体 extrusion 数据。；大格按局部高度差自适应细分，能在成本固定时增强边缘细节。；对 box extrusion 使用 SDF raymarch，可把 2D 像素图变成立体建筑/浮雕。；用原图颜色回填物体表面，能保留视频内容识别度。

**学习动作**

- 在源码中定位“Sphere Tracing、命中条件与法线估计”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#561 Noise Contour / 这是一个三 Pass 的非真实感轮廓渲染案例、#3 Mycorrhizae [294] / code-golf 风格的菌丝隧道密度 shader、#383 SH - visualizer / MIT 许可的 spherical harmonics 教学可视化、#470 [SH17C] Let's Make A Ray Marcher / 交互式 raymarching 教程 shader

**边界与注意**

- 历史本地自动预览未拿到有效视频输入，当前记录以源码阅读为主；前端展示应提供有效输入帧和挤出后结果。
- 单 pass raymarch 大量柱体，复杂输入下性能压力较高。
- 高度来自亮度，暗色但重要的图像区域会被压低。

### #123 Fractal Flythrough / 程序分形建筑飞行 shader

- 原站：https://www.shadertoy.com/view/4s3SRN
- 深读：[doc](../../../01-深读源文档/逐篇分析/4s3SRN-Fractal_Flythrough.md)
- 学习位置：04 距离场建模与 Raymarching / Sphere Tracing、命中条件与法线估计
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_fractal_architecture_flythrough_material_quality）
- 技术标签：差分凹凸、Triplanar 与无 UV 纹理投影、Shaping、阈值、Mask 与图层混合、镜面反射、环境贴图与二次射线、CSG、Smooth Blend 与距离布尔、Diffuse、Specular、Rim 与经验补光
- Pass/Input：pass image 1；input cubemap 1，texture 1；预览 完整可预览

**为什么读它**

一个程序分形建筑飞行 shader：它用多尺度 fract 折叠空间，在网格中生成管网、面板和金属条，再用对象 ID 选择不同材质。raymarch 命中阈值随距离放宽，反射单独低步数追踪，最终形成高速穿越金属/木质分形隧道的画面。

**做法拆解**

### 当前代码阅读 单 Image pass。map 是核心：它把空间反复 fract 到不同尺度的格子里，构造两个交织的对象族。灰色部分像 Menger/tube lattice，用 min(max(...)) 形成三轴管网；金色和木色面板则用重复的 panel 距离、strip 区域和第二层小结构组合。objID 用 step 根据 tube/panel/strip 的相对距离决定材质类型。 trace 走 92 步，步长乘以 .8，并且命中阈值随距离增大：0.001*(t*.25+1.)。这牺牲远处精度来换速度和画面稳定。反射只用 refTrace 16 步，因为反射在画面中是辅助信息。后续用 normal、AO、texture bump 和 cubemap/reflection 做金属/木材质。 相机路径不是直线，而是通过 camPath、Catmull 等函数在分形空间中穿行，因此视觉上有飞越巨大结构内部的感觉。 ### 教学拆解建议 - 教学书中应归入“分形/重复建筑飞行”章节，并和 Warped Extruded Skewed Grid、Menger Tunnel 类样本对照。 - 可补“距离场中全局 objID 的风险”提示：normal/reflection 采样会改写 ID，必须及时保存。 - 前端标签建议增加 fractal-architecture、catmull-camera、triplanar-material。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：大型场景组织、材质 ID、模块化与镜头、…

**独特亮点**

多个 fract(q / scale) * scale 层可以组合出不同尺度的建筑重复结构。；对象 ID 不一定要用分支，step 比较距离场也能得到材质分类。；远处命中阈值随距离放宽，是飞行类复杂场景常见的速度换质量策略。；反射 raymarch 可以显著少于主 raymarch，只要反射不是主要观察对象。

**学习动作**

- 在源码中定位“Sphere Tracing、命中条件与法线估计”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#800 RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架、#981 Cheap curvature / 用少量 SDF 采样估计表面曲率并把它用于着色的技术教学 sh...、#697 Extruded Video Image / 把视频亮度转成 3D 挤出像素柱的 raymarch shader、#796 ᴇ  s  ᴄ  ʜ  ᴇ  ʀ  ᴡ  ᴀ  ᴠ  ᴇ / 重建模量的 SDF 人物/雕塑 shader

**边界与注意**

- map 为性能做了融合，逻辑可读性不如拆开的建模函数。
- 材质分类依赖全局 objID，并不适合直接改成纯函数式距离场。
- 重复结构美感强，但缺少可解释的真实建筑语义。

### #561 Noise Contour / 这是一个三 Pass 的非真实感轮廓渲染案例

- 原站：https://www.shadertoy.com/view/MscSzf
- 深读：[doc](../../../01-深读源文档/逐篇分析/MscSzf-Noise_Contour.md)
- 学习位置：04 距离场建模与 Raymarching / Sphere Tracing、命中条件与法线估计
- 难度与角色：4 / 核心，优先级 89
- 整理质量：生成记录，待确认深度（reader_facing_pseudocode_template）
- 技术标签：显式图层、插画构图与 NPR 合成、Buffer 管线、反馈初始化与状态生命周期、纹理坐标、过滤、LOD 与重采样、线段、Bezier、曲线距离与描边、预计算缓存、昂贵查询复用与加速层
- Pass/Input：pass buffer 2，image 1；input buffer 2，texture 1；预览 完整可预览

**为什么读它**

这是一个三 Pass 的非真实感轮廓渲染案例。它先把 SDF 场景渲染为精简的几何 G-buffer，再从法线和深度跳变中提取稳定边缘，最后才加入噪声和周期扰动，把机械边缘变成有断裂和粗细变化的手绘墨线。 阅读时先按 pass、输入、mainImage、核心函数和最终颜色输出的顺序建立结构图。

**做法拆解**

### 整体流程伪代码 ### 逻辑梳理 1. Buffer A 先 raymarch 球体、圆角盒、圆环和胶囊组成的 SDF 测试场景，但不输出最终颜色。 2. 命中表面后，它把相机空间法线写进 RG、相对深度写进 B、漫反射和软阴影写进 A，形成精简 G-buffer。 3. Buffer B 比较两组对角线样本的法线差和深度差：几何连续时输出 1，遇到外轮廓、折角或遮挡跳变时输出 0。 4. Image 对这张稳定的内部区域 mask 做三次不同相位的偏移采样；任何一次采到边缘都会留下墨线，于是线条产生轻微粗细和断裂变化。 5. 同一个 Image pass 再把 diffuse 压成两档纸色明暗，并与墨线合成，得到最终的手绘 NPR 画面。 6. 几何判断与艺术扰动被拆开：前两个 Pass 保证线条跟随真实结构，最后一个 Pass 才负责让线条看起来不机械。 ### 关键算法 **1. SDF 光线步进与终止。** 伪代码中的 [1] f光线步进命中 复用SDF 光线步进与几何缓冲的命中阶段，对应 Buffer A 的 raymarching。本例步长系数为 1，每次用 map(ro + t * rd) 查询当前位置到最近表面的距离，再执行 t += distToSurf；循环最多 50 次，distToSurf < 0.001 表示命中，t > 20 表示离开场景。源码返回后只用 t <= 20 判断是否着色，没有单独记录“50 步耗尽但仍未达到阈值”的情况；当前简单 SDF 场景通常能在上限内收敛，通用实现仍应保留显式命中标记。这里的测试场景由球、圆角盒、圆环和胶囊的距离函数取并集组成，最终几何只是后续轮廓算法的输入。 **2. 几何 G-buffer 通道打包。** 伪代码中的 [2] 复用同一公共逻辑的几何缓冲阶段，对应命中后的四通道输出；本例没有使用通用的材质编号，而是把通道全部留给轮廓与块面…

**独特亮点**

NPR 轮廓最好从 normal/depth buffer 检测，而不是只看颜色差。；边缘线采样时加入多相位 UV 抖动，可以得到手绘不稳定感。；简单 SDF 场景也能作为后处理轮廓算法的测试基准。

**学习动作**

- 在源码中定位“Sphere Tracing、命中条件与法线估计”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#697 Extruded Video Image / 把视频亮度转成 3D 挤出像素柱的 raymarch shader、#470 [SH17C] Let's Make A Ray Marcher / 交互式 raymarching 教程 shader、#796 ᴇ  s  ᴄ  ʜ  ᴇ  ʀ  ᴡ  ᴀ  ᴠ  ᴇ / 重建模量的 SDF 人物/雕塑 shader、#3 Mycorrhizae [294] / code-golf 风格的菌丝隧道密度 shader

**边界与注意**

- 场景几何只是示例物体，重点是轮廓处理。
- 轮廓参数与分辨率相关，换画幅需要调 Sensitivity。
- 当前没有材质纹理，手绘感主要来自边缘扰动和明暗分区。

**补写重点**

补写初次深读时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 显式图层、插画构图与 NPR 合成、Buffer 管线、反馈初始化与状态生命周期、纹理坐标、过滤、LOD 与重采样 与主章节的关系；结合本地预览能力“完整可预览”补截图判断。

### #811 Neural Stanford Bunny (5 kb) / 用隐式神经网络压缩的 Stanford Bunny

- 原站：https://www.shadertoy.com/view/wtVyWK
- 深读：[doc](../../../01-深读源文档/逐篇分析/wtVyWK-Neural_Stanford_Bunny_5_kb_.md)
- 学习位置：04 距离场建模与 Raymarching / Sphere Tracing、命中条件与法线估计
- 难度与角色：4 / 进阶，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc0_neural_siren_sdf_bunny_quality）
- 技术标签：包围代理、分层查询与混合加速、SDF 基元与距离函数语义
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用隐式神经网络压缩的 Stanford Bunny。它把 bunny 的 SDF 权重直接写成 GLSL 中的 mat4 和 sin 层，用 sphere tracing 命中隐式表面，再通过差分法线、反射和程序高光渲染出 5KB 级别的兔子模型。

**做法拆解**

### 当前代码阅读 单 Image pass，没有 mesh、纹理或模型数据。scene 是一个手写展开的 SIREN/隐式神经网络：输入点 p 先经过多组 sin 特征，再经过多层 mat4 乘法、跳连和 sin 激活，最后输出一个标量 SDF。代码开头也说明它使用 SIREN networks with skip connections。 如果点在单位球外，scene 返回简单球外距离作为保护；单位球内才使用网络近似 Stanford Bunny 的 signed distance。mainImage 从固定起点沿相机方向 sphere tracing，最多 150 步；命中后用 norm 对 scene 做差分估算法线，再用反射方向和高频正弦纹理制造条纹高光。鼠标可控制旋转。 ### 教学拆解建议 - 可补“解析隐式 vs 神经隐式”的对照页。 - 标注训练流程缺失，不能从 shader 本身学习如何拟合权重。 - 前端源码重点跳转 scene()、单位球保护、norm()、march 循环。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：性能、压缩表达、Code Golf 与 Demoscene 技巧、法线、阴影、AO 与基础光照。难度 4，定位：进阶样本。 学习说明： 一个用隐式神经网络压缩的 Stanford Bunny。它把 bunny 的 SDF 权重直接写成 GLSL 中的 mat4 和 sin 层，用 sphere tracing 命中隐式表面，再通过差分法线、反射和程序高光渲染出 5KB 级…

**独特亮点**

小型 SIREN 网络可以把复杂形体压成一段 shader 代码，不需要 mesh 顶点。；对隐式 SDF 做 sphere tracing 与差分法线，渲染流程仍和普通 SDF 一致。；单位球外保护距离很重要，否则神经 SDF 在训练域外会产生不可控形体。

**学习动作**

- 在源码中定位“Sphere Tracing、命中条件与法线估计”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#425 Ray Marching: Part 2 / ray marching 教程 shader、#383 SH - visualizer / MIT 许可的 spherical harmonics 教学可视化、#365 Ray Marching: Part 1 / SDF ray marching 入门教程 shader、#800 RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架

**边界与注意**

- 形体来自已训练好的权重，源码本身不说明训练数据和训练流程。
- 网络 SDF 可编辑性低，想改耳朵/姿态几乎只能重新训练或重新拟合。
- 表面条纹是程序高光/网络误差共同形成的视觉特征，不是模型材质纹理。

### #3 Mycorrhizae [294] / code-golf 风格的菌丝隧道密度 shader

- 原站：https://www.shadertoy.com/view/33VGzW
- 深读：[doc](../../../01-深读源文档/逐篇分析/33VGzW-Mycorrhizae_294_.md)
- 学习位置：04 距离场建模与 Raymarching / Sphere Tracing、命中条件与法线估计
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_codegolf_fungal_tunnel_density_deep）
- 技术标签：性能预算、压缩表达与 Demoscene、体积受光、阴影密度与发光载荷、闪电、极光、霓虹与发光能量线、火焰、等离子与燃烧密度场
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 code-golf 风格的菌丝隧道密度 shader。它沿视线做 100 次采样，把采样点随 z 旋转成螺旋空间，用 sin(x+y) 定义基础条纹，再叠加多尺度 cosine 扰动形成细丝；采样点越接近条纹，步长越短且亮度按 1/s 累积，最后用 tanh 和中心距离压出白色菌丝洞。 在学习地图里，它是“短代码体积感”的案例。它说明隧道、烟丝、菌丝不一定要显式 SDF 表面，也可以用接近度和亮度累积制造。

**做法拆解**

### 当前代码阅读 主循环只有一个 for，但里面嵌套了一个噪声循环： 外层循环可以理解为 100 步 raymarch。d 是沿射线的总距离，p = vec3(u*d, d+t+t) 相当于从原点朝屏幕方向走到当前采样点，并让 z 随时间推进。u*d 让远处采样覆盖更大的 xy 范围，形成透视。 p.xy *= mat2(cos(p.z*.2+vec4(0,33,11,0))) 是压缩版旋转矩阵。正常写法近似于 p.xy *= rot(p.z*.2)，让 xy 平面随深度旋转，于是细丝被卷成隧道。 基础距离/密度来自： 这是一组斜向周期条纹。内层循环 n=1,2,4,8,16 叠加多尺度扰动： cos(p*n) 产生三维周期场，/n 让高频权重递减。它不是严格 noise，但效果类似 fBM，把直条纹扭成丝状、毛状结构。 步长和亮度都由 s 控制： 离结构越近，abs(s) 越小，步长越短，同时 1/s 亮度越高。最后： tanh 压缩高亮，/length(u) 让中心更亮，形成隧道中央的白光。 ### 教学拆解 建议按五步读： 1. 先把 p = vec3(u*d,d+t+t) 还原成 ray position。 2. 再把 mat2(cos(...)) 还原成 z 相关旋转。 3. 再看 sin(p.y+p.x)，理解基础斜向条纹。 4. 再看 n*=2 的 cosine 扰动，理解伪 fBM 细丝。 5. 最后看 d += .01+abs(s)*.8 和 o += 1/s，理解步长和亮度为什么共用一个量。 练习时可以删掉内层 noise，只保留 sin(p.y+p.x)；再逐步打开 n=1,2,4...，…

**独特亮点**

code-golf shader 要先还原变量职责，再谈视觉。；旋转隧道可由 z 相关的 xy 旋转快速得到。；1/distance 式亮度累积很适合发光细丝。；多尺度 cosine 可以当作廉价噪声使用。；tanh 是压缩强累积亮度的好工具。

**学习动作**

- 在源码中定位“Sphere Tracing、命中条件与法线估计”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#697 Extruded Video Image / 把视频亮度转成 3D 挤出像素柱的 raymarch shader、#800 RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架、#561 Noise Contour / 这是一个三 Pass 的非真实感轮廓渲染案例、#470 [SH17C] Let's Make A Ray Marcher / 交互式 raymarching 教程 shader

**边界与注意**

- 这不是严格 SDF，不能得到可靠法线、阴影或实体表面。
- 细节来自周期 cosine，某些角度会显得规则。
- 代码高度压缩，可读性差，移植时应先展开成命名函数。
