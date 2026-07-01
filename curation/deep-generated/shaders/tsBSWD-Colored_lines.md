# Colored lines

```yaml
id: tsBSWD
name: Colored lines
author: hamtarodeluxe
source_url: https://www.shadertoy.com/view/tsBSWD
local_folder: assets/love-top-1000/000221-tsBSWD-Colored_lines
render_sample: artifacts/render-samples/tsBSWD-Colored_lines.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑底上的彩色线束，主体像一条被扭转的发光带，黄绿、橙红、紫粉平行线沿着空间弯曲。它不是普通 2D 线条后处理，而是把二维 IFS 距离场放进三维相机里做 raymarch，所以画面会有深度、遮挡和柔焦感。

## 代码理解

Buffer A 负责主体渲染。`sd2d` 对平面坐标反复做折叠、旋转、缩放和平移，`p.x < 0`、`p.y < 0`、`p.x - p.y < 0` 这些折叠分支同时累积 RGB 颜色计数，最后用 `length(p)-RADIUS` 得到距离。`map` 把三维点的 `xz` 输入这个 2D IFS，并用 `p.y` 作为时间/偏移参数，让图案沿高度方向变化。

主循环从绕 Y 轴旋转的相机出发做 sphere tracing，命中后按最近距离记录颜色，并用二次 march 做软阴影。Image pass 只采样 Buffer A，做一个二维卷积模糊，再用 buffer 的深度值混合清晰图和模糊图，形成 bloom 与景深。

## 重写简介

一个把 2D IFS 折叠图案转成空间线束的 raymarch shader。它用折叠次数生成颜色，用距离场命中和软阴影塑造体积感，再在 image pass 中通过模糊和深度混合做出发光与景深。

## 可复用技巧

- 2D IFS 不一定只当平面图案，可以作为三维距离场的一层切片来 march。
- 折叠分支计数可以直接变成结构颜色，比外部调色板更贴合形体。
- 在 buffer alpha 里保存 ray distance，后处理就能做轻量景深。

## 局限

- 未见明确授权条款，先作为个人理解和技术索引资料保留。
- 静帧已经能看出结构，但动画里折叠旋转和景深变化更关键。
