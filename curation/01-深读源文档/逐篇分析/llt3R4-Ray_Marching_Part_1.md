# Ray Marching: Part 1

```yaml
id: llt3R4
name: Ray Marching: Part 1
author: jlfwong
source_url: https://www.shadertoy.com/view/llt3R4
local_folder: assets/love-top-1000/000223-llt3R4-Ray_Marching_Part_1
render_sample: artifacts/render-samples/llt3R4-Ray_Marching_Part_1.png
deep_status: reviewed_visual_and_code
```

## 简介

一个 SDF ray marching 入门教程 shader。它只渲染一个单位球，用最短距离步进演示如何从相机射线找到表面命中，并用红/黑二值颜色展示命中结果。

## 视觉理解

截图是黑色背景中一个纯红色圆形/球体，没有光照和阴影。这正是教程第一部分的极简输出，用来说明 SDF ray marching 的命中与未命中。

## 代码理解与教学拆解

### 当前代码阅读

`sphereSDF(samplePoint)` 返回 `length(samplePoint)-1.0`，`sceneSDF` 目前只是调用球体。`rayDirection` 根据视场角、分辨率和像素坐标构造从相机出发的归一化射线。`shortestDistanceToSurface` 从 `MIN_DIST` 开始，每步把当前点到 `sceneSDF` 的距离加到 depth 上，如果小于 `EPSILON` 就认为命中，否则超过 `MAX_DIST` 放弃。

主函数中相机在 `(0,0,5)`，看向 -z，命中时输出红色，未命中时输出黑色。源码注释还列出练习题，例如把圆改黄、改变半径、移动相机或用 `iTime` 让大小振荡。

### 教学拆解建议

- 教学书中把它作为“最小 ray marcher”，后接 Part 2/法线/光照/布尔章节。
- 可补伪代码：depth += sceneSDF(eye + depth * dir)。
- 前端标签建议补 raymarching-basics、sphere-sdf-tutorial、educational-scaffold。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：读 ShaderToy 工程、拆函数与调试。难度 1，定位：教程样本。

学习说明：

一个 SDF ray marching 入门教程 shader。它只渲染一个单位球，用最短距离步进演示如何从相机射线找到表面命中，并用红/黑二值颜色展示命中结果。

学习要点：
- 最小 ray marcher 只需要三个概念：SDF 给安全步长、相机生成 ray、循环执行 `depth += sceneSDF(eye + depth*dir)`。
- `sphereSDF=length(p)-1` 是最清楚的第一例，能让学习者直接看到 signed distance 如何定义单位球。
- `EPSILON` 决定何时认为命中表面，`MAX_DIST` 决定何时放弃追踪；这两个参数是稳定性和性能的第一组旋钮。
- 纯红/纯黑输出故意不加光照，让初学者先分清命中逻辑，再进入法线、diffuse、阴影和布尔组合。
- 源码注释里的改颜色、改半径、移动相机和时间振荡，是很好的“逐一改动一个变量”教程节奏。

练习方向：
- 第一阶段只写最小 sphere tracing。`sphereSDF = length(p)-1.0`，相机在 `(0,0,5)`，命中红色、未命中黑色。逐帧输出采样点、距离值和 `depth += dist`，确认 SDF 安全步长的直觉成立。
- 第二阶段单独研究相机射线。把 `rayDirection` 可视化成 RGB 或方向箭头，调 FOV、分辨率和像素坐标，理解透视射线如何生成。不要把 ray 生成当成黑箱，否则后续场景会很难调。
- 第三阶段每次只改一个变量。依次改颜色、球半径、球位置、相机位置、`sin(iTime)` 振荡半径和背景色，每次截图说明 SDF、相机和主函数输出之间的依赖关系。
- 第四阶段扫描稳定性参数。系统测试 `EPSILON`、`MAX_DIST`、最大步数和 `MIN_DIST`：过大阈值会让表面变厚，过小阈值增加步数，最大距离过短会漏命中，步数太少会出现破洞。
- 第五阶段加入调试模式。显示命中深度、步数热力图、最小距离、miss 原因和 ray direction，让这个最小教程变成后续所有 SDF 项目的调试脚手架。
- 第六阶段连接 Part 2。保持单球场景不变，再加中心差分法线、简单 diffuse、背景渐变和第二个球，为法线/光照/布尔组合章节做过渡。这个条目只负责第一入口，不追求视觉复杂度。
- 做逐步示意图：一条 ray 从相机出发，每次前进当前 SDF 距离，并画出安全球半径。初学者需要先理解为什么不会直接穿过球。
- 建立错误案例库：距离函数返回过大、返回 unsigned distance、`EPSILON` 太大、相机在球内、`MAX_DIST` 太短五种情况分别截图。基础教程应主动展示失败模式。
- 输出最小伪代码和 GLSL 对照：`for step: p=eye+depth*dir; dist=sceneSDF(p); depth+=dist`。这个条目适合做全书 raymarch 术语入口。
- 增加“只改一件事”练习记录表：颜色、半径、位置、相机、FOV、时间动画每次只改一项，帮助新手建立因果关系。
- 前端学习页建议提供 slider 控制 `EPSILON/MAX_DIST/steps/FOV/radius`，并实时显示步数热力图。它是入门脚手架，交互比静态文档更有教学价值。

### 学习拆解与前端展示补充

- 学习入口应是“最小 sphere tracing 脚手架”。这篇画面简单不是缺点，它负责建立 SDF、相机 ray、`depth += dist`、命中阈值和 miss 条件这五个基础概念。
- 前端应提供逐步 ray 示意：从相机出发，每一步显示采样点、SDF 距离、安全球半径、累计 depth、是否命中和 miss 原因。初学者需要看到为什么可以按距离函数前进。
- 调试图建议包括 ray direction、hit/miss mask、步数热力图、命中深度、最小距离、EPSILON 厚度、MAX_DIST 截断和错误案例库。错误案例应主动展示，而不是只展示正确红球。
- 可交互参数建议包括球半径、球位置、相机位置、FOV、EPSILON、MAX_DIST、最大步数、背景色和时间振荡。每个练习按钮只改一个变量，形成因果路径。
- 前端展示建议：详情页做成 raymarch 入门控制台，左侧红球，右侧伪代码和当前像素的步进表；作为全书 SDF/raymarch 术语入口链接到法线、光照和布尔章节。

## 其他信息

### 可复用技巧

- 最小可教学 ray marcher 应只保留 SDF、射线方向和距离步进。
- 命中阈值 `EPSILON` 与最大距离 `MAX_DIST` 是理解稳定性的第一组参数。
- 用纯色输出能让初学者先看懂几何命中，再加入光照。

### 局限

- 源码中未看到明确许可声明，且它关联外部教程文章。
- 这是教程第一步，不包含法线、光照、阴影或布尔建模。
- 分类时应标为 educational raymarching basics。

### 二次复查记录

Ray Marching: Part 1 是 SDF ray marching 入门教程的最小可运行样本。它的画面只有红球和黑背景，但这正是教学重点：在加入法线、光照、阴影和布尔运算之前，先把“距离函数如何让射线安全前进到表面”讲清楚。教学书中应把它放在 raymarching fundamentals 的第一层。

核心函数只有三个。`sphereSDF(samplePoint)=length(samplePoint)-1` 给出单位球的 signed distance；`sceneSDF` 当前只包装这个球，预留后续扩展；`rayDirection` 根据垂直 FOV、分辨率和像素坐标构造相机射线，`z=size.y/tan(radians(fieldOfView)/2)` 是透视投影的最小形式。

`shortestDistanceToSurface` 展示了 sphere tracing 的基本循环：从 `MIN_DIST` 开始，查询当前点到场景的最短距离 `dist`，如果 `dist<EPSILON` 就命中，否则 `depth += dist`。如果超过 `MAX_DIST` 或循环 255 次仍未命中，就返回 end。这个过程的关键直觉是：SDF 给的是到最近表面的安全步长，所以只要距离函数可靠，射线不会跨过表面太多。

主函数相机在 `(0,0,5)`，向 -z 看，命中输出纯红，未命中输出透明黑。源码注释中的练习题很适合教学路径：改颜色、改半径、移动相机、用 `sin(iTime)` 振荡大小。这说明它不是为了视觉完成度，而是一个让初学者逐步改动的 scaffold。

### 质量审计记录

审计结论：这篇应归入 raymarching fundamentals / educational scaffold。它的红球画面看似简单，但在学习地图中是 SDF raymarch 的第一入口，不能按视觉复杂度低而降权。

教学手册中建议作为“最小 sphere tracing”讲：`sphereSDF=length(p)-1` 定义单位球；`rayDirection` 用 FOV 和分辨率构造相机射线；`shortestDistanceToSurface` 每步查询 `sceneSDF(eye+depth*dir)` 并执行 `depth += dist`，小于 `EPSILON` 命中，大于 `MAX_DIST` 放弃。后续练习从改颜色、半径、相机和 `iTime` 振荡开始，再接法线/光照/阴影/布尔。

质量边界：源码未见明确许可证，且关联外部教程文章。知识库应把它标为基础脚手架，不应和完整视觉作品比较艺术完成度。
