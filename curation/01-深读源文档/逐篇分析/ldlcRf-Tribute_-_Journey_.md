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

## 简介

一个 Journey 风格的程序化沙漠场景。它用大量 SDF 模块分别构造旅人、披风、长围巾、沙丘、云层、远山、墓碑和飞行风筝，再通过材质 ID、阴影、rim light、沙面高光和雾化组合出强烈的金色逆光画面。适合学习大型单 pass 场景如何组织对象、材质和风格化构图。

## 视觉理解

截图是明显致敬游戏 Journey 的沙漠场景：披风旅人站在金色沙丘前，远处有尖塔/山，天空有云和飞行布片/风筝。画面由暖橙色、强逆光和沙面高光构成，风格化程度很高。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，但代码巨大。它不是简单地形，而是由许多 SDF 子模块组合成完整场景：

- `sdCharacter`、`sdMainCloak`、`sdScarf`、`sdHead` 等构造旅人。
- `sdTerrain`、`sdLargeWaves`、`sdSmallWaves` 构造沙丘。
- `sdClouds`、`sdCloud` 构造前后云层。
- `sdFlyingHelpers` 构造飞行风筝。
- `sdBigMountain` 和 tomb 相关函数构造远景地标。
- 材质 ID 系统控制地形、云、角色、披风、风筝等着色。

它是完整场景级 shader，比一般 SDF demo 更接近“程序化短片镜头”。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：地形、山谷、沙漠与自然场景、法线、阴影、AO 与基础光照。难度 5，定位：综合案例。

学习说明：

一个 Journey 风格的程序化沙漠场景。它用大量 SDF 模块分别构造旅人、披风、长围巾、沙丘、云层、远山、墓碑和飞行风筝，再通过材质 ID、阴影、rim light、沙面高光和雾化组合出强烈的金色逆光画面。适合学习大型单 pass 场景如何组织对象、材质和风格化构图。

学习要点：
- 这篇是大型单 pass 叙事场景，不是单一沙漠地形；旅人、披风、沙丘、云、风筝和远山共同服务一个镜头。
- 复杂 SDF 场景必须返回距离和材质 ID，否则后续无法分别给角色、地形、云和道具着色。
- 角色、披风、围巾、沙丘、远山、墓碑、飞行风筝应按模块写，再在 `map` 中统一组合和编号。
- 风格化逆光来自 rim light、沙面高光、雾化、bloom/tonemap 和固定金色调色，比几何精度更决定 Journey 感。
- 元数据中的 musicstream 没有被源码采样；真正需要保守标注的是致敬对象和风格版权边界。

练习方向：
- 第一阶段先画模块图。把角色、披风、围巾、沙丘、云、远山、墓碑、飞行风筝和后处理对应到具体函数，按模块读源码，避免直接从 `mainImage` 线性读完整大场景。
- 第二阶段输出材质 ID。把 `map` 返回的材质编号直接显示成调试色，确认角色披风、围巾、沙丘、前后云层和风筝在距离竞争中没有互相覆盖或误编号。
- 第三阶段复刻最小镜头。只保留沙丘和旅人轮廓，建立固定相机、太阳方向和地平线构图；先让画面在灰阶下读得清，再进入颜色和后期。
- 第四阶段逐个加入叙事对象。按远山、云层、风筝、墓碑、围巾的顺序加入模块，每加一个模块都记录它对构图、深度、动势和叙事语义的贡献。
- 第五阶段练金色逆光。分阶段开启 rim light、太阳星芒、沙面高光、雾、bloom/tonemap 和固定暖色调色，对比几何版、基础漫反射版和完整逆光版，理解 Journey 感主要来自光色与构图。
- 第六阶段做风格化取舍记录。降低角色几何复杂度、增加雾或压暗局部细节，观察何时画面更像叙事插画而不是技术展示；这一步帮助理解大型单 pass 场景的主次控制。
- 第七阶段写版权/致敬边界。把“学习大型单 pass shader 的模块组织和材质 ID”与“直接复用 Journey 风格资产”区分清楚；同时注明 musicstream 在元数据中存在但源码不采样。
- 做模块依赖图：角色模块、沙丘模块、云层模块、远山/墓碑、风筝、材质 ID、光照和后期分别连到 `map` 与 `render`。大型单 pass 场景需要靠结构图读，而不是线性读源码。
- 建立材质 ID 图例：每个 `MAT_*` 对应颜色、几何来源、着色分支和是否参与阴影/雾。材质 ID 是这类场景的骨架，前端应能直接查看。
- 输出贡献分层：只看沙丘/地形、只看旅人、只看天空云、只看风筝/远景、只看光照后期。这样能判断叙事镜头的重心，而不是被最终金色调色淹没。
- 做音乐输入说明页：列出 musicstream 存在于元数据但源码没有采样 `iChannel2` 的事实，并给出静态预览可信范围。资源状态要服务学习判断，不能把缺音频误判成视觉缺失。
- 前端学习页建议把它标成“致敬/参考解析/大型场景组织”。可学习的是模块组织、材质 ID 和逆光构图，不是可复用的 Journey 风格资产。

### 学习拆解与前端展示补充

- 增加 large-scene module graph。把 `sdCharacter/sdMainCloak/sdScarf/sdTerrain/sdClouds/sdFlyingHelpers/sdBigMountain` 等模块连接到 `map`、材质 ID 和最终 render。
- 做 material-id atlas。按旅人、披风、围巾、沙丘、前后云、风筝、远山、墓碑输出调试色、着色分支、阴影/雾参与情况和叙事功能。
- 建 golden-backlight stack。逐层打开 rim light、沙面高光、太阳星芒、雾、bloom/tonemap、金色调色，比较灰模/基础漫反射/完整 Journey 氛围。
- 做 tribute-boundary board。展示 musicstream 声明但未采样、噪声/材质纹理依赖、Journey 致敬边界、可学习模块组织和不可直接复用风格资产说明。
- 前端展示建议：提供 module toggles、material-id view、contribution layer split、backlight/postprocess controls、musicstream-unused badge、tribute/reference-only badge 和“大型单 pass 致敬场景组织非通用沙漠/角色资产”提示。

## 其他信息

### 可复用技巧

- 复杂场景要建立材质 ID，而不是只返回距离。
- 角色、地形、云、道具分模块写，最后在 `map` 统一组合。
- 风格化场景可以用 rim light、雾、bloom 和固定色彩方案撑起氛围。

### 局限

- 代码规模大，局部参数多，难以自动复用。
- 有音乐和纹理输入，也有明确游戏致敬元素，后续数据用途要保守标注。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 Top 200 深读、缺少音乐流、Journey 致敬内容、复杂单 pass SDF 场景和云/沙丘/角色综合样本；需要明确资源缺口和版权/风格边界。
- Pass / 状态结构：单 Image pass。场景由 `sdCharacter/sdMainCloak/sdScarf/sdHead` 等角色模块、`sdTerrain/sdLargeWaves/sdSmallWaves` 沙丘模块、`sdCloud/sdClouds` 天空模块、`sdFlyingHelpers` 风筝/布片和远山/墓碑模块组成；`map` 统一返回距离与材质 ID，shading 用逆光、rim light、阴影、雾化、bloom/tonemap 形成 Journey 式金色构图。
- 资源判断：没有模型资源；两张 texture 是噪声/材质辅助。`shader.json` 声明外部 musicstream ch2，但源码没有采样 `iChannel2`；音乐是观看语境，不参与主体几何、构图或着色。
- 预览边界：静帧可信，但外部音乐缺口和游戏致敬元素要求保守标注，不能作为可直接复用风格资产。
- 调试建议：导出角色/沙丘/云/风筝分层截图；知识库拆“large single-pass scene material IDs”“stylized desert rim lighting”“tribute/reference-only tagging”三个条目。

### 质量审计记录

这篇应归入“大型单 pass 场景组织/风格化叙事场景”，不要只放到沙漠地形或角色 SDF。预览图的核心是完整镜头：旅人、沙丘、风筝、远山、太阳星芒、云层和金色逆光共同构成 Journey 风格画面。

源码的学习价值在对象组织和材质 ID：`sdCharacter`、`sdMainCloak`、`sdScarf`、`sdTerrain`、`sdClouds`、`sdFlyingHelpers` 等模块先各自产生距离，再由 `map` 返回距离和材质编号；`render` 根据 `MAT_TERRAIN`、`MAT_CHARACTER_MAIN_CLOAK`、`MAT_FRONT_CLOUDS` 等分支做着色。它不是几何技巧单点突破，而是展示复杂 shader 如何把角色、环境、天空和风格化光照组织到同一个 Image pass。

资源边界要保守标注：没有模型资源，纹理主要是噪声/材质辅助；`musicstream` 在元数据中存在，但源码不采样 `iChannel2`。同时它明确是对 Journey 的致敬，前端和手册中应把它作为“参考/致敬/学习解析”而不是可直接复用的原创风格资产。
