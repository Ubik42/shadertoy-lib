# Ladybug

```yaml
id: 4tByz3
name: Ladybug
author: iq
source_url: https://www.shadertoy.com/view/4tByz3
local_folder: assets/love-top-1000/000298-4tByz3-Ladybug
render_sample: artifacts/render-samples/4tByz3-Ladybug.png
deep_status: reviewed_visual_and_code_restricted_macro_sdf_ladybug_dof_quality
```

## 视觉判断

截图是一张微距自然场景：红色瓢虫停在蘑菇帽边缘，周围是草叶、苔藓和景深虚化的背景，还有另一个蘑菇在远处。瓢虫有黑斑、黑头、细腿，蘑菇和草叶都带材质变化和阳光高光。

## 代码理解

Buffer A 是主渲染，Image pass 做景深后处理。`mapLadyBug` 用多个 ellipsoid、smooth min/max、细线段 SDF 组合出瓢虫身体、头、斑点、腿和触角，并给不同部件分配材质 ID。`mapMushroom`、`mapGrass`、`mapMoss`、`mapCrapInTheAir` 等函数构建蘑菇、草、苔藓和空气中的散景点；`terrain` 给地面一点波动。

`mapShadow` 先处理地形、蘑菇、草和瓢虫，并用 bounding volume 加速；`map` 再加入空气中颗粒。`raycast` 256 步 sphere tracing 命中场景；`materials` 根据材质 ID 返回颜色、粗糙度、法线扰动、AO、SSS 和反射遮蔽；`lighting` 混合太阳、天空、背光、SSS、Fresnel 和 specular。Image pass 读取 Buffer A 的颜色和深度，用大范围采样根据 coc 做 depth of field。

## 重写简介

一个高度手工建模的 IQ 微距 SDF 场景。它用 ellipsoid、capsule/line、smooth boolean 和实例化草叶构建瓢虫、蘑菇、苔藓和草地，Buffer A 完成 raymarch、材质和光照，Image pass 再按深度做大光圈景深，得到自然摄影感的瓢虫蘑菇画面。

## 可复用技巧

- 有机角色可以用多个 ellipsoid 和线段 SDF 拼出，关键是材质 ID 和局部扰动。
- 微距感来自近景遮挡、强景深、散景点和低机位，而不仅是模型本身。
- `materials` 将颜色、粗糙度、SSS、normal 和遮蔽一起返回，是复杂 SDF 场景的好结构。
- 后处理 DOF 用深度通道驱动，适合把昂贵主渲染和相机效果分开。

## 局限

- 源码和 Image pass 均带 IQ 的严格限制，包括不能训练 AI 模型；本报告只做本地理解。
- 作者说明渲染很慢，不适合作为实时复杂场景模板直接套用。
- 单篇报告只能概括整体，瓢虫建模、草叶实例化、DOF 都值得拆成独立文档。

## 二次复查记录

这篇是“具象 SDF 生物与微距场景”的重要样本。它不只是一个瓢虫模型，而是把可识别生物、植物环境、材质系统、光照和相机景深组成完整微距摄影。教材里应强调它的工程结构：Buffer A 做所有几何、材质和光照，Image pass 专门按深度做大光圈景深。

`mapLadyBug()` 是角色建模核心，用多个 ellipsoid 拼出红色鞘翅和身体体块，用 smooth boolean 调整过渡，再用小球/局部 mask 做黑斑，腿和触角则靠线段/胶囊类距离场。`mapMushroom()`、`mapGrass()`、`mapMoss()` 和 `mapCrapInTheAir()` 分别负责蘑菇、草叶、苔藓和空气中散景点。`mapShadow()` 先排除空气颗粒，只处理真正投影的物体，并用 bounding volume 降低不相关求交开销。

材质和光照层比几何同样关键。`materials()` 根据 matID 返回颜色、粗糙度、扰动法线、AO、SSS 和 reflection occlusion；`lighting()` 叠加太阳、天空、背光、Fresnel、SSS 和 specular。瓢虫红壳如果没有粗糙度/高光/SSS 的配合，会像塑料玩具；草和蘑菇如果没有局部颜色扰动和遮蔽，也不会有微距自然感。

Image pass 用 Buffer A 输出的深度计算 coc：离焦越远采样半径越大，再在圆形范围内多点采样颜色。这个后处理让前景/背景散开，强化“微距照片”语义。复用时应先学习它的分层：具象 SDF 角色、环境实例化、材质属性包、光照函数、DOF 后处理；不要直接把整段源码当实时模板。

## 质量审计记录

这篇是“具象 SDF 生物 + 微距自然场景 + DOF 后处理”的 capstone。它不应只归为动物或风景：真正学习价值在于多类 SDF 资产、材质属性包、自然环境实例化、电影光照和相机景深如何协作。

Buffer A 完成主体渲染。`mapLadyBug()` 用 ellipsoid、smooth boolean、局部 mask 和线段/胶囊距离场构造瓢虫身体、头、斑点、腿和触角；`mapMushroom()`、`mapGrass()`、`mapMoss()` 和空气颗粒函数补足微距环境。`mapShadow()` 排除不投影的空气颗粒，并用 bounding volume 减少无关查询。

`materials()` 和 `lighting()` 是第二个教学重点。材质不只是颜色，还包括粗糙度、扰动法线、AO、SSS、反射遮蔽和 gamma；光照混合太阳、天空、背光、Fresnel、SSS 和 specular。Image pass 再根据 Buffer A 深度计算 coc，大范围采样形成景深，让画面从“程序模型”转向“微距摄影”。

源码为 IQ 严格教育用途声明，明确禁止托管、分发、项目使用和 AI 训练。知识库只保留本地学习分析和链接式引用；后续教材可以把瓢虫建模、植物实例化、材质系统和 DOF 拆成独立小章。
