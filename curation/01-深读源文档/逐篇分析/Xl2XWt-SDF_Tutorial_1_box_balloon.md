# SDF Tutorial 1 : box & balloon

```yaml
id: Xl2XWt
name: SDF Tutorial 1 : box & balloon
author: cabbibo
source_url: https://www.shadertoy.com/view/Xl2XWt
local_folder: assets/love-top-1000/000143-Xl2XWt-SDF_Tutorial_1_box_balloon
thumbnail: assets/love-top-1000/000143-Xl2XWt-SDF_Tutorial_1_box_balloon/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_cc0_tutorial
```

## 简介

这是一个非常适合人类学习的 SDF 教程条目。它没有炫技压缩，反而把 raymarching 的每一步用长变量名和注释展开：如何生成相机射线，如何用 SDF 表示球和盒子，如何用距离作为步长前进，如何求法线和上色。

## 视觉理解

SDF Tutorial 1 : box & balloon 是一个教学型 SDF / sphere tracing 入门 shader。缩略图非常直接：黑色背景中有一个红色球体和一个蓝色盒子，球体使用漫反射加环境光，盒子用法线直接映射到颜色，整体重点不是复杂画面，而是把 ray setup、SDF、march、normal、color 拆给初学者看懂。

原始标签包括：sdf, tutorial, raytrace, humanreadable。

源码头部标注 CC0 1.0。该条非常适合作为知识库里的基础教学样本。

## 代码理解与教学拆解

### 当前代码阅读

代码结构为单 Image pass，复杂度来自大量教学注释而不是算法难度。核心内容是：构造相机射线，定义球和盒子的 SDF，在 `checkRayHit` 中 sphere tracing，命中后用有限差分求 normal，再按对象 ID 分别着色。

主要技术归类为：SDF basics、sphere tracing、camera ray construction、object ID in distance field、finite-difference normal、simple diffuse shading、normal visualization。

- GLSL 行数：937
- GLSL 字节数：33489
- 主要函数名：`calculateEyeRayTransformationMatrix`, `sdfBalloon`, `sdfBox`, `whichThingAmICloserTo`, `mapTheWorld`, `checkRayHit`, `getNormalOfSurface`, `doBalloonColor`, `doBoxColor`, `colorTheWorld`, `mainImage`

- bufferReads: 0
- textureSamples: 0
- loops: 1
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 16
- lightingMentions: 11
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | - |

核心链路：

- `mainImage` 先把 `fragCoord` 转成以屏幕中心为原点的窗口坐标 `p`。
- 相机固定为 `eyePosition=vec3(0,0,2)`，目标点为原点；`calculateEyeRayTransformationMatrix` 生成相机基向量矩阵。
- 每个像素的 ray direction 是 `normalize(eyeTransformationMatrix * vec3(p.xy, 2.))`，最后的 `2.` 是镜头长度/视野参数。
- `sdfBalloon` 定义红色球：位置 `vec3(.1, .1, -.1)`，半径 `.5`，距离为 `length(pos-center)-radius`，对象 ID 为 `1`。
- `sdfBox` 定义蓝色盒子：位置 `vec3(-.8,-.4,.2)`，尺寸 `vec3(.4,.3,.2)`，使用标准 box SDF：`min(maxDistance,0)+length(max(distanceVec,0))`，对象 ID 为 `2`。
- `mapTheWorld` 分别调用 sphere 和 box SDF，然后由 `whichThingAmICloserTo` 返回距离更小的对象和 ID。
- `checkRayHit` 最多走 100 步，每步在当前 ray 位置查询距离，并把总距离增加 `distanceToThingsInTheWorld`。距离小于 `0.001` 判定命中，超过 `10` 判定背景。
- `getNormalOfSurface` 对命中点在 x/y/z 三轴做中心差分，得到 SDF 梯度并 normalize 为法线。
- `doBalloonColor` 用光源 `vec3(1,4,3)` 做 Lambert 漫反射，再加一点环境色；`doBoxColor` 直接把 normal 映射为 RGB，作为法线可视化。
- `colorTheWorld` 根据 hit ID 分派背景、球或盒子的颜色逻辑。

### 教学拆解建议

- 知识库中可把它列为 SDF 入门必读样本。
- 适合作为 `knowledge:query "SDF 教程 / sphere tracing / box SDF / 法线"` 的强匹配结果。
- 可在前端详情里突出 CC0 和 tutorial 属性。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：读 ShaderToy 工程、拆函数与调试、相机射线与解析几何求交、法线、阴影、AO 与基础光照。难度 2，定位：教程样本。

学习说明：

这是一个非常适合人类学习的 SDF 教程条目。它没有炫技压缩，反而把 raymarching 的每一步用长变量名和注释展开：如何生成相机射线，如何用 SDF 表示球和盒子，如何用距离作为步长前进，如何求法线和上色。

学习要点：
- SDF 返回 vec2(distance, id)，可以在同一个 map 中同时做几何合并和材质分派。
- 初学教程里保留长变量名和分段注释，比追求短代码更利于 AI 和人类理解。
- sphere tracing 的核心就是“距离是多少就前进多少”，这篇是最清晰的最小实现之一。
- box SDF、sphere SDF、有限差分 normal 是后续所有 SDF 场景的基础积木。

练习方向：
- 第一阶段只保留最小闭环。使用 `calculateEyeRayTransformationMatrix`、`sdfBalloon` 和 `checkRayHit` 渲染一个球，输出 ray origin、ray direction、累计距离和是否命中；确认相机射线与 sphere tracing 成立。
- 第二阶段加入盒子和 id。实现 `sdfBox`、`whichThingAmICloserTo` 和 `vec2(distance,id)`，让球与盒子共享 `mapTheWorld`，再按 id 分派颜色；学习距离和材质身份可以一起返回。
- 第三阶段做步进调试。单独输出 hit distance、step count、background miss、最小距离和最大距离终止原因；理解命中阈值、最大步数、最大距离分别控制什么。
- 第四阶段输出法线 debug。用有限差分求法线，把 normal 直接转 RGB 显示，再给球加 Lambert 光照、给盒子保留法线颜色；区分调试可视化和最终材质。
- 第五阶段加入第三个 primitive。保持长变量名和注释风格，加入圆柱或平面，观察 `mapTheWorld` 如何扩展，以及 id 分派是否仍清楚。
- 第六阶段加入基础效果。逐步加 soft shadow、AO、简单反射或 fog，每加一项都保留一个开关；不要压缩变量名，让它继续作为教学模板。
- 第七阶段整理为入门讲义。把“球、盒、id、normal、光照、步进调试”拆成五个小练习，保留 CC0 来源；这是适合 AI 和人类共同阅读的基础样本。
- 最后要求学习者改出自己的版本：换 primitive、改相机、加材质，但保持可读函数命名和分段注释，不走 code-golf 路线。

## 其他信息

### 可复用技巧

- SDF 返回 `vec2(distance, id)`，可以在同一个 map 中同时做几何合并和材质分派。
- 初学教程里保留长变量名和分段注释，比追求短代码更利于 AI 和人类理解。
- sphere tracing 的核心就是“距离是多少就前进多少”，这篇是最清晰的最小实现之一。
- box SDF、sphere SDF、有限差分 normal 是后续所有 SDF 场景的基础积木。
- 用 normal 直接当颜色，是调试 SDF 法线最直观的方式。

### 局限

- 教学代码很长，运行逻辑简单；不应按高复杂生产 shader 处理。
- 没有 soft shadow、AO、反射、材质系统或多物体加速结构。
- 大量注释面向初学者，作为 AI context 时要提炼核心函数，避免被叙事注释淹没。
- 画面固定为球和盒子，主要价值是算法解释而不是视觉风格。
- no external media dependency detected

### 二次复查记录

这条是 CC0 SDF 入门教学的核心条目，适合放在 `Ray Marching: Part 2` 旁边，但定位略有不同：`lt33z7` 是短小标准模板，这条则是“把每一步讲清楚”的长注释教程。`calculateEyeRayTransformationMatrix` 解释相机基向量，`sdfBalloon` 和 `sdfBox` 分别给出球和盒子距离，`mapTheWorld` 返回 `vec2(distance,id)`，`checkRayHit` 做最多 100 步 sphere tracing，`getNormalOfSurface` 用中心差分求梯度。

教学上最重要的是材质 id 的出现。很多入门 SDF 只返回距离，导致学习者不知道多个物体如何分开着色；这条通过 `whichThingAmICloserTo` 和 `colorTheWorld` 明确展示“距离合并”和“材质分派”可以一起做。球用 Lambert 漫反射，盒子直接显示 normal 颜色，这也很好地把最终渲染和调试可视化区分开来。

它的价值不是画面，而是可读性和授权：CC0、长变量名、注释完整，非常适合人类学习和内部教学引用。手册中应把它拆成几个练习：只渲染球、加入盒子和 id、输出 normal、加入简单光照。局限是代码很长且功能基础，没有阴影、AO、反射或复杂组合，但这正是它适合作为第一课的原因。

### 质量审计记录

审计结论：这是 CC0 的 SDF/sphere tracing 入门长注释教程，应作为知识库基础课强匹配样本。它的价值在教学可读性、材质 id 和最小球/盒组合，而不是最终画面复杂度。

教学拆解应按函数顺序组织：`calculateEyeRayTransformationMatrix` 讲相机基向量，`sdfBalloon/sdfBox` 讲 sphere/box SDF，`mapTheWorld` 通过 `vec2(distance,id)` 同时返回距离和对象 id，`checkRayHit` 演示距离步进，`getNormalOfSurface` 用中心差分求法线，`colorTheWorld` 再按 id 分派球体 Lambert 与盒子 normal debug。

质量边界：功能基础且代码长，无阴影、AO、反射和组合优化；作为 AI context 时应抽核心函数，避免被叙事注释淹没。手册中应拆成“球、盒、id、normal、光照”五个练习。
