# RayMarching starting point

```yaml
id: WtGXDD
name: RayMarching starting point
author: BigWIngs
source_url: https://www.shadertoy.com/view/WtGXDD
local_folder: assets/love-top-1000/000131-WtGXDD-RayMarching_starting_point
thumbnail: assets/love-top-1000/000131-WtGXDD-RayMarching_starting_point/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_raymarch_template_mit
draft_source: curation/generated/shaders/WtGXDD-RayMarching_starting_point.md
```

## 视觉判断

画面是黑底上一个简单白色立方体，鼠标可绕物体旋转观察。它的视觉很朴素，重点是作为 raymarching 入门模板。

原始标签包括：raymarching, template, artofcode。原始描述直接说明它是 raymarching shader 的起始模板。源码内写明 MIT License。

## 代码理解

这是单 Image pass，无外部输入。常量 `MAX_STEPS`、`MAX_DIST`、`SURF_DIST` 给出 raymarch 的三项基础控制。`sdBox(p, vec3(1))` 定义中心立方体，`GetDist(p)` 当前只返回这个 box SDF。

`RayMarch(ro, rd)` 是标准 sphere tracing：从 `dO=0` 开始，反复在 `ro + rd*dO` 处查询距离，累加步长，直到超过最大距离或距离小于表面阈值。`GetNormal(p)` 用三个反向偏移采样近似法线。`GetRayDir()` 根据相机位置 `p`、look-at 点 `l` 和焦距 `z` 构造屏幕射线。

`mainImage()` 将相机放在 `vec3(0,3,-3)`，用 `iMouse` 旋转 `ro.yz` 和 `ro.xz`，然后 raymarch。命中后只做一个半兰伯特漫反射 `dot(n, normalize(vec3(1,2,3)))*.5+.5`，最后 gamma 校正输出。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

一个结构清晰的 SDF raymarch 入门骨架。它把 shape、distance query、march、normal、camera ray 和 basic shading 都拆成独立函数，适合作为新 shader 的最小起点。

## 可复用技巧

- 保持 `GetDist()` 独立，后续替换几何时不用动 march 和 shading。
- `MAX_STEPS / MAX_DIST / SURF_DIST` 是调试性能和质量的核心开关。
- 鼠标旋转相机可在模板阶段快速检查法线和 SDF 是否正确。
- 命中后再计算 normal，避免在空射线上浪费差分采样。

## 局限

- 只有单个 box，没有阴影、AO、材质、反射或复杂布尔操作。
- `GetNormal()` 采用偏简单的差分写法，复杂场景可能需要更稳定版本。
- 这是模板条目，知识库引用时应标为基础骨架而非完整视觉效果。

## 二次复查记录

这个条目应作为 SDF/raymarch 教学书的第一页代码模板。它视觉朴素，但函数边界非常适合学习：`GetDist` 管几何，`RayMarch` 管步进，`GetNormal` 管法线，`GetRayDir` 管相机，`mainImage` 管组装和简单光照。对 AI 生成 shader 来说，这也是最稳定的基础上下文。

三组常量 `MAX_STEPS / MAX_DIST / SURF_DIST` 要作为调试旋钮讲清楚。`MAX_STEPS` 是预算，`MAX_DIST` 是可见范围，`SURF_DIST` 是命中精度。很多初学者一开始会把几何、步长、阴影混在一起调；这个模板的价值就是先把最小 raymarch 闭环拆干净。

它的 MIT 许可也让它适合作为本地示例和练习起点。手册里可以安排读者先把 box 换成 sphere，再加 ground plane、boolean union、normal 可视化、shadow 和 AO。每一步都不需要改相机和 march 框架，能建立正确的增量学习路径。

## 后续复查重点

- 前端主题补充 `raymarch-template`, `mit`, `art-of-code`, `sdf-basics`。
- 与更复杂 SDF 条目建立“从模板到完整场景”的学习路径。
- 可在知识库中作为 AI 生成 raymarch shader 的基础上下文。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/WtGXDD-RayMarching_starting_point.md`
- Local folder: `assets/love-top-1000/000131-WtGXDD-RayMarching_starting_point`
- Thumbnail: `assets/love-top-1000/000131-WtGXDD-RayMarching_starting_point/thumbnail.jpg`

## 质量审计记录

审计结论：这是 MIT 授权的 SDF raymarch 入门骨架，应放在 geometry.raymarch-basics / minimal template 节点。它视觉朴素，但函数边界清晰，是后续 AI 生成和人工练习最可靠的基础上下文之一。

教学拆解应按最小闭环讲：`GetDist()` 只负责场景距离，当前是一个 box；`RayMarch()` 根据 `MAX_STEPS/MAX_DIST/SURF_DIST` 做 sphere tracing；`GetNormal()` 命中后才做差分；`GetRayDir()` 从相机、look-at 和焦距构造 ray；`mainImage()` 只负责相机旋转、命中判断和半兰伯特光照。这样读者可以逐步替换几何、加地面、加布尔、加阴影和 AO，而不破坏主框架。

质量边界：它不是完整作品，也没有复杂材质或阴影。手册中应把它放在 SDF 学习路线第一页，并明确三项 march 常量分别对应预算、距离范围和命中精度。
