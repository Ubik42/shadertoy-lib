# [SH18] Rabbit Character

```yaml
id: XlccWH
name: "[SH18] Rabbit Character"
author: fizzer
source_url: https://www.shadertoy.com/view/XlccWH
local_folder: assets/love-top-1000/000128-XlccWH-_SH18_Rabbit_Character
thumbnail: assets/love-top-1000/000128-XlccWH-_SH18_Rabbit_Character/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_sdf_rabbit_character
draft_source: curation/generated/shaders/XlccWH-_SH18_Rabbit_Character.md
```

## 视觉判断

画面是橙色背景前的白色卡通兔子角色，身体由柔软圆润的球体/胶囊形状组成，眼睛、嘴巴和耳朵都很简化。缩略图呈现的是角色建模能力，而不是复杂材质。

原始描述说明作者尝试用 signed distance fields 创建一个角色，后来放进 SH18。原始标签包括：sdf, cartoon, character, rabbit, sh18。

## 代码理解

单 Image pass。`rabdist(p)` 是主体 SDF：用多次 `smin()` 平滑并集组合头、身体、耳朵、脖子、腿、肚子、尾巴、眼睛、鼻子、嘴、牙齿和手臂。很多部位先做 `abs(p.x)` 获得左右对称，再通过 `rotmat(cos(time)*...)` 给耳朵、腿、身体和手臂加轻微动画。

眼睛和嘴部有状态变化：`pupdist` 保存瞳孔距离，后续用于把瞳孔渲染成深色；嘴巴在两种 SDF 形态间用时间 `gg` 混合。`floordist()` 加入地面，`f()` 取兔子和地面的最小距离。

主函数进行最多 100 步 sphere tracing。命中后用有限差分 `sceneNorm()` 求法线，`ambientOcclusion()` 做 18 步沿法线采样。光照很轻量：方向光差分、环境/反弹色、地面 AO、兔身 Fresnel 高光和橙色背景混合。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

一个用 SDF 平滑布尔组合搭出来的卡通角色 shader。它展示了如何从基础球/胶囊/圆柱形状拼出有表情、有轻微动作的兔子，而不依赖模型资源。

## 可复用技巧

- 角色 SDF 可以用左右对称和 `smin` 大幅减少形体函数数量。
- 对耳朵、腿、嘴巴这类部位做局部坐标旋转，比整体骨骼系统轻很多。
- 用全局变量记录特殊部位距离，例如 `pupdist`，可在命中后决定材质颜色。
- AO + 反弹环境色足以让白色卡通角色不显得扁平。

## 局限

- 角色构造高度手写，扩展到复杂角色需要大量局部坐标和 SDF 调参。
- 没有纹理、骨骼或物理动画，动作只是周期性形变。
- 版权许可没有在源码中明确列出，复用前应按原作者/页面信息再次确认。

## 二次复查记录

这个条目应放在“卡通角色 SDF 建模”章节。它比完整角色工程简单，但非常适合学习角色 SDF 的基本语言：圆球、胶囊、平滑并集、左右对称、局部旋转，再加少量材质 ID/距离缓存来区分眼睛、瞳孔、嘴巴和地面。

`rabdist` 的读法应该按身体部件拆，而不是逐行追公式。头、身体、耳朵、腿、肚子、尾巴、眼鼻嘴和手臂都在自己的局部坐标中构造，`abs(p.x)` 用来复用左右对称部位，`rotmat(cos(time)*...)` 给耳朵和四肢一点周期动画。这种“局部坐标小改动”是无骨骼 SDF 角色最常见的动画方式。

`pupdist` 是一个很好的教学点。距离函数除了返回主表面距离，还可以通过全局/外部变量记录特殊部位的距离，命中后根据这些辅助距离决定材质颜色。这个做法不够工程化，但在单 pass 角色 shader 中很实用，适合初学者理解“形体距离”和“材质区域”如何关联。

## 后续复查重点

- 与其他 SDF character、cartoon、smooth union 条目建立交叉引用。
- 可提取“眼睛/嘴巴/牙齿材质分离”的角色建模技巧。
- 前端可在详情中标注这是单 pass、无外部资产的角色样本。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/XlccWH-_SH18_Rabbit_Character.md`
- Local folder: `assets/love-top-1000/000128-XlccWH-_SH18_Rabbit_Character`
- Thumbnail: `assets/love-top-1000/000128-XlccWH-_SH18_Rabbit_Character/thumbnail.jpg`

## 质量审计记录

审计结论：这是手写 SDF 卡通角色建模案例，应放在 geometry.sdf-primitives-composition / character construction with smooth unions 节点。它展示了无模型资源时如何用球、胶囊、平滑并集、对称和局部旋转拼出有表情的角色。

教学拆解应按部件而不是逐行公式读 `rabdist()`：头、身体、耳朵、腿、肚子、尾巴、眼鼻嘴和手臂都在自己的局部坐标中构造；`abs(p.x)` 复用左右对称部位，`smin()` 让部件柔和融合，`rotmat(cos(time)*...)` 给耳朵、腿、身体和手臂周期形变。`pupdist` 这类辅助距离把几何区域和材质区域连接起来，命中后可单独给瞳孔、嘴巴等着色。

质量边界：角色完全手调，扩展复杂角色会迅速变难；源码许可未在文档中确认。手册中应把它作为 SDF 角色构成语言的入门样本，而不是通用角色系统。
