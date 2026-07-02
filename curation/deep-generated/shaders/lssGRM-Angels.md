# Angels

```yaml
id: lssGRM
name: Angels
author: iq
source_url: https://www.shadertoy.com/view/lssGRM
local_folder: assets/love-top-1000/000172-lssGRM-Angels
render_sample: artifacts/render-samples/lssGRM-Angels.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图像一群白灰色鸟翼或天使形体从雾里穿过，近处有几片深色翅膀掠过画面。画面并没有明确实体角色，而是用重复的折叠形体、雾和背光构造出“飞翔群像”的感觉。

## 代码理解

单 Image pass，无外部输入。`map` 是核心：先按 `p.xz/50` 分格，用 hash 给每个格子随机相位和横向偏移，再让 `p.y` 随 `iTime` 向下漂移，形成大量重复下落/飞行的形体。局部建模用固定轴 `axis` 的旋转矩阵，循环 16 次执行 `p = roma * abs(p); p.y -= 1.0`，这是典型折叠分形/IFS 手法，最后用压扁的 `length(p*vec3(1,.1,1))-.75` 形成薄片状羽翼。

`raycast` 最多 200 步，但每步用 `0.6*min(distance,5)` 保守推进。着色部分用大 epsilon 法线、16 次随机半球 AO、128 步 soft shadow、背光、Fresnel 和雾。相机绕场景旋转，并对屏幕坐标做一段非线性广角变换，让边缘更有飞行掠过感。

## 重写简介

一个用重复折叠 SDF 制作的群体飞翔场景。它把空间切成大格子，每格里放一个随时间移动的折叠羽翼形体，再用雾、逆光、AO 和广角相机做出天使/鸟群从雾中穿过的画面。

## 可复用技巧

- 大量相似物体可以用网格 repeat 加 per-cell hash 做相位和偏移。
- `abs` 折叠加固定轴旋转是生成羽翼、树枝、骨架感形体的低成本方法。
- 对抽象薄片形体，雾和背光比复杂材质更重要。
- AO 用随机方向采样可以给分形折叠结构补足体积感。

## 局限

- 形体语义来自构图和标题，单个 SDF 本身并不像完整天使模型。
- 法线 epsilon 较大，适合柔化造型，但不适合精细表面。
- 原作者版权限制严格，适合学习分析和链接引用，不适合直接复用发布。
