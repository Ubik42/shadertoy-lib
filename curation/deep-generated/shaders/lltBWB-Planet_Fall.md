# Planet Fall

```yaml
id: lltBWB
name: Planet Fall
author: iq
source_url: https://www.shadertoy.com/view/lltBWB
local_folder: assets/love-top-1000/000184-lltBWB-Planet_Fall
render_sample: artifacts/render-samples/lltBWB-Planet_Fall.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图中央是一个近似星球的球形团块，表面长满秋季色调的枝状/针状结构，像由很多小树冠、珊瑚或纤维簇聚合而成。背景是低饱和灰蓝色，主体带明显环境遮蔽、软阴影和暖色漫反射。

这是典型 iq 风格的 SDF 构造：视觉复杂度来自几何重复和距离场层级，而不是贴图资产。

## 代码理解

单 Image pass。`inverseSF` 是修改过的 inverse spherical Fibonacci mapping，用来从球面方向快速找附近的 Fibonacci 点；`map` 先构造基础球体，再把球面方向吸附到多组 Fibonacci 点上，局部旋转到该点切线空间后用 `sdCapsule` 生成伸出的枝条/刺状结构。三层循环使用不同点数和缩放，让表面有多尺度簇状细节。

渲染部分先用 `sphIntersect` 限定球形包围体，再由 `raycast` 做最多 512 步 SDF marching。命中后 `calcNormal` 做四点法线，`calcSoftshadow` 做软阴影，主光、天光、背光、环境遮蔽和颜色 alpha 共同塑造有机星球的体积感。`AA` 会根据 `HW_PERFORMANCE` 切换，低性能路径为 1。

## 重写简介

一个基于球面 Fibonacci 分布的有机星球 raymarch shader。它把球面方向映射到最近的 Fibonacci 采样点，在局部坐标中重复 capsule 形状，形成类似秋季树冠/纤维簇的球形结构，再用软阴影和环境遮蔽强化厚度。

## 可复用技巧

- Spherical Fibonacci 点适合在球面均匀撒布细节，比经纬网重复更少极点失真。
- `map` 返回距离同时更新颜色/遮蔽信息，可以把几何层级和材质层级绑定。
- 复杂球面 SDF 先做球包围相交，可减少无效 marching。
- 多层不同密度的同类 primitive 能生成自然的分形式表面。

## 局限

- 原作声明教育用途限制很强，不适合纳入可再分发或模型训练素材。
- 512 步 raycast 和软阴影成本较高，移动端或批量渲染需要降采样。
- 结构高度依赖球面场景，复用到平面地形或任意 mesh 需要重写分布逻辑。

## 二次复查记录

这条应作为“球面均匀分布 SDF 细节”重点案例。`inverseSF` 是核心入口：它根据方向向量估计最近的 spherical Fibonacci 样本编号，避免在球面上做经纬网分布造成极点拥挤。`map` 先以基础球作为 envelope，再在球面方向附近查找 Fibonacci 点，将局部坐标旋到样本点附近生成 capsule 枝条。

几何层级是多尺度的。外层 700 点决定细密球面覆盖，中间循环用 65 到 140 左右的点数和不同 scale 再次布置 capsule 簇；`color.w` 被当作遮蔽/覆盖因子，跟随最近 primitive 的关系更新。这样材质颜色和几何密度绑定，形成秋季树冠、纤维或珊瑚一样的团簇感。

渲染链路也值得教学：先用 `sphIntersect` 限定包围球区间，再在区间内 raycast；命中后用四点法线、软阴影、主光、天光、背光和 Fresnel rim 累积。它是把“空间分布算法”与“完整 SDF 着色”结合得很成熟的示例，但版权说明限制明确，只适合学习分析和链接引用。

## 后续复查重点

- 标签建议：spherical Fibonacci、球面细节分布、capsule SDF、有机星球、软阴影、版权受限学习材料。
- 手册中应解释为什么不用经纬网：Fibonacci 分布更均匀、极点伪影少。
- 可与普通 sphere displacement 对比，强调这里是真几何 capsule 簇而非贴图 bump。

## 质量审计记录

审计结论：这篇应归入 spherical Fibonacci SDF detailing / organic capsule-cluster planet / high-cost iq educational reference。它是真几何簇状表面，不是贴图位移或普通星球材质。

教学手册中建议从 `inverseSF` 讲起：它用改造过的 spherical Fibonacci inverse mapping 从方向向量快速估计附近样本点，避免经纬网极点拥挤。`map` 以球体为 envelope，先用 700 点形成细密表面覆盖，再用 3 层不同点数的 Fibonacci 分布把局部坐标旋到样本点切线空间中，调用 `sdCapsule` 生成伸出的枝条/刺状 capsule 簇。`color.w` 跟随距离竞争更新，既是覆盖/遮蔽信息，也是后续假 SSS 与 dome light 的权重。

质量边界：源码顶部声明非常严格：仅供教育材料中的链接、署名和未修改截图使用，禁止托管、分发、商业/非商业项目使用、NFT 和 AI 训练。它最多 512 步 raycast、软阴影和 AA 成本较高；学习手册应讲算法思想，不能把代码或修改版当作可复用资产。
