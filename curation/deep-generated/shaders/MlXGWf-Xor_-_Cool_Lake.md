# Xor - Cool Lake

```yaml
id: MlXGWf
name: Xor - Cool Lake
author: Xor
source_url: https://www.shadertoy.com/view/MlXGWf
local_folder: assets/love-top-1000/000137-MlXGWf-Xor_-_Cool_Lake
thumbnail: assets/love-top-1000/000137-MlXGWf-Xor_-_Cool_Lake/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_cool_lake_refraction
draft_source: curation/generated/shaders/MlXGWf-Xor_-_Cool_Lake.md
```

## 视觉判断

画面是低视角贴近湖面的反射/折射实验：近处水面有波纹和白色日光高光，远处天空和云层被水面法线扭曲。它不像完整湖岸场景，更像把相机放在水面附近观察 procedural water surface。

原始标签包括：3d, refraction, reflections。原始描述说明作者尝试水面场景，鼠标可以环顾视角；2015-03-06 更新中平滑了水面并修复拉伸岩石。

## 代码理解

这是单 Image pass，`iChannel0` 是重复采样的地面/岩石纹理：`_media/media/a/52d2a8f514c4fd2d9866587f4d7b2a5bfa1a11a0e772077d7682deb8b3b517e5.jpg`。`doCamera()` 把相机固定在 `vec3(0, .5, 0)`，用 `iMouse` 控制朝向。

`doModel(pos)` 是水面高度场距离：它对 `pos.xz` 做时间平移和噪声扰动，再叠加多频 noise 得到 `height`，返回 `p.y - height`。`calcIntersection()` 对这个高度场做最多 90 步 raymarch，`calcNormal()` 用四面体差分求水面法线。

`doBackground(dir)` 同时负责天空和水下/地面采样。天空由方向、sun dot 和多层 noise 云生成；当视线接近地面方向时，用 `texture(iChannel0, dir.xz / dir.y)` 采样纹理作为底部环境。`doMaterial(rd, nor)` 用 `reflect()` 和 `refract()` 分别采样背景，再按反射亮度混合，形成水面反射和折射。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture `_media/media/a/52d2a8f514c4fd2d9866587f4d7b2a5bfa1a11a0e772077d7682deb8b3b517e5.jpg` | - |

## 重写简介

一个短小的水面折射/反射参考。它把水面建成单一高度场 SDF，背景函数同时提供天空、云和底部纹理，再通过反射/折射方向复用同一背景采样。

## 可复用技巧

- `doBackground()` 同时服务天空、地面和水材质，可减少环境逻辑重复。
- 对水面高度场做 raymarch，再用差分 normal 控制反射/折射，是低成本水体方案。
- 反射强度可先用反射采样亮度控制，快速获得高光主导的水面感。
- 鼠标只控制相机方向，适合作为可环顾但场景固定的水面 demo。

## 局限

- 场景没有真实岸线几何，底部主要来自纹理投影。
- 折射率、菲涅尔和吸收都很简化，不是物理水体。
- 水面高度完全由 2D noise 生成，没有方向性浪谱或风场。

## 二次复查记录

这个条目应放在 Seascape 一类完整海面之前，作为“水面高度场 + 环境复用”的短案例。它没有复杂浪谱、岸线或船体，只保留水 shader 的最小骨架：一个高度场、一个法线、一个背景函数、一次反射和一次折射。

`doBackground()` 的复用很适合教学。天空、云层、地面纹理都从同一个方向函数里取；水面材质只需要把 `rd` 变成 `reflect(rd,nor)` 或 `refract(rd,nor,0.8)`，就能得到反射/折射两套环境采样。这比一上来讲多 pass cubemap 更直接，也能解释为什么水材质常常先依赖“环境函数”是否可信。

它的独特亮点是低视角。相机贴近水面时，微小法线变化会强烈扭曲天空和底部纹理，视觉上比俯视水面更敏感。手册里可以把它作为“水体先学反射折射，再学大规模海浪”的起点；后续再与 Seascape、Rough Seas 对比，说明高度场水、海面频谱和完整天空光照之间的差异。

## 后续复查重点

- 与 water reflection/refraction、heightfield water 和 mouse-camera 条目建立交叉引用。
- 前端主题补充 `water-heightfield`, `reflection-refraction`, `texture-ground`。
- 后续可和 Seascape、Rough Seas 等更完整海面条目对照。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/MlXGWf-Xor_-_Cool_Lake.md`
- Local folder: `assets/love-top-1000/000137-MlXGWf-Xor_-_Cool_Lake`
- Thumbnail: `assets/love-top-1000/000137-MlXGWf-Xor_-_Cool_Lake/thumbnail.jpg`

## 质量审计记录

审计结论：这是短小的水面高度场反射/折射 demo，源码没有明确统一许可证且依赖一张地面纹理。它应放在 natural.water-ocean / water reflection-refraction basics 节点，作为完整海面 shader 之前的入门案例。

教学拆解应围绕最小水材质骨架：`doModel` 用 2D noise 生成水面高度场，`calcIntersection` raymarch 命中水面，`calcNormal` 由差分得到法线；`doBackground` 同时提供天空、云和底部纹理，`doMaterial` 只需用 `reflect` 与 `refract` 改变采样方向即可得到反射和折射。低视角让小法线扰动产生明显的环境扭曲。

质量边界：没有真实岸线几何、Fresnel、吸收、体积深度或风向浪谱，底部主要是方向投影纹理。手册中应把它作为“环境函数复用 + 水面法线”的基础课，再进入 Seascape 等完整海面。
