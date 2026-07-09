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

## 视觉判断

历史本地截图是黑屏，渲染日志显示 `texture(...)` 重载不匹配。源码使用多个 texture/volume 输入；当前索引层已经能识别这些输入类型，但这张旧截图不能判断原作视觉，仍需要重新跑实际渲染确认。源码说明它是一个“活物动画”练习，应该表现一只在地形上移动的昆虫/怪物。

## 代码理解

源码明确声明作者保留全部版权，不能分发、不能用于商业或非商业产品，也不能用于训练 AI 模型。这里的整理只作为本地个人理解，不进入训练语料。

技术上它是单 pass 状态无关的程序动画。`terrainBase/terrain/terrainD` 用纹理噪声生成地面高度和细节。昆虫主体保存在 `Monster` 结构里：`center` 是身体位置，`mww` 是朝向，`ne[6]` 是六条腿的膝部，`f0b[6]` 是脚的位置。每帧根据 `path(atime)` 更新身体中心，再为每条腿按相位计算脚点，通过 `solve` 两段 IK 求膝关节。

`sdMonster` 把身体建成 ellipsoid，眼睛用负形状抠出/单独材质，腿由两段 `sdSegmentH` 组成并与身体 smooth union。命中后按材质区分眼、身体、地形。身体材质使用噪声和 texture bump，地形使用 `textureGrad` 做带导数的过滤采样；光照包含太阳方向、软阴影、back light、Fresnel、specular、雾和暗角。相机跟随怪物中心并加轻微 shake 和 barrel distortion。

## 重写简介

一个固定输入纹理驱动的程序化昆虫动画。它用路径函数移动身体，用两段 IK 解出六条腿的脚点和膝部，再把 ellipsoid 身体、眼睛和分段腿的 SDF 平滑合并，配合地形高度场、纹理 bump、软阴影和跟随相机表现一只在地面上行走的生物。

## 可复用技巧

- 无状态生物动画可以每帧由时间相位直接解出身体、脚点和 IK，不必保存骨骼状态。
- SDF 腿部适合用两段 capsule/segment 与主体 smooth union。
- `textureGrad` 对地面纹理过滤很关键，能减少跟随镜头时的闪烁。

## 局限

- 历史本地预览失败，需要用当前 viewer 重新验证 texture、textureGrad、textureLod 与 volume 采样组合。
- 版权限制极强，不能作为训练数据或可复用素材；这里只记录个人学习理解。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自旧 preview failed、volume 输入和 restricted 权限风险；静态 capability 为 `complete`，但运行时仍需重渲染确认。
- Pass / 输入：单 Image pass；`iChannel0`、`iChannel1`、`iChannel2` 是 2D texture，`iChannel3` 是 volume texture。未发现 mesh/model 资源。
- 源码确认：`path()` 给身体中心轨迹；每帧按时间相位更新 6 个脚点，`solve()` 做两段腿 IK；`sdMonster()` 用 ellipsoid 身体、负形状眼部、两段 `sdSegmentH` 腿和 smooth union 组成生物 SDF；地形使用纹理高度场，材质用 `textureGrad` 做过滤采样。
- 复用边界：这条只记录“无状态生物动画 + IK + SDF 角色”的方法论；受限源码不进入训练或可复用代码库。
- 后续动作：如果重渲染仍失败，先定位是哪一个 `texture*` overload 没被本地 transpile/GLSL 版本支持，再临时关闭 volume 采样验证 SDF 生物本体。

## 质量审计记录

本条的主学习对象是程序化生物角色，而不是地形。地形高度场只是为昆虫行走提供落脚和相机参照；真正值得学习的是“无状态生命动画”：身体沿 `path(atime)` 前进，六条腿按时间相位生成脚点，再用两段 IK 解膝关节，最后由 ellipsoid 身体、眼睛负形状和分段腿 SDF 平滑合并成角色。

分类上应进入“生物与角色 / 动物_怪物”或学习路线中的“SDF 基元组合 + 程序角色动画”。辅助标签可保留 heightfield、textureGrad、volume texture、normal/shadow/AO、restricted rights、preview issue。当前视觉树把它偏到山地地形，是因为文档里 terrain/heightfield 词频很高，规则需要用 Insect/Monster/六足/IK 等强锚点纠偏。

教学书里可以把它放在“角色不是模型资源也能成立”的小节：角色结构完全由 SDF 与时间函数构建，没有骨骼资产和 mesh；IK 也不是物理模拟，而是每帧解析求解。读者应先画出 Monster 结构体字段、脚点相位和 `solve()` 约束，再看 shading。

权利边界必须醒目保留：源码声明不能分发、不能用于商业或非商业项目，也不能训练 AI 模型。本知识库只保留个人学习笔记和方法摘要，不抽取可复用代码片段。
