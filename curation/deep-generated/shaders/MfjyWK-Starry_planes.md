# Starry planes

```yaml
id: MfjyWK
name: Starry planes
author: mrange
source_url: https://www.shadertoy.com/view/MfjyWK
local_folder: assets/love-top-1000/000307-MfjyWK-Starry_planes
render_sample: artifacts/render-samples/MfjyWK-Starry_planes.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图像穿过一串嵌套的星形平面。中央是层层向内收缩的五角星隧道，白色描边很亮，内部有红黄蓝等彩色带，周围还有同心细线，整体像星形纸片在深度方向排列成通道。

## 代码理解

单 Image pass，作者标注 CC0。它是一个 plane marcher：相机沿 `offset(z)` 定义的路径前进，每隔 `planeDist` 放置一个横截平面。`star5` 是五角星 2D SDF；`plane` 把当前平面交点减去路径 offset，再用路径导数带来的旋转量扭转局部坐标，画出星形边界、内部同心色带和 alpha。

`color` 沿 ray 的 z 方向逐层求与未来平面的交点，调用 `plane` 得到带 alpha 的星形片，再用 `alphaBlend` 从远到近合成，直到不透明度接近 1。最后 `mainImage` 用路径导数构建相机 basis，并用 ACES + sqrt 输出。

## 重写简介

一个 CC0 的星形平面隧道。它不是 raymarch 体积，而是沿相机路径逐个求与等距 z 平面的交点，在每个平面上用五角星 SDF 和同心色带生成半透明星形片，再按 alpha 从远到近叠成发光的星形通道。

## 可复用技巧

- 对规则切片隧道，plane marching 比通用 SDF raymarch 更直接。
- 路径的一阶/二阶导数可用于相机朝向和局部图案旋转，减少隧道僵硬感。
- 2D SDF 图案加 alpha blend 可以快速构造“穿过层层图形”的 3D 体验。
- CC0 适合作为可复用的 plane-march 教学样本。

## 局限

- 场景由离散平面组成，不是真实体积或实体几何。
- 只适合沿路径前进的隧道/切片类效果，侧向观察会露出结构限制。
- 图案强绑定五角星，复用时应把 `star5` 替换成可参数化 SDF。

