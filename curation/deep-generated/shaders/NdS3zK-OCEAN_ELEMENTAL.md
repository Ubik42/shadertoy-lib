# OCEAN ELEMENTAL

```yaml
id: NdS3zK
name: OCEAN ELEMENTAL
author: alro
source_url: https://www.shadertoy.com/view/NdS3zK
local_folder: assets/love-top-1000/000229-NdS3zK-OCEAN_ELEMENTAL
render_sample: artifacts/render-samples/NdS3zK-OCEAN_ELEMENTAL.png
deep_status: reviewed_code_preview_limited_water_elemental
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

- 本地历史预览白屏，需在当前 cubemap/buffer 支持下重新导出有效截图。
- 源码是 MIT 类许可，使用时需要保留版权和许可声明。
- 这份记录的视觉结论主要来自代码结构，不来自可靠本地截图。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 preview limited、multi-pass feedback、水体/散射/参与介质主题和复杂 PBR 材质；需要补清楚 Buffer A/B 与 Image 的职责。
- Pass / 状态结构：Common 存相机/噪声基础；Buffer A 在前几个像素保存 mouse、camera position、resolution changed 和 mouse-down 状态；Buffer B 生成 Perlin fBM 高度图和 Worley 混合控制纹理。Image pass 的 `getSDF` 用 sphere、round cone、smooth min/sub 和 AABB test 组合水元素身体、头、胸肩、下身、手臂和拳头，再加入波浪 displacement；材质部分包含三平面 detail normal、GGX/Smith/Fresnel、折射路径、水色吸收、Henyey-Greenstein phase 和可选 `HQ_LIGHT` 光路 march。
- 资源判断：没有模型资源；依赖 cubemap、两个 buffer 和程序噪声 buffer。源码许可友好，但需要保留 MIT 版权/许可声明。
- 当前预览问题：历史样张白屏，视觉归纳仍主要来自源码；需要重新验证 cubemap、Buffer A 状态像素和 Buffer B 噪声是否在 viewer 中正确连通。
- 后续排查动作：导出 Buffer A 状态像素、Buffer B 噪声、Image 主体和禁用 HQ_LIGHT 对照；知识库拆“SDF water humanoid from cones and spheres”“participating medium water absorption/scattering”“buffer-generated triplanar wave detail”三个条目。

## 质量审计记录

审计日期：2026-07-08

主分类应归入“材质与物体 / 液体_黏液_凝胶”，学习地图归入“水体 / 透明介质角色”。它不应因为代码里出现 GGX、BRDF、roughness 就被放到“金属_PBR 材质”：这里的 PBR 是水表面高光和 Fresnel 的渲染方法，视觉主体是透明水构成的人形实体。

技术标签保留“SDF_Raymarching”“PBR_BRDF”“反射_折射_Fresnel”“体积渲染/参与介质散射”“fBM_多层噪声”“Voronoi_Cellular”“三平面细节法线”“多 Pass 管线”“反馈 Buffer”“Cubemap”“鼠标”。预览状态仍标记为异常待排查：当前本地样张是白屏，thumbnail 和源码证明原作是水元素角色。

教学定位：这条适合作为高级透明材质案例。读者应先拆形体，再拆材质：形体由 round cone、sphere、smooth min 和 AABB 加速组成；材质由折射路径、吸收颜色、Henyey-Greenstein 相函数、反射环境和波峰泡沫共同成立。
