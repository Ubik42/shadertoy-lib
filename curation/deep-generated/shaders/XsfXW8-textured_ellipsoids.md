# textured ellipsoids

```yaml
id: XsfXW8
name: textured ellipsoids
author: FabriceNeyret2
source_url: https://www.shadertoy.com/view/XsfXW8
local_folder: assets/love-top-1000/000239-XsfXW8-textured_ellipsoids
render_sample: artifacts/render-samples/XsfXW8-textured_ellipsoids.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

当前截图是渐变天空中的一团柔软灰白椭球云状物。它看上去像一个低成本体积云/烟团，不是严格 raymarched 体积，而是用透明椭球伪装出来的 hypertexture。

## 代码理解

代码明确引用 Gardner 1985 的 textured ellipsoids 思路：先用 `intersect_ellipsoid` 求射线与椭球的交点、法线和穿透厚度 `l`。`draw_obj` 再取表面点 `P`、中点 `Pm`、法线 `N` 和视线方向，分别计算 silhouette 项 `As` 和 interior 项 `Ai`。

关键是透明度不是固定体密度，而由两个因素控制：一是 `nd = -dot(N,D)`，即轮廓处视线与表面法线夹角造成的 silhouette fade；二是穿透厚度和内部噪声 `ni` 造成的 interior opacity。二者组合后用 alpha 混合到天空背景。空格键可切换把 interior 和 silhouette 分开展示。

## 重写简介

一个 Gardner textured ellipsoid/hypertexture 演示 shader。它用解析椭球相交得到交点、法线和厚度，再用视角相关轮廓透明度、内部厚度和 fbm 噪声伪造体积云团，展示如何用简单椭球假装复杂半透明体。

## 可复用技巧

- 椭球交点的厚度 `l` 可直接近似体积吸收深度。
- 透明度在 silhouette 处按 `dot(N,Eye)` 衰减，能避免椭球边缘硬轮廓。
- 表面点和内部中点分别采噪声，可把外轮廓和内部云纹分开控制。
- 把 interior/silhouette 分屏展示是理解算法的好教学方式。

## 局限

- 源码包含 IQ 噪声片段，标注 CC BY-NC-SA 3.0。
- 这是假体积，不会产生真实多重散射或复杂遮挡。
- 当前截图只展示默认合成模式，未验证键盘切换模式。
