# Ladybug

```yaml
id: 4tByz3
name: Ladybug
author: iq
source_url: https://www.shadertoy.com/view/4tByz3
local_folder: assets/love-top-1000/000298-4tByz3-Ladybug
render_sample: artifacts/render-samples/4tByz3-Ladybug.png
deep_status: reviewed_visual_and_code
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

