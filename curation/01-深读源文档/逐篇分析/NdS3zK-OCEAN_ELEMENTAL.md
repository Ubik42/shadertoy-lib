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

## 简介

一个 MIT 许可的水元素实体 shader。它用 SDF 圆锥和球体拼出人形水体轮廓，再叠加波浪位移、三平面细节法线、PBR 反射、折射吸收和 Henyey-Greenstein 体散射，表现半透明水构成的角色。

## 视觉理解

本地截图只得到一整块白色画面，渲染报告没有给出错误，但文件体积极小，说明当前预览链路没有正确复现最终画面。这个样本不能用截图判断视觉效果，只能基于源码理解，并标记为预览受限。

## 代码理解与教学拆解

### 当前代码阅读

源码实际是一个高复杂度水体角色/实体 shader。`getSDF` 用 sphere、round cone、smooth min/subtraction 拼出上背、头、胸肩、下身、底部、手臂和拳头，再根据高度加入波浪位移，形成由水构成的“elemental”轮廓。Buffer A 负责追踪鼠标、分辨率变化和相机位置；Buffer B 生成 Perlin fBM 高度与 Worley 控制纹理，供水面细节和三平面纹理使用。

Image pass 的渲染不只是透明水壳。它有 `getDetailNormal`、Pixar ONB、GGX/Smith/Fresnel 组成的 PBR 反射模型，还用折射、参与介质密度、水色吸收和 `HenyeyGreenstein` 相函数估计水内部散射。`HQ_LIGHT` 可开启额外的光路深度 march 来改善光照贡献。也就是说，它的核心价值是 SDF 水体角色、折射/吸收、表面波纹和体散射的组合。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面。辅助关联：反射、折射、Fresnel 与玻璃/水/晶体、半透明、次表面散射与有机材质、PBR、BRDF、粗糙度与金属度。难度 5，定位：综合案例。

学习说明：

一个 MIT 许可的水元素实体 shader。它用 SDF 圆锥和球体拼出人形水体轮廓，再叠加波浪位移、三平面细节法线、PBR 反射、折射吸收和 Henyey-Greenstein 体散射，表现半透明水构成的角色。

学习要点：
- 角色轮廓可以由少量 round cone 与 sphere 平滑并集构成，再靠材质补充复杂度；这里的主体是“水构成的人形实体”，不是海面。
- 水体材质需要同时处理表面 PBR、折射路径、吸收颜色和参与介质散射，否则透明角色容易只像玻璃壳。
- AABB 测试可提前跳过身体各部位的 SDF 计算，复杂角色 SDF 不能只靠盲目遍历所有部件。
- 细节噪声通过三平面采样附着到 SDF 表面，能避免明显 UV 接缝，并把水波纹贴到任意曲面上。
- Buffer B 生成 Perlin/Worley 控制纹理，说明水体细节可以先作为数据生成，再被材质层反复查询。

练习方向：
- 第一阶段用 sphere 和 round cone 拼一个无材质的人形 SDF，只输出法线、深度和轮廓。先确认头、胸、手臂、拳头、下身的形体读得出来，再进入复杂水材质。
- 第二阶段给每个身体部位加 AABB 包围测试，统计或可视化哪些区域被提前跳过。复杂角色 SDF 的性能不能只靠减少步数，局部包围是很重要的工程习惯。
- 第三阶段加入 smooth min 和部位过渡调试，分别看肩膀、手臂、躯干和下身的融合处。水元素角色需要柔和连接，但过度平滑会让人体轮廓塌掉。
- 第四阶段增加三平面噪声法线，让水波细节贴到头、胸、手臂等非平面 SDF 表面。先显示 detail normal，再接到反射/折射，确认没有明显 UV 接缝。
- 第五阶段分别实现表面 GGX 高光、折射吸收、Henyey-Greenstein 散射和水色衰减，逐层比较透明水人的成立过程。每层都应能独立关闭，便于区分玻璃壳和参与介质水体。
- 第六阶段使用 Buffer B 噪声控制波峰、泡沫或局部扰动，并和直接采样噪声版本对照。多 pass 生成控制纹理可以让材质层更稳定、更可复用。
- 第七阶段把本地白屏预览作为调试任务：依次检查 cubemap、Buffer A 状态、Buffer B 噪声和 Image 主体输出。导出“无材质白模”“Buffer B 噪声”“完整材质”三张图，建立可靠预览链路。
- 第八阶段保留 MIT 许可说明和版权信息，并把它定位为水体角色/透明介质案例。PBR 只是水表面高光方法，不应把本例误分类成金属或普通 BRDF 样本。

### 学习拆解与前端展示补充

- 推荐学习定位：这是透明水体角色综合案例，学习顺序应是 SDF 人形白模、三平面水波法线、PBR 表面、折射吸收和参与介质散射。
- 前端分层建议：显示身体部位 AABB、SDF 白模、Buffer A 状态、Buffer B Perlin/Worley 控制纹理、detail normal、GGX/Fresnel、吸收、HG 散射和 HQ_LIGHT。
- 预览边界：当前本地历史样张白屏，页面应以源码结构和调试输出为主，等待重新导出“白模/噪声/完整材质”三张可靠图。
- 分类说明：主体是水构成的人形实体，PBR 只是表面高光方法；不要把它归为金属或普通 BRDF 材质。
- 前端展示建议：做成“Ocean Elemental 透明介质角色页”，提供从白模到完整水体材质的逐层构建和预览调试清单。

## 其他信息

### 可复用技巧

- 角色轮廓可以由少量 round cone 与 sphere 平滑并集构成，再靠材质补充复杂度。
- 水体材质需要同时处理表面 PBR、折射路径、吸收颜色和参与介质散射。
- AABB 测试可提前跳过身体各部位的 SDF 计算，降低复杂角色成本。
- 细节噪声通过三平面采样附着到 SDF 表面，能避免明显 UV 接缝。

### 局限

- 本地历史预览白屏，需在当前 cubemap/buffer 支持下重新导出有效截图。
- 源码是 MIT 类许可，使用时需要保留版权和许可声明。
- 这份记录的视觉结论主要来自代码结构，不来自可靠本地截图。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括预览受限、多 pass 反馈、水体/散射/参与介质主题和复杂 PBR 材质；需要补清楚 Buffer A/B 与 Image 的职责。
- Pass / 状态结构：Common 存相机/噪声基础；Buffer A 在前几个像素保存 mouse、camera position、resolution changed 和 mouse-down 状态；Buffer B 生成 Perlin fBM 高度图和 Worley 混合控制纹理。Image pass 的 `getSDF` 用 sphere、round cone、smooth min/sub 和 AABB test 组合水元素身体、头、胸肩、下身、手臂和拳头，再加入波浪 displacement；材质部分包含三平面 detail normal、GGX/Smith/Fresnel、折射路径、水色吸收、Henyey-Greenstein phase 和可选 `HQ_LIGHT` 光路 march。
- 资源判断：没有模型资源；依赖 cubemap、两个 buffer 和程序噪声 buffer。源码许可友好，但需要保留 MIT 版权/许可声明。
- 预览边界：历史样张白屏，视觉归纳仍主要来自源码；需要重新验证 cubemap、Buffer A 状态像素和 Buffer B 噪声是否在 viewer 中正确连通。
- 调试建议：导出 Buffer A 状态像素、Buffer B 噪声、Image 主体和禁用 HQ_LIGHT 对照；知识库拆“SDF water humanoid from cones and spheres”“participating medium water absorption/scattering”“buffer-generated triplanar wave detail”三个条目。

### 质量审计记录

审计日期：2026-07-08

主分类应归入“材质与物体 / 液体_黏液_凝胶”，学习地图归入“水体 / 透明介质角色”。它不应因为代码里出现 GGX、BRDF、roughness 就被放到“金属_PBR 材质”：这里的 PBR 是水表面高光和 Fresnel 的渲染方法，视觉主体是透明水构成的人形实体。

技术标签保留“SDF_Raymarching”“PBR_BRDF”“反射_折射_Fresnel”“体积渲染/参与介质散射”“fBM_多层噪声”“Voronoi_Cellular”“三平面细节法线”“多 Pass 管线”“反馈 Buffer”“Cubemap”“鼠标”。预览状态应标记为本地预览受限：当前本地样张是白屏，thumbnail 和源码证明原作是水元素角色。

教学定位：这条适合作为高级透明材质案例。读者应先拆形体，再拆材质：形体由 round cone、sphere、smooth min 和 AABB 加速组成；材质由折射路径、吸收颜色、Henyey-Greenstein 相函数、反射环境和波峰泡沫共同成立。
