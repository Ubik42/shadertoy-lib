# Starry planes

```yaml
id: MfjyWK
name: Starry planes
author: mrange
source_url: https://www.shadertoy.com/view/MfjyWK
local_folder: assets/love-top-1000/000307-MfjyWK-Starry_planes
render_sample: artifacts/render-samples/MfjyWK-Starry_planes.png
deep_status: reviewed_visual_and_code_cc0_plane_marching_alpha_slice_tunnel_quality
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

## 二次复查记录

Starry planes 是“plane marching / 切片隧道”的干净样本。它既不是体积 raymarch，也不是 SDF 实体追踪，而是沿相机路径逐个求射线与等距 z 平面的交点，在每个平面上绘制 2D 图案并做 alpha 合成。这个结构非常适合教学“伪三维切片空间”。

`color` 函数从当前 `ro.z` 算出未来的平面编号，循环到 `furthest`，每次用 `(pz - aro.z) / rd.z` 得到当前 ray 命中平面的距离。命中点 `pp` 被减去 `offset(pp.z).xy`，也就是把平面内容绑定到一条弯曲路径上。`plane` 内部再用 `star5`、半径条纹和 palette 生成半透明星形片。

相机和图案旋转来自路径导数。`doffset` 决定相机前向 `ww`，`ddoffset` 和 `doffset` 的组合影响平面内图案旋转，避免所有星形切片像死板的 billboard。`alphaBlend` 从远到近累计透明度，`acol.w > .95` 时提前退出，是这个切片渲染的性能关键。

手册中应强调 plane marching 的适用范围：当视觉目标是穿过一层层门、符号、光片、UI 切片时，它比完整 raymarch 更直接；当需要实体侧面、遮挡厚度或自由视角时，它会暴露“只是平面”的本质。

## 后续复查重点

- 可与 Interstellar 的网格星点、Volumetric Lines 的体积线做对照，整理“点采样、平面切片、体积采样”三种空间感来源。
- 适合增加 CC0 可复用提示，作为教学模板候选。
- 前端标签建议增加 plane-marching、alpha-slices、star-sdf-tunnel。

## 质量审计记录

这篇应归入“plane marching / alpha 切片隧道”，不是体积 raymarch 或实体 SDF 场景。画面中的星形空间来自一层层半透明平面沿路径排列，每个平面上再画 2D 五角星 SDF 和同心色带。

`color()` 从当前相机 z 位置计算未来平面编号，逐层求 ray 与等距 z 平面的交点，再调用 `plane()` 生成该切片颜色和 alpha。`alphaBlend()` 从远到近累积，并在不透明度接近 1 时提前退出。这个过程比通用 raymarch 更像“逐层门片合成”，非常适合符号隧道、UI 光片、舞台切片和音乐视觉。

路径函数 `offset/doffset/ddoffset` 同时服务于相机朝向和平面局部旋转，让切片不只是机械 billboard。`star5()` 来自 IQ MIT 2D distance function，主 shader 描述为 CC0；源码还包含未知许可的 ACES 近似片段，复用时应分别保留来源。

教材里应明确它的结构限制：从正向穿行时空间感强，侧向或自由视角会暴露平面切片本质；如果需要厚度、遮挡和实体侧面，应切换到 SDF/mesh/体积方案。
