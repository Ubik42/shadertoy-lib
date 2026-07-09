# Ray Marching: Part 2

```yaml
id: lt33z7
name: Ray Marching: Part 2
author: jlfwong
source_url: https://www.shadertoy.com/view/lt33z7
local_folder: assets/love-top-1000/000146-lt33z7-Ray_Marching_Part_2
thumbnail: assets/love-top-1000/000146-lt33z7-Ray_Marching_Part_2/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_raymarching_tutorial_part2
draft_source: curation/generated/shaders/lt33z7-Ray_Marching_Part_2.md
```

## 视觉判断

缩略图是黑色背景中的一个红棕色球体，有清晰漫反射和高光。视觉上非常基础，但它的价值在于教学：这是 ray marching、SDF 法线和 Phong 光照的最小完整例子。

适合归入“入门 raymarch 教程”“SDF sphere”“Phong lighting”参考，不应按复杂视觉效果排序。

## 代码理解

单 Image pass，无外部资源。代码结构清晰，基本按教学顺序展开：定义常量、球体 SDF、场景 SDF、sphere tracing、生成相机射线、估算法线、Phong 光照，最后在 `mainImage` 输出。

`shortestDistanceToSurface` 是核心 ray marching 循环，最多 255 步，从 `MIN_DIST` 到 `MAX_DIST` 沿射线前进，每次增加当前 SDF 距离，距离小于 `EPSILON` 视为命中。`estimateNormal` 对 `sceneSDF` 做三轴有限差分得到法线。

光照由 `phongIllumination` 汇总环境光和两个移动点光源，`phongContribForLight` 计算 diffuse/specular。相机位于 `(0,0,5)`，FOV 为 45 度，场景只有半径为 1 的球。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

一个 ray marching 教程 shader。它用最小 SDF 场景渲染单个球体，完整展示从相机射线、sphere tracing、有限差分法线到 Phong 光照的基础流程。

## 可复用技巧

- `shortestDistanceToSurface` 是最标准的 SDF march 模板，适合新 shader 从这里扩展。
- `estimateNormal` 的三轴有限差分是 SDF 法线入门必备写法。
- 先用单球体跑通相机、命中、法线、光照，比直接写复杂场景更稳定。
- 两个移动点光源能让初学者直观看到 diffuse/specular 的区别。

## 局限

- 只有一个球，没有阴影、AO、反射、材质系统或复杂组合运算。
- 教学代码优先可读性，不代表高性能或完整渲染框架。
- 源码中未看到明确授权，公开复用前需要回查页面和原教程信息。

## 后续复查重点

- 和 Part 1、Part 3 等教程条目建立知识库链接。
- 作为“AI 生成 raymarch 基础模板”的首选参考片段。
- 补一张函数调用流程图，帮助人类学习。

## 二次复查记录

这条是整套教学手册里的“最小闭环”样本。它没有复杂视觉，但几乎包含 raymarch 入门必须跑通的全部步骤：`rayDirection` 从像素和 FOV 生成相机射线；`sceneSDF` 先只返回一个球的 SDF；`shortestDistanceToSurface` 按距离场数值前进；`estimateNormal` 用三轴有限差分恢复法线；`phongIllumination` 再用环境光、diffuse 和 specular 把命中点渲出来。

学习价值在于它非常适合作为“不要跳步”的模板。很多复杂 shader 里的问题来自相机、阈值、法线或光照尚未理解就开始写组合 SDF，而这条能让学习者逐行验证：为什么 SDF 值可以作为安全步长，为什么 `EPSILON` 既影响命中又影响法线稳定性，为什么先用单球体确认光照方向比直接写复杂场景更可靠。它也适合给 AI 检索作为基础答案模板，因为函数命名清楚、职责单一。

教学边界也要说明：它没有 shadow、AO、材质 id、反射、布尔组合或性能优化，不应该被当作完整渲染框架。手册中可以把它作为第一个可手抄练习，然后紧接着安排“多物体 union/min”“法线与阴影”“材质 id 返回”几节。它的视觉权重低，但课程权重高。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/lt33z7-Ray_Marching_Part_2.md`
- Local folder: `assets/love-top-1000/000146-lt33z7-Ray_Marching_Part_2`
- Thumbnail: `assets/love-top-1000/000146-lt33z7-Ray_Marching_Part_2/thumbnail.jpg`

## 质量审计记录

审计结论：这是 raymarching 入门的最小闭环教程样本，源码没有明确统一许可证。它应在学习手册中拥有高课程权重，即使视觉复杂度很低。

教学拆解应逐函数排列：`rayDirection` 建相机 ray，`sceneSDF` 先只返回单球 SDF，`shortestDistanceToSurface` 演示 sphere tracing 安全步进，`estimateNormal` 用三轴有限差分恢复法线，`phongIllumination` 用两个点光讲 diffuse/specular。`EPSILON` 与 `MAX_DIST` 对命中、法线和性能的影响应单独说明。

质量边界：没有阴影、AO、材质 id、反射、布尔组合或优化；它是手抄练习模板，不是完整框架。手册中应紧接安排 union/min、材质 id、阴影和 AO 的后续课程。
