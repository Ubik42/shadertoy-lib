# Kirby Jump

```yaml
id: lt2fD3
name: Kirby Jump
author: fizzer
source_url: https://www.shadertoy.com/view/lt2fD3
local_folder: assets/love-top-1000/000238-lt2fD3-Kirby_Jump
render_sample: artifacts/render-samples/lt2fD3-Kirby_Jump.png
deep_status: reviewed_visual_and_code
```

## 简介

一个纯代码建模的 Kirby 角色 SDF shader。它用球、拉伸椭球、smooth min 和 smooth max 拼出身体、手、鞋、嘴和舌头，再用 AO、阴影、反弹光和星星背景构成一张跳跃角色静帧。

## 视觉理解

截图是粉色背景中的 Kirby 跳跃姿态：圆身体、大眼睛、红鞋、星星背景和柔和地面阴影都很完整。风格是可爱的 3D SDF 角色静帧。

## 代码理解与教学拆解

### 当前代码阅读

`sceneDist` 用基本 SDF 拼角色：`shoesDist` 处理两只红鞋，主体是球，左右手臂是拉伸椭球，嘴巴通过 `smax` 从身体里裁掉一块，舌头再用小球/椭球加回。`smin` 让身体、手臂和舌头连接柔和，`smax` 用于切割嘴部。

主渲染做 80 步 raymarch，命中后用 `sceneNorm` 求法线，向灯光方向追 shadow ray，并计算 ambient occlusion。材质通过命中位置和 `shoesDist` 判断皮肤、鞋、嘴、舌头和地面；背景用粉色渐变与 `starShape` 画出星星，地面有柔和阴影和反弹绿光。

### 教学拆解建议

- 教学书中和 Smiley Tutorial、Robin 对照：2D 表情、SDF 卡通角色、完整 SDF 生物场景。
- 可补“smin 软连接 vs smax 软切割”的角色造型示意。
- 前端标签建议补 sdf-cartoon-character、smooth-boolean-modeling、ip-reference。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：风格化插画、海报、笔触与非真实感渲染、法线、阴影、AO 与基础光照。难度 3，定位：核心样本。

学习说明：

一个纯代码建模的 Kirby 角色 SDF shader。它用球、拉伸椭球、smooth min 和 smooth max 拼出身体、手、鞋、嘴和舌头，再用 AO、阴影、反弹光和星星背景构成一张跳跃角色静帧。

学习要点：
- 卡通角色可以用少量 SDF primitive 加 smooth min/smooth max 完成。
- 嘴巴这类凹形细节适合用 smooth max 从主体中裁切。
- shoesDist 既可参与几何，也可在着色阶段作为材质 mask。
- 背景星星和地面软阴影能显著提升角色完成度。

练习方向：
- 第一阶段用原创角色替代既有 IP。用身体球、手臂椭球、鞋/脚椭球和 `smin` 软连接搭出卡通形体，只学习 SDF 卡通造型方法，不沿用既有角色轮廓。
- 第二阶段练软连接体块。分别调整身体、手、脚的 primitive 半径、拉伸和 `smin` 半径，输出 body/hand/shoe 三个距离场，观察玩具感来自圆润体块和软布尔。
- 第三阶段练软切割表情。用 `smax` 从身体切出嘴部凹形，对比硬切、软切和不同 radius 对表情轮廓的影响，并输出裁切区域距离调试色。
- 第四阶段分离材质 mask。用局部坐标和 `smoothstep` mask 画眼睛、腮红、鞋色、嘴部和高光，避免每个颜色都改动主体 SDF。
- 第五阶段复用距离字段。让 `shoesDist` 同时参与几何和着色，练习同一距离字段的双重用途；同时记录它在动画角色中应拆成更清楚的部件数据。
- 第六阶段补完整静帧光照。加入地面软阴影、4 次 AO、shadow ray、地面反弹光、星星背景和相机构图，对比只有形体与完整卡通静帧的完成度。
- 第七阶段做姿态重构。把跳跃姿势改成站立、挥手、坐下三版，记录哪些体块位置需要重写，哪些材质 mask 可以保留。这个练习能看出硬编码静帧角色和可动画角色系统的差距。
- 第八阶段做原创化改造。改身体比例、五官形状、鞋/手颜色和背景符号，保留 SDF 软布尔方法但让角色脱离既有 IP 识别；保存“参考方法”和“公开可用形象”的差异说明。
- 第九阶段写资产边界。区分“单张姿态建模”和“可动画角色系统”：本条适合学习构图、软布尔和材质 mask，不等于骨架、表情系统或可复用角色资产。

### 学习拆解与前端展示补充

- 这篇应作为 SDF 卡通角色静帧方法来展示，重点不是复用具体形象，而是学习圆润 primitive、smooth min 软连接、smooth max 软切割和局部材质 mask 的组织方式。
- 前端可以把几何拆成身体球、手臂椭球、鞋、嘴部切口、舌头和地面。每个部件单独显示距离场，再显示 `smin/smax` 合成结果，让用户直观看到软连接和软切割的分工。
- 材质层需要与几何层分开：`shoesDist` 同时参与几何和红鞋 mask，眼睛/腮红/嘴部/高光依赖命中点局部坐标与 smoothstep。前端应提供 material mask 调试图，而不是只显示最终颜色。
- 教学页应强调这是单构图角色建模，不是动画角色系统。可以提供姿态重构练习，但要让用户看到改姿态会大量重调 primitive 位置，和骨骼/蒙皮角色是不同工程。
- 前端展示建议：做成“SDF 卡通角色拆件实验台”，包含 primitive 列表、smin/smax 半径控制、材质 mask、AO/阴影/地面反弹光开关、原创化改造提示和既有 IP 边界标注。

## 其他信息

### 可复用技巧

- 卡通角色可以用少量 SDF primitive 加 smooth min/smooth max 完成。
- 嘴巴这类凹形细节适合用 smooth max 从主体中裁切。
- `shoesDist` 既可参与几何，也可在着色阶段作为材质 mask。
- 背景星星和地面软阴影能显著提升角色完成度。

### 局限

- Kirby 是 Nintendo 既有角色，本地理解可以，公开复用需注意 IP。
- 作者说明“只为这张构图和光照建模”，模型不具备通用动画骨架。
- 未在源码中看到明确许可声明。

### 二次复查记录

Kirby Jump 是“少量 SDF primitive 组织卡通角色静帧”的清楚样本。它不是可泛化角色系统，也没有骨骼、贴图或多姿态动画；作者为了这张构图直接手调身体、手、鞋、嘴、舌头、眼睛和背景星星。教学时应放在 procedural character/icon modeling，而不是通用 3D 角色管线。

几何层很集中：`sceneDist` 先取 `shoesDist`，再把地面 `p.y`、身体球、左右手臂椭球、嘴巴切口和舌头合成。鞋子用两个经过旋转/缩放的椭球与平面平滑组合；嘴巴用 `smax` 从球体里切出非对称凹口，再用小球状舌头补回。这里最值得学习的是 smooth min 和 smooth max 的角色建模分工：`smin` 负责软连接，`smax` 负责柔和切割。

材质层并没有对象 ID，而是再次用几何距离和局部坐标做 mask。`shoesDist(rp)` 既参与模型，也在着色时决定鞋子红色；眼睛、腮红、反光、高光都在命中点局部坐标中用 smoothstep 画出来。地面命中由 `rp.y<1e-3` 判断，背景则在 raymarch 未命中或远处时用粉色渐变和 `starShape` 合成。

光照虽简洁但完成度高：80 步主 raymarch，20 步 shadow ray，4 次 AO 采样，外加地面软阴影、地面绿色反弹光、Fresnel 边缘亮和眼睛 emissive。它说明卡通 SDF 并不只靠颜色，阴影、AO 和反弹光决定了角色是否“站在场景里”。复用时可学习组织方式，但 Kirby 形象是 Nintendo 既有 IP，源码也未见明确许可。

### 质量审计记录

审计结论：这篇应作为 SDF cartoon character / smooth boolean modeling 案例，而不是通用角色系统。它的价值在于用少量球、拉伸椭球、`smin` 和 `smax` 为单张构图搭出完整卡通角色静帧。

教学手册中建议围绕“软连接与软切割”讲：`shoesDist` 用变换后的椭球和平面组合出鞋；身体、手臂、舌头用 `smin` 连接保持玩具感；嘴巴用嵌套 `smax` 从主体切出非对称凹口；着色阶段没有对象 ID，而是复用 `shoesDist`、局部坐标和 smoothstep mask 画鞋、嘴、腮红、眼睛高光。AO、shadow ray、floor shadow 和绿色反弹光让角色真正站在场景里。

质量边界：元信息明确说明 Kirby 来自 Nintendo，按参考图为这一张构图建模；源码未见明确许可证。知识库可以学习 SDF 角色组织方法，但公开作品应替换 IP 形象，并不要把它当作可动画角色资产。
