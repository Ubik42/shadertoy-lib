# Lindenmayer Systems

```yaml
id: XtyGzh
name: Lindenmayer Systems
author: sillsm
source_url: https://www.shadertoy.com/view/XtyGzh
local_folder: assets/love-top-1000/000151-XtyGzh-Lindenmayer_Systems
thumbnail: assets/love-top-1000/000151-XtyGzh-Lindenmayer_Systems/thumbnail.jpg
render_sample: artifacts/render-samples/XtyGzh-Lindenmayer_Systems.png
deep_status: reviewed_visual_and_code_mit
draft_source: curation/generated/shaders/XtyGzh-Lindenmayer_Systems.md
```

## 视觉判断

本地截图显示三棵白色分形树排列在黑色背景上。左、中、右三棵树使用不同的分支规则：左侧更像开阔树冠，中间枝叶更密，右侧更偏干枯的斜向枝条。画面没有地面、天空或体积效果，核心是 2D L-system / IFS 树形距离场的可视化。

它适合归入 patterns-geometry、shader-fundamentals、fractal-folding 和 water-terrain-nature 中的植被子类。草稿里把它归到体积渲染和音频响应是不准确的，源码没有音频输入，也没有体积积分。

## 代码理解

单 Image pass，无外部输入。源码用 2D 齐次矩阵 `Rot` 和 `Disp` 表示旋转与平移，用 `sdCappedCylinder` 绘制枝条段。`left`、`center`、`right` 分别实现三套 bracketed OL-system 风格的树形规则。

每棵树不是递归函数，而是把路径编号 `c` 解释成 n 叉树路径。内层循环逐级计算当前分支要走哪个 rule，并把采样点反向变换到对应局部坐标，再对一段 capped cylinder 求距离。`iTime` 进入部分旋转矩阵，给分支添加 breeze 摆动。为了节省计算，每一级用线段附近的粗 bounding noodle 做 early bail out。

`mainImage` 把 UV 放大后分别采样三棵树的距离场，取最小距离，再用 `clamp(d, 0, .04)` 把距离转成白色枝条覆盖率。没有真实厚度光照，视觉边缘主要来自距离场抗锯齿。

## 重写简介

Lindenmayer Systems 是一个 2D L-system 分形树 shader。它用路径编码遍历分支规则，用旋转/平移矩阵把采样点映射到每一级枝条局部空间，再以 capped cylinder 距离场画出树干和枝条。适合学习 L-system、IFS 路径展开、2D SDF 图形和风吹枝条动画。

## 可复用技巧

- 用整数路径编号替代递归，可以在 GLSL 固定循环里遍历 L-system 分支。
- 把分支变换写成矩阵组合，规则更接近形式文法。
- capped cylinder 是画树枝、藤蔓、线稿结构的基础 2D SDF。
- 对分支段做 early bail out，能让高层级树形在片元里保持可运行。
- `iTime` 只改局部分支旋转，就能产生轻微风动而不破坏整体结构。

## 局限

- 这是黑底白线的算法展示，不包含树叶材质、树干纹理、光照或场景融合。
- Bounding volume 注释也说明优化并不精确，复杂规则扩展后可能有性能问题。
- 只展示三套固定规则，没有交互式改写公理或产生式。
- 本条目已完成源码和本地截图复核，源码声明 MIT 许可证。

## 复核证据

- 本地截图：`artifacts/render-samples/XtyGzh-Lindenmayer_Systems.png`
- 本地源码：`assets/love-top-1000/000151-XtyGzh-Lindenmayer_Systems/image.glsl`
- Pass：single image pass，无外部输入。
