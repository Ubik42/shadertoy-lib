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

## 视觉判断

截图是复古 3D 城堡飞行动画的一帧：石墙、塔楼、红旗、火把和天空云层都带有 90 年代游戏 intro 的质感。局部纹理较粗糙，但场景结构复杂，视角像沿固定路线飞过城堡。

## 代码理解

单 Image pass，外加一张噪声纹理输入。作者注释说明它复刻 Unreal 1998 intro，几何来自 Unreal level brush 的转换，大部分是 cuboid、CSG 和平面裁剪。

材质侧先定义一组程序化纹理：`smoothNoise2` 从 `iChannel0` 取噪声，`flagTexture` 生成飘动红旗，`brickt/brickt2/brickt3` 生成不同砖块图案，`tex_Roof/tex_wrck/tex_wmbrrw/tex_nfloor6/tex_wmcs` 分别处理屋顶、岩石、墙面和地面等材质。

几何侧以 `cuboid(p,a,b)` 为基础。`smallerTower0/smallerTower`、`tower0/tower` 把多个 cuboid 和裁剪平面组合成塔楼。`scene` 是大段自动生成的 CSG 结构，混合了墙体、楼板、塔、洞口和远处限制平面；`sceneMaterial` 根据位置和距离判断材质 id。

`cameraPoint(t,pos,rot)` 手工定义约 29 秒循环路径，用多段 `smoothstep` 控制位置和角度变化，模拟原 intro 的飞行镜头。主函数根据时间取得相机姿态，构造 ray 后从 `t=70` 开始 march，最多 130 步。

命中后通过邻近距离差估计表面方向和材质坡度，再按材质采样对应程序化纹理。光照包含 AO、硬编码主光、阴影、雾、天空云层 fallback、旗帜平面、火把 flame 和反射亮斑。最终画面不是单纯 SDF demo，而是把大量关卡 brush、纹理函数和镜头脚本合成成完整怀旧场景。

## 重写简介

一个 ShaderToy 版 Unreal 1998 intro 复刻。它把城堡关卡 brush 转成大规模 SDF/CSG，配合程序化砖墙、旗帜、火焰、云层和手写飞行镜头，重建复古游戏开场。

## 可复用技巧

- 复杂硬表面场景可以由外部关卡/brush 数据转换成 shader 里的 CSG 表达式。
- 固定镜头动画适合用手写时间段和 `smoothstep` 拼接，稳定复刻原片节奏。
- 复古材质不必高精贴图，砖块函数、噪声和坡度判断就能生成足够风格化的表面。

## 局限

- `scene` 中大量自动生成代码可维护性较低，适合复刻作品，不适合手工长期迭代。
- 几何和材质强绑定，换一个场景需要重新生成大段 CSG。

## 二次复查记录

这条应放进“外部关卡数据到 shader：CSG 大场景、复古材质与镜头脚本”章节。它的价值不在某个单独 SDF primitive，而在把 Unreal 1998 intro 的关卡 brush 转成 GLSL 里的 cuboid、裁剪平面和 CSG 表达式。`scene` 中大量带 Brush 名称的语句就是自动转换痕迹。

材质系统也服务复刻目标。`smoothNoise2` 作为噪声基底，`brickt/brickt2/brickt3`、`tex_Roof`、`tex_wrck`、`tex_wmbrrw`、`tex_nfloor6`、`tex_wmcs` 分别模拟屋顶、岩石、墙面和地面。`sceneMaterial` 再通过位置和距离判断材质 id，把几何区域和程序贴图绑定起来。

`cameraPoint` 用多段 `smoothstep` 拼接约 29 秒循环飞行路线，主渲染从较远距离开始 march，命中后补 AO、阴影、雾、天空云、旗帜和火把。手册中应把它当作“完整场景复刻工程”案例，而不是初学者手写建模模板；重点讲数据转换、材质分派和镜头控制如何形成作品规模。

## 后续复查重点

- 标签建议：CSG scene、Unreal intro、brush conversion、procedural brick、camera script、retro game scene。
- 手册中建议拆成三条链路：brush/CSG、material id/texture、cameraPoint/time。
- 前端可标注“自动生成代码量大”，帮助学习者预期维护成本。

## 质量审计记录

审计结论：这是 CC BY-NC-SA 3.0 授权的完整场景复刻案例，重点是外部 Unreal level brush 到 shader CSG 的转换、程序化材质分派和固定镜头脚本。它适合作为大场景组织 capstone，而不是基础 SDF 建模教程。

教学拆解应分三条链路：几何链路讲 `cuboid`、塔楼函数和 `scene` 中大量 Brush/CSG 自动生成代码；材质链路讲 `sceneMaterial` 如何把位置/距离映射到砖墙、屋顶、岩石、地面、旗帜和火焰纹理；镜头链路讲 `cameraPoint` 用多段 `smoothstep` 复刻约 29 秒飞行动线。

质量边界：`scene` 体量大且自动生成痕迹强，几何和材质高度绑定，换场景需要重新转换。手册中应把它用作“作品规模与管线设计”案例，而不是鼓励手写同等规模 CSG。
