# Rainforest

```yaml
id: 4ttSWf
name: Rainforest
author: iq
source_url: https://www.shadertoy.com/view/4ttSWf
local_folder: assets/love-top-1000/001336-4ttSWf-Rainforest
render_sample: artifacts/render-samples/4ttSWf-Rainforest.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是完整的自然景观构图：前景绿色山脊，中景密集森林覆盖山谷，远处有陡峭山壁和云层，阳光从右上方照亮山体。画面最强的地方是“整体摄影感”：山谷层次、云影、暖色阳光和远景雾化配合得很好。

没有任何模型数据。树不是单棵模型，而是远景椭球体和噪声在分辨率下形成的森林错觉。

## 代码理解

它是 Buffer A 自反馈 + Image 后处理。Image pass 只采样 Buffer A 并加暗角；核心全部在 Buffer A。

Buffer A 分为几个明确模块：

- hash/noise/fbm，并且有 analytic derivative 版本。
- `terrainMap` / `terrainMapD` 生成高度场和解析法线。
- `treesMap` 用网格 hash 放置椭球树冠，再用噪声扭曲。
- `cloudsMap` / `renderClouds` 生成云体和云影。
- 主函数先 raymarch 地形和树 envelope，再根据命中对象分开着色。
- 末尾读取上一帧 camera matrix 和颜色，做 reprojection 平滑。

## 重写简介

一个程序化山地雨林渲染器。它用 fbm 高度场塑造山谷和崖壁，用椭球 SDF 加噪声伪装远景树冠，用解析导数计算地形和云的法线，再通过云影、雾、调色和上一帧重投影形成稳定的摄影感画面。它不是多 pass 分层画山和树，而是一个大 Buffer pass 中完成场景求交、着色和时间平滑。

## 可复用技巧

- 复杂自然场景可以靠“高度场 + 远景假植被 + 云层 + 调色”组合出来。
- 解析噪声导数能让地形和云法线更稳。
- 远处树木不必建模，用椭球体群和噪声就能读成森林。
- 自反馈 buffer 可以用来稳定昂贵场景。

## 局限

- 构图强绑定固定相机，移近后树会暴露为假椭球。
- 代码注释有严格用途限制；本地理解可以，后续训练/公开/商用要过滤。
- 本地截图需要等待几秒，单帧早期结果不够代表最终质量。

