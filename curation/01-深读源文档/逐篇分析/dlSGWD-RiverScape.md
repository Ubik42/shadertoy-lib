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

### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::固定反弹随机路径积分与吞吐量更新
引用 公共逻辑::随机积分的跨帧累积与历史有效性
函数 f缓冲区A(像素坐标):
    如果 像素超出渲染分辨率: 返回 零颜色
    随机状态 = f按像素与帧号初始化随机数(像素坐标, 当前帧)
    相机射线 = f由抖动像素建立世界空间射线()
    相机射线 = f加入方孔径景深扰动(相机射线, 随机状态)
    [1] 当前样本, 首次命中深度 = f追踪三段路径(相机射线, 随机状态)
    当前样本 = f按首次深度混合蓝色远雾(当前样本)
    散射点 = 相机射线.起点 + 相机射线.方向 * 首次命中深度 * f随机数()
    散射可见 = f向太阳执行六十四步岩石遮挡追踪(散射点)
    当前样本 += f前向相函数(太阳方向, 相机射线.方向) * 散射可见
    [2] 上一帧样本和 = f读取上一帧缓冲区A同像素(通道0)
    返回 f截断当前样本到10() + 上一帧样本和
函数 f追踪三段路径(初始射线, 随机状态):
    当前射线 = 初始射线; 累计辐射 = 0; 通量 = (1,1,1)
    循环 反弹编号 = 0 .. 2:
        [3] 距离 = f最多一百二十八步追踪岩石与水面并集(当前射线, 0.01, 100)
        如果 距离 >= 100: 累计辐射 += 通量 * 2 * f天空颜色(当前射线.方向); 结束循环
        命中点 = 当前射线.起点 + 距离 * 当前射线.方向
        [4] 法线 = f四次场查询计算后向差分法线(命中点)
        是水面 = f场景距离(命中点) == f水面距离(命中点)
        如果 是水面: [5] 材质样本 = f按菲涅耳随机采样水面折射或反射(命中点, 法线)
        否则: 材质样本 = f按湿度随机采样岩石漫反射或镜面反射(命中点, f扰动法线(法线))
        如果 当前段位于水下且距离 > 0.3: 通量 *= f指数(-距离 * 吸收系数)
        [6] 如果 非水面: 累计辐射 += 通量 * f太阳直射与六十四步岩石可见度(命中点, 法线)
        如果 材质样本.有效: 通量 *= 材质样本.颜色
        当前射线 = f按折射内偏或反射外偏更新射线(命中点, 法线, 材质样本.方向)
    返回 路径结果{累计辐射, 首次命中深度}
函数 f图像输出(像素坐标):
    [7] 线性均值 = f读取当前帧缓冲区A(通道0) / (当前帧 + 1)
    显示颜色 = f伪电影映射(8.5 * 线性均值)
    返回 f幂函数(f暗角(显示颜色), 1 / 2.2)
```

### 逻辑梳理

1. Common Pass 只向 Buffer A 和 Image 提供随机数、噪声、SDF 平滑运算、余弦半球采样及 Fresnel 函数，不读写通道；Buffer A 的通道 0 读取上一帧自身，Image 的通道 0 读取当前帧 Buffer A。
2. Buffer A 把带亚像素抖动的屏幕坐标变成世界空间相机射线，再加入镜头平面的随机偏移；场景完全程序生成，没有外部纹理资源。
3. 每条相机路径最多反弹三次，每段用 SDF 步进在岩石分形和水面高度场的并集中找最近表面；逃逸到 100 单位外时用天空颜色结束路径。
4. 命中后以四次场查询求法线，再用场距离是否等于水面距离判断材质；岩石叠加高频噪声凹凸，水面按 Fresnel 在反射和折射之间随机选择。
5. 岩石顶点额外向太阳做一次 64 步可见度追踪，路径进入水下时按传播距离做 Beer 式颜色吸收；路径通量继续传给后续反弹。
6. 三段路径之外，主相机射线上再随机取一个散射点，向太阳做一次岩石遮挡追踪，并以强前向相函数加入暖色空气散射。
7. Buffer A 把当前线性样本加到上一帧 RGB 样本和；Image 用全局 `iFrame+1` 得到均值，依次执行曝光式放大、伪 ACES、有色幂调整、暗角和近似 gamma。

### 关键算法

**1. 本例的路径积分是三段固定预算的混合渲染器。** `pathtrace()` 维护 `acc` 与 `abso`，但并不为每个 BSDF 显式返回 `f*cos/pdf`；岩石和水面方向采样、太阳直射、天空终端及水下吸收共同组成作品级估计。它符合[固定反弹随机路径积分与吞吐量更新](../公共逻辑/固定反弹随机路径积分与吞吐量更新.md)的状态骨架，却没有 Russian roulette、MIS 或严格统一的 PDF 账本，三段耗尽时直接保留已经累计的辐射量。

**2. 跨帧状态保存样本和，而不是均值。** Buffer A 末尾执行 `current + texture(previous)`，Image 再除以 `iFrame+1`，属于[随机积分的跨帧累积与历史有效性](../公共逻辑/随机积分的跨帧累积与历史有效性.md)中的精确样本和协议。它没有相机、时间或分辨率重置判定；场景虽把岩石保持静态，但随机数和帧号持续变化，若反馈中断或帧号与历史长度不一致，亮度会立刻错误。

**3. SDF 追踪同时受距离阈值、远平面和硬循环预算控制。** `trace()` 从 `t=0.01` 开始，最多 128 次计算 `map= min(rock,water)`，在 `t>100` 或 `abs(d)<0.001` 时停止；起点位于水下时，全局 `traceIn<0` 令 `water()` 返回 9999，只追岩石以便介质内部出射。若 128 步耗尽但 `t<100`，函数仍返回该距离，调用方会把未收敛点误当命中；这与[SDF光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)的显式命中状态相比是重要实现边界。

**4. 自然岩壁的成本隐藏在每次场查询内部。** `rock()` 总会执行七轮折叠反演 `fractal()`，靠近表面时还可能执行四层导数噪声位移和切片；`water()` 靠近表面时最多叠三层波纹。最坏三次命中下，主追踪最多 384 次 `map`，三次法线共 12 次、材质判别再 3 次，共 399 次 `map`；加上材质判别和吸收的 6 次独立 `water`，以及三次太阳阴影和一次空气散射共 256 次 `trace2` 岩石查询，完整上界为 655 次 `rock` 与 405 次 `water` 调用，而不是只写“128 步”。

**5. 两个命名为 BRDF/BSDF 的函数都不是完整微表面模型。** 岩石 `sampleRockBRDF()` 以 `1-moisture` 为概率，在余弦漫反射与完美镜面反射间切换，却只返回底色，没有 NDF、几何项、Fresnel、混合 PDF 或概率补偿。水面 `sampleWaterBSDF()` 用 IOR 1.01 的 Schlick/全反射判断抽反射或折射，再加 0.01 随机方向扰动；它没有 roughness 参数、GGX、metallic、透射 PDF 或界面两侧通量校正。`bsdf.a` 保存分支概率，却在主循环中只被当作“大于零”的有效标志。

**6. 太阳直射与介质颜色承担主要可读性。** 非水面顶点用扰动后的太阳方向做 `trace2()`，只有走满 20 单位才加入 `12.5*suncolor*max(n·l,0)*albedo*abso`。水下传播则乘 `exp(-t*(3,1.5,1)*1.5)`，红通道衰减最快，形成蓝青水体。这里没有面积光 PDF、MIS 权重、环境 IBL、预过滤贴图或 BRDF LUT；太阳盘扰动仅是软化方向的经验采样。

**7. 显示链先在线性域平均，再做经验映射。** `ACES()` 是常见五参数拟合，前面固定乘 8.5；随后 `pow(col,(1,1.035,1.115))` 做轻微色偏，暗角再乘 0.75～1，最后 `pow(1/2.2)`。输入贴图不存在，因而没有 sRGB 解码问题；但这仍不是带曝光标定和标准输出变换的完整色彩管理。

### 难点效果怎样形成

河谷观感由“七轮分形岩壁 + 近表面切片/位移 + 三层水波 + 高频凹凸法线”建立几何细节，再由“湿度驱动反射概率 + 三段随机路径 + 太阳显式可见度 + 水下吸收 + 前向空气散射”建立材质与空间层次，最后靠长时间样本和与伪 ACES 隐藏单帧噪声。它看起来像 PBR 水景，但核心是多种受控近似的组合，并没有统一微表面 BSDF。

删除 `fragColor += texture(iChannel0, ...)` 后，岩石、水面、太阳和雾的结构在单帧仍然存在，但 Image 仍除以不断增长的 `iFrame+1`，画面会逐帧变黑；这直接验证通道 0 保存的是样本和。若只关闭 `trace2()` 太阳可见度，天空终端和水面反射仍在，岩壁朝阳高光与空气散射光束会消失，场景会显著变平。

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

### 历史当前代码阅读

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
