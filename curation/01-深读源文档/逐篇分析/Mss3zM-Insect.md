# Insect

```yaml
id: Mss3zM
name: Insect
author: iq
source_url: https://www.shadertoy.com/view/Mss3zM
local_folder: assets/love-top-1000/000196-Mss3zM-Insect
render_sample: artifacts/render-samples/Mss3zM-Insect.png
deep_status: reviewed_code_preview_failed_restricted_quality_audited
```

## 简介

一个固定输入纹理驱动的程序化昆虫动画。它用路径函数移动身体，用两段 IK 解出六条腿的脚点和膝部，再把 ellipsoid 身体、眼睛和分段腿的 SDF 平滑合并，配合地形高度场、纹理 bump、软阴影和跟随相机表现一只在地面上行走的生物。

## 视觉理解

历史本地截图是黑屏，渲染日志显示 `texture(...)` 重载不匹配。源码使用多个 texture/volume 输入；当前索引层已经能识别这些输入类型，但这张旧截图不能判断原作视觉，仍需要重新跑实际渲染确认。源码说明它是一个“活物动画”练习，应该表现一只在地形上移动的昆虫/怪物。

## 代码理解与教学拆解

### 当前代码阅读

源码明确声明作者保留全部版权，不能分发、不能用于商业或非商业产品，也不能用于训练 AI 模型。这里的整理只作为本地个人理解，不进入训练语料。

技术上它是单 pass 状态无关的程序动画。`terrainBase/terrain/terrainD` 用纹理噪声生成地面高度和细节。昆虫主体保存在 `Monster` 结构里：`center` 是身体位置，`mww` 是朝向，`ne[6]` 是六条腿的膝部，`f0b[6]` 是脚的位置。每帧根据 `path(atime)` 更新身体中心，再为每条腿按相位计算脚点，通过 `solve` 两段 IK 求膝关节。

`sdMonster` 把身体建成 ellipsoid，眼睛用负形状抠出/单独材质，腿由两段 `sdSegmentH` 组成并与身体 smooth union。命中后按材质区分眼、身体、地形。身体材质使用噪声和 texture bump，地形使用 `textureGrad` 做带导数的过滤采样；光照包含太阳方向、软阴影、back light、Fresnel、specular、雾和暗角。相机跟随怪物中心并加轻微 shake 和 barrel distortion。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：地形、山谷、沙漠与自然场景、纹理、Cubemap、视频与外部媒体、大型场景组织、材质 ID、模块化与镜头。难度 5，定位：进阶样本。

学习说明：

一个固定输入纹理驱动的程序化昆虫动画。它用路径函数移动身体，用两段 IK 解出六条腿的脚点和膝部，再把 ellipsoid 身体、眼睛和分段腿的 SDF 平滑合并，配合地形高度场、纹理 bump、软阴影和跟随相机表现一只在地面上行走的生物。

学习要点：
- 这篇是受限源码的程序化生物案例，学习方法论即可：不复制源码，不把它当可复用模板。
- 动画是无状态的：身体沿 `path(time)` 前进，六条腿的脚点按相位生成，每帧用两段 IK 解膝关节。
- `Monster` 结构体把身体中心、朝向、膝部和脚点组织起来，先理解这个数据结构再看 SDF。
- `sdMonster()` 用 ellipsoid 身体、眼睛负形状、两段 `sdSegmentH` 腿和 smooth union 组成角色。
- 地形高度场和 `textureGrad` 主要服务落脚、材质过滤和跟随相机稳定性，主学习对象仍是六足 SDF 角色动画。

练习方向：
- 抽象实现无状态六足生物：身体沿 `path(time)` 前进，6 个脚点按相位生成，每帧用两段 IK 解膝关节；先只输出点和线，不做任何表面。
- 画出身体中心、朝向、膝部、脚点、目标脚点和地面接触点的调试线框，先验证步态周期、左右腿错相和支撑腿稳定性，再做 SDF 表面。
- 用 ellipsoid 身体、眼睛负形状和两段 capsule/segment 腿做原创 SDF 角色；每个部件用材质 id 或伪色显示，确认身体、腿和眼睛的距离合并没有互相吞掉。
- 把地形高度场只作为落脚和相机参照，测试脚点跟随地面高度的稳定性；地形不是主学习对象，不能让 heightfield 词频掩盖六足角色动画。
- 分别测试平地、缓坡、噪声地形三种落脚环境，记录脚点跳变、膝部过伸和身体穿地的问题；IK 约束比地形材质更关键。
- 先关闭 volume/复杂 texture 分支验证 SDF 生物本体，再加入 `textureGrad` 地形过滤、软阴影、跟随相机和镜头 shake；每一步都保留灰模对照。
- 写一张 `Monster` 数据结构图：body center、heading、feet、knees、local frame、terrain height 各自服务哪一层，帮助读者先理解状态组织再看距离场。
- 源码权利极严，学习页只保留无状态步态、IK 和 SDF 角色方法；不复制源码、不进入训练或复用素材库。
- 增加六足步态时间轴。按 6 条腿显示相位、摆动/支撑状态、目标脚点、当前脚点和身体路径位置，让无状态步态从公式变成可读动画表。
- 做 IK solver 可视化。显示髋点、膝点、脚点、两段长度、过伸警告和落脚地形高度，帮助读者先验证骨架再看 SDF 皮肤。
- 建 SDF 部件分层。身体 ellipsoid、眼睛负形状、每条腿的两段 segment、smooth union 和材质 id 分别输出伪色，避免复杂角色被误认为 mesh。
- 做受限预览诊断。关闭 volume、关闭 textureGrad、替换低频噪声纹理、固定地形四种模式，定位本地黑屏/overload 问题来自资源还是角色主体。
- 前端展示建议：提供 restricted banner、Monster data diagram、gait timeline、IK skeleton、SDF part masks、preview fallback modes 和源码不复用提示。

## 其他信息

### 可复用技巧

- 无状态生物动画可以每帧由时间相位直接解出身体、脚点和 IK，不必保存骨骼状态。
- SDF 腿部适合用两段 capsule/segment 与主体 smooth union。
- `textureGrad` 对地面纹理过滤很关键，能减少跟随镜头时的闪烁。

### 局限

- 历史本地预览失败，需要用当前 viewer 重新验证 texture、textureGrad、textureLod 与 volume 采样组合。
- 版权限制极强，不能作为训练数据或可复用素材；这里只记录个人学习理解。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括旧预览失败、volume 输入和 restricted 权限风险；静态能力为 `complete`，但运行时仍需重渲染确认。
- Pass / 输入：单 Image pass；`iChannel0`、`iChannel1`、`iChannel2` 是 2D texture，`iChannel3` 是 volume 纹理。未发现 mesh/model 资源。
- 源码确认：`path()` 给身体中心轨迹；每帧按时间相位更新 6 个脚点，`solve()` 做两段腿 IK；`sdMonster()` 用 ellipsoid 身体、负形状眼部、两段 `sdSegmentH` 腿和 smooth union 组成生物 SDF；地形使用纹理高度场，材质用 `textureGrad` 做过滤采样。
- 复用边界：这条只记录“无状态生物动画 + IK + SDF 角色”的方法论；受限源码不进入训练或可复用代码库。
- 教学补充：如果重渲染仍失败，先定位是哪一个 `texture*` overload 没被本地 transpile/GLSL 版本支持，再临时关闭 volume 采样验证 SDF 生物本体。

### 质量审计记录

本条的主学习对象是程序化生物角色，而不是地形。地形高度场只是为昆虫行走提供落脚和相机参照；真正值得学习的是“无状态生命动画”：身体沿 `path(atime)` 前进，六条腿按时间相位生成脚点，再用两段 IK 解膝关节，最后由 ellipsoid 身体、眼睛负形状和分段腿 SDF 平滑合并成角色。

分类上应进入“生物与角色 / 动物_怪物”或学习路线中的“SDF 基元组合 + 程序角色动画”。辅助标签可保留 heightfield、textureGrad、volume 纹理、normal/shadow/AO、restricted rights、预览受限。当前视觉树把它偏到山地地形，是因为文档里 terrain/heightfield 词频很高，规则需要用 Insect/Monster/六足/IK 等强锚点纠偏。

教学书里可以把它放在“角色不是模型资源也能成立”的小节：角色结构完全由 SDF 与时间函数构建，没有骨骼资产和 mesh；IK 也不是物理模拟，而是每帧解析求解。读者应先画出 Monster 结构体字段、脚点相位和 `solve()` 约束，再看 shading。

权利边界必须醒目保留：源码声明不能分发、不能用于商业或非商业项目，也不能训练 AI 模型。本知识库只保留个人学习笔记和方法摘要，不抽取可复用代码片段。
