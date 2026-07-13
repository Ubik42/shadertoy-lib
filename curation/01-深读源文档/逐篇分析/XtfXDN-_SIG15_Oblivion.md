# [SIG15] Oblivion

```yaml
id: XtfXDN
name: "[SIG15] Oblivion"
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/XtfXDN
local_folder: assets/love-top-1000/000175-XtfXDN-_SIG15_Oblivion
render_sample: artifacts/render-samples/XtfXDN-_SIG15_Oblivion.png
deep_status: reviewed_visual_and_code
```

## 简介

一个时间轴驱动的程序化科幻短片 shader。它用 SDF 建模无人机，用 cue 系统编排飞入、威胁、扫描和飞离镜头，并用多层 stack raymarch 处理复杂金属外壳与发光部件。

## 视觉理解

截图是一个银灰色无人机/机器人正面特写，中央黑色面板上有 `166` 字样，红色镜头发光，两侧机械臂延伸到画面边缘。画面像完整短片中的一帧，构图已经按电影镜头设计过。

## 代码理解与教学拆解

### 当前代码阅读

Image pass 加 Sound pass。Image 代码用 `cueINCLOUDS`、`cueFLYIN`、`cueFRONTOF`、`cueTHREAT`、`cueFLYOFF` 等时间点组织一段约 57 秒的镜头动画。`dronePath`、`droneRotations`、`droneGunAni`、`cameraAni` 共同控制无人机和相机；`heatHaze`、`clouds`、`ground`、`overlay` 则负责环境和镜头后效。

无人机本体由 `mapDE` 的 SDF 组合完成，包含球体、rounded box、prism、眼睛、枪臂和切割结构。`rayMarch` 不是只找一次最近命中，而是在无人机包围球附近收集多个 `dStack/eStack` 近似表面样本，再在主循环里按 alpha 累积渲染前后几层。`mapCE` 根据局部位置和法线返回金属、黑色枪体、红色眼睛、扫描发光等材质，并通过 `emitionType` 控制发光分支。

### 教学拆解建议

- 标签建议：cinematic shader、cue sheet、SDF drone、stack raymarch、emission material、sound pass。
- 手册中应画出 `cue -> path/rotation/camera/sound/effects` 的统一时间轴。
- 可与单帧 SDF 角色区分：本条重点是镜头编排和多媒体同步。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 复刻、致敬、完整 demo 与工程案例。辅助关联：大型场景组织、材质 ID、模块化与镜头、音频、鼠标、键盘与交互控制、SDF 基元、布尔组合与 Raymarching。难度 5，定位：综合案例。

学习说明：

一个时间轴驱动的程序化科幻短片 shader。它用 SDF 建模无人机，用 cue 系统编排飞入、威胁、扫描和飞离镜头，并用多层 stack raymarch 处理复杂金属外壳与发光部件。

学习要点：
- 短片类 shader 可以先定义 cue 常量，再让路径、旋转、相机、特效都对齐这些时间点。
- 对复杂 SDF 角色，收集多个近似命中层再 alpha 合成，比单一命中更适合表现薄壳和局部透明效果。
- 材质函数可顺便设置 emission 类型，避免在主渲染里重新判断几何区域。
- 音频 pass 与画面共用节奏时，要把播放速度和 cue 长度一起维护。

练习方向：
- 第一阶段整理 cue 常量表。把路径、旋转、相机、特效、声音入口和镜头切换都挂到同一张短片时间轴上，用可视化时间轴标出每段职责。
- 第二阶段先读镜头再读模型。固定 cue 时间，输出 drone path、camera path、look-at、FOV 和 shake 参数，确认短片构图如何随时间推进。
- 第三阶段比较命中层策略。对 SDF 无人机模型先只收集单层命中，再改为收集多个近似命中层并 alpha 合成，比较薄壳、透明件、内部发光和遮挡顺序。
- 第四阶段扩展材质返回。让材质函数同时返回 base material、emission 类型和局部透明权重，输出材质 id 与 emission mask，避免主渲染阶段重新判断几何区域。
- 第五阶段做阶段截图。固定某个 cue 时间点做静态截图，再播放完整时间轴，至少导出开场、中段、高潮、结尾四个阶段。
- 第六阶段验证 Sound pass 同步。让 Sound pass 与画面 cue 共用节奏，检查播放速度、cue 长度和声音事件是否同步；短片类 shader 要同时验证画面和声音。
- 第七阶段做原创短片小样。复用 cue sheet、stack raymarch 和 sound pass 同步方法，替换具体造型和镜头语言，避免把原作素材直接迁移。
- 画 cue sheet 数据流图：`cue -> camera/drone/gun/scanner/clouds/heat haze/sound` 每条线标出依赖时间段。短片 shader 的主结构是事件表，不是某个单独 SDF 函数。
- 做 stack raymarch 调试：显示收集到的 `dStack/eStack` 层数、每层材质、alpha 和深度排序，比较单层命中与多层近表面合成。这样能看清薄壳和发光内部为什么需要 stack。
- 建立阶段素材边界：无人机造型、声音 cue、镜头节奏属于原作表达；可学习的是 cue 编排、SDF 模块、emission 材质和 sound pass 同步方法。

## 其他信息

### 可复用技巧

- 短片类 shader 可以先定义 cue 常量，再让路径、旋转、相机、特效都对齐这些时间点。
- 对复杂 SDF 角色，收集多个近似命中层再 alpha 合成，比单一命中更适合表现薄壳和局部透明效果。
- 材质函数可顺便设置 emission 类型，避免在主渲染里重新判断几何区域。
- 音频 pass 与画面共用节奏时，要把播放速度和 cue 长度一起维护。

### 局限

- 镜头和模型高度绑定，单独抽出无人机模型并不容易。
- SDF 分支很多，局部修改容易影响材质识别和动画时间点。
- 画面依赖声音和完整时序，单张截图只能代表短片中的一个阶段。

### 二次复查记录

这条应放进“时间轴驱动的 cinematic shader”章节。源码最值得学的是 cue sheet：`cueINCLOUDS`、`cueFLYIN`、`cueFRONTOF`、`cueTHREAT`、`cueFLYOFF` 先定义叙事阶段，`dronePath`、`droneRotations`、`droneGunAni`、`cameraAni`、`scannerOn` 再全部用这些时间点插值。短片 shader 的可维护性来自统一时间轴，而不是每个特效各写一套时间判断。

无人机渲染是复杂 SDF 的工程化写法。`rayMarch` 不在整个世界里盲目 marching，而是根据相机到 drone 的距离，从包围区间前后裁剪，只在无人机附近收集若干 `dStack/eStack` 近表面样本。主渲染再遍历这些样本，取法线、材质、发光类型并按 alpha 合成，适合处理薄壳、切割和局部透明的金属结构。

Sound pass 不是附属品。它复用同一套 cue 和 `dronePath/cameraAni`，用距离衰减、echo、scanner、engine、gun 等函数同步画面节奏。手册中应把它作为“画面和声音共享事件表”的案例，并标注我们的前端音频支持要优先保证这种 Shadertoy sound pass 能被索引和预览。

### 质量审计记录

审计结论：这条不是普通“科幻无人机模型”，而是完整的 cinematic cue-sheet shader。学习分类应落在“时间轴驱动的短片 shader / SDF 角色建模 / 画面声音同步”交叉位置。它的核心价值是把 57 秒左右的段落拆成 `cueINCLOUDS`、`cueFLYIN`、`cueFRONTOF`、`cueTHREAT`、`cueFLYOFF`，再让 camera、drone path、gun animation、scanner、cloud、heat haze、sound 全部服从同一张事件表。

教学拆解应先讲 cue，再讲模型。读者如果一开始钻进 `mapDE` 的大量 SDF 细节，会很容易迷路；更合理的路线是先画出叙事时间线，然后说明 `dronePath/cameraAni` 如何把镜头推到无人机前方，最后再拆 SDF 机身、红色眼睛、枪臂、金属切割和 emission 类型。`dStack/eStack` 的多层近表面收集要作为独立知识点处理，因为它解释了为什么复杂薄壳和局部透明结构能被一遍 raymarch 近似合成出来。

声音 pass 需要在前端索引里显式标出来。它复用同一组 cue 和路径数据，合成 engine、scanner、gun、echo、beep 等声部，因此不是后期随便配的背景音，而是 shader 工程的一部分。音频预览、pass 列表、源码入口和教学手册都应该把它放到“音画同步”的代表案例中。

复用边界：源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。声音里还包含带电影感的语音/拟声设计，适合学习事件编排、SDF 结构和 sound pass 组织，不适合直接拆素材进入对外项目。知识库应保留作者、链接和许可证提示。
