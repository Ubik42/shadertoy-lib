# Rolling hills

```yaml
id: Xsf3zX
name: Rolling hills
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/Xsf3zX
local_folder: assets/love-top-1000/000199-Xsf3zX-Rolling_hills
render_sample: artifacts/render-samples/Xsf3zX-Rolling_hills.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa_3
```

## 简介

一个低机位草坡 raymarch 场景。它先用噪声高度场追踪起伏丘陵，再在命中点附近沿视线二次步进草状距离场，用 Voronoi 草尖、风动噪声和基于距离的 Circle of Confusion 做出大片柔软草地和远处雾化山丘。

## 视觉理解

截图是低机位的绿色草坡，远处山丘起伏，天空发白，右上角有强烈太阳光晕。草不是一张平面贴图，近景能看到许多细碎草尖和局部模糊，画面有电影裁切黑边。

## 代码理解与教学拆解

### 当前代码阅读

代码声明为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。它先用 `Terrain` 的多层 2D noise 构造大尺度丘陵高度，`Scene` 对高度场做 ray march，命中后用二分细分提高地面交点精度。

草的关键在 `GrassBlades`。地形命中后并不直接上色，而是沿当前视线进入一个更细的草状距离场 `DE`，循环 15 步积累 grass alpha。`DE` 结合 Voronoi、噪声和风动 sin 偏移，产生白色草尖和绿色叶片密度；`CircleOfConfusion` 根据距离给出采样半径，让远处草自然变成模糊块。最后有天空雾、阳光 glare、gamma、饱和度和暗角。

### 教学拆解建议

- 标签建议：CC BY-NC-SA、地形高度场、草叶体积、Voronoi 草尖、Circle of Confusion、电影后期。
- 教学中应把 Terrain trace 与 GrassBlades trace 明确分层。
- 可与海面高度场、森林 impostor、粒子草和 shell grass 技术对比。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景。辅助关联：高度场追踪：海面、地形与单值表面、云、雾、烟与体积积分。难度 4，定位：核心样本。

学习说明：

一个低机位草坡 raymarch 场景。它先用噪声高度场追踪起伏丘陵，再在命中点附近沿视线二次步进草状距离场，用 Voronoi 草尖、风动噪声和基于距离的 Circle of Confusion 做出大片柔软草地和远处雾化山丘。

学习要点：
- 这篇的预算策略是“两级细节”：先用高度场 raymarch 找丘陵交点，再只在地面附近追加草叶体积 marching。
- `Terrain/Scene/BinarySubdivision` 负责大尺度地形轮廓和精确交点，草不应参与远距离地形求交，否则成本会失控。
- `GrassBlades/DE` 把 Voronoi 草尖、噪声高度和风动偏移混入局部密度场，近处才出现细碎草叶。
- `CircleOfConfusion` 根据距离扩大采样半径，让高频草远处自然退化为模糊色块，比硬画每根草更稳定。
- 雾、太阳 glare、电影黑边和后期调色不是装饰，它们把低机位草坡组织成完整镜头，并遮住远处草细节不足。

练习方向：
- 第一阶段先只做丘陵高度场。实现 `Terrain/Scene/BinarySubdivision` 的地面求交，只渲染绿色丘陵、天空和地平线，输出步数和命中误差；确认远景不会抖动、穿透或在低机位出现锯齿。
- 第二阶段明确“两级细节”预算。命中地面后再追加 10-15 步局部草叶 marching，并和“地形直接上色”的版本对比近景信息量、远景稳定性和成本；让学习者看懂草不参与远距离主求交的原因。
- 第三阶段拆 `GrassBlades/DE`。用 Voronoi 或 hash seed 生成草尖位置，再叠加噪声高度和风动正弦偏移；分别输出草密度、草高、风偏移和最终局部距离场，观察草叶方向感来自哪里。
- 第四阶段加入距离感知过滤。实现 `CircleOfConfusion` 式采样半径，让高频草远处退化成稳定模糊块；专门测试远处草闪烁、aliasing、密集线条过载和镜头高度变化后的参数范围。
- 第五阶段做近景/远景镜头对照。固定地形和草参数，分别放低机位、半高机位和远眺机位，观察草 marching 只在近处有效时画面是否仍然可信。
- 第六阶段补镜头包装。逐项加入雾、太阳 glare、暗角、宽银幕裁切和后期调色，记录这些层如何遮住远处草细节不足，并把算法 demo 推成完整自然镜头。
- 第七阶段迁移到其他自然表面。把近景高频结构从草换成沙纹、小石、浪花或苔藓，但保持“大尺度地形先求交，只有相机附近追加细节”的原则。
- 最后写一张预算表：主地形步数、草局部步数、草密度、CoC 半径、后期雾化分别影响什么；这篇适合作为自然场景分层预算的入口案例。

## 其他信息

### 可复用技巧

- 大地形和细草可以分两阶段：先找高度场交点，再局部进入细密草场。
- 对草这种高频结构，按距离增加模糊半径比硬采样更稳定。
- 电影黑边和强镜头光晕会显著增强简单地形的成片感。

### 局限

- 许可证是 CC BY-NC-SA 3.0，不能当作自由商用素材。
- 草场依赖很多经验参数，换比例或镜头后需要重调。

### 二次复查记录

这条应作为“高度场地形 + 局部草叶体积”的自然场景案例。它先用 `Terrain` 的三层 2D noise 生成大尺度丘陵，`Scene` 用高度差 `p.y - Terrain(p.xz)` 前进，并在命中后用二分细分获得更准交点。这个阶段只负责地形轮廓，不直接解决草的高频细节。

草是第二阶段。`TerrainColour` 在命中地面后调用 `GrassBlades(pos, dir, mat, dis)`，沿视线进入 `DE` 定义的草密度场再走 15 步。`DE` 把地形基准高度、噪声高度、Voronoi 草尖和风动 sin 偏移混合起来，返回距离、绿色叶片密度和白色草尖 seed。`CircleOfConfusion` 根据距离扩展采样半径，使远处草由细线自然退化成模糊块。

教学中重点是“两级细节预算”：大地形用较稳定的高度场 raymarch，草叶只在已命中地面附近追加局部 marching。再叠加雾、太阳 glare、电影黑边和后期调色，简单丘陵就能变成有镜头感的草坡。

### 质量审计记录

审计结论：这篇应归入 heightfield terrain plus local grass volume / distance-aware grass filtering / CC BY-NC-SA cinematic landscape。它不是大规模真实植被系统，而是把丘陵高度场和局部草叶 marching 分开预算的自然场景案例。

教学手册中建议按两级细节讲：`Terrain` 用三层 2D noise 生成大尺度起伏，`Scene` 按 `p.y - Terrain(p.xz)` 前进，并在命中后用 `BinarySubdivision` 细化地面交点；命中后 `TerrainColour` 再调用 `GrassBlades`，沿视线在 `DE` 定义的草密度场中最多走 15 步。`DE` 混合地形基准高度、噪声高度、Voronoi 草尖和风动 sine 偏移，`CircleOfConfusion` 随距离扩大采样半径，让远处草由细碎线条退化成稳定模糊块。最后用雾、太阳 glare、电影裁切和后期调色完成镜头感。

质量边界：源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。草叶依赖大量经验参数和固定低机位视角；学习书中应把它作为“地形先命中、草只局部细化”的预算策略，而不是通用草地渲染方案。
