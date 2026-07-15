# Campfire at night

```yaml
id: Wtc3W2
name: Campfire at night
author: Maurogik
source_url: https://www.shadertoy.com/view/Wtc3W2
local_folder: assets/love-top-1000/000280-Wtc3W2-Campfire_at_night
thumbnail: assets/love-top-1000/000280-Wtc3W2-Campfire_at_night/thumbnail.jpg
render_sample: artifacts/render-samples/Wtc3W2-Campfire_at_night.png
deep_status: reviewed_visual_and_code_volumetric_campfire_taa_bloom
```

## 简介

一个高完成度的夜间篝火 shader。它用 SDF 生成木柴、火坑石块和煤炭，用重复空间与噪声扰动塑造火焰体积，再在 raymarch 中同时积分实体表面和发光介质，配合 TAA、bloom 和区域光形成真实的夜间火光。

## 视觉理解

截图是一处夜间篝火：画面中央是堆叠的木柴、煤炭和火舌，周围有石块围成的火坑。火焰不是单纯的贴图，而是带有体积感的橙黄色发光介质，近处木柴被暖光照亮，远处地面逐渐沉入黑暗。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::反馈状态生命周期
引用 公共逻辑::固定步长前到后体积Alpha合成
引用 公共逻辑::当前帧屏幕空间加权邻域Bloom
引用 公共逻辑::温度标量的黑体RGB近似

函数 f初始化篝火(时间):
    [1] 由约84秒循环计算全局燃烧生命；约60秒后转负，周期末快速复燃
    写入7根木柴的世界中心、燃烧方向、旋转、半径和长度

函数 f查询场景(世界点, 是否计算体积):
    [2] 查询7根木柴及其沿燃烧方向移动的火焰椭球
    对近火焰用两组重复细长椭球做平滑挖空，并加入程序火星胶囊
    查询两圈共10块石头、两组重复煤炭和位移地面
    返回最近距离及材质；若火焰胜出则返回火焰密度距离

函数 f主射线步进(射线, 像素锥宽):
    距离 = 0.001; 入射光 = 0; 剩余透射率 = 1
    最多循环128次:
        场距离, 材质 = f查询场景(射线点, 真)
        如果 材质是火焰 且 场距离 < 当前像素锥宽:
            [3] 分段距离 = f最大值(0.01, f绝对值(场距离)) * 随机系数 + 像素锥宽
            密度 = f最大值(0.001, -40 * 场距离)
            分段透射率 = f指数(-分段距离 * 密度)
            入射光 += 剩余透射率 * (1 - 分段透射率) * f黑体色(2500到5000K)
            剩余透射率 *= 分段透射率
            场距离 = 分段距离
        距离 += 场距离
        如果 场距离 < 像素锥宽 或 距离 >= 200: 结束循环
    如果128步耗尽: 距离 = 200
    返回 (命中距离, 材质, 入射光, 剩余透射率)

函数 f表面着色(命中点, 材质):
    [4] 用4次关闭体积的场查询估算法线
    按木柴、石头、地面或煤炭采样对应纹理并计算粗糙度、发光和环境可见度
    用最多8步软阴影查询火光遮挡
    对漫反射与镜面方向各遍历7个火焰管状区域光
    返回 材质光照颜色

函数 f渲染并更新BufferA(像素坐标, 上一帧BufferA):
    f初始化篝火(时间)
    生成随帧黄金比例轮换的亚像素抖动；鼠标按下或低帧率时减弱抖动
    构造世界空间相机射线并调用 f主射线步进()
    当前颜色 = f表面着色() 或 天空立方体贴图
    当前颜色 = 当前颜色 * 剩余透射率 + 入射光
    [5] 用上一帧相机把当前命中点重投影到上一帧UV
    采样一次上一帧BufferA，按越界、鼠标、距离差和火焰亮度调节历史权重
    输出RGB = f混合(上一帧颜色, 当前颜色, 1或1/8之间的当前帧权重)
    输出A = f向下取整(命中距离) + 0.999 * 历史权重

函数 f显示Image(当前帧BufferA, 像素坐标):
    中心颜色 = f采样当前帧BufferA(当前UV, LOD0)
    [6] 遍历5乘5偏移；跳过权重为0的四角
    每个有效偏移分别采样LOD4、LOD5、LOD6并加权，合计63次低mip采样
    Bloom = f归一化(累计颜色)^2
    返回 f抖动(f伽马校正(f色调映射((中心颜色 + 0.025 * Bloom) * 暗角)))
```

### 逻辑梳理

1. Common 提供 SDF、哈希、黑体色、区域光和相机函数。Buffer A 的通道为：`iChannel0` 上一帧自身，`iChannel1` 木纹/通用噪声纹理，`iChannel2` 岩石/地面纹理，`iChannel3` cubemap；Image 只读当前帧 Buffer A 的 mip 链。
2. 每像素先调用 `InitLogs()` 写满 7 根木柴的全局数组。`s_globalFireLife` 以约 84 秒循环：前 60 秒由 1 降到 0，随后可变负让火焰沉入地下，周期末通过公式快速回到 1。
3. `fSDF()` 在世界空间合并木柴、火焰、10 块环形石头、两套重复煤炭和带纹理位移的地面。远离火坑时木柴/石头函数先返回便宜的圆盘近似，靠近时才展开 7 根木柴和细节布尔运算。
4. 主 march 最多 128 步，同时处理首命中实体和火焰介质。火焰不是一次表面命中：当它进入像素锥范围时，代码将负距离变为正分段长度、累计黑体发光和透射率，再继续前进。
5. 实体命中后，法线固定调用 4 次 `fSDF(...,false)`；火光软阴影最多再调用 8 次。表面光照对漫反射和镜面各调用一次共享区域光函数，每次遍历 7 根木柴对应的火焰灯，共 14 个管状光评估。
6. Buffer A 末尾做单次历史纹理采样的 TAA。RGB 是历史颜色，A 把整数化 march 距离与小数历史权重打包；当前命中点按上一帧自动旋转相机重投影，距离突变和屏幕越界会削弱历史。
7. Image 读取的是当前帧上游 Buffer A，不再形成反馈。它执行 5x5 核，四角权重为 0，其余 21 个位置各采 3 个 mip，实际 63 次 Bloom 纹理读取，另有 1 次中心读取。
8. `#if 0` 的光照调试分支未启用；`TAA` 为 1。Image 没有显式亮度阈值，所有低 mip 颜色都进入 Bloom，只因场景背景很暗且最终平方，视觉上主要扩散火焰。

### 关键算法

**1. 木柴生命期把几何、火焰和灯光绑定到同一状态。** `[1]` 的 `InitLogs()` 固定构造 7 根不同姿态木柴，并把全局生命传给火焰位置、尺寸、煤炭发光和区域光强。它不是反馈状态，而是由绝对时间重算；刷新或跳帧不会改变燃烧阶段。把生命固定为 1 后场景结构不变，但不会出现熄灭、余烬和火焰下沉过程。

**2. 程序 SDF 同时返回推进距离与材质载荷。** `[2]` 的 `fSDF()` 以世界空间点为输入，以最近距离和 `vec4 material` 为输出。火焰由每根木柴的波动椭球、局部贴木小焰、两层重复挖空和火星胶囊组成；实体则用圆柱、椭球、胶囊、重复和纹理位移。主 march 中每次场查询最多遍历 7 根木柴；法线和阴影传 `doVolumetric=false`，跳过火焰构造，避免把介质当表面。

**3. 同一 march 内对发光介质递推透射率。** `[3]` 与 [固定步长前到后体积Alpha合成](../公共逻辑/固定步长前到后体积Alpha合成.md) 共享 `C += T(1-Ts)L; T *= Ts` 骨架，发射颜色则由[温度标量的黑体RGB近似](../公共逻辑/温度标量的黑体RGB近似.md)把材质参数映射到 2500 至 5000 K。黑体函数内的局部 `vec3 res` 没有显式初始化便使用 `+=`，属于未定义初值风险，可靠移植应先置零。步长由火焰距离、像素锥和像素随机数控制，并非全程固定。循环没有按透射率提前终止，只在实体命中、200 单位远界或 128 步预算结束。删除体积递推后，木柴、石头和煤炭仍能正常 raymarch，却只剩区域光照而看不到火舌本体。

**4. 材质细节延迟到命中后和法线采样。** `[4]` 的主场只用较少纹理确定地面位移；`fMaterialSDF()` 在 4 点法线查询中按获胜材质增加树皮、岩石、煤炭和地面微位移，`computeSceneColour()` 再采纹理生成反照率、粗糙度与余烬发光。这把昂贵材质采样集中在命中像素，但法线 4 次和阴影最多 8 次仍使表面像素成本很高。

**5. TAA 反馈用几何重投影与打包距离抑制拖影。** `[5]` 对应 [反馈状态生命周期](../公共逻辑/反馈状态生命周期.md) 的历史颜色分支。每帧只采样 1 次上一帧；屏幕外设零权重，鼠标拖动改为当前 UV 和 `0.25` 强度，当前/历史距离差超过约 1 时降低历史。A 通道的小数是 TAA 强度，整数部分是 `floor(marchedDist)`；源码比较时直接使用整个旧 A，量化和小数都会进入阈值。火焰入射光的红通道还会令 `taaStrength` 接近 0，避免动态高亮被历史抹糊。

**6. 三个低 mip 的当前帧邻域形成宽 Bloom。** `[6]` 对应 [当前帧屏幕空间加权邻域Bloom](../公共逻辑/当前帧屏幕空间加权邻域Bloom.md)。5x5 中实际 21 个正权重位置，各读 LOD 4/5/6，共 63 taps；按总权重归一后平方，再以 `0.025` 回加中心。它没有 bright pass，且 Image 的输出 alpha 也一起做伽马和抖动，最终显示只关心颜色。删除 Bloom 后几何、火焰体积和照明都保留，但高亮周围的大尺度柔光消失。

### 难点效果怎样形成

- **火焰既可见又能照亮场景。** 视线 march 积分黑体自发光得到火舌；独立的 7 组管状区域光近似火焰对木柴、石块和地面的照明，两者职责不同。
- **自然物不是资源模型。** 木柴、石圈、煤炭和地面全部由 SDF 与重复空间搭出，外部两张纹理只提供位移和材质变化，cubemap 只给天空。
- **火焰有内部层次。** 每根木柴的椭球给大形，重复细长椭球平滑挖空制造破裂，局部贴木小焰稳定火源，胶囊火星补高频运动。
- **夜景稳定性。** 亚像素抖动和 TAA 平滑 raymarch 锯齿与噪声，低 mip Bloom 扩散高亮，暗角和 tone map 把注意力收回火坑。
- **删层验证。** 关闭 `computeVolumetricLighting()` 但保留区域光后，周围物体仍会被暖光照亮，火焰位置却变成空洞；关闭区域光但保留体积后，火舌仍亮，木柴和石块会失去可信的受光关系。这说明“可见介质”和“场景照明”是两层近似。

## 其他信息

### 可复用技巧

- 火焰可以看成有密度的发光体积，而不是屏幕空间粒子。
- 木柴、石块这类自然物体适合用少量 SDF primitive 加随机局部变换生成。
- 体积光照和实体 SDF 共用 march 流程，可以让火焰自然投光和被遮挡。
- 对长时间动画可以在材质或火焰强度中加入生命期参数，例如这个作品里的火会随时间燃尽。

### 局限

- 体积积分和多次 SDF 查询成本较高，适合作为离线/展示型 shader。
- 场景围绕固定火坑构图，不是通用火焰模拟器。
- 真实感主要来自手调的 SDF、噪声和光照参数，迁移到其他尺度需要重新调参。

### 原有代码阅读与教学拆解

### Pass 与数据流

这不是“一个 Image pass 画出篝火”的作品，而是一条两段式渲染管线：

| 阶段 | 源码文件 | 写入的主要信息 | 下一阶段怎样使用 |
|---|---|---|---|
| 共享层 | `common.glsl` | 相机、SDF、材质、噪声和颜色工具 | 让 Buffer A 与 Image 使用同一套场景语义。 |
| 主渲染与历史累积 | `buffer_a.glsl` | SDF 表面颜色、火焰体积的入射光/透射率、命中距离，以及 TAA 历史 | 自身上一帧用于 TAA；当前颜色交给 Image 做显示后期。 |
| 显示后期 | `image.glsl` | 最终 LDR 颜色 | 从 Buffer A 的低 mip 取样做 bloom，再加暗角、tone map、gamma 与抖动。 |

阅读顺序应是 `mainImage(Buffer A) -> march -> fSDF -> 木柴/石块/煤炭/火焰 -> computeVolumetricLighting -> TAA -> mainImage(Image)`。先把“光线沿场景走一遍时发生了什么”读清，再看每个自然物如何造型；反过来先盯某根木柴的 SDF，会丢掉火焰为什么能遮挡和投光的主线。

### 核心函数与带注释代码

`fCampfireLogs()`、`fCampfireRocks()` 与 `fCoals()` 是实体场景的三个局部建模器，`fSDF()` 比较它们的距离并输出材质。木柴/石块/煤炭和火焰共享同一个 raymarch，因此 fire 不是覆盖在画面上的半透明层。

火焰形状来自对距离场的重复雕刻。`displacementFire()` 先在世界空间建立一个重复单元，再对相邻半单元各放一个纵向椭球，最后用 smooth max 把这个“洞”与原火焰距离场做平滑布尔组合：

```glsl
vec3 repSize = vec3(2.0, 4.0, 2.0) * displacementScale;
pMod3(dPos, repSize);                       // 把火焰空间折回重复单元
float sphereDist = sdEllipsoidY(dPos, ...); // 纵向洞，破坏过于规则的火舌
return smax(minDist, sign(amount) * sphereDist, softenRadius);
```

这里的重点是 `amount` 的符号。正负号决定这个椭球是加入实体还是挖出空隙，`softenRadius` 则决定接缝是否仍像 SDF 的硬切割。火舌的破碎感因此来自可控的距离场布尔运算，不是噪声贴图直接贴在颜色上。

体积积分把“火焰 SDF 内部”解释为有密度的发光介质：

```glsl
float density = max(0.001, -mediumD * 40.0);
float stepTransmittance = exp(-stepD * density);
insTrans.rgb += insTrans.a * (1.0 - stepTransmittance) * emissiveColour;
insTrans.a *= stepTransmittance;
```

`mediumD` 在火焰内部为负，第一行把它转成正密度；第二行是 Beer-Lambert 透射；后两行先以当前尚未被吸收的光量累积黑体发光，再减少可透过的剩余光量。`blackBodyToRGB(2500.0 + material.y * 2500.0, ...)` 让不同火焰材料参数对应从橙红到更亮黄白的温度，而不是只用一条固定渐变。

`march()` 的关键分支把表面追踪和介质积分放到同一次循环里：

```glsl
d = fSDF(posWS, true, outMaterial);
if (outMaterial.x == kMatFire && d < coneWidth) {
    float mediumD = d;
    d = max(0.01, abs(d)) * (...) + coneWidth;
    outInscatterTransmittance =
        computeVolumetricLighting(outMaterial, mediumD, d, outInscatterTransmittance);
}
t += d;
```

`coneWidth` 是像素锥宽度。它把远处的最小步长抬高，避免过度采样；只有当前材质是 fire 且距离落入这个锥宽，才把它当介质而不是普通表面命中。随后仍继续推进 `t`，所以木柴或石块可以截断火焰后方的贡献。这正是它比屏幕粒子火更有空间感的原因。

Buffer A 的末段再做时间抗锯齿。它从上一帧重投影到 `prevFrameUv`，但若当前命中距离与历史距离差太大，就降低 `taaStrength`，避免遮挡变化留下拖影；拖动鼠标时也降低 jitter。Image pass 没有重渲场景，只从 Buffer A 的 mip 4/5/6 取多尺度低频颜色：

```glsl
bloom += 0.4 * weight * textureLod(iChannel0, uv + off * exp2(4.0), 4.0).rgb;
bloom += 0.4 * weight * textureLod(iChannel0, uv + off * exp2(5.0), 5.0).rgb;
bloom += 0.4 * weight * textureLod(iChannel0, uv + off * exp2(6.0), 6.0).rgb;
```

这段的学习意义是区分“火焰本体发光”和“镜头 bloom”：前者在 `march()` 里积累，后者只扩大已经很亮的像素邻域。把 bloom 关掉，体积火仍应成立；若关掉后火焰完全消失，说明主体发光并没有被正确建出来。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：云、雾、烟与体积积分、SDF 基元、布尔组合与 Raymarching、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：综合案例。

学习说明：

一个高完成度的夜间篝火 shader。它用 SDF 生成木柴、火坑石块和煤炭，用重复空间与噪声扰动塑造火焰体积，再在 raymarch 中同时积分实体表面和发光介质，配合 TAA、bloom 和区域光形成真实的夜间火光。

学习要点：
- 火焰可以看成有密度的发光体积，而不是屏幕空间粒子。
- 木柴、石块这类自然物体适合用少量 SDF primitive 加随机局部变换生成。
- 体积光照和实体 SDF 共用 march 流程，可以让火焰自然投光和被遮挡。
- 对长时间动画可以在材质或火焰强度中加入生命期参数，例如这个作品里的火会随时间燃尽。

练习方向：
- 第一阶段关闭 Image pass 的 bloom 和后期，只看 Buffer A 主渲染。分别单独显示木柴、石块、煤炭、火焰体积密度、深度和材质 ID，确认主体场景与火焰介质在进入后期前已经成立。
- 第二阶段用少量 SDF primitive 复现木柴与火坑石块。给每根木柴随机旋转、半径、长度、裂纹和烧焦材质；给石块加入局部位移和随机形变，理解自然物体可以由少量 primitive 加随机局部变换组织出来。
- 第三阶段实现 `displacementFire()` 风格的火焰体积。让密度随高度、时间、噪声和火焰生命期变化，输出 y 切片、密度热力图和发光强度图，观察火焰从底部白热到顶部消散的结构。
- 第四阶段在同一个 march 中同时处理实体 SDF 命中和发光介质积分。比较贴图火、屏幕粒子火、独立体积火和与实体共 march 的发光体积火，在遮挡、投光、接触关系和空间可信度上的差异。
- 第五阶段固定 `s_globalFireLife` 观察 0 秒、40 秒、80 秒三个阶段。记录木柴材质、火焰形状、煤炭亮度和环境光如何随时间改变，避免只用单帧判断完整作品。
- 第六阶段再打开 TAA feedback、多 mip bloom、tonemap 和 dithering。比较原始 Buffer A、TAA 收敛、bloom 后夜景的差别，理解高完成度篝火来自 SDF 自然物、发光体积、时间行为和镜头后期共同作用。
- 增加主渲染分层面板。Logs、rocks、coals、fire density、volumetric lighting、surface shading、TAA history、bloom mips 分别输出，建立高阶篝火总览。
- 做火焰体积剖面。沿 y 高度显示密度、发光强度、噪声位移和生命期衰减，解释火焰形状不是贴图而是可积分介质。
- 建实体/体积共 march 事件日志。选中 ray 列出 SDF 表面命中、体积采样、遮挡、光照累积和 early-out 状态，帮助理解火焰为什么能被木柴/石块遮挡。
- 做时间行为采样。0/20/40/60/80 秒固定帧截图和参数表，记录燃尽过程、TAA 收敛和 bloom 变化。
- 前端展示建议：提供 campfire layer solo、volume slice viewer、ray event log、fire-life timeline、TAA/bloom compare 和“高阶综合案例”标签。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 Top 200 深读、复杂技术和 多 pass 反馈；需要把体积火焰、TAA 和 bloom 链路单独固定到索引里。
- Pass / 状态结构：Common 保存相机、SDF 工具和共享常量。Buffer A 是主渲染与 TAA feedback，读取木纹/噪声 texture、rock/ground texture、cubemap 和自身历史帧；Image pass 读取 Buffer A，用多 mip 采样叠 bloom 后输出。
- 核心算法：`fCampfireLogs()`、`fCampfireRocks()`、`fCoals()` 组织木柴、石块和煤炭距离场。`displacementFire()` 用噪声和 smooth boolean 扰动火焰体积；`march()` 同时处理实体 SDF 和发光介质，`computeVolumetricTransmittance()`/`computeVolumetricLighting()` 在步进中累积吸收、发光和阴影。`TAA` 根据上一帧相机和深度重投影，鼠标拖动时降低 jitter。
- 资源判断：没有模型、视频、musicstream、sound 或 volume；外部资源是几张 texture 和 cubemap。火焰本身是程序体积，不是贴图火。
- 当前预览状态：默认预览可看，但火会约 80 秒燃尽，短截图只覆盖一个时间点；鼠标旋转相机和长期 TAA 收敛仍属于前端增强项。
- 知识库用途：适合作为“发光体积火焰 raymarch”“SDF 木柴/石块自然物生成”“TAA feedback in Shadertoy”“多 mip bloom”的高质量夜景案例。

### 质量审计记录

- 审计日期：2026-07-09
- 审计结论：本条目已完成视觉、源码与教学质量审计，可作为“程序化夜间篝火：SDF 自然物 + 发光体积介质 + TAA/bloom”的高阶综合案例进入教学手册。
- 视觉定位：主视觉是现实感夜间篝火、木柴、石块火坑和暖色火光，不是科幻能量场或抽象等离子。分类应进入火焰/烟火，而不是仅因为 `fire/flame` 词落到宇宙科幻能量类。
- 技术定位：Common 和 Buffer A 共同定义 SDF、光照和相机；`fCampfireLogs()`、`fCampfireRocks()`、`fCoals()` 建实体场景，`displacementFire()` 塑造火焰体积，`march()` 同时推进实体命中和体积发光介质，Image pass 对 Buffer A 做多 mip bloom、tonemap 和 dithering。
- 运行定位：本地样张与源站缩略图一致，预览可信；不过作品描述中的 80 秒燃尽、鼠标旋转相机和 TAA 收敛是时间行为，单帧只能代表某个燃烧阶段。
- 练习建议：先把 Image pass bloom 系数归零，只看 Buffer A 主渲染；再固定 `s_globalFireLife` 观察火焰形状和木柴燃尽材质；最后减少 `computeVolumetricLighting()` 权重，对比贴图火、实体 SDF 和发光体积火焰的差异。
