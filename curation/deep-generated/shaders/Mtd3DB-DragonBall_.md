# DragonBall 

```yaml
id: Mtd3DB
name: DragonBall 
author: ivansafrin
source_url: https://www.shadertoy.com/view/Mtd3DB
local_folder: assets/love-top-1000/000115-Mtd3DB-DragonBall_
thumbnail: assets/love-top-1000/000115-Mtd3DB-DragonBall_/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_cubemap_refractive_dragonball_deep
draft_source: curation/generated/shaders/Mtd3DB-DragonBall_.md
```

## 视觉判断

画面是一个橙黄色半透明玻璃球悬浮在模糊环境 cubemap 前，球体中心有一枚发光五角星，边缘有金色 rim，内部反射/折射出背景。它是一个 Dragon Ball 风格的单物体材质小练习，不是复杂场景。

这个案例适合教学“最小 SDF 球 + 环境贴图 + 屏幕空间 decal”的做法。它用真正的 sphere tracing 找球体轮廓和法线，但星形图案与内部 glow 很大程度是在屏幕 uv 上伪造的。

原始标签包括：shaderaday, dragonball, dragonballz。

原始描述线索：Shader a day shader #8

## 代码理解

这是 single image pass，依赖一个 cubemap。场景 SDF 只有一个半径 0.3 的球；画面复杂度主要来自 cubemap 反射/折射、径向 glow、rim 和星形 mask。

- GLSL 行数：75
- GLSL 字节数：2434
- 主要函数名：`calcLookAtMatrix`, `getNormal`, `mainImage`, `raymarch`, `scene`
- 关键技术：sphere SDF、raymarching、orbit camera、cubemap background、reflection/refraction、screen-space star mask、rim lighting

### 最小球体 SDF

`scene(position)` 只有一行：

- `return length(position) - 0.3`

`raymarch` 最多 32 步，如果距离小于 0.005 就认为命中，否则返回 -1。这个 shader 的几何部分非常适合入门：它展示了 sphere tracing 的最小闭环，包括 SDF、normal 差分和 hit/miss 分支。

### 环绕相机

相机原点沿圆周缓慢绕球：

- `origin = vec3(sin(iTime*0.1)*2.5, 0, cos(iTime*0.1)*2.5)`

`calcLookAtMatrix(origin, vec3(0), 0)` 让相机始终看向球心。背景 miss 时直接采样 cubemap `texture(iChannel1, direction)`。

### 玻璃感近似

命中球体后，代码计算：

- `ref = reflect(direction, N)`
- `refr = refract(direction, N, 0.7)`

主颜色由折射 cubemap 乘橙黄色 `ballColor` 得到，再加 0.3 倍反射 cubemap。它没有真正追踪球体内部路径，也没有 Beer-Lambert 吸收，但足以得到“透明橙色玻璃球”的观感。

### 星形与内部 glow

五角星不是贴在球面 UV 上，而是在屏幕 `uv` 中生成：

- `P = PI/5.0`
- `starVal` 是基于 `atan(uv.x, uv.y)` 的三角波。
- 距离中心小于 `0.06 - starVal*0.03` 时输出星形颜色。

由于球总在画面中心，这个屏幕空间星形看起来像贴在球上。内部橙色 glow 也来自 `distance(uv*4.0, vec2(0))`，并随 `abs(sin(iTime))` 脉动。

### Rim

`rim = max(0.0, 0.7 + dot(N, direction))` 在视角边缘增强橙色边光。它不是标准 Fresnel，但用途相同：强调球体外轮廓，让透明球从背景中分离。

## 重写简介

DragonBall 是一个极简透明橙色球 SDF shader。它用 32 步 sphere tracing 命中半径 0.3 的球，采样 cubemap 做折射与反射，再用屏幕空间五角星 mask、中心 glow 和 rim lighting 伪装成 Dragon Ball 风格物体。它的学习价值在于展示一个很小的 SDF 场景如何靠环境贴图和屏幕空间图案快速获得可识别主题。

## 教学拆解

1. 用 `length(p)-r` 建立最小球体 SDF。
2. 用 orbit camera 和 look-at matrix 固定观察球心。
3. miss 时采 cubemap 当背景。
4. hit 时用差分 normal 得到反射和折射方向。
5. 用 cubemap 折射乘橙色作为球体底色。
6. 在屏幕 uv 上生成五角星和中心 glow。
7. 用 rim 项强化透明球外轮廓。

## 可复用技巧

- 单球材质实验可以先从 cubemap reflection/refraction 开始。
- 屏幕空间 decal 对固定居中物体很省事，适合 shaderaday 快速表达主题。
- Orbit camera 是检查透明材质和环境反射的低成本镜头。
- Rim/Fresnel 类项能让透明物体边界更清楚。

## 局限

- 星形没有绑定球面 UV，球体大幅移动或旋转时会露馅。
- 折射只是一次 cubemap 采样，没有厚度、吸收、焦散或内部多次反射。
- 场景只有一个球，缺少遮挡、投影和真实光源。
- 使用 Dragon Ball 主题时应把它理解为个人练习/视觉参考，不宜直接作为可商用素材。

## 二次复查记录

这个条目应放在“单物体材质实验”章节。它几何极小，只有一个 `length(p)-0.3` 球体，但通过 cubemap 折射、反射、rim 和屏幕空间星形迅速建立主题。教学价值在于展示一个 SDF 球如何成为材质试验台。

它也适合讲“视觉成立不等于几何正确”。五角星和中心 glow 都在屏幕 uv 上生成，因为球体始终居中，所以看起来像在球内；一旦物体离开中心、变形或需要真实旋转，这套做法就会露出屏幕空间 decal 的限制。这个对比能帮助读者判断什么时候可以用便宜伪装，什么时候必须做球面 UV 或内部几何。

折射部分是最小透明材质骨架：命中球体、差分法线、`reflect` 和 `refract` 采 cubemap，再用橙色 tint 合成。后续可以在此基础上增加 Fresnel、Beer-Lambert 吸收、厚度估计和多次内部反射；本例作为入门起点很清楚。

## 质量审计记录

- 分类确认：虽然它当前在 `material.reflection-refraction-fresnel` 下可以成立，但教学书里应把它标成“单物体透明材质练习 / cubemap 折反射入门”，避免读者误以为它是完整玻璃渲染。
- 技术可信度：现有分析准确指出球体 SDF、差分法线、cubemap reflection/refraction、rim 和屏幕空间五角星。关键限制也已经讲清：星形不是球面贴图，折射没有厚度、焦散、内部路径或真实吸收。
- 学习价值：适合作为透明材质的起步案例。它用极少几何把反射、折射、rim、主题 decal、中心 glow 集成到一个容易理解的物体上，能帮助读者先建立材质实验台意识。
- 对照关系：可和 Reflect/Refract/TIR/Fresnel、钻石/水晶类 shader 对照。这里负责讲“快速视觉成立的透明球”，更高级案例再讲全内反射、Fresnel 权重、厚度估计和多次折射。
