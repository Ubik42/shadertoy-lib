# Goo

```yaml
id: lllBDM
name: Goo
author: noby
source_url: https://www.shadertoy.com/view/lllBDM
local_folder: assets/love-top-1000/000551-lllBDM-Goo
thumbnail: assets/love-top-1000/000551-lllBDM-Goo/thumbnail.jpg
render_sample: artifacts/render-samples/lllBDM-Goo.png
deep_status: reviewed_visual_and_code_goo_sss_material
```

## 简介

一个半透明黏液材质 shader。它用噪声 SDF raymarch 出软体形状，再结合 GGX 高光、次表面散射估计、后期模糊、色差和 filmic Reinhard tone mapping，得到柔软、透亮、浅绿色的 goo/slime 质感。适合学习 SSS 风格材质和软体 SDF 着色。

## 视觉理解

本地截图可信。画面是浅绿色半透明黏液团，表面有光滑起伏、边缘薄透和强烈柔焦背景，看起来像果冻/软胶材质。

## 代码理解与教学拆解

### 当前代码阅读

三段结构：Buffer A 渲染主体，Buffer B 做小型模糊/后期，Image 做色调映射和色差采样。Buffer A 的 `map` 用噪声距离场定义黏液形状；`intersect` 做 raymarch；`normal` 差分法线；`ggx` 提供高光；`subsurface` 沿视线/法线采样距离场，估计半透明内部透光；`shade` 合成漫反射、GGX 高光和次表面散射。

Image pass 的 `ca` 对 RGB 做轻微不同偏移，形成镜头色差；`filmic_reinhard` 压缩亮度，让高光不爆。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 半透明、次表面散射与有机材质。辅助关联：SDF 基元、布尔组合与 Raymarching、Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：核心样本。

学习说明：

一个半透明黏液材质 shader。它用噪声 SDF raymarch 出软体形状，再结合 GGX 高光、次表面散射估计、后期模糊、色差和 filmic Reinhard tone mapping，得到柔软、透亮、浅绿色的 goo/slime 质感。适合学习 SSS 风格材质和软体 SDF 着色。

学习要点：
- Goo 的主体是噪声 SDF 软体，不是真实流体；形状靠距离场扰动，材质靠 SSS、高光和后期成立。
- GGX 高光负责湿滑表面，次表面散射估计负责半透明透光，两者叠加才像果冻/黏液。
- Cheap SSS 可以沿内部方向多次采样距离场，估算光在软体内部穿过的厚度和透亮感。
- Buffer B 的模糊/柔化和 Image pass 的色差会显著强化镜头感；关闭后会更像普通塑料 SDF。
- Filmic Reinhard tone mapping 用来压住高光，避免半透明高亮区域直接爆白。

练习方向：
- 第一阶段写噪声扰动的 SDF 软体，只用漫反射、法线色和深度输出观察形状。确认 `map()` 的噪声边界能产生柔软起伏，不要把几何问题误判成材质问题。
- 第二阶段把噪声形变参数拆开：主体半径、低频鼓包、高频边缘、动画速度和表面平滑度。保存四组形态，观察软体、泡泡、果冻块和普通球体的差别。
- 第三阶段加入 GGX 高光，分别调 roughness、specular 强度和法线扰动尺度，先把表面做出湿滑反射。记录普通塑料高光和黏液湿滑高光的区别，尤其是高光宽度、边缘亮度和表面粗糙感。
- 第四阶段实现简化 subsurface：沿视线或法线内侧方向多次采样距离场，估算内部厚度或透光强度，再与浅绿色漫反射混合。单独输出 SSS mask，确认半透明感来自内部采样。
- 第五阶段做材质层开关：关闭 SSS、关闭 GGX、关闭法线扰动、关闭环境反射，分别保存结果。这个对照能说明“软、透、滑”分别由不同层承担。
- 第六阶段分别关闭 Buffer B 模糊、Image 色差和 filmic Reinhard tone mapping，理解柔焦镜头感、色散和高光压缩的作用。后期能显著强化黏液感，但不是 SDF 本体能力。
- 第七阶段用同一形体调出皮肤、蜡、果冻、绿色黏液四套参数，建立半透明有机材质差异表：颜色吸收、SSS 半径、高光粗糙度、透明边缘和后期强度各怎么变化。
- 第八阶段写边界说明：它没有真实流体动力学、体积折射或碰撞融合；适合学习“软、透、滑”的 SDF 材质组合，不适合作为流体模拟案例。

### 学习拆解与前端展示补充

- 学习入口应是“软、透、滑三层材质组合”。这篇不是流体模拟，形状来自噪声 SDF；黏液感由软体轮廓、GGX 湿滑高光、cheap SSS 透光和后期柔焦/色差共同完成。
- 前端应提供材质层开关：SDF 形体、normal、漫反射、GGX、subsurface mask、Buffer B blur、Image 色差、filmic Reinhard。逐层关闭后，用户能看到黏液读感分别丢失哪一块。
- 调试图建议包括噪声扰动前后距离场、法线、roughness/specular、高光项、SSS 采样厚度、边缘透光、模糊前后、色差偏移和 tone mapping 前后亮度。
- 可交互参数建议包括噪声低频/高频、半径、GGX roughness、specular 强度、SSS 半径、SSS 颜色、blur 强度、chromatic aberration、tone mapping 曝光和材质 preset。preset 可包括果冻、蜡、皮肤、绿色黏液。
- 前端展示建议：详情页做“黏液材质分层实验台”，左侧最终图，右侧按 geometry/material/post 三组开关；点击 SSS 时显示内部采样路线和厚度估计，强调它是经验近似。

## 其他信息

### 可复用技巧

- SDF 软体材质可以用噪声扰动体积边界。
- 次表面散射可通过沿内部方向多次采样距离场近似。
- 后期色差和柔焦能强化黏液/镜头感。
- Filmic tone mapping 对高光材质很重要。

### 局限

- 没有真实流体动态，形状主要来自程序噪声。
- SSS 是经验近似，不是物理路径追踪。
- 视觉强依赖单一材质和浅绿色配色。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 Top 200 深读、复杂技术和 多 pass 反馈；需要把材质主体与后期链路拆开，避免只标成 slime 图片。
- Pass / 状态结构：Buffer A 是 SDF goo 主体渲染；Buffer B 读取 Buffer A 做边缘/模糊类后期；Image 读取 Buffer B，做 RGB 色差采样 `ca()`、亮度压缩和 `filmic_reinhard` tonemap。
- 核心算法：Buffer A 的 `map()` 用噪声距离场形成软体轮廓，`intersect()` 做 raymarch，`normal()` 差分法线，`ggx()` 提供高光，`subsurface()` 沿内部方向多次采样距离场估计半透明透光，`shade()` 合成浅绿色漫反射、specular 和 SSS。
- 资源判断：没有模型、贴图、视频、musicstream、sound、volume 或 keyboard；视觉完全来自程序 SDF 与后期 buffer。
- 当前预览状态：静态截图能代表默认视觉；但后期链路依赖 Buffer A/B 顺序，直接单独渲 Image pass 会丢主体。
- 知识库用途：适合作为“cheap SSS goo material”“SDF 软体边界噪声”“GGX + subsurface 混合”“色差/filmic tone 后期”的材质案例。

### 质量审计记录

- 审计日期：2026-07-08
- 审计结论：本条目已完成视觉、源码与教学质量审计，可作为“半透明黏液/凝胶材质 + cheap SSS + 后期镜头感”的核心案例进入教学手册。
- 视觉定位：主分类应优先归入液体/黏液/凝胶。SSS 是它的技术实现和材质亮点，不应把视觉主体误分到皮肤/蜡质。
- 技术定位：Buffer A 是主体 SDF raymarch 和材质；Buffer B 做小型模糊/柔化；Image 用 `ca()` 做色差采样，再用 `filmic_reinhard` 做亮度压缩。
- 学习边界：它没有真实流体模拟，形状来自噪声 SDF 和镜头构图；适合学习“看起来软、透、滑”的材质组合，不适合作为流体动力学案例。
- 练习建议：关闭 Buffer B 看主体边界；减弱 `subsurface()` 看黏液从透亮变成普通塑料；关闭 `ca()` 对比色差对镜头感的影响。
