# HOWTO: Ray Marching

```yaml
id: XllGW4
name: "HOWTO: Ray Marching"
author: MichaelPohoreski
source_url: https://www.shadertoy.com/view/XllGW4
local_folder: assets/love-top-1000/000317-XllGW4-HOWTO_Ray_Marching
render_sample: artifacts/render-samples/XllGW4-HOWTO_Ray_Marching.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图显示一个高反射球体，背景是模糊的环境贴图，球面有明显反射和高光。这个默认画面只是教程的当前 `LESSON 1`，不是这个 shader 的全部内容；真正价值在它内置的一整套 ray marching 课程。

## 代码理解

单 Image pass，约 1350 行，是面向初学者的 ray marching 教程。文件顶部用 `#define LESSON 1` 控制当前练习，并列出从 primitive、CSG、domain transform、重复、bend/twist、displacement、blend 到 glass/crystal skull 的课程表。

核心函数是 `draw(vec3 p)`：它根据 `LESSON` 条件编译不同距离场，从 `sdSphere`、`sdBox`、`sdTorus` 到 `opU/opS/opI`、`opRep`、`opTwistX/Y/Z` 等。`DE` 包装距离和材质，`march` 负责 sphere tracing，`normal` 用四面体采样估计法线，`getMaterial`、`getReflection`、`getTransparency`、`getRayColor` 组合出反射/透明/雾和背景。`mainImage` 用鼠标生成相机角度，构造 `setCameraRay` 后调用 `getRayColor`。

## 重写简介

一个 ray marching 入门教学 shader。它用 `LESSON` 宏把 SDF primitive、布尔运算、空间变换、重复、形变、位移、混合、反射和透明等概念放进同一套 renderer 中，让学习者通过切换课程编号观察不同距离场技术的效果。

## 可复用技巧

- 教学型 shader 可以把“场景定义”和“renderer”分离，课程只改 `draw`/DE。
- `LESSON` 宏适合做可编译裁剪的示例库，避免每个例子复制完整 ray marcher。
- 课程表本身可作为 AI 技能分类：primitive、CSG、domain op、deformation、material。
- 四面体法线、AO、shadow、reflection/transparency 都是可拆成独立笔记的基础模块。

## 局限

- 默认截图只代表第 1 课球体，不能覆盖所有 lesson 的视觉结果。
- 文件里有部分 lesson 标注 `fix` 或注释中的 BUG/TODO，不能把它当作完全严谨的库。
- 后续最好为每组 lesson 生成单独截图和小文档，而不是只保留总览。

