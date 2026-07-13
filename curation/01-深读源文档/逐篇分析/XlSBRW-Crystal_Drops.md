# Crystal Drops

```yaml
id: XlSBRW
name: Crystal Drops
author: spolsh
source_url: https://www.shadertoy.com/view/XlSBRW
local_folder: assets/love-top-1000/000146-XlSBRW-Crystal_Drops
thumbnail: assets/love-top-1000/000146-XlSBRW-Crystal_Drops/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_texture_input
```

## 简介

Crystal Drops 是一个多 pass 透明液滴光学 shader。它用 metaball SDF raymarch 出晶体水滴，通过 cubemap 做环境折射/反射，再把深度交给后处理 pass 生成锐化、景深、bokeh、色差、畸变和胶片颗粒。知识库中适合作为“液态玻璃/透明液滴”“DOF bokeh 后处理”“cinematic optical shader”的参考。

## 视觉理解

本地缩略图是电影画幅中的透明晶体液滴：前景大水滴折射出环境，远处多个小液滴被景深虚化，画面带蓝冷色调、色差、暗角和黑边。它应归入 refractive droplets、metaball raymarching、DOF/bokeh postprocess、chromatic aberration，而不是太空或火焰。

原始标签包括：3d, raymarching, metaballs, dof, bokeh, chromatic, aberration, pulfrich, sharpen, multipass, tonemaper, klos。

原始描述线索提到 UE4 Protostar demo、Virgill 的 Liquid Carbon、鼠标相机和 Pulfrich effect，说明它是光学/后处理导向的多 pass 演示。

## 代码理解与教学拆解

### 当前代码阅读

代码结构为 Buffer A + Buffer B + Image，复杂度为 medium。A 负责 raymarch 透明液滴并输出颜色+深度，B 根据深度做锐化和 bokeh DOF，Image 做桶形畸变、色差、胶片颗粒、gamma 和暗角。

主要技术归类应收敛为：metaball droplets、refractive raymarching、cubemap environment refraction、depth output for DOF、bokeh blur、sharpen filter、barrel distortion、chromatic aberration、film grain、cinematic letterbox。

- GLSL 行数：412
- GLSL 字节数：11718
- 主要函数名：`Hash22`, `PrintInt`, `SampleDigit`, `barrelDistortion`, `bokeh`, `calcNormal`, `calcTime`, `depthToMask`, `env`, `filmGrainColor`, `hash41`, `mainImage`, `map`, `nrand`, `setCamera`, `sharpen`, `smin`, `spline`, `tonemapping`

- bufferReads: 0
- textureSamples: 13
- loops: 5
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 7
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer01.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:cubemap /media/a/488bd40303a2e2b9a71987e48c66ef41f5e937174bf316d3ed0e86410784b919.jpg | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png | 0:XsXGR8 |

核心链路：

- `buffer_a.glsl` 的 `map` 从一个主球开始，再用 12 个随机偏移的小球通过 `smin` 组合成液滴/metaball 形体，并叠加细小 sine 扰动。
- 命中后用 `calcNormal` 得到法线，计算反射 `rl` 和折射 `rr`，再沿内部步进估计吸收 mask `a`，最后用 cubemap 环境在反射/折射方向之间混合。
- Buffer A 的 alpha/第四通道写入近似 camera-depth，给后续 DOF 使用。
- `buffer_b.glsl` 先做邻域 sharpen，再用 `depthToMask` 生成景深 mask，`bokeh` 以 golden angle spiral 采样并取 max 形成高亮散景。
- `image.glsl` 对 Buffer B 做 barrel distortion 和 chromatic aberration，RGB 分别偏移采样，再叠加 film grain、gamma、vignette 和可选 FPS 数字。
- 画幅裁切通过 `cas` 判断实现，避免 DOF/色差采样污染黑边。

### 教学拆解建议

- 用本地 viewer 验证鼠标控制相机和 Pulfrich/景深观感。
- 可把 A/B/Image 三段整理成“液滴渲染 -> DOF -> 电影化后处理”的流程图。
- 若用户要求“液态玻璃”，这条可以作为透明液滴/折射材质的重要参考。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体。难度 5，定位：参考样本。

学习说明：

Crystal Drops 是一个多 pass 透明液滴光学 shader。它用 metaball SDF raymarch 出晶体水滴，通过 cubemap 做环境折射/反射，再把深度交给后处理 pass 生成锐化、景深、bokeh、色差、畸变和胶片颗粒。知识库中适合作为“液态玻璃/透明液滴”“DOF bokeh 后处理”“cinematic optical shader”的参考。

学习要点：
- 主形体和多个小球用 smooth min 组合，可以快速生成液滴聚合/晶体泡泡质感。
- 透明材质不一定要完整路径追踪；用环境 cubemap + 反射/折射混合 + 内部吸收 mask 就能得到强烈光学感。
- 第一 pass 输出 depth，第二 pass 用 depth mask 做 DOF，是 Shadertoy 多 pass 后处理的清晰模板。
- Golden angle spiral bokeh 适合有限采样下做柔和散景。

练习方向：
- 第一阶段只实现 Buffer A 主体。用一个主球加 12 个移动小球通过 `smin` 形成 metaball 液滴群，先输出基础颜色、法线和 depth，暂时关闭 DOF、色差、畸变和胶片颗粒，确认透明主体的形体和深度通道稳定。
- 第二阶段拆透明近似。用 cubemap 分别显示反射方向 `rl`、折射方向 `rr`、Fresnel 权重和内部吸收 mask，再合成最终液滴材质。这样能确认“液态玻璃”不是只靠 alpha，而是环境反射、折射方向和吸收共同形成。
- 第三阶段把 Buffer A 的第四通道 depth 交给 Buffer B。先单独输出 `depthToMask` 和 CoC 半径调试图，检查前景液滴、背景和焦平面是否分开；再打开 golden-angle bokeh，观察深度如何控制散景扩散。
- 第四阶段比较后处理成本。分别测试 sharpen 关闭/开启、bokeh 采样数 16/40/80、不同散景半径和不同输入分辨率，记录锐化边缘、散景质量、噪点和性能之间的关系。
- 第五阶段逐层打开 Image pass 镜头效果。单独测试 barrel distortion、RGB 色差、film grain、letterbox、gamma 和暗角，记录每个镜头层对“液态玻璃电影感”的贡献，避免把主体材质和镜头包装混在一起解释。
- 最后写清边界：它是 cubemap 环境近似、有限内部吸收和 depth-aware bokeh 组合出的透明液滴，不是物理正确玻璃，没有真实焦散、多次能量守恒或完整折射路径追踪。适合做液态玻璃参考和多 pass 光学教学。

## 其他信息

### 可复用技巧

- 主形体和多个小球用 smooth min 组合，可以快速生成液滴聚合/晶体泡泡质感。
- 透明材质不一定要完整路径追踪；用环境 cubemap + 反射/折射混合 + 内部吸收 mask 就能得到强烈光学感。
- 第一 pass 输出 depth，第二 pass 用 depth mask 做 DOF，是 Shadertoy 多 pass 后处理的清晰模板。
- Golden angle spiral bokeh 适合有限采样下做柔和散景。
- 色差、桶形畸变、胶片颗粒和 letterbox 对“电影镜头”观感贡献很大，应作为整体设计的一部分。

### 局限

- 环境折射依赖 cubemap 输入，换环境会显著改变液滴视觉。
- DOF pass 有 80 次 bokeh 采样，分辨率高时成本不低。
- 光学是近似方案，没有真实多次折射、焦散或厚玻璃能量守恒。

### 二次复查记录

这条是“液态玻璃/透明液滴”方向里非常完整的多 pass 样本。Buffer A 负责真实主体：`map` 以一个主球为基础，用 12 个移动小球和 `smin` 拼成 metaball 液滴群，再叠加微小 sine 扰动让表面不完全光滑。raymarch 命中后，`calcNormal` 给法线，`env` 从 cubemap 取环境，反射 `rl` 与折射 `rr` 通过内部步进得到的吸收 mask 混合，第四通道写入深度。这个 pass 可以独立当作“透明液滴近似渲染”的模板。

Buffer B 是景深/锐化层。`sharpen` 先增强主体边缘，`depthToMask` 把 Buffer A 的深度转成 DOF 半径，`bokeh` 用 80 次 golden angle spiral 采样扩散高光，并用 alpha 记录深度差异造成的散景强度。Image pass 再做镜头语言：`barrelDistortion`、RGB 分离采样形成色差，`filmGrainColor` 加胶片颗粒，letterbox/crop 避免边缘污染。这种分工非常适合教学“主体渲染和镜头后处理不要混在一个函数里”。

它的独特亮点是把近似透明材质做成完整镜头结果，而不是只停留在折射球。学习者可以从它拆出三套可复用模块：metaball 液滴形体、cubemap 环境反射/折射、depth-aware bokeh 后处理。客观边界也要写清：它不是物理正确玻璃，没有焦散、没有严格能量守恒，液滴内部折射是有限步进近似；cubemap 质量和 DOF 采样成本会强烈影响观感。作为“液态玻璃”参考时，它适合提供材质和镜头味道，不适合宣称能真实模拟复杂光学。

### 质量审计记录

审计结论：这是透明液滴/metaball、cubemap 环境折反射、depth-aware bokeh 和电影镜头后处理的多 pass 案例，源码没有明确统一许可证。它应作为“液态玻璃/透明液滴”方向的重要参考。

教学拆解应按 pass 切开：Buffer A 用主球加 12 个小球的 smooth min 生成液滴群，raymarch 后计算法线、反射/折射方向、内部吸收 mask 和 depth；Buffer B 先 sharpen，再用 depthToMask 和 golden angle bokeh 做景深；Image pass 做 barrel distortion、RGB 色差、film grain、letterbox、gamma 和暗角。

质量边界：光学是 cubemap 环境近似，没有真实多次折射、焦散或能量守恒；DOF 80 次采样成本较高，环境 cubemap 决定观感。手册中应拆出 metaball 液滴、环境折反射、depth bokeh 三个可复用模块。
