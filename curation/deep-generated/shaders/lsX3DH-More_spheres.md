# More spheres

```yaml
id: lsX3DH
name: More spheres
author: reinder
source_url: https://www.shadertoy.com/view/lsX3DH
local_folder: assets/love-top-1000/000187-lsX3DH-More_spheres
render_sample: artifacts/render-samples/lsX3DH-More_spheres.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是明亮白色空间里大量彩色球体散落和漂浮，近处球体有柔和阴影，远处有明显景深模糊和采样噪声。画面是 path tracing 教学风格：简单几何、多彩材质、运动模糊和 DOF 都清楚可见。

球的数量很多，但主体不是 SDF，而是显式球/平面求交和随机采样的 path tracer。

## 代码理解

单 Image pass，无外部资源。`intersectPlane` 和 `intersectUnitSphere` 做解析求交，`getSpherePosition`/`getMovingSpherePosition` 在网格中生成静态和运动球，`getSphereColor` 给每个格子随机颜色。`trace` 遍历网格附近候选球，返回最近命中、法线、距离和材质。

`mainImage` 中多 sample 构造随机相机射线，包含 depth of field；命中后用 `cosWeightedRandomHemisphereDirection2` 进行半球重要性采样，多次 bounce 累积路径追踪颜色。运动球位置随时间采样，因此可呈现 motion blur。

## 重写简介

一个简单但完整的彩球 path tracer。它用解析球/平面求交生成大量随机球体，结合 DOF、motion blur、余弦半球采样和多次反弹，展示 path tracing 基础效果。

## 可复用技巧

- 对球和平面，解析求交比 raymarch 更简单也更准确。
- 网格分区可减少需要测试的球数量，是大量随机球体的基础优化。
- DOF 通过镜头孔径随机偏移射线实现，motion blur 通过时间随机采样实现。
- 余弦加权半球采样是 diffuse path tracing 的基础模板。

## 局限

- 单 pass 没有跨帧累积，截图噪声明显。
- 场景几何简单，重点在采样算法而非复杂材质。
- 权利标记含 creative commons/commercial restriction，公开用途要过滤。
