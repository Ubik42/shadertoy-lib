# Reclaim the streets

```yaml
id: fdSGWw
name: Reclaim the streets
author: evvvvil
source_url: https://www.shadertoy.com/view/fdSGWw
local_folder: assets/love-top-1000/000222-fdSGWw-Reclaim_the_streets
render_sample: artifacts/render-samples/fdSGWw-Reclaim_the_streets.png
deep_status: reviewed_visual_and_code
```

## 简介

一个 live-coded 正交城市 morph shader。它用压缩的 SDF box、环形和折叠重复结构构造街道、路灯、建筑与有机藤蔓，并用时间驱动城市被自然结构侵入/重塑的 demoscene 转场。

## 视觉理解

截图是左右镜像的城市/有机结构混合体。画面两侧有金色线框建筑和街道网格，中部是黑色藤蔓/管线与灰褐立柱，整体像城市被植物或有机形态重新占据后的正交镜头。

## 代码理解与教学拆解

### 当前代码阅读

源码开头说明这是 Revision 2021 Shader Showdown 半决赛现场 25 分钟 live coding 的获胜 shader。代码高度压缩，`bo` 是 box 距离，`fb` 生成环形/柱状/路灯/有机结构片段，`mp` 是主距离/材质场，会在循环中对空间做旋转、折叠、缩放和重复，逐层生成街道与有机管线的混合。

`tr` 是 raymarch 函数，固定正交方向向前 march；主函数计算法线、AO/soft shadow 宏，并用时间 `tt=mod(iTime,62.82)+8.` 驱动转场和形态变化。标题里的 reclaim 体现在城市几何和自然/有机结构的 morph。

### 教学拆解建议

- 教学书中和 Descent 3D 对照：一个是网格 DDA 城市，一个是 live-coded SDF 城市 morph。
- 可补 live coding 读法：先找距离场角色，再理解压缩变量。
- 前端标签建议补 livecoding-sdf、urban-organic-morph、orthographic-demoscene、revision-2021。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：大型场景组织、材质 ID、模块化与镜头、空间重复、镜像、折叠与分形距离估计。难度 5，定位：综合案例。

学习说明：

一个 live-coded 正交城市 morph shader。它用压缩的 SDF box、环形和折叠重复结构构造街道、路灯、建筑与有机藤蔓，并用时间驱动城市被自然结构侵入/重塑的 demoscene 转场。

学习要点：
- 这篇要放在 live-coded demoscene SDF 里读：25 分钟现场创作背景解释了变量压缩和多职责函数。
- `bo` 是 box primitive，`fb` 是局部模块生成器，同时承担建筑、路灯、灯泡 glow 和黑色有机结构。
- `mp` 用 `mod(p.z-tt,10.)` 做行进重复，再通过 5 次 `abs` 折叠、旋转和缩放递归铺开模块。
- 时间参数 `b=clamp(cos(...))` 控制城市结构和有机/自然形态之间的 morph，是标题叙事的技术核心。
- 正交相机和左右镜像让有限几何像舞台布景一样铺满画面，服务现场视觉冲击。
- 材质 id `z.y` 区分黑色有机部分、白色建筑/街道和灯光，短代码里材质与距离场强耦合。
- 现场作品的比赛、时间、获胜背景是重要元数据，应和技术分析一起保留。

练习方向：
- 先把 `bo/fb/mp/tr` 改写成命名函数，并给每个函数标出“primitive、module、scene map、march”职责；读 live-coded shader 先解压变量职责。
- 固定时间参数，只渲染城市状态；再固定另一个时间，只渲染有机侵入状态；把 morph 前后两端截图放在一起，说明标题叙事如何落到参数上。
- 单独可视化 `fb` 模块中的建筑、路灯、灯泡 glow 和黑色结构，理解一个函数如何多用途复用；livecoding 中函数常常承担多种角色。
- 关闭 `mod(p.z-tt,10.)` 和折叠递归，逐步恢复，观察有限模块如何变成街道峡谷；先看局部模块，再看重复，再看折叠扩张。
- 输出材质 id、glow 累积和距离值三张调试图，理解黑色有机结构、白色建筑/街道和灯光如何在短代码里耦合。
- 做一版工程化拆分：距离、材质 ID、glow 累积分别返回，比较和 livecoding 写法的可维护性差异；现场压缩写法有创作语境，不等于工程最佳结构。
- 对比 DDA/体素城市和解析城市案例，说明本条是正交舞台式 demoscene 构图，不是通用城市生成器。
- 保存现场比赛、时长和获奖背景作为元数据；livecoding 压缩写法的价值需要放在创作语境里读。
- 增加时间片检查。截取城市、侵入中段、自然结构占优、循环回到城市四个时刻，标注 `b` 参数和主要形体变化，帮助理解 morph 叙事。
- 做舞台构图测试。保持正交相机、改成透视相机、改变左右镜像和裁切比例，观察 livecoding 作品如何依赖舞台式画面组织。
- 做原创主题迁移。保留“城市结构被另一类结构侵入”的 morph 架构，替换成电路被植物侵入、机械被水晶侵入或文字被裂纹侵入，训练叙事参数设计。

### 学习拆解与前端展示补充

- 增加 livecoding-context card。显示 Revision 2021 Shader Showdown、25 分钟现场编码、获胜作品、压缩变量风格和“读法优先于工程化重构”的背景。
- 做 compressed-SDF role map。把 `bo`、`fb`、`mp`、`tr` 展开为 primitive、module、scene map、raymarch，并标出距离、材质 id、glow 累积的耦合点。
- 建 urban-organic timeline。截取城市端、侵入中段、有机结构占优、循环回到城市四个时刻，显示 `tt/b/bb` 参数、重复/折叠状态和主要形体变化。
- 做 orthographic-stage composition panel。对比正交相机、透视相机、左右镜像开关、不同裁切比例和 glow 强度，说明舞台式构图如何放大有限几何。
- 前端展示建议：提供 time-slice scrubber、function-role annotation、material-id/glow debug、folding/repetition toggles、livecoding metadata badge、license-unknown badge 和“现场压缩 SDF 城市/有机 morph 非通用城市生成器”提示。

## 其他信息

### 可复用技巧

- livecoding shader 往往用少数短函数承担多种形态，读时要按距离场角色拆解。
- 正交相机和左右镜像能让有限几何显得更宏大。
- 城市到自然的 morph 可以通过同一 SDF 中的 mix/时间参数实现。
- 现场作品的注释是重要元数据，应记录比赛、时间和创作上下文。

### 局限

- 源码中未看到明确许可声明。
- 代码为现场压缩写法，可读性和可维护性不高。
- 本地截图只是一帧，无法覆盖 62 秒转场。

### 二次复查记录

Reclaim the streets 是 demoscene live coding 语境下的“压缩 SDF 城市/有机体转场”。源码开头记录了 Revision 2021 Shader Showdown 半决赛、25 分钟现场创作和获胜背景，这个上下文很重要：它的代码不是工程化清晰结构，而是为现场速度和视觉冲击服务。教学时应放在 live-coded demoscene SDF / urban morph。

`bo` 是 box SDF，`r2` 是 2D 旋转，`fb` 是主要局部形体生成器。`fb` 会根据传入层级 `i` 和缩放 `s` 生成环状管、垂直柱、路灯、灯泡 glow、黑色有机结构，并通过 `max` 裁剪在局部高度范围内。变量 `b` 由 `cos(op.z*.1+tt*.4)` 得到，会在城市/自然形态之间调制；`g += 0.1/(0.1+la*la*40.)` 累积路灯光晕。

`mp` 是主距离场。它先按时间参数 `bb` 旋转空间，再把 `p.z=mod(p.z-tt,10.)-5.` 做前后重复；循环 5 次执行 `np.xz=abs(np.xz)-2.1+sin(np.y*.5)*.5*b`、旋转、放大 `np*=2.1`，再调用 `fb`。这让同一局部模块在空间中递归生成城市网格、桥架、藤蔓/管线混合形态。地面/墙面由 `p.y+2.+3.*cos(p.x*.35)` 等项补上。

渲染是正交相机：`ro=vec3(uv*8.,-8.)`，`rd=vec3(0,0,1)`。`tr` march 到距离场，命中后用四面体偏移估算法线，宏 `a(d)` 做 AO 近似，`s(d)` 做沿光方向的 soft shadow。材质 id `z.y` 区分黑色有机部分、白色建筑/街道、灯光等。独特亮点是“少数 SDF 函数通过折叠递归和时间参数完成城市被重新占据的叙事”。

### 质量审计记录

审计结论：这篇应归入 live-coded demoscene SDF / orthographic urban-organic morph。它不是工程化城市生成器，而是 Revision 2021 Shader Showdown 半决赛 25 分钟现场编码作品，代码压缩和视觉叙事同等重要。

教学手册中建议讲“压缩 SDF 的读法”：`bo` 是 box primitive，`fb` 在一个局部模块里同时承担建筑、路灯、灯泡 glow、黑色有机结构；`mp` 用 `p.z=mod(p.z-tt,10.)-5.` 做行进重复，用 5 次 `abs` 折叠、旋转和缩放把局部模块递归铺开；`b=clamp(cos(op.z*.1+tt*.4),...)` 让城市/有机形态切换。正交相机 `ro=vec3(uv*8.,-8.)` 让画面像舞台构图。

质量边界：源码未见明确许可证。学习书应把它和 DDA/体素城市分开，重点讲 live coding 约束下如何用少量函数制造复杂叙事，而不是要求变量命名或结构可维护。
