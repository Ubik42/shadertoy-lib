# Elevated

```yaml
id: MdX3Rr
name: Elevated
author: iq
source_url: https://www.shadertoy.com/view/MdX3Rr
local_folder: assets/love-top-1000/000787-MdX3Rr-Elevated
render_sample: artifacts/render-samples/MdX3Rr-Elevated.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是高速飞越雪山/岩山。前景山坡因为运动和景深略糊，远处山脊清晰，天空有淡云。画面有强烈 demo flythrough 感，地形尺度比 Seascape/Rainforest 更宏大。

## 代码理解

Buffer A + Image。Buffer A 做主要地形渲染，Image pass 读取 buffer 并做模糊/重投影类后处理。地形是高度场：

- `terrainH` / `terrainM` / `terrainL` 是不同精度高度函数。
- `noised` 提供带解析导数的噪声。
- `raycast` / `render` 负责地形求交、软阴影、雾和户外光照。
- `camPath` / `moveCamera` 控制飞行路径。

它是 2009 demo Elevated 的 raymarched 版本，重点是地形 marching、户外光照和相机路径。

## 重写简介

一个程序化山地飞行场景。它用噪声高度场生成大尺度山脉，通过不同精度的高度函数控制 raymarch、法线和细节，再加上户外光照、雾、云和相机飞行路径，形成高速穿越山谷的 demo 场景。适合学习 terrain marching、解析噪声导数和飞行镜头构图。

## 可复用技巧

- 地形 shader 应区分低/中/高精度高度函数，兼顾速度和细节。
- 相机路径是效果的一部分，不是附属功能。
- 雾和远景云能隐藏高度场远处细节不足。

## 局限

- 用途限制严格；本地理解可以，后续训练/公开使用要过滤。
- 固定飞行路径调校充分，自由相机下不一定稳定。

