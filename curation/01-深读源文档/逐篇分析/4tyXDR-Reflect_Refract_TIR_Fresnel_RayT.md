# Reflect Refract TIR Fresnel RayT

```yaml
id: 4tyXDR
name: Reflect Refract TIR Fresnel RayT
author: demofox
source_url: https://www.shadertoy.com/view/4tyXDR
local_folder: assets/love-top-1000/000116-4tyXDR-Reflect_Refract_TIR_Fresnel_RayT
thumbnail: assets/love-top-1000/000116-4tyXDR-Reflect_Refract_TIR_Fresnel_RayT/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_refraction_fresnel
```

## 简介

透明玻璃材质的反射折射与菲涅耳教学案例。它用 cubemap 作为环境、checkerboard 作为参照平面，主物体默认是玻璃球；相机光线命中玻璃后按 Fresnel 权重混合外部反射和内部折射路径，内部路径会多次反射并按距离累积吸收。适合作为透明材质光线追踪的入门范例。

## 视觉理解

缩略图是一个深蓝近黑的透明玻璃球，放在灰白棋盘平台上，背景是柔焦的 cubemap 环境。球体内部能看到环境和棋盘的扭曲反射/折射，球下有清晰接触阴影，边缘反射更强，中心区域透射更明显。这个画面非常适合作为玻璃、Fresnel、全反射和 Beer 吸收的基础教学案例。

它不是路径追踪噪声型作品，而是一个单 Image pass 的教育向 ray tracer。场景元素很少：一个主物体、一个棋盘盒/平台、一个环境 cubemap、一个方向光。少量对象让反射、折射、全内反射和吸收的职责非常清楚。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::解析射线基元求交与最近命中
引用 公共逻辑::透明介质的Fresnel全反射与Beer吸收
函数 f主图像(像素坐标):
    相机 = f建立世界空间环绕相机(鼠标, 时间)
    累计颜色 = (0, 0, 0)
    对 子样本 从 1 到 16:
        抖动射线 = f构造分层抖动相机射线(像素坐标, 子样本, 相机)
        [1] 最近命中 = f合并最近命中(f解析平台盒求交(抖动射线), f解析主物体求交(抖动射线))
        如果 最近命中是天空: 子样本颜色 = f采样立方体环境(抖动射线.方向)
        否则如果 最近命中是平台: 子样本颜色 = f棋盘平台光照(最近命中)
        否则:
            [2] 外表反射率 = fSchlick与全反射权重(外部折射率, 内部折射率, 最近命中)
            反射方向 = f反射(抖动射线.方向, 最近命中.法线)
            反射颜色 = f场景射线颜色(最近命中.位置 + 0.001 * 反射方向, 反射方向)
            入射方向 = f折射(抖动射线.方向, 最近命中.法线, 外部折射率 / 内部折射率)
            [3] 内部颜色 = f追踪内部主链(最近命中.位置 + 0.001 * 入射方向, 入射方向)
            子样本颜色 = 外表反射率 * 反射颜色 + (1 - 外表反射率) * 内部颜色
        累计颜色 = f增量平均(累计颜色, 子样本颜色, 子样本)
    返回 f伽马编码(累计颜色, 1 / 2.2)
函数 f追踪内部主链(起点, 方向):
    剩余权重 = 1; 累计内距 = 0; 出射累计 = (0, 0, 0)
    最多循环 10 次:
        [4] 出口命中 = f解析主物体求交(起点, 方向)
        如果 出口命中无效: 返回 出射累计
        累计内距 += 出口命中.距离
        [5] 吸收 = f指数(-吸收系数 * 累计内距)
        内反射率 = fSchlick与全反射权重(内部折射率, 外部折射率, 出口命中)
        出射方向 = f折射(方向, 出口命中.法线, 内部折射率 / 外部折射率)
        出射累计 += f场景射线颜色(出口命中.位置 + 0.001 * 出射方向, 出射方向) * (1 - 内反射率) * 剩余权重 * 吸收
        方向 = f反射(方向, 出口命中.法线); 起点 = 出口命中.位置 + 0.001 * 方向; 剩余权重 *= 内反射率
    返回 出射累计
```

### 逻辑梳理

1. Image 是唯一 Pass，`iChannel0` 是 cubemap；像素先转成以世界原点为目标的环绕相机射线，鼠标未按下时相机随时间旋转。
2. 每像素执行 16 条抖动射线。每条射线都解析测试棋盘平台盒和默认半径 `0.5` 的球，并以距离决定最近可见物；盒和 gem 只是 `OBJECT_TYPE` 的未启用编译分支。
3. 未命中时直接采 cubemap，平台命中时做棋盘纹理、方向光和可选主物体阴影；命中透明球时才进入折反射主链。
4. 外表面用 `FresnelReflectAmount()` 分配反射与入射能量，反射光去查询平台或 cubemap，折射光进入球内。
5. 内部路径最多命中球面 10 次；每次累计真实段长、加入当前可出射贡献，再把剩余权重沿镜面反射方向传给下一次循环。无交点或预算耗尽即停止，没有按低吞吐量提前结束。
6. 16 个子样本以增量平均合成，最后只做 `1/2.2` gamma。画面中的厚处偏蓝、掠射亮边和背景扭曲分别来自累计吸收、Fresnel/TIR 和环境折射，而不是 alpha 混合。

### 关键算法

**1. 解析求交与最近命中。** 复用[解析射线基元求交与最近命中](../公共逻辑/解析射线基元求交与最近命中.md)。本例的 `RayIntersectSphere()` 在近根为负时选择远根并翻转法线，因此同一函数同时处理球外入射和球内出射；平台使用 slab 盒求交。默认每条子样本固定做 1 次平台盒测试和 1 次主物体测试，透明命中后还会再做 1 次反射场景盒测试以及最多 10 次内部主物体、10 次出射场景盒测试。

**2. Schlick 权重同时处理临界角。** 复用[透明介质的 Fresnel、全反射与 Beer 吸收](../公共逻辑/透明介质的Fresnel全反射与Beer吸收.md)。`r0=((n1-n2)/(n1+n2))^2` 给出正入射基础反射率，`r0+(1-r0)(1-cosX)^5` 让掠射角趋向全反射。从高折射率到低折射率时，代码先算 `sinT2=(n1/n2)^2(1-cosX^2)`；大于 1 就返回反射率 1。默认 `n外=1.00029`、`n内=1.125`，折射较弱；提高内部 IOR 会增强弯折并扩大 TIR 角域。调用处把 `normal` 与 `incident` 的语义顺序写反，但函数只使用二者点积，所以当前结果不变。

**3. 外反射与内部主链分工。** `RayTracePixelColor()` 只在外表分一次权：反射方向立即调用 `GetSceneRayColor()`，折射方向交给 `GetObjectInternalRayColor()`。每条透明子样本最多执行 11 次场景颜色查询，即外反射 1 次、每个内部 bounce 出射 1 次；这些查询命中平台时不采 cubemap，错过平台时各采 1 次 cubemap，因此 cubemap 上限是每像素 `16*11=176` 次。

**4. 固定十次内部反射。** `GetObjectInternalRayColor()` 每轮先求下一出口，再计算出射贡献，随后无条件沿反射方向继续。默认球体会持续有出口交点，所以通常跑满 10 轮；完整透明命中链每条子样本有 11 次核心主物体求交，平台光照若触发阴影判断，还可额外调用最多 11 次主物体求交。乘上 16x SSAA，核心主物体求交上限为 176 次，阴影附加上限也是 176 次。TIR 时 `refract()` 会给零向量，但代码仍发起一个权重为零的场景查询，这是实现冗余而非额外光路。

**5. 累计距离吸收。** 每段长度先加到 `absorbDistance`，再计算 `exp(-OBJECT_ABSORB*absorbDistance)`；默认吸收系数 `(8,8,3)` 让红绿衰减比蓝色快，路径越长越偏蓝。它适合表现均匀介质，但每个 bounce 都用“从入口至当前出口”的累计吸收乘当前出射项，并非完整 BSDF 路径积分。`OBJECT_DIFFUSE=0` 且 `OBJECT_SPECPOWER=0`，两处 `LightPixel()` 表面附加项当前恒为零，属于保留但不生效的代码。

### 难点效果怎样形成

玻璃感由三层共同成立。第一层是棋盘平台与 cubemap 提供高频参照，使反射和折射方向变化可见；第二层是外表 Fresnel 与内部 TIR 把正视透射、掠射反射分开；第三层是累计段长吸收把几何厚度变成颜色差异。16x SSAA 只平滑轮廓与高频棋盘，不产生透明光路。

可验证删层：删除 `GetObjectInternalRayColor()` 中的 `absorbDistance` 累加与 `exp(...)` 乘法，球的反射、折射扭曲、TIR 亮边和棋盘背景仍保留，但厚路径的蓝色染色消失，球会接近无色清玻璃；再把内部循环改成只执行一次，首个背面折射仍在，后续内部反射形成的边缘层次消失。实现边界是确定性解析 ray tracer：没有粗糙微表面、随机 BSDF 积分、焦散或递归分支树，`MAX_RAY_BOUNCES` 只是固定预算。

## 其他信息

### 可复用技巧

- 透明材质调试需要一个有高频参照的背景，checkerboard 和 cubemap 都能让折射扭曲变得可见。
- Fresnel 应同时影响反射和透射权重；边缘视角反射更强，正视角透射更强。
- 全内反射可以自然来自折射率和入射角判断，不需要手工画亮边。
- Beer absorption 应按光线在介质内走过的距离累积，不能只乘一个固定颜色。
- 单 Image pass 也可以做教育向 ray tracer，只要对象数量少、求交解析、反弹次数有限。

### 局限

- 这不是完整物理路径追踪；没有 rough refraction、色散、能量严格守恒、多光源重要性采样或真实 caustics。
- 主物体和棋盘都是解析几何，没有模型资源；真实复杂玻璃模型需要另外的 mesh/ray intersection 或 SDF 表达。
- 透明效果依赖 cubemap，缺少环境贴图时折射/反射会失去大量可读信息。
- `MAX_RAY_BOUNCES` 和 16 次 SSAA 会增加成本，移动端或低性能 viewer 需要降级。
- 参数是教学向宏开关，适合实验，不适合直接当材质系统接口。

### 教学拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：相机射线与解析几何求交、PBR、BRDF、粗糙度与金属度、纹理、Cubemap、视频与外部媒体。难度 4，定位：进阶样本。

学习说明：

透明玻璃材质的反射折射与菲涅耳教学案例。它用 cubemap 作为环境、checkerboard 作为参照平面，主物体默认是玻璃球；相机光线命中玻璃后按 Fresnel 权重混合外部反射和内部折射路径，内部路径会多次反射并按距离累积吸收。适合作为透明材质光线追踪的入门范例。

学习要点：
- 透明材质调试需要一个有高频参照的背景，checkerboard 和 cubemap 都能让折射扭曲变得可见。
- Fresnel 应同时影响反射和透射权重；边缘视角反射更强，正视角透射更强。
- 全内反射可以自然来自折射率和入射角判断，不需要手工画亮边。
- Beer absorption 应按光线在介质内走过的距离累积，不能只乘一个固定颜色。
- 它是 `a study of glass` 之前更易读的解析锚点：本例用球/盒解析求交把 Fresnel/TIR/Beer 主链路讲清楚，后者再把相同问题迁移到 SDF inside marching 和多阶段材质实验。

练习方向：
- 先写最小解析求交框架：球、平面、盒子各自返回 hit distance、normal、material id，用棋盘平台和 cubemap 背景做折射参照；这一步不要急着加玻璃颜色，目标是确认射线方向、法线朝向、内外介质判断都稳定。
- 实现 `FresnelReflectAmount` 时把它拆成三张调试图：Schlick 反射率、折射方向是否有效、最终反射/透射权重。尤其要在从高折射率进入低折射率时计算 `sinT2`，让边缘高亮来自物理入射角，而不是额外描边。
- 专门做一次全反射练习：把相机放到玻璃体内部或让射线从玻璃射向空气，当 `sinT2 > 1.0` 时只走反射分支；截图对比普通 Fresnel、接近临界角、完全内反射三种状态，建立 TIR 的直觉。
- 玻璃内部路径不要写成一次 refract 后直接采样背景，而是循环求交、反射、再次出射；每次命中都更新当前介质、法线朝向和 ray origin 偏移，记录 bounce 序列，理解透明材质为什么比普通镜面更依赖路径状态。
- Beer absorption 用“实际内部路径长度”累计，先输出 path length，再输出 `exp(-absorbColor * length)`，最后再乘到透射颜色上；和固定蓝绿色 tint 版本做对照，说明厚处更深、薄边更亮的透明体积感来自路径长度差异。
- 把 SSAA、`MAX_RAY_BOUNCES`、对象数量拆成三个性能档位：教学档保持清晰路径，展示档提高采样，低配档减少内部反弹；透明材质 shader 很容易把抗锯齿和多次折反射混在一起，需要单独记录成本来源。
- 扩展练习可以加入 rough refraction、色散和 caustics 的伪实现，但文档中要标出它们不是本例核心；本例最适合学习解析 ray tracing 中透明材质的 Fresnel/TIR/Beer absorption 主链路。
- 最后写一个“和路径追踪的边界”小结：这里有多次确定性射线和 cubemap 背景，但没有随机采样、能量守恒的 BSDF 积分、真实焦散或粗糙微表面统计，所以它是透明材质教学 ray tracer，不是完整离线路径追踪器。

前端展示建议：

- 增加 analytic-raytracing inspector。显示相机射线、球/盒/平面解析求交、命中法线、材质 ID、棋盘平台和 cubemap 环境采样。
- 做 Fresnel-TIR debugger。分别输出 Schlick 反射率、入射角、折射率比、`sinT2`、全内反射触发状态、反射权重和透射权重。
- 建 internal-bounce path viewer。逐 bounce 显示内部交点、法线翻转、反射方向、折射出射方向、ray origin 偏移、路径长度和是否继续在介质内弹射。
- 做 Beer-absorption lab。把内部 path length、`exp(-absorb*distance)`、固定 tint、真实距离吸收和不同 `MAX_RAY_BOUNCES` 结果并排比较。
- 前端展示建议：提供 ray path overlay、Fresnel/TIR charts、internal bounce table、Beer absorption controls、object-type switcher、SSAA/bounce performance presets、cubemap dependency badge 和“透明材质解析 ray tracer 教学样本非完整路径追踪器”提示。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：优先级 96；这是反射/折射/Fresnel/TIR 教学链路中结构最清楚的解析 ray tracer 样本。
- 视觉复查：缩略图为透明深蓝玻璃球、棋盘平台、柔焦 cubemap 背景和接触阴影。边缘强反射、中心折射和内部暗色吸收都清晰可见。
- Pass / 状态结构：单 Image pass，输入 cubemap ch0；没有 buffer feedback。`mainImage` 负责 orbit camera 和 16 次 jittered SSAA。
- 源码关键点：`FresnelReflectAmount` 中的 Schlick 和 TIR 判断、`GetObjectInternalRayColor` 的多次内部反射与 Beer 吸收、`GetSceneRayColor` 的棋盘/环境分支、`RayTracePixelColor` 的反射折射混合是阅读主轴。
- 资源判断：没有模型资源；主物体、平台和阴影全由解析求交生成。外部资源是 cubemap 环境贴图。
- 后续可扩展笔记：拆成“Schlick Fresnel 与 TIR”“Beer absorption by path length”“analytic ray tracing vs SDF raymarching”“透明材质调试背景设计”四个教学条目。

### 质量审计记录

- 分类确认：应放在透明/折射/Fresnel/TIR 基础教程章节。它是解析 ray tracer 教学样本，不是 SDF 或路径追踪噪声型作品。
- 技术可信度：现有分析准确覆盖 Schlick Fresnel、TIR 判断、内部多 bounce、Beer 吸收、棋盘/环境调试背景和解析求交。需要保留“非完整物理路径追踪”的边界。
- 学习价值：适合作为透明材质学习链路的起点。读者能先理解折射率、内部/外部状态、全反射和吸收，再进入钻石、宝石、SDF 内部 march 等复杂案例。
- 对照关系：可与 simple refraction test、A lonely diamond、Creation Stone、Raytraced Quartic Surface 对照；本例负责最清晰的基础折射概念。
