# Moana Water Shader

```yaml
id: wlsyzH
name: Moana Water Shader
author: suyoku
source_url: https://www.shadertoy.com/view/wlsyzH
local_folder: assets/love-top-1000/000150-wlsyzH-Moana_Water_Shader
thumbnail: assets/love-top-1000/000150-wlsyzH-Moana_Water_Shader/thumbnail.jpg
render_sample: artifacts/render-samples/wlsyzH-Moana_Water_Shader.png
deep_status: reviewed_visual_and_code
draft_source: curation/generated/shaders/wlsyzH-Moana_Water_Shader.md
```

## 视觉判断

本地截图显示浅海泻湖视角：前景沙滩和浅滩被青绿色水体覆盖，中景水面形成透明波峰，远处有岩石/珊瑚块和柔和云层天空。它是一个强调折射、吸收、泡沫和湿沙反射的水体教学 shader。

应归入 water-terrain-nature、volumetric-clouds、lighting-materials、raymarching-sdf、postprocessing 和 interaction-game-ui。

## 代码理解

结构是 Buffer A 渲染整幅画面，Image pass 只把 Buffer A 拷贝到屏幕。Buffer A 里同时保存可交互水体参数：折射率 `WaterIor`、湍流 `WaterTurbulence`、吸收 `WaterAbsorption` 和 `WaterColor`。第 0 行前几个像素用来持久化这些参数，键盘可实时调节并编码/解码水色。

水面不是单纯高度图，而是 SDF 体积。`QueryOceanDistanceField` 把正弦大波、fbm 湍流和平面水位相加；`QueryVolumetricDistanceField` 再用球形体积和地面平面做平滑差集/并集，形成大片透明水体。`IntersectVolumetric` 先 sphere trace 找入口，再用二分细化边界。

`Render` 先求不透明场景的沙地、岩石和水面近似上界，再处理进入水体后的路径。第一次进入时计算水面法线、Fresnel、反射和折射；靠近地面时用 Voronoi/noise 生成 white water。水中 march 时使用 Beer-Lambert 吸收，根据步长累积水色、太阳光和近似阴影；离开水体时再处理内部反射或再次折射。

## 重写简介

Moana Water Shader 是一个可交互的体积水体 shader。它用 SDF 水面入口、折射路径、Beer-Lambert 吸收、白浪泡沫、湿沙反射和云层天空组合出浅海泻湖效果，适合学习透明水体的完整渲染链路。

## 可复用技巧

- 把水体参数写进 buffer 像素，可以在纯 shader 环境里做持久化交互。
- 水面入口用 sphere trace，命中后用二分细化，能减少水面边缘跳动。
- 水体颜色主要来自路径长度上的吸收和散射，不只是表面贴色。
- 靠近岸边的 white water 可以由高度差、Voronoi 和噪声共同驱动。
- 湿沙可用低 roughness + Fresnel 天空反射增强真实感。

## 局限

- 主要逻辑集中在一个很长的 Buffer A，阅读和改写成本较高。
- keyboard 输入在本地 viewer 中属于 visual-only 支持，默认截图没有覆盖参数调节流程。
- SDF 水体是视觉近似，不是真实流体模拟。
- 源码没有明确整体许可证标记，后续复用应保留来源链接。
- 本条目已完成源码和本地截图复核。

## 复核证据

- 本地截图：`artifacts/render-samples/wlsyzH-Moana_Water_Shader.png`
- 本地源码：`assets/love-top-1000/000150-wlsyzH-Moana_Water_Shader/buffer_a.glsl`、`image.glsl`
- 输入资源：`buffer` x2、`keyboard` x1；本地预览标记为 visual-only。
