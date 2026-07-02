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

## 视觉判断

截图是桌面上展开中的黑白 fidget cube 轮廓。当前帧主要是环境光下的高对比灰阶形体，底部有暗色地面和反射/环境遮蔽。

## 代码理解

三 pass 结构。Common 放 ACES tonemap、Fresnel、天空大面积灯、随机半球采样、矩阵变换和基础 SDF。Cubemap pass 预计算环境光：对每个 cubemap 方向采样 512 个半球方向得到 diffuse，并把 `sky(rayDir)` 的强度写进 alpha 作为 specular 近似。它还在前几帧后复用旧 cubemap，避免预览黑屏。

Image pass 把玩具拆成 8 个小 cube。`cubeTransforms` 根据 `beat()` 生成一组折叠矩阵：先绕 x/z 分几步展开，再折回，最后每四拍旋转。每个 cube 的局部形状在 `sdTriBox` 和 `sdCircleBox` 之间按 `shapeFactor` morph。`sceneSDF` 遍历 8 个 transform，取最近距离并把 cube index 当材质 id。

渲染先用 AABB 做早退，再 raymarch。命中后根据 cube id 取局部坐标做 box mapping，外侧面和内侧面用不同颜色，并在接近边缘处加浅色 outline。照明完全依赖 cubemap：法线方向取 diffuse，反射方向取 alpha 做 specular，再乘 8 次半球 AO。未命中时显示 procedural sky。

## 重写简介

一个环境光驱动的 SDF 折叠玩具。它用 8 个局部 cube transform 表达 fidget cube 的展开动画，用 cubemap pass 预计算柔和光照，再用局部 box mapping 给每个小块着色。

## 可复用技巧

- 多个刚体部件可用全局矩阵数组控制，再在 SDF 中把世界点变回各自局部空间。
- Cubemap pass 预积分 diffuse/specular，可让主 pass 只做一次纹理查询。
- 对 SDF 命中返回部件 id，后续材质可回到该部件局部坐标做贴图。
- `snapping` 曲线让折叠动画有机械卡点感。

## 局限

- 变换数组和 cube 数量是编译期固定，扩展更多部件需要改 shader 结构。
- 环境光预计算依赖 cubemap pass 支持，本地/平台预览质量可能不同。
- 当前 SDF 只是玩具外形抽象，不包含真实 fidget cube 的按钮/开关细节。
