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
