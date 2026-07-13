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
```

## 简介

一个“氛围音乐驱动视觉”的代表样本。视觉侧是中等复杂度 SDF 室内空间和 triplanar 纹理，音频侧则有清晰的乐器、音阶、合唱、鼓和 echo 结构，适合作为 sound pass 支持能力的重点参考。

## 视觉理解

画面是一个暗色圣所或地下神殿：倾斜石墙、地面圆形洞口、悬浮球体、冷暖两组灯光和少量漂浮光点共同营造冥想/仪式感。视觉不是大场景，而是一个封闭空间内的 SDF 结构和材质贴图。

原始标签包括：sound, music, art, temple, meditation, ambiance。作者注释说明这个作品最初是 soundshader 实验，音乐先行，视觉来自音乐在脑中唤起的图像。

## 代码理解与教学拆解

### 当前代码阅读

这是 Image + Sound 双 pass。Image pass 的 `iChannel0` 是石材/噪声纹理：`_media/media/a/10eb4fe0ac8a7dc348a2cc282ca5df1759ab8bf680117e4047728100969e7b43.jpg`。`scene(p, details)` 返回 `vec2(distance, material)`，用墙面、地板、横梁、圆形洞口和随时间轻微摆动的球体组合出圣所空间。

`normal()` 用差分求法线，`trip()` 是 triplanar 纹理投影，按法线方向混合 `pos.yz`、`pos.xz`、`pos.xy` 三个投影。命中后根据 material 区分建筑和球体，二者都用纹理差分扰动法线。最终用两盏灯叠加漫反射、specular、环境遮蔽和中心强光，再加 20 个小光点做空间尘埃/粒子。

Sound pass 是完整的 shader music。`inst0()` 是 FM bell，`inst2()` 是由多个 `voc()` 组成的 vowel choir，`inst4()` 是带噪声扰动的 squarewave-ish 乐器。`penta()` 把随机音符映射到五声音阶，`choir()` 叠加两个八度和泛音，`snare()` 做带假混响尾巴的鼓，`echo()` 用 tempo-synced 多 tap delay 生成空间感。`mainSound()` 将 echo、choir、snare 和立体声矩阵混合成最终声音。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture `_media/media/a/10eb4fe0ac8a7dc348a2cc282ca5df1759ab8bf680117e4047728100969e7b43.jpg` | - |
| Sound | sound | `sound.glsl` | - | - |

### 教学拆解建议

- 前端主题补充 `sound-pass`, `shader-music`, `temple-sdf`, `triplanar-texture`, `ambient-music`。
- 抽样验证本地 WebAudio 播放和音频状态栏显示。
- 与其它 sound/music shader 建立专题索引，分出“视觉为主”和“音乐为主”样本。
- 教学书中可将它列为“音乐为主、视觉配景”的代表，与纯视觉 raymarch 场景分开。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制。辅助关联：大型场景组织、材质 ID、模块化与镜头、SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体。难度 5，定位：参考样本。

学习说明：

一个“氛围音乐驱动视觉”的代表样本。视觉侧是中等复杂度 SDF 室内空间和 triplanar 纹理，音频侧则有清晰的乐器、音阶、合唱、鼓和 echo 结构，适合作为 sound pass 支持能力的重点参考。

学习要点：
- 这是音乐先行的音画场景：Sound pass 的 FM bell、vowel choir、snare 和 tempo echo 决定氛围，Image pass 是对音乐空间感的视觉配景。
- `scene(p, details)` 返回 distance 和 material id，用倾斜墙面、地板、横梁、圆孔和悬浮球组织一个小型 SDF 圣所。
- `trip()` 做 triplanar 石材投影，再用纹理差分扰动法线，让简单墙体获得粗糙石面细节。
- 两盏灯、中心强光、AO、specular 和 20 个漂浮粒子共同制造封闭空间的深度，而不是依赖大规模几何。
- Sound pass 的 `penta/choir/echo` 展示了 shader music 的基础编曲结构：音色、音阶、节奏和空间延迟要分层读。

练习方向：
- 第一阶段复刻原创 SDF 室内空间。只含墙面、地面、圆孔、横梁和悬浮球，用 material id 区分建筑和球体。最小版本先建立封闭圣所的尺度、入口和焦点，而不是先堆石材纹理。
- 第二阶段加入 triplanar 石材。给墙面加入三平面纹理和差分法线，比较纯 SDF 平面与石材扰动后的空间质感。调试时单独输出三向投影权重、扰动前法线和扰动后法线。
- 第三阶段建立室内光照。加入两盏灯、中心强光、AO、specular 和少量漂浮粒子，逐项观察小型室内空间如何获得深度。粒子不是随机装饰，它们暗示空气、尺度和中心能量源。
- 第四阶段写最小 FM bell。先让单个钟声音色、包络和音高都可单独听，再加入五声音阶映射，确认声音结构不是随机蜂鸣。这个案例要把 Sound pass 当主角读。
- 第五阶段加入 choir 与 echo。给合唱或钟声加入 tempo-synced echo，调节时间间隔、反馈强度和声像宽度，观察音乐空间感如何影响画面想象。echo 应匹配圣所空间的空旷感。
- 第六阶段做音画联动。让中心强光、悬浮球高度、漂浮粒子亮度、镜头轻微运动或 bloom 强度跟随 Sound pass 的节拍/音符事件，保持视觉作为音乐配景。
- 第七阶段分层演示。分别播放无声视觉、只有音乐、视觉+音乐、音画联动四个版本，观察用户对场景情绪的判断如何变化。这个练习能证明它是音乐先行样本。
- 第八阶段写边界。视觉不需要无限扩张场景规模；重点是 shader music 的音色、音阶、节奏、echo 与中等复杂度 SDF 空间配合。音乐播放依赖 WebAudio 启动和生成时长。

- 增加音画结构图。显示 Sound pass 乐器/音阶/echo、Image pass SDF 圣所、石材纹理、灯光和粒子的职责，强调这是音乐先行的氛围场景。
- 做视觉 SDF 层面板。分别显示墙面、地板、横梁、圆孔、悬浮球、material id、triplanar 投影权重和纹理差分法线。
- 建 Sound pass 拆层。展示 FM bell、vowel choir、squarewave-ish 乐器、penta 五声音阶、snare、tempo echo、stereo mix 和最终波形/频谱预览。
- 做音画联动练习视图。显示无声视觉、纯音乐、视觉+音乐、节拍驱动中心光/粒子/球体运动四种版本，帮助理解音乐如何定义空间情绪。
- 前端展示建议：提供 sound/image pass graph、SDF-material-id viewer、triplanar-normal inspector、shader-music instrument mixer、WebAudio readiness badge、timeline/audio-visual compare 和“音乐为主视觉配景”提示。

## 其他信息

### 可复用技巧

- `scene()` 返回 material id，可在单次 SDF 命中后区分建筑和悬浮物。
- Triplanar 纹理加微分法线扰动，能让简单 SDF 墙面获得石材细节。
- Sound shader 可以先写乐器函数，再用音阶映射和 delay 组织完整氛围曲。
- 视觉里的漂浮粒子和中心强光能把小型室内 SDF 做出空间深度。

### 局限

- Image pass 的 raymarch 是固定 60 步，没有明显的远裁剪和 miss 分支保护，复杂视角下成本和稳定性一般。
- 纹理只提供表面细节，不包含真实法线贴图或 PBR 材质。
- 音乐结构较完整，但本地实际听感仍依赖浏览器 WebAudio 启动、buffer 生成时间和用户播放授权。

### 二次复查记录

The Sanctuary 应放在“shader music 主导的氛围场景”章节。它不是视觉复杂度最高的 SDF 神殿，而是一个声音先行的作品：作者先做 soundshader，再把音乐唤起的空间感落成暗色圣所、悬浮球、中心光和漂浮粒子。教学时应把它作为音画一体样本，而不是只看 Image pass。

视觉侧的 `scene(p, details)` 用少量 SDF 组成空间：倾斜墙面、地板、横梁、圆孔和随时间摆动的球体，并返回 material id。`trip` 对石材纹理做 triplanar 投影，命中后再用相邻采样差分轻微扰动法线，让简单墙面获得粗糙石材质感。两盏灯、specular、环境遮蔽、中心强光和 20 个小光点共同建立“暗处有体积”的氛围。

音频侧更值得拆。`inst0` 是 FM bell，`inst2` 通过多个 `voc` 叠出 vowel choir，`inst4` 生成 squarewave-ish 泛音；`penta` 把随机数约束到五声音阶，`choir` 叠两个八度和泛音，`snare` 加入假混响尾巴，`echo` 做 tempo-synced 多 tap delay。整个 Sound pass 有乐器、音阶、和声、节奏和空间延迟，结构完整。

复刻学习路径应该是：先做一个简单 SDF 室内空间；加 triplanar 纹理和两盏灯；再写一个最小 FM bell/choir；最后用 echo 和视觉光点把声音空间感反馈到画面。这样比直接看完整代码更容易理解为什么画面“像圣所”。

### 质量审计记录

审计结论：这是音乐先行的 Sound pass 氛围场景案例，视觉为中等复杂度 SDF 圣所和 triplanar 石材。源码没有明确统一许可证。它应放在 systems.audio-interaction / shader music scene 节点，并与 SDF indoor scene 交叉引用。

教学拆解应先看 Sound pass：FM bell、vowel choir、squarewave-ish 乐器、五声音阶、snare 和 tempo-synced echo 组成完整氛围音乐；视觉侧 `scene` 返回距离和材质 id，`trip` 做 triplanar 纹理，法线差分、两盏灯、中心强光和漂浮粒子负责把小空间做出仪式感。它说明 shader music 可以先建立情绪，再由视觉配景响应。

质量边界：视觉纹理只是石材细节，不是完整 PBR；音乐播放依赖 WebAudio 启动和生成时长。手册中应把它作为“音乐为主、视觉配景”的代表，不要只按 SDF 神殿阅读。
