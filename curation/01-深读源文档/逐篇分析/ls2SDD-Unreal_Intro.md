# Unreal Intro

```yaml
id: ls2SDD
name: Unreal Intro
author: fizzer
source_url: https://www.shadertoy.com/view/ls2SDD
local_folder: assets/love-top-1000/000163-ls2SDD-Unreal_Intro
render_sample: artifacts/render-samples/ls2SDD-Unreal_Intro.png
deep_status: reviewed_visual_and_code
```

## 简介

一个 ShaderToy 版 Unreal 1998 intro 复刻。它把城堡关卡 brush 转成大规模 SDF/CSG，配合程序化砖墙、旗帜、火焰、云层和手写飞行镜头，重建复古游戏开场。

## 视觉理解

截图是复古 3D 城堡飞行动画的一帧：石墙、塔楼、红旗、火把和天空云层都带有 90 年代游戏 intro 的质感。局部纹理较粗糙，但场景结构复杂，视角像沿固定路线飞过城堡。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，外加一张噪声纹理输入。作者注释说明它复刻 Unreal 1998 intro，几何来自 Unreal level brush 的转换，大部分是 cuboid、CSG 和平面裁剪。

材质侧先定义一组程序化纹理：`smoothNoise2` 从 `iChannel0` 取噪声，`flagTexture` 生成飘动红旗，`brickt/brickt2/brickt3` 生成不同砖块图案，`tex_Roof/tex_wrck/tex_wmbrrw/tex_nfloor6/tex_wmcs` 分别处理屋顶、岩石、墙面和地面等材质。

几何侧以 `cuboid(p,a,b)` 为基础。`smallerTower0/smallerTower`、`tower0/tower` 把多个 cuboid 和裁剪平面组合成塔楼。`scene` 是大段自动生成的 CSG 结构，混合了墙体、楼板、塔、洞口和远处限制平面；`sceneMaterial` 根据位置和距离判断材质 id。

`cameraPoint(t,pos,rot)` 手工定义约 29 秒循环路径，用多段 `smoothstep` 控制位置和角度变化，模拟原 intro 的飞行镜头。主函数根据时间取得相机姿态，构造 ray 后从 `t=70` 开始 march，最多 130 步。

命中后通过邻近距离差估计表面方向和材质坡度，再按材质采样对应程序化纹理。光照包含 AO、硬编码主光、阴影、雾、天空云层 fallback、旗帜平面、火把 flame 和反射亮斑。最终画面不是单纯 SDF demo，而是把大量关卡 brush、纹理函数和镜头脚本合成成完整怀旧场景。

### 教学拆解建议

- 标签建议：CSG scene、Unreal intro、brush conversion、procedural brick、camera script、retro game scene。
- 手册中建议拆成三条链路：brush/CSG、material id/texture、cameraPoint/time。
- 前端可标注“自动生成代码量大”，帮助学习者预期维护成本。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 复刻、致敬、完整 demo 与工程案例。辅助关联：大型场景组织、材质 ID、模块化与镜头、SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体。难度 5，定位：综合案例。

学习说明：

一个 ShaderToy 版 Unreal 1998 intro 复刻。它把城堡关卡 brush 转成大规模 SDF/CSG，配合程序化砖墙、旗帜、火焰、云层和手写飞行镜头，重建复古游戏开场。

学习要点：
- 这是完整复刻工程案例，学习时应拆成三条链路：brush/CSG 几何、material id/程序纹理、`cameraPoint` 时间镜头。
- `scene` 中大量 Brush 风格代码来自外部 Unreal level brush 转换，说明大场景可以由数据转换而不是纯手写建模得到。
- `cuboid`、裁剪平面和 CSG 组合出城墙、塔楼、洞口和楼板，但可维护性取决于生成管线，不适合手工长期编辑。
- `sceneMaterial` 把位置和距离映射到砖墙、屋顶、岩石、地面、旗帜、火焰等程序材质，几何区域和纹理函数强绑定。
- `cameraPoint` 用多段 `smoothstep` 拼接约 29 秒飞行动线，固定镜头是复刻原片节奏的关键部分。

练习方向：
- 第一阶段做小型 brush blockout。找一个 5 到 10 个 box/plane 的小场景，转写成 GLSL CSG，并保留 brush 名称、用途和原始尺寸注释。
- 第二阶段标注生成代码。把自动转换痕迹、手写函数和可调参数分开注释，避免学习者误以为应手写同等规模 CSG。
- 第三阶段分配 material id。为墙、地面、屋顶、门洞、岩石等区域分配 id，再写砖墙、屋顶、岩石三种程序纹理。
- 第四阶段检查几何与材质绑定。输出 material id、distance、normal 和纹理坐标，观察几何区域和纹理函数如何强绑定。
- 第五阶段写固定飞行动线。实现 `cameraPoint(t)`，用 3 到 5 段 `smoothstep` 拼接镜头，并输出当前镜头段编号、位置、目标和速度。
- 第六阶段加入复古场景元素。加旗帜、火把、天空云、距离雾和简单粒子，观察哪些低成本元素最能建立 Unreal 1998 开场风格。
- 第七阶段画三条工程链路。把 brush/CSG、material id/texture、cameraPoint/time 画成图，避免被大段代码淹没。
- 第八阶段写复刻边界。说明哪些来自原关卡数据，哪些是可迁移方法；长期迭代应保留生成管线，不建议手改同规模 CSG。
- 做一个微型生成管线复现：只导出一个由 3 个 box 和 1 个斜面组成的小场景，生成 GLSL distance 函数、material id 表和调试视图。学习重点是数据到 shader 的转换规则，不是一次吃完整个 Unreal 场景。
- 给固定镜头做 shot list：按时间段记录位置、朝向、速度、目标物和画面主体。复杂漫游 shader 很容易只剩一条数学曲线，shot list 能帮助学习者从电影调度角度读懂镜头。
- 明确生成代码的维护边界：结构性 brush 数据、材质分配和镜头曲线应由源数据或脚本维护；只适合手改的是局部材质函数、雾效、天空和后处理参数。

### 学习拆解与前端展示补充

- 学习入口应是“复刻工程的三条链路”。这篇不是手写小 SDF，而是 brush/CSG 生成代码、material id/程序纹理、cameraPoint/shot list 三条链路共同复刻 Unreal intro。
- 前端应提供工程分层：Brush CSG 调试、material id、砖墙/屋顶/地面纹理、旗帜、火把、天空云、雾、固定镜头段。用户应该能关闭材质只看城堡 blockout，再逐层打开复古材质和镜头包装。
- 调试图建议包括 distance、normal、material id、brush group、纹理坐标、阴影、雾因子、天空 fallback、当前镜头段编号和相机路径俯视图。大场景复刻必须有镜头时间线。
- 可交互参数建议包括镜头时间 scrub、shot 段跳转、material id 显示、纹理层开关、雾强度、火把/旗帜开关和生成代码/手写代码过滤。前端还应提示自动生成代码体量大、维护依赖源数据。
- 前端展示建议：详情页做“CSG 场景复刻工作台”，左侧最终帧，右侧三条链路图；时间轴上标出约 29 秒 cameraPoint 段落，点击段落同步展示当时的相机位置、目标和主要几何组。

## 其他信息

### 可复用技巧

- 复杂硬表面场景可以由外部关卡/brush 数据转换成 shader 里的 CSG 表达式。
- 固定镜头动画适合用手写时间段和 `smoothstep` 拼接，稳定复刻原片节奏。
- 复古材质不必高精贴图，砖块函数、噪声和坡度判断就能生成足够风格化的表面。

### 局限

- `scene` 中大量自动生成代码可维护性较低，适合复刻作品，不适合手工长期迭代。
- 几何和材质强绑定，换一个场景需要重新生成大段 CSG。

### 二次复查记录

这条应放进“外部关卡数据到 shader：CSG 大场景、复古材质与镜头脚本”章节。它的价值不在某个单独 SDF primitive，而在把 Unreal 1998 intro 的关卡 brush 转成 GLSL 里的 cuboid、裁剪平面和 CSG 表达式。`scene` 中大量带 Brush 名称的语句就是自动转换痕迹。

材质系统也服务复刻目标。`smoothNoise2` 作为噪声基底，`brickt/brickt2/brickt3`、`tex_Roof`、`tex_wrck`、`tex_wmbrrw`、`tex_nfloor6`、`tex_wmcs` 分别模拟屋顶、岩石、墙面和地面。`sceneMaterial` 再通过位置和距离判断材质 id，把几何区域和程序贴图绑定起来。

`cameraPoint` 用多段 `smoothstep` 拼接约 29 秒循环飞行路线，主渲染从较远距离开始 march，命中后补 AO、阴影、雾、天空云、旗帜和火把。手册中应把它当作“完整场景复刻工程”案例，而不是初学者手写建模模板；重点讲数据转换、材质分派和镜头控制如何形成作品规模。

### 质量审计记录

审计结论：这是 CC BY-NC-SA 3.0 授权的完整场景复刻案例，重点是外部 Unreal level brush 到 shader CSG 的转换、程序化材质分派和固定镜头脚本。它适合作为大场景组织 capstone，而不是基础 SDF 建模教程。

教学拆解应分三条链路：几何链路讲 `cuboid`、塔楼函数和 `scene` 中大量 Brush/CSG 自动生成代码；材质链路讲 `sceneMaterial` 如何把位置/距离映射到砖墙、屋顶、岩石、地面、旗帜和火焰纹理；镜头链路讲 `cameraPoint` 用多段 `smoothstep` 复刻约 29 秒飞行动线。

质量边界：`scene` 体量大且自动生成痕迹强，几何和材质高度绑定，换场景需要重新转换。手册中应把它用作“作品规模与管线设计”案例，而不是鼓励手写同等规模 CSG。
