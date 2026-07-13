# Waterfall - Procedural GFX

```yaml
id: ts2cWD
name: Waterfall - Procedural GFX
author: NuSan
source_url: https://www.shadertoy.com/view/ts2cWD
local_folder: assets/love-top-1000/000180-ts2cWD-Waterfall_-_Procedural_GFX
render_sample: artifacts/render-samples/ts2cWD-Waterfall_-_Procedural_GFX.png
deep_status: reviewed_visual_and_code
```

## 简介

一个用 SDF 和渐进采样重现 Escher《Waterfall》的 procedural graphics shader。它把不可能几何拆成水渠、房屋、水车、瀑布、阶梯等 SDF 模块，利用固定正交构图和重复/旋转制造视觉悖论，再通过自反馈采样、阴影和噪声 stroke 做出 4k intro 式黑白插画质感。

## 视觉理解

截图是黑白/棕褐色的 Escher《Waterfall》风格建筑：高架水渠、房屋、塔楼、水车和阶梯构成不可能几何。画面带有 executable graphics / 手绘版画的噪声笔触，颜色很克制，重点在结构和线稿质感。

## 代码理解与教学拆解

### 当前代码阅读

两 pass：Buffer A 做渐进采样并自反馈，Image pass 只读取 buffer 并做 `value.xyz / value.w` 的平均输出。Buffer A 每帧只更新 10 个横向 tile 中的一个，保存累积颜色和 sample count；鼠标点击或分辨率变化会清空累积。

几何是大型 SDF 组合。`pathpart`、`path`、`waterpath`、`pathtop` 组成反复旋转的水渠；`hou1` 造近处/远处房屋，`wheel` 造水车，`water` 造瀑布和水流，`stair`、`back`、`fore` 补背景和前景结构。`map` 把这些模块组合成 Escher 式不可能建筑。`trace` 做 sphere tracing，`normal` 用 6 次采样近似法线，`shadow` 做硬阴影。主循环最多 4 次反射 bounce，并用随机扰动、rough reflection、edge mask 和 `samp` 的噪声笔触函数把结果转成版画线稿。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、SDF 基元、布尔组合与 Raymarching、大型场景组织、材质 ID、模块化与镜头。难度 5，定位：综合案例。

学习说明：

一个用 SDF 和渐进采样重现 Escher《Waterfall》的 procedural graphics shader。它把不可能几何拆成水渠、房屋、水车、瀑布、阶梯等 SDF 模块，利用固定正交构图和重复/旋转制造视觉悖论，再通过自反馈采样、阴影和噪声 stroke 做出 4k intro 式黑白插画质感。

学习要点：
- 复杂静态插画可以用 buffer 分 tile 渐进渲染，降低单帧压力。
- 不可能几何依赖相机视角，SDF 模块可以在世界中“作弊”复制和裁切。
- 手绘/版画质感可以在照明值后加三向投影噪声 stroke，而不是建真实笔触几何。
- Image pass 只做累积平均，让 Buffer A 保持所有采样和清空逻辑。

练习方向：
- 第一阶段固定相机与构图。使用正交/近正交相机，只画水渠 `pathpart/path/waterpath/pathtop`，确认不可能几何依赖固定视角、复制和裁切。
- 第二阶段逐个加入 SDF 模块。按 `hou1` 房屋、`wheel` 水车、`water` 瀑布、`stair/back/fore` 前后景加入，并用材质 id、灰度层或 debug 色分开显示。
- 第三阶段实现渐进 tile 渲染。Buffer A 分 10 个横向 tile 做采样和 sample count 累积，测试鼠标点击、分辨率变化、相机变化时如何清空历史。
- 第四阶段拆光照与反射。给主 SDF trace 加 normal、shadow 和最多 4 次反射 bounce，对比无反射、1 bounce、4 bounce 下版画结构和水面可读性。
- 第五阶段加入程序笔触。用 `samp()` 多方向噪声 stroke 把连续照明转成黑白/棕褐线稿，比较无 stroke、弱 stroke、过强 stroke 对插画质感的影响。
- 第六阶段写类型边界。Image pass 只做 `value.xyz/value.w` 平均显示；它是 Escher 风格固定视角程序插画，不是自然瀑布模拟或自由摄像机 3D 场景。
- 第七阶段做收敛时间表。保存 1、4、16、64、256 samples 的结果，观察 tile 渐进渲染如何从噪声/缺块收敛到完整插画，避免误判预览未完成。
- 第八阶段做固定视角破坏测试。轻微移动相机、FOV 或对象位置，观察不可能几何何时露馅，明确该作品服务目标图像而不是自由 3D 空间。
- 第九阶段提取插画工作流。把“构图草图 -> SDF 模块 -> 固定视角作弊 -> 反射/阴影 -> stroke -> 渐进采样”整理成程序插画章节模板。

## 其他信息

### 可复用技巧

- 复杂静态插画可以用 buffer 分 tile 渐进渲染，降低单帧压力。
- 不可能几何依赖相机视角，SDF 模块可以在世界中“作弊”复制和裁切。
- 手绘/版画质感可以在照明值后加三向投影噪声 stroke，而不是建真实笔触几何。
- Image pass 只做累积平均，让 Buffer A 保持所有采样和清空逻辑。

### 局限

- 构图与固定相机强绑定，移动相机后不可能几何会露馅。
- SDF 参数大量手调，模块复用成本高。
- 渐进 tile 渲染意味着短时间预览会有噪声和未收敛区域。

### 二次复查记录

这篇应放在“procedural illustration / SDF 插画构图”的章节，而不是自然瀑布章节。它借 Escher《Waterfall》的主题，真正展示的是如何用程序几何、固定视角欺骗和渐进采样做一张 4k intro 式版画插图。画面里的瀑布只是结构元素之一，核心是不可移动相机下的视觉悖论。

几何层被拆成多个 SDF 模块。`pathpart()`、`pathtop()`、`waterpath()`、`path()` 负责高架水渠和顶部结构，其中反复的 `p.xz=-p.zx+...` 旋转/平移让水渠在固定视角下形成不可能循环；`hou1()` 生成房屋，`wheel()` 生成水车，`water()` 生成瀑布/水流，`stair()`、`back()`、`fore()` 填补背景、阶梯和前景。`map()` 把这些模块合并，并通过裁切和复制制造远近错觉。

渲染层不是一次性实时输出。Buffer A 每帧只更新 10 个横向 tile 中的一个，把颜色和 sample count 累积在自反馈 buffer 里；Image pass 只做 `value.xyz/value.w` 平均显示。这样复杂 SDF、反射 bounce、阴影和噪声线稿可以分摊到多帧，类似小型离线绘制。

版画质感来自后段处理。`normal()` 用 6 次采样估算法线，`shadow()` 做遮挡；主循环最多 4 次反射 bounce，并在照明后用 `samp()` 的多方向噪声 stroke 把连续灰度变成黑白/棕褐颗粒笔触。最终图像不是物理材质真实，而是故意靠线稿、噪声和固定构图读成手绘建筑。

手册中可把它和 `Raymarching - Primitives`、`ED-209` 区分：那些是几何/角色建模样本，本篇是“视角绑定的程序插画”。复用时应先确定最终镜头，再反推 SDF 模块和裁切，不能按自由摄像机 3D 场景来设计。

### 质量审计记录

审计结论：这篇应归入 progressive procedural illustration / Escher-style impossible architecture / SDF composition with stroke rendering。它是固定视角程序插画，不是自然瀑布模拟或自由摄像机 3D 场景。

教学手册中建议按生产方式讲：Buffer A 分 10 个横向 tile 渐进采样并自反馈累积，Image 只做 `value.xyz/value.w` 平均显示；几何由 `pathpart/path/waterpath/pathtop` 的水渠、`hou1` 房屋、`wheel` 水车、`water` 瀑布、`stair/back/fore` 背景前景组合。主循环最多 4 次反射 bounce，再用 `samp` 的多方向噪声 stroke 把连续照明变成黑白/棕褐版画笔触。

质量边界：源码未见明确许可证。它的“不可能几何”强绑定固定相机和裁切作弊，移动相机会露馅；渐进 tile 渲染意味着短时间预览会有未收敛区域。知识库应把它放在 procedural illustration，而不是 water/fluid。
