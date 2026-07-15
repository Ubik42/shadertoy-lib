# Cook-Torrance

```yaml
id: XsXXDB
name: Cook-Torrance
author: xbe
source_url: https://www.shadertoy.com/view/XsXXDB
local_folder: assets/love-top-1000/000208-XsXXDB-Cook-Torrance
render_sample: artifacts/render-samples/XsXXDB-Cook-Torrance.png
deep_status: reviewed_visual_and_code
```

## 简介

一个 Cook-Torrance 材质教学 ray tracer。它在棋盘房间中摆放多组球体，用 Beckmann 分布、几何衰减、Fresnel、硬阴影、4 层反射和折射展示粗糙度、密度、反射与透明材质的差异。

## 视觉理解

截图是一个经典材质测试房间：棋盘地面和墙面里摆放多排黄色球体，中间有一个青色透明/反射球。不同球的粗糙度、反射、折射和密度不同，用来比较 Cook-Torrance 高光与递归反射/折射。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::解析射线基元求交与最近命中
引用 公共逻辑::实时微表面直接光的DFV分项与金属度分流
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    鼠标：二维位置与按键状态，屏幕空间

输出
    最终颜色：RGBA，线性值直接写入显示目标

核心数据
    世界射线：世界空间射线，含起点与单位方向
    命中记录：记录，含世界位置、法线、观察方向、距离、内外侧与材质
    材质：配置，含颜色、反射/折射开关、折射率、粗糙度、F0 与漫反射占比 density
    累计颜色：线性RGB，汇合主射线、反射链与折射链

顶层流程
    [1] 命中规则 = 每段射线测试 3 个平面与 76 个球，并保留最近正距离命中
    [2] 阴影规则 = 每个外表面命中只用地面与 25 个基础球测试两个点光源的可见性
    [3] 分布规则 = 用 Beckmann 法线分布把粗糙度转换为高光宽度
    [4] 遮蔽规则 = 用法线、观察与灯光夹角计算微表面几何衰减
    [5] 界面规则 = 用 Schlick Fresnel 计算掠射角反射增强
    屏幕坐标 = 2*当前像素/屏幕尺寸 - 1
    屏幕坐标.x *= 屏幕尺寸.x/屏幕尺寸.y
    相机位置 = f按时间绕场景布置相机(时间)
    如果 鼠标按下：相机位置 = f按鼠标球面坐标布置相机(鼠标, 屏幕尺寸)
    世界射线 = f由相机基生成世界射线(相机位置, 观察点=(0,2.5,0), 屏幕坐标, 焦距=2.5)

    主颜色, 主命中 = f追踪并着色一段射线(世界射线)
    累计颜色 = 主颜色

    [6] 如果 主命中.材质开启反射：
        反射权重 = 1
        反射射线 = f从命中记录生成镜面反射射线(主命中)
        最多追踪 3 段：
            反射权重 *= 1 - 主命中.材质.density
            反射颜色, 当前命中 = f追踪并着色一段射线(反射射线)
            累计颜色 += 反射权重*反射颜色
            如果 当前命中失败 或 当前材质未开启反射：结束反射链
            反射射线 = f从命中记录生成镜面反射射线(当前命中)

    [7] 如果 主命中.材质开启折射：
        折射权重 = 1
        折射判别式, 折射射线 = f从命中记录生成斯涅尔折射射线(主命中, 相对折射率=1/主材质折射率)
        如果 折射判别式 > 0，最多追踪 3 段：
            折射权重 *= 1 - 当前界面命中.材质.density
            折射颜色, 当前命中 = f追踪并着色一段射线(折射射线)
            累计颜色 += 折射权重*折射颜色
            如果 当前命中失败 或 当前材质未开启折射：结束折射链
            相对折射率 = 当前命中在物体内部 ? 当前材质折射率 : 1/当前材质折射率
            折射判别式, 折射射线 = f从命中记录生成斯涅尔折射射线(当前命中, 相对折射率)
            如果 折射判别式 <= 0：结束折射链，不转入反射链

    最终颜色 = (clamp(累计颜色, 0, 1), 1)

关键子过程
    函数 f追踪并着色一段射线(
        射线：世界空间射线
    ) -> (线性RGB颜色, 命中记录)：
        命中 = f测试三平面与七十六球并保留最近命中(射线)
        如果 命中失败：返回 (暗背景, 未命中记录)

        颜色 = 0.1*命中.材质.颜色
        如果 命中位于物体外部：
            对两个点光源分别处理：
                遮挡距离 = f测试地面与二十五个基础球的硬阴影(命中, 灯位置)
                如果 灯前没有遮挡：颜色 += 0.5*f计算CookTorrance直接光(命中, 灯)
        返回 (clamp(颜色, 0, 1), 命中)

    函数 f计算CookTorrance直接光(
        命中：命中记录,
        灯：点光源记录
    ) -> 线性RGB颜色：
        灯方向 = normalize(灯.位置-命中.位置)
        半程方向 = normalize(命中.观察方向+灯方向)
        NdotL, NdotH, NdotV, VdotH = f计算四个微表面夹角(命中, 灯方向, 半程方向)
        法线分布D = f计算Beckmann法线分布(命中.材质.粗糙度, NdotH)
        几何项G = min(1, 2*NdotH*NdotV/VdotH, 2*NdotH*NdotL/VdotH)
        菲涅尔F = 命中.材质.F0 + (1-命中.材质.F0)*(1-VdotH)^5
        镜面项 = NdotV*NdotL为0 ? 0 : F*G*D/(NdotV*NdotL)
        返回 NdotL*((1-density)*镜面项 + density*命中.材质.颜色)*灯.颜色
```

### 逻辑梳理

一句话心智模型：先解析求出房间或球体的最近命中，再用 Cook-Torrance 分项计算直接光，最后从主命中独立追加有限深度的反射链和折射链。

1. **建立主射线。** 当前像素先变成保持宽高比的屏幕坐标，时间或按下的鼠标决定相机位置，产出指向房间的世界空间主射线。
2. **选择最近表面。** 主射线解析测试 3 个房间平面、三组各 25 个参数球和 1 个中心球，产出最近的正距离命中记录；记录同时携带法线、内外侧和材质，供着色与次级射线使用。
3. **确定灯光可见性。** 外表面命中先得到固定环境项，再对两个点光源各做一次硬阴影查询，产出灯是否可见；遮挡集合只含地面与第一组 25 个基础球，因此其他物体不会投下这条阴影。
4. **计算微表面直接光。** 可见灯光把命中法线、观察方向和材质参数送入 Cook-Torrance，Beckmann 分布、几何项和 Schlick Fresnel 合成镜面项，产出该灯的直接光颜色。这里的 `density` 是漫反射颜色占比，不是物理密度或 metallic。
5. **展示材质参数。** 第一组 `5×5` 球改变粗糙度和 `density`，第二组在类似参数上开启反射，第三组开启折射，中心球同时开启两者；最近命中携带的材质开关决定接下来启动哪条次级链。
6. **追加反射链。** 若主材质开启反射，就沿理想镜面方向最多追踪 3 段并逐段累加颜色，产出反射贡献；权重始终使用主命中的 `density`，遇到未命中或不再反射的材质便停止。
7. **追加折射链。** 若主材质开启折射且斯涅尔判别式为正，就从同一主命中独立追踪最多 3 段，依据内外侧切换相对折射率，产出折射贡献；未命中、材质关闭折射或判别式非正都会停止，源码不把全反射转成反射。
8. **合成最终画面。** 主颜色、反射贡献和折射贡献直接相加并钳制到 `[0,1]`，产出最终 RGB；单 Image Pass 没有 HDR 色调映射、gamma 变换、环境 IBL 或跨帧累积。

### 关键算法

**1. 最近命中和真实调用预算。** 本例使用[解析射线基元求交与最近命中](../公共逻辑/解析射线基元求交与最近命中.md)：每次 `raytraceRay` 固定调用 3 次 `intPlane`、75 次阵列 `intSphere` 和 1 次中心球 `intSphere`，共 79 个完整候选。主射线加最多 3 条反射段和 3 条折射段，最多调用 7 次 `raytraceRay`，即 553 次主场景基元测试。它不是递归分叉树，反射链和折射链都只从主命中各自线性展开。

**2. 硬阴影只覆盖局部场景。** 每个外表面命中对两个灯调用 `hidden`；单次最多测试地面平面和 25 个基础球，遇到灯前遮挡就提前停止。最坏 7 段全部外部命中时有 14 次阴影查询、364 次阴影基元测试，加主场景总上限为 917 次解析测试。注释所说“只为 ground balls 开启”更准确地理解为遮挡集合只含地面与基础球，而不是只有基础球接收阴影。

**3. Beckmann 法线分布项。** 本例是[实时微表面直接光的 D/F/V 分项与金属度分流](../公共逻辑/实时微表面直接光的DFV分项与金属度分流.md)的历史公式边界。源码以 `roughness²` 和 `N·H` 计算 `D = exp(((N·H)²-1)/(m²(N·H)²)) / (4m²(N·H)^4)`。`m` 越小，分布越集中，高光越尖；参数球使用约 `0.1..0.9`。源码把 `1/4` 写进这个 `rough` 项且没有现代定义常见的 `π`，所以它不能直接拿数值与 GGX 或标准 Beckmann NDF 对比；`N·H=0` 缺少单独保护，理论上可能产生无穷或非数。

**4. 几何遮蔽项。** `G=min(1, 2(N·H)(N·V)/(V·H), 2(N·H)(N·L)/(V·H))` 近似微表面自遮挡。它只用于当前两个点光源的直接镜面，不控制后面的解析反射链；`V·H=0` 同样没有保护。源码也没有 Smith-GGX、相关遮蔽或 roughness 重映射。

**5. Schlick Fresnel 与混合边界。** `F=F0+(1-F0)(1-V·H)^5`，所有材质大多把 `F0` 固定为 0.8。最终是 `N·L*((1-K)*spec + K*color)`，其中 `K=density` 只是“漫反射颜色占比”，不是 metallic，也不是体积密度；漫反射没有 `1/π`，镜面与漫反射没有按 Fresnel 做能量守恒分配。场景不存在纹理 roughness/metallic、IBL、预过滤环境、BRDF LUT、方向采样、PDF、throughput 或 MIS，因此它是 Cook-Torrance 分项教学着色器，不是完整金属度 PBR 工作流。

**6. 反射链是独立的经验叠加。** 若主材质开启反射，源码最多追加 3 次 `raytraceRay`，遇到 miss 或下一材质未开启反射即停止。每层权重错误地始终连乘主命中 `i.mat.density` 的 `1-K`，而不是当前 `li` 材质；反射方向为完美镜面，不使用上面 Cook-Torrance 的 D/G/F 采样。反射和折射贡献也没有由界面 Fresnel 互补分配，最后依靠钳制抑制过亮。

**7. 折射链和失败状态。** 首界面先用 `n=1/IOR` 计算 `cost2=1-n²(1-cos²I)`；正值才生成折射方向，之后依据 `inside` 在 `IOR` 与 `1/IOR` 间切换，最多追加 3 段。`cost2<=0` 时源码直接结束，不把全反射转入反射链，也没有 Beer 吸收。更隐蔽的边界是：主射线若完全 miss，`Inter.mat` 从未初始化，随后仍读取 `i.mat.reflection/refraction`；正常构图大多命中房间，但开放方向下行为未定义。`shadeBlinnPhong` 和 `shadePhong` 是未调用死代码。

### 难点效果怎样形成

球阵的教学效果来自“参数排布 + D/G/F 直接高光 + 两灯硬阴影 + 独立完美反射/折射链”。粗糙度改变 Beckmann 高光宽度，`density` 改变材质色与镜面项的比例；反射组把房间颜色带到球面，折射组靠内外法线和折射率穿过球体，中心球同时叠加两条链。棋盘墙面提供清晰的反射、折射参照，因此即使没有 IBL，也能直接看出参数差异。

把 `shadeCookTorrance` 中的镜面项替换为零，解析球阵、棋盘环境、环境项以及显式反射/折射链仍保留，但所有球受点光产生的粗糙度高光消失；反过来关闭 `reflection/refraction` 两个分支，D/G/F 高光和参数矩阵仍然可见，房间的递归镜像与透明穿透消失。这一对删层能证明直接光 BRDF 与次级射线不是同一套能量模型。

## 其他信息

### 可复用技巧

- 材质教学场景适合用参数网格：横纵轴分别变化 roughness 和 density。
- Cook-Torrance 的 specular 项由 Fresnel、geometry、normal distribution 三部分构成。
- 即使没有 BVH，少量 sphere/plane 的传统 ray tracing 也足够做 BRDF 对比。

### 局限

- 场景复杂度固定，没有加速结构，扩展到大量物体会很慢。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：相机射线与解析几何求交、反射、折射、Fresnel 与玻璃/水/晶体。难度 4，定位：进阶样本。

学习说明：

一个 Cook-Torrance 材质教学 ray tracer。它在棋盘房间中摆放多组球体，用 Beckmann 分布、几何衰减、Fresnel、硬阴影、4 层反射和折射展示粗糙度、密度、反射与透明材质的差异。

学习要点：
- 这条是传统 ray tracer 中的 Cook-Torrance BRDF 参数实验室，不是现代 IBL/PBR 材质库。
- `shadeCookTorrance` 拆出 Beckmann normal distribution、geometric attenuation 和 Schlick Fresnel 三个 specular 核心项。
- `density` 在本 shader 中更像 diffuse/specular 混合权重，不应误读为物理体积密度。
- 三组 5x5 球阵用参数网格展示 roughness、density、reflection 和 refraction 的视觉变化。
- `raytrace` 用有限深度递归追加反射/折射，并通过 inside 状态切换折射率和法线方向。

练习方向：
- 第一阶段建立传统 ray tracer。只支持 sphere/plane 最近命中、法线、直接光和硬阴影，输出命中对象 id、深度、法线和 shadow mask，先把几何基础和遮挡关系校准。
- 第二阶段拆 Cook-Torrance 公式。实现 Beckmann normal distribution、geometry attenuation、Schlick Fresnel，分别输出 D、G、F、NdotL、NdotV 和最终 specular，避免把公式当黑盒。
- 第三阶段摆参数矩阵。做 5x5 材质球网格，横轴 roughness、纵轴 density/specular mix，观察高光宽度、能量集中、漫反射占比和视觉连续性。
- 第四阶段加入递归反射/折射。给一组球开启 reflection，另一组开启 refraction，显示当前 bounce、inside 状态、折射率切换、法线翻转和 `1-density` 衰减。
- 第五阶段和现代 PBR 对照。把这条作为直接光 BRDF 公式实验，再与 IBL/PBR 材质样本比较环境采样、roughness map、能量守恒和实时引擎材质参数。
- 第六阶段写实现边界。记录 `density` 在此处更像 diffuse/specular 混合权重，不是体积密度；场景没有 BVH、没有随机路径追踪，也不是完整 PBR 材质库。
- 增加 BRDF component dashboard。逐像素显示 D/Beckmann、G/geometry attenuation、F/Schlick、diffuse、specular、shadow mask 和最终混合颜色，让 Cook-Torrance 从公式变成可观察分量。
- 做材质参数网格编辑器。把 roughness、density、reflection、refraction、IOR 四个轴做成可调矩阵，前端保存当前组合截图，帮助学习者比较参数连续性。
- 建递归 ray tree 视图。选中一个像素后展开 primary、reflection bounce、refraction bounce、inside/outside 状态和每层贡献权重，避免把它误读成随机 path tracing。
- 做现代 PBR 对照页。同一粗糙度下比较本 shader 的 Beckmann 直接光、GGX 近似、IBL roughness map 和能量守恒差异，标出历史教学写法与引擎实践的差距。
- 前端展示建议：提供公式分量、参数矩阵、递归树、球阵视角锁定和 PBR 对照，明确这是 BRDF 教学 ray tracer。

### 二次复查记录

这篇应放在“BRDF 参数教学 / 传统 ray tracer”的基础到中级衔接处。它不像现代 PBR demo 那样依赖环境贴图，而是在一个棋盘房间里用大量球体把 roughness、density、reflection、refraction 的变化直接排成矩阵。对学习者来说，这比单个漂亮材质球更适合观察参数如何改变高光形状、反射强度和透明感。

`shadeCookTorrance()` 是核心公式。它先计算光线、视线、半程向量和 NdotL/NdotH/NdotV/VdotH；几何项用 `min(1, 2*NdotH*NdotV/VdotH, 2*NdotH*NdotL/VdotH)`，粗糙项用 Beckmann distribution，Fresnel 用 Schlick 五次方近似。最终颜色是 `NdotL * ((1-K)*spec + K*diffuseColor)`，其中 `density` 在这里更像 diffuse/specular 混合权重，不是物理体积密度。

场景组织是这篇的教学亮点。地面 5x5 球阵逐行/逐列改变 `roughness` 和 `density`；蓝墙方向一组球开启 reflection，用来比较反射材质在不同粗糙度/密度下的表现；橙墙方向一组球开启 refraction，展示折射率和透明贡献；中心青色大球同时开启反射和折射，成为综合例子。它用重复摆放替代 UI，读图成本很低。

`raytrace()` 不是路径追踪，而是有限深度的传统递归式 ray tracing 展开。第一次命中后先算直接光和硬阴影；如果材质允许 reflection，就最多追 3 次反射光线，并按 `1-density` 衰减；如果允许 refraction，就用 Snell 公式计算透射方向、根据 inside 状态切换折射率，也最多追 3 次。它没有能量严格守恒和随机采样，但逻辑足够清楚，适合讲反射/折射递归的基本控制流。

手册中应把它作为 `Image Based PBR Material` 之前的“公式实验室”。先在这里看 Cook-Torrance 公式如何影响直接光，再到 IBL/PBR 条目看环境采样和 roughness map 如何让同一类材质走向实时引擎实践。它的缺点也正好清楚：没有 BVH、没有复杂几何、透明不是物理路径追踪，但教学对比度很高。

### 质量审计记录

审计结论：这篇应归入 Cook-Torrance BRDF teaching ray tracer / analytic sphere-plane scene / reflection-refraction recursion。它不是现代 IBL/PBR 材质库，而是传统 ray tracing 中直接观察 Cook-Torrance 参数、硬阴影、反射和折射的实验室。

教学手册中建议按“公式 + 参数矩阵 + 递归”组织：`shadeCookTorrance` 拆出 Beckmann distribution、geometric attenuation、Schlick Fresnel，并用 `density` 在 specular 与 diffuse color 间混合；三组 5x5 球分别展示基础 roughness/density、reflection、refraction 的参数变化；`raytrace` 在命中材质允许时最多追加 3 次反射或折射，按 `1-density` 衰减，并用 inside 状态切换折射率和法线方向。它适合作为 IBL PBR 之前的 BRDF 公式实验。

质量边界：源码未见明确许可证。场景没有 BVH、没有能量严格守恒、也不是随机路径追踪；教学书应把它定位为参数可视化 ray tracer，而不是实时引擎 PBR 完整实现。
