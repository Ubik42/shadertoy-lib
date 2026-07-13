# Blurry Spheres

```yaml
id: 4scBW8
name: Blurry Spheres
author: Klems
source_url: https://www.shadertoy.com/view/4scBW8
local_folder: assets/love-top-1000/000140-4scBW8-Blurry_Spheres
thumbnail: assets/love-top-1000/000140-4scBW8-Blurry_Spheres/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_blurry_spheres_cone_dof
```

## 简介

一个紧凑的单 pass 景深示例。它没有先渲染深度再做后处理，而是在 marching 过程中把像素射线扩展成 cone，根据焦距改变命中半径和 alpha，从而直接得到失焦球阵。

## 视觉理解

画面是一片六边形排布的球体阵列，前后景都有明显失焦，蓝色移动光源在球阵中制造高光。它是 cone tracing 景深演示，不是 temporal feedback 或多 buffer 积累。

原始标签包括：3d, raymarch, dof。原始描述说明这是一个用 cone tracing 实现 depth of field 的短示例，点击屏幕可改变焦距。

## 代码理解与教学拆解

### 当前代码阅读

这是单 Image pass，没有外部输入。场景由 `hexCenter()` 和 `getSphereCenter()` 生成：片元空间 xy 被映射到六边形网格，每个格子中心有一个半径约 0.3 的球，z/高度随 `sin(c.x - c.y*4.3 + iTime)` 轻微起伏。

`de(p, dir, r, out color)` 同时承担距离估计和局部颜色估计。它只检查当前 hex cell 附近的 7 个候选球，选择最近距离，并把静态方向光、移动蓝色点光、高光和局部 alpha 累到颜色中。`LIGHT_FREQ` 控制蓝色发光球在网格中跳动。

`mainImage()` 用固定相机生成 ray，然后做最多 100 步 cone tracing。每一步根据当前距离 `totdist` 和焦平面 `focal` 计算 cone 半径 `r = max(totdist*sinPix, abs((totdist-focal)*0.1))`，再用 `smoothstep(r, -r, dist)` 把表面命中变成半透明覆盖。这样离焦处的表面会以更大的 cone 半径累积，形成景深模糊。鼠标按下时 `iMouse.y` 会把焦距从 1 到 5 之间调节。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

### 教学拆解建议

- 用不同焦距截图，标注近景/焦平面/远景模糊变化。
- 和 `Unstable Universe` 的后处理 DOF 对比：单 pass cone tracing vs depth buffer blur。
- 在前端索引里加入 `cone tracing`, `depth of field`, `hex grid spheres`。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：SDF 基元、布尔组合与 Raymarching、2D 形状函数、mask 与抗锯齿。难度 3，定位：教程样本。

学习说明：

一个紧凑的单 pass 景深示例。它没有先渲染深度再做后处理，而是在 marching 过程中把像素射线扩展成 cone，根据焦距改变命中半径和 alpha，从而直接得到失焦球阵。

学习要点：
- 对规则重复物体，只检查邻近 cell 可以把距离估计控制在小常数成本。
- cone tracing 的核心是让步进半径跟像素角尺寸和离焦量同时增长。
- smoothstep(r, -r, dist) 可以把硬表面命中转为失焦覆盖。
- 鼠标调焦适合做景深教学 demo，能直观看到焦平面移动。

练习方向：
- 第一阶段做规则球阵。实现六边形或近似六边形 cell 布局，只检查当前 cell 周围少量候选球，并把候选数量、最近距离、命中 cell id 和被检查的邻格输出成调试色。规则重复物体的距离估计应保持小常数成本。
- 第二阶段渲染硬命中基线。先用普通 sphere tracing 或解析近似渲染清晰球阵，输出深度、法线、球 id 和边缘 mask。没有清晰基线时，不容易判断后续模糊是景深还是几何错误。
- 第三阶段加入 cone tracing 半径。让步进半径 `r` 随像素角尺寸、行进距离和离焦量变化，用同一相机截图对比硬边表面、软覆盖边缘和失焦半径。把 `r` 直接画成灰度图。
- 第四阶段拆离焦来源。分别锁定像素角尺寸、行进距离、焦平面距离，只调整其中一个变量，观察近景、焦平面、远景的模糊来源。这个练习能解释景深不是简单全屏 blur。
- 第五阶段用覆盖率合成。用 `smoothstep(r, -r, dist)` 把硬表面命中转成失焦覆盖，并显示鼠标调焦平面、焦距数值、当前覆盖率和积累 alpha。前端交互教学应能拖动焦平面。
- 第六阶段拆材质与距离估计。把颜色混合从 `de()` 中拆出来做一版材质 id 后处理，比较“距离估计同时混色”和“命中后统一着色”在清晰度、边界污染和维护性上的差异。
- 第七阶段和后处理 DOF 对照。用一个 depth buffer 后处理景深版本并排比较，记录前景 bleeding、遮挡、光圈形状、边缘稳定性和实现复杂度。本例是单 pass cone tracing 近似景深，适合规则场景和教学。
- 第八阶段写适用边界。它不是真实镜头 bokeh，不处理复杂透明排序、非规则物体和真实光圈形状；优势是紧凑、可交互、能在 marching 阶段直接展示失焦覆盖。
- 增加 cone-radius inspector。显示当前 `totdist`、像素角尺寸、焦距 `focal`、离焦量、cone 半径 `r` 和覆盖率 `smoothstep(r,-r,dist)`。
- 做 hex-sphere neighborhood 面板。显示当前 hex cell、7 个候选球、最近球中心、球体起伏、蓝色移动光源 cell 和局部距离估计。
- 建焦平面对照。提供鼠标调焦、近景/焦平面/远景标记、硬命中基线、cone tracing 失焦版和 depth-buffer DOF 版并排。
- 做材质/覆盖耦合诊断。分别展示距离、coverage alpha、颜色累积、shading、焦外模糊和边界污染，说明 `de()` 同时估距与混色的维护边界。
- 前端展示建议：提供 cone-radius graph、hex-neighborhood viewer、interactive focal-plane slider、coverage-alpha timeline、cone-vs-post-DOF compare 和“单 pass cone tracing 景深近似非真实镜头 bokeh”提示。

## 其他信息

### 可复用技巧

- 对规则重复物体，只检查邻近 cell 可以把距离估计控制在小常数成本。
- cone tracing 的核心是让步进半径跟像素角尺寸和离焦量同时增长。
- `smoothstep(r, -r, dist)` 可以把硬表面命中转为失焦覆盖。
- 鼠标调焦适合做景深教学 demo，能直观看到焦平面移动。

### 局限

- 这是近似景深，不处理复杂遮挡关系和真实散景形状。
- 颜色在 `de()` 内随候选球一起混合，清晰度和 shading 耦合较强。
- 当前本地源码未见明确开源许可证，知识库中按学习分析条目处理。

### 二次复查记录

这条应放进“景深实现路径对比”章节。它不是先渲染深度再后处理模糊，而是在 marching 中把像素射线当作 cone。`de(p, dir, r, out color)` 不只返回最近球距离，还根据当前 cone 半径 `r` 用 `smoothstep(r, -r, dist)` 把命中转成半透明覆盖，因此离焦物体会自然变成更大的软覆盖区域。

场景生成也很经济：`hexCenter` 把 xy 放进六边形网格，`getSphereCenter` 给每个格子一个随时间轻微起伏的球，只检查当前 cell 附近 7 个候选球。`LIGHT_FREQ` 控制蓝色移动光源在网格里跳动，焦距则由鼠标 y 控制。这个组合使它非常适合课堂演示：同一个球阵，移动焦平面后可以看到近景、焦平面和远景如何变化。

教学手册里应把它和 `Unstable Universe` 的 depth-buffer DOF 对照：前者是单 pass cone tracing，遮挡近似与 shading 耦合更强；后者是多 pass 后处理，结构更通用但有 depth bleeding 风险。它适合讲景深思想，不适合作为真实镜头 bokeh 或复杂遮挡的精确模型。

### 质量审计记录

审计结论：这是单 pass cone tracing 景深示例，源码没有明确统一许可证。它应放在 material.postprocess-color / DOF 方法对比节点，用来和 depth-buffer 后处理景深形成对照。

教学拆解应强调景深发生在 marching 过程中：规则球阵由 hex grid 生成，每步根据像素角尺寸和离焦量计算 cone 半径 `r`，`de` 在邻近 7 个球中找距离并用 `smoothstep(r, -r, dist)` 转成半透明覆盖；焦距由鼠标 y 控制，蓝色移动光源只是帮助观察球体体积和高光。这个案例能清楚说明“射线变成 cone 后，离焦物体会以更宽覆盖累积”。

质量边界：它不是真实镜头 bokeh，也不处理复杂遮挡和透明排序；shading 与命中覆盖耦合较强。手册中应把它和 `Unstable Universe` 的多 pass depth DOF 并排讲：一个结构紧凑，一个工程通用。
