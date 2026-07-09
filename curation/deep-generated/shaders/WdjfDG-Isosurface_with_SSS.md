# Isosurface with SSS

```yaml
id: WdjfDG
name: Isosurface with SSS
author: tmst
source_url: https://www.shadertoy.com/view/WdjfDG
local_folder: assets/love-top-1000/000119-WdjfDG-Isosurface_with_SSS
thumbnail: assets/love-top-1000/000119-WdjfDG-Isosurface_with_SSS/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_isosurface_sss_cubemap
draft_source: curation/generated/shaders/WdjfDG-Isosurface_with_SSS.md
```

## 视觉判断

画面是半透明的青绿色 Mandelbulb/体积等值面，像被内部光照穿透的烟雾雕塑。表面不是硬质实体，而是带 subsurface scattering 的 level surface：背光处会透出内部吸收后的颜色，边缘有轻微景深/模糊感。

原始描述明确说明：第一 pass 计算光穿透到每个 voxel，第二 pass 命中 level surface 并发射那部分光。输入键包括 A/S/D/F，用于 SSS debug、禁用 SSS、法线 debug、深度 debug。

## 代码理解

这是 Common + Cube A + Buffer A + Buffer B + Image 的复杂体数据 shader。Common 里先定义 128^3 voxel 的打包方式：三个 page，每个 page 占 cubemap 的两个 face，每个 face 用 8x8 个 128x128 切片。`vcubeFromLMN()` / `lmnFromVCube()` 负责 world/voxel/cubemap 之间转换。

密度由 `fDensity()` 生成：当前启用的是 Mandelbulb distance estimation，`distanceEstimation()` 迭代 8 次，最后用 `smoothstep(0.1, -0.1, dRaw)` 转成体密度。Cube A 写两类数据：page 1 存密度，page 2 用 `march()` 从 voxel 朝光源积分，得到光穿透量 `lightAmount`。

Buffer A 读取 keyboard：A 只看 SSS，S 禁用 SSS，D 显示法线，F 显示深度/blur mask。正常情况下它调用 `mainRender()`：相机自动绕物体运动或由鼠标控制，`hitSurface()` 在体盒中步进寻找 `density > D_SURF` 的等值面，再用二分细化命中点。命中后用 `getNormalInterp()` 求密度梯度法线，用 `getLightInterp()` 从 cubemap page 2 三线性采样光穿透量，最后混合 SSS 颜色、Schlick 反射和 Blinn specular。

Buffer B 对 Buffer A 做竖向 blur；Image pass 再横向 blur，并根据 Buffer A alpha 中的 blur amount 混合清晰图和模糊图，形成简单景深/柔化。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 1:cubemap sky cubemap<br>0:cubemap Cube A<br>2:buffer Buffer A<br>3:buffer Buffer B | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Cube A | cubemap | `cubemap.glsl` | 0:cubemap self-feedback/previz cubemap | 0:4dX3Rr |
| Buffer A | buffer | `buffer_a.glsl` | 2:cubemap sky cubemap<br>1:keyboard `/presets/tex00.jpg`<br>0:cubemap Cube A | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer Buffer A | 0:XsXGR8 |

## 重写简介

一个把 128^3 密度场和光穿透结果打包进 cubemap page，再渲染 Mandelbulb 等值面的 SSS shader。它不是简单表面 shader，而是“预计算体光照 + 等值面命中 + 后处理 blur”的完整管线。

## 可复用技巧

- cubemap face 可被当作 3D voxel page 存储，适合在 Shadertoy 中实现体数据缓存。
- 先把密度和 light penetration 分 page 存储，再由最终渲染 pass 查询，可分摊复杂体积分。
- `density > threshold` 的 level surface 命中后用二分细化，能得到比固定步长更稳定的表面。
- 用键盘切换 only SSS / no SSS / normal / depth，是复杂材质调试的好模式。

## 局限

- 本地预览标记为 `visual-only`，因为 cubemap feedback、page packing、keyboard debug 和多 buffer blur 都需要样本级验证。
- 128^3 voxel + 150 步 light march 的成本较高，实时性依赖 Shadertoy 的 cubemap pass 行为。
- 目前密度函数写死为 Mandelbulb；替换成其他体数据需要同时考虑 density、normal 和 light page。

## 后续复查重点

- 专门验证 Cube A page 1/page 2 是否在本地 renderer 中正确更新。
- 按 A/S/D/F 做一轮 debug 截图，补充到前端交互说明。
- 把 cubemap voxel packing 和 SSS light penetration 作为独立知识条目拆出来。

## 二次复查记录

复查日期：2026-07-08

复查结论保持：这是“把三维体数据塞进 Shadertoy cubemap，再在等值面上读取预计算光穿透”的高价值样本。它不是普通 Mandelbulb raymarch，也不是屏幕空间 SSS；真正独特的是 page packing、密度缓存、light penetration cache、level surface 命中和后处理 blur 串成了完整体材质管线。

教学拆解建议按数据流讲：

- Common 先定义三维体素坐标系统。`BOX_N = 128`，`vcubeFromLMN(page,lmn)` 把一个 128^3 volume page 映射到 cubemap 的两个 face，`lmnFromVCube()` 再从 cubemap rayDir 反推 page 和 voxel 坐标。
- Cube A 的 page 1 存密度。`fDensity()` 当前使用 Mandelbulb distance estimation，再通过 `smoothstep(0.1, -0.1, dRaw)` 转为密度场；替换它就能把同一套 SSS 管线用于其他 level surface。
- Cube A 的 page 2 存光穿透。`march(p, normalize(LIGHT_POS - p))` 从每个 voxel 朝光源走 150 步，根据 page 1 密度累计 alpha attenuation，得到该体素能收到多少内部透光。
- Buffer A 才是最终表面渲染。`hitSurface()` 沿相机 ray 找到 `density > D_SURF` 的等值面并用 4 次二分细化，`getNormalInterp()` 用密度梯度当法线，`getLightInterp()` 从 page 2 三线性采样光穿透值。
- Buffer B / Image 是 separable blur。Buffer A 的 alpha 存 blur amount，Image 在清晰结果和横向/纵向 blur 之间混合，形成柔化和景深感。

源码复核补充：

- page 1 第一帧用 `INITIALIZING ? doPage1(lmn) : texture(...)` 避免 page 2 在密度未写入时读空值，这是 cubemap feedback 初始化的关键。
- `getLightInterp()` 手写 8 点插值，避免 voxel 采样只有最近邻导致 SSS 闪烁或格子感。
- Schlick 反射被 clamp 到 0.025 到 0.125，说明视觉目标不是强玻璃反射，而是让湿润/半透明边缘保留一点高光。
- A/S/D/F debug 键分别把 only SSS、no SSS、normal、depth/blur 暴露出来，很适合教学时逐层解释“密度 -> 法线 -> 光穿透 -> 最终材质”。

学习定位：

- 适合放在“体素缓存与半透明材质”章节，和单纯屏幕空间 SSS、普通透明折射、表面 SDF 分开。
- 对 AI 检索很有价值的关键词是：cubemap volume packing、voxel page atlas、level surface hit、density threshold、light penetration cache、trilinear voxel lookup、subsurface scattering approximation。
- 迁移到真实引擎时应把 cubemap page 改成 3D texture / volume texture；保留“密度预计算 + 光穿透预计算 + 等值面渲染”的结构即可。

## 质量审计记录

- 分类确认：应归入体素网格/体数据缓存/半透明 SSS 材质章节。它不是普通 Mandelbulb 表面，而是密度场与光穿透缓存驱动的等值面渲染。
- 技术可信度：现有分析准确覆盖 128^3 cubemap page packing、密度 page、light penetration page、等值面命中、三线性采样、A/S/D/F debug 和 separable blur。需要把本地验证需求保留在后续计划里。
- 学习价值：适合讲“Shadertoy 中如何模拟体数据管线”。读者能理解 3D texture/volume cache 的思路，即使实现上用 cubemap page 绕过限制。
- 对照关系：可与 SSS 球体、体积云、voxel DDA、Mandelbulb 表面和真实引擎 3D texture 对照；本例代表体素缓存 SSS 的高级路线。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/WdjfDG-Isosurface_with_SSS.md`
- Local folder: `assets/love-top-1000/000119-WdjfDG-Isosurface_with_SSS`
- Thumbnail: `assets/love-top-1000/000119-WdjfDG-Isosurface_with_SSS/thumbnail.jpg`
