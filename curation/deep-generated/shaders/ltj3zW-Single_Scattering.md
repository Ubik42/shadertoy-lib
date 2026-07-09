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

## 二次复查记录

这篇适合作为体积渲染学习中的“单次散射基线”。它比雾效后处理更接近渲染方程，因为它真的沿相机 ray 选择介质中的粒子采样点并估计光照；但它又比 `Photoreal Clouds` 简单很多，因为介质是均匀的，没有空间密度场，也没有多次散射。手册里应把它放在复杂云体之前，让学习者先把表面直接光、球形光源采样和视线体积采样分清。

场景结构非常干净：两个小球形光源、一个普通球、一个 ground plane。`raySceneIntersection()` 找最近的光源/球/地面命中，`calcLightOnSurface()` 对每个球形光源按 solid angle 采样方向，再用 `evalBRDF()` 里的 Torrance-Sparrow/GGX 风格项计算表面直接光。这里表面部分没有递归 bounce，重点是让小光源采样和 BRDF 计算可控。

体积部分集中在 `Radiance()`。代码先求出相机 ray 与场景的最近交点距离 `dist`，再对每个光源调用 `sampleEquiAngular(ray, dist, Xi, lightPos, particleDist, particlePdf)`，选择一个沿视线的粒子位置。Equiangular sampling 的意义在于：对点光/小球光附近的散射，均匀距离采样很容易错过靠近光源的高贡献区域，而 equiangular 会按 ray 到 light 的角度范围分布样本，降低小光源体积散射噪声。粒子点再调用 `calcLightOnParticle()` 估计到球形光源的可见直接光，乘以 `VOLUME_SCAATTERING / particlePdf` 加入结果。

`PIXEL_SAMPLES=8` 同时承担抗锯齿、景深、运动模糊和随机积分。`updateCamera()` 和 `updateScene()` 在一个 frame 的小时间区间内抖动相机/物体，`genRay()` 用 lens radius 做 DoF，最后多样本平均并 gamma。它的独特亮点是把一套小型路径采样框架压在单 Image pass 内，便于对照公式读源码；局限是介质没有吸收颜色、密度变化和多次散射，所以只能作为“看懂单次散射估计”的起点，而不是完整体积雾或云渲染方案。

## 质量审计记录

审计结论：这是均匀介质单次散射与 equiangular sampling 教学样本，源码没有明确统一许可证。它应放在复杂云体和体积雾之前，用来建立表面直接光、球形光源采样和视线介质采样的基础。

教学拆解应分两条积分路径：表面命中由 `raySceneIntersection` 和 `calcLightOnSurface` 处理，球形光源按 solid angle 采样；体积部分在 `Radiance` 中对每个光源调用 `sampleEquiAngular`，沿相机 ray 选择粒子点，再用 `calcLightOnParticle` 估计到光源的单次散射贡献。

质量边界：介质均匀，无多次散射、吸收颜色或密度场；噪声明显，`PIXEL_SAMPLES` 同时承担 AA、DoF、motion blur 和积分。手册中应把它作为体积渲染入门基线。
