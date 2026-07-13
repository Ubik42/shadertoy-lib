# [SH18] Woman

```yaml
id: 4tdcWS
name: [SH18] Woman
author: reinder
source_url: https://www.shadertoy.com/view/4tdcWS
local_folder: assets/love-top-1000/000207-4tdcWS-_SH18_Woman
render_sample: artifacts/render-samples/4tdcWS-_SH18_Woman.png
deep_status: reviewed_visual_and_code
```

## 简介

一个固定视角的程序人体雕塑 shader。它用 capsule、圆角盒、smooth min 和大量局部姿态矩阵拼出坐姿女性、手指、脚趾和头发，再用 AO、软阴影、背光、发丝噪声高光与胶片噪点做成黑白摄影质感。

## 视觉理解

截图是黑白噪点感的人体 SDF 场景：人物坐在地上，身体和手脚由柔和曲面组成，头发遮住脸，左侧大片黑暗留白，右侧有地面阴影。画面像低调摄影或雕塑，而不是卡通角色。

## 代码理解与教学拆解

### 当前代码阅读

这是单 pass、固定视角优化的人体 SDF。作者明确说明目标是在一个完全程序化 fragment shader 里做有机 SDF 场景，并且模型是为特定 camera 和 lighting setup 调整的。`mapHand` 用圆角盒和多段 capsule 组合手指；`map` 用 `sdCapsuleF`、`sdCapsule`、`udRoundBox` 和 smooth min 拼出双臂、躯干、腿、脚趾和头发。大量硬编码矩阵用于把局部手/身体块旋到正确姿态。

渲染时先用 boxIntersect 限定人物包围盒，再 sphere trace 到人体或地面。身体是灰白材质，头发单独返回 `HAIR`，并用噪声和反射方向做假发丝高光。光照由主光、背光、AO、softshadow 和最终噪点构成；输出接近单色，只保留一点暖色调。

### 教学拆解建议

- 标签建议：CC BY-NC-SA 4.0、有机 SDF、固定视角人体、tapered capsule、头发噪声高光、黑白摄影。
- 教学中必须说明固定视角手调是主要前提，不能误导为通用人体建模方案。
- 可与 Bender、procedural hand、SDF creature 案例对比“硬表面角色”和“有机角色”的差别。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：大型场景组织、材质 ID、模块化与镜头、法线、阴影、AO 与基础光照。难度 5，定位：进阶样本。

学习说明：

一个固定视角的程序人体雕塑 shader。它用 capsule、圆角盒、smooth min 和大量局部姿态矩阵拼出坐姿女性、手指、脚趾和头发，再用 AO、软阴影、背光、发丝噪声高光与胶片噪点做成黑白摄影质感。

学习要点：
- 这篇是固定视角人体雕塑，不是通用角色系统；大量局部矩阵是为当前相机和光照手调姿态。
- 有机肢体主要靠 tapered capsule、普通 capsule、圆角盒和 `smooth min` 拼接，柔和过渡比 primitive 数量更重要。
- `mapHand` 先用 bounding sphere 粗剔除，再用多段 capsule 做手指，是复杂局部模块的可读写法。
- 头发几何不是逐根发丝，而是整体体积/裁剪体；发丝感来自材质中的 noise、反射方向和高光。
- 黑白摄影感由 AO、soft shadow、背光和 hash 胶片噪点共同塑造，渲染风格和建模取舍是一体的。

练习方向：
- 第一阶段做固定镜头 blockout。用 tapered capsule、普通 capsule、圆角盒和 smooth min 调出躯干/四肢坐姿大形，目标是当前相机下成立的雕塑轮廓。
- 第二阶段拆局部姿态矩阵。把左右手、腿、脚趾分别放入局部坐标矩阵中调姿态，每个模块输出材质 ID 调试色，检查固定视角遮挡。
- 第三阶段单独练手脚模块。先用 bounding sphere 粗剔除，再用多段 capsule 组合手指/脚趾，比较粗剔除前后的 `mapHand` 成本和命中稳定性。
- 第四阶段处理头发。用整体头发体积加裁剪体做大形，再在材质中用位置 noise、反射方向和高光模拟发丝，不做逐根头发建模。
- 第五阶段把人体、头发和地面三类材质分开调试，先用纯色和法线色检查形体，再进入黑白摄影风格。固定镜头雕塑需要形体先成立。
- 第六阶段搭黑白摄影渲染。保留 floor/body/hair 三类材质，叠 AO、soft shadow、背光、胶片噪点和低调曝光，形成摄影质感。
- 第七阶段做视角穿帮测试。从正面、侧面、背面各看一次并记录穿帮，把固定镜头可成立与通用角色系统区分开。
- 第八阶段写授权和定位。它是固定镜头有机 SDF 雕塑，不是通用人体系统或可复用角色资产；CC BY-NC-SA 4.0 条件需要保留。
- 做剪影优先练习：关闭所有材质，只保留黑白轮廓和地面阴影，观察坐姿、手臂、头发遮脸和腿部重叠是否在目标镜头下读得清。人体 SDF 最先要成立的是姿态剪影。
- 建立部件依赖表：躯干、左右臂、左右手、双腿、脚趾、头发、地面分别列出 primitive、局部矩阵、smooth min 半径和材质 id。复杂有机模型需要先有结构表，后续调参数才不会牵一发动全身。
- 做“摄影风格与形体”分离截图：纯白材质、法线色、AO 阴影、完整黑白胶片四版。这样能区分哪些问题来自建模，哪些只是低调曝光和噪点掩盖了形体。

### 学习拆解与前端展示补充

- 增加 fixed-camera blockout viewer。显示目标相机、人体包围盒、躯干/四肢/头发/地面剪影、遮挡关系和换视角穿帮测试结果。
- 做 organic-SDF module inspector。按身体部件拆出 `sdCapsuleF`、`sdCapsule`、`udRoundBox`、smooth min 半径、局部矩阵和材质 ID，帮助理解有机形体如何手调。
- 建 hand-and-hair breakdown。单独显示 `mapHand` bounding sphere、手指 capsule 链、脚趾结构、头发整体体积、HAIR 材质、noise 发丝高光和反射方向贡献。
- 做 monochrome-lighting stack。逐层展示纯白材质、法线色、AO、soft shadow、背光、头发高光、胶片噪点和低调曝光，区分建模问题与摄影风格遮罩。
- 前端展示建议：提供 fixed-view/body-part toggles、local-matrix pose inspector、hand module isolation、hair-shading split、lighting-stack tabs、view-breakage comparison、CC BY-NC-SA badge 和“固定镜头有机 SDF 人体雕塑非通用角色资产”提示。

## 其他信息

### 可复用技巧

- 有机 SDF 可用 tapered capsule 与 smooth min 做柔和肢体过渡。
- 固定镜头作品可以大量手调局部矩阵，不必追求通用骨骼系统。
- 头发不一定逐根建模，可用整体体积 + 高频噪声高光表达发丝。

### 局限

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International。
- 场景针对单一视角建模，换角度可能露出未建全的结构。

### 二次复查记录

这条应作为“固定视角有机 SDF 人体 / 摄影式黑白渲染”的进阶案例。作者注释明确说模型为特定 camera 和 lighting setup 调整，所以不要把它当作通用角色系统。它的工程取舍是：用大量硬编码局部矩阵把 capsule、tapered capsule、圆角盒和 smooth min 调到一个坐姿人体，而不是建立骨骼、蒙皮或可任意观察的完整模型。

手和头发是两个重要教学点。`mapHand` 先用 bounding sphere 提前剔除，再用多段 capsule 组合手指；主体 `map` 根据左右侧把点变换到不同手部局部坐标。头发则返回独立材质 `HAIR`，几何上只是整体 capsule/裁剪体，但 shading 中用位置相关 noise、反射方向和高光叠加假发丝，因此“头发感”主要来自材质噪声而不是逐根建模。

渲染也围绕黑白摄影目标服务：`boxIntersect` 先限制人体包围盒，40 步以内 sphere trace；材质只有 floor/body/hair 三类；AO、softshadow、背光和最终 hash 噪点共同塑造低调胶片感。教学中应把它放在 Bender 之后：Bender 是硬表面卡通角色，这条是有机形体和摄影构图。

### 质量审计记录

审计结论：这篇应归入 organic fixed-camera SDF character / monochrome photographic lighting / CC BY-NC-SA human figure case。它的重点不是通用人体系统，而是用大量局部 SDF 手调完成一个固定镜头下成立的黑白人体雕塑。

教学手册中建议按“形体块、局部细节、摄影渲染”拆解：`mapHand` 用 bounding sphere 加多段 capsule 做手指，主体 `map` 用 `sdCapsuleF`、`sdCapsule`、`udRoundBox` 和 `smin` 拼出坐姿肢体，并通过左右侧不同矩阵把点送入手部局部空间；头发返回 `HAIR` 材质，几何只是整体体积和裁剪，但 shading 用位置 noise、反射方向和高光叠加出发丝感。渲染上先用 `boxIntersect` 限定人物包围盒，再用 40 步内的 sphere tracing、AO、softshadow、背光和 hash 胶片噪点营造低调摄影效果。

质量边界：源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International。它服务特定 camera 和 lighting setup，换视角会暴露建模不完整；学习书中应把它作为固定镜头有机 SDF 案例，而不是可复用角色资产。
