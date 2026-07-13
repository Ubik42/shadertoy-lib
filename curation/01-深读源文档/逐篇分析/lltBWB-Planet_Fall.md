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

## 简介

一个基于球面 Fibonacci 分布的有机星球 raymarch shader。它把球面方向映射到最近的 Fibonacci 采样点，在局部坐标中重复 capsule 形状，形成类似秋季树冠/纤维簇的球形结构，再用软阴影和环境遮蔽强化厚度。

## 视觉理解

截图中央是一个近似星球的球形团块，表面长满秋季色调的枝状/针状结构，像由很多小树冠、珊瑚或纤维簇聚合而成。背景是低饱和灰蓝色，主体带明显环境遮蔽、软阴影和暖色漫反射。

这是典型 iq 风格的 SDF 构造：视觉复杂度来自几何重复和距离场层级，而不是贴图资产。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass。`inverseSF` 是修改过的 inverse spherical Fibonacci mapping，用来从球面方向快速找附近的 Fibonacci 点；`map` 先构造基础球体，再把球面方向吸附到多组 Fibonacci 点上，局部旋转到该点切线空间后用 `sdCapsule` 生成伸出的枝条/刺状结构。三层循环使用不同点数和缩放，让表面有多尺度簇状细节。

渲染部分先用 `sphIntersect` 限定球形包围体，再由 `raycast` 做最多 512 步 SDF marching。命中后 `calcNormal` 做四点法线，`calcSoftshadow` 做软阴影，主光、天光、背光、环境遮蔽和颜色 alpha 共同塑造有机星球的体积感。`AA` 会根据 `HW_PERFORMANCE` 切换，低性能路径为 1。

### 教学拆解建议

- 标签建议：spherical Fibonacci、球面细节分布、capsule SDF、有机星球、软阴影、版权受限学习材料。
- 手册中应解释为什么不用经纬网：Fibonacci 分布更均匀、极点伪影少。
- 可与普通 sphere displacement 对比，强调这里是真几何 capsule 簇而非贴图 bump。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：SDF 基元、布尔组合与 Raymarching、星空、星云、行星与宇宙尺度、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。

学习说明：

一个基于球面 Fibonacci 分布的有机星球 raymarch shader。它把球面方向映射到最近的 Fibonacci 采样点，在局部坐标中重复 capsule 形状，形成类似秋季树冠/纤维簇的球形结构，再用软阴影和环境遮蔽强化厚度。

学习要点：
- 这篇是 spherical Fibonacci SDF detailing，不是贴图 bump 或普通星球材质。
- `inverseSF` 根据方向向量快速估计附近 Fibonacci 样本，避免经纬网在极点堆积。
- `map` 以基础球为 envelope，再把局部坐标旋到样本点切线空间中生成 capsule 枝条/刺状簇。
- 多层不同点数和缩放的 Fibonacci 分布叠加，形成秋季树冠、纤维或珊瑚般的球形团簇。
- `color.w` 跟随距离竞争更新，既表达覆盖/遮蔽，也参与后续假 SSS 与 dome light。
- `sphIntersect` 先裁出包围球区间，减少复杂球面 SDF 的无效 marching。
- 源码教育用途限制很强，只能讲算法思想和链接截图，不能纳入可复用代码或训练材料。

练习方向：
- 先在球面上可视化经纬网分布和 spherical Fibonacci 分布：用点大小或热力图显示单位面积内样本数量，重点观察经纬网在极点密集、Fibonacci 分布更均匀的差别，明确这篇为什么不适合用普通经纬 UV 撒细节。
- 实现 `inverseSF` 的近邻查询调试色，让每个球面方向显示找到的样本 index、相邻样本距离和切线坐标方向；旋转相机时检查样本归属是否稳定，避免 capsule 簇在边界闪烁。
- 在每个样本切线空间放一个 capsule，先做单层低点数版本，只输出距离场和命中 capsule id；确认“球面上的枝条/刺”是真几何 SDF，而不是贴图 bump 或颜色噪声。
- 逐层增加点数、缩放、capsule 长度和半径，观察团簇表面从稀疏刺、珊瑚状纤维到有机球冠的变化；每层都保留单独开关，记录哪一层负责大形、哪一层负责细密覆盖。
- 加入 `sphIntersect` 包围裁剪、soft shadow、AO、天光/背光和 `color.w` 遮蔽权重，完成完整有机星球读感。把 `color.w` 单独输出，看它如何在距离竞争中表达覆盖和假 SSS 权重。
- 做性能和授权边界记录。比较低点数、低步数、关闭阴影/AA 与完整版本的差异，同时在文档里保留原作强限制授权：这里只讲 spherical Fibonacci 与 capsule SDF 思路，不把源码当可复用或训练材料。
- 与普通星球贴图、球面 Voronoi、Mandelbulb 分形做对照，说明本例是 spherical Fibonacci 几何细节，不是材质 bump 或通用行星渲染。

### 学习拆解与前端展示补充

- 学习入口应是“spherical Fibonacci 几何细节”。这篇不是普通星球贴图，而是在球面上均匀撒布 capsule 簇，形成真实 SDF 几何覆盖。
- 前端应提供分布对照：经纬网撒点、随机球面撒点、spherical Fibonacci 撒点、`inverseSF` 查找结果和切线空间 capsule。这样能解释为什么它不走普通 UV 分布。
- 调试图建议包括样本 index、最近点距离、切线坐标、单层 capsule id、多层贡献、`color.w` 覆盖权重、sphIntersect 包围区间、raycast 步数和软阴影/AO。
- 可交互参数建议包括点数层级、capsule 半径/长度、球包围裁剪、步数、阴影、AA、天光/背光和低质量模式。授权限制必须常驻显示，只做算法学习和链接引用。
- 前端展示建议：详情页做“球面分布实验台”，左侧比较经纬网与 Fibonacci 分布，右侧显示最终有机星球；代码区只展示分析摘要和函数名，不抽取受限源码。

## 其他信息

### 可复用技巧

- Spherical Fibonacci 点适合在球面均匀撒布细节，比经纬网重复更少极点失真。
- `map` 返回距离同时更新颜色/遮蔽信息，可以把几何层级和材质层级绑定。
- 复杂球面 SDF 先做球包围相交，可减少无效 marching。
- 多层不同密度的同类 primitive 能生成自然的分形式表面。

### 局限

- 原作声明教育用途限制很强，不适合纳入可再分发或模型训练素材。
- 512 步 raycast 和软阴影成本较高，移动端或批量渲染需要降采样。
- 结构高度依赖球面场景，复用到平面地形或任意 mesh 需要重写分布逻辑。

### 二次复查记录

这条应作为“球面均匀分布 SDF 细节”重点案例。`inverseSF` 是核心入口：它根据方向向量估计最近的 spherical Fibonacci 样本编号，避免在球面上做经纬网分布造成极点拥挤。`map` 先以基础球作为 envelope，再在球面方向附近查找 Fibonacci 点，将局部坐标旋到样本点附近生成 capsule 枝条。

几何层级是多尺度的。外层 700 点决定细密球面覆盖，中间循环用 65 到 140 左右的点数和不同 scale 再次布置 capsule 簇；`color.w` 被当作遮蔽/覆盖因子，跟随最近 primitive 的关系更新。这样材质颜色和几何密度绑定，形成秋季树冠、纤维或珊瑚一样的团簇感。

渲染链路也值得教学：先用 `sphIntersect` 限定包围球区间，再在区间内 raycast；命中后用四点法线、软阴影、主光、天光、背光和 Fresnel rim 累积。它是把“空间分布算法”与“完整 SDF 着色”结合得很成熟的示例，但版权说明限制明确，只适合学习分析和链接引用。

### 质量审计记录

审计结论：这篇应归入 spherical Fibonacci SDF detailing / organic capsule-cluster planet / high-cost iq educational reference。它是真几何簇状表面，不是贴图位移或普通星球材质。

教学手册中建议从 `inverseSF` 讲起：它用改造过的 spherical Fibonacci inverse mapping 从方向向量快速估计附近样本点，避免经纬网极点拥挤。`map` 以球体为 envelope，先用 700 点形成细密表面覆盖，再用 3 层不同点数的 Fibonacci 分布把局部坐标旋到样本点切线空间中，调用 `sdCapsule` 生成伸出的枝条/刺状 capsule 簇。`color.w` 跟随距离竞争更新，既是覆盖/遮蔽信息，也是后续假 SSS 与 dome light 的权重。

质量边界：源码顶部声明非常严格：仅供教育材料中的链接、署名和未修改截图使用，禁止托管、分发、商业/非商业项目使用、NFT 和 AI 训练。它最多 512 步 raycast、软阴影和 AA 成本较高；学习手册应讲算法思想，不能把代码或修改版当作可复用资产。
