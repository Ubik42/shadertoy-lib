# Happy Jumping

```yaml
id: 3lsSzf
name: Happy Jumping
author: iq
source_url: https://www.shadertoy.com/view/3lsSzf
local_folder: assets/love-top-1000/000911-3lsSzf-Happy_Jumping
render_sample: artifacts/render-samples/3lsSzf-Happy_Jumping.png
deep_status: reviewed_visual_and_code_restricted_sdf_character_animation_quality
```

## 视觉判断

截图是一个柔软卡通生物在绿色草地和圆鼓鼓树木之间跳动。前景角色像橙黄色果冻，头上有绿色块状帽/树冠，背景是柔和天空和云。画面重点不是真实材质，而是“软体角色动画”和可爱构图。

## 代码理解

单 Image pass，无外部输入。角色、地面、树木都由 SDF 组成。`map` 接收动画时间，把球、椭球、stick 等距离函数组合成身体、头、眼睛、耳朵、手脚。`smin` / `smax` 用于把身体部件平滑融合。`raycast` 做求交，`calcNormal`、`calcSoftshadow`、`calcOcclusion` 给角色加体积感。

角色“跳”和“看”的感觉来自对时间参数的曲线化处理，而不是骨骼动画。

## 重写简介

一个用 SDF 搭出的软体卡通角色动画。它把椭球、球和变半径 stick 平滑融合成身体、四肢、眼睛和耳朵，再用时间曲线驱动跳跃、眨眼和姿态变化。背景树和地形同样是程序化软形体，整体形成一个可爱的低多边形/黏土感小场景。

## 可复用技巧

- SDF 不只适合硬表面，也适合软体角色。
- `smin` 是把身体部件融合成“有机整体”的关键。
- 动画可以先设计少数 phase，再把各部件映射到这些 phase。
- 卡通角色要优先保证轮廓和表情读得清楚。

## 局限

- 作者注释说角色经常 off-model，说明这种程序角色对参数很敏感。
- 固定构图和角色比例强绑定，扩展成通用角色系统不容易。

## 二次复查记录

这篇适合放在“软体卡通 SDF 角色动画”的章节。它的价值不是复杂材质，而是用少量软体 primitive 做出清楚的角色表情和动作。和 `Dolphin` 这种骨架曲线动物不同，`Happy Jumping` 更像一套基于 phase 的卡通摆姿系统：跳跃、身体压缩、眼睛眨动、手脚摆动都由少数时间曲线控制。

`map(pos, atime)` 是角色和环境的统一距离场。身体由椭球/球体融合，`smin` 让头、身体和四肢变成果冻一样的连续体，`smax` 用来切掉或压出局部形状。眼睛部分用 `blink = pow(0.5+0.5*sin(2.1*iTime),20.0)` 控制眨眼形变，四肢和耳朵则随跳跃 phase 改变位置和融合半径。背景树、地形和软形体也在同一个风格里，避免角色和场景割裂。

渲染管线保持简单但完整：`raycast()` sphere trace 命中，`calcNormal()` 求法线，`calcSoftshadow()` 和 `calcOcclusion()` 给软体体积感，材质根据 ID 切身体、眼睛、树和地面颜色。它的“可爱”主要来自轮廓比例、弹性时序和清晰眼睛，而不是纹理细节。

手册中可以用它解释卡通 SDF 的风险：参数稍微变化，角色就会 off-model，因为眼睛、手脚和身体融合半径都强依赖固定比例。复用时应先锁定角色轮廓和表情读法，再加跳跃曲线；不要一开始追求通用骨骼系统。

## 质量审计记录

这篇的主分类应保持在“几何/SDF 组合”下的角色动画路线，而不是简单归到自然地形或卡通插画。预览中大面积天空、草地和树只是为了衬托主体，真正可学习的核心是 `map(pos, atime)` 如何用少数 phase 同时控制身体压缩、跳跃位移、头部朝向、手脚摆动和眨眼。

技术拆解上，它是一个很好的“软体角色 SDF”样本：`sdEllipsoid` 定身体体块，`sdStick` 定四肢/耳朵，`smin` 把部件融合成果冻感轮廓，`smax` 切嘴部或局部凹陷；`raycast`、`calcNormal`、`calcSoftshadow`、`calcOcclusion` 组成标准 SDF 渲染骨架。教学顺序上适合放在 `Raymarching - Primitives` 之后，用来说明 primitive 字典如何升级为有表情的角色。

复用边界需要写清楚：源码开头是严格用途声明，明确禁止训练 AI 模型和复用分发，因此知识库只能保留解析、链接和学习说明，不应抽取代码片段作为可复用模板。学习时提炼的是“先锁角色轮廓与表情，再让 phase 驱动部件参数”的方法，而不是复制角色形象或源码。
