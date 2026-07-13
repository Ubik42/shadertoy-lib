# a study of glass

```yaml
id: lttBzN
name: a study of glass
author: mrange
source_url: https://www.shadertoy.com/view/lttBzN
local_folder: assets/love-top-1000/000170-lttBzN-a_study_of_glass
render_sample: artifacts/render-samples/lttBzN-a_study_of_glass.png
deep_status: reviewed_visual_and_code
```

## 简介

一个多阶段玻璃折射研究 shader。它把不同 SDF impulse 作为周期性实验对象，在 raymarch 循环中追踪反射、折射、Fresnel、透射和 Beer-Lambert 吸收，展示透明物体内部结构与环境折射。

## 视觉理解

截图几乎是白色背景里的低对比玻璃形体，中央有淡淡的圆形折射/反射痕迹。它不是黑屏，而是一个高亮、低对比的玻璃研究场景，当前时间点处于淡入/淡出或透明度很高的阶段。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，声明了 musicstream 输入但图像代码主要自足。核心是 9 个 `PERIODTIME=25` 秒的场景周期，`distanceField` 根据 `PERIOD` 在多个 impulse 之间切换：圆角立方体包球、重复小球挖空、mandelbulb 切割、bubble field 等。每个 impulse 不只返回距离，还输出 `col/ref/trans/absorb`，也就是颜色、反射率、透射率和 Beer 吸收。

`render` 最多 `MAX_BOUNCES=8` 次折反射。每次 raymarch 时用 `dmod=inside?-1:1` 支持从物体内部向外 marching；命中后计算 Fresnel，把反射 `ref` 提高、透射 `trans` 降低。若在物体内部，使用 `beer = exp(-absorb*t)` 做吸收，并在 `reflect`/`refract` 之间更新 `inside` 状态。未命中时采样 procedural sky。最后按周期前后 `FADETIME=4` 秒混到白色，形成不同玻璃实验的切换。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：SDF 基元、布尔组合与 Raymarching、半透明、次表面散射与有机材质。难度 5，定位：进阶样本。

学习说明：

一个多阶段玻璃折射研究 shader。它把不同 SDF impulse 作为周期性实验对象，在 raymarch 循环中追踪反射、折射、Fresnel、透射和 Beer-Lambert 吸收，展示透明物体内部结构与环境折射。

学习要点：
- 距离函数可以同时返回材质参数，方便折射 raymarch 在命中点直接获取透射/吸收。
- inside 状态配合 dmod=-1 是处理透明物体内部 marching 的关键。
- Beer 吸收 exp(-absorb*t) 能让玻璃厚度和颜色相关联。
- 用周期切换多个 impulse，是整理材质实验合集的简单框架。

练习方向：
- 第一阶段建立多时间点预览。只显示 9 个 `PERIODTIME=25` 秒玻璃 impulse 的 SDF 外形，避开 fade-to-white 时段，并为每个阶段保存固定时间截图。
- 第二阶段扩展距离场返回值。让 `distanceField()` 同时返回 distance、`col`、`ref`、`trans`、`absorb`，对每个 impulse 输出材质参数 debug 图。
- 第三阶段处理 inside marching。在 `render()` 中实现 `inside` 状态、法线翻转和 `dmod=-1`，专门测试光线从物体内部向外找到出射表面的过程。
- 第四阶段加入折反射框架。实现 Fresnel、reflect、refract、折射率切换和最多多次 bounce，输出每次 bounce 的类型、距离和贡献权重。
- 第五阶段加入 Beer-Lambert。用 `exp(-absorb*t)` 比较无吸收、弱吸收、强吸收、短路径和长路径下的玻璃颜色变化，区分透明 alpha 与厚度吸收。
- 第六阶段写展示边界。按圆角盒、重复球、mandelbulb 切割、bubble field 等阶段整理图集；musicstream 不影响视觉主体，源码按 CC BY-NC-SA 3.0 标注。
- 做 IOR 扫描：1.0、1.1、1.33、1.5、2.0 分别测试同一玻璃体，记录折射偏移、Fresnel 边缘反射和内部路径长度变化。透明材质学习不能只调 alpha，折射率是结构变量。
- 加 total internal reflection 失败/成功案例：从内部向外射出时改变入射角，观察何时 `refract` 失败并应转为反射。inside marching 如果不处理这个分支，玻璃边缘会出现穿透或黑斑。
- 为前端预览生成九宫格时间轴方案：每个 PERIOD 选避开 fade 的时间点，缩略图显示 impulse 名称和当前材质参数。单帧接近白色时，这种 shader 必须靠时间切片学习。

### 学习拆解与前端展示补充

- 这篇应作为透明介质 raymarching 的多阶段实验合集。前端不能只取单帧截图，必须按 9 个 `PERIODTIME=25` 秒阶段做时间轴九宫格，并避开 fade-to-white 的时段。
- 距离场返回材质参数是第一学习重点。前端应显示每个 impulse 的 distance、`col`、`ref`、`trans`、`absorb`，让用户看到透明材质数据不是只在 shading 函数里凭空生成。
- inside marching 需要流程图：外部进入、法线、Fresnel、折射/反射、内部 `dmod=-1`、出射表面、Beer-Lambert 吸收、下一次 bounce。每个 bounce 的类型、路径长度和贡献权重要可视化。
- Beer 吸收和 IOR 扫描应做成参数面板：无吸收/弱吸收/强吸收、1.0/1.33/1.5/2.0 IOR、total internal reflection 成功/失败案例，帮助用户摆脱“透明就是 alpha”的误解。
- 前端展示建议：做成“玻璃介质多阶段实验台”，包含九宫格时间切片、distance+材质参数 debug、inside/outside bounce 路径、Fresnel/Beer/IOR 控制、white fade 提示和 musicstream 非核心资源说明。

## 其他信息

### 可复用技巧

- 距离函数可以同时返回材质参数，方便折射 raymarch 在命中点直接获取透射/吸收。
- `inside` 状态配合 `dmod=-1` 是处理透明物体内部 marching 的关键。
- Beer 吸收 `exp(-absorb*t)` 能让玻璃厚度和颜色相关联。
- 用周期切换多个 impulse，是整理材质实验合集的简单框架。

### 局限

- 当前本地截图接近白色，单帧不易观察所有玻璃阶段。
- 折射边界处作者也标注仍有 artifact，`mint/minstep` 需要谨慎调。
- 代码是学习型 glass study，物理正确性和视觉稳定性仍有折中。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括复杂技术、音乐流资源缺口和预览能力缺口；需要区分玻璃渲染主体与音乐通道缺口。
- Pass / 状态结构：单 Image pass，声明 SoundCloud musicstream 输入 `https://soundcloud.com/levipatel/as-she-passes`。图像渲染主体不依赖模型、贴图、视频、volume 或反馈 buffer。
- 核心算法：`PERIODTIME=25`，`PERIOD` 在 9 个玻璃实验阶段之间切换；`distanceField()` 调用多个 impulse，距离函数同时输出 `col/ref/trans/absorb`。`render()` 最多 `MAX_BOUNCES=8`，用 `inside` 与 `dmod=-1` 处理透明物体内部 marching，并在出入介质时做 Fresnel、reflect/refract 和 Beer-Lambert `exp(-absorb*t)` 吸收。
- 资源判断：缺失的是 musicstream 音频，不是 shader 源码或视觉资源。视觉主体是纯程序 glass/raymarching，可继续纳入知识库分析；前端应把它标成“视觉可分析，音频缺失”。
- 预览边界：单帧可能处于 white fade 或透明度很高的阶段，缩略图容易误判成空白；应允许跳到多个时间点抓图，覆盖不同 impulse。
- 知识库用途：适合作为“透明介质 inside marching”“SDF 返回材质参数”“Beer 吸收玻璃厚度”“多阶段材质实验合集”的案例。

### 质量审计记录

审计结论：这条应归入“透明介质 raymarching 与多阶段材质实验”。它的关键不是某个固定玻璃造型，而是 9 个 `PERIODTIME=25` 秒阶段依次展示不同 SDF impulse，并在统一折反射框架里追踪反射、折射、Fresnel、透射和 Beer 吸收。

教学拆解应从 `distanceField` 的返回值讲起。普通 SDF 只返回距离，这里每个 impulse 同时输出 `col/ref/trans/absorb`，让命中点直接携带颜色、反射率、透射率和介质吸收。`render` 里最多 8 次 bounce，每次根据 `inside` 切换 `dmod`，内部 marching 用 `-distance` 找出射表面，再用 `refract/reflect` 更新光线。

Beer-Lambert 是这条的核心公式。光线在内部走过距离 `t` 后使用 `exp(-absorb*t)` 衰减，透明体厚度因此会改变颜色。Fresnel 则把 grazing angle 的反射提高、透射降低。手册应把它和普通“透明材质只调 alpha”的做法区分开。

质量边界：源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，并声明了 SoundCloud `musicstream` 输入；视觉主体不依赖该音频。前端应标注“音乐流缺失不影响视觉分析”，同时支持多时间点预览，因为白色 fade 会让单帧看起来接近空白。
