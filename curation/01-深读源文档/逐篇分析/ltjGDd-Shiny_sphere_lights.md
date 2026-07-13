# Shiny sphere lights

```yaml
id: ltjGDd
name: Shiny sphere lights
author: shaderology
source_url: https://www.shadertoy.com/view/ltjGDd
local_folder: assets/love-top-1000/000184-ltjGDd-Shiny_sphere_lights
render_sample: artifacts/render-samples/ltjGDd-Shiny_sphere_lights.png
deep_status: reviewed_visual_and_code
```

## 简介

一个解析几何灯光 demo。它用 27 个球构成阵列，每秒选一个球作为发光球，结合解析相交、面积阴影、环境遮蔽和一次反射，展示球面光源在简单几何场景中的柔和阴影与高光。

## 视觉理解

截图里是 3x3x3 排列的一组高光球体，灰色地面和背景中有柔和反射、遮蔽和局部亮球。整体不是镜面 path tracing，而是用解析球相交、球面光和近似反射做出的“很多球互相照亮”的演示。

左下角标记包含 image 与 sound；当前视觉样本足以判断主图像效果，声音 pass 是附属节奏反馈。

## 代码理解与教学拆解

### 当前代码阅读

Image pass 维护 `SPH 27` 个球。每一秒用 `spI = floor(mod(time, float(SPH)))` 选中一个球作为球面光 `L`，并让它的半径短暂脉冲。`sphIntersect` 做解析球求交；`trace` 找最近命中球；地面则用平面相交补齐接触面。

光照主要在 `shade`：`sphLight` 计算球面光照强度，`sphAreaShadow` 用两个球面角半径的重叠关系估计面积阴影，`sphOcclusion` 与 `occlusion` 做球体互遮蔽，`reflections` 沿反射方向再次检查球相交并给出 tinted reflection。Sound pass 生成持续 hum 和每秒一颗球对应的 bell hit，和图像里的选中球同步。

### 教学拆解建议

- 教学书中可和 path traced sphere scene 对比：解析公式的稳定性 vs 通用采样的扩展性。
- 可补图解释“观察点看到的光源角圆盘”和“遮挡物角圆盘”如何重叠。
- 声音章节应记录 image/sound 用同一 `spI` 驱动的同步方式。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 法线、阴影、AO 与基础光照。辅助关联：相机射线与解析几何求交、音频、鼠标、键盘与交互控制。难度 4，定位：核心样本。

学习说明：

一个解析几何灯光 demo。它用 27 个球构成阵列，每秒选一个球作为发光球，结合解析相交、面积阴影、环境遮蔽和一次反射，展示球面光源在简单几何场景中的柔和阴影与高光。

学习要点：
- 这条是解析球面光源与面积阴影近似案例，不是 path tracing 或完整 GI。
- 固定 27 个球适合用解析 ray/sphere intersection、解析遮蔽和一次反射，避免 SDF 步进噪声。
- 每秒选中一个球作为发光球 `spI`，图像里的亮球脉冲和 Sound pass 的 bell hit 共用同一个事件索引。
- `sphAreaShadow` 把光源球和遮挡球看成观察点处的角圆盘，用重叠比例估计软阴影。
- `sphOcclusion` 与一次 `reflections` 让局部遮蔽和互相映照成立，但并不等同多次反弹全局光。

练习方向：
- 第一阶段写解析球阵列。做 3x3 或 3x3x3 固定球体，先只实现最近球命中、地面平面求交、hit id 伪色和法线；确认解析求交稳定后再加光照。
- 第二阶段建立事件光源。每秒选择一个球作为发光球 `spI`，输出当前亮球 id、半径脉冲、事件时间、光源角半径和世界位置；让图像事件节奏可观察。
- 第三阶段实现球面光照。先用点光近似，再用球面光 `sphLight`，比较高光大小、亮度衰减和球体表面反射；理解面积光和点光的视觉差别。
- 第四阶段比较三种阴影。实现硬阴影、随机采样软阴影、角圆盘重叠软阴影 `sphAreaShadow`，对比成本、噪声、半影宽度和遮挡球贴近光源时的边缘质量；用图解释两个角圆盘的重叠比例。
- 第五阶段加入球体 AO 与一次反射。给命中点加入 `sphOcclusion` 和一次 `reflections`，观察球阵列互相映照、局部遮蔽和地面亮斑；同时明确这不是多次反弹 GI。
- 第六阶段同步 Sound pass。用同一个 `spI` 触发 bell、hum 或 UI 闪烁，记录视觉亮球和声音事件如何共用时间索引；如果 viewer 不支持 sound，仍保留事件表。
- 第七阶段做扩展边界测试。增加球数、移动球体或随机半径，观察解析公式、阴影近似和循环成本何时不再适合；扩展到复杂场景需要加速结构或换通用渲染路径。
- 最后把它和 path traced sphere scene 对照：本篇强调固定少量解析球的面积光/软阴影近似，不是 path tracing 或完整全局光照。

### 学习拆解与前端展示补充

- 这篇应作为“固定解析球场景里的面积光与软阴影”来展示。前端要先显示 27 个球的解析命中、当前发光球 `spI`、地面命中和 hit id，再进入 shading。
- `sphAreaShadow` 需要图解：从命中点看光源球和遮挡球都是角圆盘，阴影来自两个角圆盘的重叠比例。前端可以并排显示硬阴影、随机采样软阴影和角圆盘重叠软阴影。
- 视听同步是它的特色。当前亮球、半径脉冲、bell hit、hum 都共用同一个秒级事件索引；即使浏览器不播放 sound pass，前端也应显示事件时间轴。
- 一次反射和 `sphOcclusion` 要标明边界：它们能增强互相映照和接触遮蔽，但不是多次反弹 GI。前端可提供“无 occlusion/无 reflection/完整近似”三种对照。
- 前端展示建议：做成“解析球面光源实验台”，包含球阵列 hit id、当前发光球事件、角圆盘阴影图解、硬/软阴影对比、一次反射/遮蔽开关、Sound pass 同步时间轴和扩展成本边界。

## 其他信息

### 可复用技巧

- 球体场景适合用解析求交和解析阴影，能避免 SDF marching 的步数噪声。
- 面光源阴影可以从角半径重叠关系入手，比采样多条 shadow ray 更便宜。
- 图像和声音用同一个离散时间索引驱动，能让视听事件对齐。
- 对固定少量对象，数组循环比构建通用 BVH 更直接。

### 局限

- 反射只做一次解析命中，不是完整多次反弹全局光。
- 27 球循环在 shader 中写死，扩展到大量动态物体会很快变贵。
- 自动截图不记录声音体验，文档只能说明 sound pass 的生成逻辑。

### 二次复查记录

Shiny sphere lights 应放在“解析几何光照 -> 球面光源 -> 面积阴影近似”的学习分支里。它和很多 Shadertoy 作品不同：复杂度不来自 SDF 造型，而来自对一组简单球体做较完整的局部光照解释。因为场景只有 27 个解析球，作者可以把相交、遮蔽、反射和光源大小都写得很明确。

每秒选中的球由 `spI = floor(mod(time, float(SPH)))` 决定，并成为当前球面光 `L`。视觉上它会短暂变亮、变大，声音 pass 同步播放 bell hit。这个设计让图像和声音共用同一个离散事件时钟，是一个很干净的视听联动例子。

核心教学价值在 `sphAreaShadow`。普通硬阴影只判断 shadow ray 是否被挡住；这个 shader 把光源球和遮挡球都看成观察点处的角圆盘，用角半径重叠估算被遮住的比例，因此阴影边缘自然变软。`sphOcclusion` 则处理球体对环境光/反射的局部遮蔽，`reflections` 只做一次反射方向的球相交，用很低成本给高光球体增加互相映照的感觉。

这条适合教“当几何足够简单时，不一定要 path tracing”。固定少量解析对象可以用封闭公式解决很多视觉问题：球相交、球面光、接触遮蔽、一次反射和事件同步。缺点也明显：一旦对象从 27 个球变成复杂场景，手写循环和两两关系会迅速失控。

### 质量审计记录

审计结论：这篇应归入 analytic sphere-light shading / area-shadow angular-overlap approximation / image-sound synchronized event demo。它是解析几何灯光案例，不是 path tracing 或真实多次反弹 GI。

教学手册中建议围绕 `SPH=27` 的固定球阵列讲：`spI=floor(mod(time,SPH))` 每秒选中一个球作为发光球 `L`，同时让半径短暂脉冲；`sphIntersect/trace` 做最近球命中，地面用平面求交补充。`shade` 内部把球面光 `sphLight`、角圆盘重叠面积阴影 `sphAreaShadow`、球体环境遮蔽 `sphOcclusion` 和一次反射 `reflections` 拼起来，形成比普通 Lambert 点光更软、更亮的球阵列效果。Sound pass 用同一个秒级球索引生成 hum 与 bell hit，视听事件同步。

质量边界：源码未见明确许可证，并注明部分 sphere/trace 函数来自 iq。Sound pass 是程序生成音频，不需要外部 music/mic 输入；当前文档只确认结构，未做听感导出验证。它的解析公式依赖少量固定球体，扩展到复杂场景时不会像 path tracer 或通用渲染管线那样自然扩展。
