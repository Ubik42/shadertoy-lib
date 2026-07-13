# Truchet Tentacles

```yaml
id: ldfGWn
name: Truchet Tentacles
author: WAHa_06x36
source_url: https://www.shadertoy.com/view/ldfGWn
local_folder: assets/love-top-1000/000207-ldfGWn-Truchet_Tentacles
render_sample: artifacts/render-samples/ldfGWn-Truchet_Tentacles.png
deep_status: reviewed_visual_and_code
```

## 简介

一个 3D Truchet 管道场景。shader 把二维 Truchet 弧推广到立方体单元中的三向管线，并用随机翻转/交换让单元格连续变化；raymarch 命中后叠加 AO、视线高光、空间渐变色和 cubemap 反射，形成闪亮的触手迷宫。

## 视觉理解

截图是密集交错的光滑管道/触手，灰白、黄绿、青蓝、紫色金属管在空间中互相穿插，表面有环境反射，深处形成多个圆形隧道孔。整体像 3D 版 Truchet tiling 被做成阳极氧化铝管线。

## 代码理解与教学拆解

### 当前代码阅读

这是单 Image pass SDF raymarch，并带 VR 入口。`truchetarc` 在单元格里定义一个超椭圆截面的四分之一圆弧管，`truchetcell` 把三个方向的弧组合成一个 3D Truchet cell。`distfunc` 对世界坐标取 `fract/floor`，用 cell id 的随机值在 8 种翻转/交换方式中选择一种，使相邻格子中管道方向随机变化。

raymarch 最多 64 步，命中后用有限差分 `gradient` 算 normal。AO 近似来自迭代步数，正对视线的高光来自 `pow(dot(normal,-ray_dir),2)`，管体颜色由 `cos(ray_pos/2)` 给出空间渐变，再用 cubemap 对反射方向采样，叠加少量环境光。相机沿着正弦路径穿过这个 3D tiling。

### 教学拆解建议

- 标签建议：3D Truchet、superquadric 管道、随机 cell 朝向、cubemap 反射、VR 入口、轻量 SDF。
- 教学中应把它和复杂装饰版 Truchet 区分，作为最小可理解版本。
- 可加入练习：替换 8 种朝向或调整 `SuperQuadPower` 观察管道截面变化。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：2D 形状函数、mask 与抗锯齿、反射、折射、Fresnel 与玻璃/水/晶体。难度 4，定位：核心样本。

学习说明：

一个 3D Truchet 管道场景。shader 把二维 Truchet 弧推广到立方体单元中的三向管线，并用随机翻转/交换让单元格连续变化；raymarch 命中后叠加 AO、视线高光、空间渐变色和 cubemap 反射，形成闪亮的触手迷宫。

学习要点：
- 2D Truchet 的核心是“单元内连接规则”，推广到 3D 时可以让三组弧在 xyz 方向互换。
- 用 8 种坐标翻转/交换选择随机 cell orientation，是保持结构多样性的简单方法。
- 金属管线场景只需少量 cubemap 反射，就能明显增加材质感。

练习方向：
- 第一阶段从 2D Truchet 开始。先在平面单元格里画四分之一圆弧，明确“单元内连接规则”这个概念，再把它挤成管状距离场。这样可以让 3D 版本的连接逻辑不显得突然。
- 第二阶段实现单位 cell 弧管。从 `truchetarc` 类似的四分之一弧开始，只显示一根弧，调 `Thickness` 和 `SuperQuadPower`，比较圆管、软胶管和硬朗方管截面的差别。把截面距离场单独画出来。
- 第三阶段组合三向管线。用 cell 内三组方向互换的弧构成一个 3D Truchet 单元，用不同颜色标出 x/y/z 三组管线，并检查每条弧连接到哪两个 cell 面。这个阶段要建立“局部连接必须和邻格边界兼容”的意识。
- 第四阶段加入空间重复与随机朝向。对世界坐标取 `floor/fract` 得 cell id 与局部坐标，再用 hash 在 8 种翻转/交换中选择朝向。写一张邻接调试图，观察相邻 cell 是否连续、是否出现断管或错误交叉。
- 第五阶段完成灰模 raymarch。用固定步数 raymarch 和有限差分法线输出灰模、步数、法线、最近弧 id、cell id 和失败像素。确认距离场稳定后再进入材质，不要用反射掩盖几何问题。
- 第六阶段加入轻量材质。按迭代次数 AO、视线高光、位置余弦色、cubemap 反射和背景雾的顺序打开，观察管道迷宫从几何结构变成闪亮触手空间。这里的“触手感”主要来自反射和弯曲管线，不是软体模拟。
- 第七阶段和复杂 Truchet 案例对照。把本例作为最小结构，再对比有外壳、内发光管、孔洞、更多装饰和更复杂材质的案例。学习者可以清楚知道哪些是 Truchet 本体，哪些是美术包装。
- 第八阶段做变体练习。改变随机朝向分布、管道厚度、截面指数、cell 尺寸、颜色映射和反射强度，做出机械管线、海底触手、科幻迷宫和抽象壁纸四种版本。

### 学习拆解与前端展示补充

- 增加 2D-to-3D Truchet progression。先显示平面四分之一弧，再显示管状弧、单位立方 cell 三向管线和空间重复迷宫。
- 做 cell-orientation inspector。展示 cell id、hash、8 种翻转/交换朝向、局部坐标、相邻 cell 接缝和断管/交叉风险。
- 建 superquadric-section lab。扫描 `SuperQuadPower` 与 `Thickness`，对比圆管、软胶管、硬朗方管和截面距离场。
- 做 lightweight-material split。分层输出 raymarch steps/AO、finite-difference normal、位置余弦色、视线高光、cubemap 反射和最终金属管感。
- 前端展示建议：提供 unit-cell diagram、orientation selector、cell-boundary continuity overlay、section-shape controls、cubemap dependency badge、VR-entry badge 和“最小 3D Truchet 管线迷宫非生物触手/真实管道系统”提示。

## 其他信息

### 可复用技巧

- 2D Truchet 的核心是“单元内连接规则”，推广到 3D 时可以让三组弧在 xyz 方向互换。
- 用 8 种坐标翻转/交换选择随机 cell orientation，是保持结构多样性的简单方法。
- 金属管线场景只需少量 cubemap 反射，就能明显增加材质感。

### 局限

- 依赖 cubemap 资源；未见明确授权条款，先作为个人理解和技术索引资料保留。
- SDF cell 随机连接并不保证从所有视角都没有视觉穿插。

### 二次复查记录

这条应放在“3D Truchet 入门 / 简洁管线迷宫”的教学位置。它用很少代码说明 3D Truchet 的本质：在单位立方体内放三条四分之一弧管，让它们连接不同面，再通过 cell id 随机翻转或交换局部坐标。`distfunc` 的 8 种分支并不是 8 种新几何，而是同一个 `truchetcell` 的坐标重排。

`truchetarc` 使用 superquadric 风格的截面：`pow(pow(abs(r-.5), SuperQuadPower)+pow(abs(z-.5), SuperQuadPower), 1/p)-Thickness`。这让管道截面比普通圆管更像光滑方形/胶囊管，视觉上有“阳极氧化金属管”的硬朗感。命中后的 AO 直接来自 raymarch 迭代次数，颜色来自位置余弦，反射只采一次 cubemap，因此它是轻量 3D Truchet，而不是复杂材质系统。

教学中可用它解释 2D Truchet 到 3D 的第一步：局部连接规则、随机朝向、重复空间和简单材质。后面的 `Dual 3D Truchet Tiles` 则可作为进阶，展示如何给同一框架加装饰、内管、band、glow 和优化筛选。

### 质量审计记录

审计结论：这篇应归入 minimal 3D Truchet tube field / superquadric pipe SDF / cubemap-lit tiling maze。它是理解 3D Truchet 的轻量入口，不是复杂触手生物或真实管线系统。

教学手册中建议把局部规则讲清：`truchetarc` 在 cell 内定义四分之一弧管，截面用 `SuperQuadPower=8` 的 superquadric 距离，比圆管更硬朗；`truchetcell` 组合三条方向互换的弧；`distfunc` 对世界坐标取 `fract/floor`，用 cell hash 在 8 种翻转/交换中选一种朝向。命中后只用有限差分 `gradient`、迭代次数 AO、视线高光、位置余弦色和一次 cubemap 反射，就得到闪亮管道迷宫。

质量边界：源码未见明确许可证，依赖 cubemap。学习书中应把它作为 3D Truchet 最小结构案例，和装饰更重的 Dual 3D Truchet Tiles、真实管线建模、软体触手分开。
