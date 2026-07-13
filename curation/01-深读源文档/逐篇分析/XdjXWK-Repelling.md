# Repelling

```yaml
id: XdjXWK
name: Repelling
author: iq
source_url: https://www.shadertoy.com/view/XdjXWK
local_folder: assets/love-top-1000/000141-XdjXWK-Repelling
thumbnail: assets/love-top-1000/000141-XdjXWK-Repelling/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_repelling_spheres_iq_restricted
```

## 简介

一个解析球体渲染和简易碰撞排斥案例。它适合学习“已知 primitive 时不必 raymarch”的思路：球体可以直接求交、求法线、求阴影，再把简单的 pairwise separation 当作视觉上的碰撞响应。

## 视觉理解

画面是一组带纹理的球体挤在一起、彼此排斥并形成接触堆叠，色调偏棕黄，近距离看像斑点石球或纹理气泡。它的主题是 analytic sphere collision/repelling 演示，而不是噪声纹理或 temporal feedback。

原始标签包括：3d, spheres, repelling。原始描述说它是在测试碰撞，并提示这种做法太慢。

## 代码理解与教学拆解

### 当前代码阅读

这是单 Image pass。`iChannel0` 是一张外部纹理，用 `textureBox()` 做 triplanar 投射到球体表面。

源码没有用通用 SDF raymarch，而是用解析球体求交。球体相关函数包括 `sphIntersect()`、`sphNormal()`、`sphShadow()`、`sphDistances()`、`sphSoftShadow()` 和 `sphOcclusion()`。全局数组 `sphere[NUMSPHEREES]` 存储 15 个球的中心和半径。

`animate(time)` 先用 hash 和 cos 为每个球生成随时间移动的位置/半径，然后执行 `NUMPASES` 次两两排斥：如果两个球心距离小于半径和，就沿球心方向把它们推开。`trace()` 对所有球做解析 intersection，选择最近命中体；`shade()` 结合 triplanar 纹理、漫反射、高光、球体遮挡和软阴影输出材质。`mainImage()` 构建绕场景中心的相机，支持鼠标控制，并在末尾做 contrast、gamma、vignette、dither。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture `/media/a/1f7dca9c22f324751f2a5a59c9b181dfe3b5564a04b724c657732d0bf09c99db.jpg` | 0:4dfGRr |

### 教学拆解建议

- 和 raymarched sphere cluster 条目对比：解析求交、SDF 求交、混合方案的差异。
- 在知识索引里标注 analytic intersection、pairwise collision、triplanar texture。
- 前端卡片上显示原始 URL 和限制授权提示。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 相机射线与解析几何求交。辅助关联：流体、粒子、反应扩散与元胞自动机、纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照。难度 3，定位：核心样本。

学习说明：

一个解析球体渲染和简易碰撞排斥案例。它适合学习“已知 primitive 时不必 raymarch”的思路：球体可以直接求交、求法线、求阴影，再把简单的 pairwise separation 当作视觉上的碰撞响应。

学习要点：
- 球体、平面、盒子这类解析体可以优先用 closed-form intersection，性能和稳定性通常优于盲目 raymarch。
- 两两排斥能快速做出“不会互相穿透”的视觉效果，适合小数量物体。
- triplanar textureBox() 让没有 UV 的解析球体也能有表面纹理。
- 单独写 sphere occlusion / soft shadow 函数，可以让解析 primitive 的光照更完整。

练习方向：
- 先写完整 sphere analytic 工具链：`sphIntersect()`、`sphNormal()`、`sphShadow()`、`sphSoftShadow()`、`sphOcclusion()`。已知几何是球时，解析求交和解析阴影通常比盲目 raymarch 更稳定，也更适合做工具函数库。
- 在 `animate()` 中先用 hash/cos 生成 15 个球的位置和半径，再显示未排斥时的互穿状态。先看初始运动如何互相穿透，才能理解后续 pairwise separation 在视觉上的价值。
- 加入多轮两两排斥：当球心距小于半径和时沿球心方向推开，并记录 O(n^2) 成本和迭代次数影响。这个排斥是视觉碰撞响应，不是物理积分；球数变多时，两两检查成本会迅速上升。
- `trace()` 只遍历球数组选择最近命中，再用 `textureBox()` 做 triplanar 纹理投射，避免为解析球显式展开 UV。triplanar 适合没有 UV 的解析 primitive，能快速给球体表面增加纹理。
- 最后保留 restricted 标记，练习时只复述机制和自写思路，不复制受限源码到可复用模板。它适合讲解析 primitive、简单视觉碰撞和 triplanar 贴图，不适合当作物理模拟或可复用源码。
- 做解析 vs raymarch 对照：同一组球体分别用解析求交和 SDF sphere tracing 渲染，比较步数、精度、阴影、法线稳定性。已知 primitive 时选择解析路线是本例的核心判断。
- 建立排斥迭代可视化：显示每轮重叠对数量、最大穿透深度和移动总量。这样能说明 pairwise separation 是逐步修正布局，不是瞬时物理碰撞。
- 做扩展性边界：15、50、100 个球分别估算 O(n^2) 排斥和 O(n) trace 的成本，讨论何时需要空间哈希、BVH 或真实物理求解器。教学手册应明确这个方法的规模上限。

## 其他信息

### 可复用技巧

- 球体、平面、盒子这类解析体可以优先用 closed-form intersection，性能和稳定性通常优于盲目 raymarch。
- 两两排斥能快速做出“不会互相穿透”的视觉效果，适合小数量物体。
- triplanar `textureBox()` 让没有 UV 的解析球体也能有表面纹理。
- 单独写 sphere occlusion / soft shadow 函数，可以让解析 primitive 的光照更完整。

### 局限

- 排斥是 O(n^2)，球数上去会很快变慢，作者原描述也指出这一点。
- 这是视觉碰撞，不是物理模拟；没有速度、质量、稳定迭代或真实约束求解。
- 源码声明为 iq 严格限制授权：只适合作为教育学习分析，不应复制到产品或训练管线。

### 二次复查记录

这条是“已知 primitive 优先解析求交”的好例子，但仍要保持 IQ restricted 标记。它没有用通用 SDF raymarch 球群，而是为 sphere 写了完整 analytic 工具链：`sphIntersect` 求交、`sphNormal` 求法线、`sphSoftShadow` 和 `sphOcclusion` 做球体之间的阴影/遮蔽，`trace` 只是在 15 个球里选最近解析命中。

运动部分 `animate` 也很值得学习。球的位置和半径先由 hash/cos 生成，再做 `NUMPASES` 次两两排斥，把相互重叠的球沿球心方向推开。它不是物理模拟，没有速度、质量或稳定约束，但足以产生“软性堆叠且不互穿”的视觉。`textureBox` 再把纹理用 triplanar 方式投到球面上，避免显式 UV。

教学手册里可以把它与 raymarched sphere cluster 对照：当物体是球、平面、盒这类有 closed-form intersection 的 primitive 时，解析路线通常更稳定。局限是 O(n^2) 排斥扩展性差，授权限制严格，且碰撞只是视觉排布。它适合讲方法，不适合直接复用源码。

### 质量审计记录

审计结论：这是解析球体求交、triplanar 贴图和 O(n^2) 视觉排斥的案例，源码属于 IQ restricted，应只作为学习分析。它应放在 geometry.ray-setup-intersections / analytic primitives 与简单碰撞排布章节，而不是通用 SDF raymarch 或物理模拟章节。

教学拆解应先对比路线选择：已知是球体时，`sphIntersect/sphNormal/sphSoftShadow/sphOcclusion` 这类 closed-form 工具比盲目 raymarch 更稳定；`trace` 只需遍历球数组选最近命中。`animate` 用 hash/cos 生成球体初始运动，再多轮两两检查重叠并沿球心方向推开，形成不互穿的堆叠视觉。`textureBox` 负责在没有 UV 的球面上做 triplanar 纹理。

质量边界：排斥不是物理约束求解，没有速度、质量、冲量或稳定时间积分，球数扩展会受 O(n^2) 限制。手册中应把它用作“解析 primitive 和视觉碰撞”的阅读案例，并保留授权限制说明。
