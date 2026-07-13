# ᴇ  s  ᴄ  ʜ  ᴇ  ʀ  ᴡ  ᴀ  ᴠ  ᴇ

```yaml
id: wtf3RM
name: ᴇ  s  ᴄ  ʜ  ᴇ  ʀ  ᴡ  ᴀ  ᴠ  ᴇ
author: tdhooper
source_url: https://www.shadertoy.com/view/wtf3RM
local_folder: assets/love-top-1000/000142-wtf3RM-_s_
thumbnail: assets/love-top-1000/000142-wtf3RM-_s_/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_escherwave_feedback
```

## 简介

一个重建模量的 SDF 人物/雕塑 shader。它的重点不是通用 raymarch 框架，而是如何用大量基础隐式体和 smooth boolean 雕出复杂头像，再用螺旋距离场做形式化切割，最后通过自反馈缓存降低静态高成本画面的运行压力。

## 视觉理解

画面是 vaporwave 风格的三维 SDF 场景：青紫/粉色高饱和调色、反射球阵列、人物头部或雕塑轮廓被螺旋切割，视觉上接近“Escher 式人物雕塑 + 波纹反射空间”。它不是水面效果，原自动分类到 water-ocean 是误判。

原始标签包括：escher, helix, vaporwave。描述说明它是 Revision 2019 的 4k exe graphics entry，建模参考过 lnae 的 Ink Drawing，也从 Daz 3D 多边形模型做过视觉追踪。

## 代码理解与教学拆解

### 当前代码阅读

这是 Buffer A 自反馈加 Image 输出的结构。Image pass 只读取 Buffer A 并输出，主要渲染逻辑在 `buffer_a.glsl`。

Buffer A 里保留了 HG_SDF 风格的建模工具函数：`fBox`、`fDisc`、`fHalfCapsule`、`sdRoundCone`、`ellip`、`smin/smax` 等。主体建模由 `mHead()` 完成，里面用大量椭球、圆锥、半胶囊、平面裁剪和 smooth boolean 拼出头骨、脸颊、下颌、鼻子、嘴唇、眼睑、眼球等局部结构。`helix()` 根据极角和 z 方向生成螺旋距离场，`mce()` 把头部距离场与螺旋结构相交/裁剪，形成被螺旋切开的 Escher-wave 主体。

`mBg()` 生成重复背景球/点阵，`map()` 在背景、远平面和主体之间选择最近距离并附带材质 id。`march()` 用最多 300 步的 sphere tracing；碰到背景外壳时可折射并翻转 `inside`，最终用 IQ cosine palette `spectrum()` 按高度/normal 生成彩色材质。`mainImage()` 使用 Buffer A 的上一帧作为缓存：如果上一帧 alpha 非 0 且 `iFrame > 2`，直接返回上一帧，避免持续重算这个昂贵模型。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer `/media/previz/buffer00.png` | 0:4dfGRr |
| Buf A | buffer | `buffer_a.glsl` | 0:buffer `/media/previz/buffer00.png` | 0:4dXGR8 |

### 教学拆解建议

- 截图标注主体头部、螺旋裁剪、背景重复体三层结构。
- 归档到 “SDF 复杂角色建模” 和 “静态昂贵 pass 缓存” 两个索引主题。
- 前端展示时避免把它和海面/水波类 shader 混在一起。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：空间重复、镜像、折叠与分形距离估计、多 Pass 管线、反馈 Buffer 与时间累积、风格化插画、海报、笔触与非真实感渲染。难度 5，定位：参考样本。

学习说明：

一个重建模量的 SDF 人物/雕塑 shader。它的重点不是通用 raymarch 框架，而是如何用大量基础隐式体和 smooth boolean 雕出复杂头像，再用螺旋距离场做形式化切割，最后通过自反馈缓存降低静态高成本画面的运行压力。

学习要点：
- 复杂角色 SDF 可以拆成脸部器官级函数，逐段用 smin/smax 调整局部体积。
- 用 helix() 一类数学距离场裁剪具象模型，可以快速得到强风格化结构。
- 对静态或近静态昂贵画面，可以用自反馈 buffer 缓存第一批帧的结果。
- cosine palette 适合把 normal、高度或材质 id 转成 vaporwave 色带。

练习方向：
- 第一阶段从 `mHead` 抽最小头像。只用椭球、圆锥、半胶囊和平面裁切做头骨、鼻梁、下颌、颈部和粗眼眶，输出灰色材质和法线色。先确认具象体块成立，不让 vaporwave palette 掩盖建模问题。
- 第二阶段逐个器官加细节。嘴唇、眼睑、脸颊、眼球、耳侧切面或装饰裁切每次只加一个，并配距离场灰度、材质 id、步数热力图。练习重点是学习复杂 SDF 雕塑如何靠局部隐式体和 smooth boolean 慢慢堆出识别度。
- 第三阶段单独做 `helix()`。先用螺旋距离场裁切球体和盒体，理解螺旋壳、间距、厚度和相位；再把它与头像做相交/差集，比较数学场如何把具象模型切成形式化 wave/Escher 结构。
- 第四阶段拆背景和调色。背景重复球阵列、cosine palette、normal/高度/id 色带最后再加。用“灰模头像”“螺旋裁切灰模”“完整风格化调色”三张图对照，确认风格化色彩是包装层，不是建模层。
- 第五阶段实现静态缓存。Buffer A 首几帧完整 march 和 AA，结果 alpha 有效后复用上一帧；随后设计缓存失效条件：相机变化、分辨率变化、时间动画变化、参数变化。把它和时间累积降噪区分开，本例更接近昂贵静态结果缓存。
- 第六阶段写学习边界。说明这种角色/雕塑 SDF 参数高度手调，适合高级阅读和局部技术拆解，不是通用角色系统。可迁移的是器官级隐式体组织、数学场裁切和静态缓存策略，不是具体头像参数。
- 增加复杂 SDF 雕塑剥离。头部灰模、五官局部、螺旋场、裁切结果、背景球阵列、vaporwave palette 分层截图，避免把调色误认为主体技术。
- 做 `helix/mce` 裁切实验。球体、盒体、简化头像、完整头像四种对象分别被螺旋距离场裁切，展示数学场改造具象模型的过程。
- 建静态缓存状态面板。显示 iFrame、上一帧 alpha、是否复用缓存、AA 子采样数和失效条件，说明这是昂贵静态结果缓存，不是时间降噪。
- 做高成本风险视图。march step heatmap、SDF 评估次数、背景/主体命中比例和缓存前后耗时对照，帮助阅读为什么需要 Buffer A 自反馈。
- 前端展示建议：提供 SDF sculpture module tree、helix clipping lab、static-cache debugger、palette/package layer toggle、license caveat 和“非水面/非通用角色”提示。

## 其他信息

### 可复用技巧

- 复杂角色 SDF 可以拆成脸部器官级函数，逐段用 `smin/smax` 调整局部体积。
- 用 `helix()` 一类数学距离场裁剪具象模型，可以快速得到强风格化结构。
- 对静态或近静态昂贵画面，可以用自反馈 buffer 缓存第一批帧的结果。
- cosine palette 适合把 normal、高度或材质 id 转成 vaporwave 色带。

### 局限

- 建模参数高度手调，不适合作为可泛化角色系统直接复用。
- 自反馈缓存对时间变化不友好，若改成动态镜头或动态模型，需要重做失效策略。
- 当前本地源码未见明确开源许可证，知识库中按学习分析条目处理。

### 二次复查记录

这条应放在“复杂 SDF 雕塑与静态缓存”章节。它的主技术不是常规 vaporwave 调色，而是 `mHead` 中极其密集的手工隐式建模：椭球、圆锥、半胶囊、圆盘、平面裁剪和 smooth boolean 被用来拼头骨、五官、嘴唇、眼睑等局部体块。`mce` 再把这个头像距离场与 `helix` 螺旋距离场结合，形成被螺旋切开的 Escher-wave 主体。

另一个学习点是 Buffer A 自反馈缓存。`march` 最多 300 步，模型又有多次 AA 子采样，因此第一帧计算成本很高；`mainImage` 读取上一帧，如果 alpha 已经有效且 `iFrame > 2` 就直接返回缓存结果。这是 Shadertoy 中处理静态高成本画面的实用策略：把昂贵结果写进 buffer，用时间稳定性换性能。它和时间累积降噪不同，更像“静态渲染缓存”。

教学时可以把它拆成三层：复杂具象 SDF 建模、数学场对具象模型的形式化裁切、静态结果缓存。它不适合作为通用角色系统，因为参数高度手调，许可证也不明确；但非常适合作为“怎么用隐式体雕一个有识别度的头像，并用纯数学结构改造它”的高级阅读案例。

### 质量审计记录

审计结论：这是复杂 SDF 头像雕塑、螺旋数学场裁切和静态自反馈缓存的高级案例，源码没有明确统一许可证。它应放在复杂隐式建模与昂贵静态 pass 缓存章节，而不是水面或普通 vaporwave 分类。

教学拆解应分三层：`mHead` 用大量椭球、圆锥、半胶囊、圆盘和平面裁切雕出五官与头部体块；`helix/mce` 将具象头像与螺旋距离场相交/裁切，形成 Escher-wave 结构；Buffer A 在渲染结果 alpha 有效后复用上一帧，适合静态高成本图像。`mBg/map/march/spectrum` 再负责背景、命中和 vaporwave 调色。

质量边界：建模参数高度手调，自反馈缓存不适合动态镜头或模型；它不是通用角色系统。手册中应把“复杂具象 SDF 建模”和“数学场裁切具象物体”作为两个独立学习点。
