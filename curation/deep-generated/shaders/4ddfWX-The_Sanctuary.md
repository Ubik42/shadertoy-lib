# The Sanctuary

```yaml
id: 4ddfWX
name: The Sanctuary
author: srtuss
source_url: https://www.shadertoy.com/view/4ddfWX
local_folder: assets/love-top-1000/000136-4ddfWX-The_Sanctuary
thumbnail: assets/love-top-1000/000136-4ddfWX-The_Sanctuary/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_sanctuary_sound_texture
draft_source: curation/generated/shaders/4ddfWX-The_Sanctuary.md
```

## 视觉判断

画面是一个暗色圣所或地下神殿：倾斜石墙、地面圆形洞口、悬浮球体、冷暖两组灯光和少量漂浮光点共同营造冥想/仪式感。视觉不是大场景，而是一个封闭空间内的 SDF 结构和材质贴图。

原始标签包括：sound, music, art, temple, meditation, ambiance。作者注释说明这个作品最初是 soundshader 实验，音乐先行，视觉来自音乐在脑中唤起的图像。

## 代码理解

这是 Image + Sound 双 pass。Image pass 的 `iChannel0` 是石材/噪声纹理：`_media/media/a/10eb4fe0ac8a7dc348a2cc282ca5df1759ab8bf680117e4047728100969e7b43.jpg`。`scene(p, details)` 返回 `vec2(distance, material)`，用墙面、地板、横梁、圆形洞口和随时间轻微摆动的球体组合出圣所空间。

`normal()` 用差分求法线，`trip()` 是 triplanar 纹理投影，按法线方向混合 `pos.yz`、`pos.xz`、`pos.xy` 三个投影。命中后根据 material 区分建筑和球体，二者都用纹理差分扰动法线。最终用两盏灯叠加漫反射、specular、环境遮蔽和中心强光，再加 20 个小光点做空间尘埃/粒子。

Sound pass 是完整的 shader music。`inst0()` 是 FM bell，`inst2()` 是由多个 `voc()` 组成的 vowel choir，`inst4()` 是带噪声扰动的 squarewave-ish 乐器。`penta()` 把随机音符映射到五声音阶，`choir()` 叠加两个八度和泛音，`snare()` 做带假混响尾巴的鼓，`echo()` 用 tempo-synced 多 tap delay 生成空间感。`mainSound()` 将 echo、choir、snare 和立体声矩阵混合成最终声音。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture `_media/media/a/10eb4fe0ac8a7dc348a2cc282ca5df1759ab8bf680117e4047728100969e7b43.jpg` | - |
| Sound | sound | `sound.glsl` | - | - |

## 重写简介

一个“氛围音乐驱动视觉”的代表样本。视觉侧是中等复杂度 SDF 室内空间和 triplanar 纹理，音频侧则有清晰的乐器、音阶、合唱、鼓和 echo 结构，适合作为 sound pass 支持能力的重点参考。

## 可复用技巧

- `scene()` 返回 material id，可在单次 SDF 命中后区分建筑和悬浮物。
- Triplanar 纹理加微分法线扰动，能让简单 SDF 墙面获得石材细节。
- Sound shader 可以先写乐器函数，再用音阶映射和 delay 组织完整氛围曲。
- 视觉里的漂浮粒子和中心强光能把小型室内 SDF 做出空间深度。

## 局限

- Image pass 的 raymarch 是固定 60 步，没有明显的远裁剪和 miss 分支保护，复杂视角下成本和稳定性一般。
- 纹理只提供表面细节，不包含真实法线贴图或 PBR 材质。
- 音乐结构较完整，但本地实际听感仍依赖浏览器 WebAudio 启动、buffer 生成时间和用户播放授权。

## 二次复查记录

The Sanctuary 应放在“shader music 主导的氛围场景”章节。它不是视觉复杂度最高的 SDF 神殿，而是一个声音先行的作品：作者先做 soundshader，再把音乐唤起的空间感落成暗色圣所、悬浮球、中心光和漂浮粒子。教学时应把它作为音画一体样本，而不是只看 Image pass。

视觉侧的 `scene(p, details)` 用少量 SDF 组成空间：倾斜墙面、地板、横梁、圆孔和随时间摆动的球体，并返回 material id。`trip` 对石材纹理做 triplanar 投影，命中后再用相邻采样差分轻微扰动法线，让简单墙面获得粗糙石材质感。两盏灯、specular、环境遮蔽、中心强光和 20 个小光点共同建立“暗处有体积”的氛围。

音频侧更值得拆。`inst0` 是 FM bell，`inst2` 通过多个 `voc` 叠出 vowel choir，`inst4` 生成 squarewave-ish 泛音；`penta` 把随机数约束到五声音阶，`choir` 叠两个八度和泛音，`snare` 加入假混响尾巴，`echo` 做 tempo-synced 多 tap delay。整个 Sound pass 有乐器、音阶、和声、节奏和空间延迟，结构完整。

复刻学习路径应该是：先做一个简单 SDF 室内空间；加 triplanar 纹理和两盏灯；再写一个最小 FM bell/choir；最后用 echo 和视觉光点把声音空间感反馈到画面。这样比直接看完整代码更容易理解为什么画面“像圣所”。

## 后续复查重点

- 前端主题补充 `sound-pass`, `shader-music`, `temple-sdf`, `triplanar-texture`, `ambient-music`。
- 抽样验证本地 WebAudio 播放和音频状态栏显示。
- 与其它 sound/music shader 建立专题索引，分出“视觉为主”和“音乐为主”样本。
- 教学书中可将它列为“音乐为主、视觉配景”的代表，与纯视觉 raymarch 场景分开。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4ddfWX-The_Sanctuary.md`
- Local folder: `assets/love-top-1000/000136-4ddfWX-The_Sanctuary`
- Thumbnail: `assets/love-top-1000/000136-4ddfWX-The_Sanctuary/thumbnail.jpg`

## 质量审计记录

审计结论：这是音乐先行的 Sound pass 氛围场景案例，视觉为中等复杂度 SDF 圣所和 triplanar 石材。源码没有明确统一许可证。它应放在 systems.audio-interaction / shader music scene 节点，并与 SDF indoor scene 交叉引用。

教学拆解应先看 Sound pass：FM bell、vowel choir、squarewave-ish 乐器、五声音阶、snare 和 tempo-synced echo 组成完整氛围音乐；视觉侧 `scene` 返回距离和材质 id，`trip` 做 triplanar 纹理，法线差分、两盏灯、中心强光和漂浮粒子负责把小空间做出仪式感。它说明 shader music 可以先建立情绪，再由视觉配景响应。

质量边界：视觉纹理只是石材细节，不是完整 PBR；音乐播放依赖 WebAudio 启动和生成时长。手册中应把它作为“音乐为主、视觉配景”的代表，不要只按 SDF 神殿阅读。
