# Old watch (IBL)

```yaml
id: lscBW4
name: Old watch (IBL)
author: reinder
source_url: https://www.shadertoy.com/view/lscBW4
local_folder: assets/love-top-1000/000283-lscBW4-Old_watch_IBL_
render_sample: artifacts/render-samples/lscBW4-Old_watch_IBL_.png
deep_status: reviewed_visual_and_code
```

## 简介

一个多 pass 的 PBR 怀表静物 shader。几何由 Common 中的 SDF 怀表、表链、铅笔和桌面组成，材质由 albedo、roughness、metallic 和 AO 控制；Image pass 使用 cubemap IBL、Fresnel、BRDF LUT 和玻璃反射渲染出近似真实的金属怀表。

## 视觉理解

截图是一只放在木桌上的老怀表，后面有一支铅笔和表链。表壳是金属，表面有玻璃反射，表盘刻度和指针清楚，桌面有木纹。它是这一批里最偏“产品级静物渲染”的 shader。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::粗代理筛选后的局部高精度距离查询
引用 公共逻辑::Split-sum镜面IBL的预过滤环境与DFG查找
函数 f缓冲区A(像素坐标):
    上一帧像素 = f精确读取(上一帧缓冲区A, 像素坐标); [1] 如果缓存分辨率失效 且 字体与噪声资源就绪: 输出 = f生成表盘红通道与玻璃粗糙度绿通道(像素坐标)
    否则: 输出 = 上一帧像素
函数 f缓冲区B(像素坐标):
    上一帧像素 = f精确读取(上一帧缓冲区B, 像素坐标); [2] 如果缓存分辨率失效: 输出.rg = f积分微表面分裂和查找表(横轴视法线夹角, 纵轴粗糙度, 128)
    否则: 输出 = 上一帧像素
函数 f场景距离(世界点, 怀表局部点, 三根指针局部点, 怀表候选, 铅笔候选):
    最近距离, 材质编号 = f桌面距离与编号(世界点)
    如果 世界点.z > 1.1: 最近距离, 材质编号 = f合并表链(...)
    如果 铅笔候选: 最近距离, 材质编号 = f合并铅笔部件(...)
    如果 怀表候选: 最近距离, 材质编号 = f合并表壳表盘指针(...)
    返回 (最近距离, 材质编号)
函数 f实体追踪(射线起点, 射线方向):
    [3] 怀表候选, 铅笔候选 = f射线盒求交(各自局部射线)
    在桌面上下界区间内最多循环 48 次:
        表面记录 = f场景距离(当前世界点, 各局部点, 怀表候选, 铅笔候选)
        如果 表面记录.距离 < 0.00025 * 行进距离 或 行进距离 > 远端: 结束循环
        行进距离 += 表面记录.距离
    返回 f实体命中或未命中(行进距离, 表面记录.材质编号, 远端)
函数 f渲染(射线起点, 射线方向):
    实体命中 = f实体追踪(射线起点, 射线方向); 颜色 = (0, 0, 0)
    如果 实体命中有效:
        [4] 法线, 基色, 遮蔽, 粗糙度, 金属度 = f材质属性(命中点, 材质编号, 木纹, 当前帧缓冲区A)
        [5] 颜色 = f分裂和环境光照(基色, 法线, 视线, 遮蔽, 粗糙度, 金属度, 立方体贴图, 当前帧缓冲区B) * f经验距离衰减(命中点)
    [6] 玻璃命中 = f玻璃椭球追踪(射线起点, 射线方向, 解析球区间, 24)
    如果 玻璃比实体更近: 颜色 = f菲涅耳玻璃反射覆盖(颜色, 玻璃命中, 当前帧缓冲区A, 当前帧缓冲区B, 立方体贴图)
    返回 f有理式色调映射(f非负(颜色 - 0.004))
函数 f主图像(像素坐标):
    相机 = f鼠标或时间环绕相机()
    [7] 对 2 * 2 个子像素: 累计颜色 += f渲染(相机.起点, f子像素射线(像素坐标, 相机))
    输出 = (累计颜色 / 4, 1)
```

### 逻辑梳理

1. Common 不产生纹理，它给 Buffer 与 Image 共享全部 SDF、坐标变换、材质编号、追踪和材质函数；真正有输出的是 Buffer A、Buffer B 和 Image。
2. Buffer A 只在分辨率变化且字体/噪声资源就绪时重算：R 保存表盘明度，G 保存玻璃粗糙度，左下元数据像素写分辨率；其余帧逐像素复制自身上一帧。
3. Buffer B 同样按分辨率缓存，横轴是 \(N\cdot V\)，纵轴是 roughness，每像素用 128 个 Hammersley/GGX 样本积分出 split-sum BRDF LUT 的 A、B 两个系数。
4. Image 的每条相机射线先和怀表、铅笔包围盒求交，得到整条射线是否可能访问这些昂贵部件；随后在世界空间桌面区间内最多执行 48 次距离步进，表链则按 `z` 区域独立判断。
5. 实体命中后，材质编号选择木桌、铅笔、表盘、指针、金银表壳的基色、粗糙度和金属度；四点差分法线、六点 AO、木纹及 Buffer A 表盘纹理共同补齐表面属性。
6. `lighting` 没有方向灯，而是把固定高 LOD cubemap 当漫反射辐照度，把 `roughness*8` 的 cubemap LOD 当预过滤镜面，再查 Buffer B 的 A/B 系数完成 split-sum IBL。
7. 椭球玻璃另走一条最多 24 步的射线；若它位于实体之前，就从 Buffer A 取粗糙度并叠加 Fresnel 环境反射，但不追踪透射或折射方向。
8. 每个像素独立渲染 2×2 四条子像素射线，各自在 `render` 内先过有理式色调曲线，再平均输出，形成抗锯齿后的金属怀表、玻璃亮边和木桌静物。

### 关键算法

**1. 两张辅助纹理是“按分辨率失效”的跨帧缓存。** Buffer A 的通道 0 是上一帧自身，通道 1 是字体图集，通道 2 是噪声纹理。`resolutionChanged` 比较上一帧 `(0,0).r` 与当前宽度；资源有效时满足 `fragCoord.x/y<1.5` 的左下元数据像素写 `floor(iResolution.xyxy)`，其他像素生成表盘和玻璃粗糙度。按像素中心坐标 0.5、1.5……解释，严格小于 1.5 实际只覆盖第一个像素。表盘最多调用 `printChar` 14 次，即 14 次字体采样，另有表盘脏污和玻璃粗糙度各 1 次噪声采样，加上一次历史检查，重算像素最多 17 次纹理读取；缓存帧则是一次检查加一次历史复制。缓存只感知分辨率，代码常量或资源内容变化不会主动失效。

**2. Buffer B 预积分的是 split-sum 的几何/Fresnel 部分。** 本例接入[Split-sum 镜面 IBL 的预过滤环境与 DFG 查找](../公共逻辑/Split-sum镜面IBL的预过滤环境与DFG查找.md)。对每个 \((N\cdot V,r)\)，`IntegrateBRDF` 固定 \(N=(0,0,1)\)，由 128 个 Hammersley 点按 GGX NDF 采样半向量 \(H\)，反射得到 \(L\)，再累计
\[
G_{vis}=\frac{G\,(V\cdot H)}{(N\cdot H)(N\cdot V)},\quad
A\mathrel{+}=(1-F_c)G_{vis},\quad B\mathrel{+}=F_cG_{vis},
\]
其中 \(F_c=(1-V\cdot H)^5\)，\(G\) 是 Schlick-Smith 几何项。NDF 只出现在 GGX 重要性采样中；导出的 LUT 不保存 \(D\)。代码没有显式 PDF，因为这是 split-sum 推导后的专用估计式，不是通用 `BRDF*cos/PDF` 路径积分，也没有 throughput 或 MIS。接近 \(N\cdot V=0\) 时分母数值敏感，实际纹素中心避免了严格的零。

**3. 包围盒只决定整条射线是否启用细节。** `castRay` 接入 [粗代理筛选后的局部高精度距离查询](../公共逻辑/粗代理筛选后的局部高精度距离查询.md)：相机射线先变到怀表局部空间，对怀表盒和铅笔盒各求交一次，未相交时后续所有 `map` 查询都跳过对应部件。主循环再复用 [SDF 光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)，最多 48 次，以 `distance < 0.00025*t` 或离开 `[tmin,tmax]` 停止。若 48 次预算耗尽但没有超过远端，源码没有单独失败标记，仍可能返回最后的 `t` 和前一次推进记录的材质编号。

实体命中后 `calcNormal` 再调用完整 `map` 4 次，`calcAO` 再调用 6 次，因此每条子像素射线最多 58 次实体场查询；2×2 AA 最多 232 次。代理只用于主追踪，法线和 AO 强制把 `watchIntersect/pencilIntersect` 设为真，避免把包围盒当真实表面。表链没有盒筛选，只在查询点 `z>1.1` 时展开。实体和玻璃都未命中时 `render` 保持初始黑色，cubemap 不作为背景输出。

**4. 材质系统把几何编号转换成线性着色参数。** `getMaterialProperties` 先以四点差分重建世界法线、六次沿法线采样算 AO，再对通道 1 木纹做 3 次三向采样。桌面、木质铅笔或表盘分支最多再取 1 次纹理；Buffer A 的 R 只在表盘分支使用。金、银和金属笔箍令 `metallic=1`，并以噪声同时压暗 `albedo`、提高 roughness；其他材质保持电介质。最终 AO 和 roughness 都钳制到 `[0,1]`。这套参数没有法线贴图，微表面粗糙只改变 IBL，不改变 SDF 几何法线。

**5. Image 使用 split-sum IBL，而不是逐灯 Cook-Torrance。** 先令 \(F_0=m\,albedo+(1-m)0.04\)，粗糙度修正 Schlick 得 \(F\)，于是 \(k_S=F\)、\(k_D=(1-F)(1-m)\)。镜面为
\[
L_s=L_{prefilter}(R,r)\,[F\,A(N\cdot V,r)+B(N\cdot V,r)],
\]
漫反射为 `albedo * irradiance(N)`，最后 `(kD*diffuse + specular)*ao`，随后还乘 `max(0,min(1.1,10/dot(pos,pos))-0.15)` 这一经验距离衰减。每次实体着色采 cubemap 两次、BRDF LUT 一次；没有直接光、路径 bounce、PDF、throughput 或 MIS。源码所谓预过滤并非真实 HDR 卷积：漫反射固定取 LOD 6.75，镜面取 `roughness*8`，并分别做 `pow(3)`、`pow(4.5)*6.5` 的经验 HDR 重映射，所以结构正确而输入近似。

**6. “玻璃”只是独立反射覆盖层。** `castRayGlass` 先与半径 1 的代理球解析求近远区间，再对扁椭球最多查询 `mapGlass` 24 次；命中后四点差分又查询 4 次，所以每条射线最多 28 次玻璃场查询，四个 AA 子样本最多 112 次。代理球未相交或步进越过远端时返回 `-1`；若 24 次预算耗尽但仍在区间内，则没有失败标志，会把当前 `t` 当成玻璃命中。玻璃从 Buffer A 的 G 取 roughness，再采一次 cubemap 和一次 LUT，按 `col*(1-(F*A+B))+prefiltered*(F*A+B)` 覆盖实体色。实体材质最多读取 4 次纹理、环境光 3 次、玻璃 3 次，因此实体与玻璃同时命中的一个子样本最多 10 次纹理读取，四个 AA 子样本最多 40 次。`castRayGlass` 在怀表局部空间求交，但 `calcNormalGlass` 对传入的世界点直接调用 `mapGlass`，没有重做 `CLOCK_ROT_X/Y`，所以玻璃法线与交点空间并不严格一致。它也没有折射向量、第二界面、介质 IOR、Beer 吸收或透射阴影，视觉上是带粗糙反射的透明罩，而非完整玻璃 BSDF。

**7. 抗锯齿和显示变换的顺序同样是实现边界。** 每个子样本在 `render` 内先执行 `max(col-0.004,0)` 和有理式曲线 `(c*(6.2c+0.5))/(c*(6.2c+1.7)+0.06)`，主函数再平均四个结果；这意味着非线性色调映射发生在空间滤波之前。源码没有曝光、ACES 或标准分段 sRGB OETF，cubemap/木纹则用各自经验幂次进入近似线性域。默认关闭的 `P_MALIN_AO` 分支是死路径；只有定义宏时才会沿反射方向额外调用 6 次 AO 场查询。

### 难点效果怎样形成

怀表的产品级质感不是单个 BRDF 公式造成的。低层是细分材质编号和局部 SDF 轮廓，中层是木纹、表盘缓存、金属噪声粗糙度和 AO，高层才是 `F0/metallic` 的颜色分工、cubemap LOD 的模糊反射与 BRDF LUT 的掠射响应；最外面再叠一层独立玻璃 Fresnel，表盘才既可读又有罩面反光。

把 Image 中 `envBRDF` 固定替换为 `vec2(1,0)`：怀表几何、材质基色、cubemap 模糊层级和金属/非金属区别仍在，但粗糙度与视角共同决定的镜面幅度、尤其掠射边缘会失真；关闭 `castRayGlass` 后，实体 PBR 与表盘内容完全保留，表盘上方移动的环境亮边和罩面分离感消失。两项删层分别验证 LUT 和玻璃覆盖不是同一效果。

## 其他信息

### 可复用技巧

- 复杂静物适合把 geometry/material 放 Common，把 BRDF LUT 和贴图生成放 buffer。
- SDF map 中用 bounding/条件开关可减少无关细节评估。
- PBR IBL 的基本结构是 diffuse irradiance + prefiltered specular + BRDF integration。
- 玻璃可以单独 raycast 一层，再用 Fresnel 与环境反射混合。

### 局限

- 源码为 Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License。
- 环境贴图预过滤是近似做法，作者明确说明不是严格符合 UE4 IBL 流程。
- 几何和材质都为怀表静物定制，泛化到其他产品需要大量重建。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：SDF 基元、布尔组合与 Raymarching、多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体。难度 5，定位：综合案例。

学习说明：

一个多 pass 的 PBR 怀表静物 shader。几何由 Common 中的 SDF 怀表、表链、铅笔和桌面组成，材质由 albedo、roughness、metallic 和 AO 控制；Image pass 使用 cubemap IBL、Fresnel、BRDF LUT 和玻璃反射渲染出近似真实的金属怀表。

学习要点：
- 复杂静物适合把 geometry/material 放 Common，把 BRDF LUT 和贴图生成放 buffer。
- SDF map 中用 bounding/条件开关可减少无关细节评估。
- PBR IBL 的基本结构是 diffuse irradiance + prefiltered specular + BRDF integration。
- 玻璃可以单独 raycast 一层，再用 Fresnel 与环境反射混合。

练习方向：
- 第一阶段只看 SDF 静物结构。在 Common 中只渲染 table、watch bounding、pencil bounding、表链、表壳和表盘 material id，验证复杂静物能先靠对象分件读清楚。
- 第二阶段加入条件求值。对比全量评估和 bounding/条件开关评估的 march 成本、漏细节风险和材质 ID 稳定性，记录复杂 SDF 静物为什么需要局部细节开关。
- 第三阶段导出辅助 pass。Buffer A 生成表盘 albedo、玻璃 roughness、刻度或脏污辅助纹理，Buffer B 生成 BRDF integration LUT，分别导出中间图并标注用途。
- 第四阶段逐项搭建 `lighting()`。依次接入 diffuse irradiance、cubemap LOD specular、BRDF LUT、AO、metallic/roughness、Fresnel roughness，每次只开一个项，观察金属表壳如何从灰色 SDF 变成可读材质。
- 第五阶段单独实现玻璃薄层。写 `castRayGlass()`，先找玻璃命中，再用 Fresnel、roughness 和 IBL specular 覆盖到实体怀表颜色上；对比无玻璃、透明玻璃、强反射玻璃。
- 第六阶段调材质矩阵。横向改变表壳 roughness 噪声、纵向改变玻璃 roughness，再加入木桌材质和表链金属度，形成一组静物 PBR 参数学习图。
- 第七阶段评估 IBL 近似。调整 cubemap LOD、specular 强度和 BRDF LUT，和真实预过滤 IBL 的预期效果做文字对照，说明这个 shader 的 IBL 是可学习近似而不是完整工业管线。
- 第八阶段写可迁移结构。总结 Common 几何/材质、Buffer A 辅助贴图、Buffer B BRDF LUT、Image pass PBR 合成这四层，迁移时保留数据流而不是怀表几何本身。

### 学习拆解与前端展示补充

- 学习入口应是“PBR/IBL 静物渲染数据流”。这篇不应只按怀表建模看，而要拆 Common 几何/材质、Buffer A 辅助贴图、Buffer B BRDF LUT、Image pass IBL lighting 和玻璃薄层。
- 前端应提供 pass inspector：Common material id、Buffer A 表盘/玻璃 roughness、Buffer B BRDF LUT、Image diffuse irradiance、specular IBL、Fresnel、AO、玻璃覆盖层和最终图。PBR 价值必须通过中间数据展示。
- 调试图建议包括 albedo、roughness、metallic、AO、normal、NdotV、Fresnel、prefiltered specular LOD、BRDF LUT lookup、玻璃命中和最终 tonemap 前后。这样能把“像金属”拆成可学习变量。
- 可交互参数建议包括表壳 roughness、metallic、玻璃 roughness、Fresnel 强度、cubemap LOD、BRDF LUT 开关、AO、表盘脏污和 bounding 条件求值开关。另需常驻显示 CC BY-NC-SA 4.0 授权。
- 前端展示建议：详情页做“静物 PBR 管线”面板，左侧最终怀表，右侧按 geometry/material/IBL/glass 四组开关；点击任一材质区域时显示对应 matID 和 PBR 参数。

### 二次复查记录

这篇适合放在“PBR/IBL 静物渲染”的章节，是和纯 SDF 造型类 shader 区分开的材质学习样本。它的核心不是怀表几何有多复杂，而是把 SDF 场景接到相对完整的 metallic/roughness IBL 管线上：diffuse irradiance、prefiltered specular、BRDF integration map、Fresnel roughness 和玻璃层反射都在。

Common 负责几何和材质 ID。`map()` 先放 table，再根据 watch/pencil bounding 判断是否进入细节求值，避免每个采样点都评估怀表、表链、铅笔的全部 SDF。表链由交替 torus 组成，怀表由圆柱、torus、表盘、指针、刻度和玻璃层组合。`getMaterialProperties()` 根据 matID 输出 albedo、AO、roughness、metallic，并对金属加入噪声粗糙度，防止表壳像完美镜面。

Buffer A 预计算表盘相关信息：红通道是 dial albedo，绿通道是 glass roughness。Buffer B 预计算 BRDF integration map，代码里有 `ImportanceSampleGGX()`、`GeometryGGX_Smith()` 和 `IntegrateBRDF()`。Image pass 的 `lighting()` 才是最终 IBL：`FresnelSchlickRoughness()` 得到 F，`getSpecularLightColor(R, roughness)` 从 cubemap LOD 取近似 prefiltered specular，`texture(iChannel3, vec2(NdotV, roughness))` 查 BRDF LUT，再加 diffuse irradiance。

玻璃层单独 `castRayGlass()`，如果玻璃命中比实体更近，就计算玻璃法线、玻璃 roughness、Fresnel 和 IBL specular，把它混到已有颜色上。这种“实体先渲染，透明/反射薄层后覆盖”的结构很适合产品静物。局限是 cubemap 预过滤并不严格，且所有几何都为怀表构图定制；但作为学习 PBR shader pass 分工，它很有价值。

### 质量审计记录

审计结论：这篇应作为 PBR/IBL 静物渲染的重点案例，而不是普通 SDF 造型。截图中的金属表壳、玻璃反射、木桌、铅笔和表链，分别对应到 Common 的材质 ID、Buffer A/B 的辅助贴图与 BRDF LUT、Image pass 的 IBL lighting 和玻璃覆盖层。

教学手册应强调它的 pass 架构：Common 负责几何和材质参数；Buffer A 生成表盘/玻璃相关纹理；Buffer B 做 BRDF integration；Image pass 组合 diffuse irradiance、近似 prefiltered specular、Fresnel roughness、AO、metallic/roughness 和玻璃反射。这种分层比单个公式更接近真实渲染管线。

质量边界也需要写清：它使用 cubemap LOD 近似预过滤环境光，不是严格的 UE4/Filament 级 IBL；几何是为怀表静物定制的 SDF 场景。对学习者来说，最有价值的是 PBR 数据流和多 pass 组织方式，而不是直接迁移怀表模型。
