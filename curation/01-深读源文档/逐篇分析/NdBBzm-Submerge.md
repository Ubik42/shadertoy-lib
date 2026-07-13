# Submerge

```yaml
id: NdBBzm
name: Submerge
author: Xor
source_url: https://www.shadertoy.com/view/NdBBzm
local_folder: assets/love-top-1000/000115-NdBBzm-Submerge
thumbnail: assets/love-top-1000/000115-NdBBzm-Submerge/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_submerge_sound_feedback
```

## 简介

Submerge 是一个水下氛围 shader，包含视觉多 buffer 和 Sound pass。Buffer A 用噪声距离场、折射率、雾化和高光建立水体画面，后续用多级 `fibonacci_blur()` 做柔和 bloom；Sound pass 生成低频 rumble 式合成音。适合作为“水下后处理”“shader 合成声音”的样本。

## 视觉理解

这是一个水下/贴近水面的抽象水体实验。画面上方有强烈暖色高光，像从水面上方透下来的夕阳或灯光；下方是深色水体和雾化散射，整体靠模糊、bloom 和折射制造“被水包住”的感觉。它不是写实海浪，而是用低频水面形变和多层模糊做出沉浸式水下氛围。

这个 shader 还包含 Sound pass，会生成低频 rumble 式的合成声音。视觉和声音都比较简洁，适合作为“shader 合成音频 + 水体氛围 + 多级 blur 后处理”的样本。

原始标签：underwater。

## 代码理解与教学拆解

### 当前代码阅读

结构是 Buffer A、Buffer B、Buffer C、Common、Image、Sound。Buffer A 负责主水体渲染，Common 提供跨 pass 的 `fibonacci_blur()` 和 `TINT`，Buffer B/C/Image 逐级做模糊和 bloom，Sound 生成音频。

Buffer A 用 `value()` 和 hash 系列函数生成噪声，`dist(p)` 给出近似水体/水面距离，`normal()` 对距离场采样求法线。主 ray 从屏幕空间生成，经过 y/z 旋转后让相机随 `iTime*.2` 前进。循环约 50 步找到水面附近后，用折射率 1.333 近似水介质，叠加 spec、fog 和灰度水体颜色，输出给后处理链。

Common 的 `fibonacci_blur()` 是这个作品视觉气氛的关键。Buffer B 对 Buffer A 做半径约 6 的 blur，Buffer C 再对 Buffer B 做更大尺度 blur，Image pass 继续使用约 216 的 blur 半径，把原图、小半径模糊和大半径辉光合成。最终效果不是靠复杂几何，而是靠折射水面 + 大尺度屏幕空间扩散。

Sound pass 标注为 Rumble。`mainSound()` 使用 280Hz 正弦和从蓝噪声纹理采样出的噪声值混合，产生较低沉的持续音。它不是外部音乐流，也不是跟画面 FFT 联动，而是 shader 自己合成的简单声音层。

Pass 结构：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0: buffer `4dXGR8`<br>1: buffer `XsXGR8`<br>2: buffer `4sXGR8` | 0: `4dfGRr` |
| Buffer A | buffer | `buffer_a.glsl` | - | 0: `4dXGR8` |
| Buffer B | buffer | `buffer_b.glsl` | 0: buffer `4dXGR8` | 0: `XsXGR8` |
| Common | common | `common.glsl` | - | - |
| Buffer C | buffer | `buffer_c.glsl` | 0: buffer `4dXGR8`<br>1: buffer `XsXGR8` | 0: `4sXGR8` |
| Sound | sound | `sound.glsl` | 0: texture `cb49...0ec.png` | - |

### 教学拆解建议

- 用本地 WebAudio 播放确认 sound pass 输出音量、左右声道和点击授权流程。
- 可作为“水下氛围 + shader 声音”的代表样本加入 audio 查询回归。
- 二次深读时重点看 `fibonacci_blur()` 链路和 `dist()`/`normal()` 的水体近似。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面。辅助关联：音频、鼠标、键盘与交互控制、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、云、雾、烟与体积积分。难度 4，定位：参考样本。

学习说明：

Submerge 是一个水下氛围 shader，包含视觉多 buffer 和 Sound pass。Buffer A 用噪声距离场、折射率、雾化和高光建立水体画面，后续用多级 `fibonacci_blur()` 做柔和 bloom；Sound pass 生成低频 rumble 式合成音。适合作为“水下后处理”“shader 合成声音”的样本。

学习要点：
- 简单水面距离场可以配合折射率、fog 和 spec 做出水下空间感，重点不是复杂波浪，而是“被水包住”的氛围。
- 多级 `fibonacci_blur()` 是视觉主角：小半径 blur 保留局部扩散，大半径 blur 负责把强光铺成水体散射感。
- 视觉 pass 与 Sound pass 解耦，声音作为低频 rumble 氛围层存在，不需要和画面 FFT 严格同步。
- 大半径 blur 放到后处理链，比在主 raymarch 中模拟真实体积散射更便宜，也更容易调艺术风格。
- 这条适合和海面 shader 分开学：它讲水下包裹、辉光扩散和声音氛围，不讲完整海浪几何。

练习方向：
- 第一阶段只写 Buffer A。用近似水面距离、折射率 1.333、fog 和太阳高光做出水下基础色，并输出 normal、fog、spec、dist 调试图。
- 第二阶段拆 `dist()` 与折射。单独显示近似距离场、折射偏移和水下颜色吸收，确认空间感来自氛围近似而不是复杂海浪几何。
- 第三阶段拆 `fibonacci_blur()`。做 16/32/64 tap 三档，对比采样数对水下柔光、噪点、半径、性能和高光扩散的影响。
- 第四阶段搭多级 blur 链路。按 Buffer B、Buffer C、Image 逐级叠加模糊，观察强光如何从局部亮点扩散成环境光晕。
- 第五阶段把小半径 blur 和大半径 blur 分开开关。小半径保留局部扩散，大半径负责水体包裹感；两者混在一起很难判断问题来源。
- 第六阶段实现独立 Sound pass。用正弦、噪声和低频调制合成 rumble，测试浏览器音频授权、音量、左右声道和循环稳定性。
- 第七阶段做贡献对照。关闭 Sound、关闭大半径 blur、关闭折射、关闭 fog 分别截图，判断水下包裹感主要由哪层建立。
- 第八阶段写类型边界。标注它是水下氛围 + 多级模糊后处理 + shader 合成声音，不是海面波浪、真实 ocean renderer 或 FFT 音频响应。
- 做 blur 半径分解图：原始 Buffer A、6px 小半径、较大半径、216px 最终大半径分别显示，并叠加高光区域 mask。Submerge 的“水下感”很大一部分来自屏幕空间扩散，需要让学习者看见扩散链路。
- 建立采样预算表：16/32/64 tap、不同半径、半分辨率/全分辨率、是否双向采样分别记录噪点、拖影、帧耗时和高光铺开程度。大半径 blur 的艺术效果和性能成本必须一起学。
- 单独测试 Sound pass：输出 280Hz 正弦、噪声纹理项、混合 rumble 三段音频，并记录音量归一化、点击授权和循环时的爆音风险。合成声音也需要工程验证。
- 与音频响应 shader 对照：本篇声音是自行合成氛围，视觉不读 FFT；Waves Remix 之类是读取音乐频谱驱动画面。二者都属于 audio，但学习目标完全不同。
- 前端学习展示建议增加“视觉链路”和“声音链路”两个 tab：视觉 tab 看 Buffer A/B/C/Image，声音 tab 看波形、频谱和播放状态。这样更符合它的跨 pass 管线本质。

### 学习拆解与前端展示补充

- 推荐学习定位：这是水下氛围、多级 blur 和 shader 合成声音的跨 pass 样本，不应按完整海浪几何学习。
- 前端分 tab 展示：视觉链路看 Buffer A 水体近似、Buffer B/C blur、Image 大半径 bloom；声音链路看 280Hz 正弦、噪声项、rumble 混合和播放状态。
- 关键对照：关闭折射、关闭 fog、关闭小 blur、关闭大 blur、关闭 Sound 五种模式能说明水下包裹感和声音氛围分别来自哪里。
- 运行条件：Sound pass 需要浏览器音频授权，视觉大半径 blur 对采样实现敏感；页面应保留播放/静音/频谱/波形检查。
- 前端展示建议：做成“Submerge 水下氛围管线页”，用原始画面、小 blur、大 blur、最终 bloom 四格图解释氛围合成。

## 其他信息

### 可复用技巧

- 简单水面距离场可以配合折射率、fog 和 spec 做出水下空间感。
- 多级 `fibonacci_blur()` 适合做柔和水体 bloom 和光晕。
- 视觉 pass 与 Sound pass 解耦，声音可以作为氛围层单独生成。
- 大半径 blur 放到后处理链，比在主 raymarch 中模拟体积散射更便宜。
- `TINT` 统一控制水体色调，方便快速试不同水下颜色。

### 局限

- 声音只是低频合成 rumble，不代表完整配乐或复杂音频分析。
- 画面主要靠后处理扩散，几何水面细节不多。
- 如果查看器没有启用 sound pass 或浏览器音频未授权，只能看到视觉部分。
- 大半径 blur 对分辨率和采样实现比较敏感，本地预览需要抽检实际表现。

### 二次复查记录

这篇适合放在“水下氛围 / 后处理 bloom / shader sound”的章节。它不是完整海洋模拟，而是把一个噪声水面距离函数、折射高光、多级 blur 和低频声音拼成“沉入水中”的感受。学习重点应放在管线合成，而不是寻找复杂水波物理。

`Buffer A` 的 `dist(p)` 用 10 层 value noise 近似水面高度，返回 `water + 0.5 - p.y`。这不是严格 SDF，但足够让 50 步 march 接近水面。命中后 `normal()` 对 `dist` 做四点采样，`refract(ray,nor,1.333)` 用水折射率近似折射方向，`spec = exp(dot(ref,sun)*9-9)` 只保留靠近光源方向的亮斑，再乘以随距离衰减的 fog。

气氛主要由 `fibonacci_blur()` 完成。Common 里用 64 个样本按旋转矩阵和递增半径分布采样；`Buffer B` 小半径 blur，`Buffer C` 用负半径方向做更大尺度扩散，`Image` 再对第三层做 216 半径的最终 bloom。结果是强光不只停在命中点，而是像水体散射一样铺开。

Sound pass 很简单但分类上重要。`mainSound()` 不是外部 musicstream，也不分析 FFT，而是把 280Hz 正弦和噪声纹理采样混合成 rumble。它说明 Shadertoy 的 sound pass 可以作为氛围层独立合成，但这类声音和视觉没有严格同步逻辑。

手册中可把它与真实水体章节区分：如果目标是海面几何、反射和波浪，应该看 ocean/water surface 条目；如果目标是水下包裹感、柔光扩散和声音氛围，本篇的多级后处理更直接。

### 质量审计记录

- 分类确认：当前 `natural.water-ocean` 合理，但它更准确的教学标签应是“水下氛围 + 多级模糊后处理 + shader 合成声音”。它不是海面波浪或真实 ocean renderer。
- 技术可信度：现有分析正确区分了 Buffer A 的水体近似、多级 `fibonacci_blur()`、最终 bloom 合成和 Sound pass。需要持续标注 `dist()` 不是严格 SDF，声音也不是 FFT 音乐驱动。
- 学习价值：适合作为跨 pass 管线案例。读者可以从主渲染、两级 blur、最终合成、Sound pass 这条链路理解 Shadertoy 多缓冲如何把简单水面扩展成完整氛围。
- 对照关系：可和 Seascape/海面几何案例区分，也可和 Audio Eclipse/Fractal Audio 对照。前者讲水面形体，本篇讲水下包裹感和声音氛围；音频案例里本篇负责展示“自己合成声音”而不是“读取音乐”。
