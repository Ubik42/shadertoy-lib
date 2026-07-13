# Realistic Eye

```yaml
id: XsfGWj
name: Realistic Eye
author: TekF
source_url: https://www.shadertoy.com/view/XsfGWj
local_folder: assets/love-top-1000/000150-XsfGWj-Realistic_Eye
thumbnail: assets/love-top-1000/000150-XsfGWj-Realistic_Eye/thumbnail.jpg
render_sample: artifacts/render-samples/XsfGWj-Realistic_Eye.png
deep_status: reviewed_visual_and_code
```

## 简介

Realistic Eye 是一个眼球材质 R&D shader。它用 raymarch 生成角膜鼓包和眼球轮廓，程序化构造虹膜、瞳孔、巩膜血丝、折射、反射、Fresnel、眼睑遮蔽和近似次表面散射。适合学习复杂有机材质如何在单 pass 中拆成几何、光学和调试开关。

## 视觉理解

本地截图显示一只被眼睑裁切的蓝灰色眼球：左侧巩膜受强光照亮并带红色血丝，右侧虹膜有径向纹理和黑色瞳孔，整体放在棕色背景前。默认预览依赖 texture 和 keyboard 输入，但在无交互状态下已经能表现主要眼球材质。

草稿把它写成海面效果是错误的。它应归入 lighting-materials、raymarching-sdf、texture-media、interaction-game-ui 和 visual-composition，重点是眼球材质、虹膜折射、反射、巩膜次表面散射和眼睑遮蔽。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，输入包含随机纹理和 keyboard 状态。`ReadKey` 从 keyboard texture 读取开关，用于控制折射、fake photon mapping、subsurface scattering、reflection、ambient occlusion、虹膜颜色和法线等调试项。

几何部分由 `Isosurface` 定义眼球和角膜鼓包，`Trace` 做 sphere tracing，`GetNormal` 通过差分估算法线。`ComputeEyeRotation` 通过鼠标或噪声时间序列驱动眼球转动，`ApplyEyeRotation` 把世界点映射到眼球局部空间。

`Shading` 是核心：它先用 `GetEyelidMask` 裁掉眼睑区域，再对虹膜区域做折射近似，求 ray 与虹膜平面的交点。`GetIrisPattern` 用噪声生成虹膜纹理与法线扰动，fake photon mapping 尝试模拟角膜/眼球几何对虹膜照明的聚焦效果。巩膜区域混入血丝纹理，按光照方向做近似 SSS；最后叠加 sky reflection、specular、Fresnel 和眼睑反射遮蔽。

### 教学拆解建议

- 可制作一节“眼球材质分层”：角膜、虹膜、瞳孔、巩膜、眼睑、反射分别讲。
- 前端若支持 keyboard texture，可把这些 debug 开关暴露成 UI，以便教学对比。
- 后续复刻只应实现机制示例，避免直接照搬完整源码。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 半透明、次表面散射与有机材质。辅助关联：反射、折射、Fresnel 与玻璃/水/晶体、Shader 内应用、小游戏、GUI 与文字系统、Hash、随机、噪声与 fBM。难度 5，定位：参考样本。

学习说明：

Realistic Eye 是一个眼球材质 R&D shader。它用 raymarch 生成角膜鼓包和眼球轮廓，程序化构造虹膜、瞳孔、巩膜血丝、折射、反射、Fresnel、眼睑遮蔽和近似次表面散射。适合学习复杂有机材质如何在单 pass 中拆成几何、光学和调试开关。

学习要点：
- 复杂材质可以用 keyboard texture 开关逐项调试，让一个 shader 同时承担 demo 和实验台。
- 虹膜可用平面交点 + 极坐标噪声构造，不必真实建模凹凸。
- 角膜折射、Fresnel 和 sky reflection 是眼球可信度的关键组合。
- 眼睑遮罩既参与可见性，也可以参与 AO 和反射遮蔽。

练习方向：
- 第一阶段把眼球拆成角膜、虹膜、瞳孔、巩膜、眼睑遮罩五层，分别输出调试颜色和 mask 边界。确认每层职责：角膜负责湿润透明，虹膜负责细节，巩膜负责有机白色，眼睑负责裁切和遮蔽。
- 第二阶段用平面交点和极坐标噪声生成虹膜纹理，再加入瞳孔半径控制和径向法线扰动。先不追求真实凹凸建模，重点让视线穿过角膜后能找到稳定的虹膜局部坐标系。
- 第三阶段单独实现角膜折射、Fresnel 和 sky reflection 三个开关，观察透明外壳如何决定眼球湿润感。保留同一虹膜和巩膜，只切换光学层，便于看出贡献。
- 第四阶段将眼睑遮罩同时用于可见性、AO 和反射遮蔽，对比只做遮挡 mask 时的塑料感。眼睑不是简单剪裁，它解释了眼球上下缘为什么更暗、反射为什么被盖住。
- 第五阶段给巩膜加入视角混合、血丝噪声和弱 SSS 暖色项，和纯白 Lambert 材质并排比较。目标是避免眼白变成塑料球，同时不让血丝抢过虹膜主体。
- 第六阶段做“从白球到可信眼球”的逐层截图：白球、巩膜、虹膜、瞳孔、角膜折射、反射、眼睑遮蔽、最终调色。这个顺序最适合教学。
- 第七阶段复刻 keyboard texture 调试体系：为折射、SSS、反射、AO、虹膜法线、颜色各做一个开关，并把当前开关状态显示成小型 overlay。
- 第八阶段写边界说明：光学效果是艺术近似，不是医学眼球模型；复刻时学习机制和调试体系，不直接照搬未明许可源码。
- 增加眼球解剖材质面板。角膜、虹膜、瞳孔、巩膜、血丝、眼睑 mask、反射层分别输出 mask/颜色/法线/贡献，便于按层学习复杂有机材质。
- 做角膜光路调试。显示入射 ray、折射 ray、虹膜平面交点、Fresnel 权重、sky reflection 和 specular，让“湿润感”从最终高光变成可追踪路径。
- 建 keyboard 开关 UI 镜像。前端用普通控件模拟 keyboard texture，显示当前折射、fake photon、SSS、reflection、AO、虹膜法线和颜色开关状态。
- 做巩膜有机感对照。纯白 Lambert、加血丝、加视角混合、加弱 SSS、加眼睑遮蔽五版并排，说明眼白可信度来自多层小贡献。
- 前端展示建议：提供 anatomy masks、cornea ray path、iris polar texture、sclera compare、keyboard toggle mirror、逐层构建 storyboard 和许可未明提示。

## 其他信息

### 可复用技巧

- 复杂材质可以用 keyboard texture 开关逐项调试，让一个 shader 同时承担 demo 和实验台。
- 虹膜可用平面交点 + 极坐标噪声构造，不必真实建模凹凸。
- 角膜折射、Fresnel 和 sky reflection 是眼球可信度的关键组合。
- 眼睑遮罩既参与可见性，也可以参与 AO 和反射遮蔽。
- 对巩膜用视角、血丝噪声和近似 SSS 混合，可避免纯白塑料感。

### 局限

- 许多光学效果是艺术近似，不是完整生理或物理眼球模型。
- 默认预览没有交互键切换，无法覆盖源码中所有 debug 模式。
- 源码没有明确许可标记，后续复用应保留来源并避免直接复制完整实现。
- 本条目已完成源码和本地截图复核。

### 二次复查记录

Realistic Eye 应作为“复杂有机材质拆层”的重点案例，而不是简单归为一个 SDF 眼球。它的学习价值在于把眼睛拆成几何外形、眼睑裁切、角膜折射、虹膜纹理、巩膜血丝、次表面散射、反射和调试开关。每一层都不是完全物理正确，但组合后抓住了真实眼睛最敏感的视觉线索。

几何上，`Isosurface` 不是一个普通球。它先把世界点转到眼球局部空间，再用截面角度给角膜和虹膜区域加鼓包；`GetEyelidMask` 用倾斜坐标、上下眼睑曲线和 blink 噪声裁掉可见区域。这样眼球本体和眼睑不是两个完整模型，而是用距离场与遮罩共同定义出可见轮廓。

材质核心在 `Shading`。虹膜区域先做折射近似，把视线穿过角膜后投到一个虹膜平面上，再用极坐标噪声生成放射状纹理和法线扰动。fake photon mapping 试图表现角膜/眼球形状对虹膜照明的聚焦，虽然不是完整 caustics，但能让虹膜有局部亮暗。巩膜则用血丝噪声、视角混合和近似 SSS 避免纯白塑料感。最后的 sky reflection、specular 和 Fresnel 负责“湿润透明表面”的第一眼可信度。

最值得学习的是 keyboard texture 的调试体系。折射、SSS、reflection、AO、虹膜法线、颜色等都能被开关控制，这让 shader 不只是最终效果，也是一个材质实验台。教学书中可以把它拆成“从无反射白球到可信眼球”的逐层构建过程，帮助学习者理解每层贡献。

### 质量审计记录

审计结论：这是复杂有机材质分层与调试开关体系案例，源码没有明确统一许可证。它应作为眼球/湿润透明材质的学习样本，而不是单纯 SDF 球体。

教学拆解应分层讲：`Isosurface` 定义眼球与角膜鼓包，`GetEyelidMask` 裁出上下眼睑轮廓，`Shading` 里再按角膜折射、虹膜极坐标纹理、fake photon mapping、巩膜血丝、近似 SSS、sky reflection 和 Fresnel 逐层叠加。keyboard texture 的开关体系可用来做逐层教学。

质量边界：光学效果是艺术近似，默认预览不覆盖所有 debug 模式，后续复刻应实现机制而非照搬源码。手册中应安排“从白球到可信眼球”的逐层构建练习。

### 复核证据

- 本地截图：`artifacts/render-samples/XsfGWj-Realistic_Eye.png`
- 本地源码：`assets/love-top-1000/000150-XsfGWj-Realistic_Eye/image.glsl`
- 输入资源：`texture` x1，`keyboard` x1。
