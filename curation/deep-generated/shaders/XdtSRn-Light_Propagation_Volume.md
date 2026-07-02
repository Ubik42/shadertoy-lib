# Light Propagation Volume

```yaml
id: XdtSRn
name: Light Propagation Volume
author: paniq
source_url: https://www.shadertoy.com/view/XdtSRn
local_folder: assets/love-top-1000/000184-XdtSRn-Light_Propagation_Volume
render_sample: artifacts/render-samples/XdtSRn-Light_Propagation_Volume.png
deep_status: reviewed_code_preview_limited
```

## 视觉判断

本地截图是黑屏，不能代表原作。这个 shader 需要多个 buffer 在 32^3 体素 LPV 中逐帧传播球谐光照，自动 renderer 如果没有正确保持多 pass 历史或纹理打包尺寸，就容易得到空结果。

源码与描述确认它实现的是参考 CryEngine 3 Light Propagation Volumes 的 diffuse GI：带遮蔽和无限反弹近似，使用单个 32^3 light propagation volume。

## 代码理解

Common 是核心基础设施：定义 `lpvsizei = ivec3(32)`，提供 2D/3D fragment coordinate pack/unpack、SDF 场景 `doModel`、材质 `doMaterial`、球谐投影 `sh_project` / `sh_dot` / `shade_probe`，以及 ACES tonemap。

Buffer A 把 SDF 场景采样进 geometry volume，存储投影后的法线/遮蔽系数。Buffer B 存储 albedo volume，供反弹使用。Buffer C 是迭代传播 pass：按 RGB channel 分开写 LPV 的 SH 系数，读取上一帧 LPV、geometry volume 和 albedo volume，`sample_neighbors` 从六个方向邻居收集 flux，`accum_face` 根据 solid angle、occlusion 和 bounce 计算传到当前 voxel 的球谐能量。Image pass raymarch 原始 SDF 场景，并用 `sample_lpv_trilin` 对 LPV 做三二次/三线性采样来给材质着色。

## 重写简介

一个 Shadertoy 版 32^3 Light Propagation Volume。它先把 SDF 场景体素化为遮蔽和反照率，再逐帧在体素邻居之间传播球谐表示的光通量，最终 raymarch 场景时从 LPV 中采样间接光。

## 可复用技巧

- 3D 体素数据可以打包到 2D buffer，需要明确 pack/unpack 规则和 channel layout。
- LPV 文档要分清 geometry volume、albedo volume、radiance volume 三类数据。
- 球谐系数适合存低频漫反射光照，比存方向采样数组更省。
- 复杂 GI shader 的截图验证必须等待足够帧数，并确认 pass 历史没有被重置。

## 局限

- 当前本地样本黑屏，后续需单独调试多 buffer 历史和 32^3 打包尺寸。
- LPV 是低频 diffuse GI，不能表达锐利阴影、镜面反射或高频间接光。
- 源码把 SDF 场景、体素化、传播和渲染耦合在一个 Shadertoy 工程中，复用时需要拆模块。
