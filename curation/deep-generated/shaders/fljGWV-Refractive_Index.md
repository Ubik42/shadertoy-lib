# Refractive Index

```yaml
id: fljGWV
name: Refractive Index
author: NuSan
source_url: https://www.shadertoy.com/view/fljGWV
local_folder: assets/love-top-1000/000142-fljGWV-Refractive_Index
thumbnail: assets/love-top-1000/000142-fljGWV-Refractive_Index/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_feedback_refraction
draft_source: curation/generated/shaders/fljGWV-Refractive_Index.md
```

## 视觉判断

Refractive Index 是一个折射/色散 laser shader。缩略图中有一个旋转的透明 SDF 物体，内部穿过一条强光激光，画面呈现 RGB 分离、颗粒噪声和反馈拖尾，像玻璃晶体中被折射的彩色光束。

原始标签包括：translucency, laser, live, chromab。

原始描述线索：现场 live coding 后整理，代码里也保留了 livecode.demozoo release party 和 Twitch 来源说明。

画面完全程序生成，不依赖外部媒体；Buffer A 自读上一帧做降噪和残影，Image 只负责 tone/gamma 后处理。

## 代码理解

代码结构为 self-feedback Buffer A + Image，复杂度为 medium。Buffer A 先追踪激光在折射几何中的碰撞点和方向，再把激光线段加入场景 SDF 并从摄像机 raymarch，最后混合上一帧；Image 做 `smoothstep` 和 gamma。

主要技术归类为：SDF raymarching、refraction/reflection fallback、chromatic aberration by per-pixel IOR、laser path accumulation、capsule SDF light beams、temporal feedback denoising。

- GLSL 行数：208
- GLSL 字节数：5269
- 主要函数名：`box`, `caps`, `map`, `map2`, `rnd`, `rot`, `mainImage`

- bufferReads: 0
- textureSamples: 2
- loops: 4
- noiseMentions: 3
- raymarchMentions: 1
- sdfMentions: 15
- lightingMentions: 2
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

核心链路：

- `map(p)` 定义折射物体。`scene` 每 10 秒切换一次：场景 0 是旋转 cube 和 sphere 的组合 `max(box(p2,vec3(3)),1.2-length(p))`；另一个分支是 KIFS 风格的反复旋转、abs、平移后混合球/盒。
- `caps(p,p1,p2,s)` 用 capsule SDF 表示激光在两个碰撞点之间的线段。
- 第一次 raymarch 从 `s2=vec3(10,0,0)` 发射激光，方向约为 `vec3(-1,sin(time)*0.1,0)`。碰到 `map` 表面时记录 `points[pid]`，用差分估计法线，调用 `refract` 计算下一段方向；全反射时 fallback 到 `reflect`。
- 每个像素的 `ior=(rnd(uv+fract(time*.1))-0.5)` 略有不同，`diff=1.3-vec3(1+id,0.45+abs(id),1-id)` 把折射率差异映射为 RGB 色散。
- `points` 最多存 10 个激光碰撞点，最后追加远端点形成出射线段。
- `map2(p)` 同时返回折射几何和激光 capsule 的距离，并在靠近激光线段时累加 `atm += 0.013/(0.05+abs(d3))*smoothstep(4,0.3,d3)`，产生体积光/辉光。
- 第二次 raymarch 从相机 `vec3(0,0,-10)` 出发，使用 `map2` 看到折射物体和激光。命中折射几何时复用同一个 IOR 算折射方向，继续 march。
- `mumu=mix(rnd(...),1,.9)` 是轻微 dither，用于减少 banding。
- 最终 `col=diff*atm`，再与上一帧 `prev` 按 `mix(col, prev, 0.7)` 混合，减少噪声并形成残影。
- Image pass 从 Buffer A 读取颜色，做 `smoothstep(0.01,0.9)` 和 `pow(...,0.4545)`。

## 重写简介

Refractive Index 是一个“先追激光路径，再从相机看折射场”的小型 multipass 折射样本。它用随机 IOR 近似色散，用 capsule SDF 表示激光线段，用上一帧反馈稳定噪声。适合作为折射、色散、体积光和 feedback denoise 的学习条目。

## 可复用技巧

- 把激光路径的碰撞点存到数组，再把相邻点变成 capsule SDF，可以把 ray path 可视化到场景里。
- 每像素轻微扰动 IOR 并映射到 RGB，是低成本 chromatic aberration / dispersion 方法。
- `refract` 失败时 fallback 到 `reflect`，能避免全反射导致路径中断。
- 对 noisy raymarch 结果与上一帧混合，是 live coding 场景中很实用的稳定办法。
- 将重计算留在 Buffer A，Image pass 只做 tone/gamma，结构简单清晰。

## 局限

- IOR 按像素随机，不是物理准确的材料色散；视觉上有效但不是严格光学模型。
- 激光最多记录 10 个点，复杂几何内的多次反射/折射会被截断。
- 反馈混合会造成拖影，适合风格化画面，不适合精准瞬态模拟。
- `scene` 是全局 int，在 shader 中按时间切换，作为教学时要说明两个 geometry 分支。
- thumbnail: assets/love-top-1000/000142-fljGWV-Refractive_Index/thumbnail.jpg
- no external media dependency detected

## 后续复查重点

- 本地预览需确保 self-feedback buffer 生效，否则噪声和亮度会与原作差异很大。
- 适合归入 raymarching-sdf、lighting-materials、postprocessing、multi-pass-feedback。
- 可作为“液态玻璃/折射光束/色散”的检索参考之一。

## 二次复查记录

这条是折射专题中很有价值的“小型光路可视化”案例。它不是从相机直接看透明物体就结束，而是先从激光源发射一条射线，在 `map` 的折射几何中记录最多 10 个碰撞点；相邻碰撞点再由 `caps` 变成 capsule SDF，交给 `map2` 作为可见激光线段。也就是说，第一阶段生成“光的路径几何”，第二阶段才让相机看到这些路径。

色散和反馈都是风格化工程取舍。每像素 `ior` 用随机值轻微扰动，RGB 的 `diff` 根据 IOR 差异偏移，产生 chromatic aberration/dispersion；`refract` 失败时 fallback 到 `reflect`，避免全反射导致路径中断；`atm` 在靠近 laser capsule 时累积体积光；最后与上一帧 `mix(col, prev, 0.7)` 降噪并形成残影。Image pass 只做 tone/gamma。

教学手册里应把它放在“折射、色散、激光路径、feedback denoise”的交叉点。它适合启发液态玻璃、激光穿晶体、彩色折射光束等效果，但不能当作物理光学模型：IOR 是 per-pixel 随机，路径数量有限，feedback 有拖影。学习重点是两阶段思路：先追路径，再把路径变成可渲染几何。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/fljGWV-Refractive_Index.md`
- Local folder: `assets/love-top-1000/000142-fljGWV-Refractive_Index`
- Thumbnail: `assets/love-top-1000/000142-fljGWV-Refractive_Index/thumbnail.jpg`

## 质量审计记录

审计结论：这是折射几何中先追踪激光路径、再把路径变成可见 capsule 光束的 feedback raymarch 案例，源码没有明确统一许可证。它应放在折射/色散/激光路径可视化与 multipass-feedback 的交叉章节。

教学拆解应分两阶段：第一阶段从激光源发射 ray，命中 `map` 后记录碰撞点、估计法线、用 `refract` 得到下一段方向，全反射时 fallback 到 `reflect`；第二阶段用相邻 points 构造 `caps` 激光线段，并在 `map2` 中与折射几何一起被相机 raymarch 看到。per-pixel IOR 扰动和 RGB `diff` 提供风格化色散，`atm` 负责靠近光束的体积光，上一帧混合负责降噪/残影。

质量边界：IOR 随机并非物理材料色散，路径点数有限，feedback 会拖影。手册中应强调“先追光路，再把光路几何化”的两阶段思路。
