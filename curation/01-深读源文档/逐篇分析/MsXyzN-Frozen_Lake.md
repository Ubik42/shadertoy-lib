# Frozen Lake

```yaml
id: MsXyzN
name: Frozen Lake
author: TDM
source_url: https://www.shadertoy.com/view/MsXyzN
local_folder: assets/love-top-1000/000171-MsXyzN-Frozen_Lake
render_sample: artifacts/render-samples/MsXyzN-Frozen_Lake.png
deep_status: reviewed_visual_and_code
```

## 简介

一个平面冰湖 shader。它不建模真实冰体，而是在湖面交点处沿折射方向采样多层 Voronoi 裂缝、气泡、雪和天空反射，得到透明冰面与深层裂纹的效果。

## 视觉理解

截图是一个冰封湖面场景，远处有山和蓝天，前景冰面透亮，内部有纵横裂纹和白雪斑。视觉重点是半透明蓝冰、裂缝深度和远处地平线反射。

## 代码理解与教学拆解

### 当前代码阅读

Image pass 加 Common，输入一张噪声纹理作为抖动采样。Common 提供 hash、noise、fbm、Voronoi 和 gamma 工具。场景几何本身很简单：主函数构造相机和方向后，只求视线与 `y=0` 平面的交点，所有冰面细节都在 `getObjectColor` 中通过程序化采样模拟。

裂缝由多套 Voronoi border tracing 组成：`mapCracks1/2` 先对 `p.xz` 加 triangle/sin 扭曲，再取 Voronoi 边界距离；`traceCracks1/2/3` 沿折射后的方向在冰内步进，得到不同尺度裂缝的深度。`getObjectColor` 用噪声调全局厚度 `gth`，叠加四层 crack depth、气泡噪声、雪面 mask、Fresnel 反射和 `getSkyColor`。天空函数用 fbm 生成远山轮廓和云，反射版本会加宽山体边缘。

### 教学拆解建议

- 标签建议：冰材质、Voronoi 裂纹、折射方向采样、Fresnel、雪 mask、天空反射。
- 手册中应画出 `plane hit -> refracted ray -> crack tracing layers -> reflection/snow composite`。
- 可与真实体积冰区分：本条是平面上的视觉模型，重点在材质层。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面。辅助关联：反射、折射、Fresnel 与玻璃/水/晶体、Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体。难度 4，定位：核心样本。

学习说明：

一个平面冰湖 shader。它不建模真实冰体，而是在湖面交点处沿折射方向采样多层 Voronoi 裂缝、气泡、雪和天空反射，得到透明冰面与深层裂纹的效果。

学习要点：
- 冰面几何只是一张 `y=0` 平面，厚冰、裂缝、气泡和积雪都在交点材质函数里完成，是“平面材质制造体积错觉”的典型案例。
- 折射方向不是为了真实追踪冰体边界，而是作为进入冰层内部的采样方向，让裂缝有深度和错位。
- 多层 Voronoi border tracing 分别负责大裂纹、细裂纹和深层裂缝，叠加后比单层裂纹更像天然冰面。
- 低频噪声控制冰层厚度和雪覆盖，高频 jitter 控制细裂纹抗锯齿，两类噪声承担的职责不同。
- 远山、天空和 Fresnel 反射给冰面提供环境参照，否则透明裂缝会缺少“表面存在感”。

练习方向：
- 先只做 `y=0` 平面求交，输出命中点坐标色和视线角度，确认材质复杂度全部发生在一个平面 hit point 上。这个步骤能帮助学习者把“冰湖看起来很厚”与“几何其实很薄”分开理解。
- 写一个 warped Voronoi border 裂纹图，只输出黑白裂缝 mask，先不要加天空、雪和气泡。可以先从单层 Voronoi 边界开始，再加入 triangle/sin 扭曲，观察天然冰裂从规则蜂窝变成不规则裂缝的过程。
- 沿折射方向采样 2 到 3 层裂缝深度，把每层用不同颜色显示，理解深层冰裂错觉。重点是折射方向提供“进入冰内部”的采样偏移，而不是严格追踪真实冰体上下边界。
- 分别添加气泡、雪层和 Fresnel 天空反射，观察哪些元素负责透明感，哪些负责冰面表面感。气泡和深裂缝提供厚度，雪层给表面遮盖，Fresnel 与远山反射让湖面读成一个可见表面。
- 对比有 jitter 和无 jitter 的细裂纹画面，记录闪烁、锯齿和模糊之间的取舍。细裂纹频率高，若没有 subpixel jitter 或合适过滤，移动镜头时容易出现亮线闪动。
- 最后把裂缝、气泡、雪、反射四层做成开关截图，形成一张平面冰材质分层图。这样以后复用到玻璃、树脂或冻水材质时，可以明确哪些层可以迁移，哪些是冰湖特有语义。
- 增加视角厚度测试。低角度贴近冰面、俯视和远景三种相机分别输出折射采样偏移和裂缝层深度，检查平面材质在 grazing angle 下是否仍然像厚冰。
- 做材质迁移表。把同一平面材质改成清冰、白霜冰、蓝色湖冰、玻璃地板和树脂板，记录裂缝、气泡、雪层和反射四层哪些保留、哪些替换。
- 做环境依赖对照。关闭远山/天空反射、换成纯色天空、换成暗夜环境三版，观察透明冰面失去环境参照后如何变成普通纹理平面。

### 学习拆解与前端展示补充

- 推荐学习定位：这是平面材质制造体积错觉的高级样本，适合在 Fresnel、Voronoi、折射方向采样和环境反射之后学习。
- 前端分层建议：显示平面命中、折射方向、Voronoi 裂纹层、裂缝深度、气泡、雪 mask、Fresnel 天空反射和 final。
- 关键对照：关闭反射、关闭裂纹、关闭雪、关闭 jitter 四种模式能说明透明冰面为何需要环境、深层纹理和过滤共同支撑。
- 迁移价值：同一结构可迁移到玻璃地板、树脂板、清冰和白霜冰，但裂纹、气泡、雪层权重需要按材质语义重配。
- 前端展示建议：做成“冰湖平面材质分层页”，预览旁放 `plane hit -> refracted ray -> crack tracing -> Fresnel reflection` 流程图。

## 其他信息

### 可复用技巧

- 冰面可从单一平面开始，把复杂度放到折射方向上的程序化体内采样。
- 多层 Voronoi border tracing 能模拟不同尺度的冰裂纹。
- 远山和云可以直接写在 sky function 中，再用 Fresnel 混入冰面。
- 采样噪声纹理做 subpixel jitter，能减轻细裂纹闪烁和锯齿。

### 局限

- 没有真实 3D 冰体几何，裂纹深度是 shader 内部的视觉模型。
- 参数较多，裂纹、雪、气泡和反射之间需要一起调。
- 版权为 CC BY-NC-SA，整理知识库时要保留许可信息。

### 二次复查记录

这条应放进“透明/半透明平面材质：冰、裂纹和反射”章节。几何只是一张 `y=0` 平面，复杂度全部在 `getObjectColor` 内部。它先根据表面点、相机和视线构造折射方向，再沿这个方向调用 `traceCracks1/2/3`，在冰体内部寻找多层 Voronoi crack field。

裂纹层次很细：`mapCracks1/2` 对 `p.xz` 做 triangle/sin 扭曲后取 Voronoi border distance，`traceCracks` 返回裂纹命中深度，随后用 `pow(max(1-depth/gth), HEIGHT_POWER)` 转成发光/发白强度。`gth` 又由低频 3D noise 调制，所以冰层厚度不是均匀常数。

材质合成可以拆成四层：深蓝基底，三组 `noise13(...)*BUBBLES_BRIGHTNESS` 形成气泡，四层 crack depth 混入蓝白裂纹色，最后通过 Fresnel 混入 `getSkyColor(reflect(...), true)` 的山和云反射，再叠雪面 mask。它适合教“平面材质如何通过内部采样显得有厚度”。

### 质量审计记录

审计结论：这条应归入“平面材质的体积错觉”，不是水面几何或真实冰体建模。它只求相机射线与 `y=0` 平面的交点，所有厚冰、气泡、裂纹和雪都由 `getObjectColor` 在材质层完成。

教学拆解建议先把冰面视为一个 hit point。`mapCracks1/2` 用扭曲后的 Voronoi border distance 生成裂缝场，`traceCracks1/2/3` 沿折射方向在冰内走少量步数，返回裂缝相对表面的深度。`HEIGHT_POWER`、`CRACKS_THICKNESS`、`CRACKS_ALPHA` 再把深度转成蓝白裂纹强度。

材质合成适合画成流程图：深蓝基础色，三组 `noise13(... )^20` 做气泡，高低频裂纹混色，`getSnowMask` 覆盖局部雪面，最后通过 Fresnel 混入 `getSkyColor(reflect(...), true)` 的山体和云反射。输入噪声纹理主要用于 subpixel jitter，减少细裂纹闪烁。

复用边界：源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，并依赖一张噪声纹理。知识库可以详细讲算法，但直接用于项目或重新发布需要保留许可约束。
