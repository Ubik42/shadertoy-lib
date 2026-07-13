# Space Race

```yaml
id: XtfGzj
name: Space Race
author: Kali
source_url: https://www.shadertoy.com/view/XtfGzj
local_folder: assets/love-top-1000/000123-XtfGzj-Space_Race
thumbnail: assets/love-top-1000/000123-XtfGzj-Space_Race/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_raymarch_vehicle
```

## 简介

一个大型单 pass 太空赛车 raymarch shader。它用 `path()` 驱动赛道和相机，用 SDF/DE 写出车体、分形赛道、隧道和发光管，并在 `raymarch()` 中叠加一次反射、glow trap、星空、行星和 HUD，是学习复杂实时程序场景组织方式的参考。

## 视觉理解

画面是高速科幻赛车视角：蓝色飞行车/赛车位于曲折太空赛道中，周围有发光管、分形隧道、星空和行星背景，左右还有绿色 HUD 信息窗。整体更接近 demoscene 风格的单 pass 程序场景，而不是加载模型的赛车渲染。

原始描述写明这是与 eiffie 的合作，车体 distance function 来自 eiffie，鼠标可控制视角。原始标签包括：space, race。

## 代码理解与教学拆解

### 当前代码阅读

这是 single image pass。代码把车、赛道、隧道、星空、行星、HUD 都写在一个 fragment shader 中。

关键路径：

- `path(ti)` 生成赛道中心线，`mainImage()` 用它同时驱动车位置、车朝向和相机路径。
- `carcarDE()` 是车体距离估计器，组合车壳、涡轮、叶片等形体；`carcarCE()` 用同一坐标系给车身和涡轮分配颜色。
- `tunnel(z)` 负责周期性隧道段；`tubes(pos)` 是赛道两侧发光管。
- `de(pos)` 是场景距离函数。它先把坐标移到赛道局部空间，再用 fold/fractal 构造赛道和坑道，把发光管、隧道和车体距离合并，同时用 `minT`、`minL` 记录 glow trap。
- `raymarch(from, dir)` 最多走 `RAY_STEPS`，命中车体时会做一次反射；未命中时渲染星空、太阳方向 glow、行星和 atmosphere。
- `shade()` 汇合直接光、管道光、车灯/涡轮 glow、AO、阴影和材质色；`showtrack()` 绘制 HUD 里的赛道曲线。
- `mainImage()` 默认无鼠标时自动在前后镜头之间切换；鼠标按下后可调视角。`iChannel1` 被当作噪声纹理使用，用于固定机位偏移和行星表面噪声。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 1:texture `/media/a/256f...jpg` | 0:4dfGRr |

### 教学拆解建议

- 在本地预览中验证鼠标视角、自动镜头切换和 HUD 是否与原站一致。
- 抽出 `path()` + `raymarch()` 的赛道模板，做一个更小的教学版。
- 和其它“程序车辆 / 程序机械”条目建立交叉索引。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：星空、星云、行星与宇宙尺度、SDF 基元、布尔组合与 Raymarching、火焰、极光、闪电、等离子与能量线、Shader 内应用、小游戏、GUI 与文字系统。难度 5，定位：参考样本。

学习说明：

一个大型单 pass 太空赛车 raymarch shader。它用 `path()` 驱动赛道和相机，用 SDF/DE 写出车体、分形赛道、隧道和发光管，并在 `raymarch()` 中叠加一次反射、glow trap、星空、行星和 HUD，是学习复杂实时程序场景组织方式的参考。

学习要点：
- 同一条 path() 可以同时驱动镜头、主体运动、赛道坐标变换和 HUD 曲线，能让复杂场景保持同步。
- glow trap 不需要真实体积光：在 raymarch 中记录到发光部件的最小距离，末尾按距离反推辉光即可。
- 车体也可以是距离函数，不一定需要模型资源；但这种写法更难编辑和复用。
- 用宏保留 LOW_QUALITY、NO_HUD 等分支，适合性能调试和本地兼容。

练习方向：
- 第一阶段只保留 `path()`。用它同时驱动车位置、相机跟随、赛道局部坐标和 HUD 曲线，输出中心线、切线、曲率、速度和局部坐标，确认所有系统共享同一条主线。
- 第二阶段建立赛道局部空间。把世界点减去 `path(pos.z).xy` 后显示局部坐标、横向偏移和 z 方向进度，确认分形坑道、发光管、隧道段和车体都在同一局部路径语义下工作。
- 第三阶段逐项打开 `de(pos)`。分形坑道、`tubes()` 发光管、`tunnel()` 周期段和 `carcarDE()` 车体距离分别开关，显示当前最近对象、距离值、材质 id 和步数。大型单 pass 场景必须能拆最近距离来源。
- 第四阶段实现 glow trap。单独显示 `minT/minL`，观察 raymarch 过程中记录到发光管或涡轮的最小距离如何在末尾反推辉光，而不是做真实体积光。这个技巧适合低成本赛道灯带和引擎尾焰。
- 第五阶段控制复杂度。命中车体时加入一次反射，再比较无反射、有反射、关闭 HUD、关闭行星背景、关闭星空四种版本，理解核心赛道层和演出包装层的关系。
- 第六阶段做教学版裁剪。用 `LOW_QUALITY`、`NO_HUD` 等宏或自定义开关整理一个最小版本：path + 赛道 + 车体 + 发光管；再逐层恢复背景、反射、行星和 HUD。
- 第七阶段做性能/可读性表。记录不同质量宏下的步数、反射开关、glow trap、HUD 和背景成本，并观察画面最先丢失的是速度感、空间感还是演出感。
- 第八阶段写工程边界。车体是程序 SDF，不是模型资产；全局变量耦合很高，工程化前应拆清 `path/de/raymarch/shade/HUD/background` 边界。

## 其他信息

### 可复用技巧

- 同一条 `path()` 可以同时驱动镜头、主体运动、赛道坐标变换和 HUD 曲线，能让复杂场景保持同步。
- glow trap 不需要真实体积光：在 raymarch 中记录到发光部件的最小距离，末尾按距离反推辉光即可。
- 车体也可以是距离函数，不一定需要模型资源；但这种写法更难编辑和复用。
- 用宏保留 `LOW_QUALITY`、`NO_HUD` 等分支，适合性能调试和本地兼容。

### 局限

- 代码高度手调，许多全局变量在 `de()`、`shade()` 和 `raymarch()` 之间共享，结构上不适合直接工程化拆分。
- 赛车不是模型资产，想替换车形需要改 SDF，而不是换 mesh。
- 阴影、反射、HUD 和背景都在一个 pass 中，局部改动容易影响整体性能和画面稳定性。

### 二次复查记录

### 学习定位

这个 shader 应该放在“复杂单 pass 场景组织 / 程序赛道与车辆”这一类。它不是某个单独 SDF 技巧，而是 demoscene 式总装案例：路径、车体、赛道、隧道、发光管、星空、行星、HUD 和相机切换全部围绕同一条 `path()` 展开。

### 源码确认

`path(ti)` 是整套场景的时间和空间主线。`mainImage` 用它确定车的位置和朝向，相机也沿同一条曲线跟随或切到固定机位，HUD 里的 `showtrack` 也用它画赛道曲线。`de(pos)` 先把世界坐标减去 `path(pos.z).xy`，让赛道局部空间跟随中心线，再把分形坑道、`tubes(pos)`、`tunnel(pos.z)` 和 `carcarDE(carp)` 合在一起。

源码里还通过 `minT` 和 `minL` 捕捉发光管和涡轮的最小距离，raymarch 结束后反推 glow。`raymarch` 在命中车体时会保存车体命中点和法线，并做一次反射；背景分支再绘制太阳方向 glow、星空分形、行星和大气。HUD 不是贴图，而是 shader 内部另开一套小视图和赛道图形。

### 和相邻案例的区别

它和干净的小型 SDF 教学不同，代码全局状态很多，`de`、`shade`、`raymarch` 互相共享变量，适合学习“复杂程序场景如何同步”，不适合直接当工程模板。与单独的车辆 SDF 或隧道 shader 相比，它真正的亮点是 `path()` 把所有部件串成同一个高速镜头叙事。

### 学习建议

读它时不要从第一行顺读。先单独理解 `path()`，再看 `de()` 如何把坐标转入赛道局部空间，然后看 `raymarch()` 的一次反射和 glow trap，最后再读 HUD 和行星背景。若要改成教学版，应该先砍掉 HUD、行星和反射，只保留 path、赛道、车体和发光管。

### 质量审计记录

审计结论：这是大型单 pass demoscene 太空赛车场景，应放在 composition.large-scene-organization / path-driven procedural vehicle scene 节点。它不是可替换模型的赛车工程，而是 `path()` 同时驱动车、赛道、相机、HUD 和局部坐标的总装案例。

教学拆解应先抓 `path()`：`mainImage()` 用它确定车体位置、相机跟随和自动镜头切换；`de(pos)` 把世界坐标减去 `path(pos.z).xy` 进入赛道局部空间，再合并分形坑道、`tubes()` 发光管、`tunnel()` 周期段和 `carcarDE()` 车体距离；`raymarch()` 记录 `minT/minL` 作为 glow trap，命中车体时做一次反射；背景分支绘制星空、太阳 glow、行星和大气，HUD 也用 shader 内部小视图画赛道曲线。

质量边界：全局状态多、耦合强，适合读组织方式，不适合直接工程化拆分。手册中应建议先砍 HUD/行星/反射做小教学版，再恢复完整演出。
