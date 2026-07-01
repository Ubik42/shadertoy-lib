# Menger Journey

```yaml
id: Mdf3z7
name: Menger Journey
author: Syntopia
source_url: https://www.shadertoy.com/view/Mdf3z7
local_folder: assets/love-top-1000/000269-Mdf3z7-Menger_Journey
render_sample: artifacts/render-samples/Mdf3z7-Menger_Journey.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图像在巨大 Menger 海绵建筑群中穿行。画面充满层层嵌套的方形孔洞、柱廊、阶梯状边框和尖塔结构，中央是黑色深洞，左右有冷暖光照差异。它的复杂度来自分形重复，而不是独立模型数量。

## 代码理解

核心是 `DE` 距离估计函数。它先用 `abs(1.0 - mod(z, 2.0))` 把 3D 空间折叠成无限平铺，再进行 7 次左右的 KIFS/Menger 迭代，把坐标折叠、缩放和重新排序，得到无限细分的建筑化几何。`rayMarch` 用这个距离估计前进，并加入随机 jitter 减少 banding。

着色相对朴素：`getNormal` 用有限差分估算法线，`getColor` 返回白色，`getLight` 使用两组方向光，AO 则从 raymarch 步数和命中距离推导。镜头 `camPos` 随时间沿 x 方向推进，所以作品像一次穿越分形城市的飞行。

## 重写简介

一个经典 Menger/KIFS 分形飞行 shader。它用空间折叠和迭代距离估计生成无限嵌套的方孔建筑，再通过 raymarch、有限差分法线、简单双光源和镜头推进，形成穿越分形城市的旅程。

## 可复用技巧

- Menger 类场景的复杂度主要来自折叠和迭代，不需要资产。
- 对非严格 signed distance 的分形，可以在求法线时稍微 backstep。
- 用随机初始步长 jitter 可以缓解分形 marching 的层带。
- 单色材质配强结构阴影，足以表现高复杂分形。

## 局限

- 几何不可局部编辑，改变参数会整体改变分形结构。
- `getColor` 基本是白色，材质表达弱于几何表达。
- 视觉依赖飞行镜头，静态截图会丢失“旅程”的时间感。

