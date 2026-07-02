# Shiny sphere lights

```yaml
id: ltjGDd
name: Shiny sphere lights
author: shaderology
source_url: https://www.shadertoy.com/view/ltjGDd
local_folder: assets/love-top-1000/000184-ltjGDd-Shiny_sphere_lights
render_sample: artifacts/render-samples/ltjGDd-Shiny_sphere_lights.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图里是 3x3x3 排列的一组高光球体，灰色地面和背景中有柔和反射、遮蔽和局部亮球。整体不是镜面 path tracing，而是用解析球相交、球面光和近似反射做出的“很多球互相照亮”的演示。

左下角标记包含 image 与 sound；当前视觉样本足以判断主图像效果，声音 pass 是附属节奏反馈。

## 代码理解

Image pass 维护 `SPH 27` 个球。每一秒用 `spI = floor(mod(time, float(SPH)))` 选中一个球作为球面光 `L`，并让它的半径短暂脉冲。`sphIntersect` 做解析球求交；`trace` 找最近命中球；地面则用平面相交补齐接触面。

光照主要在 `shade`：`sphLight` 计算球面光照强度，`sphAreaShadow` 用两个球面角半径的重叠关系估计面积阴影，`sphOcclusion` 与 `occlusion` 做球体互遮蔽，`reflections` 沿反射方向再次检查球相交并给出 tinted reflection。Sound pass 生成持续 hum 和每秒一颗球对应的 bell hit，和图像里的选中球同步。

## 重写简介

一个解析几何灯光 demo。它用 27 个球构成阵列，每秒选一个球作为发光球，结合解析相交、面积阴影、环境遮蔽和一次反射，展示球面光源在简单几何场景中的柔和阴影与高光。

## 可复用技巧

- 球体场景适合用解析求交和解析阴影，能避免 SDF marching 的步数噪声。
- 面光源阴影可以从角半径重叠关系入手，比采样多条 shadow ray 更便宜。
- 图像和声音用同一个离散时间索引驱动，能让视听事件对齐。
- 对固定少量对象，数组循环比构建通用 BVH 更直接。

## 局限

- 反射只做一次解析命中，不是完整多次反弹全局光。
- 27 球循环在 shader 中写死，扩展到大量动态物体会很快变贵。
- 自动截图不记录声音体验，文档只能说明 sound pass 的生成逻辑。
