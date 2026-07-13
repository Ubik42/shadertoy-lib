# HOWTO: Ray Marching

```yaml
id: XllGW4
name: "HOWTO: Ray Marching"
author: MichaelPohoreski
source_url: https://www.shadertoy.com/view/XllGW4
local_folder: assets/love-top-1000/000317-XllGW4-HOWTO_Ray_Marching
render_sample: artifacts/render-samples/XllGW4-HOWTO_Ray_Marching.png
deep_status: reviewed_visual_and_code_raymarching_lesson_framework_quality
```

## 简介

一个 ray marching 入门教学 shader。它用 `LESSON` 宏把 SDF primitive、布尔运算、空间变换、重复、形变、位移、混合、反射和透明等概念放进同一套 renderer 中，让学习者通过切换课程编号观察不同距离场技术的效果。

## 视觉理解

截图显示一个高反射球体，背景是模糊的环境贴图，球面有明显反射和高光。这个默认画面只是教程的当前 `LESSON 1`，不是这个 shader 的全部内容；真正价值在它内置的一整套 ray marching 课程。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，约 1350 行，是面向初学者的 ray marching 教程。文件顶部用 `#define LESSON 1` 控制当前练习，并列出从 primitive、CSG、domain transform、重复、bend/twist、displacement、blend 到 glass/crystal skull 的课程表。

核心函数是 `draw(vec3 p)`：它根据 `LESSON` 条件编译不同距离场，从 `sdSphere`、`sdBox`、`sdTorus` 到 `opU/opS/opI`、`opRep`、`opTwistX/Y/Z` 等。`DE` 包装距离和材质，`march` 负责 sphere tracing，`normal` 用四面体采样估计法线，`getMaterial`、`getReflection`、`getTransparency`、`getRayColor` 组合出反射/透明/雾和背景。`mainImage` 用鼠标生成相机角度，构造 `setCameraRay` 后调用 `getRayColor`。

### 教学拆解建议

- 可生成 lesson 分组索引：primitive、CSG、domain op、deformation、material。
- 前端若支持宏重编译，可把 `LESSON` 做成教程切换控件。
- 与 `Raymarching - Primitives`、`Menger Journey`、`Neural Stanford Bunny` 建立前后关系。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：读 ShaderToy 工程、拆函数与调试、反射、折射、Fresnel 与玻璃/水/晶体。难度 3，定位：教程样本。

学习说明：

一个 ray marching 入门教学 shader。它用 `LESSON` 宏把 SDF primitive、布尔运算、空间变换、重复、形变、位移、混合、反射和透明等概念放进同一套 renderer 中，让学习者通过切换课程编号观察不同距离场技术的效果。

学习要点：
- 教学型 shader 可以把“场景定义”和“renderer”分离，课程只改 draw/DE。
- LESSON 宏适合做可编译裁剪的示例库，避免每个例子复制完整 ray marcher。
- 课程表本身可作为 AI 技能分类：primitive、CSG、domain op、deformation、material。
- 四面体法线、AO、shadow、reflection/transparency 都是可拆成独立笔记的基础模块。

练习方向：
- 第一阶段按课程组截图。用 `LESSON` 分组跑 primitive、CSG、domain transform、deformation 和 material 五类课程，并为每类截一张代表状态。
- 第二阶段固定 renderer。保持 `march/normal/material` 管线不变，只改 `draw(vec3 p)`，分别实现 union、subtraction、intersection、repeat、twist 和 displacement。
- 第三阶段调试距离与材质包装。把 `DE()` 返回的距离、材质编号、命中步数和正常命中状态分开显示，确认教程框架不是只有 primitive 列表。
- 第四阶段拆基础渲染模块。单独调试四面体法线、AO、shadow、reflection 和 transparency，记录每个模块对相同距离场的影响。
- 第五阶段整理学习路线。将第 1-12、13-15、16-22、23-31、101-102 课整理成路线，每组标明前置概念、输出图和容易出错的参数。
- 第六阶段做前端课程索引。把 `LESSON` 宏整理成可切换教程索引，标出哪些 lesson 是概念演示、哪些含 TODO/fix。
- 第七阶段写边界说明。它适合作为 ray marching lesson framework 和概念目录，不当成生产库直接复用；源码没有标准开源许可时只作为学习资料。
- 增加 lesson manifest。为每个 `LESSON` 记录主题、核心函数、预期图、前置知识、是否含 TODO/fix 和对应学习地图节点，前端可直接生成课程目录。
- 做 renderer/data separation 图。显示 `draw`/`DE` 是课程变化点，`march`、`normal`、`getMaterial`、`getRayColor` 是复用渲染器，训练读者分开看场景和管线。
- 建基础模块调试页。步数图、距离场切片、材质 id、法线、阴影、AO、反射、透明分别开关，避免默认反射球掩盖教程框架价值。
- 做 lesson 截图策略。按 primitive、CSG、domain op、deformation、material 五组生成代表帧，而不是只保留 `LESSON 1`。
- 前端展示建议：提供 lesson picker、macro rebuild status、module toggles、distance/normal debug、known-issue badges 和教程路线说明。

## 其他信息

### 可复用技巧

- 教学型 shader 可以把“场景定义”和“renderer”分离，课程只改 `draw`/DE。
- `LESSON` 宏适合做可编译裁剪的示例库，避免每个例子复制完整 ray marcher。
- 课程表本身可作为 AI 技能分类：primitive、CSG、domain op、deformation、material。
- 四面体法线、AO、shadow、reflection/transparency 都是可拆成独立笔记的基础模块。

### 局限

- 默认截图只代表第 1 课球体，不能覆盖所有 lesson 的视觉结果。
- 文件里有部分 lesson 标注 `fix` 或注释中的 BUG/TODO，不能把它当作完全严谨的库。
- 后续最好为每组 lesson 生成单独截图和小文档，而不是只保留总览。

### 二次复查记录

这篇适合放在“3D SDF / Ray Marching 总入口”的教程章节。它和普通作品不同，价值主要在课程组织：`LESSON` 宏把 primitive、CSG、domain transform、重复、bend/twist、displacement、blend、reflection、transparency 等主题放到同一套 renderer 中。

源码的分层很适合教学。底部 renderer 基本稳定：`DE()` 包装 `draw()` 返回的距离和材质信息，`march()` 执行 sphere tracing，`normal()` 用四面体采样估计法线，`getMaterial()`、`getReflection()`、`getTransparency()` 和 `getRayColor()` 负责材质、反射、透明和背景。学习者可以先把这一套当成固定框架。

变化集中在 `draw(vec3 p)`。第 1-12 课是 sphere、box、torus、cone、plane、pyramid、cylinder、capsule 等 primitive；第 13-15 课是 union/subtraction/intersection；第 16-22 课是 translation、rotation、scale、repetition；第 23-31 课进入 bend、twist、displacement、blend 等 domain/distance deformation。这个顺序可以直接转成手册学习路线。

这篇还适合解释“场景定义”和“渲染器”分离。很多初学者会把 raymarch、光照、距离函数混在一起看，本篇的宏课程设计能让人看到：换 lesson 时主要换距离场，march/normal/material 管线可以复用。

局限也要写清楚。默认截图只是 `LESSON 1` 的反射球，不代表整个教程；部分 lesson 有 TODO 或历史注释，不能当成生产库。手册中应把它当“地图”和“概念目录”，再用其它更小条目逐个深入。

### 质量审计记录

这篇应作为“Ray Marching 教程框架/路线图”，而不是按默认截图归类为玻璃球作品。默认 `#define LESSON 1` 只显示第一课球体，源码真正价值是用一个 renderer 承载 primitives、CSG、domain transform、重复、形变、位移、混合、反射和透明等课程。

结构上，`draw(vec3 p)` 是 lesson 变化点，`DE()`、`march()`、`normal()`、`getMaterial()`、`getReflection()`、`getTransparency()` 和 `getRayColor()` 组成相对固定的渲染管线。这个分层非常适合教学：先固定 raymarch/normal/shading，再只替换距离场定义。

课程表本身可以直接转成学习地图。1-12 课是基础 primitive，13-15 是布尔运算，16-22 是平移/旋转/缩放/重复，23-31 是 bend/twist/displacement/blend，101-102 进入玻璃/水晶材质。部分 lesson 标注 `fix`，因此应当作为概念目录和练习场，而不是完备生产库。

源码未发现标准开源许可声明；同时引用多个外部学习资料。教材可引用其课程组织方式和源码结构，前端若支持宏切换，可以把 `LESSON` 做成互动控件。
