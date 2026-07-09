# 3D Water Box

```yaml
id: dscfRf
name: 3D Water Box
author: michael0884
source_url: https://www.shadertoy.com/view/dscfRf
local_folder: assets/love-top-1000/000120-dscfRf-3D_Water_Box
thumbnail: assets/love-top-1000/000120-dscfRf-3D_Water_Box/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_sph_water_box_refraction
draft_source: curation/generated/shaders/dscfRf-3D_Water_Box.md
```

## 视觉判断

这是一个透明水箱中的 3D 粒子/SPH 液体模拟。画面主体不是普通海面，而是一个可见边界的玻璃水箱：蓝色液体粒子被聚合成连续水面，背景 cubemap 通过反射和折射进入水体，形成有厚度的透明液体观感。

原始标签包括：particle, sph。

原始描述线索：作者强调尝试使用 proper SPH kernels，并比较 Gaussian kernel 与 Poly6 kernel 的平滑度。

学习分类建议：主视觉归入“自然与环境 / 水体 / 水箱与液体体积”，技术重点归入“流体粒子模拟 / SPH / 多 pass 状态更新 / 折射材质”。

## 代码理解

代码结构是高复杂度 multi-buffer 3D 粒子流体：Common 定义粒子数据结构和 SPH 核函数，三个 buffer 负责粒子迁移、密度计算、受力积分，Image pass 再把粒子密度追踪成透明水体。

- GLSL 行数：955
- GLSL 字节数：24260
- 主要函数名：`AddDensity`, `ApplyForce`, `Background`, `BlendParticle`, `ClosestCluster`, `Clusterize`, `DE`, `Density`, `Gaussian`, `GaussianGrad`, `GaussianGrad2`, `InitGrid`, `IntegrateParticle`, `KernelPoly6`, `KernelPoly6Grad`, `ParticleDensity`, `ParticleGradient`, `Pressure`, `Shadow`, `SplitParticle`, `TraceCell`, `TraceCells`, `TraceDensity`, `TraceIsoSurface`, `border_grad`, `calcNormal`, `cub`, `dim2from3`, `dim3from2`, `distance2border`, `getCamera`, `getRay`, `hash21`, `hash23`, `hsv2rgb`, `iBox`, `iSphere`, `isKeyPressed`, `mainImage`, `maxv`, `minv`, `packParticles`, `pixel`, `sdBox`, `sqr`, `trilinear`, `udir`, `unpackMassPos`

- bufferReads: 1
- textureSamples: 1
- loops: 5
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 2
- lightingMentions: 19
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 3:cubemap /media/a/94284d43be78f00eb6b298e6d78656a1b34e2b91b34940d02f1ca8b22310e8a0.png<br>0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer02.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png | 0:XsXGR8 |
| Buffer C | buffer | `buffer_c.glsl` | 3:keyboard /presets/tex00.jpg<br>0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:4sXGR8 |

## 重写简介

3D Water Box 是一个 3D SPH 水箱流体模拟。它最有价值的地方不是单纯画出蓝色水面，而是展示了如何在二维贴图里编码三维网格、每格压缩多个粒子、分阶段计算密度和受力，再在最终 pass 中用密度追踪、法线估计、反射折射和吸收衰减把模拟结果渲染成透明水体。

这类 shader 适合放在教学手册的“GPU 状态模拟”和“透明液体材质”交叉章节里：前半部分学习 SPH 数据结构与状态迭代，后半部分学习体密度如何变成可见的折射表面。

## 可复用技巧

- 用 `dim3from2` / `dim2from3` 把 3D 体素网格铺到 2D buffer，适合 Shadertoy 里没有 3D storage texture 时保存体数据。
- 用 `packParticles` / `unpackParticles` 在一个 texel 里编码两个粒子的局部位置、速度和质量，减少粒子状态贴图数量。
- 用 Buffer A 做粒子搬运和聚类，Buffer B 做密度，Buffer C 做压力、黏性、表面张力、边界力和积分，把 SPH 拆成可维护的阶段。
- 渲染时先用 `iBox` 限定水箱体积，再用 `TraceCells` / `TraceDensity` 查找液体密度，用 `ParticleGradient` 与 `calcNormal` 得到折射法线。
- 透明水体不是只调 alpha，而是要组合 cubemap 反射、折射路径、液体密度和 Beer-like 衰减。

## 局限

- 这是水箱内的 SPH 粒子液体，不是开放海面、河流或真实工程级流体解算器。
- 多 buffer 状态对帧顺序、分辨率和初始化敏感；只看单帧截图不能证明模拟稳定。
- 每个 texel 压缩多个粒子会限制粒子数量和局部细节，适合作教学拆解，不适合直接扩成大规模液体。
- 透明渲染依赖 cubemap 背景和近似密度追踪，不是完整折射路径追踪。

## 质量审计记录

复查日期：2026-07-08

- 缩略图与源码一致：它是水箱/液体体积，不是开放海面。
- 自动技术标签里的 volumetric / SDF 只能作为渲染辅助理解，主线应是 SPH 粒子流体。
- 该 shader 没有音频输入；keyboard 只用于控制 emitter、void 和扰动。
- 文档可作为“复杂多 pass 状态模拟”的重点案例，后续教学书中应配合源码片段拆解。

## 二次复查记录

复查日期：2026-07-03

- 结构确认：这是 3D SPH/粒子水箱模拟与渲染，多 buffer 负责粒子打包、密度、受力和积分，Image pass 负责盒内水体追踪、法线、反射/折射和阴影。
- 关键实现：Common 里定义了 `Particle`、`packParticles`、`unpackParticles`、3D-to-2D slice 映射、Gaussian / Poly6 kernel、压力、粘性、表面张力和边界力。Buffer A 把邻域粒子 advect 到当前 cell 并 `Clusterize` 成每格两个粒子；Buffer B 计算 SPH density；Buffer C 用 `ApplyForce`、`IntegrateParticle` 更新速度，并用 Space/方向键控制 emitter、void 和旋转扰动。
- 渲染路径：Image pass 先用 `iBox` 求水箱交点，再通过 `TraceCells` 找粒子球近似命中，用 `ParticleGradient` 和 `calcNormal` 估算法线；`TraceDensity` 计算体内光学密度，用 cubemap 背景做反射和折射，并通过 Beer-like 衰减生成蓝色水体透射。
- 学习价值：适合作为“shader 里的 3D 粒子流体 + 折射渲染”样本。后续研究 SPH kernel、粒子压缩打包、3D 数据贴图映射、水箱折射、液体阴影时优先索引。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/dscfRf-3D_Water_Box.md`
- Local folder: `assets/love-top-1000/000120-dscfRf-3D_Water_Box`
- Thumbnail: `assets/love-top-1000/000120-dscfRf-3D_Water_Box/thumbnail.jpg`
