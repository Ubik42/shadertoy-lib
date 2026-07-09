# Physically-based SDF

```yaml
id: XlKSDR
name: Physically-based SDF
author: romainguy
source_url: https://www.shadertoy.com/view/XlKSDR
local_folder: assets/love-top-1000/000217-XlKSDR-Physically-based_SDF
render_sample: artifacts/render-samples/XlKSDR-Physically-based_SDF.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是棋盘地面上的红褐色高光球体，地面有软阴影、反射斑和薄雾。几何很简单，但材质和光照写得像 PBR 教材：它用最少的 SDF 场景展示一整套物理着色管线。

## 代码理解

`scene` 只包含 plane 和 sphere，`traceRay` 做 sphere tracing，`normal` 用差分估算法线，`shadow` 做软阴影。真正的重点是 BRDF：`D_GGX`、`V_SmithGGXCorrelated`、`F_Schlick` 组成 Cook-Torrance specular；`Fd_Burley` 是 Disney/Burley diffuse；`Irradiance_SphericalHarmonics` 提供 SH 间接光；`PrefilteredDFG_Karis` 是移动端常用的 DFG 近似。

`render` 根据 material id 给地面和球不同 baseColor/roughness/metallic，再计算 direct light、indirect diffuse、近似反射、ACES tone mapping、sRGB output 和指数距离雾。它是非常紧凑的“从 SDF 几何到 PBR 输出”的参考实现。

## 重写简介

一个极简 SDF 场景上的 PBR 管线示例。shader 用球和地面验证 GGX、Smith visibility、Schlick Fresnel、Burley diffuse、spherical harmonics 间接光、Karis DFG、ACES tone mapping 和雾效。

## 可复用技巧

- 复杂 PBR 可以先在最简单的 sphere/plane 场景里验证，不必一开始做复杂模型。
- BRDF 函数应拆成 D、V、F、diffuse、indirect、tone map，方便替换和调参。
- 对 AI 学习而言，这是“材质方程结构”比“画面图案”更重要的条目。

## 局限

- 未见明确授权条款，先作为个人理解和技术索引资料保留。
- 只有单 image pass，缺少真实环境贴图，间接光主要来自解析近似。

## 二次复查记录

这条是“PBR 方程结构教学”的好入口。画面里只有球和棋盘地面，几何复杂度被刻意压低，目的是让读者把注意力放在 BRDF 组成：GGX 法线分布、Smith correlated visibility、Schlick Fresnel、Burley diffuse、球谐环境漫反射、Karis DFG 近似、ACES tone mapping 和 sRGB 输出。它适合用来解释从 SDF 命中点到最终颜色的完整管线。

需要补充一个容易误读的点：源码变量里虽然有 `metallic`，注释也提到 metallic objects，但当前分支里 `metallic` 基本保持为 0，红色球更像粗糙介质材质上的强高光示例，而不是完整金属案例。教学时应把它看成“PBR 框架骨架”，不要把画面本身当作复杂金属材质验证。

它和很多 Shadertoy 风景类 shader 的差别在于：这里每个函数都对应现代实时渲染里的明确概念。学习手册里可以把它作为术语索引中心，让后续的车漆、水面、皮肤、石头等材质案例都回连到 D/V/F、diffuse、IBL、tone mapping 这些基础模块。

## 后续复查重点

- 标签建议：PBR、SDF、GGX、Smith visibility、Schlick Fresnel、Burley diffuse、Karis DFG、ACES。
- 教学中应保留“场景简单但管线完整”的定位。
- 可补一个对照练习：把 roughness/metallic/baseColor 分别改动，观察 direct 与 indirect 项的变化。

## 质量审计记录

审计结论：这篇应归入 compact PBR BRDF skeleton / SDF sphere-plane validation / realtime shading terminology index。它不是复杂材质作品，而是用极简 SDF 场景承载完整 PBR 方程链。

教学手册中建议按函数对照现代实时渲染术语：`D_GGX` 是法线分布，`V_SmithGGXCorrelated` 是可见性/几何项，`F_Schlick` 是 Fresnel，`Fd_Burley` 是 Disney diffuse，`Irradiance_SphericalHarmonics` 给间接漫反射，`PrefilteredDFG_Karis` 近似 DFG，最后接 ACES tone mapping、sRGB 和雾。`traceRay`、`normal`、`shadow` 只是把 sphere/plane 的 SDF 命中点送进这套管线。

质量边界：源码未见明确许可证；当前画面里 `metallic` 基本不是复杂金属验证。教学书应强调“管线骨架完整、场景刻意简单”，并把它和 IBL/PBR 材质实验区分开。
