# Waterworld

```yaml
id: lsBSWm
name: Waterworld
author: frankenburgh
source_url: https://www.shadertoy.com/view/lsBSWm
local_folder: assets/love-top-1000/000166-lsBSWm-Waterworld
render_sample: artifacts/render-samples/lsBSWm-Waterworld.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是海面、岩石和远景地形组成的水世界。近处水面有波纹、泡沫和亮点，远处地形被空气透视压低对比度，整体是经典 heightmap terrain + water shading。

## 代码理解

单 Image pass，使用多张噪声/纹理输入。`height_map` 先用自写噪声和纹理 octave 生成地形高度，再用 `FLAT_LEVEL=0.525` 控制海岸附近的平整和抬升。`terrain_map` 给岩石/砂岩提供颜色纹理。

水面由 `water_map` 生成：大尺度交叉波形负责主要起伏，9 octave 小波叠加细碎波纹，并带有时间平移。`nautic` 生成泡沫和水面噪声，`particles` 增加闪光点。`test_shadow` 沿光线方向多次查询 `height_map`，用于地形软阴影；`CalcTerrain` 估算法线并输出阴影、坡度等地形数据。

主渲染里鼠标 x 控制 `WATER_LEVEL`，鼠标 y 控制水体清澈度和深水衰减。若地形高于水位就渲染陆地；否则用水面法线扰动 uv，采样水下地形，再混合浅水色、深水色、specular、泡沫、粒子和海岸 fade。

## 重写简介

一个完整的程序化海岸地形 shader。它把 heightmap 地形、水面多尺度波、浅深水混合、泡沫粒子和地形阴影组合成可交互水世界。

## 可复用技巧

- 水下地形可以用水面法线扰动采样坐标，再按深度混合浅水和深水色。
- 海岸泡沫适合由水位和地形高度差驱动，而不是只贴在固定 uv。
- 鼠标参数映射到水位和清澈度，是调试水体 shader 的实用入口。

## 局限

- 水面不是严格反射/折射物理模型，重点是视觉近似。
- 地形和水体逻辑都在单 pass 中，继续扩展到天气、浪花或船只交互时会比较拥挤。
