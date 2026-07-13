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
```

## 简介

一个把 128^3 密度场和光穿透结果打包进 cubemap page，再渲染 Mandelbulb 等值面的 SSS shader。它不是简单表面 shader，而是“预计算体光照 + 等值面命中 + 后处理 blur”的完整管线。

## 视觉理解

画面是半透明的青绿色 Mandelbulb/体积等值面，像被内部光照穿透的烟雾雕塑。表面不是硬质实体，而是带 subsurface scattering 的 level surface：背光处会透出内部吸收后的颜色，边缘有轻微景深/模糊感。

原始描述明确说明：第一 pass 计算光穿透到每个 voxel，第二 pass 命中 level surface 并发射那部分光。输入键包括 A/S/D/F，用于 SSS debug、禁用 SSS、法线 debug、深度 debug。

## 代码理解与教学拆解

### 当前代码阅读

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

### 教学拆解建议

- 专门验证 Cube A page 1/page 2 是否在本地 renderer 中正确更新。
- 按 A/S/D/F 做一轮 debug 截图，补充到前端交互说明。
- 把 cubemap voxel packing 和 SSS light penetration 作为独立知识条目拆出来。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间。辅助关联：半透明、次表面散射与有机材质、多 Pass 管线、反馈 Buffer 与时间累积、云、雾、烟与体积积分、Shader 内应用、小游戏、GUI 与文字系统。难度 5，定位：参考样本。

学习说明：

一个把 128^3 密度场和光穿透结果打包进 cubemap page，再渲染 Mandelbulb 等值面的 SSS shader。它不是简单表面 shader，而是“预计算体光照 + 等值面命中 + 后处理 blur”的完整管线。

学习要点：
- Common 的 `BOX_N=128` 和 `vcubeFromLMN/lmnFromVCube` 定义了 3D volume 到 cubemap page 的映射，这是整篇的底层数据结构。
- Cube A page 1 存密度，page 2 存每个 voxel 朝光源积分得到的 light penetration；最终 SSS 不是屏幕空间假光，而是查询预计算体光照。
- Buffer A 的 `hitSurface()` 沿相机 ray 找 `density > D_SURF` 的等值面，并用二分细化命中点，再用密度梯度求法线。
- `getLightInterp()` 手写三线性采样 page 2，避免最近邻 voxel 光照造成格子感或闪烁。
- A/S/D/F debug 把 only SSS、no SSS、normal、depth/blur 暴露出来，是学习复杂材质管线时非常好的分层验证入口。

练习方向：
- 第一阶段画 cubemap page packing 图。标出 page 1 密度、page 2 光穿透分别落在哪些 face/切片，以及 `BOX_N=128` 的体素坐标如何通过 `vcubeFromLMN/lmnFromVCube` 映射。
- 第二阶段直接预览密度体。把 Cube A page 1 按切片显示出来，检查密度场初始化、Mandelbulb 密度范围、feedback 顺序、空 page fallback 和边界体素是否正确。
- 第三阶段替换简单密度。把 `fDensity()` 临时换成球体、盒体、噪声团三种密度，验证后续等值面命中和 SSS 管线不是只能服务 Mandelbulb。
- 第四阶段计算光穿透 page。单独显示 page 2 的 light penetration，比较无吸收、弱吸收、强吸收和不同光源方向下的体内亮度分布。
- 第五阶段验证三线性采样。对比最近邻、手写三线性、降低体素分辨率三种情况，观察格子感、闪烁和表面半透明亮度的变化。
- 第六阶段拆等值面命中。显示 `hitSurface()` 的步数、第一次越过 `D_SURF` 的位置、二分细化结果、密度梯度法线和失败射线，理解它不是普通 SDF march。
- 第七阶段整理 A/S/D/F debug。依次输出 only SSS、no SSS、normal、depth/blur，并把四种模式拼成教学图，用来说明预计算体光照和表面 shading 的分工。
- 第八阶段写迁移路线。真实引擎中把 cubemap page 改成 3D texture / volume texture，把 Shadertoy feedback 改成 compute 或离线 bake；本地 renderer 后续需要专项验证 cubemap feedback 与键盘 debug。

## 其他信息

### 可复用技巧

- cubemap face 可被当作 3D voxel page 存储，适合在 Shadertoy 中实现体数据缓存。
- 先把密度和 light penetration 分 page 存储，再由最终渲染 pass 查询，可分摊复杂体积分。
- `density > threshold` 的 level surface 命中后用二分细化，能得到比固定步长更稳定的表面。
- 用键盘切换 only SSS / no SSS / normal / depth，是复杂材质调试的好模式。

### 局限

- 本地预览标记为 `visual-only`，因为 cubemap feedback、page packing、keyboard debug 和多 buffer blur 都需要样本级验证。
- 128^3 voxel + 150 步 light march 的成本较高，实时性依赖 Shadertoy 的 cubemap pass 行为。
- 目前密度函数写死为 Mandelbulb；替换成其他体数据需要同时考虑 density、normal 和 light page。

### 二次复查记录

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
- 迁移到真实引擎时应把 cubemap page 改成 3D texture / volume 纹理；保留“密度预计算 + 光穿透预计算 + 等值面渲染”的结构即可。

### 质量审计记录

- 分类确认：应归入体素网格/体数据缓存/半透明 SSS 材质章节。它不是普通 Mandelbulb 表面，而是密度场与光穿透缓存驱动的等值面渲染。
- 技术可信度：现有分析准确覆盖 128^3 cubemap page packing、密度 page、light penetration page、等值面命中、三线性采样、A/S/D/F debug 和 separable blur。需要把本地验证需求保留在后续计划里。
- 学习价值：适合讲“Shadertoy 中如何模拟体数据管线”。读者能理解 3D texture/volume cache 的思路，即使实现上用 cubemap page 绕过限制。
- 对照关系：可与 SSS 球体、体积云、voxel DDA、Mandelbulb 表面和真实引擎 3D texture 对照；本例代表体素缓存 SSS 的高级路线。
