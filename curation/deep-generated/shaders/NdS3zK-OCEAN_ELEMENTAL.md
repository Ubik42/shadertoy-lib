# OCEAN ELEMENTAL

```yaml
id: NdS3zK
name: OCEAN ELEMENTAL
author: alro
source_url: https://www.shadertoy.com/view/NdS3zK
local_folder: assets/love-top-1000/000229-NdS3zK-OCEAN_ELEMENTAL
render_sample: artifacts/render-samples/NdS3zK-OCEAN_ELEMENTAL.png
deep_status: reviewed_code_preview_limited
```

## 视觉判断

本地截图只得到一整块白色画面，渲染报告没有给出错误，但文件体积极小，说明当前预览链路没有正确复现最终画面。这个样本不能用截图判断视觉效果，只能基于源码理解，并标记为预览受限。

## 代码理解

源码实际是一个高复杂度水体角色/实体 shader。`getSDF` 用 sphere、round cone、smooth min/subtraction 拼出上背、头、胸肩、下身、底部、手臂和拳头，再根据高度加入波浪位移，形成由水构成的“elemental”轮廓。Buffer A 负责追踪鼠标、分辨率变化和相机位置；Buffer B 生成 Perlin fBM 高度与 Worley 控制纹理，供水面细节和三平面纹理使用。

Image pass 的渲染不只是透明水壳。它有 `getDetailNormal`、Pixar ONB、GGX/Smith/Fresnel 组成的 PBR 反射模型，还用折射、参与介质密度、水色吸收和 `HenyeyGreenstein` 相函数估计水内部散射。`HQ_LIGHT` 可开启额外的光路深度 march 来改善光照贡献。也就是说，它的核心价值是 SDF 水体角色、折射/吸收、表面波纹和体散射的组合。

## 重写简介

一个 MIT 许可的水元素实体 shader。它用 SDF 圆锥和球体拼出人形水体轮廓，再叠加波浪位移、三平面细节法线、PBR 反射、折射吸收和 Henyey-Greenstein 体散射，表现半透明水构成的角色。

## 可复用技巧

- 角色轮廓可以由少量 round cone 与 sphere 平滑并集构成，再靠材质补充复杂度。
- 水体材质需要同时处理表面 PBR、折射路径、吸收颜色和参与介质散射。
- AABB 测试可提前跳过身体各部位的 SDF 计算，降低复杂角色成本。
- 细节噪声通过三平面采样附着到 SDF 表面，能避免明显 UV 接缝。

## 局限

- 本地预览白屏，需在原站或更完整的 cubemap/buffer 支持下复测截图。
- 源码是 MIT 类许可，使用时需要保留版权和许可声明。
- 这份记录的视觉结论主要来自代码结构，不来自可靠本地截图。
