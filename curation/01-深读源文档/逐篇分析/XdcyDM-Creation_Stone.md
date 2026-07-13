# Creation Stone

```yaml
id: XdcyDM
name: Creation Stone
author: mmerchante
source_url: https://www.shadertoy.com/view/XdcyDM
local_folder: assets/love-top-1000/000122-XdcyDM-Creation_Stone
thumbnail: assets/love-top-1000/000122-XdcyDM-Creation_Stone/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_creation_stone_density_feedback
```

## 简介

Creation Stone 是一个透明蓝色宝石/水晶 shader。它先在 Buffer A raymarch 多面体外壳并缓存法线与距离，再在 Image pass 中折射进入内部密度场，混合 cubemap 反射、Fresnel、蓝色体积沉积和雪山式纹理。适合作为“宝石折射”“液态玻璃”“内部体积材质”的参考。

## 视觉理解

这是一个透明蓝色宝石/水晶物体，外轮廓像切割后的吊坠，内部能看到雪山、矿物沉积或云雾状密度层。视觉重点不是普通玻璃反射，而是“有厚度的透明介质”：外壳有强 Fresnel 和环境反射，内部通过 refract 后的体积采样叠出蓝色沉积、白色雪线和晶体浑浊感。

适合放入“液态玻璃/宝石材质”“折射介质”“内部密度场”“cubemap 反射”参考组。它对我们后续做透明材质检索很有用，因为效果同时包含外表面法线、环境反射、折射进入、内部体积积分和色调合成。

原始标签：raymarching, terrain, snow, rock, density, crystal, jewelry。

## 代码理解与教学拆解

### 当前代码阅读

代码分成 Buffer A 和 Image 两层。Buffer A 负责容器形体 raymarching：用 hg_sdf 风格的 `GDFVectors[19]` 定义多面体/宝石切面，`sdf(p)` 对多组平面距离取最大值形成切割轮廓。`Raymarch(Camera)` 找到外表面，`sdfNormal()` 求法线，`curv()` 和 `triplanar()` 叠加微扰，最后把扰动后的法线放在 rgb，把命中距离放在 alpha。

Image pass 读取 Buffer A 的法线和距离后，执行透明介质渲染。`FinalizeRaymarch(camera, bufA)` 用 `MEDIUM_ETA=.5757575` 把视线折射进宝石内部，在固定步数里采样 `density(p)` 和 `terrain(p)`。这些函数通过 Worley、纹理噪声和 sine shaping 构建内部晶体沉积，近似出山体、雪线和浑浊层。`Render()` 再用 Fresnel 混合 cubemap 反射、折射体积色和内部沉积色。

这个实现的关键是把“外壳表面”和“内部介质”拆开。Buffer A 不直接给最终颜色，而是提供外壳交点、法线和厚度入口；Image 根据这份几何缓存做二次折射和内部采样。这样的结构比单 pass 玻璃球更适合做复杂宝石。

Pass 结构：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0: cubemap `0681...785.png` 系列<br>1: texture `ad56...c57.png`<br>2: buffer `4dXGR8` | 0: `4dfGRr` |
| Buffer A | buffer | `buffer_a.glsl` | 0: texture `fb91...66a6.jpg` | 0: `4dXGR8` |

### 教学拆解建议

- 把它作为透明宝石、液态玻璃和内部体积材质的参考样本加入检索标签。
- 二次深读时重点看 `FinalizeRaymarch()`、`density()`、`terrain()` 和 Fresnel 混合方式。
- 如果要仿写，建议先保留两 pass 架构，再替换宝石外壳形状或内部密度函数。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：半透明、次表面散射与有机材质、SDF 基元、布尔组合与 Raymarching、多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体。难度 4，定位：参考样本。

学习说明：

Creation Stone 是一个透明蓝色宝石/水晶 shader。它先在 Buffer A raymarch 多面体外壳并缓存法线与距离，再在 Image pass 中折射进入内部密度场，混合 cubemap 反射、Fresnel、蓝色体积沉积和雪山式纹理。适合作为“宝石折射”“液态玻璃”“内部体积材质”的参考。

学习要点：
- 用 Buffer A 缓存外壳法线和距离，让 Image pass 专注折射和体积采样。
- 用多平面 GDF 组合快速得到宝石切割形体。
- 外部反射使用 cubemap，内部颜色用密度场积分，二者通过 Fresnel 权重合成。
- 在内部密度里混合 Worley、纹理噪声和分层高度函数，能做出“水晶里包着景观”的感觉。

练习方向：
- 第一阶段只做外壳容器。实现 Buffer A 的多平面 GDF 宝石外壳，输出命中距离、材质 id、法线、曲率和扰动法线 debug。
- 第二阶段调内部射线。Image pass 读取 Buffer A 后，用固定 IOR 折射进入内部，显示内部 ray 路径深度、采样次数、入射点和出射方向。
- 第三阶段拆内部密度。分别打开 `density()`、`terrain()`、Worley/纹理噪声、雪线/沉积色和高度分层，观察“内部景观”如何由密度函数堆出来。
- 第四阶段混合反射和内部色。用 Fresnel 权重混合 cubemap 反射与内部体积色，对比无 Fresnel、强 Fresnel、正常 Fresnel、只有内部色和只有外部反射。
- 第五阶段替换容器和介质。测试普通玻璃球、液态玻璃块和切面宝石三种容器，并替换内部密度函数，确认“两 pass 外壳容器 + 内部介质”可复用。
- 第六阶段记录资源依赖。列出 cubemap、纹理噪声、Buffer A 法线/深度对最终质感的影响，避免把透明材质问题误判成几何问题。
- 第七阶段做厚度/吸收对照。让内部采样长度、密度强度和蓝色吸收分别可调，观察从清透玻璃到浑浊水晶的变化。透明材质的体积感不只来自 Fresnel，还来自内部路径沉积。
- 第八阶段写边界。主线是透明/折射/内部介质分层，不是可编辑地形或真实水晶矿物模拟；许可待查时只作为学习分析。分类应放在透明材质/内部体积介质，而不是自然地形。

## 其他信息

### 可复用技巧

- 用 Buffer A 缓存外壳法线和距离，让 Image pass 专注折射和体积采样。
- 用多平面 GDF 组合快速得到宝石切割形体。
- 外部反射使用 cubemap，内部颜色用密度场积分，二者通过 Fresnel 权重合成。
- 在内部密度里混合 Worley、纹理噪声和分层高度函数，能做出“水晶里包着景观”的感觉。
- 法线可以带微扰后写入 buffer，使硬切面有更自然的局部纹理。

### 局限

- 本地记录里没有看到明确许可字段；复用前仍应回看原 shader 页面和源码注释。
- 内部景观是 shader 密度场，不是可独立编辑的真实地形模型。
- 固定步数折射积分适合静态宝石，放到大场景或大量实例里成本会明显上升。
- 效果依赖 cubemap 和纹理输入，缺资源时会损失环境反射和内部细节。

### 二次复查记录

这个条目应放在“透明宝石/内部介质”章节。它比单球折射案例更完整：Buffer A 先把切割外壳的命中距离和扰动法线缓存下来，Image pass 再根据这份外壳数据折射进入内部密度场。这个结构很适合教学“透明材质通常需要先知道外表面，再处理内部”。

GDF 多平面外壳是第一个学习点。`sdf(p)` 对多组方向向量的点积取 max，得到类似宝石切割的凸多面体；再用曲率、三平面纹理和法线扰动让硬切面不那么干。它不是普通玻璃球，而是一个可控切面容器。

第二个学习点是内部体积并非真实模型，而是 `density()`、`terrain()`、Worley/纹理噪声和高度分层组合出的“水晶里包着景观”的错觉。手册里应把它和 `Transparent Lattice` 对比：后者沿透明 SDF 表面累积多层高光，本例是折射进入介质后采样内部密度，技术路线不同。

### 质量审计记录

- 分类确认：应放在透明/折射/内部介质材质章节，兼具液态玻璃、宝石切面和体积密度参考价值。主线不是地形，而是“外壳容器 + 内部密度”。
- 技术可信度：现有分析准确说明 Buffer A 缓存外壳法线与距离、GDF 多平面切割、Image pass 折射进入介质、Fresnel/cubemap/内部体积混合。需保留资源依赖和许可待查提醒。
- 学习价值：适合讲透明材质的分层结构：先解决外表面几何，再解决内部吸收、沉积、折射和反射权重。
- 对照关系：可与透明格栅、wax/SSS、普通玻璃球和液态玻璃实验对比；本例的独特性是内部景观感来自密度函数而不是模型。
