# Smiley Tutorial

```yaml
id: lsXcWn
name: Smiley Tutorial
author: BigWIngs
source_url: https://www.shadertoy.com/view/lsXcWn
local_folder: assets/love-top-1000/000251-lsXcWn-Smiley_Tutorial
render_sample: artifacts/render-samples/lsXcWn-Smiley_Tutorial.png
deep_status: reviewed_visual_and_code
```

## 简介

一个 2D 卡通笑脸绘制教程 shader。它把头、眼睛、眉毛、嘴和腮红拆成独立函数，用局部坐标、smoothstep mask、渐变和镜像组合出干净的表情图标，并保留鼠标驱动的简单互动。

## 视觉理解

截图是黑色背景上的卡通笑脸：黄色圆脸、大眼睛、眉毛、腮红和嘴部都由干净的渐变与边缘遮罩组成。它明显是教程型 shader，目标是把 2D 形状组合讲清楚。

## 代码理解与教学拆解

### 当前代码阅读

代码按面部组件拆分：`Head` 画头部圆形、阴影和高光，`Eye` 画眼白/瞳孔/高光，`Brow` 画眉毛，`Mouth` 画嘴形，`Smiley` 负责把这些部件组合并镜像左右眼。辅助函数 `remap`、`remap01`、`within` 用来把局部坐标和数值范围转成方便调的 0 到 1 mask。

这不是基于距离场 primitive 的极简拼图，而是大量使用 smoothstep、局部坐标、渐变和条件 mask 来画卡通部件。鼠标位置可影响表情/视线，使教程从静态图标扩展到简单交互。

### 教学拆解建议

- 教学书中和 2D SDF glyph、UI HUD、logo shader 放在同一大章。
- 可补“全局 uv -> 局部 rect -> 部件 alpha 合成”的流程图。
- 前端标签建议补 procedural-2d-illustration、smoothstep-mask、noncommercial-license。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：Shader 内应用、小游戏、GUI 与文字系统。难度 2，定位：教程样本。

学习说明：

一个 2D 卡通笑脸绘制教程 shader。它把头、眼睛、眉毛、嘴和腮红拆成独立函数，用局部坐标、smoothstep mask、渐变和镜像组合出干净的表情图标，并保留鼠标驱动的简单互动。

学习要点：
- 这篇是 2D procedural illustration 的入门样本：不要先看颜色效果，先看全局 `uv` 如何被 `within` 映射到头、眼、眉、嘴等局部矩形。
- 每个语义部件返回 `vec4(color, alpha)`，`Smiley` 再按层合成；这是比“所有形状写在 mainImage 里”更可维护的 2D shader 组织方式。
- `remap/remap01/within` 把距离、局部坐标和数值范围转成 0 到 1 mask，让表情参数可以细调。
- 左右眼、眉毛等对称部件通过坐标镜像复用同一函数，减少重复逻辑并保持表情统一。
- `smile` 和鼠标位置同时驱动瞳孔、眉毛、嘴部曲率、高光和轻微脸部偏移，说明一个情绪参数可以贯穿多个局部组件。

练习方向：
- 先写一个只含 `Head` 的圆脸，输出圆形 mask、边缘阴影和高光三张调试图。不要急着画五官，先把圆形边缘、脸部渐变、rim 和高光位置调清楚，理解插画质感来自多个柔和 mask 叠加。
- 用 `within` 做一个局部矩形组件系统，让眼睛、嘴巴、眉毛都在自己的局部坐标里绘制。每个组件返回 `vec4(color, alpha)`，主函数只负责排布和 alpha 混合，这能训练 2D shader 的组件化组织能力。
- 用镜像复用同一个 `Eye` 函数画左右眼，再加入鼠标控制瞳孔方向。练习时分别输出眼白、虹膜、瞳孔和高光，观察一个局部函数如何同时管理颜色层和遮罩层。
- 把 `smile` 参数接到眉毛角度、嘴部曲率、瞳孔大小和高光抖动，观察统一表情控制如何成立。重点是让多个部件朝同一个情绪方向变化，而不是每个部件独立随机动。
- 最后把硬边 circle/box mask 改成 `smoothstep` / `fwidth` 抗锯齿，对比插画质感差异。硬边适合调试形状，柔边和渐变才会让它接近干净的卡通图标。
- 扩展练习做三套表情 preset：开心、疑惑、生气。只改参数和局部变形，不改整体组件结构，用来验证这种语义拆分是否真的可维护。
- 做主题替换。保持 Head/Eye/Mouth/Brow 组件结构，替换成机器人脸、贴纸表情或 UI 状态图标，观察哪些层能复用，哪些需要重新画局部 mask。
- 文档中保留 CC BY-NC-SA 边界。它适合做 2D procedural illustration 入门，不是 Bezier 文字路径或复杂 SDF 角色。

### 学习拆解与前端展示补充

- 这篇是 2D shader 组件化教学的好入口。前端不应只放最终笑脸，而应按 Head、Eye、Brow、Mouth、Blush、Smiley composition 分成语义组件，展示每个函数如何输出颜色与 alpha。
- “全局 uv 到局部组件 rect”的过程需要可视化：显示全局坐标、`within` 选择范围、局部坐标、组件 alpha 和最终混合层级。这样用户能理解 2D 插画 shader 的工程组织，而不是只学几个圆形 mask。
- 表情参数值得做成交互控制。`smile`、鼠标视线、眉毛角度、瞳孔大小、嘴部曲率和高光偏移应该联动显示，让用户看到一个情绪变量如何贯穿多个局部组件，形成统一表情。
- 这篇适合做“从硬边 mask 到插画质感”的对比：同一部件分别显示硬圆、smoothstep 柔边、渐变阴影、高光和最终 alpha 混合。它比直接讲复杂 SDF 字形更容易建立 2D procedural illustration 的基本感觉。
- 前端展示建议：做成“2D 表情组件实验台”，左侧是组件树和局部坐标框，中央是最终笑脸，右侧是 Head/Eye/Mouth/Brow 分层调试、表情 preset、鼠标视线模拟和 CC BY-NC-SA 授权提示。

## 其他信息

### 可复用技巧

- 卡通 UI/表情 shader 很适合按语义部件拆函数。
- `remap` 和 `within` 这类小工具能让局部形状参数更好调。
- 左右对称部件可以通过坐标镜像复用同一函数。
- smoothstep mask 加渐变，比硬圆形更接近插画质感。

### 局限

- 源码标注 CC BY-NC-SA 3.0。
- 这是教学示例，功能集中在一个表情，不是完整表情库。
- 适合 2D 图标/教程，不提供 3D 光照或真实材质。

### 二次复查记录

Smiley Tutorial 是“2D procedural illustration”最适合作为入门教学的样本之一。它没有 raymarch、没有纹理、没有复杂噪声，而是用局部坐标、smoothstep mask、范围 remap、alpha 混合和镜像，把一个干净的卡通表情拆成可读的语义部件。它适合放在 2D shaping/UI icon 章节，作为从函数画圆到可维护插画 shader 的桥。

源码结构非常教学化：`Head` 负责脸部圆形、边缘阴影、rim 和高光；`Eye` 负责眼白、虹膜、瞳孔、反光和视线跟随；`Mouth` 根据 `smile` 改变嘴形和牙齿/舌头位置；`Brow` 根据表情调整眉毛角度和阴影；`Smiley` 用 `within` 把全局 uv 映射到各部件局部矩形，并用 alpha 把返回的 `vec4` 合成。每个部件都有提前的 bounding 判断，避免对不相关区域做复杂计算。

交互层也值得讲：鼠标位置转成 `m` 后既影响视线，也通过 `uv -= m*sat(.23-d)` 让脸部整体产生轻微跟随偏移；未移动鼠标时，用 sin/cos 自动环视。`smile = sin(t*.5)*.5+.5` 不是只切换表情，而是连续驱动眉毛、瞳孔大小、嘴部曲率和高光抖动，这说明一个表情参数可以贯穿多个局部部件，形成统一情绪。

复用上，它最适合作为 2D shader 组件化范式：把图形按语义函数拆开，每个函数返回颜色和 alpha，最后由主组合函数混合。它不适合直接当商业表情库，因为源码是 CC BY-NC-SA 3.0；但作为学习如何组织 2D procedural illustration，非常清楚。

### 质量审计记录

审计结论：这篇应归入 2D procedural illustration 入门教程。它不是 SDF primitive 炫技，也不是贴图图标，而是用语义函数和 alpha 合成组织一个可交互卡通表情。

教学手册中建议把它作为“从局部坐标到组件化插画”的第一课：`within` 把全局 uv 映射到眼睛、嘴、眉毛等局部矩形；每个组件返回 `vec4` 颜色与 alpha；`Smiley` 通过镜像复用左右眼，再按顺序混合。`smile` 参数同时影响眉毛角度、瞳孔尺寸、嘴部弯曲和高光抖动，展示一个表情参数如何驱动多个局部部件。

质量边界：源码 CC BY-NC-SA 3.0，适合学习但不能当商业表情库直接使用。教学书里要把它和 NEON LOVE/Power 区分：它更偏 smoothstep mask 和插画组织，不是 Bezier 路径模板，也不是复杂 SDF 角色肖像。
