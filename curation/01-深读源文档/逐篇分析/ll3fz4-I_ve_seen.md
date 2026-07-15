# I've seen...

```yaml
id: ll3fz4
name: I've seen...
author: ocb
source_url: https://www.shadertoy.com/view/ll3fz4
local_folder: assets/love-top-1000/000116-ll3fz4-I_ve_seen...
thumbnail: assets/love-top-1000/000116-ll3fz4-I_ve_seen.../thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_voxel_outpost_scene
```

## 简介

I've seen... 是一个 Blade Runner 氛围的外星前哨/体素城市场景。主要视觉都在 Image pass 中完成，技术线索包括 analytic ray tracing、三套交错体素网格、窗口/金属/地面材质、星空月面、lava emissive 和 lens flare。Buffer A 只是 musicstream stub，占位输出蓝色，不参与 Image pass。

## 视觉理解

这是一个 Blade Runner 氛围的外星前哨/体素城市场景，画面由三套交错 voxel 网格、低太阳/月面、红色熔岩裂缝、远处建筑剪影和镜头光斑组成。它应作为“科幻体素城市 / analytic ray tracing / 氛围场景组织”案例学习，不是音频或普通星云背景。

原始标签包括：raytracing, grid, voxel, planet, stars, city, replicant。

原始描述线索：...things you people wouldn't believe. Attack ships on fire off the shoulder of Orion. I watched c-beams glitter in the dark near the Tannhäuser Gate. All those moments will be lost in time, like tears in rain. Replicant outpost. This time... no hope.

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::无UV表面的三向纹理投影与差分凹凸
引用 公共逻辑::网格遍历与单元内局部几何求交
引用 公共逻辑::异构求交模块的深度上界调度
函数 f细网格遍历(射线):
    如果 相机在顶面上方: 解析跳到顶面
    最多循环127格且距离<=250:
        [1] 用A/B/C三组交错网格求当前可变体素和下一边界
        解析比较楼面、边墙、局部球顶和管柱交距，并沿途累计火焰
        如果 任一候选先命中: 写全局对象类型与尺度并返回
        前进到下一格边界
    返回 未命中
函数 f大穹顶网格遍历(射线):
    最多循环127格且距离<=250:
        [2] 在G2粗网格中解析求半径25穹顶球交，未命中则前进到下一格
    返回 未命中
函数 f起伏地面追踪(射线):
    如果 射线向上: 返回 未命中
    从当前噪声高度的解析估计开始，最多循环127次:
        高差 = 当前点.y - f两频纹理高度(当前点)
        [3] 如果 f绝对值(高差)<0.003: 用4次高度查询求法线并返回
        行进距离 += 高差; 如果 行进距离>250: 结束
函数 f窗口细化(初始命中):
    [4] 最多检查5层窗格盒，按全局对象类型选择窗格尺寸；命中窗面则写全局WINDOW/SIDEWIN
函数 f主图像(像素坐标):
    相机 = f自动或鼠标环绕相机并做地面防碰撞(); 射线 = f相机射线()
    命中甲=f细网格遍历(射线); 命中乙=f大穹顶网格遍历(射线); 命中丙=f起伏地面追踪(射线)
    [5] 最近命中 = f按距离选择三者并保留对应全局对象状态()
    阴影 = f两套网格各最多10格的星光遮挡(最近点)
    如果 未命中: 颜色=f月面星空星云尘埃()
    否则: 可选窗口=f窗口细化(); 颜色=f按对象类型着色窗口金属地面熔岩与火焰()
    [6] 对需要腐蚀材质的表面，用12次纹理采样的三向差分凹凸扰动法线
    输出 = 1.5*(颜色 + f三维镜头光斑())
```

### 逻辑梳理

1. shader.json 有 Image 和 Buffer A；Buffer A 读取 musicstream 后无条件输出蓝色，但 Image 没有绑定该 Buffer，因此声音资源和蓝色占位都不参与画面。
2. Image 的 `iChannel0` 是建筑表面纹理，`iChannel2` 是窗口发光纹理，`iChannel3` 是重复噪声/地表纹理；没有上一帧依赖。
3. `trace` 把 A=0.13、B=0.41、C=0.47 三套交错格的边界合并成一个可变体素遍历，在每格解析比较楼面、墙、球顶和管柱，并顺路累加喷焰。
4. `traceBis` 独立遍历 G2=0.02 的粗格大穹顶；`traceGround` 则沿两频纹理高度场最多推进 127 次。主函数按距离选择三条链的最近命中。
5. 命中对象类型、尺度、窗口状态通过 `hitObj/hitScale/WINDOW/SIDEWIN` 全局变量传播；`hitScale` 在第一次 trace 后立即备份，后续大穹顶/地面胜出时再显式改对象类型。
6. 非地面表面可再检查最多 5 层窗格；材质分支分别处理小穹顶、管柱、大穹顶、普通墙面与地面，并叠窗口 glow、金属板、三向 bump、熔岩、火焰和距离尘雾。
7. 天空分支组合月亮、少量星、密集星云与地平线尘埃；最后无论命中与否都可叠 `lensflare3D`。所有计算都在当前帧解析完成。

### 关键算法

**1. 三组交错平面合并成单次 DDA。** 复用[网格遍历与单元内局部几何求交](../公共逻辑/网格遍历与单元内局部几何求交.md)。`voxInfo` 分别计算 `fract(xz*A/B/C)` 到三组格线的正反距离，逐轴取最小值得到当前可变体素中心和尺寸；`getNextPlan` 同样求三组下一边界参数并取最小。`trace` 每格只前进到最近边界，最多 127 格、最远 250；越出 `TOP_SURFACE=2.81`、解析命中或预算耗尽停止。`map` 在三套格的 floor 坐标上 hash 高度，并写全局 `hitScale` 供命中后调色。本例默认局部球/柱被格尺寸约束，没有显式检查解析交点是否早于当前 cell 的离开参数，扩大半径时会破坏首命中顺序。

**2. 每格解析候选而非 SDF 小步推进。** 细网格内楼面交距是 `dh/(-ray.y)`，墙面就是下一格边界，球顶用射线球二次根，管柱用 xz 圆柱二次根再检查顶部高度；四者直接取最近。只有 `t<150` 才检查球顶、`t<100` 才检查管柱。命中楼面时 `hitObj` 不改写，沿用初始 `SKY` 进入普通侧面分支，这是源码依赖默认全局值的约定。

**3. 纹理高度场的 127 步符号推进。** `mapGnd` 每次固定读取 `iChannel3` 两次，频率为 `GS` 与 `2*GS`。`traceGround` 初始以当前高度和平面斜率估计 t，随后最多 127 次令 `t+=dh`；`abs(dh)<0.003` 时再做 4 次 `mapGnd` 求法线。最坏是初始 1 次、循环 127 次、法线 4 次，共 132 次高度查询即 264 次纹理读取；向上射线立即返回。

**4. 窗口细化和全局副作用。** 主命中后仅当 `norm.y<0.99 && hitObj!=GND` 才调用 `traceWindow`。函数按对象类型选择窗格间距，最多 5 次 `checkWindow` 与解析盒交，并写 `SIDEWIN/WINDOW`；主着色随后依据这两个全局布尔决定显示发光窗还是金属表面。`shadow` 在此之前已经执行，且对天空未命中也会用 `pos+INFINI*ray` 调用两条 10 格遮挡遍历，结果在天空分支不用但计算顺序仍存在潜在 NaN/无效开销。

**5. 三条主遍历与两条阴影遍历的预算。** 每像素固定调用 `trace`、`traceBis`、`traceGround`，各最多 127 轮，最坏 381 个主遍历步；随后 `shadow` 对细网格与大穹顶各最多 10 格，首条命中会提前返回。窗口最多再 5 次解析检查。它们没有统一场函数，而是手动实现[异构求交模块的深度上界调度](../公共逻辑/异构求交模块的深度上界调度.md)的“候选深度比较”部分：先备份 `hitScale`，再按更近距离覆盖 `hitObj`。由于后两个模块没有消费前一模块的深度上界，它仍会支付三条完整主遍历预算。

**6. 固定 12 采样的三向纹理凹凸。** 复用[无UV表面的三向纹理投影与差分凹凸](../公共逻辑/无UV表面的三向纹理投影与差分凹凸.md)。`tex3D` 用锐化后的 `abs(n)` 权重在 yz/zx/xy 各采一次 `iChannel3`；`texBump` 对三个负轴偏移和中心各做一次完整三向查询，总计 12 次纹理采样，再去掉法线方向梯度。偏移 `e.x` 随 `t/iResolution.x/dot(-ray,n)` 放大以近似远景抗锯齿；掠射角分母接近零时会不稳定。

### 难点效果怎样形成

城市尺度来自两套互补空间组织：三组交错细格产生密度和尺寸不均的楼面、球顶、管柱，粗 G2 格放置远大穹顶；纹理高度地面、窗格细化和按距离尘雾把解析几何接到表面。月面、星云、红色熔岩、窗口 glow、喷焰与镜头光斑再把黑色体素轮廓组织成 Blade Runner 氛围。

具体删层验证：删除 `traceBis` 后，细网格建筑、管柱、地面、窗口、天空与熔岩仍完整，但每个粗格半径 25 的大穹顶消失，远景层次变单薄。把 `texBump` 替换为原解析法线会保留所有轮廓和材质颜色，同时省去每次 12 个纹理读取，但建筑腐蚀起伏和掠射高光细碎感明显下降。

## 其他信息

### 可复用技巧

- 用多套交错 voxel grid 表达远景城市和前哨结构，比单一规则网格更有空间层次。
- 将城市结构、远处天体、地面和窗格分成不同 trace 函数，便于单独调材质和距离限制。
- `stars`、`moonGlow`、`lava`、`lensflare3D`、`winGlow` 这类发光层能快速建立科幻氛围。
- musicstream stub 不参与 Image pass，复用时应聚焦 voxel traversal、窗口发光和星体/尘埃后处理。

### 局限

- 这条记录已完成源码主路径复核，仍需要补鼠标视角和远近景截图。
- 如果后续用于 shader 生成参考，应重点复用 voxel grid traversal、窗口发光和星体/尘埃后处理；musicstream 不是渲染依赖。
- 预览支持： musicstream 缺失不阻断静态画面学习；尾随点目录在 Windows 普通路径下不稳。

### 当前代码阅读

代码结构初判为 buffer + image，复杂度为 high。

主要技术归类为：lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；texture-sampling: texture / media sampling。

- GLSL 行数：867
- GLSL 字节数：26536
- 主要函数名：`Hsh`, `Hsh2`, `boxImpact`, `checkWindow`, `cylinderImpact`, `fewStars`, `flare`, `getCamPos`, `getNextPlan`, `getNextPlanBis`, `getRay`, `gndFactor`, `lava`, `lensflare3D`, `mainImage`, `map`, `mapGnd`, `metalPlate`, `moonGlow`, `shadTrace`, `shadTraceBis`, `shadow`, `sphereImpact`, `starGlow`, `stars`, `tex3D`, `texBump`, `trace`, `traceBis`, `traceGround`, `traceWindow`, `voxInfo`, `voxInfoBis`, `winGlow`

- bufferReads: 0
- textureSamples: 18
- loops: 6
- noiseMentions: 3
- raymarchMentions: 0
- sdfMentions: 3
- lightingMentions: 15
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/95b90082f799f48677b4f206d856ad572f1d178c676269eac6347631d4447258.jpg<br>2:texture /media/a/bd6464771e47eed832c5eb2cd85cdc0bfc697786b903bfd30f890f9d4fc36657.jpg<br>3:texture /media/a/92d7758c402f0927011ca8d0a7e40251439fba3a1dac26f5b8b62026323501aa.jpg | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:musicstream https://soundcloud.com/analogsweden/the-escape-moment-lost?in=jack-pittorino/sets/blade-runner-1 | 0:4dXGR8 |

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：星空、星云、行星与宇宙尺度、音频、鼠标、键盘与交互控制、纹理、Cubemap、视频与外部媒体、相机射线与解析几何求交。难度 5，定位：参考样本。

学习说明：

I've seen... 是一个 Blade Runner 氛围的外星前哨/体素城市场景。主要视觉都在 Image pass 中完成，技术线索包括 analytic ray tracing、三套交错体素网格、窗口/金属/地面材质、星空月面、lava emissive 和 lens flare。Buffer A 只是 musicstream stub，占位输出蓝色，不参与 Image pass。

学习要点：
- 多套交错 voxel grid 和可变尺寸体素能组织远景城市、前哨结构和大尺度剪影。
- `trace/traceBis/traceGround/traceWindow` 分离城市结构、远处天体、地面和窗格，便于分别调材质与距离限制。
- `stars/moonGlow/lava/lensflare3D/winGlow` 等发光层负责 Blade Runner 氛围，不应和主体 voxel traversal 混读。
- Buffer A 的 musicstream stub 不参与 Image pass，学习时应聚焦 analytic tracing、窗口发光和星体/尘埃后处理。

练习方向：
- 先关闭 stars、lens flare、moonGlow 和 lava，只输出多套 voxel grid 的命中距离、材质和 cell id；先把城市/前哨结构读清楚。
- 分别调试 `trace`、`traceBis`、`traceGround`、`traceWindow` 四条路径，确认城市结构、远处天体、地面和窗口如何分层；每条路径都应有独立距离限制和材质调试色。
- 给窗口 glow、lava emissive、stars/moon、lens flare 各做独立开关，观察 Blade Runner 氛围来自哪些发光层；空间结构和气氛后期要分开讲。
- 对三套交错 voxel grid 做对照：只开一套、开两套、全开，记录可变尺寸体素如何组织远景城市、剪影和大 dome。
- 比较鼠标默认相机与自动相机，记录城市尺度、地面剪影和月面位置如何影响构图；这类大场景 shader 的镜头语义很重要。
- 把 Buffer A musicstream stub 从学习图里标成非核心路径，避免误判为音频可视化；Image pass 没读取它，不能把标题氛围当成音频响应。
- 标注三张本地 texture 输入和 Windows 尾随点目录名问题，作为抓取器/本地路径清洗的工程注意项；资源缺失会影响纹理细节但不改变核心分类。
- 文档中归为 analytic tracing + voxel outpost + cinematic emissive layers，不是常规多 pass feedback 或真实音频案例。

### 学习拆解与前端展示补充

- 学习入口应是“大型科幻场景的模块化组织”。这篇的价值不在某一个公式，而在多套 voxel grid、地面、窗口、远处天体、熔岩发光、星空和 lens flare 如何组合成完整电影感画面。
- 前端应提供结构层开关：voxel grid A、voxel grid B、ground、window glow、lava、stars/moon、lens flare、texture detail。逐层开启时，用户能看到城市空间先成立，再由发光层和镜头层强化氛围。
- 体素调试图建议包括 cell id、grid id、命中距离、材质 id、window mask、lava mask 和 shadow trace。大型场景如果只看最终图，很难理解 `trace/traceBis/traceGround/traceWindow` 分工。
- 资源状态要明确：musicstream stub 不参与 Image pass，缺音频不影响主要视觉；三张本地 texture 影响细节和材质。前端可把它标成“视觉主体完整，音频输入非核心”。
- 前端展示建议：详情页做“电影场景分层板”，左侧是最终画面，右侧按 geometry、material、emissive、atmosphere/post 四组显示开关；点击任一层时跳到对应函数名和调试色预览。

### 二次复查记录

- 复查日期：2026-07-03
- 复查结论：这是 Blade Runner 氛围的太空/外星前哨 raytracing 场景，主要实现都在 Image pass；Buffer A 只挂了 musicstream stub 并输出蓝色占位，不是核心反馈链路，也没有被 Image 消费。
- 核心路径：Image pass 通过 `voxInfo()`、`voxInfoBis()` 生成三组相交网格与变尺寸 voxel，`trace()`、`traceBis()`、`traceGround()`、`traceWindow()` 分别处理体素结构、远处球体/天体、地面和窗格；`stars()`、`fewStars()`、`starGlow()`、`lensflare3D()` 与 `lava()` 负责星空、镜头光斑和地表发光细节。
- 预览缺口：资源缺口 主要来自 SoundCloud musicstream；当前主视觉使用本地纹理通道和程序 tracing，音乐缺失不应阻止静态画面学习。另一个工程注意点是本地 raw 目录名来自标题 `I've seen...`，尾部点在 Windows shell 下不稳，抓取器已修正后续目录清洗规则。
- 可复用价值：适合作为“程序体素城市/前哨 + 星体背景 + 强氛围后处理”的参考。AI 生成相似场景时可复用 voxel 网格划分、窗口检查、星光方向、lava emissive 和 lens flare 层，而不是只描述“太空城市”。

### 质量审计记录

- 审计日期：2026-07-08
- 审计结论：这条应作为程序体素前哨/科幻城市氛围案例进入教学手册，而不是 audio 或常规 多 pass 反馈 案例。缩略图显示低太阳/月面、黑色地表、红色熔岩裂缝和远处建筑剪影，视觉重点是空间布局与气氛。
- 技术定位：Image pass 用 `voxInfo()` / `voxInfoBis()` 在多套网格中生成可变尺寸体素与大 dome，用 `trace()`、`traceBis()`、`traceGround()`、`traceWindow()` 分离城市结构、球体、地面和窗格；`stars()`、`moonGlow()`、`lava()`、`lensflare3D()` 和 `winGlow()` 负责背景与发光层。
- 运行依赖判断：Image pass 依赖三张本地 texture；Buffer A 的 musicstream stub 没有被 Image 读取。没有模型资源；尾随点目录需要用扩展路径或清洗后的目录名访问。
- 学习拆解建议：先关闭天空/镜头光斑只看体素网格命中，再单独打开 window glow、lava emissive、moon/stars 和 lens flare；再比较鼠标默认相机与自动相机的城市尺度感。
