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

## 视觉判断

截图是一个银灰色无人机/机器人正面特写，中央黑色面板上有 `166` 字样，红色镜头发光，两侧机械臂延伸到画面边缘。画面像完整短片中的一帧，构图已经按电影镜头设计过。

## 代码理解

Image pass 加 Sound pass。Image 代码用 `cueINCLOUDS`、`cueFLYIN`、`cueFRONTOF`、`cueTHREAT`、`cueFLYOFF` 等时间点组织一段约 57 秒的镜头动画。`dronePath`、`droneRotations`、`droneGunAni`、`cameraAni` 共同控制无人机和相机；`heatHaze`、`clouds`、`ground`、`overlay` 则负责环境和镜头后效。

无人机本体由 `mapDE` 的 SDF 组合完成，包含球体、rounded box、prism、眼睛、枪臂和切割结构。`rayMarch` 不是只找一次最近命中，而是在无人机包围球附近收集多个 `dStack/eStack` 近似表面样本，再在主循环里按 alpha 累积渲染前后几层。`mapCE` 根据局部位置和法线返回金属、黑色枪体、红色眼睛、扫描发光等材质，并通过 `emitionType` 控制发光分支。

## 重写简介

一个时间轴驱动的程序化科幻短片 shader。它用 SDF 建模无人机，用 cue 系统编排飞入、威胁、扫描和飞离镜头，并用多层 stack raymarch 处理复杂金属外壳与发光部件。

## 可复用技巧

- 短片类 shader 可以先定义 cue 常量，再让路径、旋转、相机、特效都对齐这些时间点。
- 对复杂 SDF 角色，收集多个近似命中层再 alpha 合成，比单一命中更适合表现薄壳和局部透明效果。
- 材质函数可顺便设置 emission 类型，避免在主渲染里重新判断几何区域。
- 音频 pass 与画面共用节奏时，要把播放速度和 cue 长度一起维护。

## 局限

- 镜头和模型高度绑定，单独抽出无人机模型并不容易。
- SDF 分支很多，局部修改容易影响材质识别和动画时间点。
- 画面依赖声音和完整时序，单张截图只能代表短片中的一个阶段。

## 二次复查记录

这条应放进“时间轴驱动的 cinematic shader”章节。源码最值得学的是 cue sheet：`cueINCLOUDS`、`cueFLYIN`、`cueFRONTOF`、`cueTHREAT`、`cueFLYOFF` 先定义叙事阶段，`dronePath`、`droneRotations`、`droneGunAni`、`cameraAni`、`scannerOn` 再全部用这些时间点插值。短片 shader 的可维护性来自统一时间轴，而不是每个特效各写一套时间判断。

无人机渲染是复杂 SDF 的工程化写法。`rayMarch` 不在整个世界里盲目 marching，而是根据相机到 drone 的距离，从包围区间前后裁剪，只在无人机附近收集若干 `dStack/eStack` 近表面样本。主渲染再遍历这些样本，取法线、材质、发光类型并按 alpha 合成，适合处理薄壳、切割和局部透明的金属结构。

Sound pass 不是附属品。它复用同一套 cue 和 `dronePath/cameraAni`，用距离衰减、echo、scanner、engine、gun 等函数同步画面节奏。手册中应把它作为“画面和声音共享事件表”的案例，并标注我们的前端音频支持要优先保证这种 Shadertoy sound pass 能被索引和预览。

## 后续复查重点

- 标签建议：cinematic shader、cue sheet、SDF drone、stack raymarch、emission material、sound pass。
- 手册中应画出 `cue -> path/rotation/camera/sound/effects` 的统一时间轴。
- 可与单帧 SDF 角色区分：本条重点是镜头编排和多媒体同步。

## 质量审计记录

审计结论：这条不是普通“科幻无人机模型”，而是完整的 cinematic cue-sheet shader。学习分类应落在“时间轴驱动的短片 shader / SDF 角色建模 / 画面声音同步”交叉位置。它的核心价值是把 57 秒左右的段落拆成 `cueINCLOUDS`、`cueFLYIN`、`cueFRONTOF`、`cueTHREAT`、`cueFLYOFF`，再让 camera、drone path、gun animation、scanner、cloud、heat haze、sound 全部服从同一张事件表。

教学拆解应先讲 cue，再讲模型。读者如果一开始钻进 `mapDE` 的大量 SDF 细节，会很容易迷路；更合理的路线是先画出叙事时间线，然后说明 `dronePath/cameraAni` 如何把镜头推到无人机前方，最后再拆 SDF 机身、红色眼睛、枪臂、金属切割和 emission 类型。`dStack/eStack` 的多层近表面收集要作为独立知识点处理，因为它解释了为什么复杂薄壳和局部透明结构能被一遍 raymarch 近似合成出来。

声音 pass 需要在前端索引里显式标出来。它复用同一组 cue 和路径数据，合成 engine、scanner、gun、echo、beep 等声部，因此不是后期随便配的背景音，而是 shader 工程的一部分。音频预览、pass 列表、源码入口和教学手册都应该把它放到“音画同步”的代表案例中。

复用边界：源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。声音里还包含带电影感的语音/拟声设计，适合学习事件编排、SDF 结构和 sound pass 组织，不适合直接拆素材进入对外项目。知识库应保留作者、链接和许可证提示。
