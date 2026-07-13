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

## 简介

一个高度手工建模的 IQ 微距 SDF 场景。它用 ellipsoid、capsule/line、smooth boolean 和实例化草叶构建瓢虫、蘑菇、苔藓和草地，Buffer A 完成 raymarch、材质和光照，Image pass 再按深度做大光圈景深，得到自然摄影感的瓢虫蘑菇画面。

## 视觉理解

截图是一张微距自然场景：红色瓢虫停在蘑菇帽边缘，周围是草叶、苔藓和景深虚化的背景，还有另一个蘑菇在远处。瓢虫有黑斑、黑头、细腿，蘑菇和草叶都带材质变化和阳光高光。

## 代码理解与教学拆解

### 当前代码阅读

Buffer A 是主渲染，Image pass 做景深后处理。`mapLadyBug` 用多个 ellipsoid、smooth min/max、细线段 SDF 组合出瓢虫身体、头、斑点、腿和触角，并给不同部件分配材质 ID。`mapMushroom`、`mapGrass`、`mapMoss`、`mapCrapInTheAir` 等函数构建蘑菇、草、苔藓和空气中的散景点；`terrain` 给地面一点波动。

`mapShadow` 先处理地形、蘑菇、草和瓢虫，并用 bounding volume 加速；`map` 再加入空气中颗粒。`raycast` 256 步 sphere tracing 命中场景；`materials` 根据材质 ID 返回颜色、粗糙度、法线扰动、AO、SSS 和反射遮蔽；`lighting` 混合太阳、天空、背光、SSS、Fresnel 和 specular。Image pass 读取 Buffer A 的颜色和深度，用大范围采样根据 coc 做 depth of field。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：SDF 基元、布尔组合与 Raymarching、半透明、次表面散射与有机材质、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：综合案例。

学习说明：

一个高度手工建模的 IQ 微距 SDF 场景。它用 ellipsoid、capsule/line、smooth boolean 和实例化草叶构建瓢虫、蘑菇、苔藓和草地，Buffer A 完成 raymarch、材质和光照，Image pass 再按深度做大光圈景深，得到自然摄影感的瓢虫蘑菇画面。

学习要点：
- `mapLadyBug()` 是具象生物 SDF 建模教材：ellipsoid 做身体体块，局部 mask 做黑斑，线段/胶囊距离场做腿和触角。
- 微距自然感来自主体和环境的共同组织：瓢虫、蘑菇、草叶、苔藓、空气颗粒和低机位景深都服务同一个摄影语义。
- `materials()` 不只返回颜色，还把粗糙度、扰动法线、AO、SSS 和反射遮蔽作为材质属性包传给光照。
- `mapShadow()` 排除空气散景点并用 bounding volume 加速，说明投影几何和可见几何可以分层处理。
- Image pass 根据 Buffer A 深度计算 coc 做大光圈 DOF，这是从“程序模型”转向“微距照片”的关键；源码权限严格，只适合结构学习。

练习方向：
- 第一阶段只做主体轮廓。用 5 到 8 个 ellipsoid 拼出瓢虫的头、胸、腹和两片鞘翅，先输出三到四种材质 ID 调试色，不做自然材质。这个阶段要练习具象生物的体块比例：头不能抢主体，鞘翅必须有明确中线，腹部轮廓要能从低机位读出来。
- 第二阶段给鞘翅加局部黑斑。黑斑建议先用身体局部坐标里的小球、椭圆 mask 或局部距离函数实现，再用调试色检查斑点是否跟随鞘翅运动和变形，而不是固定在屏幕空间或世界空间。这个练习能说明“图案是模型属性，不是后期贴上去的颜色”。
- 第三阶段处理细长部件。用 capsule/segment 做腿和触角，分别测试和主体平滑融合、硬连接、独立材质三种方式；同时为 soft shadow 准备简化版投影几何，比较完整细腿参与阴影和简化阴影版本的成本与观感。
- 第四阶段加入微距环境。先用少量草叶、苔藓和蘑菇围绕主体建立尺度，再用实例化或 hash 控制重复植物的位置、朝向和颜色扰动。练习重点不是植物多复杂，而是让环境支撑“低机位微距照片”的语义。
- 第五阶段把 `materials` 拆成调试通道：albedo、roughness、normal perturb、SSS、AO、reflection occlusion。分别观察红壳高光、黑斑粗糙度、草叶透光和蘑菇遮蔽如何影响自然感。没有这一步，瓢虫很容易变成玩具塑料模型。
- 第六阶段做 Image pass 景深。主渲染输出颜色和深度，用 circle of confusion 控制采样半径，对比无 DOF、小半径 DOF、大光圈 DOF 三种版本。最后把本案例拆成瓢虫 SDF 建模、植物实例化、材质属性包、DOF 后处理四个学习主题；源码权限严格，适合作结构阅读和重写练习。
- 增加 macro-scene module map。把 mapLadyBug、mapMushroom、mapGrass、mapMoss、mapCrapInTheAir、mapShadow、materials、lighting、Image DOF 分成学习模块。
- 做瓢虫建模层剥离。ellipsoid 主体、鞘翅中线、黑斑 mask、头部、腿/触角 capsule、材质 id 和局部坐标逐项显示。
- 建材质属性包查看器。albedo、roughness、normal perturb、SSS、AO、reflection occlusion、Fresnel/specular 和最终 lighting 分通道查看。
- 做 DOF/coc 面板。Buffer A 深度、circle of confusion、采样半径、前景/背景散景点、无 DOF/小半径/大光圈三版对比。
- 前端展示建议：提供 ladybug-part tree、environment-instance debugger、material-property tabs、shadow-geometry toggle、macro-DOF visualizer、restricted/IQ license badge 和“结构学习非源码复用”提示。

## 其他信息

### 可复用技巧

- 有机角色可以用多个 ellipsoid 和线段 SDF 拼出，关键是材质 ID 和局部扰动。
- 微距感来自近景遮挡、强景深、散景点和低机位，而不仅是模型本身。
- `materials` 将颜色、粗糙度、SSS、normal 和遮蔽一起返回，是复杂 SDF 场景的好结构。
- 后处理 DOF 用深度通道驱动，适合把昂贵主渲染和相机效果分开。

### 局限

- 源码和 Image pass 均带 IQ 的严格限制，包括不能训练 AI 模型；本报告只做本地理解。
- 作者说明渲染很慢，不适合作为实时复杂场景模板直接套用。
- 单篇报告只能概括整体，瓢虫建模、草叶实例化、DOF 都值得拆成独立文档。

### 二次复查记录

这篇是“具象 SDF 生物与微距场景”的重要样本。它不只是一个瓢虫模型，而是把可识别生物、植物环境、材质系统、光照和相机景深组成完整微距摄影。教材里应强调它的工程结构：Buffer A 做所有几何、材质和光照，Image pass 专门按深度做大光圈景深。

`mapLadyBug()` 是角色建模核心，用多个 ellipsoid 拼出红色鞘翅和身体体块，用 smooth boolean 调整过渡，再用小球/局部 mask 做黑斑，腿和触角则靠线段/胶囊类距离场。`mapMushroom()`、`mapGrass()`、`mapMoss()` 和 `mapCrapInTheAir()` 分别负责蘑菇、草叶、苔藓和空气中散景点。`mapShadow()` 先排除空气颗粒，只处理真正投影的物体，并用 bounding volume 降低不相关求交开销。

材质和光照层比几何同样关键。`materials()` 根据 matID 返回颜色、粗糙度、扰动法线、AO、SSS 和 reflection occlusion；`lighting()` 叠加太阳、天空、背光、Fresnel、SSS 和 specular。瓢虫红壳如果没有粗糙度/高光/SSS 的配合，会像塑料玩具；草和蘑菇如果没有局部颜色扰动和遮蔽，也不会有微距自然感。

Image pass 用 Buffer A 输出的深度计算 coc：离焦越远采样半径越大，再在圆形范围内多点采样颜色。这个后处理让前景/背景散开，强化“微距照片”语义。复用时应先学习它的分层：具象 SDF 角色、环境实例化、材质属性包、光照函数、DOF 后处理；不要直接把整段源码当实时模板。

### 质量审计记录

这篇是“具象 SDF 生物 + 微距自然场景 + DOF 后处理”的 capstone。它不应只归为动物或风景：真正学习价值在于多类 SDF 资产、材质属性包、自然环境实例化、电影光照和相机景深如何协作。

Buffer A 完成主体渲染。`mapLadyBug()` 用 ellipsoid、smooth boolean、局部 mask 和线段/胶囊距离场构造瓢虫身体、头、斑点、腿和触角；`mapMushroom()`、`mapGrass()`、`mapMoss()` 和空气颗粒函数补足微距环境。`mapShadow()` 排除不投影的空气颗粒，并用 bounding volume 减少无关查询。

`materials()` 和 `lighting()` 是第二个教学重点。材质不只是颜色，还包括粗糙度、扰动法线、AO、SSS、反射遮蔽和 gamma；光照混合太阳、天空、背光、Fresnel、SSS 和 specular。Image pass 再根据 Buffer A 深度计算 coc，大范围采样形成景深，让画面从“程序模型”转向“微距摄影”。

源码为 IQ 严格教育用途声明，明确禁止托管、分发、项目使用和 AI 训练。知识库只保留本地学习分析和链接式引用；后续教材可以把瓢虫建模、植物实例化、材质系统和 DOF 拆成独立小章。
