# Cross-Galactic Ocean

```yaml
id: 4l2XWh
name: Cross-Galactic Ocean
author: Klems
source_url: https://www.shadertoy.com/view/4l2XWh
local_folder: assets/love-top-1000/000153-4l2XWh-Cross-Galactic_Ocean
render_sample: artifacts/render-samples/4l2XWh-Cross-Galactic_Ocean.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是复古科幻海面：蓝色网格海浪一直延伸到地平线，远处有粉橙色条纹太阳和星空，整体像 80 年代 synthwave 海洋。

## 代码理解

Image pass 的海面来自“畸变网格的 Voronoi 图”。`grid` 对当前平面坐标周围 3x3 cell 找最近和次近中心，每个中心会随时间用 sin/noise 轻微漂移。`de` 把最近 cell 的距离变成波面高度，返回当前点到这个高度场的距离。

相机先构造一个低视角射线，并支持鼠标旋转。朝上射线直接走 `getBackgroundColor`，它由星空、扫描线、太阳盘和地平线混合构成。朝下射线先投影到 z=0 平面附近，减少 march 次数，再迭代 `de` 命中海面。

命中后 `getWaveColor` 用最近和次近 Voronoi 距离差表示“离 cell 边界多近”。边界附近更偏蓝白，远处逐步混入反射天空，并叠加屏幕空间扫描线，所以海面既像波浪也像发光网格。

Sound pass 分两层：`getWaveSound` 对白噪声做 41 点低通卷积，得到海浪噪声；`getSynth` 用简易音阶、分段包络和左右声道 panning 生成合成器底色。

## 重写简介

一个把 Voronoi cell 边界当成海面网格的复古海洋 shader。它用漂移网格构造高度场，用最近/次近距离差着色边缘，再用星空、太阳和低通白噪声补出完整音画氛围。

## 可复用技巧

- 最近点和次近点的距离差可以直接当 Voronoi 边缘强度。
- 从相机到 z=0 的预投影能减少低视角高度场 march 的空跑。
- 非物理海面可以用反射天空和扫描线提升“发光网格”风格。
- 海浪声可用白噪声加低通窗口快速近似。

## 局限

- 海浪是 Voronoi/网格造型，不是连续物理波谱。
- 法线由 cell 中心到当前点的关系近似，边界处风格化强于真实反射。
- Sound pass 与画面共享风格但没有严格按视觉波形同步。
