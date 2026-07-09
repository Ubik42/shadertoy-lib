# Swiss Alps

```yaml
id: ttcSD8
name: Swiss Alps
author: piyushslayer
source_url: https://www.shadertoy.com/view/ttcSD8
local_folder: assets/love-top-1000/000229-ttcSD8-Swiss_Alps
render_sample: artifacts/render-samples/ttcSD8-Swiss_Alps.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是夜色下的山脉和厚云层。前景山体很暗，只能看到雪峰轮廓；天空有星点、深色体积云和一点绿色极光/天光。截图不像白天阿尔卑斯，而是自动昼夜或当前时间下的夜间山景。

## 代码理解

这是一个完整多 pass 山景/云层系统。Common 里有相机、太阳、Bayer/blue-noise 相关 helper、atmospheric scattering、value/Worley/Perlin 噪声。Buffer A 保存交互/分辨率相关状态。Buffer B 用 `terrainFbm` 生成山体高度，`raymarchTerrain` 追地形，命中后用法线、阴影和天空环境给山体着色，同时处理星空和远雾。

Buffer C 是体积云核心。`cloudBase` 和 `getCloudDensity` 把 Perlin/Worley 噪声映射到云层高度分布，`marchToLight` 沿太阳方向估计云内透光，主循环沿相机射线积累散射和透射，并使用蓝噪声 offset 减少条纹。Buffer D 实现 Marco Salvi/Chris Wyman 风格的邻域裁剪抗闪烁/时间稳定处理。Image pass 再做高斯 blur、lens flare、light scattering 和 tone mapping。

## 重写简介

一个多 pass 阿尔卑斯山体与体积云 shader。它用 fBm 高度场渲染山脉，用 Perlin/Worley 噪声和光照积分生成可昼夜变化的厚云层，再通过时间稳定、镜头光晕和 tone mapping 合成夜空或日照山景。

## 可复用技巧

- 山体和云层分 buffer 渲染，能分别控制地形 march 和体积 march 成本。
- Perlin/Worley 组合适合做 Horizon Zero Dawn 式的云体密度。
- 云层 raymarch 中加入蓝噪声起点，可以减少固定步长 banding。
- 时间稳定/邻域裁剪对体积云非常关键，否则噪声在运动时会闪。

## 局限

- 源码中未看到明确许可声明。
- 截图处于较暗夜景状态，白天/黄昏效果需另取样本补充。
- 分类时应标为 volumetric clouds、terrain rendering、day-night sky、multi-pass postprocess。

## 二次复查记录

Swiss Alps 是“多 pass 山体 + 体积云 + 时间重投影后期”的完整案例。它比普通地形 shader 更像一个缩小版实时渲染管线：Common 放常量和共享噪声/相机/天空函数，Buffer A 生成云噪声 LUT，Buffer B 渲染地形，Buffer C 渲染云，Buffer D 做云的 temporal AA，Image 合成后期。教学时应作为 multi-pass environment renderer，而不是单纯山景截图。

Common 里定义了整套控制参数：`TERRAIN_FREQ/HEIGHT`、相机深度和 FOV、太阳速度、云层高度 `CLOUD_BOTTOM/TOP`、云覆盖率、风向、云步数、光照步数、Bayer 矩阵。`writeToPixel` 每帧只允许 4x4 Bayer 网格中的一个像素更新，这是性能设计的核心：昂贵地形和云体不是全分辨率每帧重算，而是跨帧填充和重投影。

Buffer A 只在分辨率变化时重建云噪声。红通道混合 Perlin fBm 和 Worley，绿/蓝通道保存 Worley 细节/反向细节，为 Buffer C 的云 base/detail density 服务。Buffer B 使用 IQ 风格 `terrainFbm`，value noise 导数会抑制过强细节，`raymarchTerrain` 追高度场，`raymarchShadow` 做地形阴影；着色用 rock/grass/snow 三色、太阳漫反射、sky ambient、backlight ambient、specular 和高度雾。Buffer B 的 alpha 存 terrain distance，后面用于判断天空/地形遮挡。

Buffer C 是云体核心。它在地球半径球壳之间求 ray-sphere 交点，用 `CLOUD_STEPS=18` 沿相机射线积分密度；`cloudBase` 从 Buffer A 的 Perlin-Worley 纹理采样，`cloudDetail` 再用 3D Worley fBm 刻蚀边缘；`marchToLight` 用 6 个 cone-sampling 偏移估计向太阳方向的透光。散射积分使用 Sébastien Hillaire 改进写法，维护 `intScatterTrans.rgb` 和 alpha transmittance。蓝噪声起点来自 iChannel3，减少固定步长 banding。

Buffer D 对云做 Marco Salvi/Chris Wyman 风格邻域裁剪：取当前像素和 8 邻域的均值/方差，生成 min/max box，把历史帧 clamp 进去，再以 0.95 混合历史。这一步专门解决体积云跨帧填充带来的噪声和 ghosting。Image pass 对云做 3x3 Gaussian blur，按云 alpha 与 terrain alpha 合成，添加 screen-space light scattering、lens flare、luminance Reinhard tone mapping 和少量噪声。独特亮点是它把“低采样体积云的性能、噪声和稳定性”完整串起来。

## 后续复查重点

- 教学书中拆出“跨帧 Bayer 更新 + temporal clamp”案例，和普通多 pass feedback 区分。
- 可补 Swiss Alps 的 Buffer A/B/C/D/Image 数据流图。
- 前端标签建议补 volumetric-cloud-pipeline、terrain-heightfield、temporal-reprojection-taa、perlin-worley-clouds、multi-pass-environment。
## 质量审计记录

审计结论：这篇应归入 multi-pass environment renderer / terrain heightfield / volumetric clouds with temporal reprojection。它比普通山景复杂得多，真正学习点是低采样体积云如何通过 Bayer 跨帧更新、reprojection 和 TXAA 稳定下来。

教学手册中建议按 buffer 数据流讲：Common 定义地形、太阳、云层高度、Perlin/Worley、Bayer 更新和相机；Buffer A 生成 Perlin-Worley/Worley 云噪声 LUT；Buffer B 用 `terrainFbm/raymarchTerrain/raymarchShadow` 渲染山体，并每帧只更新 4x4 Bayer 中的 1/16 像素；Buffer C 用 `cloudBase/getCloudDensity/marchToLight` 做球壳体积云积分，并用蓝噪声偏移起点；Buffer D 采用 Marco Salvi/Chris Wyman 邻域 min/max 夹取历史帧；Image 做云高斯模糊、light scattering、lens flare 和 Reinhard。

质量边界：源码未见明确许可证。本地样张处于夜间状态，不能代表全昼夜效果；前端应标为需要 settle 帧/历史反馈的体积云案例，教学书应把它作为环境渲染 capstone 处理。
