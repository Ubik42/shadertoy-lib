# Paper scroll

```yaml
id: WtjGRc
name: Paper scroll
author: Ping2_0
source_url: https://www.shadertoy.com/view/WtjGRc
local_folder: assets/love-top-1000/000141-WtjGRc-Paper_scroll
thumbnail: assets/love-top-1000/000141-WtjGRc-Paper_scroll/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code
```

## 简介

Paper scroll 是一个纸片剪贴风 2D 视差插画 shader。`ground` 用圆/椭圆距离组合草地和山丘，多层 `GRND` 以不同速度平移形成视差；`cloud` 和 `sdLine` 生成云朵、悬挂线、线影和云影；`txc` 把纸张纹理混入基础颜色。metadata 中的 SoundCloud 只是页面配乐，不驱动画面。

## 视觉理解

这是一个纸片剪贴风 2D 视差插画 shader，画面由圆/椭圆距离形状、草地/山丘图层、悬挂线、云影、纸张纹理和横向视差组成。它应作为 paper cutout / 2D parallax / 风格化插画案例学习，不是体积云、UI 系统或音乐可视化。

原始标签包括：2d, paper, cutting。

原始描述线索：Made with paper, scissors and a little thread. Soundcloud music : Jamal Green - Equilinox game music

## 代码理解与教学拆解

### 当前代码阅读

代码结构初判为 single image pass，复杂度为 medium。

主要技术归类为：sdf-distance-field: SDF / distance field；lighting-materials: lighting / material shading；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：147
- GLSL 字节数：5878
- 主要函数名：`cloud`, `ground`, `mainImage`, `sdLine`

- bufferReads: 0
- textureSamples: 2
- loops: 0
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 3
- lightingMentions: 2
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/0c7bf5fe9462d5bffbd11126e82908e39be3ce56220d900f633d58fb432e56f5.png<br>1:musicstream https://soundcloud.com/jamalgreenmusic/wonderful-waltz?in=jamalgreenmusic/sets/equilinox-full-soundtrack | 0:4dfGRr |

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染。辅助关联：2D 形状函数、mask 与抗锯齿、音频、鼠标、键盘与交互控制、纹理、Cubemap、视频与外部媒体。难度 3，定位：案例样本。

学习说明：

Paper scroll 是一个纸片剪贴风 2D 视差插画 shader。`ground` 用圆/椭圆距离组合草地和山丘，多层 `GRND` 以不同速度平移形成视差；`cloud` 和 `sdLine` 生成云朵、悬挂线、线影和云影；`txc` 把纸张纹理混入基础颜色。metadata 中的 SoundCloud 只是页面配乐，不驱动画面。

学习要点：
- `ground` 用圆/椭圆距离组合草地和山丘，多层横向速度差形成轻量 2D 视差。
- `cloud` 用几个圆和 `sdLine` 组织云朵、悬挂线、线影和云影。
- `txc` 将纸张纹理混入基础色，是建立剪纸颗粒质感的关键。
- SoundCloud 是页面配乐信息，不驱动画面；主体是图层关系、阴影和纸张纹理。

练习方向：
- 第一阶段建立地面图层。实现 `ground()` 和多组 `GRND` 圆/椭圆山丘层，用不同横向速度形成前中远景视差，并单独开关每层检查遮挡顺序。
- 第二阶段制作悬挂云。用 `cloud()` 的圆形组合和 `sdLine()` 画云朵、悬挂线、线影和云影，逐项调阴影偏移，确认线、云体、投影服从同一光源方向。
- 第三阶段接纸张纹理。用 `txc()` 让天空、山丘、地面和云都混入同一纸张颗粒；关闭纹理对比，确认风格来自颗粒、阴影和图层关系，而不是复杂几何。
- 第四阶段整理合成顺序。按天空渐变、远山、中景草地、前景地面、悬挂云的顺序合成，做一版图层编号调试色训练可解释合成。
- 第五阶段调剪纸阴影。为每个图层增加轻微偏移阴影和颜色压暗，比较无阴影、统一阴影、分层阴影三种版本，观察纸片厚度感如何建立。
- 第六阶段参数化纸卷舞台。把横向滚动速度、图层高度、阴影长度、云绳位置和纸张纹理强度做成参数表，观察视差过强时如何变成普通横版卷轴。
- 第七阶段设计学习变体。把山丘替换成城市天际线、海浪或森林，只保留圆/线距离形状、纸张纹理和视差层级，验证这套插画语法的迁移能力。
- 第八阶段写音频边界。确认 SoundCloud 只是页面配乐；若要做音频响应，另行把音量接到图层位移、云高度或颜色饱和度，并保持核心视觉可静态复现。
- 做剪纸图层规范表：每层列出形状函数、主色、纸张纹理强度、阴影偏移、滚动速度和遮挡顺序。这个 shader 很适合作为 2D 风格化插画的图层模板。
- 增加视差舒适度测试：低速、中速、高速三档横向滚动，观察前景是否抢主体、云绳是否跳动、背景是否像贴图滑动。视差动画要服务纸卷舞台感，而不是单纯展示速度差。
- 设计前端图层开关：天空、远山、地面、云体、悬挂线、阴影、纸张纹理分别可开关。人类学习剪纸风时，逐层开关比只看最终画面更有价值。

## 其他信息

### 可复用技巧

- 多层 `GRND` 以不同速度平移即可形成轻量 2D 视差，不必搭 3D 场景。
- `cloud()` 用几个圆和线段就能做出剪纸云、悬挂线、线影和云影。
- `txc()` 将纸张纹理混进基础颜色，是建立 paper cutout 质感的关键。
- 风格化插画可先分前景/中景/背景图层，再用阴影和颗粒统一材质。
- SoundCloud 只是页面配乐；要做音频响应版本需要另行把音量接到图层位移或颜色。

### 局限

- 本地预览需要正确处理 `musicstream` 通道；若源码未实际采样，应在文档中把它和核心视觉链路区分开。

### 二次复查记录

复查日期：2026-07-03

这是一个“纸片剪贴风”的 2D 程序动画，不是音乐可视化。metadata 描述里有 SoundCloud 音乐，但源码画面只采样 `iChannel0` 纸张/噪声纹理，没有读取 musicstream 通道。知识库里应把它标为 paper cutout、2D parallax、procedural clouds。

源码关键路径：

- 单 Image pass，主要函数是 `ground()`、`cloud()`、`sdLine()` 和 `mainImage()`。
- `ground()` 通过多个宏 `GRND1` 到 `GRND5` 组合椭圆/圆形距离，分层绘制草地/山丘，并用不同速度横向平移形成视差。
- `txc(c,n,f)` 把基础颜色与 `texture(iChannel0, op*f).r` 混合，制造纸张颗粒。
- `sdLine()` 来自 2D distance function，用来画云朵上方细线和线的阴影。
- `cloud()` 用三个圆的最小距离组成简单云形，再分别绘制线影、云影、云体和悬挂线。
- `mainImage()` 依次画天空渐变、地面层和多组不同速度/高度的云，实现轻量横向滚动动画。

可学习点：

- 适合学习“纸艺风”不是靠真实图片拼贴，而是简单距离场形状 + 纹理颗粒 + 阴影关系。
- 视差来自不同层的时间速度差，代码短且非常直观。
- 如果本地音乐资源缺失，不影响画面主体；音乐只是 Shadertoy 页面配乐信息。

### 质量审计记录

审计结论：这是纸片剪贴风 2D 视差插画案例，不是云体积、音乐可视化或 UI 系统。它应放在 composition.style-illustration / paper cutout 风格章节，用来讲“简单距离形状 + 纸张纹理 + 分层视差”。

教学拆解应按图层读：`ground()` 用多个圆/椭圆距离组合草地和山丘，多个 `GRND` 宏以不同速度横向平移形成视差；`cloud()` 用几个圆的最小距离做云朵，再用 `sdLine()` 画悬挂线、线影和云影；`txc()` 把基础颜色与纸张纹理混合，提供剪纸颗粒。画面主体只采样纸张纹理，musicstream 是页面配乐信息，不驱动画面。

质量边界：它是轻量插画动画，不是物理云、不做真实纸张模拟，也没有音频响应。手册中应用它说明风格化 shader 可以从图层关系、阴影和纹理颗粒建立质感。
