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
draft_source: curation/generated/shaders/3sffzj-VOLUMETRIC_CLOUD.md
```

## 视觉判断

画面是蓝天中一朵白色厚云，云底柔和、边缘蓬松，像云体渲染技术 demo。默认不是云海场景，而是一个可用鼠标环绕观察的单个 volumetric cloud。

原始标签包括：raymarching, noise, cloud, lighting, perlin, volumetric, worley, phase, density, beerlambert。Common 中源码许可为 MIT。

## 代码理解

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

## 重写简介

一个教学价值很高的体积云实现。它先在 Buffer A 生成可插值的 Perlin-Worley 3D 噪声 atlas，用 Buffer C 做云分布图、Buffer B 管相机状态，再在 Image pass 中对云 AABB 做密度积分、太阳方向遮挡、Beer-Lambert 衰减、HG 相位和 blue-noise 抖动。

## 可复用技巧

- 没有 WebGL 3D texture 时，可以用 2D atlas 存 3D 噪声体。
- cloud map、shape noise、detail noise 分层控制，比单一 noise 更可控。
- Buffer B 用少量像素存相机/鼠标状态，是 Shadertoy 多 pass 交互常见技巧。
- primary ray 和 light ray 分开积分，是体积云光照的核心结构。
- blue noise + golden ratio frame offset 能显著降低 banding。

## 局限

- 资源链路复杂：缺任一 buffer 或 blue noise texture，质量都会下降。
- 云体限定在 AABB 内，默认是单朵云，不是大范围天气系统。
- 32 步 primary / 10 步 light ray 是质量和性能折中，边缘仍可能有噪声。

## 后续复查重点

- 在 Web 查看器里确认多 buffer 初始化顺序和 self-feedback 是否稳定。
- 输出 Buffer A atlas、Buffer C cloud map 和最终图的三联图。
- 把这条和 `Real time PBR Volumetric Clouds` 建成体积云学习对照：单朵云 vs 云海/大气。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/3sffzj-VOLUMETRIC_CLOUD.md`
- Local folder: `assets/love-top-1000/000135-3sffzj-VOLUMETRIC_CLOUD`
- Thumbnail: `assets/love-top-1000/000135-3sffzj-VOLUMETRIC_CLOUD/thumbnail.jpg`
