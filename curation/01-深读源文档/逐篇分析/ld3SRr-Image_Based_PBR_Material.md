# Image Based PBR Material

```yaml
id: ld3SRr
name: Image Based PBR Material
author: Bers
source_url: https://www.shadertoy.com/view/ld3SRr
local_folder: assets/love-top-1000/000218-ld3SRr-Image_Based_PBR_Material
render_sample: artifacts/render-samples/ld3SRr-Image_Based_PBR_Material.png
deep_status: reviewed_visual_and_code
```

## 简介

一个 Shadertoy 版 image based PBR 材质实验。它用滑杆控制材质参数，用 buffer 生成 roughness/scratch 贴图，再通过 cubemap HDR 重映射、GGX/Schlick Fresnel 和 importance sampling 在一个金属球上模拟粗糙环境反射。

## 视觉理解

截图是一个高反射材质球放在模糊建筑环境中，球面有粗糙金属反射和划痕感，右上角还有四个竖向滑杆。它的重点不是几何，而是用 Shadertoy 的 cubemap/texture 限制去模拟游戏引擎里的 image based lighting。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
函数 f缓冲区A(像素坐标):
    上一帧参数 = f采样(上一帧缓冲区A, (0, 0)); 参数 = f有效则取值(上一帧参数, 默认参数)
    [1] 如果鼠标位于右上滑杆区: 参数[f横向选择滑杆(鼠标)] = f纵向滑杆值(鼠标)
    滑杆图层 = f绘制四条滑杆(像素坐标, 参数, 鼠标)
    输出 = f靠近原点(像素坐标) ? 参数 : 滑杆图层
函数 f缓冲区B(像素坐标):
    当前参数 = f采样(当前帧缓冲区A, (0, 0)); 纹理坐标 = 3 * 像素坐标 / 分辨率
    [2] 粗糙噪声 = f四层三线性噪声导数(2 * 纹理坐标, 当前参数.x)
    划痕 = f单线划痕(2 * 纹理坐标) + f六层划痕(纹理坐标 + 0.25)
    划痕 += f六层划痕(1.7 * 纹理坐标 + 0.35) + f两条单线划痕(纹理坐标)
    输出 = (粗糙噪声.xyz, 0.3 * 划痕)
函数 f追踪球(射线起点, 射线方向):
    行进距离 = 0; 表面距离 = 50
    最多循环 50 次:
        表面距离 = f球距离(射线起点 + 行进距离 * 射线方向)
        如果 f绝对值(表面距离) < 0.001 或 行进距离 > 50: 结束循环
        行进距离 += 表面距离
    返回 f命中记录或天空(行进距离, 表面距离, 射线方向)
函数 f粗糙环境镜面(视线, 法线, 粗糙度):
    中心方向 = f反射(-视线, 法线)
    [3] 循环 5 个伪随机方向: 随机和 += f环境双贴图采样(f重要性方向(中心方向, 粗糙度), 角度) * f环境镜面方程(...)
    循环 15 个固定方向: 固定和 += f环境双贴图采样(f重要性方向(中心方向, 粗糙度), 角度) * f环境镜面方程(...)
    返回 0.25 * 随机和 + 0.75 * 固定和
函数 f图像输出(像素坐标):
    当前参数, 滑杆图层 = f读取当前缓冲区A(像素坐标)
    射线起点, 射线方向 = f相机射线(像素坐标, 鼠标或时间)
    [4] 命中 = f追踪球(射线起点, 射线方向)
    粗糙数据 = f两次三向采样(当前帧缓冲区B, 1.5 * 命中点, 命中.法线)
    粗糙度 = 粗糙数据.a + 0.25 * f饱和(粗糙数据.r + 粗糙数据.g + 粗糙数据.b - 1 + 当前参数.y)
    [5] 材质颜色 = f粗糙环境镜面(视线, 命中.法线, 粗糙度)
    材质颜色 += 当前参数.w * f附加方向光镜面(视线, 命中.法线, 粗糙度 + 0.01)
    如果 命中.材质编号 == 天空: 材质颜色 = f采样(清晰环境立方体贴图, 射线方向)
    [6] 显示颜色 = f幂(材质颜色 * f暗角(像素坐标), 0.4545)
    输出 = (f混合(显示颜色, 滑杆图层.rgb, 滑杆图层.a), 1)
```

### 逻辑梳理

1. Buffer A 从自己的上一帧 `(0,0)` 读取四个滑杆值；首次无有效历史时使用默认值，然后把状态写回原点附近像素，其余像素写右上角滑杆的 RGBA 图层。
2. Buffer B 在当前帧读取 Buffer A：第一个滑杆控制噪声空间尺度；它把四层三线性噪声的导数写入 RGB，把多组线段划痕强度写入 A，形成一张供球面三向投影的粗糙度数据图。
3. Image 当前帧同时读取 Buffer A、Buffer B、清晰 cubemap 和模糊 cubemap；像素先建立围绕原点球体旋转的相机射线，再最多推进 50 次区分球面与天空。
4. 即使命中天空，源码仍先执行材质函数；球面位置和法线会对 Buffer B 做两次三向投影，也就是 6 次纹理采样，组合出每点不同的粗糙度。
5. 粗糙镜面围绕理想反射方向取 5 个伪随机方向和 15 个固定方向；每个方向各采清晰/模糊 cubemap，并用 IBL 分支的 Fresnel 与几何项加权。
6. 第四个滑杆还可加入一个固定方向的解析镜面项；当前材质路径始终传 `metallic=true`，因此画面是铝复折射率着色的纯镜面球，没有漫反射底色。
7. 天空像素最终被清晰 cubemap 覆盖，球面颜色则乘暗角并做 2.2 幂律显示压缩，最后在显示空间叠加 Buffer A 的滑杆 UI。

### 关键算法

**1. 单像素反馈同时承担参数状态和 UI 图层。** Buffer A 的 `iChannel0` 是自身上一帧，`SLIDER_init` 每个像素都采样一次 `(0,0)`；长度大于 `0.001` 时继承历史，否则保留 `(0.30,0.75,0,0.10)`。鼠标只要处在滑杆矩形内就更新参数，并不检查按键状态。靠近 `(0,0)` 的一个像素写四参数，其余区域写透明或滑杆图层；Buffer B 与 Image 读取的是本帧已生成的 Buffer A。删除这次自反馈后，参数每帧都会退回默认值，鼠标离开滑杆区域便无法保持调整结果。

**2. Buffer B 输出的是“噪声导数 + 划痕”，不是现成的标量 roughness。** `NOISE_volumetricRoughnessMap` 连续调用 4 次 `NOISE_trilinearWithDerivative`，每次从通道 2 的二维噪声纹理取 4 个 RG 样本重建三维体素角，共 16 次通道 2 采样；最终只返回导数 `yzw`。划痕路径调用 15 次 `MAT_scratchTexture`，每次取通道 1 两次，共 30 次采样，再加一次 Buffer A 参数读取，所以 Buffer B 每像素总计 47 次纹理采样。`processSliders` 和噪声函数内部还各缩放一次全局尺度；内部硬编码的 `sliderVal`、`rayLen`、`f=iTime`、矩阵 `R/R2` 对最终结果无有效控制，`MAT_triplanarScratches` 也从未调用。这些是遗留/死代码边界。

**3. 20 个方向是经验重要性采样，不是带 PDF 的无偏积分。** `PBR_importanceSampling` 用
\[
\theta=\arctan\!\left(\frac{r\sqrt{\xi_1}}{\sqrt{1-\xi_1}}\right),\qquad \phi=2\pi\xi_2
\]
把方向绕理想反射向量旋转，其中 \(r\) 是粗糙度，\(\xi\) 是固定或哈希序列。5 样本组只覆盖分布前 75%，15 样本组限制第一维到 0.5；两组内部先各自平均，最终权重化简为 25% 与 75%。哈希不含帧号，所以所谓“随机组”是随像素/反射方向变化但时间稳定的伪随机图案。源码没有显式 PDF、`BRDF*cos/PDF`、路径 throughput、bounce 或 MIS 权重，不能把这 20 个样本解释成标准路径追踪估计器。

**4. 球体追踪的失败协议不完整。** `TRACE_geometry` 复用 [SDF 光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)，球 SDF 最多查询 50 次，以 `abs(dist)<0.001` 或 `t>50` 停止；只有 `dist>0.01 || t>50` 才判天空。若恰好耗尽 50 次而最后距离不大于 `0.01`，它仍可能被当成球面命中。法线没有再差分，而直接用 `normalize(hitPosition)`，这只因几何是原点球才成立。Image 对天空也调用 `MAT_apply`，所以最坏仍执行后续全部粗糙度和环境采样，最后才用背景覆盖。

**5. 名为 PBR 的核心实际是金属镜面 BRDF/IBL 近似。** 非 IBL 分支计算 GGX NDF \(D=\alpha^2/[\pi((N\cdot H)^2(\alpha^2-1)+1)^2]\)、Schlick 形式几何项 \(G\) 和 Fresnel；IBL 分支却明确令 `D=1`，再用 `sinT` 与软化分母经验修正。`MAT_apply` 始终传 `metallic=true` 和铝的复折射率 \(n,k\)，没有 diffuse、`kD` 或金属度纹理。导体 Fresnel 代码还以 `NdotV` 构造角度，而不是常见的 `VdotH` 精确复数 Fresnel。Buffer B 的 alpha 与 RGB 两次三向投影后直接相加，最终 roughness 没有再钳制到 `[0,1]`，高划痕区域可能进入公式标称范围之外。每个环境方向调用一次该经验镜面方程，另有 1 次可选方向光方程，总上界 21 次 `PBR_Equation`。

清晰/模糊环境采样也不是引擎式预过滤 cubemap：20 个方向每个都分别采通道 2、3，共 40 次 cubemap 采样，再按方向偏角混合；清晰图先 `pow(2.2)`，模糊图保持原值，两者再做任意 HDR 高亮重映射。Image 还执行 6 次 Buffer B 三向采样、1 次背景清晰 cubemap 采样以及通常 2 次 Buffer A 采样，所以普通非原点像素最坏为 49 次纹理采样；原点状态像素少一次 UI 采样，为 48 次。

**6. 后处理与 UI 在不同意义的颜色空间中拼接。** 环境先经过各自不一致的幂次“线性化”和 HDR 重映射，球面结果乘暗角后统一做 `pow(0.4545)`；这里没有标准分段 sRGB、ACES 或曝光控制。Buffer A 的 UI RGB 随后才按 alpha 混入，因此 UI 保持显示颜色，而不是参与 HDR 光照。这个顺序适合工具界面，但不能视为严格线性工作流。

### 难点效果怎样形成

球面的粗糙金属感由三层共同形成：Buffer B 的低频噪声导数让反射模糊度成片变化，alpha 划痕制造细而亮/暗的局部粗糙变化，20 个方向的双 cubemap 采样把理想镜面扩成稳定但带图案的反射瓣。复折射率给反射染上铝色，清晰/模糊图之间的角度混合则掩盖了没有标准 mip 预过滤的资源限制。

把 `roughnessBuffer.w` 替换为 0，并删除 Buffer B 中五组 `scratchTex` 累加后，球体轮廓、环境内容和大尺度粗糙变化仍在，但细长划痕造成的反射破碎会消失；再把 15 个固定样本循环关闭，只剩 5 个伪随机样本，反射仍大致跟随环境，却会出现更明显的空间颗粒和方向欠采样。两项验证分别定位“材质纹理细节”和“积分稳定性”的来源。

## 其他信息

### 可复用技巧

- 没有预滤波 cubemap 时，可用 importance sampling 近似粗糙反射。
- 材质控制 UI 可以单独放在 buffer，并用第一个像素持久化滑杆值。
- roughness 不只是标量，和 triplanar scratch/noise 结合后材质可信度会明显提升。

### 局限

- 源码标注 Creative Commons Non-commercial license。
- 依赖两张 cubemap、噪声纹理和 roughness buffer；不是纯程序材质。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：Shader 内应用、小游戏、GUI 与文字系统、纹理、Cubemap、视频与外部媒体、多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：参考样本。

学习说明：

一个 Shadertoy 版 image based PBR 材质实验。它用滑杆控制材质参数，用 buffer 生成 roughness/scratch 贴图，再通过 cubemap HDR 重映射、GGX/Schlick Fresnel 和 importance sampling 在一个金属球上模拟粗糙环境反射。

学习要点：
- 这条是 Shadertoy 里的 IBL 材质实验台，几何只是球，重点是粗糙环境反射和可调材质参数。
- Buffer A 保存并绘制 roughness、sky color、分析灯等滑杆值，把材质控制从主渲染中分离出来。
- Buffer B 程序生成 roughness/scratch map，让粗糙度成为表面纹理，而不是一个全局常数。
- `PBR_Equation` 覆盖 GGX、geometry term、金属复折射率 Fresnel 和 dielectric Fresnel，是 IBL 着色核心。
- 缺少预滤波 cubemap 时，`PBR_visitSamples` 用随机+固定 importance sampling 在 sharp/blur cubemap 间混合近似粗糙反射。

练习方向：
- 第一阶段做最小材质实验台。只保留滑杆和材质球，将 slider 值写入 Buffer A 的状态像素，并在 Image pass 读取，确认 UI 状态和渲染状态解耦。
- 第二阶段导出 slider 调试页。分别显示 roughness、sky color、分析灯等参数值和屏幕 UI 位置，避免主渲染里混入交互逻辑。
- 第三阶段生成 roughness/scratch map。用噪声、线段划痕、layered scratches 和 triplanar scratches 生成 Buffer B，比较全局 roughness、纹理 roughness 和 scratch roughness 对反射清晰度的影响。
- 第四阶段实现 PBR 方程调试。分别输出 GGX、Fresnel、geometry term、diffuse/metal 分支和最终 specular，检查金属与电介质 Fresnel 的差别。
- 第五阶段做 cubemap 粗糙反射。没有预滤波 mip 时，用随机样本 + 固定样本 importance sampling 在 sharp/blur cubemap 之间近似粗糙反射，比较样本数、噪点和稳定性。
- 第六阶段做参数矩阵。横向调 roughness，纵向调 metallic，再叠加 scratch map 强度，形成材质球截图表。
- 第七阶段和极简 PBR 对照。把本条与 `Physically-based SDF` 对比，整理直接光 BRDF、环境光 IBL、粗糙反射采样、可调材质 UI 的学习顺序。
- 第八阶段写资源与许可边界。标注它依赖两张 cubemap、噪声纹理和 roughness buffer；源码为非商业许可，不能当作纯程序材质或自由复用模板。

### 学习拆解与前端展示补充

- 增加 material-lab pass flow。展示 Buffer A slider state/UI、Buffer B roughness/scratch map、Image sphere PBR shading 和 cubemap 依赖。
- 做 DFG-term inspector。分别输出 GGX distribution、Fresnel（金属复折射率/电介质 Schlick）、geometry term、diffuse/specular、roughness map 和 final BRDF。
- 建 IBL-sampling debugger。显示 sharp cubemap、blur cubemap、随机 5 样本、固定 15 样本、采样方向分布、roughness 对反射模糊的影响和噪声。
- 做 material-parameter matrix。横向 roughness、纵向 metallic/sky color/scratch strength，生成材质球对照表。
- 前端展示建议：提供 BufferA/B/Image pass split、slider state inspector、roughness/scratch texture preview、DFG term tabs、IBL sample lobe overlay、noncommercial license badge 和“Shadertoy IBL 材质实验台非纯程序/可商用模板”提示。

### 二次复查记录

这篇适合放在“实时 PBR / image based lighting”的进阶小节。它的画面只有一个金属球，但代码关注的是游戏引擎式材质系统如何在 Shadertoy 的限制下成立：没有预滤波 cubemap、没有标准材质面板、没有离线 roughness map，也要让粗糙金属反射、环境 HDR 和划痕质感可控。

三 pass 分工很清楚。Buffer A 负责滑杆 UI，并把四个滑杆值写到第一个像素供其他 pass 读取；Buffer B 生成 roughness/scratch buffer，包含线段划痕、layered scratches、triplanar scratches 和体积噪声粗糙度；Image pass 只渲染一个 SDF 球，但在 `MAT_apply()` 中把 roughness buffer、IBL 采样和附加分析光合成到材质上。这个结构很适合说明“材质实验台”应把交互参数、材质纹理和最终着色拆开。

PBR 部分的核心是 `PBR_Equation()`。它用 GGX distribution、Schlick/Disney 风格 geometry term、金属复折射率 Fresnel 或 dielectric Fresnel 计算 BRDF。对金属球，`F_ALU_N/F_ALU_K` 近似铝的复折射率，因此高光颜色不是简单白色；对 IBL 路径，函数把 distribution 外移，并用近似角度范围参与归一化。虽然不是完整工业级 PBR，但公式结构已经覆盖 D、F、G 三个关键部分。

Shadertoy 限制下最有教学价值的是 `PBR_visitSamples()`。正常引擎会用预滤波环境贴图和 BRDF LUT，这里只能从 sharp/blur 两张 cubemap 中取样，于是用 5 个随机样本加 15 个固定样本围绕反射方向做 importance sampling，并根据采样角度在清晰/模糊环境之间混合。这个方法会有抖动和采样花纹，但能直观展示 roughness 如何把镜面反射扩散成模糊环境。

手册中可把它和 `Cook-Torrance` 连起来：`Cook-Torrance` 是直接光 BRDF 参数教学，`Image Based PBR Material` 是同一类微表面思想进入环境光照和材质纹理后的版本。学习路径应先理解 D/F/G 和 Fresnel，再看本篇如何把 roughness map、cubemap HDR remap、importance sampling 和 UI 控制拼成可调材质实验。

### 质量审计记录

审计结论：这篇应归入 image-based PBR material lab / cubemap importance sampling / noncommercial reference。它的几何只是一个球，真正主题是 Shadertoy 中模拟引擎式 IBL 材质实验台。

教学手册中建议按三 pass 数据流讲：Buffer A 保存并绘制四个 slider；Buffer B 生成 roughness/scratch map，包括线段划痕、layered scratches、triplanar scratches 和体积噪声切片；Image 的 `MAT_apply` 从 roughness buffer 取表面粗糙度，用 `PBR_Equation` 计算金属 Fresnel/GGX/geometry 项，再用 `PBR_visitSamples` 在 sharp/blur cubemap 间做随机+固定 importance sampling，弥补没有预滤波 mip cubemap 的限制。

质量边界：源码明确 Creative Commons Non-commercial (NC) license，并引用多篇 PBR/IBL 资料。知识库可学习 IBL 采样和材质实验台结构，但不能把源码并入通用可商用模板。
