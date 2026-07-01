# Wolfenstein 3D

```yaml
id: 4sfGWX
name: Wolfenstein 3D
author: reinder
source_url: https://www.shadertoy.com/view/4sfGWX
local_folder: assets/love-top-1000/000239-4sfGWX-Wolfenstein_3D
render_sample: artifacts/render-samples/4sfGWX-Wolfenstein_3D.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是经典 Wolfenstein 3D 风格走廊：低分辨率蓝色门、木墙、灰地面和红旗贴图都由程序生成，视觉上非常接近早期 FPS 的 raycaster。

## 代码理解

这个 shader 的重点是 textureless：`getMaterialColor` 用大量 `onRect`、`onCircle`、`onLine`、bevel 和 hash 直接生成砖墙、蓝门、木墙、门框、旗帜等材质图案，没有外部贴图。`getObjectColor` 用同类 2D 图形函数生成灯等 sprite。

空间结构由 `isWall`、`isDoor`、`isObject` 和 `map` 在 2D 网格上判断。`castRay` 沿 xz 平面做格子穿越，遇到墙或门后用命中面法线和局部 uv 调用 `getColorForPosition`，对象则用 `intersectSprite` 做 billboard 相交。`path` 让相机按房间节奏移动。

## 重写简介

一个纯程序贴图的 Wolfenstein 3D raycaster。它在 2D 网格里行进射线，命中墙、门或 sprite 后用手写图形函数实时生成低分辨率材质，复现经典 FPS 走廊、门板、木墙和旗帜效果。

## 可复用技巧

- 早期 raycaster 可用 2D 网格 DDA + 局部 uv 材质函数实现。
- 低分辨率纹理可以完全由 `onRect/onLine/onCircle` 等屏幕图形函数生成。
- sprite 物体可用 billboard 线段相交，不必建模。
- 最后做量化/抖动能强化 8-bit/早期 3D 风格。

## 局限

- 源码标注 CC BY-NC-SA 4.0。
- Wolfenstein 3D 属于 id Software 既有游戏 IP，公开复用画面元素需注意。
- 适合复古 raycaster 学习，不是现代 3D 场景管线。
