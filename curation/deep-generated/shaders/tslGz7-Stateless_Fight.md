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
draft_source: curation/generated/shaders/tslGz7-Stateless_Fight.md
```

## 视觉判断

画面是一群橙色、奶白色的条纹球互相挤压漂浮，近景球体巨大，背景球体层层遮挡。球面有清晰的纬线纹理，接触处有遮蔽，整体带轻微运动模糊和暗角。

这个案例不应归为普通后处理。它的核心是“无历史状态的解析球碰撞”：每帧先用确定性公式生成 40 个球，再在 Buffer A 中做若干次重叠分离，Image pass 用解析球求交渲染，并通过当前/前一时刻的球位置插值实现 motion blur。

原始标签包括：3d, collision, spheres。

原始描述线索：No simulation or history used, all instant and pure procedural. It's really a remix of Repelling, but doing the collisions in their own pass and adding motion blur.

## 代码理解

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

## 重写简介

Stateless Fight 是一个无历史状态的多球碰撞渲染案例。它每帧用 hash 和时间公式生成 40 个球，在 Buffer A 中即时做 3 轮 pairwise repulsion，并保存当前/前一时刻位置；Image pass 读取这个球表，用解析 ray/sphere 求交渲染条纹球，通过随机时间插值做 motion blur，并用解析球遮蔽和手算导数过滤条纹。它的学习价值在于展示“看起来像模拟”的画面也可以由纯函数式帧内求解完成。

## 教学拆解

1. 用确定性 hash 生成可重复的球初始轨迹。
2. 在 buffer 中把球数据写成 texel 表，而不是画颜色图。
3. 做少量 pairwise overlap resolve，得到无穿插球群。
4. 用两行 buffer 存当前/过去时间，支持 motion blur 采样。
5. 在 Image pass 中对每个球做解析相交，取最近命中。
6. 用解析 occlusion 和 filterable line texture 提升材质可读性。

## 可复用技巧

- Buffer 不只用于反馈，也可以当每帧重算的数据表。
- “无状态模拟”适合确定性对象数量有限、碰撞可快速近似的场景。
- 多球场景优先考虑解析相交，不必强行 raymarch。
- 程序条纹要结合 ray differential 或 fwidth，否则近景会闪。
- Motion blur 可以通过随机时间采样几何状态实现，而不是屏幕后处理。

## 局限

- 只做 3 轮分离，碰撞是近似解，不保证严格物理稳定。
- pairwise O(n^2) 对 40 个球可行，球数变大需要空间划分。
- 只支持球体解析求交；换成复杂几何后这套性能优势会下降。
- 作者在源码中声明了较严格的使用限制，复用时需要按源页许可处理。
