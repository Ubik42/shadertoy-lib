# Fidget Cube

```yaml
id: M3sXDS
name: Fidget Cube
author: TheBen27
source_url: https://www.shadertoy.com/view/M3sXDS
local_folder: assets/love-top-1000/000153-M3sXDS-Fidget_Cube
render_sample: artifacts/render-samples/M3sXDS-Fidget_Cube.png
deep_status: reviewed_visual_and_code
```

## 简介

一个环境光驱动的 SDF 折叠玩具。它用 8 个局部 cube transform 表达 fidget cube 的展开动画，用 cubemap pass 预计算柔和光照，再用局部 box mapping 给每个小块着色。

## 视觉理解

截图是桌面上展开中的黑白 fidget cube 轮廓。当前帧主要是环境光下的高对比灰阶形体，底部有暗色地面和反射/环境遮蔽。

## 代码理解与教学拆解

### 当前代码阅读

三 pass 结构。Common 放 ACES tonemap、Fresnel、天空大面积灯、随机半球采样、矩阵变换和基础 SDF。Cubemap pass 预计算环境光：对每个 cubemap 方向采样 512 个半球方向得到 diffuse，并把 `sky(rayDir)` 的强度写进 alpha 作为 specular 近似。它还在前几帧后复用旧 cubemap，避免预览黑屏。

Image pass 把玩具拆成 8 个小 cube。`cubeTransforms` 根据 `beat()` 生成一组折叠矩阵：先绕 x/z 分几步展开，再折回，最后每四拍旋转。每个 cube 的局部形状在 `sdTriBox` 和 `sdCircleBox` 之间按 `shapeFactor` morph。`sceneSDF` 遍历 8 个 transform，取最近距离并把 cube index 当材质 id。

渲染先用 AABB 做早退，再 raymarch。命中后根据 cube id 取局部坐标做 box mapping，外侧面和内侧面用不同颜色，并在接近边缘处加浅色 outline。照明完全依赖 cubemap：法线方向取 diffuse，反射方向取 alpha 做 specular，再乘 8 次半球 AO。未命中时显示 procedural sky。

### 教学拆解建议

- 给手册补“世界点 -> 部件局部空间 -> 最近距离/id -> 局部材质”的流程图。
- 在前端 pass 视图里明确 cubemap pass 对最终光照的作用。
- 后续和机械折叠、SDF 角色、rig-like transform shader 合并成“程序化部件动画”小节。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体。辅助关联：SDF 基元、布尔组合与 Raymarching、PBR、BRDF、粗糙度与金属度、大型场景组织、材质 ID、模块化与镜头。难度 5，定位：参考样本。

学习说明：

一个环境光驱动的 SDF 折叠玩具。它用 8 个局部 cube transform 表达 fidget cube 的展开动画，用 cubemap pass 预计算柔和光照，再用局部 box mapping 给每个小块着色。

学习要点：
- 多个刚体部件可用全局矩阵数组控制，再在 SDF 中把世界点变回各自局部空间。
- Cubemap pass 预积分 diffuse/specular，可让主 pass 只做一次纹理查询。
- 对 SDF 命中返回部件 id，后续材质可回到该部件局部坐标做贴图。
- snapping 曲线让折叠动画有机械卡点感。
- 它更像一个程序化 rig：变换矩阵、局部 SDF、材质 id 和光照缓存共同组成可动画的部件系统。

练习方向：
- 先做两个或四个 SDF box 部件，每个部件有独立 transform matrix，再把世界点变换回各自局部空间求距离；调试时显示每个部件的局部坐标轴，确认刚体变换没有把 box 拉伸或翻转。
- 在 `sceneSDF` 中遍历部件，返回最近距离、部件 id、局部坐标和局部法线线索，为后续材质映射保留数据；这个案例要按“程序化 rig”理解，而不是普通 union box。
- 给一个 hinge 部件加 `snapping` 曲线，先让旋转角度随时间线性变化，再加入卡点吸附；对比线性动画和 snapping 动画，观察机械玩具感来自速度曲线而不是几何复杂度。
- 稳定后再扩展到 8 个 cube transform，把每个部件的矩阵生成、父子关系和角度状态列成表；大型 SDF 部件动画的难点是状态组织，而不是单个盒子的距离函数。
- 在 Cubemap pass 中预积分 sky diffuse/specular，并临时显示 cubemap face，确认缓存不是黑图、方向没有颠倒、粗糙度或 mip 逻辑没有被误用。
- 主 pass 中先关闭 cubemap，只用简单 diffuse 看部件 id 和轮廓；再接入预积分 diffuse/specular，对比环境光缓存如何提升柔和金属/塑料质感。
- 用命中的 id/local position 区分外侧面、内侧面、边缘 outline 和局部贴图；局部 box mapping 应跟着部件旋转，不能停在世界空间里漂移。
- 最后把文档结论写成“变换矩阵数组 + 局部 SDF + 部件 id + cubemap 光照缓存”的综合案例。它适合学习可动画 SDF 组件系统，不适合当作真实 fidget cube 模型资产。

### 学习拆解与前端展示补充

- 这篇应作为“多部件 SDF rig + cubemap 光照缓存”的综合案例。前端要画出世界点进入 `sceneSDF` 后如何被 8 个 transform 依次变回局部空间，再返回最近距离、部件 id 和局部坐标。
- `cubeTransforms` 应做成动画骨架面板：每个 cube 的矩阵、父子/折叠关系、hinge 角度、snapping 曲线和当前 beat。这样用户能看到玩具展开不是一个 SDF 被扭曲，而是多个刚体部件在运动。
- Cubemap pass 必须可见。前端应显示 cubemap face、预积分 diffuse、alpha/specular 近似和主 pass 中法线/反射方向的查询结果，说明为什么主 pass 光照成本低。
- 材质层要按命中 id 和局部 box mapping 展示：外侧面、内侧面、边缘 outline、局部坐标轴。局部贴图如果停在世界空间里会漂移，前端应提供对照。
- 前端展示建议：做成“SDF 部件动画实验台”，包含 transform rig、部件 id 图、局部坐标/box mapping、cubemap 预积分、snapping 动画曲线、光照缓存开关和固定部件数量边界。

## 其他信息

### 可复用技巧

- 多个刚体部件可用全局矩阵数组控制，再在 SDF 中把世界点变回各自局部空间。
- Cubemap pass 预积分 diffuse/specular，可让主 pass 只做一次纹理查询。
- 对 SDF 命中返回部件 id，后续材质可回到该部件局部坐标做贴图。
- `snapping` 曲线让折叠动画有机械卡点感。

### 局限

- 变换数组和 cube 数量是编译期固定，扩展更多部件需要改 shader 结构。
- 环境光预计算依赖 cubemap pass 支持，本地/平台预览质量可能不同。
- 当前 SDF 只是玩具外形抽象，不包含真实 fidget cube 的按钮/开关细节。

### 二次复查记录

这篇是“多部件 SDF 动画 + 环境光预计算”的好样本。它不是单个距离函数反复扭曲，而是把 8 个 cube 当成刚体部件，每个部件有自己的矩阵变换。`cubeTransforms()` 负责动画骨架，`sceneSDF()` 把世界点变换到每个 cube 的局部空间，计算 `sdTriBox` 和 `sdCircleBox` 的 morph 距离，再返回最近部件和 id。这个结构很接近简化版程序化 rig。

Cubemap pass 是另一层重点。它用 512 个半球采样把 `sky()` 预积分成 diffuse，并把反射方向的 sky 强度存在 alpha 里作为 specular 近似。Image pass 命中后只要按法线和反射方向采样 cubemap，就能得到柔和环境光，而不需要在主 pass 里重复昂贵采样。这非常适合教学“把慢变化光照搬到预计算 pass”。

材质处理也有学习价值：命中返回 cube id 后，代码回到对应部件局部坐标做 box mapping，给外侧面、内侧面、边缘 outline 不同颜色。也就是说，这篇同时示范了部件动画、id 材质、局部贴图坐标和多 pass 光照缓存，应该放在比普通 SDF 形体更靠后的章节。

### 质量审计记录

审计结论：这是多部件 SDF 动画与 cubemap 环境光缓存案例，源码没有明确统一许可证。它应放在普通 SDF 组合之后，用来讲“程序化 rig、部件 id、局部材质和预计算光照”。

教学拆解应按数据流展开：`cubeTransforms` 生成 8 个刚体矩阵，`sceneSDF` 把世界点变换到每个部件局部空间并取最近距离/id，材质再回到局部坐标做 box mapping。Cubemap pass 则把天空半球采样预积分成 diffuse/specular，使主 pass 的环境光成本可控。

质量边界：部件数量和变换结构固定，cubemap pass 支持会影响本地预览一致性，模型是抽象玩具而非真实 fidget cube 细节。手册中应把它作为多 pass 光照缓存和 SDF 部件动画的综合案例。
