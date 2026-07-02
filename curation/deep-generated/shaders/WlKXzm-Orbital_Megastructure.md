# Orbital Megastructure

```yaml
id: WlKXzm
name: Orbital Megastructure
author: otaviogood
source_url: https://www.shadertoy.com/view/WlKXzm
local_folder: assets/love-top-1000/000337-WlKXzm-Orbital_Megastructure
render_sample: artifacts/render-samples/WlKXzm-Orbital_Megastructure.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个非常完整的太空巨构镜头：地球弧面和大气层在背景里倾斜掠过，前景是一个巨大的旋转环形空间站，环面上有密集城市块、桁架、太阳能板、舱体和天线。画面不是抽象 SDF，而是在单 shader 里硬做出“电影级大尺度模型”的感觉。

## 代码理解

Image + Common。Common 里放旋转、随机哈希、面板/太阳能板/六边形等程序纹理。Image 体量很大，核心是 SDF 场景建模加 raymarch。`DistanceToObject` 把世界坐标变换到环形/圆柱坐标，反复折叠和重复城市区块、桁架、舱体、太阳能板、盘状天线等细节，并返回材质编号。

`Truss` 用重复和对称构造长条桁架，`CityBlock` 按 block id 哈希出不同建筑高度和细节，`Dish`、`SphereIntersect`、`texPanelsDense` 等函数负责局部结构与材质纹理。背景的地球不是图片贴图，而由 `GetEnvMapSpace` 一类环境函数组合出云层、海陆、大气蓝边和太空黑。`RayTrace` 控制相机、行进、法线、软阴影、材质反射和最终光照。

## 重写简介

一个用单个 GLSL shader 程序化建模的轨道环形城市。它通过 SDF raymarch 构造 8 公里级旋转环、中心舱、桁架、太阳能板、天线和随机城市块，再用程序化地球/大气环境和电影式光照强调尺度感。

## 可复用技巧

- 环形巨构可先变换到圆柱/环坐标，再沿角度方向重复城市 block。
- 大尺度结构的可信度来自层级细节：环、桁架、舱段、面板、建筑、微小灯点逐层叠加。
- 程序纹理不只是表面花纹，也能作为材质法线和结构密度提示。
- 用地球弧面和大气蓝边当背景参照物，可以显著放大空间站的尺度感。

## 局限

- 代码高度专用，函数很多，直接复用前需要拆分成“环形坐标”“城市块”“桁架”“地球环境”几个模块。
- 单 pass raymarch 细节密度很高，低端设备或高分辨率下成本较大。
- 它是程序化几何，没有真实模型数据；优点是完全自包含，缺点是不能直接导出可编辑网格。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P1 来自 top-200 audit、complex-technique、interaction-audit 和 preview-capability-gap；需要明确它是无模型程序巨构，并记录键盘/抗锯齿预览边界。
- Pass / 状态结构：Image + Common。Common 保存 panel 程序纹理、hash 和基础工具；Image 单 pass 读取 texture 与 keyboard，完成相机、SDF raymarch、地球环境、材质和最终合成。没有模型、视频、musicstream、sound、volume 或反馈 buffer。
- 核心算法：`DistanceToObject()` 是主 SDF，先把坐标变换到环/圆柱空间，再用重复、对称和局部坐标构造城市块、中心舱、桁架、天线和面板。`CityBlock()` 用 block id 随机建筑高度，`Truss()` 生成长跨度桁架，`Dish()` 生成盘状天线；`GetEnvMapSpace()`/`GetEnvMapSpaceGlossy()` 程序生成地球、云、大气和太空环境，`RayTrace()` 负责 march、法线、软阴影、材质反射和地球反光。
- 资源判断：没有真实模型资产；唯一 texture 主要作为程序纹理/地球细节种子。keyboard 用于运行时开关或参数，默认预览已可分析主体。
- 当前预览问题：单帧能证明尺度和构图，但无法覆盖键盘开关、AA 开关和不同镜头路径；高细节 raymarch 成本较高。
- 知识库用途：适合作为“环形巨构 SDF 建模”“程序城市块层级细节”“地球/大气环境参照尺度”“无模型电影感太空场景”的案例。
