# VOLUMETRIC CLOUD

```yaml
id: 3sffzj
name: VOLUMETRIC CLOUD
author: alro
source_url: https://www.shadertoy.com/view/3sffzj
local_folder: assets/love-top-1000/000135-3sffzj-VOLUMETRIC_CLOUD
thumbnail: assets/love-top-1000/000135-3sffzj-VOLUMETRIC_CLOUD/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_volumetric_cloud_runtime
```

## 简介

一个教学价值很高的体积云实现。它先在 Buffer A 生成可插值的 Perlin-Worley 3D 噪声 atlas，用 Buffer C 做云分布图、Buffer B 管相机状态，再在 Image pass 中对云 AABB 做密度积分、太阳方向遮挡、Beer-Lambert 衰减、HG 相位和 blue-noise 抖动。

## 视觉理解

画面是蓝天中一朵白色厚云，云底柔和、边缘蓬松，像云体渲染技术 demo。默认不是云海场景，而是一个可用鼠标环绕观察的单个 volumetric cloud。

原始标签包括：raymarching, noise, cloud, lighting, perlin, volumetric, worley, phase, density, beerlambert。Common 中源码许可为 MIT。

## 代码理解与教学拆解

### 当前代码阅读

这是 Common + Buffer A/B/C + Image 的完整体积云管线。

Buffer A 在第一帧生成 Perlin-Worley / Worley 3D 噪声 atlas。atlas 是 6x6 个 34x34 tile，每个 tile 对应 32x32 的 z slice，外围有 halo cell 方便插值；R/G 两个通道存相邻 z 层，后续一次纹理读取即可做层间 mix。Buffer B 只在前几个像素保存相机极角、上一帧鼠标、相机位置、分辨率变化和鼠标按下状态。Buffer C 生成三团重叠圆形组成的 cloud map，控制云在哪里出现。

Image pass 读取三类数据做体积积分。`clouds()` 先用 cloud map 和高度 shaping 得到基础密度，再用 Buffer A 的 Perlin-Worley 主形状和 detail noise carve 掉空洞。`mainRay()` 在云 AABB 内做 32 步 primary raymarch，遇到密度后调用 `lightRay()` 沿太阳方向做 10 步采样，结合 Beer-Lambert、powder effect、双瓣 Henyey-Greenstein 和多重散射近似。为了减少低步数 banding，代码读取 blue noise texture，并把黄金比例偏移叠加到帧序列里。最后用 ACES Filmic tone mapping 和 gamma 输出。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer Buffer A<br>1:buffer Buffer B<br>2:buffer Buffer C<br>3:texture `/media/a/cb49c003b454385aa9975733aff4571c62182ccdda480aaba9a8d250014f00ec.png` | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer self-feedback | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer self-feedback | 0:XsXGR8 |
| Common | common | `common.glsl` | - | - |
| Buffer C | buffer | `buffer_c.glsl` | 0:buffer Buffer B<br>1:buffer self/history | 0:4sXGR8 |

### 教学拆解建议

- 在 Web 查看器里确认多 buffer 初始化顺序和 self-feedback 是否稳定。
- 输出 Buffer A atlas、Buffer C cloud map 和最终图的三联图。
- 把这条和 `Real time PBR Volumetric Clouds` 建成体积云学习对照：单朵云 vs 云海/大气。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Hash、随机、噪声与 fBM、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：参考样本。

学习说明：

一个教学价值很高的体积云实现。它先在 Buffer A 生成可插值的 Perlin-Worley 3D 噪声 atlas，用 Buffer C 做云分布图、Buffer B 管相机状态，再在 Image pass 中对云 AABB 做密度积分、太阳方向遮挡、Beer-Lambert 衰减、HG 相位和 blue-noise 抖动。

学习要点：
- 没有 WebGL 3D texture 时，可以用 2D atlas 存 3D 噪声体。
- cloud map、shape noise、detail noise 分层控制，比单一 noise 更可控。
- Buffer B 用少量像素存相机/鼠标状态，是 Shadertoy 多 pass 交互常见技巧。
- primary ray 和 light ray 分开积分，是体积云光照的核心结构。

练习方向：
- 第一阶段只看 Buffer A。导出 6x6 tile 的 Perlin-Worley/Worley 3D atlas，确认 halo cell、R/G 双 z-slice 插值和 atlas 坐标寻址正确。
- 第二阶段只看 Buffer C。输出三团 cloud map、天气分布和高度 shaping，再把 Image pass 的 `clouds()` 切到大尺度密度 debug。
- 第三阶段拆密度层。逐层打开主形状噪声、detail noise carving 和 `sampleNoise` 性能剪枝，观察云体从团块到空洞边缘的变化。
- 第四阶段实现主 ray。AABB 内做 32 步 `mainRay()`，输出密度、累计 alpha、透过率、实际步数和 early exit 状态。
- 第五阶段实现光 ray。加入 10 步 `lightRay()`，分别开启 Beer-Lambert、powder effect、双瓣 HG 和 multiple scattering 近似，记录每一项对云边亮度和内部阴影的贡献。
- 第六阶段测试抖动策略。对比无 blue noise、固定 blue noise、golden-ratio frame offset 三种起点抖动，记录低步数 banding 与时域噪声差异。
- 第七阶段写管线定位。它是 MIT 授权的单朵体积云完整管线，默认不是天气系统或大范围云海；教学材料应配 Buffer A atlas、Buffer C cloud map 和最终云体三联图。

- 增加 Buffer A atlas inspector。显示 6x6 tile、32x32 core、1 像素 halo、R/G 相邻 z slice、atlas 坐标寻址和 z mix，先验证 2D atlas 如何模拟 3D texture。
- 做 Buffer C cloud map 与高度 shaping 面板。展示三团 cloud map、大尺度分布、云底/云顶修圆、height mask 和 AABB intersection 区间。
- 建密度层 stack。逐层打开 Perlin-Worley 主形、detail noise carving、coverage、`sampleNoise` 剪枝、最终 density 和 early exit，解释云体空洞与边缘来自哪一层。
- 做光照积分图。显示 primary 32 步密度/透射率、light 10 步遮挡、Beer-Lambert、powder effect、双瓣 HG、multiple scattering、blue-noise/golden-ratio 起点抖动。
- 前端展示建议：提供 3D-atlas viewer、cloud-map/height-shaping panel、density-carving stack、primary/light ray graphs、dither/banding comparison、MIT badge 和“单朵 AABB 体积云非天气系统”提示。

## 其他信息

### 可复用技巧

- 没有 WebGL 3D texture 时，可以用 2D atlas 存 3D 噪声体。
- cloud map、shape noise、detail noise 分层控制，比单一 noise 更可控。
- Buffer B 用少量像素存相机/鼠标状态，是 Shadertoy 多 pass 交互常见技巧。
- primary ray 和 light ray 分开积分，是体积云光照的核心结构。
- blue noise + golden ratio frame offset 能显著降低 banding。

### 局限

- 资源链路复杂：缺任一 buffer 或 blue noise texture，质量都会下降。
- 云体限定在 AABB 内，默认是单朵云，不是大范围天气系统。
- 32 步 primary / 10 步 light ray 是质量和性能折中，边缘仍可能有噪声。

### 二次复查记录

复查日期：2026-07-08

复查结论保持：这是库里非常适合讲“体积云从数据到光照”的教学样本。它不是只在 Image pass 里堆 noise，而是先构造可重复采样的 3D 噪声 atlas，再把 cloud map、主形状噪声、细节噪声、光线积分和时间抖动组合成完整云体管线。

教学拆解建议按四层讲：

- 数据层：Buffer A 第一帧生成 6x6 个 tile 的 3D Perlin-Worley / Worley atlas。每个 tile 有 32x32 核心和 1 像素 halo，R 通道存当前 z slice，G 通道存下一层 z slice，因此 Image pass 的 `getPerlinWorleyNoise()` 一次纹理读取就能做 z 方向 mix。
- 形状层：Buffer C 给出大尺度 cloud map，`clouds()` 再按高度把底部和顶部修圆；主 Perlin-Worley 噪声负责大团块，detail noise 负责挖掉边缘和内部空洞。
- 光照层：`mainRay()` 只在云 AABB 内走 primary ray，遇到非零密度才调用 `lightRay()`。`lightRay()` 沿太阳方向估计遮挡，再用 Beer-Lambert、powder effect 和多 octave HG 近似返回入射光。
- 稳定层：低步数会有 banding，所以 Image pass 读 blue noise，并把 golden ratio frame offset 加进初始采样位置；这是用时空抖动换取低步数体积积分稳定性的典型做法。

源码复核补充：

- `insideAABB()` / `getCloudIntersection()` 明确把云限制在 `[-CLOUD_EXTENT, CLOUD_EXTENT]` 与高度区间内，默认是单朵可绕看的云，不是无限云海。
- `clouds(p, cloudHeight, sampleNoise)` 允许 light ray 在累计密度过高后关闭 detail noise，这是一个性能剪枝：阴影估计不需要每一步都采完整细节。
- `multipleOctaves()` 用四组不同衰减的 HG 相函数近似多重散射，直接提升云体暗部的可读性。
- `mainRay()` 使用 `totalTransmittance * (luminance - luminance * transmittance) / sampleSigmaE` 的形式做能量更稳定的积分，比简单 `color += density * light` 更适合教学。

学习定位：

- 适合放在“体积云基础管线”章节，作为从 2D/3D 噪声走向体积积分的桥梁样本。
- 对 AI 检索很有价值的关键词是：Perlin-Worley atlas、halo cells、cloud map height shaping、density carving、primary raymarch、light raymarch、Beer-Lambert、powder effect、two-lobed Henyey-Greenstein、blue-noise dithering。
- 后续对照阅读应配 `Fast Atmosphere` 和 `Photoreal Clouds`：这篇讲单朵云的工程结构，前者讲大气/地形合成，后者更偏路径追踪式体散射。

### 质量审计记录

审计结论：这是 MIT 授权的单朵体积云完整管线案例，应放在 natural.clouds-fog-volume / volumetric cloud pipeline 核心节点。它非常适合讲从 3D 噪声数据到体积光照的全流程。

教学拆解应按四层讲：Buffer A 生成 Perlin-Worley/Worley 3D noise atlas，使用 halo cell 和 R/G 双 slice 支持 z 插值；Buffer C 生成 cloud map 并控制大形分布；Image pass 的 `clouds` 结合高度 shaping、主形状噪声和 detail noise carving 得到密度；`mainRay/lightRay` 分别做 primary raymarch 和太阳方向遮挡，再用 Beer-Lambert、powder effect、HG 相函数、多重散射近似、blue noise 与黄金比例帧偏移稳定画面。

质量边界：默认是 AABB 内单朵云，不是天气系统或大范围云海；多 buffer 初始化、blue noise 和 self-feedback 都会影响质量。手册中应配 Buffer A atlas、Buffer C cloud map 和最终云体三联图。
