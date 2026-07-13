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
```

## 简介

Shuto Highway 83 是一个单 pass 程序化城市/高速道路 shader。它把城市拆成规则网格 DDA、建筑包围盒 raytrace、建筑内部 SDF、全局高速路 SDF、手写天空和多机位调度，最终在一个 Image pass 里形成可持续飞行的日本都市 cine shader。适合学习大型 shader 的空间加速、场景分层和程序化道路/建筑材质。

## 视觉理解

本地截图显示一个日本高速道路/城市峡谷场景：相机贴近道路，前方是弯曲车道、密集白色路面标线、两侧高楼、远处雾化天光和灰褐色建筑群。早期自动分类把它归到水体是错误的，它应作为程序化城市、道路系统和 cine shader 样本整理。

推荐主题为 patterns-geometry、raymarching-sdf、lighting-materials、visual-composition、postprocessing 和 procedural-noise。虽然源码包含 airliner、LCD panel、sky probe 等大量细节，但主学习价值是单 pass 中组织大型城市追踪管线。

## 代码理解与教学拆解

### 当前代码阅读

这是一个 2686 行的超大型单 Image pass，源码开头已经说明核心是 DDA、raytrace 和 raymarch 的组合。它先用平面求交关闭地面和高速路的远处破洞，再用 `traceBuildings` 在规则城市网格里做 3D DDA 遍历。每个 cell 会随机切分成 4 个建筑包围盒，先 raytrace 包围盒，再进入 `rayMarchParametricBuilding` 对具体建筑/屋顶形体做 SDF march。

高速路和路灯、LCD 牌、桥墩、地面边缘等不走建筑 DDA，而是在 `sd_RayMarchedCityBits` 里作为全局 SDF 组件独立 march。`evalHighway` 通过曲线最近点计算道路中心线距离，后续道路宽度、斑马线、导流线、桥墩和建筑裁切都复用这个距离。

`surfaceColor` 负责把几何命中类型转为材质细节：高速路标线、道路编号、常规街道路标、斑马线、LCD 面板里的飞机/爱心/星星/乌贼小图案都在这里程序生成。`shadeCity` 使用手写 sky probe 近似 Hosek 天空、GGX/Fresnel 函数、AO、阴影射线和少量“建筑反弹光”来统一城市光照。

相机系统也很完整。`getCamera` 在 7 个 camera 段之间循环，包括路面驾驶、螺旋飞行、屋顶咖啡视角、桥下街景、直线飞行、LCD 近景和等距飞行。`mainImage` 组装 view ray，调用 `traceCity` 做主命中和阴影，再叠加远处 airliner silhouette，最后交给 `shadeCity` 出图。

### 教学拆解建议

- 为手册补一张 DDA cell -> 建筑包围盒 -> 局部 SDF 的流程图。
- 单独抽出 `evalHighway`，说明中心线距离如何复用到道路、桥墩、标线和裁切。
- 在大型场景章节标注它没有 AA，细线闪烁是该实现的重要限制。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：体素、网格遍历与离散空间、相机射线与解析几何求交、PBR、BRDF、粗糙度与金属度。难度 5，定位：综合案例。

学习说明：

Shuto Highway 83 是一个单 pass 程序化城市/高速道路 shader。它把城市拆成规则网格 DDA、建筑包围盒 raytrace、建筑内部 SDF、全局高速路 SDF、手写天空和多机位调度，最终在一个 Image pass 里形成可持续飞行的日本都市 cine shader。适合学习大型 shader 的空间加速、场景分层和程序化道路/建筑材质。

学习要点：
- 大型城市不适合全场景蛮力 raymarch，可以先用 DDA 定位 cell，再对局部包围盒和局部 SDF 求交。
- 道路中心线最近点距离可以同时服务道路几何、标线、桥墩、灯具和建筑裁切。
- 复杂材质可按命中类型集中在 surfaceColor 中生成，避免几何函数混入太多上色逻辑。
- 多 camera 时间段能把同一程序场景包装成 cine shader，方便展示尺度和细节。

练习方向：
- 第一阶段画 trace 架构图。把地面/道路求交、`traceBuildings` DDA、建筑包围盒、局部 SDF、高速路全局 SDF 和 `surfaceColor` 材质分支画成数据流图，先建立大型 shader 的阅读地图。
- 第二阶段单独实现 3D DDA 城市格遍历。输出每条 ray 访问过的 cell 序列、访问次数、第一个命中包围盒和跳出原因，理解大型城市为什么不能全场景蛮力 raymarch。
- 第三阶段只做建筑包围盒。先用方盒楼体和街区 hash 生成城市体量，再进入局部 SDF 细节，比较包围盒命中前后的步数和漏命中风险。
- 第四阶段抽出 `evalHighway`。用中心线最近点距离驱动道路宽度、标线、桥墩、灯具和建筑裁切，观察一个道路骨架函数如何复用到多类对象。
- 第五阶段拆材质分支。把 `surfaceColor` 的高速路、建筑墙、LCD、路标、屋顶和远景雾等命中类型输出成调试色，再逐步恢复材质，避免几何函数与上色逻辑混淆。
- 第六阶段观看 7 个 camera 段。记录每段如何展示道路尺度、建筑细节、LCD 近景、俯视城市轮廓和天空照明，理解 cine shader 如何用相机调度包装程序场景。
- 第七阶段做质量对照。添加简单 AA 或 temporal jitter，对比源码无 AA 时远处线条、灯具和建筑边缘的闪烁限制，并记录本地首帧 settle 需求。
- 第八阶段写工程边界。它是单 pass 城市/高速工程案例，核心价值是空间加速、道路骨架和材质系统；不是完整城市规划、交通模拟或可商用东京道路素材。

## 其他信息

### 可复用技巧

- 大型城市不适合全场景蛮力 raymarch，可以先用 DDA 定位 cell，再对局部包围盒和局部 SDF 求交。
- 道路中心线最近点距离可以同时服务道路几何、标线、桥墩、灯具和建筑裁切。
- 复杂材质可按命中类型集中在 `surfaceColor` 中生成，避免几何函数混入太多上色逻辑。
- 多 camera 时间段能把同一程序场景包装成 cine shader，方便展示尺度和细节。
- 手写天空探针拟合比完整大气散射便宜，适合城市远景照明。

### 局限

- 源码明确提到没有 AA，远处线条和细小几何会闪烁。
- WebGL 编译和运行都很重，首帧需要更长等待；本地截图用 9 秒 settle 才稳定出图。
- 单文件规模很大，二次改写需要先按 trace、camera、material、city bits 拆模块理解。
- 源码标注为 CC BY-NC-SA 3.0，复用时需要保留署名、非商业和相同方式共享限制。
- 本条目已完成源码和本地截图复核。

### 复核证据

- 本地截图：`artifacts/render-samples/XdyyDV-Shuto_Highway_83.png`
- 本地源码：`assets/love-top-1000/000151-XdyyDV-Shuto_Highway_83/image.glsl`
- 输入资源：无外部媒体依赖；源码中 sky reference texture 代码位于禁用分支。

### 二次复查记录

这篇应作为“大型单 pass 场景工程”的重点案例，而不是普通城市题材样本。源码开头已经把架构说明得很直接：先用地面/道路求交关闭远处破洞，再用 3D DDA 遍历城市网格，命中 cell 内建筑包围盒后才进入局部 SDF march，同时把高速路、灯杆、LCD 牌、桥墩等全局结构独立 march。教学时应把它当作空间加速与场景分层课，而不是从某个建筑细节开始读。

最值得拆的是三层 trace：`traceBuildings` 负责网格遍历，`rayMarchParametricBuilding` 负责每个 cell 内的楼体细节，`traceCity` 把地面、高速路、建筑和阴影 trace 串起来。`evalHighway` 则是全场景的骨架函数，路面、标线、桥墩、建筑裁切和灯具都围绕道路中心线距离组织。这种“中心线驱动城市部件”的做法，比单独摆放模型更适合程序化道路系统。

它也很适合讲大型 shader 的维护边界。`surfaceColor` 集中处理材质和图案，`shadeCity` 集中处理天空探针、反射、阴影、雾和建筑反弹光，`getCamera` 用多个段落把同一城市包装成 cine shader。学习手册里应把它拆成“加速结构、道路骨架、材质系统、相机叙事”四节，否则 2686 行源码会让读者失去入口。

### 质量审计记录

审计结论：这是大型单 pass 城市/高速道路场景工程，源码标注 CC BY-NC-SA 3.0。它应作为“空间加速、道路骨架、材质系统、相机叙事”四合一的 capstone，而不是普通 cityscape 分类。

教学拆解应从 trace 架构开始：地面/道路先关闭远处破洞，`traceBuildings` 用 3D DDA 找城市 cell，建筑包围盒命中后再进入 `rayMarchParametricBuilding`，高速路和城市部件由全局 SDF 单独处理。`evalHighway` 是骨架函数，路面、桥墩、标线、灯具、裁切都围绕中心线距离复用。

质量边界：源码规模大、编译运行重、没有 AA，远处细线会闪烁。手册中应先给数据流和模块地图，再进入材质图案或 camera 段落。
