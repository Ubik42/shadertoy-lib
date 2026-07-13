# RiverScape

```yaml
id: dlSGWD
name: RiverScape
author: XT95
source_url: https://www.shadertoy.com/view/dlSGWD
local_folder: assets/love-top-1000/000119-dlSGWD-RiverScape
thumbnail: assets/love-top-1000/000119-dlSGWD-RiverScape/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_path_tracing_accumulation
```

## 简介

一个水体峡湾 progressive path tracer。它用程序 fractal 岩壁和噪声水面构造场景，在 Buffer A 中逐帧累积三跳路径追踪结果，支持岩石 BRDF、水面 Fresnel 反射/折射、吸收和简化太阳可见性，最终由 Image pass 做平均与 ACES 输出。

## 视觉理解

缩略图是噪声明显但空间感很强的岩石峡湾/河道场景：两侧是程序岩壁，中间有水面或浅河，阳光从上方照入，水体和岩石有间接光、散射和反射。画面颗粒感来自 progressive path tracing 的单帧或低帧累积，而不是普通后处理噪声。

原始描述：Another pathtraced Calanque。原始标签包括：water, pathtracing, rocks, calanque。

## 代码理解与教学拆解

### 当前代码阅读

这是 Common + Buffer A + Image 的 progressive path tracing shader。

关键路径：

- Common pass 提供随机数、hash/noise、`cosineSampleHemisphere()`、`Fresnel()` 等路径追踪基础工具。
- Buffer A 的 `fractal()` 用 box-fold / sphere-fold 风格迭代生成岩体基础形状，`rock()` 再叠加切片、displacement 和地面限制形成峡湾岩壁。
- `water(p)` 是基于 y=0 的水面距离，并在靠近表面时叠加几层噪声波纹；`map(p)` 取 `rock()` 与 `water()` 的最小值。
- `trace()` 和 `trace2()` 分别用于主场景求交和岩石可见性测试；`normal()` 用 map 差分求法线。
- `sampleRockBRDF()` 对岩石做余弦半球采样，并根据 `moisture()` 概率切到镜面反射；`sampleWaterBSDF()` 用 Fresnel 在反射和折射之间随机选择。
- `pathtrace(ro, rd)` 做 3 次 bounce，遇到天空时加 `skyColor()`，命中非水面时再做一次 jittered sun visibility，水下路径用指数吸收衰减。
- Buffer A 的 `mainImage()` 每帧按像素 seed 随机 jitter，做景深采样、路径追踪和一点 light scattering，最后把当前结果加上 `texture(iChannel0, fragCoord/iResolution.xy)`，即 self-feedback 累积。
- Image pass 读取 Buffer A，用 `col / float(iFrame+1)` 做平均，再做 ACES tone mapping、轻微色彩曲线、暗角和 gamma。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer self-feedback | 0:4dfGRr |
| Image | image | `image.glsl` | 0:buffer Buffer A | - |
| Common | common | `common.glsl` | - | - |

### 教学拆解建议

- 本地增加 progressive 预览帧数设置，保存 1/16/64/256 帧对比。
- 把 `sampleWaterBSDF()` 和 `sampleRockBRDF()` 拆到水体/岩石材质专题。
- 和海面、Seascape 类 shader 建立“水体：解析波浪 / raymarch / path tracing”对照。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：水体与海面、多 Pass 管线、反馈 Buffer 与时间累积、空间重复、镜像、折叠与分形距离估计、反射、折射、Fresnel 与玻璃/水/晶体。难度 5，定位：参考样本。

学习说明：

一个水体峡湾 progressive path tracer。它用程序 fractal 岩壁和噪声水面构造场景，在 Buffer A 中逐帧累积三跳路径追踪结果，支持岩石 BRDF、水面 Fresnel 反射/折射、吸收和简化太阳可见性，最终由 Image pass 做平均与 ACES 输出。

学习要点：
- Path tracing 放在 feedback buffer 中累积，Image pass 只做平均和 tone mapping，这是 Shadertoy progressive 渲染的典型结构。
- 水面 BSDF 可以先用 Fresnel 随机选择反射/折射，再逐步扩展成更完整的水体模型。
- 程序岩壁可以用 fractal 距离场 + slice + displacement 快速得到复杂自然形体。
- 文档里必须标注累积逻辑，否则前几帧噪声很容易被误判为渲染失败。

练习方向：
- 第一阶段先搭距离场场景。实现 `fractal()` / `rock()` 岩壁距离场和 y=0 的 `water(p)` 水面距离，把 `map` 改成显式返回 `distance + materialId`，避免用 `map(p)==water(p)` 这类脆弱判断。
- 第二阶段只做普通 raymarch 预览。关闭 path tracing，先渲染岩壁、水面、天空和相机路径，输出材质 id、法线和命中距离；确认峡湾构图和水面位置稳定。
- 第三阶段写岩石 BRDF。实现 `sampleRockBRDF()`，默认 cosine hemisphere，按 `moisture()` 概率切到镜面反射；比较干岩、湿岩、强反射岩壁对光路和噪声的影响。
- 第四阶段写水面 BSDF。实现 Fresnel 随机选择反射/折射，折射进入水下后叠加指数吸收；分屏显示反射路径、折射路径、吸收颜色和 Fresnel 概率。
- 第五阶段组织 3 bounce pathtrace。限制反弹次数，分别调试天空 miss、jittered sun visibility、light scattering、水下吸收和岩壁间接光；记录每类贡献如何进入最终 radiance。
- 第六阶段接入 progressive accumulation。Buffer A 自反馈累积 radiance/sample count，Image pass 做 `col/(iFrame+1)` 平均和 ACES 输出；保存 1/16/64/256 帧噪声对照，说明首帧噪声是预期属性。
- 第七阶段和实时海面案例对照。把它与快速解析海面、Seascape、Moana 水体放在一起，明确 RiverScape 负责水体的路径追踪分支：BSDF、Fresnel、吸收和逐帧收敛。
- 最后把它作为自然水体 path tracing 案例：程序岩壁只是场景载体，核心学习是水面 BSDF 与 progressive path tracing 如何协作。

### 学习拆解与前端展示补充

- 增加 progressive-pathtracing monitor。显示 Buffer A 单帧 radiance、累计帧数、self-feedback 累积、Image 平均、1/16/64/256 帧噪声对照和 ACES 输出。
- 做 canyon-distance-field split。分层展示 `fractal/rock` 岩壁骨架、slice/displacement、`water(p)` 水面距离、显式 materialId 改写建议和普通 raymarch 预览。
- 建 water-BSDF debugger。输出 Fresnel 反射/折射概率、反射路径、折射路径、水下 Beer 吸收、折射后颜色和三跳 pathtrace 中水面贡献。
- 做 rock-BRDF-and-sun panel。展示 `sampleRockBRDF` 的 diffuse/mirror moisture 分支、jittered sun visibility、sky miss、light scattering 和 bounce 贡献表。
- 前端展示建议：提供 frame-accumulation slider、rock/water material-id debug、BRDF branch visualizer、Fresnel reflection-refraction split、sample convergence comparison、single-frame-noise warning、license-unknown badge 和“水体峡湾 progressive path tracer 非实时解析海面”提示。

## 其他信息

### 可复用技巧

- Path tracing 放在 feedback buffer 中累积，Image pass 只做平均和 tone mapping，这是 Shadertoy progressive 渲染的典型结构。
- 水面 BSDF 可以先用 Fresnel 随机选择反射/折射，再逐步扩展成更完整的水体模型。
- 程序岩壁可以用 fractal 距离场 + slice + displacement 快速得到复杂自然形体。
- 文档里必须标注累积逻辑，否则前几帧噪声很容易被误判为渲染失败。

### 局限

- 需要多帧累积才好看，单帧预览会非常 noisy。
- `map(p) == water(p)` 这种判断依赖浮点结果，逻辑上可读但不够稳健，改造时更适合显式返回材质 ID。
- 没有 BVH 或真实几何资源，复杂场景扩展仍受 shader 内距离场成本限制。

### 二次复查记录

这篇适合放在“自然场景的 progressive path tracing”章节，和传统实时海面 shader 分开。它不是用一套确定性的海浪 shading 直接出图，而是在 Buffer A 中逐帧累积路径追踪结果：岩壁、水面、天空和太阳可见性都通过随机采样慢慢收敛。单帧噪声是算法属性，不是渲染坏掉；教材里必须把这一点讲清楚。

场景建模分成岩石和水两条距离场。`fractal()` 用 fold 迭代生成岩体骨架，`rock()` 在此基础上叠加切片、displacement 和地面限制，形成峡湾两侧被侵蚀的石壁。`water(p)` 则围绕 y=0 水面加入多层噪声波纹，`map(p)` 取岩石和水面的最小值。这个结构适合说明 path traced 自然场景不一定需要 mesh 资产，复杂形体可以由分形距离场和少量材质规则生成。

材质采样是第二个重点。`sampleRockBRDF()` 默认做 cosine hemisphere 漫反射，但会根据 `moisture(p)` 的结果以一定概率切到镜面反射，模拟潮湿岩面；`sampleWaterBSDF()` 用 Fresnel 在反射和折射之间随机选择，折射路径进入水下后用指数吸收让颜色快速变蓝绿/变暗。路径循环只有 3 次 bounce，却已经覆盖天空、太阳直接光、岩石反射和水体吸收。

Buffer A 的 `mainImage()` 每帧做像素 jitter、景深和路径追踪，然后 `fragColor += texture(iChannel0, fragCoord/iResolution.xy)` 累加上一帧。Image pass 再用 `col / float(iFrame+1)` 平均并做 ACES 输出。手册中可把它和 `Mst3Wr La calanque`、`Buoy`、`Seascape` 放成水体对照：`Seascape` 强调解析海浪和实时镜头，`Buoy` 强调物体/水面交互，`RiverScape` 强调水体 BSDF 和路径累积。它的弱点是材质 ID 用 `map(p) == water(p)` 判断，改造时最好改成显式返回最近材质。

### 质量审计记录

- 分类确认：应归入 PBR/路径追踪/自然水体材质章节。它不是实时解析海面，而是 feedback buffer 中逐帧累积的水体峡湾 path tracer。
- 技术可信度：现有分析准确覆盖 Common 随机采样、fractal 岩壁、水面距离、岩石 BRDF、水面 BSDF、三跳路径、太阳可见性、自反馈累积和 Image 平均。需强调单帧噪声是算法属性。
- 学习价值：适合作为“水体从实时 shader 走向路径采样”的案例。读者能理解 BSDF、Fresnel 随机分支、吸收和 progressive accumulation 的协作。
- 对照关系：可与 Seascape、Terrian、path traced Cornell、水面交互案例对照；本例负责自然水体的路径追踪分支。
