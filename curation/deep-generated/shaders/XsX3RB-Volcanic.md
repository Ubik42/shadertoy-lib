# Volcanic

```yaml
id: XsX3RB
name: Volcanic
author: iq
source_url: https://www.shadertoy.com/view/XsX3RB
local_folder: assets/love-top-1000/000511-XsX3RB-Volcanic
render_sample: artifacts/render-samples/XsX3RB-Volcanic.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

本地截图可信。画面是外星火山地貌飞行镜头：岩石丘陵、苔藓/矿物色表面、远处红色熔岩/烟云和明显运动模糊。它是 terrain raymarch 加云层体积，不是单纯贴图地表。

## 代码理解

Buffer A 渲染主画面，Image 输出。`noise/fbm4` 由 2D texture 派生 3D 噪声；`displacement` 生成岩石地形，`mapTerrain` 是高度场距离；`raymarchTerrain` 找地表，`calcNormal` 和 `softshadow` 做法线与阴影。`lava` 在 xz 平面生成熔岩图案，混入地表颜色和高亮。

`mapClouds/raymarchClouds` 在地形前后叠加烟云/尘雾；`path/moveCamera/setCamera` 定义飞行相机。后面还计算旧相机并重投影，做运动模糊/temporal 处理。

## 重写简介

一个外星火山地形 shader。它用 texture-based 3D noise 和高度场 raymarch 构造岩石地貌，叠加熔岩图案、三平面纹理、软阴影、云雾体积和飞行相机运动模糊。适合学习程序地形、熔岩材质、云层合成和地景飞行镜头。

## 可复用技巧

- 2D 纹理可以通过坐标组合模拟 3D 噪声。
- terrain 与 clouds 分开 raymarch，能控制遮挡和大气层次。
- 熔岩可作为 mask 混入高亮材质，而不必真实流动。
- 相机重投影是给 flythrough 增加速度感的好办法。

## 局限

- 地形仍是高度场，不支持洞穴或悬空复杂拓扑。
- 火山/熔岩是视觉材质，不是物理热流模拟。
- IQ 版权注释通常较严格，文档用途应限于本地理解。
