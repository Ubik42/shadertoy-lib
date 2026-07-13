# 技术簇：CineShader、固定镜头与时间轴短片

[返回技术簇规范](README.md) | [返回教学手册目录](../README.md) | [对应章节](../06-composition/02-large-scene-organization.md)

这一簇关注的不是某个单独材质或几何公式，而是 shader 如何变成一个镜头、一段短片、一个 intro 或一个可合成资产。读这类案例时，先看“时间和镜头如何组织画面”，再看几何、材质、后期和声音。否则很容易把完整短片误读成某个 SDF 模型，把固定镜头误读成通用场景，把 CineShader 模板误读成真实物理现象。

## 学习问题

这个簇解决四个学习问题：

- 固定镜头 shader 如何用很少的几何、雨、雾、bokeh、景深和画幅裁切建立电影感。
- 时间轴短片如何用 cue sheet、beat、section 或 `SceneState` 统一相机、对象、特效、后期和 Sound pass。
- CineShader/合成素材类 shader 和普通可漫游 Shadertoy 场景有什么不同。
- 路径飞行、洞穴通道和竞速短片为什么要让相机路径、场景路径、速度和声音共享同一套状态。

先把这类 shader 写成一张“镜头组织表”：

| 层级 | 需要找的代码 | 读法 |
|---|---|---|
| 时间轴 | cue 常量、`beatid`、`section`、`SceneState`、固定 time offset | 先列出每个阶段：开场、主体、转场、高潮、结尾。 |
| 相机 | `getCamera`、`CameraPath`、`path(z)`、FOV、roll、DOF 焦点 | 看镜头是否决定了空间成立，而不是只当观察者。 |
| 主体层 | SDF 模型、heightfield、bokeh 光场、blob、IFS、文字 UI | 判断它是实体场景、摄影抽象、合成素材还是 intro 段落。 |
| 后期层 | bokeh、rain drop、letterbox、bloom、motion blur、CoC、ACES | 看电影感来自哪些屏幕空间和摄影语言。 |
| 声音层 | Sound pass、固定 BPM、musicstream metadata、速度驱动声音 | 区分真实音频采样、固定节拍同步和程序音效。 |
| 预览层 | 固定时间抽帧、stage strip、pass 图、音频可用性 | 静态截图通常不足以代表完整作品。 |

## 固定镜头与电影化 cue 学习判别地图

这一簇的学习入口不是“有没有 raymarch”或“画面像电影”，而是先判断作品如何组织镜头。同样是电影感，`The Drive Home` 靠摄影抽象和散景成立，`Tokyo` 靠固定街景 SDF、湿地二次反射和雨雾成立，`Oblivion` 靠 cue sheet 与 Sound pass 成立，`Fantasy Escape` 靠固定 BPM/section/storyboard 成立。读错入口会导致练习方向完全错位。

| 学习分支 | 先读案例 | 核心骨架 | 容易误读 | 练习入口 |
|---|---|---|---|---|
| CineShader 合成素材 | [CineShader Lava](../../../deep-generated/shaders/3sySRK-CineShader_Lava.md)、[Phantom Star for CineShader](../../../deep-generated/shaders/ttKGDt-Phantom_Star_for_CineShader.md) | 正交 raymarch、alpha/thickness、phantom 距离场累积、可被背景合成的发光/透明资产。 | 标题里有 CineShader 就当短片；把 Lava 当真实熔岩材质；把 phantom 累积当普通表面 raymarch。 | 做 smooth union blob，分别显示 RGB、alpha thickness、hit depth 和背景合成。 |
| 固定摄影镜头 | [The Drive Home](../../../deep-generated/shaders/MdfBRX-The_Drive_Home.md)、[Tokyo](../../../deep-generated/shaders/Xtf3zn-Tokyo.md)、[Rainy London](../../../deep-generated/shaders/XdSGDc-Rainy_London.md) | 构图、bokeh、雨滴/雨幕、湿地反射、雾、letterbox 和局部高亮共同建立镜头。 | 以为必须先建完整城市；把雨线、bokeh、雾和宽屏裁切当成孤立滤镜。 | 拆成只有灯光、道路/街景、雨/反射、雾和最终调色四到五层。 |
| 固定海报/参考图复刻 | [The Exorcist](../../../deep-generated/shaders/ftGSDV-The_Exorcist.md)、[[SIG15] Fight Club End Scene](../../../deep-generated/shaders/ltlXzl-_SIG15_Fight_Club_End_Scene.md) | 固定参考构图、3D 近景或室内框架、2D 背景/人物剪影、体积光、字幕/震动和后期。 | 当作通用城市场景或角色系统；忽略固定相机下 2D mask 和专用几何的取舍。 | 先做 reference-layer breakdown：3D 层、2D 层、光束/爆炸层、人物/字幕层、后期层。 |
| Cue sheet 叙事短片 | [[SIG15] Oblivion](../../../deep-generated/shaders/XtfXDN-_SIG15_Oblivion.md)、[[SH16B] Mach 1](../../../deep-generated/shaders/MttGz4-_SH16B_Mach_1.md)、[[SIG15] Fight Club End Scene](../../../deep-generated/shaders/ltlXzl-_SIG15_Fight_Club_End_Scene.md) | cue 常量、SceneState、相机/对象/特效/Sound pass 共用一张事件表。 | 从 SDF 模型函数开始逐行读；把 Sound pass 当背景音；用单张截图评价全片。 | 先列开场、主体、转场、高潮、结尾，每段写相机、主体、特效、后期和声音。 |
| 4k intro / BPM 段落 | [[4k] Fantasy Escape](../../../deep-generated/shaders/7lcczj-_4k_Fantasy_Escape.md)、[[4k] Sync Cord](../../../deep-generated/shaders/Ws2cDD-_4k_Sync_Cord_-_Revision_2020.md) | `beatid`、`mesureid`、`section`、`StartOffset`、固定 BPM、压缩字体、固定调色板、采样累积和 storyboard。 | metadata 有 musicstream 就归成音频采样；只看开场截图；把短代码写法当普通工程架构。 | 固定 5 到 8 个 time offset 抽帧，做 section/beat/scene/light/camera 表。 |
| 路径飞行 / 通道短片 | [Desert Passage](../../../deep-generated/shaders/XtyGzc-Desert_Passage.md)、[Neptune Racing](../../../deep-generated/shaders/XtX3Rr-Neptune_Racing.md)、[Homeward](../../../deep-generated/shaders/Xllfzl-Homeward.md) | `path(z)` 或 `CameraPath` 同时驱动相机、场景局部坐标、roll、速度、主体状态和声音。 | 当成普通地形、无限隧道或静态风景；忽略路径本身就是场景结构。 | 先画路径，再让 camera、lookAt、map 局部坐标和音效速度共用它。 |
| Painted-to-camera 角色/插画 | [Surfer Boy](../../../deep-generated/shaders/ldd3DX-Surfer_Boy.md)、[[SIG15] Eve Arrives](../../../deep-generated/shaders/llsXRX-_SIG15_Eve_Arrives.md)、[Tribute - Journey!](../../../deep-generated/shaders/ldlcRf-Tribute_-_Journey_.md)、[Red Crash - Procedural GFX](../../../deep-generated/shaders/ssBGRG-Red_Crash_-_Procedural_GFX.md) | 为目标镜头专门建模、分 pass/材质 ID/局部空间/叙事构图，角色或残骸不保证自由视角成立。 | 当成通用模型资产；把高完成度误解为可训练/可复用素材；忽略授权和致敬边界。 | 做固定镜头、轻微偏转和自由旋转三版对照，记录哪些形体只为当前构图成立。 |
| 室内外明暗叙事 | [Morning Commute](../../../deep-generated/shaders/wdKBz1-Morning_Commute.md)、[Rainy London](../../../deep-generated/shaders/XdSGDc-Rainy_London.md) | 室内/街景结构、窗外强光或局部灯光、深度中间量、godray/rain sheets、blur 和调色共同完成氛围。 | 把它们看成列车/城市模型；忽略主 pass 输出深度/遮挡给后期使用。 | 先输出空间结构和深度，再做 godray/rain/blur/post 的逐层合成。 |

横向判断时先问三个问题：

1. 镜头是不是可自由移动。如果不能，优先按固定构图、painted-to-camera 或 reference-layer 读。
2. 时间是不是作品主体。如果是，先画 cue/beat/section/state 表，再读几何和材质。
3. 声音是否真的参与采样。Sound pass、固定 BPM、musicstream metadata 和外部 FFT 是四种不同数据契约，前端与 AI 检索必须分开标注。

## 快速判别

| 类型 | 代表案例 | 核心判断 |
|---|---|---|
| CineShader / 合成资产 | [CineShader Lava](../../../deep-generated/shaders/3sySRK-CineShader_Lava.md)、[Phantom Star for CineShader](../../../deep-generated/shaders/ttKGDt-Phantom_Star_for_CineShader.md) | 正交 raymarch、alpha/thickness、phantom 累积或可合成发光体，目标更像素材片段。 |
| 固定镜头摄影化场景 | [Tokyo](../../../deep-generated/shaders/Xtf3zn-Tokyo.md)、[Paroi Jaune](../../../deep-generated/shaders/XdycWG-Paroi_Jaune.md)、[The Drive Home](../../../deep-generated/shaders/MdfBRX-The_Drive_Home.md) | 构图、雨雾、反射、bokeh、景深和画幅裁切比自由漫游更重要。 |
| Cue sheet 短片工程 | [[SIG15] Oblivion](../../../deep-generated/shaders/XtfXDN-_SIG15_Oblivion.md)、[[SH16B] Mach 1](../../../deep-generated/shaders/MttGz4-_SH16B_Mach_1.md) | 统一时间表驱动对象、相机、特效、后期和 Sound pass。 |
| 4k intro / 节拍段落 | [[4k] Fantasy Escape](../../../deep-generated/shaders/7lcczj-_4k_Fantasy_Escape.md)、[[4k] Sync Cord](../../../deep-generated/shaders/Ws2cDD-_4k_Sync_Cord_-_Revision_2020.md) | `beatid`、`section`、固定 BPM、字体/调色/采样压缩和抽帧 storyboard 是主线。 |
| 路径飞行 / 通道短片 | [Neptune Racing](../../../deep-generated/shaders/XtX3Rr-Neptune_Racing.md)、[Desert Passage](../../../deep-generated/shaders/XtyGzc-Desert_Passage.md) | 相机路径和场景路径共用函数，速度、roll、地形高度或声音跟着同一状态变化。 |

## 最小案例

### #430 CineShader Lava

它适合作为 CineShader/合成资产入口。16 个运动 sphere 通过 smooth union 合成软 blob，正交 raymarch 输出颜色和 alpha 厚度。重点不是“熔岩物理”，而是一个可被背景合成的软体素材如何由几何、厚度和 palette 组成。

学习动作：显示每个 sphere 的单体距离、smooth union 后距离、hit depth、normal 和 alpha thickness。再把 palette 换成熔岩、细胞、液态玻璃和蓝紫胶体，体会标题语义如何来自材质包装。

### #789 The Drive Home

它是固定镜头摄影化的最小入口，因为它几乎不建模城市。道路、车灯和路灯用 point-line distance 和 bokeh 光斑组织，前景雨滴用屏幕空间扰动，最终像隔着挡风玻璃看雨夜交通。

学习动作：依次显示“只有灯光”“道路透视”“雨滴折射”“最终调色”。这能让初学者理解电影化画面不一定从完整几何开始，也可以从镜头前景、焦外光和颜色叙事开始。

## 标准案例

### #175 [SIG15] Oblivion

这是 cue sheet 短片的标准案例。`cueINCLOUDS`、`cueFLYIN`、`cueFRONTOF`、`cueTHREAT`、`cueFLYOFF` 先定义叙事阶段，`dronePath`、`droneRotations`、`droneGunAni`、`cameraAni`、scanner、cloud、heat haze 和 Sound pass 再共同服从这些时间点。

读它时先画时间轴，再读相机，再读无人机 SDF。`dStack/eStack` 的多层近表面收集是单独知识点：它让薄壳、切割、发光内部和局部透明能按 alpha 近似合成。Sound pass 不是背景音，而是和画面 cue 共享事件表。

### #114 [SH16B] Mach 1

这是 shader 内短片工程 capstone。Cube、Buffer B/C/D、Image 和 Sound pass 分别负责环境、主渲染、reprojection/motion blur/CoC、bloom、最终合成和程序音频。`GetSceneState` 把车辆速度、喷射器、尾尘、相机剪辑、FOV、抖动和声音参数统一起来。

读它时先画 pass 数据流和 `SceneState` 时间轴，再看车辆模型。高速感来自长焦、抖动、尾尘、景深、运动模糊、bloom 和 Sound pass 的共同作用，不是模型移动一个因素。

### #261 Tokyo

这是固定城市夜雨镜头的标准案例。场景有 SDF 街道、建筑、灯牌和车体，但它的电影感主要来自黑暗体块、小面积霓虹、湿地 second-hit reflection、斜雨线、雾、bump 和宽屏裁切。

读它时按四层拆：`map` 的城市体块和最近灯源距离、first hit/second hit 反射、`getLightColor` 小面积发光、雨雾后期和 letterbox。它不是通用东京城市生成器，而是为一个雨夜镜头服务的程序街景。

## 变体案例

### #218 Neptune Racing

它是地形飞行短片。`CameraPath` 控制高速贴地飞行，相机高度绑定到地形，roll 来自路径前后方向变化；Sound pass 复用路径速度合成引擎/火箭声。地形渲染还使用 scoop stack，在 raymarch 过程中记录多层 alpha/distance 片段，再重建位置逐层着色。

它说明路径不是相机附属品，而是视觉和声音共享的运动状态。

### #178 Desert Passage

它是路径同步洞穴场景。`path(z)` 同时驱动 camera、lookAt 和 `map` 的局部坐标，洞体转弯与镜头转弯来自同一条中轴线。gyroid 洞体、cellular tile、三向贴图 bump 和粉尘雾围绕这条路径建立空间感。

它适合和无限隧道区分：这里的重点是自然洞穴的共享路径和材质分层，不是纯公式飞行隧道。

### #189 [4k] Sync Cord

它是固定 BPM/section 驱动的 4k intro。Common 放同步偏移和随机，Buffer A 用解析 `box/cyl/plane` 最近命中、40 sample、DOF、多反射和 motion blur 做主画面，Image 做扩散和 tonemap。metadata 有 musicstream，但视觉主要靠固定 BPM 和 `StartOffset` 对齐。

它适合学习“节拍段落”和“程序 ray tracer”如何压缩进小型 demo，而不是按普通音频频谱响应 shader 理解。

### #148 [4k] Fantasy Escape

它把整数字体、Pico-8 调色板、`beatid/mesureid`、KIFS/SDF 几何、glitch 和 outro 字幕组织成时间轴演出。单张 intro 截图只能说明开场文本，学习时必须按固定 time offset 抽帧形成 storyboard。

它适合训练：先写 storyboard，再拆字体、调色板、几何段落和转场。

## 边界案例

### CineShader 标题不等于电影短片

`CineShader Lava` 和 `Phantom Star for CineShader` 更像合成素材或视觉模块。它们可能有厚度 alpha、正交投影、phantom volume 或发光体，但没有完整 cue sheet、镜头剪辑和叙事结构。不要因为标题里有 CineShader 就放进短片工程。

### 固定镜头不等于大型场景

`The Drive Home` 用 bokeh 和雨滴就能成立，几乎不需要完整城市几何。`Paroi Jaune` 是黄色岩壁特写，不是开放地形系统。固定镜头经常只实现可见区域，因此学习重点是构图和层级，而不是泛化成自由相机。

### musicstream 不等于音频采样

`Fantasy Escape`、`Sync Cord`、`The Drive Home` 都有 musicstream metadata，但源码未必读取音频纹理。教学和前端要区分三件事：实际 FFT/音频采样、固定 BPM/StartOffset 同步、Sound pass 程序合成。

### 时间轴短片不等于复用素材库

`Oblivion`、`Mach 1` 的造型、声音和镜头节奏都带强作者表达。适合学习 cue 编排、状态共享、多 pass 后期和 Sound pass 组织；公开项目中应重写造型和节奏，不把原片素材直接迁移。

## 核心读法

### 1. 先做阶段表，不先读局部公式

对短片、intro 和路径飞行，先列出固定时间点：

| 案例 | 阶段表入口 |
|---|---|
| Oblivion | `cueINCLOUDS`、`cueFLYIN`、`cueFRONTOF`、`cueTHREAT`、`cueFLYOFF` |
| Mach 1 | `GetSceneState`、`Sequence_Next`、车辆速度、相机、尾尘、Sound 参数 |
| Fantasy Escape | `musictime`、`beatid`、`mesureid`、intro/geometry/glitch/outro |
| Sync Cord | `StartOffset`、170 BPM、`section`、scene/light/camera 分支 |

学习动作：先抽 5 到 8 个关键时间点截图，写清每个时间点的主体、镜头、后期和声音状态。

### 2. 把镜头当成结构，不当成观察者

固定镜头和路径飞行都高度依赖相机。`Tokyo` 的宽屏、湿地反射和雨雾服务街景构图；`Paroi Jaune` 的岩壁、云和 DOF 服务地貌特写；`Desert Passage` 的 `path(z)` 同时塑造洞体和镜头；`Neptune Racing` 的 roll 和速度决定竞速感。

学习动作：冻结几何，只改相机高度、FOV、roll、焦点和 time offset。记录哪些改动会让画面失去空间感。

### 3. 分清“实体几何”和“摄影抽象”

`Tokyo` 有城市 SDF，`The Drive Home` 主要是 bokeh 光斑和雨滴。两者都能表达雨夜交通，但前者靠空间反射，后者靠镜头语言。教学中应并排比较：完整几何提供可追踪空间，摄影抽象提供低成本情绪。

学习动作：为每个案例写“实体层”和“镜头层”双列表，避免把后期当几何，也避免把几何工作量夸大。

### 4. Sound pass 和 BPM 是时间轴的一部分

`Oblivion` 和 `Mach 1` 的 Sound pass 复用视觉 cue 或运动状态；`Sync Cord` 和 `Fantasy Escape` 更像固定 BPM/小节演出；`The Drive Home` 的 musicstream metadata 没有实际采样。前端和 AI 索引要把这三类分开。

学习动作：导出音频状态表：是否有 Sound pass、是否采样 `iChannel`、是否固定 BPM、是否视觉依赖音频、缺音频时能否视觉预览。

### 5. 单张截图不足以评价这类案例

4k intro 的开场文本、短片的中段特写、竞速的高速段和固定镜头的后期层，单张截图都可能误导。知识库应该保存固定时间 strip 和阶段说明，而不是只保存默认 `iTime` 图。

学习动作：每个时间轴案例至少抽开场、主体、转场、高潮、结尾五帧；每个固定镜头案例至少抽去掉后期/去掉天气/最终合成三帧。

## 常见误解

- 误解 1：电影感来自某个 tone map。实际往往来自构图、画幅、焦点、运动、雨雾、反射、光斑和颜色叙事的组合。
- 误解 2：有 musicstream 就是音乐可视化。很多 demo 只是固定 BPM 或观看语境，源码不一定采样音频纹理。
- 误解 3：固定镜头 shader 可以自由换视角。很多作品只实现可见区域，离开原镜头会穿帮。
- 误解 4：短片 shader 应从模型函数开始读。正确入口通常是 cue sheet、pass 图和状态结构。
- 误解 5：CineShader 模板就是完整影片。很多 CineShader 案例只是透明素材、发光体或合成层。

## 练习路线

### 练习 1：给短片画 cue sheet

选择 `Oblivion` 或 `Mach 1`，列出 6 到 10 个时间段。每段写：相机位置/目标、主体状态、特效状态、后期状态、Sound 状态。再固定这些 time offset 导出截图。

### 练习 2：做一个固定镜头分层复刻

以 `The Drive Home` 或 `Tokyo` 为参考，先只做暗底和主光源，再加前景层、反射/雨滴、雾、bokeh、letterbox 和调色。每一步保存截图，说明哪一层贡献了“镜头感”。

### 练习 3：共享路径飞行

以 `Desert Passage` 为参考写一个 `path(z)`，同时驱动相机、lookAt 和场景局部坐标。再以 `Neptune Racing` 为参考，用路径速度驱动 roll 或简化音量。

### 练习 4：CineShader 素材改写

以 `CineShader Lava` 为参考，保留 smooth union blob 和 alpha thickness，分别改成液态玻璃、发光细胞、熔岩裂缝和冰蓝胶体。目标是理解几何、厚度和材质语义的分工。

### 练习 5：4k intro storyboard

以 `Fantasy Escape` 或 `Sync Cord` 为参考，按 5 个固定时间点做 storyboard。每个点标出 beat/section、相机、几何、调色、后期和是否依赖外部音频。

## 前端展示建议

### 学习卡片

在 shader 详情页的“本 shader 学什么”里加入：

- 镜头类型：CineShader 素材、固定摄影镜头、cue sheet 短片、4k intro、路径飞行。
- 时间结构：静态、固定镜头、固定 BPM、Sound pass、完整 cue sheet。
- 推荐读法：先看阶段表/镜头/后期，再看几何和材质。

### 技术簇入口

技术簇匹配关键词应覆盖：

- `CineShader`、固定镜头、电影感、短片、片头、镜头、时间轴、cue sheet。
- `camera path`、`CameraPath`、`SceneState`、`shot table`、`beatid`、`section`、`BPM`、`StartOffset`。
- `letterbox`、`bokeh`、`rain drop`、`DOF`、`motion blur`、`Sound pass`、`mainSound`。
- Oblivion、Mach 1、Tokyo、The Drive Home、Paroi Jaune、Neptune Racing、Desert Passage、Fantasy Escape、Sync Cord、CineShader Lava、Phantom Star.

### 可视化控件

前端后续可以逐步支持：

- timeline strip：按固定 time offset 展示阶段截图。
- cue table：从文档或源码摘要显示 cue 常量、BPM、section、SceneState。
- camera/path debugger：显示 camera path、lookAt、FOV、roll、focus 和路径共享关系。
- layer toggles：固定镜头案例显示雨、雾、反射、bokeh、letterbox、bloom、DOF 开关。
- audio sync badge：区分 Sound pass、固定 BPM、musicstream metadata、真实 FFT/音频采样。
- asset/compositing badge：标注 CineShader 素材、alpha thickness、正交投影和合成用途。

## 推荐阅读顺序

1. #430 CineShader Lava，先理解合成素材和 alpha thickness。
2. #789 The Drive Home，学习摄影抽象如何代替完整几何。
3. #261 Tokyo，学习固定街景、湿地反射和电影化后期。
4. #116 Paroi Jaune，学习固定地貌特写的形体、天气、镜头三段式。
5. #178 Desert Passage，学习相机路径和场景路径共享。
6. #218 Neptune Racing，学习路径速度、地形飞行和 Sound pass 同步。
7. #175 Oblivion，学习 cue sheet 短片和 SDF 角色时间轴。
8. #114 Mach 1，学习完整多 pass 音画短片工程。
9. #148 Fantasy Escape 和 #189 Sync Cord，学习 4k intro 的节拍段落、压缩表达和 storyboard。

## AI 检索与改写用途

当用户提出“做一个电影感雨夜车窗”“做一段 shader 短片”“给固定镜头加云和景深”“把飞行镜头加程序声音”“把一个 blob 做成可合成液态玻璃素材”时，AI 应先命中这个技术簇，再返回：

- 案例路线：CineShader Lava、The Drive Home、Tokyo、Desert Passage、Neptune Racing、Oblivion、Mach 1。
- 结构建议：先定镜头/时间轴，再选主体几何，再加天气/后期/声音。
- 改写路径：固定时间点、分层开关、替换材质、重写 Sound pass 或固定 BPM fallback。
- 风险提醒：固定镜头不保证自由漫游，musicstream 不等于音频采样，CC BY-NC-SA/作者表达强的短片要学习方法而不是搬素材。
