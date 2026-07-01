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
