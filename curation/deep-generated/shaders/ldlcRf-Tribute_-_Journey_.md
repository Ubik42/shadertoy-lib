# Tribute - Journey!

```yaml
id: ldlcRf
name: Tribute - Journey!
author: Shakemayster
source_url: https://www.shadertoy.com/view/ldlcRf
local_folder: assets/love-top-1000/000773-ldlcRf-Tribute_-_Journey_
render_sample: artifacts/render-samples/ldlcRf-Tribute_-_Journey_.png
deep_status: reviewed_visual_and_code_tribute_large_scene_musicstream_not_sampled_quality
```

## 视觉判断

截图是明显致敬游戏 Journey 的沙漠场景：披风旅人站在金色沙丘前，远处有尖塔/山，天空有云和飞行布片/风筝。画面由暖橙色、强逆光和沙面高光构成，风格化程度很高。

## 代码理解

单 Image pass，但代码巨大。它不是简单地形，而是由许多 SDF 子模块组合成完整场景：

- `sdCharacter`、`sdMainCloak`、`sdScarf`、`sdHead` 等构造旅人。
- `sdTerrain`、`sdLargeWaves`、`sdSmallWaves` 构造沙丘。
- `sdClouds`、`sdCloud` 构造前后云层。
- `sdFlyingHelpers` 构造飞行风筝。
- `sdBigMountain` 和 tomb 相关函数构造远景地标。
- 材质 ID 系统控制地形、云、角色、披风、风筝等着色。

它是完整场景级 shader，比一般 SDF demo 更接近“程序化短片镜头”。

## 重写简介

一个 Journey 风格的程序化沙漠场景。它用大量 SDF 模块分别构造旅人、披风、长围巾、沙丘、云层、远山、墓碑和飞行风筝，再通过材质 ID、阴影、rim light、沙面高光和雾化组合出强烈的金色逆光画面。适合学习大型单 pass 场景如何组织对象、材质和风格化构图。

## 可复用技巧

- 复杂场景要建立材质 ID，而不是只返回距离。
- 角色、地形、云、道具分模块写，最后在 `map` 统一组合。
- 风格化场景可以用 rim light、雾、bloom 和固定色彩方案撑起氛围。

## 局限

- 代码规模大，局部参数多，难以自动复用。
- 有音乐和纹理输入，也有明确游戏致敬元素，后续数据用途要保守标注。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 Top 200 审计、missing musicstream、Journey 致敬内容、复杂单 pass SDF 场景和云/沙丘/角色综合样本；需要明确资源缺口和版权/风格边界。
- Pass / 状态结构：单 Image pass。场景由 `sdCharacter/sdMainCloak/sdScarf/sdHead` 等角色模块、`sdTerrain/sdLargeWaves/sdSmallWaves` 沙丘模块、`sdCloud/sdClouds` 天空模块、`sdFlyingHelpers` 风筝/布片和远山/墓碑模块组成；`map` 统一返回距离与材质 ID，shading 用逆光、rim light、阴影、雾化、bloom/tonemap 形成 Journey 式金色构图。
- 资源判断：没有模型资源；两张 texture 是噪声/材质辅助。`shader.json` 声明外部 musicstream ch2，但源码没有采样 `iChannel2`；音乐是观看语境，不参与主体几何、构图或着色。
- 当前预览问题：静帧可信，但外部音乐缺口和游戏致敬元素要求保守标注，不能作为可直接复用风格资产。
- 后续排查动作：导出角色/沙丘/云/风筝分层截图；知识库拆“large single-pass scene material IDs”“stylized desert rim lighting”“tribute/reference-only tagging”三个条目。

## 质量审计记录

这篇应归入“大型单 pass 场景组织/风格化叙事场景”，不要只放到沙漠地形或角色 SDF。预览图的核心是完整镜头：旅人、沙丘、风筝、远山、太阳星芒、云层和金色逆光共同构成 Journey 风格画面。

源码的学习价值在对象组织和材质 ID：`sdCharacter`、`sdMainCloak`、`sdScarf`、`sdTerrain`、`sdClouds`、`sdFlyingHelpers` 等模块先各自产生距离，再由 `map` 返回距离和材质编号；`render` 根据 `MAT_TERRAIN`、`MAT_CHARACTER_MAIN_CLOAK`、`MAT_FRONT_CLOUDS` 等分支做着色。它不是几何技巧单点突破，而是展示复杂 shader 如何把角色、环境、天空和风格化光照组织到同一个 Image pass。

资源边界要保守标注：没有模型资源，纹理主要是噪声/材质辅助；`musicstream` 在元数据中存在，但源码不采样 `iChannel2`。同时它明确是对 Journey 的致敬，前端和手册中应把它作为“参考/致敬/学习解析”而不是可直接复用的原创风格资产。
