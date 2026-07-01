# Protophore

```yaml
id: XljGDz
name: Protophore
author: otaviogood
source_url: https://www.shadertoy.com/view/XljGDz
local_folder: assets/love-top-1000/000236-XljGDz-Protophore
render_sample: artifacts/render-samples/XljGDz-Protophore.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个高反射的黑白分形球体，像被切开和卷曲的未来机械外壳。主体表面有大块银白色光滑壳层，内部是暗色嵌套小球和紫粉高光。背景不是复杂场景，而是摄影棚式软箱光和地面反光，重点在材质与布光。

## 代码理解

几何由 `sphereIter` 生成，它反复用球形/半径参数折叠空间，`DistanceToObject` 只需调用这个分形距离函数就能得到主体。渲染前先用 `SphereIntersect` 与包围球相交，命中包围球后才开始最多 290 步的 raymarch，减少空射线成本。

真正决定观感的是布光。源码明确把 `GetEnvColor2` 当作程序化环境贴图：顶部是巨大的矩形 softbox，侧面有紫色和黄色条形光，底部还有从上到下的渐变来模拟地面反弹光。命中表面后计算法线、多层 ambient occlusion，并沿反射方向再追踪一小段，用 `GetEnvColor2(ref, sunDir)` 给 glossy 反射上色。因此它不是“分形本身很亮”，而是用摄影棚反射塑造出运动汽车广告那种硬壳质感。

## 重写简介

一个摄影棚布光的反射分形物体。shader 用球形折叠距离场生成多层嵌套外壳，再用程序化 softbox、侧向彩色灯和一次反射 raymarch 把它渲染成黑白高光强烈的概念产品模型。

## 可复用技巧

- 用包围球提前裁剪分形 raymarch，可以显著减少无效步进。
- 程序化环境光足以产生产品摄影式反射，不一定需要 HDR 贴图。
- 多尺度 AO 能让分形内部缝隙保持深度。
- 反射再 march 一次可以让自遮挡和内部结构出现在高光里。

## 局限

- 源码标注 CC0，可自由复用但仍应保留作者信息以便追踪来源。
- 主要价值在几何和布光，不适合训练为真实物理材质范例。
- 分形结构语义抽象，分类时应标为 reflective fractal object / studio lighting。
