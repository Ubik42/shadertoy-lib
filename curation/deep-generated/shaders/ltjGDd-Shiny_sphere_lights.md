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

## 二次复查记录

Shiny sphere lights 应放在“解析几何光照 -> 球面光源 -> 面积阴影近似”的学习分支里。它和很多 Shadertoy 作品不同：复杂度不来自 SDF 造型，而来自对一组简单球体做较完整的局部光照解释。因为场景只有 27 个解析球，作者可以把相交、遮蔽、反射和光源大小都写得很明确。

每秒选中的球由 `spI = floor(mod(time, float(SPH)))` 决定，并成为当前球面光 `L`。视觉上它会短暂变亮、变大，声音 pass 同步播放 bell hit。这个设计让图像和声音共用同一个离散事件时钟，是一个很干净的视听联动例子。

核心教学价值在 `sphAreaShadow`。普通硬阴影只判断 shadow ray 是否被挡住；这个 shader 把光源球和遮挡球都看成观察点处的角圆盘，用角半径重叠估算被遮住的比例，因此阴影边缘自然变软。`sphOcclusion` 则处理球体对环境光/反射的局部遮蔽，`reflections` 只做一次反射方向的球相交，用很低成本给高光球体增加互相映照的感觉。

这条适合教“当几何足够简单时，不一定要 path tracing”。固定少量解析对象可以用封闭公式解决很多视觉问题：球相交、球面光、接触遮蔽、一次反射和事件同步。缺点也明显：一旦对象从 27 个球变成复杂场景，手写循环和两两关系会迅速失控。

## 后续复查重点

- 教学书中可和 path traced sphere scene 对比：解析公式的稳定性 vs 通用采样的扩展性。
- 可补图解释“观察点看到的光源角圆盘”和“遮挡物角圆盘”如何重叠。
- 声音章节应记录 image/sound 用同一 `spI` 驱动的同步方式。

## 质量审计记录

审计结论：这篇应归入 analytic sphere-light shading / area-shadow angular-overlap approximation / image-sound synchronized event demo。它是解析几何灯光案例，不是 path tracing 或真实多次反弹 GI。

教学手册中建议围绕 `SPH=27` 的固定球阵列讲：`spI=floor(mod(time,SPH))` 每秒选中一个球作为发光球 `L`，同时让半径短暂脉冲；`sphIntersect/trace` 做最近球命中，地面用平面求交补充。`shade` 内部把球面光 `sphLight`、角圆盘重叠面积阴影 `sphAreaShadow`、球体环境遮蔽 `sphOcclusion` 和一次反射 `reflections` 拼起来，形成比普通 Lambert 点光更软、更亮的球阵列效果。Sound pass 用同一个秒级球索引生成 hum 与 bell hit，视听事件同步。

质量边界：源码未见明确许可证，并注明部分 sphere/trace 函数来自 iq。Sound pass 是程序生成音频，不需要外部 music/mic 输入；当前文档只确认结构，未做听感导出验证。它的解析公式依赖少量固定球体，扩展到复杂场景时不会像 path tracer 或通用渲染管线那样自然扩展。
