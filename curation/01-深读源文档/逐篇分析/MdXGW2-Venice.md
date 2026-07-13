# Venice

```yaml
id: MdXGW2
name: Venice
author: reinder
source_url: https://www.shadertoy.com/view/MdXGW2
local_folder: assets/love-top-1000/000169-MdXGW2-Venice
render_sample: artifacts/render-samples/MdXGW2-Venice.png
deep_status: reviewed_visual_and_code
```

## 简介

一个夜间运河城市 SDF 场景。它以 z 轴重复建筑块、桥和路灯，用 hash 参数化每栋楼，再用平面反射水面把城市灯光和天空混到运河里。

## 视觉理解

截图是夜晚运河视角的程序化城市：两侧建筑有暖色窗灯和廊道，水面反射蓝色天空和灯光，远处有桥和月光。画面偏真实感，但场景完全由 SDF 和少量纹理材质构成。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，四个纹理输入分别用于 noise、墙面/地面材质、云/月噪声和 gallery 材质。`path(time)` 让相机沿运河前进，`getXoffset(z)` 让街道左右摆动。`getBuildingInfo` 依据 `pos.z/BUILDINGSPACING` 取得当前建筑 index 和 z 中心，并用左右符号区分河岸；`getBuildingParams` 通过 hash 给每栋楼高度、内缩、是否有廊道/阳台。

几何由 SDF/CSG 组成：`baseBuilding` 是带窗洞和窗格的盒体，`baseGallery` 做拱廊和三角屋檐，`baseBridge` 做桥。`mapTerrain` 把地面、桥、路灯球/柱、建筑和 gallery 合并，并用 material id 标记不同表面。水面先用 `intersectPlane` 命中 y=0 平面，再用 `waterHeightMap` 的 fbm 波纹扰动法线，把视线 reflect 后再 raymarch 城市场景。`intersect` 对 `mapTerrain` sphere tracing 140 步，命中后用 triplanar `texcube` 采样材质、AO、路灯点光和随机房间灯光着色。天空通过 `getSkyColor` 生成深蓝背景、月亮和云。

### 教学拆解建议

- 标签建议：程序城市、建筑索引、SDF 运河、水面反射、窗灯 hash、Venice。
- 手册中应画出 `building index -> params -> SDF modules -> water reflection ray`。
- 可与自然水体区分：本条水面服务城市镜头和灯光反射。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：水体与海面、SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体。难度 5，定位：参考样本。

学习说明：

一个夜间运河城市 SDF 场景。它以 z 轴重复建筑块、桥和路灯，用 hash 参数化每栋楼，再用平面反射水面把城市灯光和天空混到运河里。

学习要点：
- 这是程序城市与平面水反射案例，核心链路是 building index、SDF 建筑模块、material id 和一次反射。
- `getBuildingInfo` 用 z 方向 spacing 和左右河岸符号定位当前建筑块，`getBuildingParams` 再用 hash 生成高度、内缩、廊道/阳台变化。
- `baseBuilding/baseGallery/baseBridge` 是可组合的城市 SDF 模块，`mapTerrain` 合并桥、地面、路灯、建筑和廊道并返回 material id。
- 水面先解析命中 `y=0` 平面，再用 `waterHeightMap` 扰动法线，反射 ray 重新追城市场景，比把水写成复杂 SDF 更划算。
- 窗灯由楼层/窗格坐标 hash 控制亮灭，配合路灯、夜空和水面反光建立威尼斯运河氛围。

练习方向：
- 画出 `building index -> hash params -> SDF modules -> material id -> water reflection ray` 的流程图，并在代码里给每一步留调试输出。这个案例要按城市生成管线读，不要直接从最终夜景入手。
- 先做一条 z 方向重复街道，用 hash 给每栋楼不同高度、内缩和窗格分布。再加入左右河岸符号，确认两侧建筑既共享规则又有差异。
- 给建筑、廊道、桥、路灯、地面、水面输出 material id 调试色。材质 ID 图要和最终图并排，帮助判断每个 SDF 模块是否正确参与合并。
- 实现一次平面水反射：先求 `y=0` 命中，再用 `waterHeightMap` 扰动法线并反射到同一套城市求交。先关闭波纹，只看镜面反射，再逐步加入波纹扰动。
- 用窗格 hash 控制房间灯亮灭，观察水面反射与城市夜景是否同步。练习时检查同一个窗灯是否在直接视图和反射视图里保持逻辑一致。
- 分解夜景光源。分别只开窗灯、只开路灯、只开天空/月光、只开反射，观察运河氛围由哪些亮度层建立。夜景城市的空间读感很依赖亮点在水面里的重复。
- 做 texture dependency 对照：临时换成程序色或纯色材质，记录墙面、天空、gallery、云/月纹理缺失后真实感下降在哪里。这样能区分 SDF 场景组织和纹理资产贡献。
- 做重复结构边界测试。改变建筑 spacing、桥出现频率、楼高随机范围和运河宽度，记录什么时候城市像威尼斯运河，什么时候暴露成机械重复走廊。
- 文档中保留 CC BY-NC-SA 4.0 和四纹理依赖说明。教学定位是程序城市模块、材质 ID 和一次平面水反射综合案例，不是单独水面公式。

### 学习拆解与前端展示补充

- 这篇应作为程序城市与平面水反射综合案例。前端要把 building index、hash params、SDF modules、material id、water reflection ray 画成一条管线。
- 城市生成要能调试：左右河岸、建筑 z index、楼高、内缩、gallery/阳台、窗格 hash、桥和路灯都要有单独开关。
- 水面反射要分三步显示：解析平面命中、`waterHeightMap` 法线扰动、反射 ray 再追城市场景；直接视图和反射视图的窗灯逻辑要对照。
- 夜景层要可拆：窗灯、路灯、天空/月光、云、雾、水面反射、材质纹理分别开关，说明完整氛围来自多层亮度组织。
- 前端展示建议：做成“Venice 程序运河场景页”，包含建筑索引调试、材质 id 图、平面水反射路径、窗灯 hash、水面/夜景层开关、纹理依赖矩阵和 CC BY-NC-SA 4.0 提示。

## 其他信息

### 可复用技巧

- 用 `building index -> hash params` 能快速生成重复但不完全相同的城市街景。
- 几何 material id 随距离一起返回，方便命中后分材质着色。
- 水面可先解析求平面交点，再扰动法线反射到主场景，避免把水作为复杂 SDF。
- 房间灯用楼层/窗格坐标 hash 决定亮灭，成本低且城市感强。

### 局限

- 反射只追一次，水体没有折射或真实深度。
- 建筑块沿运河重复，远处会有模式感。
- 纹理资源参与材质和云/月效果，缺资源时真实感会明显下降。

### 二次复查记录

这条应放进“程序城市与水面反射场景”章节。城市组织来自建筑索引：`getBuildingInfo` 根据 `pos.z/BUILDINGSPACING` 找当前楼块，并用左右河岸符号区分；`getBuildingParams` 通过 hash 给每栋楼高度、内缩、是否有 gallery/阳台等参数。这样重复街景既有秩序，又能逐栋变化。

几何层由几类 SDF 模块构成。`baseBuilding` 做带窗洞和窗格的主楼，`baseGallery` 做拱廊和三角屋檐，`baseBridge` 做桥；`mapTerrain` 把桥、地面、路灯、建筑、gallery 合并，并返回 material id。命中后根据材质 id 和楼层/窗格 hash 决定墙面、廊道、路灯、窗灯亮灭。

水面是单独的解析反射路径。主 ray 先检查是否击中 `y=0` 平面，如果击中且比城市命中近，就用 `waterHeightMap` 扰动法线，反射 ray 后再调用 `intersect` 追城市场景。教学上应把它作为“平面水反射比把水建成复杂 SDF 更划算”的案例。

### 质量审计记录

审计结论：这是 CC BY-NC-SA 4.0 授权的程序化城市与水面反射案例。它的学习价值在于把建筑索引、SDF 模块、材质编号、天空贴图和单次平面反射组合成完整环境，而不是单独展示某一种海面技术。

教学拆解应先说明 `BUILDINGSPACING` 与 building id 如何把运河两侧建筑离散成可重复单元，再看 `baseBuilding`、`baseGallery`、`baseBridge` 等模块如何返回距离和材质信息。水面部分要单独讲：先求水面交点与反射方向，再进入主场景求交，因此它更像“平面水反射通道”，不是复杂波浪体。

质量边界：该 shader 依赖四个纹理通道，脱离贴图后材质和天空信息会明显退化；城市重复结构可见，反射也主要是一跳近似。它适合放在“程序化场景综合案例”，并在索引中明确 texture-dependent。
