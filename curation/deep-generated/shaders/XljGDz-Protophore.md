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

## 二次复查记录

Protophore 是“分形硬表面物体 + 程序摄影棚环境光”的优秀 CC0 样本。它的第一印象是黑白金属/陶瓷壳体，但真正决定效果的是几何折叠和 softbox 反射共同工作：如果没有 `GetEnvColor2` 的大面积光源，分形外壳不会有这种产品摄影式高光。

几何由 `sphereIter` 生成。每轮从当前球体出发，计算主球距离，再用 `corners = abs(p)+diagN*radius` 得到立方体八顶点镜像空间；`subtracter` 先挖出内部小球，再用 `abs(ap.x-ap.y)`、`abs(ap.y-ap.z)`、`abs(ap.z-ap.x)` 形成穿过顶点的薄 fin，最后通过 `-smin(-d, subtracter, blender)` 做平滑差集。每轮把 `corners` 旋转并重排，缩小 radius、teeth、finWidth 和 blender，形成递归壳层。

性能结构也很值得讲。主 raymarch 前先用 `SphereIntersect(camPos, rayVec, vec3(0), 5.6)` 裁掉完全错过包围球的射线；命中后最多 290 步，步长乘 0.7，因为分形变形破坏了严格距离估计。`distAndMat.y` 记录迭代层/material，着色时用它给不同层微调颜色，最内层 `y==6.0` 变成粉紫高亮。

布光层是教学重点：`GetEnvColor2` 人工构造顶部矩形 softbox、侧向紫灯、侧向黄灯和底部反弹渐变。命中表面后计算多尺度 AO、反射方向，并沿反射方向做一小段二次 march 得到自遮挡 `sunShadow`，然后把环境反射乘 AO 加回。它说明不使用 HDR 贴图也能做出强烈 studio lighting，只要环境函数足够有形状。

## 后续复查重点

- 教学书中和 Flux Core、Reflective fractal、lighting/material 章节交叉引用。
- 可补“程序 softbox 环境贴图如何塑造反射材质”的示意。
- 前端标签建议补 reflective-fractal-object、studio-lighting-envmap、cc0-template。
## 质量审计记录

审计结论：这篇应归入 reflective fractal object / procedural studio lighting。几何是球形递归折叠分形，但最终质感主要来自 `GetEnvColor2` 的程序 softbox、侧向彩灯和一次反射 march。

教学手册中建议把“形体”和“布光”分开教：`sphereIter` 通过角点镜像、内部小球差集和薄 fin 递归生成硬壳；`SphereIntersect` 先裁掉包围球外射线，主 march 因分形变形使用 0.7 步长和 290 步上限；命中后多尺度 AO 保留缝隙，沿 `reflect(rayVec,normal)` 再 march 一段得到反射遮挡。`GetEnvColor2` 构造顶部矩形 softbox、紫/黄侧灯和底部反弹渐变，是产品摄影式高光的真正来源。

质量边界：源码 CC0，适合可读化改写和工程实验；但它是强风格的 studio lighting 近似，不是严格 PBR 材质验证。教学书中要把它和普通 Fresnel/refraction 案例区分开。
