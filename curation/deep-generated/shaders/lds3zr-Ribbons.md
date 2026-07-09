# Ribbons

```yaml
id: lds3zr
name: Ribbons
author: XT95
source_url: https://www.shadertoy.com/view/lds3zr
local_folder: assets/love-top-1000/000130-lds3zr-Ribbons
thumbnail: assets/love-top-1000/000130-lds3zr-Ribbons/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_music_ribbons
draft_source: curation/generated/shaders/lds3zr-Ribbons.md
```

## 视觉判断

画面是黑色空间里的几条霓虹色曲线 ribbon：橙色、蓝色、紫色轨迹在地面附近发光，亮度和宽窄随音乐频段变化。缩略图能看到明显的音频可视化特征，而不是固定动画。

原始描述是“Some colored ribbons who are illuminated by the sound.” 原始标签包括：3d, distancefield, musicsync, ribbons。

## 代码理解

这是 Buffer A + Image 的两段式 shader。Buffer A 是主体渲染 pass，输入为本地 mp3 的 `music` 纹理。`ribbon1..4()` 用 box SDF 描述四条沿 z 方向延伸、中心随 `sin/cos` 摆动的细长 ribbon；`scene()` 取地面和四条 ribbon 的最小距离。

`mainImage()` 在 Buffer A 中采样音乐频谱：低频 `20/256` 和 `50/256` 混成 `bass`，中频还读取 `32.4/256`、`64.8/256`、`80/256`。这些值分别控制相机高度和四条 ribbon 的发光强度。`Raymarche()` 做 64 步 SDF 前进，`getN()` 算法线，`AO()` 做简易环境遮蔽。

Image pass 不改变内容，只对 Buffer A 做 FXAA。它来自 reinder/FXAA 示例，读取周围像素亮度后选择抗锯齿后的颜色。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer Buffer A | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:music mirrored mp3 | 0:4dXGR8 |

## 重写简介

一个音乐 FFT 驱动的 SDF ribbon 可视化。核心在 Buffer A：音乐频段决定 ribbon 发光和相机微动；最终 Image pass 只负责 FXAA 后处理。

## 可复用技巧

- 音乐纹理可以按 `x=freq/256, y=0.25` 读取频谱 bin，用不同频段驱动不同物体。
- 用窄 box SDF 叠加沿 z 的三角函数偏移，可以快速生成发光曲线/ribbon。
- 发光强度使用 `1/(distance*k+bias)` 形式，能让细线产生类似 bloom 的亮边。
- 把昂贵的主体渲染放在 Buffer A，再由 Image pass 做 FXAA，是可复用的后处理结构。

## 局限

- 视觉效果依赖本地 mp3 和 WebAudio analyser；如果音乐纹理回退为 synthetic FFT，节奏会和原作不同。
- `Raymarche()` 的 `step` 参数没有实际使用，循环步数固定为 64。
- 只有频谱驱动，没有节拍检测或长期音频状态记忆。

## 后续复查重点

- 用本地查看器播放该 shader，确认 mp3 解码、FFT texture 和 FXAA 链路都生效。
- 与其他 `music` / `musicstream` 样本对比，整理音频纹理采样惯例。
- 可以截一组有声/静音对比图，帮助说明音频输入对视觉的影响。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/lds3zr-Ribbons.md`
- Local folder: `assets/love-top-1000/000130-lds3zr-Ribbons`
- Thumbnail: `assets/love-top-1000/000130-lds3zr-Ribbons/thumbnail.jpg`

## 二次复查记录

### 学习定位

这个 shader 应该放在“音乐频谱驱动 SDF 轨迹 / ribbon 可视化”这一类。它是音频输入在 shader 里的典型用法：从 music texture 读取几个固定频段，把低频、中频分别映射到相机和不同颜色 ribbon 的发光强度。

### 源码确认

Buffer A 是主体。`ribbon1` 到 `ribbon4` 都是沿 z 方向延伸的窄 box SDF，中心位置由不同的 `sin/cos` 曲线摆动。`scene` 取地面和四条 ribbon 的最小距离，`Raymarche` 用固定 64 次以内的 SDF 前进，`getN` 做差分法线，`AO` 沿法线采样遮蔽。

音乐采样集中在 Buffer A 的 `mainImage`：`texture(iChannel0, vec2(20./256., .25))` 和 `50./256.` 组成 bass，其他频段 `32.4/256`、`64.8/256`、`80./256` 控制不同 ribbon 颜色。发光项是 `color/(ribbon(p-n*.01)*20.+.75)*pow(freq,2.)`，距离越近越亮，音频越强越亮。Image pass 只对 Buffer A 做 FXAA。

### 和相邻案例的区别

它和 `Fractal Audio 01` 都依赖音频，但映射方式不同：这里是频谱驱动多个可识别对象的亮度和相机微动；Fractal Audio 是音频进入分形参数空间。它更适合学习音频可视化的频段分配和物体绑定。

### 学习建议

读它时先用常数替代所有音频采样，确认四条 ribbon 的几何；再恢复各个频段。当前工程音频支持验证时，这类 `music` 输入样本很适合作为测试用例，因为静音和有声画面差异非常明显。

## 质量审计记录

审计结论：这是 music texture 驱动 SDF ribbon 的代表样本，应放在 systems.audio-interaction / frequency-band-driven geometry 节点。它不是背景音乐叠加，而是把低频和中频频谱直接绑定到相机微动、发光强度和不同 ribbon 颜色。

教学拆解应先断开音频：`ribbon1..4()` 都是沿 z 延伸的窄 box SDF，中心由不同 `sin/cos` 曲线摆动；`scene()` 把地面和 ribbon 距离取最小，Buffer A 负责 raymarch、法线、AO 和发光。恢复音频后再看 `texture(iChannel0, vec2(freq/256., .25))` 的采样惯例，bass 与几个中频 bin 分别控制颜色亮度。Image pass 只做 FXAA，说明音频响应和几何都在 Buffer A。

质量边界：画面强依赖 music/mp3 和 WebAudio FFT，静音或 synthetic FFT 会明显改变节奏；没有节拍检测或长期音频状态。手册中应把它作为本地音频支持的测试样本和频段绑定案例。
