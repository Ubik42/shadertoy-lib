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

## 简介

一个为固定镜头精心建模的多 pass SDF 卡通人物场景。背景、模糊、人物主体、手和冲浪板被拆成多个 pass 以降低编译与渲染压力，材质上用皮肤/板/指甲的定制 SDF、软阴影、AO 和暖冷补光做出动画电影式海滩肖像。

## 视觉理解

截图是高完成度的卡通冲浪男孩，夕阳海滩背景、皮肤次表面感、头发和脸部造型都接近动画电影风格。人物正对镜头抱着冲浪板，光照是暖色侧逆光加冷色补光，背景有景深模糊。它是这一批里最像“完整插画”的 shader。

## 代码理解与教学拆解

### 当前代码阅读

源码明确说明该作品只能用于教育链接和未改动截图等非常有限用途，且不能用于训练 AI 模型。这里的整理只作为本地个人理解，不进入训练语料。

技术上它是被拆开的多 pass 大型 SDF 插画。Common 放 camera 和基础函数；Buffer A 画背景；Buffer B 对背景做模糊；Buffer C 画男孩主体但不含手和板；Image 画手、指甲、冲浪板并叠到模糊背景上。作者也说明这是“painted to camera”，也就是形体和透视是为当前相机定制的，换视角不成立。

Image pass 中的 `map` 只处理手、指甲和冲浪板：手由多段 capsule 平滑连接，指甲是 ellipsoid，板是拉长 ellipsoid 并加条纹。`shade` 根据材质 ID 切换皮肤、板、指甲的漫反射、粗糙度和高光，组合 key/fill/bounce/fresnel/soft shadow/AO。最终从 blurred background 采样底图，再把手板 raymarch 结果覆盖上去。

### 教学拆解建议

- 保留版权限制说明，前端可给此类条目加“仅学习结构”提示。
- 可单独整理一页“painted to camera 的利弊”。
- 源码跳转重点为 pass 注释、`Buffer C map/shade`、`Image map/shade` 和背景 blur。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照、多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：综合案例。

学习说明：

一个为固定镜头精心建模的多 pass SDF 卡通人物场景。背景、模糊、人物主体、手和冲浪板被拆成多个 pass 以降低编译与渲染压力，材质上用皮肤/板/指甲的定制 SDF、软阴影、AO 和暖冷补光做出动画电影式海滩肖像。

学习要点：
- 这是受限源码的固定镜头角色插画案例，应学习工程拆分、painted-to-camera 和材质组织。
- 多 pass 拆分服务编译与运行压力：背景、水面、背景模糊、人物主体、前景手和冲浪板被分开绘制。
- `painted to camera` 意味着 SDF 形体和透视专门为当前镜头塑形，换视角后很多结构并不成立。
- 人物由 ellipsoid、capsule、Bezier 管线、smooth union/subtraction 和局部纹理扰动堆出轮廓与表情。
- 材质 ID 驱动皮肤、眼睛、头发、帽子、牙齿、板和指甲的不同 diffuse、specular、gloss、skin tint 与暖冷补光。

练习方向：
- 画一张 pass 架构图：Common、背景、背景 blur、人物主体、前景手板分别解决什么问题；标出哪些 pass 是降低编译/运行压力，哪些是遮挡层和景深层。先读工程切分，再读角色细节。
- 做一个固定镜头头像小练习，只为一个相机角度调 ellipsoid、capsule、Bezier tube 和 smooth union 轮廓；随后强制旋转相机，记录 `painted-to-camera` 结构暴露出的破绽。这个对照能解释为什么它不是通用角色资产。
- 为一个简化角色分配 5 到 8 个材质 ID，先输出纯 id 调试色，再分别添加皮肤、头发、眼睛、衣物、牙齿和道具 shading；学习材质组织，而不是复刻具体角色资产。材质 ID 是复杂角色可维护的核心。
- 单独练面部局部。只做眼睛、鼻子、嘴和牙齿的 SDF 组合，用 smooth union/subtraction 控制表情轮廓，观察少量形体如何支撑角色读感。这个练习比直接照抄全身更适合学习。
- 用 warm key、cool fill、bounce、Fresnel、AO 和 soft shadow 逐项搭建动画电影式角色光照；每开一层都保存对照，理解完成度来自光照栈和材质 ID 的配合。皮肤材质尤其要看暖冷补光和 specular 的比例。
- 分析前景手和冲浪板为什么放在 Image pass 覆盖。分别关闭前景、关闭背景 blur、关闭主体 pass，观察遮挡、景深和构图层次如何变化。多 pass 不是只为特效，也是为编译预算和分层合成服务。
- 写一段“painted-to-camera 适用边界”说明，区分插画 shader、可漫游模型和通用角色资产；这类方法适合目标镜头，不适合任意视角角色系统。学习目标是方法论，而不是获得可复用角色。
- 保留强版权限制说明，本条只做工程拆分、固定镜头塑形和材质组织的学习案例；不要把源码或造型当可复用素材。文档里可以链接来源与截图，但不要沉淀源码片段作为训练样本。

### 学习拆解与前端展示补充

- 增加 multi-pass character pipeline。展示 Common、Buffer A background、Buffer B background blur、Buffer C boy body、Image hands/board/final composite 的遮挡与编译预算分工。
- 做 painted-to-camera board。对比目标固定镜头、轻微相机偏转、自由旋转和 silhouette 破绽，说明角色 SDF 服务单张插画构图。
- 建 material-id cinematic shading panel。按 skin、hair、eyes、teeth、hat、board、nails 输出材质 ID、diffuse、specular、gloss、skin tint、warm key、cool fill、bounce、Fresnel、AO 和 shadow。
- 做 layer-disable study。关闭背景 blur、关闭主体、关闭前景手板、只看 Image map/shade、只看 Buffer C map/shade，观察合成层职责。
- 前端展示建议：提供 pass architecture diagram、fixed-camera warning、material-id atlas、lighting-stack toggles、restricted-license/AI-training prohibition badge 和“受限源码固定镜头 SDF 角色插画工程非可复用角色资产”提示。

## 其他信息

### 可复用技巧

- 超复杂 SDF 人物可以按遮挡层拆 pass，降低单 pass 编译压力。
- “painted to camera” 是写实/角色 shader 的可行捷径：不追求任意视角，只为目标镜头塑形。
- 角色材质可用少量材质 ID 加专门纹理噪声和多方向光照获得很强完成度。

### 局限

- 版权限制极强，不能作为训练数据或可复用素材；这里只记录个人学习理解。
- 结构严重绑定当前镜头，不适合当通用 3D 人物模型使用。

### 二次复查记录

这篇适合放在“固定镜头角色 SDF / 完整插画工程”的高级章节，但必须带清晰版权边界：它只能作为技术结构学习和链接式教育参考，不能当训练数据、素材库或可改造资产。手册里应讲它为什么成立，而不是鼓励复刻具体角色。

工程拆分是第一重点。`Common` 放相机和公共 SDF 工具；`Buffer A` 渲染海滩、水面、天空和背景光；`Buffer B` 对背景做固定半径模糊，模拟景深；`Buffer C` 画男孩主体，包括头、五官、头发、帽子和身体；`Image` 再画前景手、指甲和冲浪板，并叠到模糊背景上。这个分层不是美术习惯，而是浏览器编译与运行压力下的工程选择。

角色建模不是通用人体模型，而是 `painted to camera`。大量局部 SDF 由 ellipsoid、capsule、Bezier 管线、smooth union/subtraction 和少量纹理扰动组成，参数都服务于当前镜头的轮廓和表情。换相机后，很多“看起来对”的鼻子、嘴、头发和手指关系会露馅。

材质系统依赖材质 ID。`map()` 返回距离、材质编号和附加信息；`shade()` 再按皮肤、眼睛、头发、帽子、牙齿、冲浪板、指甲等分支设置 diffuse 色、specular 强度、gloss、gamma/skin tint。光照由 warm key light、cool fill、bounce、Fresnel、AO 和 soft shadow 叠加，形成动画电影式暖冷关系。

教学上，它适合回答“纯 shader 能否画角色插画”：可以，但核心不是一个万能角色算法，而是大量面向镜头的局部建模、材质 ID 管理、分层 pass 和曝光控制。手册中应把它作为复杂工程拆解案例，而不是基础 SDF 练习。

### 质量审计记录

审计结论：这篇应归入 restricted painted-to-camera SDF character illustration / multi-pass compile-budget engineering / material-id cinematic shading。它是极高完成度的固定镜头角色插画工程，但只能作为技术结构学习案例。

教学手册中建议以工程拆分为主线：Common 存相机和基础 SDF 工具；Buffer A 渲染海滩、水面和天空背景；Buffer B 对背景做固定核模糊模拟景深；Buffer C 绘制男孩主体的头、五官、头发、帽子和身体；Image pass 再绘制手、指甲和冲浪板，并覆盖到模糊背景上。角色 `map` 用 ellipsoid、capsule、Bezier 管线、smooth union/subtraction 和纹理扰动服务当前相机轮廓，`shade` 按皮肤、眼睛、头发、帽子、牙齿、冲浪板和指甲等材质 ID 设置 diffuse、specular、gloss、skin tint，再叠 warm key、cool fill、bounce、Fresnel、AO 和 soft shadow。

质量边界：源码明确版权限制，禁止托管、展示、分发、商用/非商用项目使用、销售、NFT 和 AI 训练；只允许教育材料中链接、署名和未修改截图。学习书中应保留结构分析和来源链接，不复制源码、不做复刻训练样本，并突出 painted-to-camera 的利弊。
