# Single Scattering

```yaml
id: ltj3zW
name: Single Scattering
author: koiava
source_url: https://www.shadertoy.com/view/ltj3zW
local_folder: assets/love-top-1000/000149-ltj3zW-Single_Scattering
thumbnail: assets/love-top-1000/000149-ltj3zW-Single_Scattering/thumbnail.jpg
render_sample: artifacts/render-samples/ltj3zW-Single_Scattering.png
deep_status: reviewed_visual_and_code
draft_source: curation/generated/shaders/ltj3zW-Single_Scattering.md
```

## 视觉判断

本地截图显示一个均匀雾介质中的简单场景：地面、中心球体、两个发光球形光源，整体带明显景深和颗粒噪声。黄色光和蓝白光在雾中形成可见散射，球体和地面材质比较朴素。它不是一般烟雾粒子，而是单次散射采样技术展示。

该条目应归入 volumetric-clouds、lighting-materials、path-tracing、postprocessing 和 texture-media。重点是 equiangular sampling、球形光源直接采样、均匀介质单次散射、DoF 和 motion blur。

## 代码理解

单 Image pass，使用两张 texture 作为地面和球体材质。`PIXEL_SAMPLES` 默认为 8，每个像素循环多次，随机更新 camera、场景和采样点，从而同时模拟抗锯齿、景深和运动模糊。

场景由两个 sphere light、一个普通球体和一个 ground plane 组成。`raySceneIntersection` 负责求光源、球和地面的最近交点。表面着色通过 `calcLightOnSurface` 完成：对每个球形光源做 solid angle 采样，再用 `evalBRDF` 中的 Torrance-Sparrow / GGX 风格项计算直接光。

体积部分在 `Radiance` 内完成。对每个球形光源，`sampleEquiAngular` 根据 ray 和 light position 选择一个更适合点光/小球光附近散射的采样距离，随后在该粒子点调用 `calcLightOnParticle`，乘以 `VOLUME_SCAATTERING / particlePdf` 加入结果。它没有做多次散射或真实参与介质积分，而是示范单次散射估计。

## 重写简介

Single Scattering 是一个均匀介质单次散射教学 shader。它在一个含球体、地面和两个球形光源的场景中，用 equiangular sampling 估计沿视线的体积散射，同时对表面做直接光 BRDF 采样，并通过多样本累积实现景深和运动模糊。适合学习体积采样和小光源附近的散射降噪思路。

## 可复用技巧

- 对点光/小球光附近的体积散射，equiangular sampling 往往比均匀距离采样更有效。
- 表面光照和体积散射可以在同一个 `Radiance` 函数里分开估计后相加。
- 用每像素多 sample 同时承担 AA、DoF、motion blur 和随机采样。
- 球形光源直接按 solid angle 采样，可减少小光源噪点。
- 体积 demo 可以先从 homogeneous media 开始，再扩展到密度场。

## 局限

- 只有单次散射，没有多次散射、吸收颜色或空间变化密度。
- 采样噪声明显，提高质量需要增加 `PIXEL_SAMPLES`。
- 代码偏渲染方程教学，不是通用生产体积雾框架。
- 源码未明确许可标记，作为改写参考时应保留来源并避免直接复制完整实现。

## 复核证据

- 本地截图：`artifacts/render-samples/ltj3zW-Single_Scattering.png`
- 本地源码：`assets/love-top-1000/000149-ltj3zW-Single_Scattering/image.glsl`
- 输入资源：`texture` x2，本地预览可加载。
