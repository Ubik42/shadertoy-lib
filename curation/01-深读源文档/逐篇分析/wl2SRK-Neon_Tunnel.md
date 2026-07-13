# Neon Tunnel

```yaml
id: wl2SRK
name: Neon Tunnel
author: holtsetio
source_url: https://www.shadertoy.com/view/wl2SRK
local_folder: assets/love-top-1000/000122-wl2SRK-Neon_Tunnel
thumbnail: assets/love-top-1000/000122-wl2SRK-Neon_Tunnel/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_sdf_neon_tunnel_glow_accumulation_deep
```

## 简介

Neon Tunnel 是一个以 SDF 路径和 glow accumulation 为核心的霓虹隧道 shader。它用同一条 displacement 曲线驱动相机、管线、圆环和周期立方体；raymarch 过程中不断调用 SDF，并把接近发光盒子的距离转成全局 glow 累积。它展示了能量通道类效果可以少做表面光照，多做路径、重复和近场发光积分。

## 视觉理解

画面是一个绿色霓虹隧道/能量通道：中心有强烈发光立方体或光核，周围是弯曲的管线、圆环和横向能量束，整体在黑暗中靠绿色 glow 读形。它不像 Oldschool Tube 那样靠墙面材质，而是靠 SDF 物体的近距离采样累积发光。

这个案例适合学习“raymarch 过程中的 glow accumulation”。即使没有复杂表面着色，只要在 marching 中把接近物体的距离累加为发光，也能得到能量通道。

原始标签包括：raymarching, tunnel, neon。

原始描述线索：Quick and dirty sketch for a project at work which never got the green lights.

## 代码理解与教学拆解

### 当前代码阅读

这是 single image pass，依赖 1 张纹理作为颜色查表/调色输入。源码自称 quick prototype，结构直接但有全局状态副作用。

- GLSL 行数：143
- GLSL 字节数：3814
- 主要函数名：`displacement`, `sdBox`, `sdTube`, `sdTube2`, `sdTorus`, `opSmoothUnion`, `map`, `intersect`, `mainImage`
- 关键技术：SDF tube/torus/box、周期重复、路径 displacement、smooth union、glow accumulation、相机沿路径飞行

### 路径 displacement

`displacement(p)` 根据 z 位置生成一个周期性 xy 偏移，包含正弦和余弦，并随 `PHASE` 动画。相机 origin、target 以及各种 SDF 物体都会使用这个位移，所以整条通道沿同一条弯曲路径运动。

这比直接在直线 z 轴上摆物体更自然：隧道、圆环、立方体和相机共享一条“轨道”。

### SDF 组件

`map(pos)` 组合了几类形体：

- `sdTube`：主通道管线。
- `sdTorus`：沿 z 周期重复的圆环。
- `sdTube2`：额外三条细管，形成三叉光线。
- `sdBox`：沿 z 周期重复的小立方体，旋转并从纹理读取颜色。

前三类用 smooth union 软连接，最后再和小立方体取 min。画面中心亮块和周围环线都来自这些 SDF 组件。

### glow accumulation

`sdBox` 会根据当前位置到盒子的距离计算 `lastglow`，并把它加到全局 `glow`。`intersect` 在 marching 中不断调用 `map`，因此即使射线没有真正命中物体，只要经过盒子附近，glow 也会累积。

这就是画面霓虹感的核心：它不是命中表面后做光照，而是在行进过程中对“靠近发光体”积分。

### 相机和周期

`PHASE` 把时间归一化到一段 30 秒的循环，origin 沿 z 方向前进 `PHASE * DISTANCEPERPHASE`。target 在前方一点，并一起套用 displacement。这样相机会顺着弯曲轨道看向前方，形成隧道飞行。

最终 fragment color 直接输出累积的 `glow`，没有传统 diffuse/specular。它是非常 VFX 化的写法。

### 教学拆解

1. 先定义一条 z 方向路径 displacement。
2. 让相机、管道和重复物体都共享这条路径。
3. 用 tube、torus、box 等简单 SDF 构成通道骨架。
4. 用 smooth union 软连接管线和环形结构。
5. 在 SDF 评估时把靠近发光体的贡献累积到全局 glow。
6. 最终直接输出 glow，形成霓虹能量视觉。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：火焰、极光、闪电、等离子与能量线、纹理、Cubemap、视频与外部媒体、Bloom、景深、运动模糊、色调映射与风格化后期。难度 2，定位：案例样本。

学习说明：

Neon Tunnel 是一个以 SDF 路径和 glow accumulation 为核心的霓虹隧道 shader。它用同一条 displacement 曲线驱动相机、管线、圆环和周期立方体；raymarch 过程中不断调用 SDF，并把接近发光盒子的距离转成全局 glow 累积。它展示了能量通道类效果可以少做表面光照，多做路径、重复和近场发光积分。

学习要点：
- `displacement(z)` 是通道骨架：相机、tube、torus、box 都共用这条路径，镜头运动和几何弯曲才不会脱节。
- SDF 组件只负责通道结构，真正霓虹感来自 raymarch 过程中对发光盒子附近距离的 `glow` 累积。
- 周期 torus、细管和小 box 提供节奏点，重复结构沿路径出现时会强化高速穿行感。
- 当前实现用全局 `glow/lastglow/cubeColor` 副作用传递 emission，适合快速原型，但工程化时应改成显式返回距离和发光。
- 纹理在这里更像颜色查表和节奏变化来源，不是传统物体表面贴图。

练习方向：
- 第一阶段只做“路径一致性”。写一条 `displacement(z)`，让相机 origin、target、中心 tube、周期 torus 和发光 box 都从同一条位移曲线取偏移；先关闭颜色和 glow，只用灰色距离场验证镜头飞行时几何不会相对相机漂移。
- 第二阶段搭出最小通道骨架。用一个圆管 SDF 作为主隧道，再沿 z 轴重复 torus 做节奏环，最后插入周期小 box 作为霓虹节点；分别显示 tube、torus、box 的距离贡献，确认每一种结构在画面中承担的是“通道边界”“速度刻度”还是“发光源”。
- 第三阶段练习重复空间的读法。把 `mod` 周期、路径弯曲幅度、相机速度分开做成参数，录制慢速、快速、强弯曲三组画面；学习重点是判断速度感到底来自镜头推进、前方结构密度，还是近处高亮物体快速掠过。
- 第四阶段实现近场发光积分。在 raymarch 每一步根据发光 box 的距离累积 `glow += color / (d*d + bias)` 或类似衰减，再和“只有命中表面才发光”的版本对比；观察霓虹隧道的空气感主要来自沿射线经过亮源附近时的能量积累，而不是复杂 BRDF。
- 第五阶段把快速原型改成显式数据流。把全局 `glow/lastglow/cubeColor` 副作用重构为 `map` 返回 `distance + materialId + emission`，raymarch loop 只负责推进和累积；这样后续要加 bloom、材质筛选或调试视图时不会被全局状态缠住。
- 第六阶段做调试视图。增加 distance step count、emission contribution、nearest emissive id、路径曲率四种显示模式，用来定位画面过曝、节奏太碎、或者 tunnel 和相机路径不同步的问题。
- 最后做一次风格变体练习：只改颜色查表、周期间距、box 尺寸、路径弯曲和后处理，不改核心 SDF 结构，分别得到赛博蓝、警报红、冷白实验室三种版本；总结哪些参数改变“主题气质”，哪些参数改变“空间可读性”。

## 其他信息

### 可复用技巧

- 隧道飞行中，相机和场景共用路径函数能保持运动一致。
- 发光 VFX 不一定要命中表面，raymarch 近场累积也很有效。
- 周期重复小物体能给通道提供速度感和节奏点。
- 纹理可以作为颜色查表，不一定是传统贴图。
- 快速原型里可以用全局 glow 状态，但正式工程应改成显式返回。

### 局限

- `glow`、`lastglow`、`cubeColor` 是全局副作用，代码可控性较差。
- 没有真实表面着色、遮挡或体积散射，视觉主要靠发光堆叠。
- 依赖纹理查表决定盒子颜色，换资源会改变节奏和色彩。
- 作为 prototype 很直接，作为可扩展系统需要重构 `map` 的返回信息。

### 二次复查记录

### 学习定位

这个案例适合放在“发光隧道与能量通道 VFX”。它不是材质/光照完整的场景，而是一个用路径、一组简单 SDF 和 raymarch 近场累积做出来的高能视觉原型。

### 源码确认

源码用 `PHASELENGTH`、`DISTANCEPERPHASE` 和 `displacement` 定义随 z 推进的路径。`sdTube`、`sdTube2`、`sdTorus`、`sdBox` 都使用同一条 displacement，因此管道、圆环、盒子和相机保持一致运动。`map` 中通过 `opSmoothUnion` 合并结构，同时 `sdBox` 更新全局 `cubeColor`、`lastglow` 和 `glow`；`intersect` 推进时不断累积这些近场贡献，最终 `mainImage` 直接输出 glow。

### 和相邻案例的区别

和 Flying into digital tunnel 相比，它更依赖全局 glow 积分和能量色块，不强调可读的线框数据结构；和真实体积光相比，它没有散射方程，发光完全是距离场副作用累积。它适合快速做 VFX 方向探索，不适合直接作为可维护渲染架构。

### 学习建议

读源码时先把 `glow += lastglow` 的副作用标出来，理解哪些 SDF 调用会改变最终颜色。重构练习可以把 `map` 改成返回 `vec4(distance, emission.rgb)`，减少全局状态；再尝试替换 `displacement`，观察路径函数如何同时改变相机和通道形态。

### 质量审计记录

- 分类确认：应放在 SDF 场景/VFX 发光隧道章节。它的核心不是表面材质，而是路径共享、周期结构和 raymarch 过程中的近场发光累积。
- 技术可信度：现有分析准确说明了 displacement 路径、tube/torus/box 组合、smooth union、全局 glow 副作用和相机飞行。需要在手册中明确该结构是 prototype 风格，工程化应改成显式返回 emission。
- 学习价值：适合讲“能量感可以来自距离场积分”。学习者可以先不做复杂光照，只用 SDF 近场距离、重复节奏和颜色查表建立霓虹通道。
- 对照关系：可与数字隧道、线框数据通道、真实体积光和普通 SDF 房间对照；本例代表快速 VFX 原型路线。
