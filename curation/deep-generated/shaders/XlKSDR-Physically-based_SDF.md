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
