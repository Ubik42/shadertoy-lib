# Surfer Boy

```yaml
id: ldd3DX
name: Surfer Boy
author: iq
source_url: https://www.shadertoy.com/view/ldd3DX
local_folder: assets/love-top-1000/000205-ldd3DX-Surfer_Boy
render_sample: artifacts/render-samples/ldd3DX-Surfer_Boy.png
deep_status: reviewed_visual_and_code_restricted
```

## 视觉判断

截图是高完成度的卡通冲浪男孩，夕阳海滩背景、皮肤次表面感、头发和脸部造型都接近动画电影风格。人物正对镜头抱着冲浪板，光照是暖色侧逆光加冷色补光，背景有景深模糊。它是这一批里最像“完整插画”的 shader。

## 代码理解

源码明确说明该作品只能用于教育链接和未改动截图等非常有限用途，且不能用于训练 AI 模型。这里的整理只作为本地个人理解，不进入训练语料。

技术上它是被拆开的多 pass 大型 SDF 插画。Common 放 camera 和基础函数；Buffer A 画背景；Buffer B 对背景做模糊；Buffer C 画男孩主体但不含手和板；Image 画手、指甲、冲浪板并叠到模糊背景上。作者也说明这是“painted to camera”，也就是形体和透视是为当前相机定制的，换视角不成立。

Image pass 中的 `map` 只处理手、指甲和冲浪板：手由多段 capsule 平滑连接，指甲是 ellipsoid，板是拉长 ellipsoid 并加条纹。`shade` 根据材质 ID 切换皮肤、板、指甲的漫反射、粗糙度和高光，组合 key/fill/bounce/fresnel/soft shadow/AO。最终从 blurred background 采样底图，再把手板 raymarch 结果覆盖上去。

## 重写简介

一个为固定镜头精心建模的多 pass SDF 卡通人物场景。背景、模糊、人物主体、手和冲浪板被拆成多个 pass 以降低编译与渲染压力，材质上用皮肤/板/指甲的定制 SDF、软阴影、AO 和暖冷补光做出动画电影式海滩肖像。

## 可复用技巧

- 超复杂 SDF 人物可以按遮挡层拆 pass，降低单 pass 编译压力。
- “painted to camera” 是写实/角色 shader 的可行捷径：不追求任意视角，只为目标镜头塑形。
- 角色材质可用少量材质 ID 加专门纹理噪声和多方向光照获得很强完成度。

## 局限

- 版权限制极强，不能作为训练数据或可复用素材；这里只记录个人学习理解。
- 结构严重绑定当前镜头，不适合当通用 3D 人物模型使用。

## 二次复查记录

这篇适合放在“固定镜头角色 SDF / 完整插画工程”的高级章节，但必须带清晰版权边界：它只能作为技术结构学习和链接式教育参考，不能当训练数据、素材库或可改造资产。手册里应讲它为什么成立，而不是鼓励复刻具体角色。

工程拆分是第一重点。`Common` 放相机和公共 SDF 工具；`Buffer A` 渲染海滩、水面、天空和背景光；`Buffer B` 对背景做固定半径模糊，模拟景深；`Buffer C` 画男孩主体，包括头、五官、头发、帽子和身体；`Image` 再画前景手、指甲和冲浪板，并叠到模糊背景上。这个分层不是美术习惯，而是浏览器编译与运行压力下的工程选择。

角色建模不是通用人体模型，而是 `painted to camera`。大量局部 SDF 由 ellipsoid、capsule、Bezier 管线、smooth union/subtraction 和少量纹理扰动组成，参数都服务于当前镜头的轮廓和表情。换相机后，很多“看起来对”的鼻子、嘴、头发和手指关系会露馅。

材质系统依赖材质 ID。`map()` 返回距离、材质编号和附加信息；`shade()` 再按皮肤、眼睛、头发、帽子、牙齿、冲浪板、指甲等分支设置 diffuse 色、specular 强度、gloss、gamma/skin tint。光照由 warm key light、cool fill、bounce、Fresnel、AO 和 soft shadow 叠加，形成动画电影式暖冷关系。

教学上，它适合回答“纯 shader 能否画角色插画”：可以，但核心不是一个万能角色算法，而是大量面向镜头的局部建模、材质 ID 管理、分层 pass 和曝光控制。手册中应把它作为复杂工程拆解案例，而不是基础 SDF 练习。

## 后续复查重点

- 保留版权限制说明，前端可给此类条目加“仅学习结构”提示。
- 可单独整理一页“painted to camera 的利弊”。
- 源码跳转重点为 pass 注释、`Buffer C map/shade`、`Image map/shade` 和背景 blur。

## 质量审计记录

审计结论：这篇应归入 restricted painted-to-camera SDF character illustration / multi-pass compile-budget engineering / material-id cinematic shading。它是极高完成度的固定镜头角色插画工程，但只能作为技术结构学习案例。

教学手册中建议以工程拆分为主线：Common 存相机和基础 SDF 工具；Buffer A 渲染海滩、水面和天空背景；Buffer B 对背景做固定核模糊模拟景深；Buffer C 绘制男孩主体的头、五官、头发、帽子和身体；Image pass 再绘制手、指甲和冲浪板，并覆盖到模糊背景上。角色 `map` 用 ellipsoid、capsule、Bezier 管线、smooth union/subtraction 和纹理扰动服务当前相机轮廓，`shade` 按皮肤、眼睛、头发、帽子、牙齿、冲浪板和指甲等材质 ID 设置 diffuse、specular、gloss、skin tint，再叠 warm key、cool fill、bounce、Fresnel、AO 和 soft shadow。

质量边界：源码明确版权限制，禁止托管、展示、分发、商用/非商用项目使用、销售、NFT 和 AI 训练；只允许教育材料中链接、署名和未修改截图。学习书中应保留结构分析和来源链接，不复制源码、不做复刻训练样本，并突出 painted-to-camera 的利弊。
