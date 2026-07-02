# Shuto Highway 83

```yaml
id: XdyyDV
name: Shuto Highway 83
author: blackjero
source_url: https://www.shadertoy.com/view/XdyyDV
local_folder: assets/love-top-1000/000151-XdyyDV-Shuto_Highway_83
thumbnail: assets/love-top-1000/000151-XdyyDV-Shuto_Highway_83/thumbnail.jpg
render_sample: artifacts/render-samples/XdyyDV-Shuto_Highway_83.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa_3
draft_source: curation/generated/shaders/XdyyDV-Shuto_Highway_83.md
```

## 视觉判断

本地截图显示一个日本高速道路/城市峡谷场景：相机贴近道路，前方是弯曲车道、密集白色路面标线、两侧高楼、远处雾化天光和灰褐色建筑群。机器草稿把它归到水体是错误的，它应作为程序化城市、道路系统和 cine shader 样本整理。

推荐主题为 patterns-geometry、raymarching-sdf、lighting-materials、visual-composition、postprocessing 和 procedural-noise。虽然源码包含 airliner、LCD panel、sky probe 等大量细节，但主学习价值是单 pass 中组织大型城市追踪管线。

## 代码理解

这是一个 2686 行的超大型单 Image pass，源码开头已经说明核心是 DDA、raytrace 和 raymarch 的组合。它先用平面求交关闭地面和高速路的远处破洞，再用 `traceBuildings` 在规则城市网格里做 3D DDA 遍历。每个 cell 会随机切分成 4 个建筑包围盒，先 raytrace 包围盒，再进入 `rayMarchParametricBuilding` 对具体建筑/屋顶形体做 SDF march。

高速路和路灯、LCD 牌、桥墩、地面边缘等不走建筑 DDA，而是在 `sd_RayMarchedCityBits` 里作为全局 SDF 组件独立 march。`evalHighway` 通过曲线最近点计算道路中心线距离，后续道路宽度、斑马线、导流线、桥墩和建筑裁切都复用这个距离。

`surfaceColor` 负责把几何命中类型转为材质细节：高速路标线、道路编号、常规街道路标、斑马线、LCD 面板里的飞机/爱心/星星/乌贼小图案都在这里程序生成。`shadeCity` 使用手写 sky probe 近似 Hosek 天空、GGX/Fresnel 函数、AO、阴影射线和少量“建筑反弹光”来统一城市光照。

相机系统也很完整。`getCamera` 在 7 个 camera 段之间循环，包括路面驾驶、螺旋飞行、屋顶咖啡视角、桥下街景、直线飞行、LCD 近景和等距飞行。`mainImage` 组装 view ray，调用 `traceCity` 做主命中和阴影，再叠加远处 airliner silhouette，最后交给 `shadeCity` 出图。

## 重写简介

Shuto Highway 83 是一个单 pass 程序化城市/高速道路 shader。它把城市拆成规则网格 DDA、建筑包围盒 raytrace、建筑内部 SDF、全局高速路 SDF、手写天空和多机位调度，最终在一个 Image pass 里形成可持续飞行的日本都市 cine shader。适合学习大型 shader 的空间加速、场景分层和程序化道路/建筑材质。

## 可复用技巧

- 大型城市不适合全场景蛮力 raymarch，可以先用 DDA 定位 cell，再对局部包围盒和局部 SDF 求交。
- 道路中心线最近点距离可以同时服务道路几何、标线、桥墩、灯具和建筑裁切。
- 复杂材质可按命中类型集中在 `surfaceColor` 中生成，避免几何函数混入太多上色逻辑。
- 多 camera 时间段能把同一程序场景包装成 cine shader，方便展示尺度和细节。
- 手写天空探针拟合比完整大气散射便宜，适合城市远景照明。

## 局限

- 源码明确提到没有 AA，远处线条和细小几何会闪烁。
- WebGL 编译和运行都很重，首帧需要更长等待；本地截图用 9 秒 settle 才稳定出图。
- 单文件规模很大，二次改写需要先按 trace、camera、material、city bits 拆模块理解。
- 源码标注为 CC BY-NC-SA 3.0，复用时需要保留署名、非商业和相同方式共享限制。
- 本条目已完成源码和本地截图复核。

## 复核证据

- 本地截图：`artifacts/render-samples/XdyyDV-Shuto_Highway_83.png`
- 本地源码：`assets/love-top-1000/000151-XdyyDV-Shuto_Highway_83/image.glsl`
- 输入资源：无外部媒体依赖；源码中 sky reference texture 代码位于禁用分支。
