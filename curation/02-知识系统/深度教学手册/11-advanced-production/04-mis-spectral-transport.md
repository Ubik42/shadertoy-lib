# 11.4 MIS、显式光源采样与光谱传输

[返回教学手册目录](../说明.md)

所属阶段：11 随机积分、优化与完整作品

理解多策略权重、直接光、波长采样、色散和显示重建。

## 学习定位

### 要掌握的概念

- MIS、显式光源采样与光谱传输
- 理解多策略权重、直接光、波长采样、色散和显示重建。

### 练习目标

- 在源码中定位“MIS、显式光源采样与光谱传输”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先把 shader 拆成模块，再看作者如何压缩表达、安排镜头、隐藏瑕疵和组织完整效果。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #159 Direct Light using MIS / 在 shader 内实现的直接光 MIS 教学 renderer | 已深读，已有二次复查记录（reviewed_visual_and_code_mis_direct_lighting） | Direct Light using MIS 是一个在 shader 内实现的直接光 MIS 教学 renderer。它把同一场景分成三栏，直观看到“只按材质采样”“只按光源采样”和“组合二者 MIS”的噪声差异。它最适合作为学习 PDF… | [doc](../../../01-深读源文档/逐篇分析/4sSXWt-Direct_Light_using_MIS.md) |
| #121 Spectral Path Tracer Test / Shadertoy 上的光谱路径追踪实验 | 已深读，已有二次复查记录（reviewed_visual_and_code_spectral_path_tracer） | 一个 Shadertoy 上的光谱路径追踪实验。它把波长采样、CIE/XYZ/sRGB 转换、色散折射、吸收散射、玻璃/酒液介质、景深、bloom 和飞行相机都塞进多 pass 渐进渲染流程，是学习“透明材质为什么需要按波长追踪”的重点案… | [doc](../../../01-深读源文档/逐篇分析/4s3cRr-Spectral_Path_Tracer_Test.md) |
| #408 Veach 1997 Fig 9.4 / MIS 教学实验 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_mis_teaching_sample） | Veach 1997 Fig 9.4 是一个 MIS 教学实验 shader。它用 SDF 搭出多光源、多粗糙度平面场景，Buffer A 用单像素状态记录采样模式，Buffer B 在 BRDF sampling、light sampl… | [doc](../../../01-深读源文档/逐篇分析/lsV3zV-Veach_1997_Fig_9.4.md) |
| #98 Path tracing cornellbox with MIS / Cornell Box MIS 路径追踪 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_path_tracing） | Cornell Box MIS 路径追踪 shader。它在单个 image pass 中手写几何求交、TEA 随机数、余弦半球采样、面积光 next event estimation 和 BRDF/light 双策略 MIS，是学习小型… | [doc](../../../01-深读源文档/逐篇分析/4lfcDr-Path_tracing_cornellbox_with_MIS.md) |
| #608 Path Tracer MIS (progressive) / 本地截图是黑屏，只显示画布边框和预览遮罩 | 已深读，已有二次复查记录（reviewed_code_local_preview_issue_progressive_mis_path_tracer） | 一个 progressive MIS path tracer。它在 Buffer A 中维护相机状态和累积颜色，使用 sphere/plane/cylinder/AABB 场景、纹理材质、GGX BRDF、球光采样和 BSDF 采样的 M… | [doc](../../../01-深读源文档/逐篇分析/MsXfz4-Path_Tracer_MIS_progressive_.md) |
| #628 Radiance Cascades / 这是一个把 Radiance Cascades 论文思路压进... | 已深读，已有二次复查记录（reviewed_visual_and_code_radiance_cascades_gi） | 这是一个把 Radiance Cascades 论文思路压进 Shadertoy 的交互式 2D 全局光照系统。它用 Buffer A/B 把鼠标笔刷变成 signed distance + emissivity 的可编辑场景，用 Cub… | [doc](../../../01-深读源文档/逐篇分析/mtlBzX-Radiance_Cascades.md) |
| #731 Mist by Ohno! - part2 / 4KB demo 风格的时间编排 raymarch shader | 已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa） | 一个 4KB demo 风格的时间编排 raymarch shader。它用极坐标重复、镜像折叠、cube-cross 差集和扭转管道构成抽象几何，并在距离函数里累积 glow，再用 glitch 段落和暗色 vignette 形成 mi… | [doc](../../../01-深读源文档/逐篇分析/wdBGWD-Mist_by_Ohno_-_part2.md) |

### 横向比较顺序

- 随机路径积分与多策略采样：5 个。先读 #159 Direct Light using MIS / 在 shader 内实现的直接光 MIS 教学 renderer、#98 Path tracing cornellbox with MIS / Cornell Box MIS 路径追踪 shader、#121 Spectral Path Tracer Test / Shadertoy 上的光谱路径追踪实验，比较随机源、插值方式、octave 累积、域扭曲、阈值/量化，以及噪声最后被转成什么视觉语义。
- 反馈纹理与状态生命周期：1 个。先读 #628 Radiance Cascades / 这是一个把 Radiance Cascades 论文思路压进...，比较 pass 图、状态纹理布局、初始化条件、上一帧读取、衰减/注入规则和最终合成。
- SDF 表面查询与光线步进：1 个。先读 #731 Mist by Ohno! - part2 / 4KB demo 风格的时间编排 raymarch shader，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。

本章学习目标：理解多策略权重、直接光、波长采样、色散和显示重建。

## 本章技术分布

- Shader 数量：7
- 难度范围：4-5
- 角色结构：参考 5，案例 1，进阶 1
- 预览能力：完整可预览 4，视觉可预览 3
- 整理质量：初次深读 7，二次复查 7，二次审计候选 7

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 固定反弹路径追踪与材质散射 | 3 |
| GGX 微表面、PBR 与环境光照 | 3 |
| 光学界面、折射、Fresnel 与全反射 | 1 |
| 镜像、极坐标折叠与万花筒对称 | 1 |
| 平铺、极坐标、对称与重复图案 | 1 |
| 实体玻璃、内部追踪、Beer 吸收与色散 | 1 |
| 线段、Bezier、曲线距离与描边 | 1 |
| 状态纹理布局、寻址与紧凑数据结构 | 1 |
| Buffer 管线、反馈初始化与状态生命周期 | 1 |
| CRT、Glitch、像素化与显示设备模拟 | 1 |
| Cubemap、视频、体纹理与外部数据解码 | 1 |
| Monte Carlo 方向采样与重要性分布 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 随机路径积分与多策略采样（5）

合并读法：这一组不要停在“用了噪声”。先看随机源和连续性，再看 octave、域扭曲、阈值和量化怎样把信号变成云、水、岩石、纸层或粒子。 共享技术主要是 固定反弹路径追踪与材质散射、GGX 微表面、PBR 与环境光照、光学界面、折射、Fresnel 与全反射。 本章目标仍然是：理解多策略权重、直接光、波长采样、色散和显示重建。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #159 Direct Light using MIS / 在 shader 内实现的直接光 MIS 教学 renderer | 5 | 参考 | 用屏幕分区同时渲染多个算法版本，是讲解采样策略差异的好方式。；做光源采样时要明确 PDF 的测度：面积 PDF 和立体角 PDF 不能直接混用。；MIS 权重只在两种策略都可能生… |
| #98 Path tracing cornellbox with MIS / Cornell Box MIS 路径追踪 shader | 4 | 进阶 | 用 Cornell Box 做 path tracing 教学时，先手写 plane / box / light 求交，能避免场景加载和 BVH 分散注意力。；在每个 bounc… |
| #121 Spectral Path Tracer Test / Shadertoy 上的光谱路径追踪实验 | 5 | 参考 | 光谱渲染可先按波长追踪标量能量，再通过 CIE observer 转回 XYZ/sRGB。；交互相机和累积计数适合放到独立 Buffer，渲染 pass 只读取状态。；玻璃色散可… |
| #408 Veach 1997 Fig 9.4 / MIS 教学实验 shader | 5 | 参考 | 用单像素状态 buffer 管理采样模式，比把 UI 状态塞进主渲染 pass 更清晰。；同一场景同时实现 sample_light()、sample_brdf()、light_… |
| #608 Path Tracer MIS (progressive) / 本地截图是黑屏，只显示画布边框和预览遮罩 | 5 | 参考 | Shadertoy buffer 的前几个像素可以保存相机状态、累积起点等小型持久状态。；MIS 结构要把 light sampling PDF 和 BSDF PDF 都写清楚，… |

## 案例详解

### #159 Direct Light using MIS / 在 shader 内实现的直接光 MIS 教学 renderer

- 原站：https://www.shadertoy.com/view/4sSXWt
- 深读：[doc](../../../01-深读源文档/逐篇分析/4sSXWt-Direct_Light_using_MIS.md)
- 学习位置：11 随机积分、优化与完整作品 / MIS、显式光源采样与光谱传输
- 难度与角色：5 / 参考，优先级 98
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_mis_direct_lighting）
- 技术标签：Monte Carlo 方向采样与重要性分布
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Direct Light using MIS 是一个在 shader 内实现的直接光 MIS 教学 renderer。它把同一场景分成三栏，直观看到“只按材质采样”“只按光源采样”和“组合二者 MIS”的噪声差异。它最适合作为学习 PDF、一致性权重、球形面积光采样和直接光估计器的样本，而不是作为追求成片画质的渲染场景。

**做法拆解**

#### 整体流程伪代码

```text
引用 公共逻辑::解析射线基元求交与最近命中
引用 公共逻辑::直接光双策略MIS与启发式权重
函数 f直接光样本(相机射线, 采样策略):
    [1] 首命中 = f在四个球光两个墙面三个展示平面中选最近交点(相机射线)
    如果 未命中: 返回 背景颜色
    材质 = f按命中编号读取表面或发光材质()
    自发光, 材质乘色 = 首命中是发光球 ? (材质.颜色, (1,1,1)) : (0, 材质.颜色)
    如果 采样策略 包含 材质采样:
        重复 2 次:
            [2] 入射方向, 材质概率, 反射值 = f按漫反射余弦或高光半程向量采样(材质)
            次命中 = f最近命中(命中点, 入射方向)
            如果 次命中是发光球:
                光源概率 = f选中该灯概率() * f该球在立体角中的采样概率()
                [3] 权重 = 采样策略为多重重要性采样 ? f平衡启发式(材质概率, 光源概率) : 1
                材质贡献 += 反射值 * 法线余弦 * 发光强度 * 权重 / 材质概率
    如果 采样策略 包含 光源采样:
        重复 2 次:
            [4] 灯编号, 选灯概率 = f按距离平方倒数的CDF选灯()
            入射方向, 球面概率, 灯距离 = f在球光张成的立体角内采样()
            遮挡命中 = f最近命中(命中点, 入射方向)
            如果 遮挡命中距离 等于 灯距离:
                反射值, 材质概率 = f评估漫反射或高光及对应概率(入射方向)
                [5] 权重 = 采样策略为多重重要性采样 ? f平衡启发式(选灯概率*球面概率, 材质概率) : 1
                光源贡献 += 发光强度 * 反射值 * 法线余弦 * 权重 / (选灯概率*球面概率)
    [6] 返回 自发光 + 材质乘色 * (材质贡献 / 2 + 光源贡献 / 2)
函数 f主图像(像素坐标):
    策略 = f由鼠标分隔位置选择材质采样多重重要性采样或光源采样(像素坐标.x)
    如果 像素位于分隔线: 返回 白色
    重复 2 个像素样本: 颜色 += f直接光样本(f生成含时间与像素抖动的相机射线(), 策略)
    返回 f伽马编码(颜色 / 2 + f策略文字覆盖())
```

#### 逻辑梳理

1. 这是无外部通道、无反馈的单 Image Pass。每个像素先按鼠标位置选择 BSDF sampling、light sampling 或两者结合的 MIS；鼠标未输入时整屏默认 MIS，两个窄分隔区直接输出白色。
2. 每个像素取 2 个分层时间/子像素样本，移动四个球光和相机后，各发出一条解析相机射线；场景最近命中固定测试 4 个球、2 个墙面和 3 个有限展示平面。
3. 首次命中若是发光球就先记录自发光，并把材质乘色设为白色；源码仍继续执行直接光估计。BSDF 路径按 Lambert 或 Blinn 分布采方向，只有次级射线恰好打中球光才有贡献。
4. 光源路径先按到着色点距离平方倒数建立四灯 CDF，再在所选球光张成的立体角内采样方向；一条阴影射线确认最近交点就是该灯后才接受贡献。
5. MIS 模式把两条估计器都执行：BSDF 路径补算“选灯概率 x 球面方向 PDF”，光源路径补算 BSDF PDF，然后用 balance heuristic 给同一方向的两种生成方式分配权重。
6. 两个像素样本平均后叠加程序化像素文字并做 pow(color,1/2.2)；没有跨帧积累，所以画面直接显示单帧估计器方差。

#### 关键算法

1. 最近命中是固定九基元的解析测试。 本例复用《解析射线基元求交与最近命中》。raySceneIntersection() 每次固定测试 4 个球、2 个无限平面和启用 SHOW_PLANES 后的 3 个有限平面，即 9 次基元求交，再以最小正距离更新统一命中记录。球函数只取近根 -b-sqrt(h)，不支持球内起射的远根；阴影线从表面原点出发，只靠 distMin=EPSILON 抑制自交。

2. “BSDF”分支实际只有 Lambert 与归一化 Blinn 标量反射。 Lambert 评估为 1/PI，方向按余弦半球采样，PDF 为 NdotL/PI。Glossy 材质的 roughness_ 实际存的是 Blinn 指数 4096/128/32，不是 PBR roughness；evaluateBlinn()、pdfBlinn() 与半程向量反射构成高光。源码没有 GGX NDF、Smith 几何项、Fresnel、metallic、透射或多 lobe BSDF。更严格地说，sampleBlinn() 使用 cosTheta=r1^(1/exponent)，而 pdfBlinn() 使用 (exponent+1)cos^exponent 的半程分布，二者不是完全相同的教科书采样/PDF 参数化，因此作品标题中的 “unbiased” 不能当作已证明性质。

3. 两个 PDF 必须处在同一立体角测度。 本例是直接光双策略 MIS 与启发式权重的单表面教学锚点。当前启用 SAMPLE_LIGHT_SOLIDANGLE，球外点直接在球光张成的圆锥立体角内均匀采样，p_球=1/[2PI(1-cos(thetaMax))]；再乘 p_选灯 得完整光源策略 PDF。BSDF 策略打中灯后用同一球立体角公式补算竞争 PDF。misWeight(a,b)=a/(a+b) 是 balance heuristic；power heuristic 代码存在但宏未开启。两种策略各 2 个样本，样本数因相等而在权重比中抵消，最终各自再除以 2 求平均。

4. 选灯 CDF 是距离启发式，不是精确功率重要性。 chooseOneLight() 以 1/distance^2 为四灯权重，经过 4 次权重计算、3 次前缀和、4 次归一化和最多 4 次查找得到灯编号与概率。它没有把灯面积或 RGB 强度纳入 CDF；而材质库又按 1/(4PI r^2) 缩放不同半径球的辐亮度，因此这个 CDF 只近似几何贡献。每个光源样本都必须把选灯概率乘进方向 PDF，否则不同灯的估计会偏亮。

5. 可见性以“最近命中距离等于采样灯距离”判定。 光源采样发出一条完整场景射线，只有 abs(newHit.dist-sampleRec.d)<0.0001 才认为可见。BSDF 采样则要求最近命中的 obj_id<LIGHT_COUNT。若方向落到下半球、PDF 小于阈值、射线未命中灯或被其他基元截住，该样本贡献保持零；没有重试。MIS 模式下每个像素样本执行 1 次首命中、2 次 BSDF 次命中和 2 次光源阴影命中，共 5 次场景查询，即 45 次基元求交；每像素 2 个样本的上界是 10 次场景查询、90 次基元求交。

6. 这是直接光估计器，不维护路径 throughput。 Radiance() 只处理相机首命中，普通表面使用 f=material.color, Le=0；灯面使用 f=1, Le=material.color，但源码仍继续运行同一套直接光估计器，所以结果严格写成 Le + f*directLight，并非命中灯后立即返回。不存在 bounce 循环、间接光、Russian roulette 或路径吞吐量。两个时间分层样本让移动光源和相机产生短时间窗运动模糊。最终只做 gamma 幂，没有线性 HDR 历史、tone mapping 或曝光控制；程序文字也在同一个线性累加变量中加入后一起 gamma。

#### 难点效果怎样形成

- 三栏差异来自采样分布，不来自不同材质或场景。BSDF 采样在高光朝向灯时有效、对小灯很容易漏采；光源采样稳定找到灯，却可能在尖锐 Blinn lobe 上浪费样本；MIS 将两种方向 PDF 互相加权，降低两端的极端方差。
- 把 MIS 中的 misWeight() 固定为 1 后，两条估计器都会完整计算同一直接光，平均亮度接近重复相加并明显偏亮；场景、阴影和单策略结果仍在，这是一条可直接验证 MIS 权重职责的删层测试。
- 关闭 IMPORTANCE_SAMPLE_LIGHT_SOURCE 后改为四灯均匀选择，估计仍保持同一形式，但远处或小贡献灯获得更多样本，近灯区域噪声上升。它影响方差，不应改变长期期望值。
- 删除 SHADOWS 后，球光采样方向和 BRDF 高光仍存在，但光会穿过墙面与展示板；这说明 shadow ray 是路径可见性条件，不是 BRDF 的几何遮蔽项。
- 将 PIXEL_SAMPLES 从 2 改为 1 会同时取消一次子像素抗锯齿和一次时间分层，轮廓更锯齿、运动光噪声更强；它不会引入或删除间接反弹，因为源码本来就没有 path tracing 循环。

**独特亮点**

用屏幕分区同时渲染多个算法版本，是讲解采样策略差异的好方式。；做光源采样时要明确 PDF 的测度：面积 PDF 和立体角 PDF 不能直接混用。；MIS 权重只在两种策略都可能生成同一条路径时使用；代码中 sampleBSDF 和 sampleLight 分别补对方 PDF。；多光源可先按近似贡献构建 CDF，再在单个光源内部做几何采样。；文字 overlay 可以直接用简单 SDF/像素字母函数绘制，避免外部字体资源。

**学习动作**

- 在源码中定位“MIS、显式光源采样与光谱传输”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#121 Spectral Path Tracer Test / Shadertoy 上的光谱路径追踪实验、#608 Path Tracer MIS (progressive) / 本地截图是黑屏，只显示画布边框和预览遮罩、#408 Veach 1997 Fig 9.4 / MIS 教学实验 shader、#628 Radiance Cascades / 这是一个把 Radiance Cascades 论文思路压进...

**边界与注意**

- 单帧噪声明显，代码没有使用历史帧 accumulation buffer。
- 示例只处理直接光，不能代表完整全局光照 path tracing。
- 为教学可读性写了大量 UI 字母和策略分支，作为通用渲染器较臃肿。

### #121 Spectral Path Tracer Test / Shadertoy 上的光谱路径追踪实验

- 原站：https://www.shadertoy.com/view/4s3cRr
- 深读：[doc](../../../01-深读源文档/逐篇分析/4s3cRr-Spectral_Path_Tracer_Test.md)
- 学习位置：11 随机积分、优化与完整作品 / MIS、显式光源采样与光谱传输
- 难度与角色：5 / 参考，优先级 97
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_spectral_path_tracer）
- 技术标签：固定反弹路径追踪与材质散射、实体玻璃、内部追踪、Beer 吸收与色散、光学界面、折射、Fresnel 与全反射
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 4，cubemap 1，keyboard 1，texture 1；预览 视觉可预览

**为什么读它**

一个 Shadertoy 上的光谱路径追踪实验。它把波长采样、CIE/XYZ/sRGB 转换、色散折射、吸收散射、玻璃/酒液介质、景深、bloom 和飞行相机都塞进多 pass 渐进渲染流程，是学习“透明材质为什么需要按波长追踪”的重点案例。

**做法拆解**

#### 整体流程伪代码

```text
引用 公共逻辑::随机积分的跨帧累积与历史有效性
引用 公共逻辑::多波长方向采样与显示颜色重建
引用 公共逻辑::透明介质的Fresnel全反射与Beer吸收
引用 公共逻辑::SDF光线步进与几何缓冲
函数 f缓冲区A(像素坐标, 上一帧缓冲区A, 键盘, 鼠标):
    [1] 相机状态, 上一分辨率, 路径预算 = f读取低地址状态(上一帧缓冲区A); 路径预算 = f按帧耗时调整并限制(路径预算, 1, 30)
    相机状态 = f更新飞行相机(相机状态, 键盘, 鼠标)
    如果 相机移动 或 分辨率变化: 相机状态.静止 = 否
    仅在 9×3 状态区写入当前相机、鼠标、分辨率和路径预算; 其余像素丢弃
函数 f缓冲区B(像素坐标, 当前缓冲区A, 上一帧缓冲区B, 环境立方图, 材质纹理):
    相机状态, 路径预算 = f读取状态(当前缓冲区A)
    相机射线 = f从屏幕坐标生成世界射线(像素坐标, 相机状态)
    当前样本和 = 0; 已计路径数 = 0
    循环 路径编号 = 0 .. 29:
        如果 路径编号 > f转整数(路径预算): 结束循环
        已计路径数 += 1
        [2] 波长 = f均匀采样(380, 780); 显示基 = f波长转XYZ再转RGB(波长)
        [3] 路径射线, 光圈权重 = f施加六边形景深辉光和像素抖动(相机射线)
        如果 光圈权重 <= 0: 继续下一条路径
        [4] 路径能量 = f追踪频谱路径(路径射线, 波长, 最多10段, 最大长度50)
        当前样本和 += f标量频谱能量转显示颜色(路径能量, 显示基) * 光圈权重
    [5] 当前状态 = (当前样本和, 已计路径数)
    如果 相机状态.静止: 当前状态 += f读取同像素上一帧状态(上一帧缓冲区B)
    写出 当前缓冲区B = 当前状态
函数 f追踪频谱路径(射线, 波长, 最大段数, 剩余长度):
    介质 = f按物体和波长求Cauchy或Sellmeier介质(空气)
    循环 段编号 = 0 .. 最大段数 - 1:
        命中 = f最多128步距离场追踪(射线, 当前介质, 剩余长度)
        [6] f先处理介质散射距离与Beer吸收(命中.距离, 介质)
        如果 逃逸: 累加 f环境辐射(环境立方图, 射线.方向); 结束循环
        射线, 介质, 剩余能量 = f按Fresnel随机选择GGX反射折射或漫反射(命中, 波长)
        如果 剩余能量 < 0.005: 结束循环
    返回 累计频谱能量
函数 f图像输出(像素坐标, 当前缓冲区B): [7] 线性均值 = 当前缓冲区B.rgb / f保护计数(当前缓冲区B.a); 输出颜色 = f色彩分级并色调映射(线性均值)
```

#### 逻辑梳理

1. Buffer A 的 iChannel0 是它自己的上一帧，只在左下角低地址像素保存相机、鼠标、分辨率和动态路径预算；iChannel1 是键盘。相机移动或分辨率变化会把 bStationary 置为假。
2. Buffer B 从 iChannel3 读取当前帧 Buffer A 状态，以世界空间相机射线为起点；iChannel0 是上一帧 Buffer B，iChannel1 是环境 cubemap，iChannel2 是可供特定材质读取的二维纹理。
3. 每条样本先在 380–780 nm 随机选择一个波长，再把该波长映射为 XYZ/显示 RGB 权重；景深、六边形光圈和 bloom 抖动改变射线起点与方向，而不是事后模糊成图。
4. TraceScene 最多推进 10 个路径段。每段先在当前介质里寻找界面，并比较采样到的散射自由程；传播距离同时进入 Beer 指数吸收。
5. 到达界面后，代码按波长相关折射率计算 Fresnel 概率，用 GGX 分布采半角向量，再随机选择反射、折射或余弦漫反射；逃逸路径从 cubemap 取得终端辐射。
6. Buffer B 把本帧所有路径的 RGB 和路径计数写入 RGBA；镜头静止时再加上同像素上一帧的和与计数，镜头运动时直接开始新历史。
7. Image 只读取当前 Buffer B，将 RGB 样本和除以 alpha 计数，然后执行色彩分级和有理式 tone mapping。中值滤波、胶片颗粒以及另一套相机代码都被提前 return、注释或 #if 0 屏蔽，不参与当前画面。

#### 关键算法

1. 低地址状态纹理同时控制交互和采样成本。 Buffer A 只处理 x<=8、y<=2，其余片元 discard；0–3 号像素保存 CameraState，4–6 号保存飞行相机，(7,0) 保存分辨率和 fPathCount。预算随 iTimeDelta 增减并限制到 1–30。Buffer B 的循环条件却是 pathIndex > int(fPathCount) 才退出，因此预算为 1 时实际接受编号 0、1 两条，最大值 30 时接受 30 条。这是源码真实的差一语义。

2. 单波长 Monte Carlo 样本不是“三个 RGB 光线”。 每条路径只抽一个 wavelength=mix(380,780,rand)，通过 WavelengthToXYZ() 与 XYZtosRGB() 得到显示基，路径内部的 PathColor 在频谱模式下只保存标量强度。它接入多波长方向采样与显示颜色重建的连续随机波长版本：不同波长不仅显示权重不同，Scene_GetMedium() 还以 Cauchy 或 Sellmeier 计算不同 IOR，所以棱镜彩边来自传播方向差异。材质的 ColorScale_sRGB() 仍只是把 RGB 反照率近似投影到当前波长，并非完整反射光谱。

3. 景深与 bloom 都在路径生成阶段改变采样分布。 六边形 BokehShapePoly() 在镜头平面采光圈，偏移射线起点并重新指向焦平面；BokehMask() 还会拒绝桶形遮罩外的样本。随后 bloom 沿光圈叶片和 Box–Muller 高斯偏移射线方向。被遮罩拒绝的样本已经让 iPathsTraced++，但不增加 RGB，因此 alpha 仍把它计入分母，形成画面边缘的光圈衰减，而不只是性能早退。

4. 路径预算由距离场预算嵌套放大。 Scene_Trace() 复用SDF 光线步进与几何缓冲的距离步进和命中载荷骨架。TraceScene() 每条路径先调用 1 次 Scene_GetDistance() 判断起点介质，再最多执行 10 次 Scene_Trace()；每次追踪最多 128 次场查询。真正命中界面时，四面体法线还调用 4 次场函数。故一条未提前停止且每段命中的理论上界为 1+10*(128+4)=1321 次 Scene_GetDistance()，每像素 30 条时为 39,630 次；散射 continue、逃逸、能量阈值和短路径都会降低实际值。步进在 abs(d)<0.0001*t、超过剩余路径长度或耗尽 128 步时停止；耗尽预算没有独立失败标志，会沿用最后一次 SceneResult，这是非保守距离场下的边界。

5. 样本和协议与运行平均不同。 本帧输出 vec4(vColor,iPathsTraced)；只有 cam.bStationary 时才加上一帧同像素状态。它是随机积分的跨帧累积与历史有效性中的“RGB 样本和 + alpha 计数”，Image 必须做 rgb/a。相机运动与分辨率变化能清空历史，但场景时间仍参与随机种子，且没有重投影或计数上限；静态场景可收敛，动态几何则会混合不再同分布的历史。

6. 介质事件包含频谱 IOR、Beer 吸收和随机散射，但不是完整体积 BSDF。 传播先用 exp(-sigma*d) 衰减剩余能量；散射自由程由 log(rand)/log(1-density) 采样。若自由程早于界面，代码把方向最终改成均匀球面方向并 continue。界面则接入透明介质的Fresnel全反射与Beer吸收：零折射向量转为反射，inside object id 决定介质切换。这里没有相函数权重，且 Light_GetFresnel() 是受 gloss 调制的 Schlick 风格概率，不是精确介电 Fresnel。

PBR 名称边界必须说清：源码有 GGX 半角方向重要性采样和 GGX_D/GGX_PDF 辅助函数，但当前路径更新没有显式计算完整 D*G*F/(4NoLNoV)，也没有用方向 PDF 做 BSDF*cos/pdf 通量补偿；GGX_PDF() 本身未被调用。它没有 metallic/roughness 工作流、MIS、显式直接光、IBL 预过滤或 BRDF LUT，fGloss 只是控制半角分布和 Fresnel 近似的作品参数。

7. 显示变换消费线性累计结果。 SampleImage() 读取一次 Buffer B 并除 alpha；随后 ColorGrade() 做通道相关幂与增益，Tonemap() 用 (x(ax+b))/(x(cx+d)+e) 压缩高亮。FilterImage() 在第一句就返回，后面的 9 点中值排序是死代码；ApplyGrain() 也未调用。因而噪声和六边形高光确实来自路径采样，不是显示滤镜生成。

#### 难点效果怎样形成

玻璃与酒液的彩色透射由“随机单波长 + 波长相关 IOR + 界面 inside/outside 状态 + Beer 吸收”共同形成；磨砂感再由 GGX 半角扰动加入。只把 XYZ/RGB 显示基换成白色而保留 IOR，几何色散仍在但失去正确彩色重建；把 Cauchy/Sellmeier 替换成固定 IOR，则透明和 Fresnel 仍在，彩边会明显消失。

高亮的六边形扩散不是 Image bloom，而是相机光圈采样、叶片方向长尾偏移与逐帧累计的结果。关闭 DEPTH_OF_FIELD 后主体边界仍由同一场景追踪产生，但焦外六边形和桶形遮罩消失；再关闭 BIG_BLOOM/BLOOM，尖锐发光体仍亮，却不再沿叶片方向拉出高能长尾。

介质厚度感依赖传播距离上的指数吸收和随机散射。删除 cRemaining *= cExtinction 后，折射形状、反射和色散仍在，但酒液与厚玻璃不再随厚度变深；将散射密度固定为 0，则彩色玻璃仍吸收，却失去内部雾化和随机散射噪声。稳定性来自镜头静止时的样本和累计；强制不读取上一帧后所有材质层仍存在，但每帧只剩最多 30 条路径，噪声会持续跳动。

**独特亮点**

光谱渲染可先按波长追踪标量能量，再通过 CIE observer 转回 XYZ/sRGB。；交互相机和累积计数适合放到独立 Buffer，渲染 pass 只读取状态。；玻璃色散可以用波长相关折射率方程驱动，而不是固定 IOR。

**学习动作**

- 在源码中定位“MIS、显式光源采样与光谱传输”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#608 Path Tracer MIS (progressive) / 本地截图是黑屏，只显示画布边框和预览遮罩、#159 Direct Light using MIS / 在 shader 内实现的直接光 MIS 教学 renderer、#408 Veach 1997 Fig 9.4 / MIS 教学实验 shader、#98 Path tracing cornellbox with MIS / Cornell Box MIS 路径追踪 shader

**边界与注意**

- 收敛慢，本地短时间截图噪声较重，适合作为算法研究而不是即时预览素材。
- 代码体量大且宏分支多，学习时需要先分清 Common、状态、追踪和显示四层职责。

### #408 Veach 1997 Fig 9.4 / MIS 教学实验 shader

- 原站：https://www.shadertoy.com/view/lsV3zV
- 深读：[doc](../../../01-深读源文档/逐篇分析/lsV3zV-Veach_1997_Fig_9.4.md)
- 学习位置：11 随机积分、优化与完整作品 / MIS、显式光源采样与光谱传输
- 难度与角色：5 / 参考，优先级 97
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_mis_teaching_sample）
- 技术标签：GGX 微表面、PBR 与环境光照
- Pass/Input：pass buffer 2，image 1；input buffer 5，keyboard 1；预览 视觉可预览

**为什么读它**

Veach 1997 Fig 9.4 是一个 MIS 教学实验 shader。它用 SDF 搭出多光源、多粗糙度平面场景，Buffer A 用单像素状态记录采样模式，Buffer B 在 BRDF sampling、light sampling 和 multiple importance sampling 之间切换并逐帧累积，Image pass 按帧数归一化输出。它适合作为“为什么 MIS 能稳定处理亮小光源与高光 BRDF”的最小可读案例。

**做法拆解**

#### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::随机积分的跨帧累积与历史有效性
引用 公共逻辑::直接光双策略MIS与启发式权重
函数 f缓冲区A(像素坐标, 上一帧缓冲区A, 键盘):
    [1] 起始帧, 采样模式, 来源着色 = f读取像素0的上一帧状态()
    如果 空格 或 首帧: 状态 = (当前帧, 多重重要性采样, 关闭来源着色)
    如果 按键1/2/3: 分别切换为仅BRDF采样/仅光源采样/多重重要性采样并重置当前帧
    如果 按键4: 起始帧 = 当前帧; 来源着色 = 开启
    仅像素0写出状态; 像素1写零; 其余像素丢弃
函数 f缓冲区B(像素坐标, 当前缓冲区A, 上一帧缓冲区B):
    状态 = f读取当前缓冲区A像素0(); 累积帧 = 当前帧 - 状态.起始帧
    相机射线 = f从抖动屏幕坐标生成世界射线(像素坐标, 累积帧)
    [2] 表面 = f最多64步距离场追踪(相机射线)
    如果 未命中: 当前贡献 = 0
    否则如果 命中灯: 当前贡献 = 1
    否则:
        [3] 材质 = f由对象编号映射Blinn指数底色和镜面强度(表面)
        当前贡献 = 0
        循环 灯编号 = 0 .. 3:
            灯 = f读取解析球灯(灯编号)
            如果 模式包含光源采样:
                [4] 灯方向, 灯概率 = f均匀采样灯球所张立体角(表面, 灯)
                如果 灯概率有效 且 f解析球求交(灯方向, 灯):
                    当前贡献 += f评估直接光(灯方向, 灯概率, f计算BRDF概率(), 灯, 表面)
            如果 模式包含BRDF采样:
                BRDF方向, BRDF概率 = f采样Blinn半角并反射(表面, 材质)
                如果 BRDF概率有效 且 f解析球求交(BRDF方向, 灯):
                    当前贡献 += f评估直接光(BRDF方向, BRDF概率, f计算灯概率(), 灯, 表面)
        [5] 两策略模式用 f幂启发式(本策略概率, 对方概率) 加权; 单策略权重为1
    [6] 当前和 = 当前贡献 + (累积帧>0 ? f读取同像素上一帧和() : 0)
    写出 当前缓冲区B = 当前和
函数 f图像输出(像素坐标, 当前缓冲区B, 当前缓冲区A):
    累积帧 = 当前帧 - f读取当前缓冲区A像素0().起始帧
    输出 = 累积帧>0 ? f伽马变换(当前缓冲区B / 累积帧) : 黑色
```

#### 逻辑梳理

1. Buffer A 的 iChannel0 是自身上一帧，iChannel1 是键盘。它只用像素 (0,0) 保存重置帧、采样模式和样本来源着色开关；按键改变模式时同步重置累积起点。
2. Buffer B 的 iChannel1 读取当前 Buffer A 状态，iChannel0 读取自身上一帧样本和。它为每像素生成一条带时间抖动的世界空间相机射线，并以 SDF marcher 找到测试板、背景或球灯。
3. 四块测试材质只改变一个经验 roughness，再映射成 Blinn 微表面指数；场景还放置四个大小、位置不同的解析球灯，制造“窄高光难采大灯”和“宽高光难碰小灯”的互补情形。
4. 对每个灯，光源策略在球灯张成的圆锥立体角内均匀采方向；BRDF 策略按 Blinn 半角 NDF 采样再反射。两条路径分别计算自己的 PDF 和另一策略对同方向的 PDF。
5. MIS 模式用 power heuristic 合并两种估计，并各发一条阴影 marcher 验证可见性；单策略模式把权重固定为 1。四个灯的镜面项和一个“cheated Lambertian”漫反射项共同进入当前贡献。
6. Buffer B 把当前贡献加到上一帧同像素样本和；Image 从当前 Buffer A 取累计帧数，用 Buffer B 的和除以帧数并做 gamma。这里没有 tone mapping、降噪或历史重投影。

#### 关键算法

1. 单像素状态建立可重复的三策略实验。 Buffer A 只允许 (0,0) 到 (1,0) 两个像素执行，实际状态只写 (0,0)；像素 1 保持零。按 1/2/3 分别选择 BRDF-only、light-only、MIS，按 4 开启红/绿来源着色，空格恢复 MIS。每次操作把 initialFrame 更新为当前帧，Buffer B 与 Image 都用 g_frame=iFrame-initialFrame，因此旧样本不会进入新模式。这是明确的当前帧 Buffer A 到 Buffer B/Image 协议。

2. 场景命中和阴影都调用同一个有边界的 marcher。 dist_march() 最多 64 步，d<0.001 时命中；它没有最大距离判断，预算耗尽后把 obj.y 置为 0，按未命中处理，但仍对最终点调用 6 次 map() 差分法线。单次调用最多 64 次推进查询加 6 次法线查询，即 70 次 map()。默认 MIS 下先做 1 次主命中；四个灯的两种策略若都解析命中球面，各做 1 次可见性 marcher，因此上界为 9 次 marcher、576 次推进迭代、630 次 map()。它接入SDF光线步进与几何缓冲，但阴影线没有以球灯距离限制 marcher 的搜索范围，calc_visibility() 只在结束后比较累计距离。

3. 这里的“roughness”只是 Blinn 指数控制，不是 metallic-roughness PBR。 四块材质用 0、0.4、0.8、0.95，再计算 specExponent=floor(max(1,(1-roughness^0.15)*40000))。BRDF 的 NDF 为 D=(e+2)/(2π)*(n·h)^e，几何项是 Blinn microfacet 的 min(1,2NoHNoV/VoH,2NoHNoL/VoH)，Fresnel 被硬编码为 F=1，镜面再乘固定 specIntensity=15。没有 metallic、IOR/F0、能量守恒、GGX、透射、IBL、预过滤环境或 BRDF LUT。漫反射还使用 baseColor/(2π) 而非标准 Lambert baseColor/π，源码也明确称其为 cheated lambertian。

4. 两个采样器必须在同一立体角测度下给出 PDF。 sample_light() 在从表面看球灯的圆锥内均匀采样，p_l=1/[2π(1-cosθmax)]；每个光源策略样本做 1 次解析球交。sample_brdf() 按 cos^e(theta_h) 采 Blinn 半角，再反射得到入射方向，方向 PDF 包含半角到反射方向的 Jacobian 1/(4 wo·h)；每个 BRDF 策略样本也做 1 次球交。MIS 模式四灯共最多 4 个光源方向、4 个 BRDF 方向和 8 次解析球交。material.seed 在灯循环中未改变，因此四次 sample_brdf() 返回同一方向，只是分别检查它是否击中不同灯；这降低了随机维度，也让各灯估计相关。

5. power heuristic 只解决重复估计，不修复 BRDF 本身。 对照直接光双策略 MIS 与启发式权重，权重为 (n_f p_f)^2 / [(n_f p_f)^2+(n_g p_g)^2]，本例两策略样本数都传 1。光源样本用 w_l/p_l，BRDF 样本用 w_b/p_b；若只开一种策略，权重直接设 1。两边都乘可见性、发光强度、|n·l| 和 BRDF。源码把同一权重也乘到额外的漫反射项，但对方 PDF 仍来自 Blinn 镜面分布，并未建立漫反射自己的采样概率，因此该 diffuse 层只是展示用近似。它不等于完整路径 MIS：这里只估计首个表面的四盏灯，没有后续 bounce、throughput 或 Russian roulette。

6. 跨帧保存样本和，但显示计数存在差一。 Buffer B 在 g_frame>0.5 时读取上一帧自身并加当前贡献，重置帧则从零开始；到 g_frame=N 时缓冲实际含从 0 到 N 的 N+1 个样本。Image 仅在 g_frame>0.5 时显示，却除以 g_frame 而不是 g_frame+1：模式切换后的第一帧为黑，第二个显示帧会把两份样本除以 1，早期偏亮，长时间后偏差才趋近消失。它接入随机积分的跨帧累积与历史有效性，没有相机交互和重投影，状态变化靠重置帧保证历史一致。calc_pixelColor() 的深度循环实际只执行一次，循环末尾计算的反射射线不会被下一层消费，是当前配置下的死状态更新。

#### 难点效果怎样形成

这幅图的价值来自“光源角域大小 × BRDF 角域宽度”的交叉测试。小灯配光源采样容易命中，高光极窄时 BRDF 采样更集中；大灯或粗糙材质则反过来。MIS 根据同一方向下两种 PDF 选择更可信的估计，所以四组材质和四盏灯的组合能同时暴露单策略的噪声盲区。

关闭光源采样只保留 BRDF 策略后，材质和平均亮度公式仍在，但粗糙表面命中小球灯的概率急剧下降，出现大片慢收敛噪声；关闭 BRDF 策略只保留光源采样后，小灯直接光较稳，极窄镜面峰附近却有大量与 BRDF 不匹配的样本。保留两者但把 power_heuristic() 固定为 1 会让同一直接光路径重复计数，亮度不再与单策略基线一致。

红/绿来源着色只乘样本贡献，不改变方向或 PDF：去掉这层后噪声结构和收敛速度完全保留，只失去“红色来自光源策略、绿色来自 BRDF 策略”的诊断信息。把四块材质的 roughness 全设为同一值，MIS 仍工作，但 Veach 测试板最关键的跨粗糙度对照会消失。

**独特亮点**

用单像素状态 buffer 管理采样模式，比把 UI 状态塞进主渲染 pass 更清晰。；同一场景同时实现 sample_light()、sample_brdf()、light_pdf()、brdf_pdf()，便于逐项对照。；power_heuristic() 是 MIS 的核心观察点：它根据两个 pdf 的相对可信度调节样本贡献。；用 1/2/3 键切换 light/BRDF/MIS，可以直接观察不同采样策略在光源尺寸和粗糙度变化下的噪声差异。；progressive accumulation 让采样策略差异更容易显现，Image pass 只负责除以帧数和 gamma。

**学习动作**

- 在源码中定位“MIS、显式光源采样与光谱传输”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#608 Path Tracer MIS (progressive) / 本地截图是黑屏，只显示画布边框和预览遮罩、#121 Spectral Path Tracer Test / Shadertoy 上的光谱路径追踪实验、#98 Path tracing cornellbox with MIS / Cornell Box MIS 路径追踪 shader、#159 Direct Light using MIS / 在 shader 内实现的直接光 MIS 教学 renderer

**边界与注意**

- 当前没有本地样张，前端预览应使用 thumbnail，并标记为 visual-only。
- 这是直接光照/MIS 教学样本，不是完整全局光照 path tracer。
- 场景视觉很朴素，学习价值主要在采样策略对照，而不是构图或材质复杂度。

### #98 Path tracing cornellbox with MIS / Cornell Box MIS 路径追踪 shader

- 原站：https://www.shadertoy.com/view/4lfcDr
- 深读：[doc](../../../01-深读源文档/逐篇分析/4lfcDr-Path_tracing_cornellbox_with_MIS.md)
- 学习位置：11 随机积分、优化与完整作品 / MIS、显式光源采样与光谱传输
- 难度与角色：4 / 进阶，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_path_tracing）
- 技术标签：固定反弹路径追踪与材质散射、GGX 微表面、PBR 与环境光照
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Cornell Box MIS 路径追踪 shader。它在单个 image pass 中手写几何求交、TEA 随机数、余弦半球采样、面积光 next event estimation 和 BRDF/light 双策略 MIS，是学习小型 GLSL path tracer 的高密度参考。

**做法拆解**

#### 整体流程伪代码

```text
引用 公共逻辑::解析射线基元求交与最近命中
引用 公共逻辑::固定反弹随机路径积分与吞吐量更新
引用 公共逻辑::直接光双策略MIS与启发式权重
函数 f主图像(像素坐标):
    灯面积 = 0.5^2; 灯位置 = f随时间沿顶面圆周移动(); 灯辐射 = 2 / 灯面积
    屏幕坐标 = f按宽高比中心化(像素坐标)
    像素辐射 = 0
    循环 样本编号 = 0 .. 31:
        [1] 随机流 = f用像素编号样本序号和32轮TEA初始化(); 相机射线 = f加入亚像素抖动(屏幕坐标)
        当前射线 = 相机射线; 通量 = 1; 路径辐射 = 0
        [2] 命中 = f解析场景最近命中(当前射线)
        如果 未命中: 路径辐射 = 0; 跳到样本结束
        如果 首次命中灯: 路径辐射 = 灯辐射; 跳到样本结束
        循环 反弹编号 = 0 .. 2:
            正交基 = f由表面法线构造Frisvad基()
            灯采样点 = f均匀采样矩形面积光(); 灯方向, 距离平方 = f连接表面到灯(灯采样点)
            几何转换项 = f正余弦(表面, 灯方向) * f正余弦(灯, -灯方向) / 距离平方
            如果 几何转换项 > 0:
                灯概率 = 1 / (灯面积 * 几何转换项); BRDF概率 = 1 / 圆周率
                [3] 灯权重 = 灯概率 / (灯概率 + BRDF概率)
                如果 f阴影射线可见(表面, 灯采样点):
                    路径辐射 += 通量 * 灯辐射 * 灯权重 * f朗伯BRDF(反照率) / 灯概率
            [4] 下一方向 = f余弦半球采样(正交基); 下一命中 = f解析场景最近命中(下一方向)
            如果 下一命中失败: 结束反弹
            如果 下一命中灯:
                BRDF权重 = BRDF概率 / (f对应灯概率() + BRDF概率)
                路径辐射 += 通量 * 灯辐射 * BRDF权重 * f朗伯BRDF(反照率) / BRDF概率
                结束反弹
            [5] 通量 *= f朗伯BRDF(反照率) / BRDF概率
            当前射线 = f从命中点沿下一方向偏移(0.00001)
        样本结束: 像素辐射 += 路径辐射
    [6] 输出颜色 = f伽马变换(像素辐射 / 32, 1 / 2.2)
```

#### 逻辑梳理

1. 这是单 Image Pass，shader.json 没有任何输入通道、反馈或外部资源。Cornell Box、两个盒子和顶部矩形灯全部由解析平面/AABB 求交硬编码；灯的位置随 iTime 移动。
2. 每像素在当前帧独立追踪 32 条路径。像素编号和样本序号经 32 轮 TEA 生成随机二维数，先用于 dFdx/dFdy 亚像素抖动，再用于灯点和余弦半球方向。
3. 每条路径先找最近几何；若直接看到灯就返回灯辐射，未命中则返回黑。普通表面进入最多 3 次漫反射反弹。
4. 每次反弹先执行 next event estimation：在矩形灯上均匀取点，把面积概率通过两端余弦和距离平方转换，并发阴影射线验证可见性。
5. 随后按余弦半球采 BRDF 方向。若下一命中是灯，则用 BRDF 侧 MIS 权重加入；若是普通表面，就更新通量继续；逃逸、灯背面、命中失败或三次预算耗尽都会结束。
6. 32 条路径在单帧内平均后直接做 pow(1/2.2)。没有跨帧累计、tone mapping、曝光、预过滤环境或降噪，因此亮区和软阴影仍有明显 Monte Carlo 噪声。

#### 关键算法

1. TEA 随机流把单帧 32 样本彼此分开。 flat_idx=dot(gl_FragCoord.xy,(1,4096)) 固定像素，递增 seed 区分每次随机请求；encrypt_tea() 每次做 32 轮整数混合并返回一个 vec2。一条走满三次反弹的路径最多请求 1 次相机抖动和每反弹 2 次采样，共 7 次 TEA；每像素上界 224 次 TEA 调用、7168 轮混合。随机种子不含 iFrame，相同像素的采样序列逐帧相同，但灯随时间移动，所以不能把多帧当静态独立样本累计。

2. 最近命中由解析基元统一竞争。 本例接入解析射线基元求交与最近命中：每次 intersect() 测 1 个矩形灯平面、2 个 AABB 盒和 Cornell Box 的 5 个有限平面，保留最小正距离。每条路径先 1 次求交，每反弹最多 1 次阴影求交加 1 次 BRDF 后继求交，故上界 1+3*2=7 次；32 样本最多 224 次场景求交，展开为 1344 次平面候选和 448 次 AABB 候选。AABB 以 1/ray.dir 计算 slab，零分量依赖 IEEE 无穷值；平面也没有显式保护近零分母，是平行射线的数值边界。

3. NEE 与 BRDF 命灯用 balance heuristic 去重。 本例接入直接光双策略 MIS 与启发式权重。光源分支计算 G=max(n·wi,0) max(-wi·nl,0)/r^2，再令 p_l=1/(area*G)；这里的 G 是面积样本到当前路径测度的几何转换，不是微表面遮蔽几何项。两侧权重分别为 p_l/(p_l+p_b) 和 p_b/(p_l+p_b)。阴影可见性复用完整场景求交，只有最近交点距离超过灯点距离才贡献。

4. BRDF 是纯 Lambert，不是 roughness/metallic PBR。 sample_cos_hemisphere() 在局部圆盘采样并用 Frisvad ONB 转到世界方向；brdf=albedo/π。源码把 brdf_pdf 写为常量 1/π，相当于在其紧凑的投影立体角记账中把余弦吸收进测度；若按常见固体角公式审计，余弦半球 PDF 应是 NoL/π，不能把这个常量原样复制到一般 BSDF/MIS 实现。没有 NDF、Smith G、Fresnel、roughness、metallic、透射、MIS 多样本计数、IBL 或 BRDF LUT。

5. 通量更新依赖上述简化测度。 普通表面执行 tp*=brdf/brdf_pdf，数值上等于连乘 albedo；代码没有显式 NoL，因为余弦已隐含在采样/测度约定里。它接入固定反弹随机路径积分与吞吐量更新，但没有俄罗斯轮盘赌：只在 miss、命中灯、灯背面或固定 3 bounce 时停止。预算耗尽会保留此前 NEE 累计，未再补环境；因此高阶间接光被截断，结果有固定深度偏差。

6. 显示只做单帧均值与 gamma。 s/32 仍是线性 Monte Carlo 均值，随后 pow(...,1/2.2) 转显示；没有 tone mapper，高强度灯可能超过 1，由宿主显示链裁剪。没有上一帧状态，alpha 固定 1。这个案例的噪声变化来自采样策略和灯大小，不应归因于时间累积或后处理。

#### 难点效果怎样形成

Cornell Box 的软阴影与间接染色来自“矩形面积灯随机点 + 阴影可见性 + 三次漫反射通量”。红绿墙本身只是 albedo，颜色通过后继表面的通量连乘传播到灰盒。关闭 NEE 分支后，盒体轮廓、墙色和 BRDF 路径仍在，但小面积灯只能被随机半球方向碰中，直接光与软阴影会变得极度稀疏。

MIS 的作用是让同一条“表面到灯”路径既可由采灯策略生成，也可由 BRDF 策略生成而不重复计数。把两侧权重都替换为 1 后，几何、可见性和噪声位置都保留，但可被两种策略生成的光路会偏亮；只删除 BRDF 命灯分支，NEE 仍能照亮场景，却失去由路径采样自然命中灯的那一侧估计。

把 NUM_BOUNCES 从 3 改为 1，直接光、一次 NEE 软阴影和物体轮廓仍在，墙面互相反弹造成的间接染色与暗角提亮会减弱。删除最后的 gamma 不改变路径能量，只会让中间调显示偏暗，说明采样积分和显示编码是两个独立层。

**独特亮点**

用 Cornell Box 做 path tracing 教学时，先手写 plane / box / light 求交，能避免场景加载和 BVH 分散注意力。；在每个 bounce 同时采样光源和 BRDF，再用两者 pdf 做权重，可以显著减少小面积光噪声。；construct_ONB_frisvad() 是适合 shader 的法线正交基构造函数，避免分支复杂的 tangent 生成。；没有 accumulation buffer 时，sample 数和噪声需要在文档里明确标注，避免误把噪点当材质问题。

**学习动作**

- 在源码中定位“MIS、显式光源采样与光谱传输”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#608 Path Tracer MIS (progressive) / 本地截图是黑屏，只显示画布边框和预览遮罩、#121 Spectral Path Tracer Test / Shadertoy 上的光谱路径追踪实验、#408 Veach 1997 Fig 9.4 / MIS 教学实验 shader、#159 Direct Light using MIS / 在 shader 内实现的直接光 MIS 教学 renderer

**边界与注意**

- 没有上一帧累积，单帧噪声明显；如果做展示或学习图，需要增加 feedback buffer 或离线多帧累积。
- 场景几何是硬编码 Cornell Box，不包含复杂材质、纹理、BVH、折射或 Russian roulette。
- NUM_SAMPLES = 32 与 NUM_BOUNCES = 3 对实时预览尚可，但不代表收敛质量。

### #608 Path Tracer MIS (progressive) / 本地截图是黑屏，只显示画布边框和预览遮罩

- 原站：https://www.shadertoy.com/view/MsXfz4
- 深读：[doc](../../../01-深读源文档/逐篇分析/MsXfz4-Path_Tracer_MIS_progressive_.md)
- 学习位置：11 随机积分、优化与完整作品 / MIS、显式光源采样与光谱传输
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_code_local_preview_issue_progressive_mis_path_tracer）
- 技术标签：固定反弹路径追踪与材质散射、GGX 微表面、PBR 与环境光照
- Pass/Input：pass buffer 1，common 1，image 1；input texture 3，buffer 2；预览 完整可预览

**为什么读它**

一个 progressive MIS path tracer。它在 Buffer A 中维护相机状态和累积颜色，使用 sphere/plane/cylinder/AABB 场景、纹理材质、GGX BRDF、球光采样和 BSDF 采样的 MIS 组合来计算直接光与多次反弹。

**做法拆解**

#### 整体流程伪代码

```text
引用 公共逻辑::解析射线基元求交与最近命中
引用 公共逻辑::固定反弹随机路径积分与吞吐量更新
引用 公共逻辑::随机积分的跨帧累积与历史有效性
引用 公共逻辑::直接光双策略MIS与启发式权重
函数 f缓冲区A(像素坐标):
    随机状态 = f按像素与时间初始化随机数(像素坐标, 时间)
    上帧相机位置, 上帧相机目标 = f读取上一帧缓冲区A状态像素(通道3)
    相机 = f应用鼠标滑条并建立世界空间相机(上帧相机位置, 上帧相机目标)
    场景 = f建立一球灯七表面与五种有效材质()
    抖动坐标 = (像素坐标 + f分层随机偏移()) / 分辨率
    [1] 相机射线 = f生成针孔相机射线(相机, 抖动坐标)
    [2] 当前线性样本 = f截断(f辐射路径(相机射线, 最大深度4), 0, 16)
    如果 像素坐标属于前三状态像素: 返回 f写入累积起点或相机状态(像素坐标)
    [3] 上一帧均值 = f读取上一帧缓冲区A同像素(通道3)
    返回 f按累积起始帧更新运行平均(上一帧均值, 当前线性样本)
函数 f辐射路径(初始射线, 最大深度):
    累计辐射 = 0; 通量 = (1,1,1)
    [4] 当前命中 = f对八个局部解析基元取最近交点(初始射线)
    如果 未命中: 返回 黑色
    如果 首次命中球灯正面: 累计辐射 = f球灯辐射()
    循环 反弹编号 = 0 .. 3:
        如果 当前命中是灯: 结束循环
        材质, 着色法线 = f读取纹理并修正粗糙度权重与法线(当前命中)
        [5] 灯采样贡献 = f采样球灯立体角并求微表面混合反射与可见度(当前命中, 材质)
        [6] 材质采样贡献, 下一方向, 材质概率, 下一命中 = f采样微表面或朗伯方向并命中场景(当前命中, 材质)
        累计辐射 += 通量 * f使用幂启发式合并(灯采样贡献, 材质采样贡献)
        如果 下一命中无效 或 下一方向在几何面下 或 材质概率 == 0: 结束循环
        通量 *= f材质响应(材质, 下一方向) * f法线余弦(下一方向) / 材质概率
        如果 通量任一分量 > 1: 结束循环
        当前命中 = 下一命中
    返回 累计辐射
函数 f图像输出(像素坐标):
    [7] 当前均值 = 当前帧 > 0 ? f读取当前帧缓冲区A(通道0) : 黑色
    显示颜色 = f幂函数(当前均值, 0.4545) 后再做分通道幂调整与暗角
    返回 f叠加滑条边框(显示颜色, 像素坐标)
```

#### 逻辑梳理

1. Common Pass 定义射线、相机、命中记录、PDF 测度转换、MIS 权重和解析基元求交；Buffer A 读取三张重复 mipmap JPEG 作为颜色、粗糙度和法线数据，并通过通道 3 读取上一帧自身。
2. Buffer A 的前三个像素不是画面：(0,0) 保存累积起始帧，(1,0) 保存相机位置，(2,0) 保存相机目标；普通像素读取这些状态后生成一条抖动针孔射线。
3. 场景把世界射线变换到各物体局部空间，固定测试球灯、两个平面、圆柱、两个普通球、AABB 和另一个球，再把最近命中的位置、法线、切线和材质编号送回世界空间。
4. 每次表面命中先用 UV 采样贴图，构造着色法线及 GGX 粗糙度；材质响应是 Lambert 漫反射与 GGX 镜面反射按 specular_weight 混合。
5. 每个反弹同时取一个球灯方向样本和一个 BSDF 方向样本，两条路径分别计算对方 PDF，用 power heuristic 合并直接光；BSDF 样本产生的交点直接复用为下一跳。
6. 最多四次反弹后，线性辐射先截断到 16，再与上一帧均值按累积起始帧做运行平均；鼠标按下把当前帧设为新的累积起点。
7. Image Pass 从当前帧 Buffer A 的通道 0 读取均值，做两次经验幂变换、暗角和滑条边框；它不参与路径状态更新。

#### 关键算法

1. 实际相机是针孔相机，源码声明的景深没有生效。 genRay() 在返回中心相机射线后才放着 lensSize、焦平面和圆盘采样代码，因此后半段不可达；LENS_SIZE=0.3、focusDist=9.2 以及传入的随机镜头样本不会改变射线。cameraOld 被初始化但之后也未使用。屏幕 UV 先映射到相机局部成像平面，再乘相机旋转基进入世界空间。

2. Radiance() 把完整路径限制为四个表面事件。 入口先做一次场景查询，之后每跳最多做一次球灯可见性查询和一次 BSDF 延续查询，因此满预算是一条相机路径、9 次场景查询。停止条件包括首次 miss、命中灯、着色法线背向、BSDF 无有效下一命中、几何余弦为负、PDF 为零、通量任一分量大于 1 或四跳耗尽；没有 Russian roulette。四跳耗尽时返回已经累计的直接光，不补环境光，backgroundColor 常量也没有接入。

3. 普通像素保存运行平均，前三像素保存控制状态。 鼠标未按下时，spp1=iFrame-frame_start，新样本权重为 1/(spp1+1)；鼠标按下时累积起点设为当前帧，权重恢复为 1。它属于随机积分的跨帧累积与历史有效性的运行平均协议。非首帧普通像素最多读取四次反馈数据：相机位置、相机目标、起始帧和旧均值；满四跳最复杂材质再读 32 次外部纹理，因此 Buffer A 最坏约 36 次纹理读取。没有分辨率或场景动画验证，状态像素也会被 Image 当作颜色显示。

4. 最近命中统一八个解析物体。 每次 raySceneIntersection() 无条件调用八次 rayObjectIntersect()；后者先用逆矩阵把射线送入局部空间，再选择平面、球、圆柱或 AABB 方程，最后把命中属性送回世界空间。参考解析射线基元求交与最近命中。结合上面的 9 次场景查询，完整上界是 72 次基元求交。OBJ_TORUS、createTorus() 和注释场景块未接线，交集分派也没有 torus 分支；当前场景变换都是刚体变换，所以直接用物体矩阵送回法线尚可，扩展到非均匀缩放时则缺少逆转置法线处理。

5. 球灯采样会评估真实 GGX D、G、F，再与 BSDF 采样做 MIS。 本例把直接光双策略 MIS 与启发式权重放进每个 bounce。mtlEval() 的镜面项为 specular_color * D_GGX * G_Smith * F_Schlick / (4|n·l||n·v|)，漫反射为 diffuse/π*(1-F)，两者按 specular_weight 混合。球灯方向在可见立体角锥内均匀采样，pdf_light=1/[2π(1-cosθmax)]；另一策略在 Lambert 余弦半球和 GGX 可见法线反射之间抽样，双方用 w(a,b)=a²/(a²+b²) 的 power heuristic。每跳各一条样本，pickOneLight() 固定返回唯一球灯。粗糙度在 fixMtl() 中开平方；最复杂材质每次命中读 1 次底色、1 次粗糙度、1 次镜面权重和 5 次高度差分法线。代码没有 metallic、透射、IBL、预过滤环境图或 BRDF LUT，specular_weight 只是两叶权重。

6. BSDF 样本同时承担直接光和路径延续，但 PDF 接线存在不一致。 sampleBSDF() 命中球灯时计算 Li*fr*cos/pdf 并参与 MIS，命中普通表面时把 nextEvent 交给下一跳；通量按 pathWeight *= fr*dotWoN/woPdf 更新，符合固定反弹随机路径积分与吞吐量更新的形式。可是 mtlSample() 返回被选中单一叶的 PDF，响应却是完整混合 mtlEval()，没有使用 mtlPdf() 的混合 PDF；后者还用世界空间 Ng 去判断两个局部空间方向的半球，存在坐标空间混用。若响应或 PDF 无效，sampleBSDF() 可能不写 hitRes；spec 输出也从未赋值，只在关闭的 CLAMP_CAUSTICS 中读取。isLightVisible() 完全 miss 时还读取未初始化材质编号。这些都使它不能被视为严格无偏参考实现。

7. 线性积累与显示被分开，但色彩管理仍是经验式。 三张 JPEG 在 shader.json 中均标记 srgb=false，采样值直接进入 BRDF，源码没有显式 sRGB 解码；线性结果在 Buffer A 中累积并截断到 16。Image 先 pow(0.4545)，再执行 (0.8,0.85,0.9) 分通道幂和暗角，没有 ACES、曝光标定或标准 sRGB 分段函数。iFrame==0 时 Image 强制黑色，也是首帧黑屏的一项明确来源。

#### 难点效果怎样形成

本例的中高级价值来自完整接线而非某一个公式：解析局部物体提供稳定命中与 UV，贴图和五点高度差分生成着色法线，Lambert/GGX 混合决定方向响应，球灯立体角采样与 BSDF 采样通过 MIS 降低高光和直接光噪声，最后状态像素控制跨帧运行平均。它是“带实现缺口的 MIS 路径追踪框架”，不是金属度 PBR 或 IBL 材质查看器。

具体把 directLight += salmpleLight(...) 删除后，BSDF 方向仍可偶然命中球灯，间接反弹和 GGX 高光结构也仍在，但粗糙表面上的直接照明会显著增噪，尤其 BSDF 主瓣偏离小球灯时会出现大量黑样本。若改为删除 sampleBSDF(...)，灯采样能保留单跳直接光，却同时失去下一命中和路径延续，所有多跳间接照明会消失；这能直观看出本实现把“第二种 MIS 策略”和“路径传播器”绑在同一调用中。

**独特亮点**

Shadertoy buffer 的前几个像素可以保存相机状态、累积起点等小型持久状态。；MIS 结构要把 light sampling PDF 和 BSDF PDF 都写清楚，后续 debug 才有抓手。；材质贴图、roughness 贴图和 normal map 最好在 fixMtl 这类函数中统一展开。；Progressive path tracer 的 Image pass 应尽量只做显示和 UI，不混进采样逻辑。

**学习动作**

- 在源码中定位“MIS、显式光源采样与光谱传输”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#121 Spectral Path Tracer Test / Shadertoy 上的光谱路径追踪实验、#408 Veach 1997 Fig 9.4 / MIS 教学实验 shader、#98 Path tracing cornellbox with MIS / Cornell Box MIS 路径追踪 shader、#159 Direct Light using MIS / 在 shader 内实现的直接光 MIS 教学 renderer

**边界与注意**

- 当前本地 renderer 下 progressive buffer 没有有效出图，预览为黑屏。
- 代码规模大且包含大量 path tracing 基础设施，单个参数改动可能影响 MIS 能量守恒。
- PIXEL_SAMPLES=1 依赖长时间累积，短时间截图难以代表最终质量。

### #628 Radiance Cascades / 这是一个把 Radiance Cascades 论文思路压进...

- 原站：https://www.shadertoy.com/view/mtlBzX
- 深读：[doc](../../../01-深读源文档/逐篇分析/mtlBzX-Radiance_Cascades.md)
- 学习位置：11 随机积分、优化与完整作品 / MIS、显式光源采样与光谱传输
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_radiance_cascades_gi）
- 技术标签：Buffer 管线、反馈初始化与状态生命周期、状态纹理布局、寻址与紧凑数据结构、Cubemap、视频、体纹理与外部数据解码、线段、Bezier、曲线距离与描边
- Pass/Input：pass buffer 2，common 1，cubemap 1，image 1；input buffer 5，keyboard 3，cubemap 2；预览 视觉可预览

**为什么读它**

这是一个把 Radiance Cascades 论文思路压进 Shadertoy 的交互式 2D 全局光照系统。它用 Buffer A/B 把鼠标笔刷变成 signed distance + emissivity 的可编辑场景，用 Cube A 把多层级、多方向 radiance interval 打包进 cubemap 并逐层合并，用 Image 从 cascade 0 插值得到屏幕 fluence。它的学习价值在于“算法数据结构如何映射到 Shadertoy pass 和纹理存储”，不是某个单独的光照公式。

**做法拆解**

#### 整体流程伪代码

```text
引用 公共逻辑::反馈状态生命周期
引用 公共逻辑::多维状态纹理的线性化与分段寻址
引用 公共逻辑::辐射缓存的跨帧单步推进与预热

函数 f缓冲区A(输出鼠标状态 M, 当前纹素 F):
    如果 F 不在首行前三个纹素: 返回
    [1] 如果 iFrame == 0:
        M的纹素0 = 0, M的纹素1 = 0, M的纹素2 = iMouse
        返回
    当前鼠标 = iMouse；如果没有真实输入则 f生成自动轨迹并写入 MAGIC
    上一帧旧点 = 上一帧 BufferA的纹素1
    上一帧新点 = 上一帧 BufferA的纹素2
    平滑点 = f按半径与摩擦追踪(上一帧新点, 当前鼠标, iTimeDelta)
    M的纹素0、纹素1、纹素2 = 上一帧旧点、上一帧新点、平滑点

函数 f缓冲区B(输出绘图状态 D, 当前像素 F):
    如果 iFrame == 0: D = (最大浮点数, 0, 0, 0)
    否则: D = 上一帧 BufferB[F]
    当前三点 = 当前帧 BufferA的前三个纹素
    笔划距离 = f按按下与抬起阶段选择圆点线段或二次贝塞尔距离(F, 当前三点)
    [2] 如果 笔划距离 < max(D.r, 0) 且按键1未开启:
        D.r = min(笔划距离 - 笔刷半径, D.r)
        D.gba = f当前发光颜色或零(空格切换, 自动轨迹闪烁)

函数 f区间辐射(起点 ro, 方向 rd, 区间长度 tMax):
    如果 ro 已在绘图内部: 返回 (起点发光色, 可见性0)
    [3] 先把射线裁到屏幕 AABB，再最多步进 100 次:
        d = abs(f采样当前绘图SDF(ro + rd * t))
        t += d
        如果 t >= tMax: 返回 (0, 0, 0, 1)
        如果 t > 0.2 且原始SDF < 1: 返回 (命中发光色, 0)
    返回 (0, 0, 0, 1)

函数 f立方体缓存(输出区间状态 C, cubemap纹素地址):
    f把六个面线性地址解码为(cascade层 n, 空间格 p, 方向组 d)
    本层射线数 = n == 0 ? 16 : 4
    本层距离区间 = n == 0 ? 从0到t1 : 从t1*4^(n-1)到t1*4^n
    对 本方向组中的每条射线:
        区间状态 = f区间辐射(ro + rd * tMin, rd, tMax - tMin)
        [4] 如果区间仍可见:
            如果 n == 4: 区间辐射 += f解析积分天空(方向角区间)
            否则: 区间辐射 += 可见性 * f双线性读取上一帧 CubeA 的 n+1 层四纹素
        累加区间状态
    C.rgba = 平均(辐射RGB, 连续可见性A)

函数 f图像输出(输出颜色 O, 当前像素 F):
    [5] fluence = 2π * f双线性读取当前帧 CubeA 的 cascade0 四纹素
    当前绘图 = f采样当前帧 BufferB，并按需叠加按键1临时笔划
    fluence = f用高分辨率绘图SDF覆盖三像素内的低分辨率光照边缘(fluence, 当前绘图)
    O = 1 - 1 / (1 + fluence)^2.5
```

#### 逻辑梳理

1. 通道顺序是 Buffer A -> Buffer B -> Cube A -> Image。Buffer A 的 iChannel0 是自身上一帧；Buffer B 的 iChannel0 是当前帧 A、iChannel1 是自身上一帧、iChannel2 是键盘；Cube A 的 iChannel0 是自身上一帧、iChannel1 是当前帧 B、iChannel2 是键盘；Image 读取当前帧 Cube A、当前帧 B 和键盘。
2. Buffer A 只有首行前三个纹素有协议意义，依次保存向前平移后的三代鼠标状态；MAGIC 区分自动轨迹和真实按下。Buffer B 全图 R 是 signed distance，GBA 是发光率，首帧以 MAX_FLOAT/0 初始化，之后永久笔划从上一帧原地累积。
3. 按键 1 的临时光源不写入 Buffer B；它由 Common 的 sampleDrawing 在 Cube A 和 Image 读取绘图时临时合成。空格只切换笔刷发光率，非发光笔划仍以同一 SDF 成为遮挡物。
4. Cube A 把六个 cubemap 面当线性存储。cascade 0 每格只存一个方向聚合值但实际平均 16 条近距离射线；cascade 1 到 4 每个方向组各平均 4 条射线，空间分辨率逐层减半，方向数逐层乘四，距离区间按四倍扩张。
5. 每条射线先裁剪到屏幕矩形，再对 Buffer B SDF 做最多 100 步的二维 sphere tracing。达到区间末端代表“本段未遮挡”，命中则读取 GBA；起点已在几何内部时直接返回该点发光率且不再让远层透过。
6. 非顶层只从上一帧 cubemap 的更高一层取值，所以本帧新算出的高层不能立刻供低层使用。顶层在当前帧接上解析天空；五层远场信息要从 frame 0 的顶层开始逐帧下传，约到 frame 4 才完整到达 cascade 0，之后场景修改也有同类延迟。
7. Image 不再追光线，只读取当前帧 cascade 0 的四纹素并乘 2π，再用当前 SDF/发光率修复细线边缘并 tone map。全部 Pass 都已接入；cubemap 活跃区之外的纹素直接返回且没有定义可消费状态。

#### 关键算法

1. 三纹素 lazy-brush 反馈状态。 [1] 接入反馈状态生命周期。首帧显式写零、零、iMouse；随后 Buffer A 自反馈把旧 [1]、旧 [2] 向前移，并以 1 - FRICTION^(iTimeDelta*10) 计算新平滑点。它不是整张历史纹理，只有 (0,0)、(1,0)、(2,0) 三个状态纹素；删掉自反馈后，贝塞尔笔划失去前后控制点，只剩不连续的当前输入。

2. 永久 SDF/emissivity 与临时笔划分流。 [2] 对应 Buffer B 的反馈更新。点按、起笔、连续拖动和抬笔分别选择圆点、线段、二次贝塞尔和收尾线段，贝塞尔最近距离最多检查三次方程的 3 个实根。只有 KEY_1 未开启时才把更近的负距离和当前 GBA 写回历史；KEY_1 开启时，临时线段由 sampleDrawing 叠加，松开即消失。Buffer B 只在 iFrame==0 重置，画布没有清屏交互或分辨率变化验证。

3. 有限区间 SDF 射线与停止条件。 [3] 使用二维屏幕 AABB 缩短有效段，再最多调用 100 次 sdDrawing；t >= tMax 停止为可见，t>0.2 && d<1 停止为命中，耗尽 100 步也按未命中返回。一次 radiance 还会在起点和命中点各采样一次绘图；因此最坏约为 102 次绘图采样。使用 abs(d) 允许从负距离附近向外推进，但命中阈值固定为 1 像素，分辨率与细线厚度会影响误差。

4. 跨帧反向层级合并。 [4] 的级联地址接入多维状态纹理的线性化与分段寻址，帧间合并接入辐射缓存的跨帧单步推进与预热。每个状态 texel 的 RGB 保存该方向组的平均 radiance，A 保存穿过本区间并可继续接收远层的 visibility。cascade 0 每 texel 调用 16 次 radiance；其余层每 texel调用 4 次。非顶层每条仍可见射线再取上一帧高层 4 个 texel 做双线性插值，最高每个 cascade 0 texel 因而会产生 16 * 4 = 64 次高层 fetch。没有显式 cubemap 清零，首轮低层远场取值不可依赖，必须等待五层链路预热。

5. 低频光照与高频几何边缘合成。 [5] 每个屏幕像素固定读取 4 个 cascade 0 texel 和 1 次绘图状态。2π 把方向平均恢复到圆周积分尺度；clamp(3-data.r,0,1) 在 SDF 三像素带内用原始发光率覆盖插值光照。删除这层覆盖后，GI 仍存在，但细笔划会按 cascade 0 空间网格变宽和发糊；删除 tone map 则高亮天空与发光线容易饱和。

#### 难点效果怎样形成

彩色光晕。 永久或临时笔划先提供发光 GBA，区间射线只在命中这些 SDF 区域时取得颜色；无发光笔划仍把 visibility 截断。近层保留空间边界，远层保留更多方向，逐层合并后形成被墙体切开的柔和光晕。

跨尺度遮挡。 当前区间只负责自己的距离段，A=1 才允许上一帧高层 radiance 继续传入。把 visibility 强制为 1 会让远光穿过所有墙；强制为 0 则只剩本层直接命中，远场和天空消失。

交互延迟。 Cube A 每帧同时重算全部层，但低层只能读取上一帧高层。删除 cubemap 自反馈后，顶层天空仍能生成，cascade 0 却永远接不到完整远层；只保留反馈并等待约五帧，修改后的照明才完整下传。

边缘清晰度。 光照缓存故意是低频的，Image 再从 Buffer B 取高分辨率 SDF。删掉 SDF 覆盖不会破坏传播，却会立刻暴露格点插值造成的粗边；这条删层测试能把“GI 缓存分辨率”与“最终几何轮廓修复”分开验证。

**独特亮点**

用 cubemap 线性化结构化数据，可以在 Shadertoy 中模拟多层 cache。；把交互输入拆为 lazy brush 和 SDF drawing，能让绘制、遮挡、发光都稳定。；Radiance Cascades 文档必须画清楚空间分辨率、方向分辨率和距离区间，否则调试会非常困难。；visibility 与 radiance 一起存储，可以表达“当前没命中，但远处仍可贡献光”。；最终 Image 只取 cascade 0 插值，再叠加高分辨率 SDF 边缘，是很实用的低频/高频分离。

**学习动作**

- 在源码中定位“MIS、显式光源采样与光谱传输”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#159 Direct Light using MIS / 在 shader 内实现的直接光 MIS 教学 renderer、#121 Spectral Path Tracer Test / Shadertoy 上的光谱路径追踪实验、#608 Path Tracer MIS (progressive) / 本地截图是黑屏，只显示画布边框和预览遮罩、#408 Veach 1997 Fig 9.4 / MIS 教学实验 shader

**边界与注意**

- 当前本地截图黑屏，需要正确支持 cubemap feedback、keyboard、自动鼠标和多帧 cascade settle。
- 这是 2D GI demo，不是 3D 生产级全局光照系统。
- 小点光会有 ringing artifact，方向/空间离散化仍然会留下误差。

### #731 Mist by Ohno! - part2 / 4KB demo 风格的时间编排 raymarch shader

- 原站：https://www.shadertoy.com/view/wdBGWD
- 深读：[doc](../../../01-深读源文档/逐篇分析/wdBGWD-Mist_by_Ohno_-_part2.md)
- 学习位置：11 随机积分、优化与完整作品 / MIS、显式光源采样与光谱传输
- 难度与角色：4 / 案例，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa）
- 技术标签：CRT、Glitch、像素化与显示设备模拟、平铺、极坐标、对称与重复图案、镜像、极坐标折叠与万花筒对称
- Pass/Input：pass image 1；input musicstream 1；预览 完整可预览

**为什么读它**

一个 4KB demo 风格的时间编排 raymarch shader。它用极坐标重复、镜像折叠、cube-cross 差集和扭转管道构成抽象几何，并在距离函数里累积 glow，再用 glitch 段落和暗色 vignette 形成 mist demo 片段。

**做法拆解**

#### 整体流程伪代码

```text
引用 公共逻辑::距离步进中的程序载荷沿程累积

函数 f场景距离并累积辉光(世界点, 内部时间):
    [1] 局部点 = f按时间执行旋转极坐标重复镜像与周期折叠(世界点)
    分形距离 = f立方体与十字体做差(局部点)
    辉光 += 0.006 / (0.01 + 分形距离 * 分形距离)
    管道距离 = f扭转管道距离(局部点, 内部时间)
    合并距离 = f最小值(分形距离, 管道距离)
    辉光 += 0.004 / (0.013 + 合并距离 * 合并距离)
    返回 合并距离

函数 f渲染像素(像素坐标, 宿主时间):
    [2] 内部时间 = f映射到45至88和98.6至109两段(宿主时间)
    屏幕坐标 = f在有效时间窗执行像素化与分裂故障(像素坐标, 内部时间)
    射线 = f构造相机射线(内部时间, 屏幕坐标)
    辉光 = 0; 行进距离 = 0

    [3] 固定循环 50 次:
        世界点 = 射线.起点 + 行进距离 * 射线.方向
        距离 = f场景距离并累积辉光(世界点, 内部时间)
        抖动距离 = 距离 * (1 + 0.05 * f屏幕哈希(屏幕坐标))
        步长 = f最大值(f绝对值(抖动距离), 0.002) * 0.5
        行进距离 += 步长

    [4] 颜色 = f混合屏幕渐变最后采样点条纹与辉光(屏幕坐标, 世界点, 辉光)
    颜色 *= f暗角(像素坐标)
    返回 颜色
```

#### 逻辑梳理

1. 这是单 Image Pass；唯一配置资源是通道 0 的 SoundCloud musicstream，但源码从未调用 texture(iChannel0, ...)，所以音轨只提供原 demo 的观看语境，不驱动视觉。
2. mod(iTime,53.4)+45 先生成 [45,98.4)，再把 (88,98.4) 整段加 10.6，实际拼接成 [45,88] 与 (98.6,109) 两段；映射后的时间几乎始终落在两个渲染条件之一，并非周期性长黑场。
3. glitch() 先按时间窗量化 UV，再基于像素块哈希偏移 uv.x。glitch(0,2) 因内部时间从 45 开始而是死调用，98 秒之后的四个调用才可能生效。
4. de() 先造 cube-cross 差集，再并入 prim() 的扭转管道；每次调用在 union 前后各向全局 g 加一次邻近度辉光。
5. march 固定执行 50 次，没有表面命中、超距或不透明度提前停止。abs(d) 允许跨过负距离后继续，最小步长 0.001 保证循环前进。
6. 最终颜色使用最后一个 p、固定循环索引余量和累计 g，再乘暗角；几何距离不是首命中表面的常规材质输入。

#### 关键算法

1. 距离查询带全局辉光副作用。 每次 de() 先按 0.006/(0.01+d^2) 累计分形邻近度，再在并入 prim() 后按 0.004/(0.013+d^2) 累计联合几何邻近度。它对应距离步进中的程序载荷沿程累积，但载荷通过全局 g 返回且不乘实际步长，亮度依赖采样次数和距离尺度。本例每像素恰好调用 50 次 de()，因此固定产生 100 次辉光加法。

2. 时间重映射承担剪辑而不是音频分析。 53.4 秒循环把原 part 的 45–88 秒与 98.6–109 秒无缝拼接。所有 smoothstep、几何分支和 glitch 都读取这一个 time；musicstream 没有采样，源码也没有 BPM、FFT 或节拍检测。time>109.2 的首个 de() 分支在当前映射范围内不可达，是与移植时间窗冲突的死分支。

3. Phantom march 是固定预算采样器。 d=max(abs(d*(1+0.05*dither)),0.002) 后再走 0.5*d，负距离不会表示“已命中”，而会翻正继续推进；没有 break，成本固定为 50 次场查询。屏幕哈希在整条 ray 上保持不变，只轻微缩放各步，目的是打散带状伪影而非生成独立随机路径。

4. 末点底色与沿程辉光共同成像。 基色由 UV、固定的末次 ri≈0.98 和最后 p.z 条纹决定，g*0.035 才是雾状发光层。删除两次 g += ... 后，扭曲几何的暗色条纹和 glitch 仍存在，但贴近结构的乳白辉光与 mist 深度会消失；删除 glitch 只会让转场稳定，不改变 raymarch 几何。

#### 难点效果怎样形成

- 放射折叠层：极坐标重复、abs 镜像排序与 p.z 扭转把少量 primitive 展开成复杂放射结构。
- 双几何层：cube-cross 差集给出硬锐分形骨架，prim() 提供较圆滑的扭转管道；union 让两类轮廓在同一时间线中交替占主导。
- 雾光层：固定 50 步持续积累两阶段邻近度，薄面附近会多次获得高权重，于是没有真实密度和透射率也能形成 mist 观感。
- 演出层：时间戳改变重复份数、扭转速度和差集厚度，glitch 只在段落边界破坏屏幕坐标。把内部时间固定后仍可研究几何，但会失去原作的镜头节奏。
- 删层验证：删除两次 g += ... 后，末点条纹和折叠轮廓仍会输出，贴近结构的乳白辉光与雾状纵深则消失。

**独特亮点**

demo shader 可用绝对时间戳控制结构变化，接近音乐时间线思路。；glow 可以在距离函数内部累积，和 raymarch 主循环同步获得体积感。；max(abs(d),epsilon) 的 phantom mode 适合做幽灵状/雾状结构。；极坐标重复与镜像折叠组合能用少量代码产生复杂放射结构。

**学习动作**

- 在源码中定位“MIS、显式光源采样与光谱传输”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#121 Spectral Path Tracer Test / Shadertoy 上的光谱路径追踪实验、#608 Path Tracer MIS (progressive) / 本地截图是黑屏，只显示画布边框和预览遮罩、#159 Direct Light using MIS / 在 shader 内实现的直接光 MIS 教学 renderer、#408 Veach 1997 Fig 9.4 / MIS 教学实验 shader

**边界与注意**

- 画面强依赖时间段，单帧可能非常暗。
- 全局 glow 在距离函数中累加，理解和调参都比纯 SDF 更绕。
- 这是 demo part 移植，缺少原始音乐同步时节奏感会弱很多。
