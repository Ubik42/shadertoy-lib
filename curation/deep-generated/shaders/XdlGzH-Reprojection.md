# Reprojection

```yaml
id: XdlGzH
name: Reprojection
author: P_Malin
source_url: https://www.shadertoy.com/view/XdlGzH
local_folder: assets/love-top-1000/000229-XdlGzH-Reprojection
render_sample: artifacts/render-samples/XdlGzH-Reprojection.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图像一张伦敦街景照片被投影到简单 3D 场景上。路面、建筑立面和柱子位置有明显的三维断裂，中心竖向边界处可以看到投影在不同几何面的不连续。它的重点不是生成街景，而是展示 2D 图像如何贴回 3D 结构。

## 代码理解

`GetDistanceScene` 定义了若干 box/墙面/路面组成的简单距离场，并返回对象 id 以及可能的局部参数。`Raymarch` 从相机射线求交，`GetCameraRayLookat` 构造看向兴趣点的相机。`GetColor` 命中场景后，根据命中位置、物体 id 和投影坐标从输入 texture 中采样。

描述里说“Click in window to see grid over 3d scene”，说明它还支持点击显示网格，帮助检查投影在几何上的落点。截图中的街景来自外部纹理，shader 的价值在于 reprojection 过程：把 2D 图像重新映射到 raymarched 3D proxy geometry 上。

## 重写简介

一个 2D 图像到 3D proxy 场景的重投影 demo。它用 raymarch 命中简单建筑/路面距离场，再根据命中点和对象参数从原始街景纹理取样，让平面照片呈现出可转视角的三维断裂和投影关系。

## 可复用技巧

- 简单 box proxy geometry 就能解释一部分照片透视，用于图像空间重建演示。
- 命中函数除了距离，还可以返回 object id 和局部参数，方便不同面使用不同 UV。
- 网格 overlay 是调试 reprojection 是否稳定的好办法。
- 这类 shader 适合做图像到粗 3D 的教学样例。

## 局限

- 源码中未看到明确许可声明，且输入街景纹理来源需要单独追踪。
- 场景几何只是近似 proxy，不是完整城市模型。
- 分类时应标为 image reprojection / proxy geometry / raymarch mapping。
