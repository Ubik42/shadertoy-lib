# cables2

```yaml
id: wlKXWc
name: cables2
author: yuntaRobo
source_url: https://www.shadertoy.com/view/wlKXWc
local_folder: assets/love-top-1000/000114-wlKXWc-cables2
thumbnail: assets/love-top-1000/000114-wlKXWc-cables2/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_polar_cable_bundle_sphere_reaction_deep
```

## 简介

cables2 是一个极坐标多股线束 raymarch。它在距离场中循环枚举 50 根围绕环形分布的细 cable，用最小距离得到线束表面，并用 moving reaction sphere 对局部空间做指数衰减拉动；命中后根据 cable id 生成蓝、白、棕条带色。它的学习价值在于展示复杂线束可以用“极坐标截面 + 多管最小距离”快速生成。

## 视觉理解

画面是一个扭成环状的多股电缆/线束，深蓝色内层和棕黑色外层相互缠绕，左上有一个白色小球像在挤压或牵引线束。背景是简单灰黑渐变。整体像一个 SDF cable bundle 小练习。

这个案例适合学习“用极坐标枚举多根 cable，而不是逐根建模”。它没有复杂光照和法线，重点在距离场里如何生成很多沿环形分布的细管，并用一个移动小球做局部反应形变。

原始标签包括：raymarching, torus, sphere, cables。

原始描述线索：Sphere and cables.

## 代码理解与教学拆解

### 当前代码阅读

这是 single image pass，无外部纹理。核心 `de(p)` 返回 `vec2(distance, cableId)`，距离用于 marching，id 用于命中后的条纹配色。

- GLSL 行数：101
- GLSL 字节数：2468
- 主要函数名：`de`, `mainImage`, `rotate2D`, `trace`
- 关键技术：raymarching、polar cable repetition、many-tube minimum distance、moving reaction sphere、id-based coloring、depth attenuation

### 反应形变

`de` 先把空间旋转并平移，然后定义一个移动点：

- `reaction = vec3(cos(iTime),0,sin(iTime))*3.0`

位置会被向这个点拉动：

- `p += exp(-length(reaction-p)) * normalize(reaction-p)`

距离 reaction 越近，拉动越明显。缩略图中的白球附近线束被挤压/牵引的感觉来自这个局部空间形变，而不是真实物理碰撞。

### 多根 cable 的极坐标枚举

代码把 xz 平面转成极角：

- `r = atan(p.z, p.x) * 3.0`

然后循环 50 次。每次把 `r` 往前推进一点，并用黄金比例相关的 `sin(i*1.618*TAU)` 给每根线一个半径偏移 `s`。每根 cable 的局部截面距离是：

- `q = vec2(length(p.xz) + cos(r)*s - 3.0, p.y + sin(r)*s)`
- `dd = length(q) - 0.035`

这相当于在一个半径约 3 的环周围布置 50 根细管，管的横截面位置随 i 和时间轻微变化。取所有 `dd` 的最小值，就得到多股线束的距离场。

### 运动球

除了 cable，`de` 还加入一个小球：

- `length(p - reaction) - 0.1`

如果小球距离更近，则 id 设为 0。它既参与几何，又是 reaction 形变的视觉锚点。

### 追踪和颜色

`trace` 最多 128 次，每步用 `o.x *= 0.6` 保守推进。命中后颜色不通过 normal 光照计算，而是根据 `fract(o.y*1.618)` 混出蓝色、白色和棕色条带，并用 `exp(-(1.0-i)*15.0)` 做深度/步数衰减。

未命中时，背景按 `ray.dir.y^2` 在黑白之间渐变。

### 教学拆解

1. 把 xz 平面转成环形/极坐标语义。
2. 循环枚举多根 cable 的截面位置。
3. 用 `min` 取所有细管的最近距离。
4. 记录最近管的 id，用于配色。
5. 加一个 moving sphere 作为交互/反应形变源。
6. 用保守 raymarch 和深度衰减完成画面。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：空间重复、镜像、折叠与分形距离估计、法线、阴影、AO 与基础光照。难度 2，定位：案例样本。

学习说明：

cables2 是一个极坐标多股线束 raymarch。它在距离场中循环枚举 50 根围绕环形分布的细 cable，用最小距离得到线束表面，并用 moving reaction sphere 对局部空间做指数衰减拉动；命中后根据 cable id 生成蓝、白、棕条带色。它的学习价值在于展示复杂线束可以用“极坐标截面 + 多管最小距离”快速生成。

学习要点：
- 这篇的核心是“极坐标截面枚举 + 最近距离选择”：循环 50 次生成不同 cable 截面位置，再取最小距离形成线束表面。
- `atan(p.z,p.x)` 把 xz 平面转成环向语义，`sin(i*1.618*TAU)` 用黄金比例相位避免每根线过于规律。
- `de` 返回 `vec2(distance, cableId)`，命中后用最近 cable id 做蓝、白、棕条纹配色。
- moving reaction sphere 通过 `exp(-length(reaction-p))` 对局部空间做软拉扯，它是视觉形变，不是碰撞或线缆物理约束。
- 没有 normal lighting 时，id 色、深度衰减和球体锚点仍能读出多股线束结构，说明材质系统可以很轻。

练习方向：
- 第一阶段把 cable 数量降到 5。输出截面坐标、最近 cable id、最近距离和第二近距离，确认极坐标截面枚举与最小距离选择如何从多个圆截面形成一束线缆。
- 第二阶段恢复 50 根线并观察分布。用 `atan(p.z, p.x)` 建立环向语义，画出每根 cable 在截面上的位置；把黄金比例相位、等间距相位、随机相位和手调相位并排比较，理解“看起来杂乱但仍可控”的相位设计。
- 第三阶段保持 `vec2(distance, id)` 接口做形态变体。把截面分布改成网格、螺旋、分层圆环、偏心管束，主 raymarch 不变；学习重点是多对象距离场里，返回最近 id 能让几何和材质绑定。
- 第四阶段单独练习 id 材质。用最近 cable id 做蓝、白、棕条纹、周期色带或编号调试色，再比较“只有灰色几何”和“id 配色”下线束可读性的差异。
- 第五阶段加入 moving reaction sphere。用 `exp(-length(reaction - p))` 对局部空间做软拉扯，分屏显示形变前、形变后和位移强度；明确它是空间变形视觉效果，不是线缆碰撞、约束求解或真实弹性模拟。
- 第六阶段增加轻量光照。添加法线估计、AO、边缘高光或深度衰减，再与原始 id 色版本比较；判断在这种细线束场景里，结构可读性更多来自 id 色、遮挡密度还是真实光照。
- 第七阶段做性能表。测试 5、25、50、100 根 cable 的 map 循环成本、step count 和帧率，记录多对象最近距离枚举的扩展边界；再尝试用分层包围或截面裁剪减少不必要枚举。
- 最后把它抽象成“多管线束 SDF 模板”：截面生成、最近距离/id、空间扰动、id 材质四个模块分开，后续可以迁移到管束、神经束、发光纤维和装饰电缆。

## 其他信息

### 可复用技巧

- 多股线束可以先做截面分布，再沿环形空间展开。
- 距离场返回 id 能在没有材质系统时实现条纹配色。
- 局部空间形变可用 `exp(-distance)` 做软影响半径。
- 线束类 shader 不一定需要真实光照，id 色和深度衰减也能读出结构。

### 局限

- 线束不是可控拓扑建模，更多是环形分布的视觉近似。
- 没有 normal lighting，材质体积感主要靠颜色和深度衰减。
- reaction 是空间形变，不是物理约束或碰撞解算。
- 50 根 cable 每次 map 都循环，增加数量会直接推高成本。

### 二次复查记录

### 学习定位

这个案例适合放在“多股线缆与距离场材质 ID”。它用很少的代码做出大量线缆聚束效果，重点是截面分布、最近距离选择和 id 配色，而不是真实 cable mesh。

### 源码确认

`de` 先旋转空间，再定义随时间移动的 `reaction` 球。`p += exp(-length(reaction - p)) * normalize(reaction - p)` 是局部软形变，不是物理碰撞。随后用 `atan(p.z, p.x)` 得到极向语义，在 50 次循环中按黄金比例相位生成不同 cable 半径/位置，记录最小距离和 id。`trace` 命中后用 `fract(o.y * 1.618)` 生成蓝、白、棕条带。

### 和相邻案例的区别

和根系/触手类 shader 相比，它的结构更像工程线束，主要沿截面枚举而不是噪声生长；和真实模拟线缆相比，它没有张力、弯曲约束或碰撞，只是距离场视觉近似。reaction sphere 提供的是“被影响区域”的感觉，不代表可交互物理。

### 学习建议

先把循环数量降到 5，查看每根 cable 的 id 色，再逐步增加到 50。练习时可以把极坐标分布替换成网格或螺旋分布，保留“距离 + id”返回形式，这样能快速生成不同类型的线束、管束或神经纤维。

### 质量审计记录

- 分类确认：保持在 `geometry.sdf-primitives-composition` 下合理，教学书里应细分为“多管/线束距离场 + id 材质”。它不是物理线缆模拟。
- 技术可信度：现有分析正确指出极坐标枚举 50 根 cable、moving reaction sphere 的指数软形变、距离返回 id 和非真实光照。需要继续标清 reaction 是空间变形效果，不是碰撞约束。
- 学习价值：适合教“很多细物体不一定逐根建 mesh”。通过循环枚举截面、取最小距离、记录最近 id，读者可以快速迁移到管束、纤维束、神经束和装饰线条。
- 对照关系：可和路径参数化螺旋、oldschool tube、触手/根系类 shader 对照。它的重点是多对象最近距离与材质 id，而不是单根曲线的精确控制。
