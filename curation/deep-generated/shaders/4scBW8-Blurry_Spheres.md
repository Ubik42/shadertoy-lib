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
draft_source: curation/generated/shaders/4scBW8-Blurry_Spheres.md
```

## 视觉判断

画面是一片六边形排布的球体阵列，前后景都有明显失焦，蓝色移动光源在球阵中制造高光。它是 cone tracing 景深演示，不是 temporal feedback 或多 buffer 积累。

原始标签包括：3d, raymarch, dof。原始描述说明这是一个用 cone tracing 实现 depth of field 的短示例，点击屏幕可改变焦距。

## 代码理解

这是单 Image pass，没有外部输入。场景由 `hexCenter()` 和 `getSphereCenter()` 生成：片元空间 xy 被映射到六边形网格，每个格子中心有一个半径约 0.3 的球，z/高度随 `sin(c.x - c.y*4.3 + iTime)` 轻微起伏。

`de(p, dir, r, out color)` 同时承担距离估计和局部颜色估计。它只检查当前 hex cell 附近的 7 个候选球，选择最近距离，并把静态方向光、移动蓝色点光、高光和局部 alpha 累到颜色中。`LIGHT_FREQ` 控制蓝色发光球在网格中跳动。

`mainImage()` 用固定相机生成 ray，然后做最多 100 步 cone tracing。每一步根据当前距离 `totdist` 和焦平面 `focal` 计算 cone 半径 `r = max(totdist*sinPix, abs((totdist-focal)*0.1))`，再用 `smoothstep(r, -r, dist)` 把表面命中变成半透明覆盖。这样离焦处的表面会以更大的 cone 半径累积，形成景深模糊。鼠标按下时 `iMouse.y` 会把焦距从 1 到 5 之间调节。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

一个紧凑的单 pass 景深示例。它没有先渲染深度再做后处理，而是在 marching 过程中把像素射线扩展成 cone，根据焦距改变命中半径和 alpha，从而直接得到失焦球阵。

## 可复用技巧

- 对规则重复物体，只检查邻近 cell 可以把距离估计控制在小常数成本。
- cone tracing 的核心是让步进半径跟像素角尺寸和离焦量同时增长。
- `smoothstep(r, -r, dist)` 可以把硬表面命中转为失焦覆盖。
- 鼠标调焦适合做景深教学 demo，能直观看到焦平面移动。

## 局限

- 这是近似景深，不处理复杂遮挡关系和真实散景形状。
- 颜色在 `de()` 内随候选球一起混合，清晰度和 shading 耦合较强。
- 当前本地源码未见明确开源许可证，知识库中按学习分析条目处理。

## 后续复查重点

- 用不同焦距截图，标注近景/焦平面/远景模糊变化。
- 和 `Unstable Universe` 的后处理 DOF 对比：单 pass cone tracing vs depth buffer blur。
- 在前端索引里加入 `cone tracing`, `depth of field`, `hex grid spheres`。

## 二次复查记录

这条应放进“景深实现路径对比”章节。它不是先渲染深度再后处理模糊，而是在 marching 中把像素射线当作 cone。`de(p, dir, r, out color)` 不只返回最近球距离，还根据当前 cone 半径 `r` 用 `smoothstep(r, -r, dist)` 把命中转成半透明覆盖，因此离焦物体会自然变成更大的软覆盖区域。

场景生成也很经济：`hexCenter` 把 xy 放进六边形网格，`getSphereCenter` 给每个格子一个随时间轻微起伏的球，只检查当前 cell 附近 7 个候选球。`LIGHT_FREQ` 控制蓝色移动光源在网格里跳动，焦距则由鼠标 y 控制。这个组合使它非常适合课堂演示：同一个球阵，移动焦平面后可以看到近景、焦平面和远景如何变化。

教学手册里应把它和 `Unstable Universe` 的 depth-buffer DOF 对照：前者是单 pass cone tracing，遮挡近似与 shading 耦合更强；后者是多 pass 后处理，结构更通用但有 depth bleeding 风险。它适合讲景深思想，不适合作为真实镜头 bokeh 或复杂遮挡的精确模型。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4scBW8-Blurry_Spheres.md`
- Local folder: `assets/love-top-1000/000140-4scBW8-Blurry_Spheres`
- Thumbnail: `assets/love-top-1000/000140-4scBW8-Blurry_Spheres/thumbnail.jpg`

## 质量审计记录

审计结论：这是单 pass cone tracing 景深示例，源码没有明确统一许可证。它应放在 material.postprocess-color / DOF 方法对比节点，用来和 depth-buffer 后处理景深形成对照。

教学拆解应强调景深发生在 marching 过程中：规则球阵由 hex grid 生成，每步根据像素角尺寸和离焦量计算 cone 半径 `r`，`de` 在邻近 7 个球中找距离并用 `smoothstep(r, -r, dist)` 转成半透明覆盖；焦距由鼠标 y 控制，蓝色移动光源只是帮助观察球体体积和高光。这个案例能清楚说明“射线变成 cone 后，离焦物体会以更宽覆盖累积”。

质量边界：它不是真实镜头 bokeh，也不处理复杂遮挡和透明排序；shading 与命中覆盖耦合较强。手册中应把它和 `Unstable Universe` 的多 pass depth DOF 并排讲：一个结构紧凑，一个工程通用。
