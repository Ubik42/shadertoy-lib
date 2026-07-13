# Stateless Fight

```yaml
id: tslGz7
name: Stateless Fight
author: iq
source_url: https://www.shadertoy.com/view/tslGz7
local_folder: assets/love-top-1000/000123-tslGz7-Stateless_Fight
thumbnail: assets/love-top-1000/000123-tslGz7-Stateless_Fight/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_stateless_sphere_collision_motionblur_deep
```

## 简介

Stateless Fight 是一个无历史状态的多球碰撞渲染案例。它每帧用 hash 和时间公式生成 40 个球，在 Buffer A 中即时做 3 轮 pairwise repulsion，并保存当前/前一时刻位置；Image pass 读取这个球表，用解析 ray/sphere 求交渲染条纹球，通过随机时间插值做 motion blur，并用解析球遮蔽和手算导数过滤条纹。它的学习价值在于展示“看起来像模拟”的画面也可以由纯函数式帧内求解完成。

## 视觉理解

画面是一群橙色、奶白色的条纹球互相挤压漂浮，近景球体巨大，背景球体层层遮挡。球面有清晰的纬线纹理，接触处有遮蔽，整体带轻微运动模糊和暗角。

这个案例不应归为普通后处理。它的核心是“无历史状态的解析球碰撞”：每帧先用确定性公式生成 40 个球，再在 Buffer A 中做若干次重叠分离，Image pass 用解析球求交渲染，并通过当前/前一时刻的球位置插值实现 motion blur。

原始标签包括：3d, collision, spheres。

原始描述线索：No simulation or history used, all instant and pure procedural. It's really a remix of Repelling, but doing the collisions in their own pass and adding motion blur.

## 代码理解与教学拆解

### 当前代码阅读

这是 buffer + image 结构。`common.glsl` 定义球数量和 hash；`buffer_a.glsl` 计算当前帧与前一时间采样的球位置；`image.glsl` 读取 Buffer A，做解析 ray/sphere intersection、条纹纹理、遮蔽和 AA/motion blur。

- GLSL 行数：287
- GLSL 字节数：7778
- 主要函数名：`getSphere`, `hash1`, `hash3`, `linesTextureGradBox`, `occlusion`, `sphIntersect`, `sphNormal`, `sphOcclusion`, `trace`
- 关键技术：stateless procedural animation、pairwise sphere repulsion、buffer as computed table、analytic sphere intersection、manual ray differentials、filterable line texture、sphere occlusion、stochastic motion blur

### 为什么叫 Stateless

Buffer A 没有读取上一帧。它只根据 `iTime` 和球 id 重新计算一组球：

- 位置由 `cos(2π*hash3(id) + speed*time)` 决定。
- 半径随 id 的五次方分布，从小球到大球。
- y=0 行写当前时间，y=1 行写稍早的时间。

随后执行 3 次 pairwise repulsion。所有球两两检查，如果距离小于半径和，就把两个球沿连线各推开一半。这样每帧都是“从公式生成 + 即时解重叠”，没有历史积分、速度状态或持久 simulation buffer。

### Buffer A 的数据表用途

Buffer A 的前两行就是一个小型 GPU 数据表：

- `texelFetch(iChannel1, ivec2(id,0),0)`：当前球。
- `texelFetch(iChannel1, ivec2(id,1),0)`：前一时间球。

Image pass 的 `getSphere(id, mb)` 会在两行之间插值。`mb` 是每个 subpixel 随机出的 motion blur 时间，所以运动模糊来自“随机时间采样”，不是后处理拖影。

### 解析球渲染

Image pass 没有 raymarch。它对 40 个球逐个做解析 ray/sphere intersection，取最近命中。命中后：

- `sphNormal(pos, obj)` 得到法线。
- `sphOcclusion` 累乘所有球对当前点的遮蔽。
- 球颜色由 id 的余弦调色板生成。

解析相交比 SDF marching 更适合这种纯球体场景：准确、快、容易做 motion blur。

### 条纹抗锯齿

球面条纹使用 `linesTextureGradBox`。为了让线条可过滤，代码手算 ray differentials：

- `rdx/rdy` 是相邻像素 ray。
- `dpdx/dpdy` 估计命中点变化。
- `dudx/dudy` 传给条纹函数控制过滤宽度。

这是本 shader 很值得学习的一点：程序线条如果不考虑导数，会在近景大球上 aliasing 很重。

### 教学拆解

1. 用确定性 hash 生成可重复的球初始轨迹。
2. 在 buffer 中把球数据写成 texel 表，而不是画颜色图。
3. 做少量 pairwise overlap resolve，得到无穿插球群。
4. 用两行 buffer 存当前/过去时间，支持 motion blur 采样。
5. 在 Image pass 中对每个球做解析相交，取最近命中。
6. 用解析 occlusion 和 filterable line texture 提升材质可读性。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 相机射线与解析几何求交。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、法线、阴影、AO 与基础光照。难度 3，定位：核心样本。

学习说明：

Stateless Fight 是一个无历史状态的多球碰撞渲染案例。它每帧用 hash 和时间公式生成 40 个球，在 Buffer A 中即时做 3 轮 pairwise repulsion，并保存当前/前一时刻位置；Image pass 读取这个球表，用解析 ray/sphere 求交渲染条纹球，通过随机时间插值做 motion blur，并用解析球遮蔽和手算导数过滤条纹。它的学习价值在于展示“看起来像模拟”的画面也可以由纯函数式帧内求解完成。

学习要点：
- 这条是无历史状态的程序模拟假象：看起来像球体碰撞，但每帧都由确定性公式和当前帧松弛重建。
- Buffer A 不读取上一帧，只把当前时间和过去时间两组球数据写成 texel 表，供 Image pass 查询。
- 3 轮 pairwise repulsion 只做近似重叠分离，不是带速度、能量和历史的真实物理积分。
- Image pass 对 40 个球做解析 ray/sphere intersection，比通用 SDF raymarch 更直接、更准确。
- motion blur 来自当前/过去球表之间的随机时间插值，条纹过滤则依赖手算 ray differentials。

练习方向：
- 第一阶段生成确定性球表。用 hash 和时间公式生成 10 个球，把位置、半径、颜色种子和条纹参数写入 buffer 一行 texel，并做一个表格视图显示当前时间对象表。先确认同一帧内所有 pass 读到的对象一致。
- 第二阶段扩展对象数量。把 10 个球扩展到 20、40、80，记录表存储布局、查询成本和画面拥挤度。对象数量有限时，解析求交和 O(n^2) 松弛可以成立；数量过大时这套方法会迅速变重。
- 第三阶段加入帧内约束松弛。做 1、2、3、5 轮 pairwise overlap resolve，观察球体从穿插到近似分离的变化。输出重叠量热力图和每轮后的平均重叠，说明这只是当前帧局部修正，不是完整物理碰撞。
- 第四阶段保存过去时间对象表。用同样函数在过去时间点重建另一行球数据，记录当前位置和过去位置的差异；Image pass 用随机 `mb` 在两者之间插值，得到几何 motion blur。这个设计避免依赖上一帧历史 buffer。
- 第五阶段解析求交渲染。用 ray/sphere intersection 找最近球，输出命中球 id、深度、法线、遮挡排序和失败像素。再和 SDF 多球 raymarch 对比成本、精度、边缘稳定性和法线质量。
- 第六阶段处理球面条纹。把条纹坐标、频率、ray differential 或 `fwidth` 过滤单独输出，比较未过滤、过度过滤和合适过滤三版。条纹 aliasing 是这个案例里很好的导数过滤教学点。
- 第七阶段做 motion blur 质量测试。比较无 blur、固定多采样、随机时间插值和错误当前帧插值，观察速度快的球、遮挡边缘和条纹细节如何变化。这里可以说明“过去对象表”比屏幕后期拖影更几何正确。
- 第八阶段写模拟边界。明确它是“无状态模拟假象”：当前帧确定性公式、有限轮松弛、解析球求交和随机时间插值共同制造动态可信度；它没有速度历史、能量守恒、碰撞响应或真实刚体积分。

## 其他信息

### 可复用技巧

- Buffer 不只用于反馈，也可以当每帧重算的数据表。
- “无状态模拟”适合确定性对象数量有限、碰撞可快速近似的场景。
- 多球场景优先考虑解析相交，不必强行 raymarch。
- 程序条纹要结合 ray differential 或 fwidth，否则近景会闪。
- Motion blur 可以通过随机时间采样几何状态实现，而不是屏幕后处理。

### 局限

- 只做 3 轮分离，碰撞是近似解，不保证严格物理稳定。
- pairwise O(n^2) 对 40 个球可行，球数变大需要空间划分。
- 只支持球体解析求交；换成复杂几何后这套性能优势会下降。
- 作者在源码中声明了较严格的使用限制，复用时需要按源页许可处理。

### 二次复查记录

### 学习定位

这个案例适合放在“无历史状态的程序模拟假象”。它展示了一个看起来像碰撞模拟的画面，可以每帧从确定性函数重建对象表，并在当前帧内做少量分离求解，而不依赖长期 feedback。

### 源码确认

`common.glsl` 定义 `NUMSPHERES=40`。Buffer A 只写前两行 texel：一行当前时间球数据，一行过去时间球数据；每个球用 hash 轨迹生成，再做 3 轮 pairwise repulsion。Image pass 用 `getSphere` 在当前/过去行之间插值，用 `sphIntersect` 做解析求交，用 `sphOcclusion` 和条纹导数过滤提升材质读数，并通过随机时间采样形成 motion blur。

### 和相邻案例的区别

和真实物理反馈模拟相比，它没有速度积分、碰撞历史或能量守恒；和普通 raymarch 多物体场景相比，它完全使用解析球相交，性能与几何类型绑定很强。它的教育意义是“什么时候可以用帧内确定性近似替代状态模拟”。

### 学习建议

读源码时先忽略 shading，只看 Buffer A 如何把 40 个球写成表；再读 Image pass 的最近球求交。不要直接复用受限代码，可以复用架构思路：确定性生成、少量局部约束、双时间采样、解析求交和运动模糊。

### 质量审计记录

- 分类确认：主分类放在几何/解析求交与帧内约束求解是合理的；它虽然看起来像物理模拟，但教学重点不是积分器，而是“确定性对象表 + 解析球相交 + 当前帧碰撞松弛”。
- 技术可信度：已有分析准确抓住 Buffer A 两行数据表、3 轮 pairwise repulsion、解析 sphere intersection、手算 ray differential 和随机时间 motion blur。后续写书时应避免把它讲成真实碰撞物理。
- 学习价值：适合作为“无状态模拟假象”的核心案例，可帮助学习者理解很多动态效果并不需要长期 feedback，只要对象数量有限且约束可在当前帧内近似解决。
- 对照关系：可与 feedback 粒子、真实流体、普通 raymarch 多物体场景对照；重点说明解析几何在球体场景中比通用 SDF marching 更直接。
