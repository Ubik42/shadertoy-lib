# Insect

```yaml
id: Mss3zM
name: Insect
author: iq
source_url: https://www.shadertoy.com/view/Mss3zM
local_folder: assets/love-top-1000/000196-Mss3zM-Insect
render_sample: artifacts/render-samples/Mss3zM-Insect.png
deep_status: reviewed_code_preview_failed_restricted
```

## 视觉判断

本地截图是黑屏，渲染日志显示 `texture(...)` 重载不匹配。源码使用多个 texture/volume 输入，本地预览器对该组合支持不完整，因此不能用这张截图判断原作视觉。源码说明它是一个“活物动画”练习，应该表现一只在地形上移动的昆虫/怪物。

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

- 本地预览失败，原因是当前渲染器对它的 volume/texture 组合支持不完整。
- 版权限制极强，不能作为训练数据或可复用素材；这里只记录个人学习理解。
