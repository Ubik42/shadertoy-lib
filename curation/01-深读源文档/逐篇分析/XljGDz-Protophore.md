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

## 简介

一个摄影棚布光的反射分形物体。shader 用球形折叠距离场生成多层嵌套外壳，再用程序化 softbox、侧向彩色灯和一次反射 raymarch 把它渲染成黑白高光强烈的概念产品模型。

## 视觉理解

截图是一个高反射的黑白分形球体，像被切开和卷曲的未来机械外壳。主体表面有大块银白色光滑壳层，内部是暗色嵌套小球和紫粉高光。背景不是复杂场景，而是摄影棚式软箱光和地面反光，重点在材质与布光。

## 代码理解与教学拆解

### 当前代码阅读

几何由 `sphereIter` 生成，它反复用球形/半径参数折叠空间，`DistanceToObject` 只需调用这个分形距离函数就能得到主体。渲染前先用 `SphereIntersect` 与包围球相交，命中包围球后才开始最多 290 步的 raymarch，减少空射线成本。

真正决定观感的是布光。源码明确把 `GetEnvColor2` 当作程序化环境贴图：顶部是巨大的矩形 softbox，侧面有紫色和黄色条形光，底部还有从上到下的渐变来模拟地面反弹光。命中表面后计算法线、多层 ambient occlusion，并沿反射方向再追踪一小段，用 `GetEnvColor2(ref, sunDir)` 给 glossy 反射上色。因此它不是“分形本身很亮”，而是用摄影棚反射塑造出运动汽车广告那种硬壳质感。

### 教学拆解建议

- 教学书中和 Flux Core、Reflective fractal、lighting/material 章节交叉引用。
- 可补“程序 softbox 环境贴图如何塑造反射材质”的示意。
- 前端标签建议补 reflective-fractal-object、studio-lighting-envmap、cc0-template。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：空间重复、镜像、折叠与分形距离估计、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。

学习说明：

一个摄影棚布光的反射分形物体。shader 用球形折叠距离场生成多层嵌套外壳，再用程序化 softbox、侧向彩色灯和一次反射 raymarch 把它渲染成黑白高光强烈的概念产品模型。

学习要点：
- `sphereIter` 通过角点镜像、内部小球差集和薄 fin 递归生成硬壳分形，形体属于抽象产品外壳而不是普通金属球。
- 主 raymarch 前先用 `SphereIntersect` 裁剪包围球外射线，分形距离估计昂贵时这一步很关键。
- `GetEnvColor2` 程序化构造顶部 softbox、紫/黄侧灯和底部反弹渐变，不依赖 HDR 贴图也能形成产品摄影反射。
- 多尺度 AO 保留分形缝隙深度，反射方向再 march 一段可让自遮挡和内部结构出现在高光里。
- 它是 CC0 的可读化参考，但材质是强风格 studio lighting 近似，不是严格 PBR 验证场。

练习方向：
- 第一阶段做包围球裁剪。实现包围球后的简化壳体或分形物体，比较有无 `SphereIntersect` 时空射线成本、最大步数浪费和命中稳定性。
- 第二阶段建立硬壳分形。用角点镜像、内部小球差集和薄 fin 做一层结构，再增加递归层数，输出迭代层级、距离值和最近切削项，观察抽象产品外壳如何从重复切削中形成。
- 第三阶段拆形体与摄影棚。先用纯灰漫反射看分形外形，再构造顶部矩形 softbox、两侧紫/黄条灯和底部反弹渐变，用反射球检查灯型、色彩分区和高光位置。
- 第四阶段加入 AO 与反射遮挡。给命中表面加多尺度 AO，再沿反射方向短程 march，观察分形缝隙深度、自遮挡和高光内部结构如何显现。
- 第五阶段分层调材质。分别开关几何基色、AO、环境反射、粉紫内层材质和二次反射，理解形体复杂度和摄影棚布光各自贡献。
- 第六阶段做环境替换实验。保持几何不变，替换成普通天空、HDR 风格渐变、单色 softbox 三种环境，观察概念产品感主要来自程序 softbox，而不是分形本身。
- 第七阶段做产品摄影对照。用同一套 softbox 环境照一个普通球体、一个倒角盒和 Protophore 分形，比较灯型在简单表面和复杂缝隙中的表现，理解“好看的高光”与“可读的形体”是两件事。
- 第八阶段控制分形可读性。逐步降低递归层数、薄片数量和内部差集强度，得到从产品外壳到抽象分形的序列，标注哪个版本最适合当概念模型参考。
- 第九阶段写复用边界。利用 CC0 源码做可读化模板时保留作者/来源；定位为 reflective fractal product shot，不当作严格 PBR 或材质校准样本。

## 其他信息

### 可复用技巧

- 用包围球提前裁剪分形 raymarch，可以显著减少无效步进。
- 程序化环境光足以产生产品摄影式反射，不一定需要 HDR 贴图。
- 多尺度 AO 能让分形内部缝隙保持深度。
- 反射再 march 一次可以让自遮挡和内部结构出现在高光里。

### 局限

- 源码标注 CC0，可自由复用但仍应保留作者信息以便追踪来源。
- 主要价值在几何和布光，不适合训练为真实物理材质范例。
- 分形结构语义抽象，分类时应标为 reflective fractal object / studio lighting。

### 二次复查记录

Protophore 是“分形硬表面物体 + 程序摄影棚环境光”的优秀 CC0 样本。它的第一印象是黑白金属/陶瓷壳体，但真正决定效果的是几何折叠和 softbox 反射共同工作：如果没有 `GetEnvColor2` 的大面积光源，分形外壳不会有这种产品摄影式高光。

几何由 `sphereIter` 生成。每轮从当前球体出发，计算主球距离，再用 `corners = abs(p)+diagN*radius` 得到立方体八顶点镜像空间；`subtracter` 先挖出内部小球，再用 `abs(ap.x-ap.y)`、`abs(ap.y-ap.z)`、`abs(ap.z-ap.x)` 形成穿过顶点的薄 fin，最后通过 `-smin(-d, subtracter, blender)` 做平滑差集。每轮把 `corners` 旋转并重排，缩小 radius、teeth、finWidth 和 blender，形成递归壳层。

性能结构也很值得讲。主 raymarch 前先用 `SphereIntersect(camPos, rayVec, vec3(0), 5.6)` 裁掉完全错过包围球的射线；命中后最多 290 步，步长乘 0.7，因为分形变形破坏了严格距离估计。`distAndMat.y` 记录迭代层/material，着色时用它给不同层微调颜色，最内层 `y==6.0` 变成粉紫高亮。

布光层是教学重点：`GetEnvColor2` 人工构造顶部矩形 softbox、侧向紫灯、侧向黄灯和底部反弹渐变。命中表面后计算多尺度 AO、反射方向，并沿反射方向做一小段二次 march 得到自遮挡 `sunShadow`，然后把环境反射乘 AO 加回。它说明不使用 HDR 贴图也能做出强烈 studio lighting，只要环境函数足够有形状。

### 质量审计记录

审计结论：这篇应归入 reflective fractal object / procedural studio lighting。几何是球形递归折叠分形，但最终质感主要来自 `GetEnvColor2` 的程序 softbox、侧向彩灯和一次反射 march。

教学手册中建议把“形体”和“布光”分开教：`sphereIter` 通过角点镜像、内部小球差集和薄 fin 递归生成硬壳；`SphereIntersect` 先裁掉包围球外射线，主 march 因分形变形使用 0.7 步长和 290 步上限；命中后多尺度 AO 保留缝隙，沿 `reflect(rayVec,normal)` 再 march 一段得到反射遮挡。`GetEnvColor2` 构造顶部矩形 softbox、紫/黄侧灯和底部反弹渐变，是产品摄影式高光的真正来源。

质量边界：源码 CC0，适合可读化改写和工程实验；但它是强风格的 studio lighting 近似，不是严格 PBR 材质验证。教学书中要把它和普通 Fresnel/refraction 案例区分开。
