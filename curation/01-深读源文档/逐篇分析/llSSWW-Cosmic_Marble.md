# Cosmic Marble

```yaml
id: llSSWW
name: Cosmic Marble
author: eddietree
source_url: https://www.shadertoy.com/view/llSSWW
local_folder: assets/love-top-1000/000145-llSSWW-Cosmic_Marble
thumbnail: assets/love-top-1000/000145-llSSWW-Cosmic_Marble/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_refraction_raymarch
```

## 简介

一个透明 marble blob 的 raymarch 示例。外层 SDF 用噪声和 smooth union 生成柔软球体，命中后发出折射射线，在内部 SDF 小球上再次求交，并用 rim、AO、软阴影和暗角强化玻璃弹珠观感。

## 视觉理解

画面是一个半透明的乳白色宇宙弹珠/大理石球体，内部有彩色小球或斑块，外缘有折射、rim light 和柔和阴影。视觉重点不是太空背景，而是“透明材质包裹内部结构”的折射研究。

原始标签包括：procedural, raymarching, refraction。原始描述为 Marble-inspired refraction。

## 代码理解与教学拆解

### 当前代码阅读

这是单 Image pass 的 SDF raymarch。`map()` 定义外层主体：半径约 1.75 的球体叠加随时间变化的 3D value noise，并用 `smin()` 软并入两个小球凸起，使外壳像流动的 marble blob。`map2()` 定义内部小球和细小附着物，供折射射线进入后再次 raymarch。

相机由 `doCamera()` 绕原点旋转，`calcLookAtMatrix()` 生成视线。主 `renderRayMarch()` 命中外层后进入 `renderColor()`：差分法线、扰动法线、rim 项、软阴影和 ambient occlusion 一起决定外壳质感。关键效果是命中外壳后用 `refract(rd, normal, 0.85)` 发出二次射线，再调用 `renderRayMarch2()` 查找内部 `map2()` 结构；内部颜色用折射方向和法线混合，形成彩色玻璃珠感。未命中时只给地面平面做简化阴影。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | - |

### 教学拆解建议

- 画一张外层 `map()` 与内部 `map2()` 的射线路径图。
- 尝试加入 Beer-Lambert 吸收，让厚处更深色。
- 与 `Liquid in glass`、quartic refractive surface 等透明材质条目建立交叉引用。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：SDF 基元、布尔组合与 Raymarching、Hash、随机、噪声与 fBM。难度 4，定位：核心样本。

学习说明：

一个透明 marble blob 的 raymarch 示例。外层 SDF 用噪声和 smooth union 生成柔软球体，命中后发出折射射线，在内部 SDF 小球上再次求交，并用 rim、AO、软阴影和暗角强化玻璃弹珠观感。

学习要点：
- 外壳和内部物体分成 map() / map2() 两套 SDF，能清楚表达折射后的二次命中。
- smin() 适合把球体融合成有机形体，避免硬边拼接。
- 扰动法线不必改变真实几何，也能增加 marble 表面流动感。
- 简单 refract() 加二次 raymarch 就能做出“透明外壳包裹内部物”的效果。

练习方向：
- 先只实现外层 `map()`：噪声扰动球体加 `smin` 融合凸起，关闭内部 `map2` 和折射。输出深度、法线和距离场切片，确认外壳轮廓本身已经像柔软 marble blob。
- 再实现内部 `map2()` 小球/附着结构，并用普通相机 ray 直接预览内部世界。这个阶段不要折射，先确认内部物体位置、尺度和颜色可以独立成立。
- 命中外壳后用 `refract(rd, normal, 0.85)` 发二次 ray，调试折射方向、内部命中点和未命中路径。把外壳命中点、折射 ray 和内部命中距离画成颜色，有助于理解“透明物体里看到的东西”来自第二次求交。
- 分别打开 rim、AO、软阴影、扰动法线和暗角，每次只恢复一层。记录外壳视觉、内部内容、接触阴影和镜头包装如何分工，避免把玻璃质感全部归因给 `refract`。
- 加一个 Beer-Lambert 厚度吸收实验：根据外壳内走过的距离让颜色变深，比较一次折射教学版和更接近玻璃体积的版本。练习中明确说明仍然没有焦散和多次反弹。
- 做折射率扫描。比较 0.7、0.85、1.0、1.2 一组值下内部物体偏移和边缘扭曲，记录什么时候像玻璃弹珠，什么时候只是透明贴片。折射率只改变 ray 方向，不会自动带来完整玻璃物理。
- 做一次参数对照：改变外壳噪声强度、内部小球位置、`smin` 平滑半径、rim 强度和 AO 强度。总结哪些参数影响形体，哪些影响折射可见性，哪些只影响最终观感。
- 写清边界：它是一层外壳 SDF + 一次折射 + 内部 SDF 二次 raymarch，不包含多次反射、焦散、真实吸收或能量守恒。教学定位应放在透明材质入门到中级。

### 学习拆解与前端展示补充

- 学习入口应是“透明外壳与内部 SDF 分离”。这篇非常适合教初学者：外壳负责轮廓、法线和折射入口，内部结构负责被折射后看到的内容。
- 前端应提供射线路径图：相机 ray 命中外壳、计算 normal、`refract` 生成内部 ray、二次 raymarch 命中 `map2`、再合成 rim/AO/shadow。路径图比只看最终玻璃球更关键。
- 调试图建议包括外层 `map` distance、内部 `map2` distance、外壳 normal、折射方向、内部命中距离、rim、AO、软阴影、暗角和最终合成。还应提供无内部物体/无折射/无噪声外壳对照。
- 可交互参数建议包括外壳噪声、`smin` 平滑、内部小球位置、折射率、rim 强度、AO、shadow、背景和 Beer-Lambert 扩展。折射率扫描应显示内部内容偏移，而不是只给数字滑块。
- 前端展示建议：详情页做“外壳 SDF / 内部 SDF / 折射路径”三栏，点击主图时显示该像素的外壳命中点和内部二次命中点，强调它不是 alpha 混合透明球。

## 其他信息

### 可复用技巧

- 外壳和内部物体分成 `map()` / `map2()` 两套 SDF，能清楚表达折射后的二次命中。
- `smin()` 适合把球体融合成有机形体，避免硬边拼接。
- 扰动法线不必改变真实几何，也能增加 marble 表面流动感。
- 简单 `refract()` 加二次 raymarch 就能做出“透明外壳包裹内部物”的效果。

### 局限

- 折射只做一次，没有完整多次内部反弹或介质吸收。
- 噪声直接加在距离值上，形体会有艺术化抖动，不是物理精确玻璃。
- 地面阴影和 AO 都是近似，适合学习，不适合直接当真实渲染基准。

### 二次复查记录

这条应和 `Cloudy crystal`、`Crystal Drops` 一起放在透明材质专题，但它的教学重点更简单：外壳 SDF 和内部 SDF 分开管理。`map` 定义被噪声扰动的外层 marble blob，并用 `smin` 融合两个小凸起；`map2` 定义折射后能看到的内部小球与附着结构。命中外壳后，`renderColor` 用外壳法线调用 `refract(rd, normal, 0.85)`，再把折射射线交给 `renderRayMarch2` 进入内部世界。

这种结构非常适合教“透明物体里面到底怎么放东西”。很多初学者会把玻璃材质理解成一个 alpha 混合球，但这里展示的是：外壳负责轮廓、法线、rim、阴影和 AO；内部结构负责折射后的可见内容；两者可以是完全不同的距离场。外层的扰动法线和噪声让 marble 不像标准球，内部小球则让折射方向变化变得可见。

它的边界也清楚：折射只做一次，没有真实多次反弹、吸收、焦散或能量守恒；噪声直接扰动距离场会产生艺术化形变。作为教学样本，它比复杂晶体更易读，适合安排在“第一次做透明外壳包内部物体”的章节，再引出 Beer-Lambert、Fresnel 和多次折射等高级内容。

### 质量审计记录

审计结论：这是透明 marble blob 的外壳 SDF 与内部 SDF 分离教学案例，源码没有明确统一许可证。它应放在透明材质专题的入门到中级位置，位于复杂晶体/液滴多 pass 案例之前。

教学拆解应围绕 `map/map2`：`map` 定义被噪声扰动并 smooth union 的外层 marble blob，负责轮廓、法线、rim、AO 和阴影；命中外壳后用 `refract(rd, normal, 0.85)` 生成内部 ray，交给 `renderRayMarch2` 查询 `map2` 中的小球/附着物。这样把“透明外壳”和“内部可见内容”拆成两个可替换距离场。

质量边界：只有一次折射，无多次反弹、吸收、焦散或能量守恒；噪声直接扰动距离场偏艺术化。手册中应将它作为“第一次做透明外壳包内部物体”的练习。
