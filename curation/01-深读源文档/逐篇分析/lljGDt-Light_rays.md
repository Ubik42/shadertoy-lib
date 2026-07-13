# Light rays

```yaml
id: lljGDt
name: Light rays
author: ElusivePete
source_url: https://www.shadertoy.com/view/lljGDt
local_folder: assets/love-top-1000/000131-lljGDt-Light_rays
thumbnail: assets/love-top-1000/000131-lljGDt-Light_rays/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_light_rays_2d
```

## 简介

一个非常干净的 2D light rays 函数样本。它适合用作后处理层或背景层：给定光源位置、主方向、seed 和速度，就能产生可动画的斜向光束。

## 视觉理解

画面是从上方斜射下来的蓝绿色光束，像水下焦散光柱或云层中透出的 god rays。它是纯 2D 屏幕空间效果，没有场景几何和遮挡物。

原始标签包括：lighting。原始描述说明它模拟水下或穿过云层时可能看到的 light rays，并提到作者在 Seasick shader 中也用了类似技术。

## 代码理解与教学拆解

### 当前代码阅读

这是单 Image pass，无外部输入。核心函数 `rayStrength(raySource, rayRefDirection, coord, seedA, seedB, speed)` 只基于屏幕坐标计算光束强度。

函数先计算片元相对光源的方向 `sourceToCoord`，再取该方向与参考方向的夹角余弦 `cosAngle`。两组 `sin()` 和 `cos()` 使用不同 seed 与时间速度，生成沿角度变化的亮暗条纹。最后乘以距离衰减，让离光源较远处光束变弱。

`mainImage()` 设置两组屏幕外光源：一个在右下方偏外，另一个更低更远。两组光束分别乘以 0.5 和 0.4 合成，再根据 `coord.y` 做自上而下的亮度衰减，并将 RGB 调成蓝绿色，模拟水深或雾气吸收。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | - |

### 教学拆解建议

- 前端主题补充 `2d-godray`, `screen-space-light-rays`, `water-light`。
- 与 volumetric cloud 和后处理条目建立交叉引用。
- 可把 `rayStrength()` 抽成可复用代码片段。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：云、雾、烟与体积积分、2D 形状函数、mask 与抗锯齿。难度 2，定位：教程样本。

学习说明：

一个非常干净的 2D light rays 函数样本。它适合用作后处理层或背景层：给定光源位置、主方向、seed 和速度，就能产生可动画的斜向光束。

学习要点：
- 这是最小化的 2D 光束函数：只根据像素到屏幕外光源的方向、距离和参考方向夹角生成条纹，没有深度、遮挡或体积密度。
- `rayStrength()` 的关键是角度域调制；用 `sin/cos` 在夹角上产生亮暗变化，比在屏幕坐标上画平行线更容易跟随光源发散。
- 多个 seed 和多个光源叠加能打破机械重复，让光束看起来像水下散射或雾中透光。
- 纵向蓝绿色衰减是廉价的环境吸收模型，它给二维 overlay 添加水深/空气厚度错觉。
- 这条适合抽成后处理或背景函数；一旦需要物体遮挡，必须额外加入深度 mask、遮挡贴图或真正的体积积分。

练习方向：
- 单独实现 `rayStrength`，把光源位置、参考方向、seed、速度都暴露成参数，观察每个参数对光束形态的影响。光源位置决定发散中心，参考方向决定主光束朝向，seed 改变条纹相位，速度控制动画漂移。把它做成小面板，比直接复制主函数更利于复用。
- 先只叠加一个屏幕外光源，再加入第二个弱光源，比较单组条纹和多组条纹的自然度。单光源容易显得机械和重复，双光源可以制造交错亮带，像水下散射、晨雾漏光或舞台灯叠加。练习时要限制第二光源强度，避免整屏变成均匀雾。
- 加一个简单的 `coord.y` 或距离衰减调色，把同一套光束分别做成水下、晨雾和舞台灯三种风格。水下可用蓝绿纵向吸收，晨雾可用暖白低对比，舞台灯可用高饱和窄束。这个练习能说明结构函数和调色包装可以分开复用。
- 给光束乘一张手绘或程序遮挡 mask，模拟物体切断光线，理解它和真实 volumetric lighting 的差距。遮挡 mask 能让 overlay 不再完全贴屏幕，但它仍不读取深度、不沿光路积分，也不会产生真实阴影体积。需要严肃体积光时，应转向 depth-aware radial blur 或体积 raymarch。
- 把它接到任意静态场景上作为 overlay，记录什么时候增强氛围、什么时候会显得贴在屏幕上。场景本身缺少雾、空气介质或明暗方向时，光束会显得漂浮；如果背景已有水体、烟雾、窗光或舞台空间，它就能低成本补出氛围层。
- 在知识库中把它标作 2D screen-space light rays：没有深度、遮挡采样或体积密度，适合作背景/后期函数。它的价值是便宜、短、参数少、容易叠加，不是物理照明模型。
- 增加 `rayStrength` 参数面板。显示 raySource、rayRefDirection、seedA、seedB、speed、distance falloff 和最终强度，帮助读者把短函数拆成可调控件。
- 做角度域条纹 inspector。显示 sourceToCoord 方向、与参考方向夹角、`cosAngle`、两组 `sin/cos` 条纹和乘积结果，说明光束不是屏幕平行线。
- 建双光源合成对照。单光源 A、单光源 B、A+B、纵向蓝绿色吸收和最终 overlay 五层并排，训练多 seed/多光源如何减少机械感。
- 做遮挡/深度升级实验。无遮挡、手绘 mask、深度 mask、真实体积 raymarch 四种方案用同一场景对比成本、可信度和适用范围。
- 前端展示建议：提供 light-source gizmo、angle-stripe graph、seed/speed sliders、overlay-mask compare、style presets 和“2D 屏幕光束非体积照明”提示。

## 其他信息

### 可复用技巧

- 用方向夹角的正弦/余弦调制可以快速生成光束条纹。
- 两组不同 seed 的光束叠加，比单组更自然。
- 只按屏幕 y 做蓝绿色衰减，就能获得水下或雾中深度感。

### 局限

- 没有遮挡采样，因此光束不会被物体切断。
- 只适合背景或后处理，不能替代真实 volumetric lighting。
- 光源和方向都是硬编码，需要外部场景时应参数化。

### 二次复查记录

### 学习定位

这个 shader 应该放在“2D 屏幕空间光束 / 简化 god rays 背景层”这一类。它没有遮挡采样、深度图或体积积分，只用片元到光源方向的角度变化生成可动画光束，因此适合作为背景、UI 或水下氛围层。

### 源码确认

`rayStrength(raySource, rayRefDirection, coord, seedA, seedB, speed)` 是唯一核心。它计算 `sourceToCoord` 和参考方向的夹角余弦 `cosAngle`，再用两组不同 seed 的 `sin/cos` 组合成条纹亮度，最后乘以到光源距离的衰减。`mainImage` 设置两个屏幕外光源，分别以 0.5 和 0.4 权重相加。

后处理只做一件事：根据 `coord.y` 做自上而下的亮度和颜色衰减，让 RGB 偏向蓝绿色，模拟水深或雾气中的光损失。没有场景输入，也没有物体遮挡。

### 和相邻案例的区别

它和真正体积光、cloud god rays 或 radial blur 后处理不同；这条的优势是干净、短、可参数化，弱点是光束不会被物体切断。适合和 `The Exorcist` 的专门体积光束对照：一个是纯屏幕函数，一个沿命中距离前积分。

### 学习建议

先单独调 `raySource`、`rayRefDirection` 和 seed，看光束方向和条纹如何变化。要接入真实场景时，需要另加深度/遮挡 mask，否则只能作为背景层或风格化 overlay。

### 质量审计记录

审计结论：这是轻量 2D screen-space light rays 函数样本，应放在 material.postprocess-color / screen-space atmospheric overlay 节点。它不做遮挡、不读深度，也不做真实体积积分，而是用方向角条纹和距离衰减生成可动画背景光束。

教学拆解应围绕 `rayStrength()`：先从光源到像素得到方向向量，再与参考方向求夹角余弦；两组不同 seed 的 `sin/cos` 在角度域里制造亮暗条纹，距离项控制远处衰减；`mainImage()` 叠加两个屏幕外光源，再按 `coord.y` 做蓝绿色衰减，得到水下或雾中 god rays 的印象。它适合被抽成一个可参数化小函数。

质量边界：没有遮挡 mask 时光束不会被物体切断，只适合作背景、UI 或风格化 overlay。手册中应和真正体积光、radial blur god rays 分开，突出它“便宜、短、可调”的定位。
