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

## 结构化初稿来源

- Generated card: `curation/generated/shaders/lt33z7-Ray_Marching_Part_2.md`
- Local folder: `assets/love-top-1000/000146-lt33z7-Ray_Marching_Part_2`
- Thumbnail: `assets/love-top-1000/000146-lt33z7-Ray_Marching_Part_2/thumbnail.jpg`
