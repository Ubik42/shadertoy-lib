# Geomechanical

```yaml
id: MdcXzn
name: Geomechanical
author: Bers
source_url: https://www.shadertoy.com/view/MdcXzn
local_folder: assets/love-top-1000/000192-MdcXzn-Geomechanical
render_sample: artifacts/render-samples/MdcXzn-Geomechanical.png
deep_status: reviewed_visual_and_code
```

## 简介

一个工程化的距离场六边形柱阵。它以圆角 hex prism 为基础 primitive，组合 raymarch、DFAO/DFSS、塑料 PBR 和雾化后期，生成密集的 geomechanical 地表。

## 视觉理解

本地截图是一大片白灰色六边形柱阵，近处柱体高低错落，远处逐渐被雾和景深吞没。画面不像原报告自动归类的火焰/云，更准确地说是平滑倒角六棱柱构成的程序机械地貌。

材质是干净的塑料/陶瓷质感：漫反射占主导，边缘有柔和高光，阴影和雾化把密集柱阵压进空间深度。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::六边形网格语义坐标
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::距离场方向可见度步进
函数 f场景距离(世界点):
    [1] 单元甲 = f六角重复(世界点); 单元乙 = f六角重复(世界点 - 半格偏移)
    六角甲 = f圆角六棱柱距离(单元甲.局部点 - 单元甲.动画高度)
    六角乙 = f圆角六棱柱距离(单元乙.局部点 - 单元乙.动画高度)
    返回 f距离较小并携带锚点者(六角甲, 六角乙)
函数 f追踪场景(射线起点, 射线方向):
    [2] 上界距离 = f射线平面求交(几何最高平面)
    如果 上界距离 < 0: 返回 天空记录
    [3] 粗阶段最多循环30次直到 |距离| < 0.01; 行进距离 -= 半个重复周期
    精阶段最多循环30次直到 |距离| < 0.0001，每步最多为重复周期 / 5
    命中记录 = f场景距离(当前位置); 行进距离 += 命中记录.距离
    [4] 法线 = f六次中心差分梯度(修正后命中点)
    返回 追踪记录{行进距离, 法线, 材质编号, 单元锚点}
函数 f遮蔽数据(命中点, 法线):
    [5] 抖动法线甲乙 = f两次通道0噪声旋转法线(命中点, 时间)
    环境开阔度 = 0.5 * (f四样本距离场环境遮蔽(抖动法线甲) + f四样本距离场环境遮蔽(抖动法线乙))
    灯光可见度甲乙 = (f七样本软阴影(灯向甲), f七样本软阴影(灯向乙))
    返回 遮蔽记录{环境开阔度, 灯光可见度甲乙}
函数 f塑料响应(追踪记录, 视向, 两个灯向, 遮蔽数据):
    半角向量 = f单位化(灯向 + 视向); 粗糙度 = 0.45
    [6] 分布项 = f微表面法线分布近似(法线, 半角向量, 粗糙度)
    [7] 菲涅尔项 = f未平方法向反射率的介质五次菲涅尔(1.49, f点积(视向, 半角向量))
    [8] 几何项 = f遮蔽几何近似(法线, 视向, 灯向, 粗糙度)
    镜面项 = 分布项 * 菲涅尔项 * 几何项 / f软化的四余弦分母()
    [9] 颜色 = f三方向环境明暗(法线) * 遮蔽数据.环境开阔度 + f两个灯镜面响应(镜面项, 遮蔽数据)
    返回 f对数雾混合(追踪记录.距离, 颜色, 天空色)
函数 f主图像(像素坐标):
    [10] 动画状态 = f三次样条采样(时间); 相机射线 = f畸变镜头构造射线(像素坐标, 动画状态)
    追踪记录 = f追踪场景(相机位置, 相机射线)
    如果 追踪记录.材质 == 天空: 颜色 = 天空色
    否则: 颜色 = f塑料响应(追踪记录, -相机射线, 两个固定灯向, f遮蔽数据(命中点, 法线))
    输出 = (f暗角(颜色)^0.4545, 1)
```

### 逻辑梳理

1. 这是单 Image Pass，输出当前帧 RGBA 到 Image 的 channel 0，不读取当前帧或上一帧缓冲。`shader.json` 的 `inputs` 为空，但 GLSL 在材质阶段仍采样两次 `iChannel0`，因此该噪声源在导出元数据里没有可靠绑定。
2. 时间先驱动三次 Catmull-Rom 采样：两次得到相机位置/前向差分，一次得到几何圆角、宽度等姿态；实际材质粗糙度随后被硬编码为 0.45。
3. 屏幕坐标按 `iResolution.x` 归一化，经带径向畸变的镜头模型变成世界空间射线；射线先与柱阵最高平面解析求交，负交点直接归为天空。
4. 进入几何区域后，场函数把世界点折回两组错位重复单元，分别求圆角六棱柱距离，保留更近柱体的材质编号和世界锚点。
5. 主求交先做最多 30 次粗步进，再回退半个 z 周期并做最多 30 次限幅精步进；之后补一次场查询修正位置，再用六次场查询得到法线。
6. 塑料命中点用两次程序纹理采样抖动法线，沿两条法线各做 4 次 AO，并沿两个灯向各做 7 次软阴影查询。
7. 两个固定方向光各评估一次 D/F/G 风格镜面项；三方向经验环境明暗承担“漫反射外观”，AO、软阴影和雾依次调制结果。
8. 天空或材质颜色经过对数距离雾、四次暗角和 `pow(0.4545)` 显示编码后写出；没有路径采样、历史积累、PDF、MIS、IBL、预过滤环境图或 BRDF LUT。

### 关键算法

**1. 两组错位重复生成连续六角柱阵。** 本例与[六边形网格语义坐标](../公共逻辑/六边形网格语义坐标.md)共享“格编号/锚点与格内局部坐标分离”的思想，但源码不是一次选择最近六边中心：`DF_repeatHex` 先做矩形周期折回，`DF_composition` 再对第二组半格偏移重复执行同样过程，最终比较两个圆角柱距离。每次 `DF_composition` 因此固定调用 2 次重复和 2 次 `DF_RoundedHex`。柱高由单元锚点与时间正弦决定，锚点身份保证整根柱体同步运动。

**2. 上界平面只裁掉天空空域。** `TRACE_zprime` 以 `dot(po-o,pn)/dot(d,pn)` 求最高平面交点，负值返回 `MAX_DIST`。这能避免从相机一路 march 到地表，但没有对 `dot(d,pn)=0` 做平行保护；无穷或 NaN 会进入依赖平台的比较路径。函数末尾第二个 `return t` 永远不可达。

**3. 两阶段步进补偿重复场的过冲。** 它以 30 次粗循环把误差压到 `0.01`，无论粗阶段为何停止都回退 `Z_REPEAT_DIST/2`，再以 `min(dist,Z_REPEAT_DIST/5)` 做 30 次精循环，目标误差 `0.0001`。这可对抗圆角距离和域重复造成的非保守步长，但与公共的[SDF 光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)相比，源码没有最大距离或显式命中标记：两段预算耗尽后仍返回当前位置，并继续按命中着色。

**4. 命中属性采用“额外查询后再差分”。** `TRACE_geometry` 在步进后调用 1 次 `DF_composition` 取得材质/锚点并把残差加到 `rayLen`，然后 `DF_gradient` 做 6 次中心差分。主命中最坏为 `60+1+6=67` 次场查询；法线来自世界空间梯度，而 `objectPos` 仅保存单元锚点，当前材质并未继续使用它。

**5. AO 与软阴影共用方向距离查询骨架。** 这部分可对照[距离场方向可见度步进](../公共逻辑/距离场方向可见度步进.md)。两路 DFAO 各固定 4 次查询，以 `t-dist` 累计近场遮蔽；两路 DFSS 各固定 7 次，以最小 `dist/t` 近似半影，均无提前退出。加上主命中的 67 次，每个塑料命中像素最坏是 `67+8+14=89` 次 `DF_composition`，也就是 178 次重复和 178 次圆角柱距离评估。

**6. D 项是 GGX 形状近似。** `PBR_ABL_Equation` 使用 `D = r^2 / (pi*(NdotH^2*(r^2-1)+1)^2)`，其中 `r` 直接是 0.45，并只在 `NdotH>0` 时启用。它没有采样微表面方向，不存在对应 PDF；这里只是给两个确定灯向直接求值。

**7. 介质 Fresnel 的 F0 实现漏了平方。** 物理介质法向反射率应为 `((1-n)/(1+n))^2`，源码却计算 `abs((1-n)/(1+n))` 后直接送入 Schlick 五次式。对塑料 IOR 1.49，源码 F0 约 0.197，而平方后约 0.039，因此高光被显著抬高；参数 `ior_k` 和 `metallic` 完全没有被使用。

**8. G 项和最终分母都含个人化软化。** `Gk=(r+1)^2/8`，再分别计算灯向和视向的 Schlick-Smith 因子；镜面值用 `D*F*G / (4*NdotV*NdotL*(1-0.2)+0.2)`。标准直接光还应处理外部 `NdotL`、有效半球和能量分配，本例没有在返回值外乘 `NdotL`，而用 `softTr=0.2` 避免掠射分母过尖，所以它是对两个固定方向直接求值的 Cook-Torrance 风格高光，不是严格 BRDF 实现，更没有可采样 BSDF、PDF、throughput 或 MIS 权重。

**9. “塑料”主要由经验环境明暗塑造。** `MAT_Plastic` 的 `cDiff` 和传入 `N` 未使用，也没有 albedo/metallic 漫反射分项。三组带方向的常量颜色先形成环境底色并乘 AO，再把两盏灯镜面按软阴影相加；即使 `dfss=0`，`roughness*0.25` 仍保留部分高光。`PBR_HDRremap(vec3(1))` 还会把白灯改为高强度暖色，之后雾、暗角和 gamma 统一画面。

**10. 动画与通道存在明确死接口。** `ANIM_main` 每像素调用 3 次 Catmull-Rom，每次取 4 个控制点，共 12 次控制点选择；`geometryKeyFrames` 的 roughness 分量没有接到材质，`geometry_scale` 也未使用。材质调用 2 次 `SAMPLER_trilinear`，每次只做 1 次 `iChannel0` 采样，但元数据没有声明该输入，运行器若未隐式绑定资源，抖动值将由默认采样器状态决定。`new_TraceData`、`TRACE_debug`、`fRemainingAlpha`、`oFloor` 与 `TRACE_zprime` 的第二个返回都是当前输出路径的死代码或死变量；天空分支未初始化 `normal`，但 `MAT_apply` 在读取它之前立即返回天空色。

### 难点效果怎样形成

机械陶瓷地貌由“两个错位六角重复层 + 圆角竖边 + 单元高度波 + 两阶段稳定求交 + AO/软阴影 + 宽塑料高光 + 雾和镜头”共同形成。几何层给出密集但可区分的柱体，AO 压暗缝隙，软阴影提供大尺度方向，偏高的介质 Fresnel 和暖色 HDR 灯把边缘提亮，远处再由对数雾吞没，因此即使没有真实漫反射 BRDF，也会读成干净的塑料或陶瓷。

可验证地把 `CL0`、`CL1` 两个 `PBR_ABL_Equation` 结果替换为零后，六角起伏、缝隙 AO、方向环境明暗和雾仍完整存在，但柱顶与圆角边缘的暖色镜面高光消失；若只关闭两路 DFAO，几何和高光仍在，柱间接触缝却明显发灰、阵列厚重感下降。把第二组 `oHexB` 删除则材质完全不变，但半格填充消失，地表会露出规则空隙。

## 其他信息

### 可复用技巧

- 把 camera、trace、material、postprocess 分层，是复杂单 pass shader 可维护的关键。
- 圆角六边形柱体适合构造蜂窝、机械地貌和 sci-fi 地板。
- DFAO/DFSS 可以在没有 shadow map 的 SDF 场景中提供扎实接触阴影。
- PBR 函数即使用简化灯光，也能让程序几何避免“纯 demo 灰模”。

### 局限

- 单文件全局状态较多，抽出到引擎项目时需要重新梳理数据流。
- 70 步级别 raymarch 加 AO/阴影采样，成本明显高于普通几何 demo。
- 权利标记含 creative commons/commercial restriction，训练或再分发要单独过滤。

### 当前代码阅读

单 Image pass，但工程化程度很高，713 行。`DF_RoundedHex` 定义圆角六棱柱距离场，`TRACE_zprime`/`TRACE_main` 组织场景，`RAYMARCH_isosurface` 负责等值面求交，`RAYMARCH_DFAO` 和 `RAYMARCH_DFSS` 分别做距离场 AO 与软阴影。

着色使用完整的 PBR 风格函数：`PBR_Fresnel_Schlick_Dielectric`、`PBR_ABL_Equation`、`MAT_Plastic` 组合出塑料材质，`MAT_addFog` 添加大气深度，`POST_ProcessFX` 做后期。`ANIM_main` 负责把时间驱动的参数写入全局动画状态。

### 教学拆解建议

- 标签建议：复杂 SDF 工程、六边形重复、圆角棱柱、DFAO、距离场软阴影、PBR 近似、Catmull-Rom 相机。
- 手册中应把它作为“单 pass 工程化组织”示例，重点讲模块边界和调试枚举。
- 可补一个结构图，把 `DF_composition -> TRACE_geometry -> MAT_apply -> POST_ProcessFX` 串起来。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照。难度 4，定位：参考样本。

学习说明：

一个工程化的距离场六边形柱阵。它以圆角 hex prism 为基础 primitive，组合 raymarch、DFAO/DFSS、塑料 PBR 和雾化后期，生成密集的 geomechanical 地表。

学习要点：
- 把 camera、trace、material、postprocess 分层，是复杂单 pass shader 可维护的关键。
- 圆角六边形柱体适合构造蜂窝、机械地貌和 sci-fi 地板。
- DFAO/DFSS 可以在没有 shadow map 的 SDF 场景中提供扎实接触阴影。
- PBR 函数即使用简化灯光，也能让程序几何避免“纯 demo 灰模”。

练习方向：
- 第一阶段实现六边形 primitive。写 `DF_repeatHex()` 和 `DF_RoundedHex()`，用单个圆角六棱柱显示局部坐标、anchor、边缘圆角、顶面/侧面距离。
- 第二阶段组合机械地表。在 `DF_composition()` 中叠两组错位六边形重复层，用高度动画、层级 id 和间隙控制生成 geomechanical 起伏，并输出对象 id 调试图。
- 第三阶段优化追踪入口。用 `TRACE_zprime()` 先与几何上界平面求交，再进入 `RAYMARCH_isosurface()`；对比无裁剪、有裁剪、过冲补偿三版的步数和漏命中。
- 第四阶段拆阴影与 AO。分别打开 `RAYMARCH_DFAO()`、`RAYMARCH_DFSS()`、jitter 和软阴影半径，观察接触阴影、缝隙暗部和机械厚重感的来源。
- 第五阶段恢复材质与镜头。加入 `MAT_Plastic()`、高光粗糙度、雾、vignette/gamma 和 Catmull-Rom 相机路径，把灰模推进到塑料/陶瓷机械地貌。
- 第六阶段写架构边界。按 camera、trace、distance field、material、postprocess 分层记录单 pass 大型 SDF 工程结构；源码含 NC 授权，复用或商业化需避开限制。
- 做模块调用图：从 `ANIM_main/CAM_*` 到 `TRACE_zprime/TRACE_main`，再到 `DF_composition`、`MAT_Plastic` 和 `POST_ProcessFX`。这篇的学习重点之一是单文件如何维持工程边界。
- 建立六边形重复调试页：显示世界坐标、hex cell anchor、局部坐标、两组错位重复层和最终高度。重复空间中保留对象身份，是它区别于普通 `mod` 平铺的关键。
- 做 raymarch 成本表：无上界裁剪、`TRACE_zprime` 裁剪、过冲补偿、开启 AO、开启软阴影五种模式分别记录步数和画面差异。机械地貌的厚重感和成本绑定很紧。
- 输出材质贡献图：基础 diffuse、Fresnel、高光、DFAO、DFSS、fog 和 postprocess 分开显示。PBR 近似要说明每一层如何把灰色柱阵变成陶瓷/塑料质感。
- 前端学习视图建议提供“几何重复、trace 诊断、AO/阴影、材质、最终镜头”五个 tab，避免只把它当作一张六边形图案看。

### 学习拆解与前端展示补充

- 这篇应作为复杂单 pass SDF 工程架构案例。前端要按 camera/animation、trace、distance field、material、postprocess 五个 tab 组织，而不是只显示六边形柱阵截图。
- 几何调试应覆盖 `DF_repeatHex`、hex cell anchor、局部坐标、两组错位重复层、`DF_RoundedHex` 边缘圆角和最终 height/id。重复空间中保留对象身份是它区别普通 `mod` 平铺的关键。
- trace 诊断要有成本表：无上界裁剪、`TRACE_zprime` 裁剪、过冲补偿、开启 DFAO、开启 DFSS 五种模式的步数和画面差异。复杂机械地貌的画质与成本绑定紧密。
- 材质贡献要分层显示：基础 diffuse、Fresnel、高光、DFAO、DFSS、fog、vignette/gamma。这样用户能看到 PBR 近似如何把灰色柱阵变成陶瓷/塑料机械感。
- 前端展示建议：做成“Geomechanical SDF 工程拆解台”，包含模块调用图、六边形重复调试、trace 成本诊断、AO/软阴影、PBR 材质分层、相机路径和 NC 授权提示。

### 二次复查记录

这条应作为“复杂 SDF 单文件工程架构”的重点样例。它不是单个漂亮 primitive，而是把距离场、raymarch、材质、动画、相机和后期拆成了清晰模块：`DF_*` 负责几何，`RAYMARCH_*` 负责求交、AO 和软阴影，`MAT_*` 负责塑料材质与雾化，`ANIM_main` 和 `CAM_*` 负责时间驱动的镜头路径。

几何核心是重复六边形柱阵。`DF_repeatHex` 把世界坐标折回周期单元，同时记录 anchor 位置；`DF_RoundedHex` 在普通六棱柱基础上加入竖边圆滑，解决蜂窝柱体在 60 度边缘处过硬的问题；`DF_composition` 再用两组错位六边形重复层填补图案。这套结构比单纯 `mod` 重复更适合讲“重复空间中如何保留对象身份和局部动画”。

着色层也有教学价值。它使用两路距离场软阴影、两次带 jitter 的 DFAO，以及简化 Cook-Torrance 风格高光来塑造陶瓷/塑料感。`TRACE_zprime` 先与几何上界平面求交，减少从远处天空一路 march 的浪费；`RAYMARCH_isosurface` 还做了过冲补偿，应结合周期距离场容易 overstep 的问题讲解。源码标注为 Creative Commons Non-commercial，手册中保留学习分析即可。

### 质量审计记录

审计结论：这篇应归入 engineered SDF scene architecture / rounded-hex prism repetition / NC PBR material reference。它不是单个 primitive 展示，而是适合讲复杂单 pass 如何模块化组织的工程样本。

教学手册中建议按模块边界讲：`DF_repeatHex` 把世界坐标折回六角周期单元并记录 anchor，高度变化来自动画通道；`DF_RoundedHex` 在普通六棱柱边界上加入 smooth radius，解决机械蜂窝柱体竖边过硬的问题；`DF_composition` 用两组错位重复层填满地表。追踪阶段 `TRACE_zprime` 先与几何上界平面求交，减少空域 march；`RAYMARCH_isosurface` 做过冲补偿；命中后再取 material/objectPos/normal。材质阶段用两路 `RAYMARCH_DFSS`、两次带 jitter 的 `RAYMARCH_DFAO` 和 `MAT_Plastic` 的简化 Cook-Torrance/PBR 高光塑造陶瓷塑料质感，最后雾和 vignette/gamma 统一画面。

质量边界：源码标注 Creative Commons Non-commercial license，并引用 IQ 距离函数、sphere tracing 和 Catmull-Rom 资料。学习书中可重点讲“复杂 SDF 单文件工程架构”，但复用或商业化要避开 NC 授权。
