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
draft_source: curation/generated/shaders/XdjXWK-Repelling.md
```

## 视觉判断

画面是一组带纹理的球体挤在一起、彼此排斥并形成接触堆叠，色调偏棕黄，近距离看像斑点石球或纹理气泡。它的主题是 analytic sphere collision/repelling 演示，而不是噪声纹理或 temporal feedback。

原始标签包括：3d, spheres, repelling。原始描述说它是在测试碰撞，并提示这种做法太慢。

## 代码理解

这是单 Image pass。`iChannel0` 是一张外部纹理，用 `textureBox()` 做 triplanar 投射到球体表面。

源码没有用通用 SDF raymarch，而是用解析球体求交。球体相关函数包括 `sphIntersect()`、`sphNormal()`、`sphShadow()`、`sphDistances()`、`sphSoftShadow()` 和 `sphOcclusion()`。全局数组 `sphere[NUMSPHEREES]` 存储 15 个球的中心和半径。

`animate(time)` 先用 hash 和 cos 为每个球生成随时间移动的位置/半径，然后执行 `NUMPASES` 次两两排斥：如果两个球心距离小于半径和，就沿球心方向把它们推开。`trace()` 对所有球做解析 intersection，选择最近命中体；`shade()` 结合 triplanar 纹理、漫反射、高光、球体遮挡和软阴影输出材质。`mainImage()` 构建绕场景中心的相机，支持鼠标控制，并在末尾做 contrast、gamma、vignette、dither。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture `/media/a/1f7dca9c22f324751f2a5a59c9b181dfe3b5564a04b724c657732d0bf09c99db.jpg` | 0:4dfGRr |

## 重写简介

一个解析球体渲染和简易碰撞排斥案例。它适合学习“已知 primitive 时不必 raymarch”的思路：球体可以直接求交、求法线、求阴影，再把简单的 pairwise separation 当作视觉上的碰撞响应。

## 可复用技巧

- 球体、平面、盒子这类解析体可以优先用 closed-form intersection，性能和稳定性通常优于盲目 raymarch。
- 两两排斥能快速做出“不会互相穿透”的视觉效果，适合小数量物体。
- triplanar `textureBox()` 让没有 UV 的解析球体也能有表面纹理。
- 单独写 sphere occlusion / soft shadow 函数，可以让解析 primitive 的光照更完整。

## 局限

- 排斥是 O(n^2)，球数上去会很快变慢，作者原描述也指出这一点。
- 这是视觉碰撞，不是物理模拟；没有速度、质量、稳定迭代或真实约束求解。
- 源码声明为 iq 严格限制授权：只适合作为教育学习分析，不应复制到产品或训练管线。

## 后续复查重点

- 和 raymarched sphere cluster 条目对比：解析求交、SDF 求交、混合方案的差异。
- 在知识索引里标注 analytic intersection、pairwise collision、triplanar texture。
- 前端卡片上显示原始 URL 和限制授权提示。

## 二次复查记录

这条是“已知 primitive 优先解析求交”的好例子，但仍要保持 IQ restricted 标记。它没有用通用 SDF raymarch 球群，而是为 sphere 写了完整 analytic 工具链：`sphIntersect` 求交、`sphNormal` 求法线、`sphSoftShadow` 和 `sphOcclusion` 做球体之间的阴影/遮蔽，`trace` 只是在 15 个球里选最近解析命中。

运动部分 `animate` 也很值得学习。球的位置和半径先由 hash/cos 生成，再做 `NUMPASES` 次两两排斥，把相互重叠的球沿球心方向推开。它不是物理模拟，没有速度、质量或稳定约束，但足以产生“软性堆叠且不互穿”的视觉。`textureBox` 再把纹理用 triplanar 方式投到球面上，避免显式 UV。

教学手册里可以把它与 raymarched sphere cluster 对照：当物体是球、平面、盒这类有 closed-form intersection 的 primitive 时，解析路线通常更稳定。局限是 O(n^2) 排斥扩展性差，授权限制严格，且碰撞只是视觉排布。它适合讲方法，不适合直接复用源码。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/XdjXWK-Repelling.md`
- Local folder: `assets/love-top-1000/000141-XdjXWK-Repelling`
- Thumbnail: `assets/love-top-1000/000141-XdjXWK-Repelling/thumbnail.jpg`

## 质量审计记录

审计结论：这是解析球体求交、triplanar 贴图和 O(n^2) 视觉排斥的案例，源码属于 IQ restricted，应只作为学习分析。它应放在 geometry.ray-setup-intersections / analytic primitives 与简单碰撞排布章节，而不是通用 SDF raymarch 或物理模拟章节。

教学拆解应先对比路线选择：已知是球体时，`sphIntersect/sphNormal/sphSoftShadow/sphOcclusion` 这类 closed-form 工具比盲目 raymarch 更稳定；`trace` 只需遍历球数组选最近命中。`animate` 用 hash/cos 生成球体初始运动，再多轮两两检查重叠并沿球心方向推开，形成不互穿的堆叠视觉。`textureBox` 负责在没有 UV 的球面上做 triplanar 纹理。

质量边界：排斥不是物理约束求解，没有速度、质量、冲量或稳定时间积分，球数扩展会受 O(n^2) 限制。手册中应把它用作“解析 primitive 和视觉碰撞”的阅读案例，并保留授权限制说明。
