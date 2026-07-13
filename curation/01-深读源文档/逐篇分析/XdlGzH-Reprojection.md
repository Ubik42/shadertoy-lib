# Reprojection

```yaml
id: XdlGzH
name: Reprojection
author: P_Malin
source_url: https://www.shadertoy.com/view/XdlGzH
local_folder: assets/love-top-1000/000229-XdlGzH-Reprojection
render_sample: artifacts/render-samples/XdlGzH-Reprojection.png
deep_status: reviewed_visual_and_code
```

## 简介

一个 2D 图像到 3D proxy 场景的重投影 demo。它用 raymarch 命中简单建筑/路面距离场，再根据命中点和对象参数从原始街景纹理取样，让平面照片呈现出可转视角的三维断裂和投影关系。

## 视觉理解

截图像一张伦敦街景照片被投影到简单 3D 场景上。路面、建筑立面和柱子位置有明显的三维断裂，中心竖向边界处可以看到投影在不同几何面的不连续。它的重点不是生成街景，而是展示 2D 图像如何贴回 3D 结构。

## 代码理解与教学拆解

### 当前代码阅读

`GetDistanceScene` 定义了若干 box/墙面/路面组成的简单距离场，并返回对象 id 以及可能的局部参数。`Raymarch` 从相机射线求交，`GetCameraRayLookat` 构造看向兴趣点的相机。`GetColor` 命中场景后，根据命中位置、物体 id 和投影坐标从输入 texture 中采样。

描述里说“Click in window to see grid over 3d scene”，说明它还支持点击显示网格，帮助检查投影在几何上的落点。截图中的街景来自外部纹理，shader 的价值在于 reprojection 过程：把 2D 图像重新映射到 raymarched 3D proxy geometry 上。

### 教学拆解建议

- 教学书中可作为“投影纹理/重投影”小节开篇，与屏幕空间 reprojection 和 temporal reprojection 区分。
- 可补一张从相机原点投射到 proxy geometry 的示意图。
- 前端标签建议补 image-reprojection、proxy-geometry、projective-texturing、external-texture。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体。辅助关联：SDF 基元、布尔组合与 Raymarching、相机射线与解析几何求交。难度 3，定位：核心样本。

学习说明：

一个 2D 图像到 3D proxy 场景的重投影 demo。它用 raymarch 命中简单建筑/路面距离场，再根据命中点和对象参数从原始街景纹理取样，让平面照片呈现出可转视角的三维断裂和投影关系。

学习要点：
- 简单 box proxy geometry 就能解释一部分照片透视，用于图像空间重建演示。
- 命中函数除了距离，还可以返回 object id 和局部参数，方便不同面使用不同 UV。
- 网格 overlay 是调试 reprojection 是否稳定的好办法。
- 这类 shader 适合做图像到粗 3D 的教学样例。
- 本质是 projective texturing：从原相机位置把街景投到粗代理几何上，几何不准时裂缝和拉伸会直接暴露。

练习方向：
- 先加载街景纹理，定义原始投影相机，把未重投影的原图、投影 UV debug 和深度/方向示意放在一起比较；建立“原照片相机”和“当前观看相机”是两套坐标的概念。
- 建一个最小 proxy 场景：floor、wall/building side、column 或 box，确认 raymarch 命中点、法线和 object id 稳定；先用纯色材质看几何，再接入照片投影。
- 命中后用 `vHitPos.xy / vHitPos.z` 近似原相机投影 UV，从 `iChannel0` 取街景颜色；分别显示 UV、采样颜色和 object id，观察不同面、墙角、地面交界处的接缝。
- 从原相机到命中点再发一条 visibility ray，遮挡区域做去饱和或变灰，标出原照片中本应不可见的重投影面；这一步能说明 projective texturing 为什么需要可见性判断。
- 按鼠标显示 3D grid overlay，专门检查柱子、车辆、墙角和地面边界处的断裂、拉伸和 proxy 误差；grid 是看几何投影稳定性的工具，不是装饰层。
- 做一个 proxy 粗细对照：只有地面墙面、加入柱子/车、加入更多 box 三档，观察几何越贴近照片，重投影越可信，但建模成本也越高。
- 写清边界：它不是街景生成、不是照片扫描重建，也不会从单图恢复真实隐藏面；所有新视角都受粗代理几何和原始照片可见内容限制。
- 最后归为 projective texturing 教材：学习重点是从原相机把 2D 图像投到 3D proxy，再由新相机观察这个代理场景。

## 其他信息

### 可复用技巧

- 简单 box proxy geometry 就能解释一部分照片透视，用于图像空间重建演示。
- 命中函数除了距离，还可以返回 object id 和局部参数，方便不同面使用不同 UV。
- 网格 overlay 是调试 reprojection 是否稳定的好办法。
- 这类 shader 适合做图像到粗 3D 的教学样例。

### 局限

- 源码中未看到明确许可声明，且输入街景纹理来源需要单独追踪。
- 场景几何只是近似 proxy，不是完整城市模型。
- 分类时应标为 image reprojection / proxy geometry / raymarch mapping。

### 二次复查记录

Reprojection 是“把一张 2D 街景纹理投回粗 3D 代理几何”的早期教学 demo。它的价值不是生成建筑，也不是摄影测量重建，而是把投影纹理、简单距离场和相机运动放到一个最小可观察例子里。教学时应放在 image reprojection / proxy geometry，而不是城市建模或照片扫描。

`GetDistanceScene` 只返回一个综合距离：地面、两个圆柱形建筑侧面、bollard、fence、cab、bus、bus shelter、railing、pavement 都是少量 box/cylinder proxy。求交由 `Raymarch` 完成，最多 128 步，命中后 `GetColor` 用 `vHitPos.xy / vHitPos.z` 得到投影 UV，再从 `iChannel0` 的街景纹理采样。它没有为不同物体建独立 UV unwrap，而是模拟“从原始摄像机位置把照片投射出去”的关系。

源码里 `ENABLE_SHADOW` 打开后会从世界原点向命中点再 march 一条 shadow ray。如果几何遮挡了原始投影视线，就把采样颜色平方、去饱和、提亮，形成被遮挡区域的灰暗提示。这一步很重要：它让观众看出哪些面在原照片中本应不可见，哪些是重投影造成的拉伸或断裂。

鼠标按下会显示命中点的 3D grid overlay，适合调试投影空间。相机在原点附近轻微摆动，故意让几何断裂暴露出来。复用时应把它理解成“图像到 proxy scene 的解释器”：只要 proxy 几何和投影相机不准确，纹理就会在柱子、车辆和墙面边界处撕裂。输入街景纹理是外部 media，源码未见整体许可声明，知识库应把资源来源作为风险项。

### 质量审计记录

审计结论：这篇应归入 projective texturing / proxy geometry reprojection。它不是街景生成，也不是照片扫描重建；核心是把一张 2D 街景纹理从原相机投影到粗糙的 raymarched 3D 代理几何上。

教学手册中建议用投影图讲：`GetDistanceScene` 只有地面、弧形建筑、柱子、车、公交站、栏杆等少量 box/cylinder proxy；`Raymarch` 求出命中点后，`GetColor` 用 `vHitPos.xy / vHitPos.z` 近似原相机投影 UV，并从 `iChannel0` 取街景颜色。`ENABLE_SHADOW` 会从原点到命中点再 march 一条投影视线，遮挡处去饱和变灰；鼠标按下显示 3D grid，帮助观察投影断裂。

质量边界：源码未见明确许可证，输入街景纹理来源也需要单独追踪。它适合作为投影纹理与代理几何教材，不适合作为可复用城市素材或真实 3D 重建结果。
