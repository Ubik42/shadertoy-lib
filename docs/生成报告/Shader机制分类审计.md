# Shader 机制分类审计

生成时间：2026-07-15T11:07:38.698Z

## 结论

- 已分类：1000/1000。
- 包含公共逻辑引用：863；无公共逻辑引用：137。
- 人工机制覆盖：17；用于处理低置信度或顶层算法被基础设施信号遮蔽的案例。
- 低置信度（< 0.66）：0。
- 前两候选分差不超过 12：297；这些记录保留次机制，表示真实的多机制组合，不等同于分类失败。
- 引用了不存在的公共逻辑文档：0。

机制分类与原有学习章节是正交关系：章节用于安排学习前置，机制用于把实现路径相近的 Shader 排在一起。前端和学习树使用 `learning_order`，其顺序为阶段、章节、代码机制、难度、学习定位、优先级。

## 主机制分布

| 主机制 | 数量 |
|---|---:|
| SDF 表面查询与光线步进 | 182 |
| Hash、噪声与多频程序信号 | 113 |
| 2D SDF、曲线与覆盖率 | 76 |
| 密度场采样与体积积分 | 61 |
| 反馈纹理与状态生命周期 | 58 |
| 空间折叠与分形距离估计 | 54 |
| 屏幕空间过滤与后处理 | 47 |
| 交互状态、GUI 与 Shader 应用 | 43 |
| 音频采样、合成与音画同步 | 41 |
| 解析射线求交 | 33 |
| 网格模拟与固定子步求解 | 31 |
| 反射、折射与透明介质 | 26 |
| 高度场求根与单值表面 | 24 |
| DDA、体素与离散网格遍历 | 22 |
| 显式图层、文字与 NPR 合成 | 21 |
| 坐标、时间与直接着色 | 19 |
| 发光场、黑体色与能量线 | 19 |
| 混合场景查询与代理加速 | 17 |
| 随机路径积分与多策略采样 | 17 |
| 完整场景与异构模块组织 | 14 |
| 性能预算、短代码与 Demoscene | 14 |
| 外部媒体与紧凑数据解码 | 13 |
| 厚度、透光与次表面近似 | 9 |
| 粒子状态、邻域与屏幕贡献 | 7 |
| 法线、可见性与经验光照 | 7 |
| 纹理投影、映射与过滤 | 7 |
| 光学深度与大气散射 | 6 |
| 随机采样与跨帧时间积分 | 6 |
| 网格、Voronoi 与重复图案 | 5 |
| 微表面 PBR 与环境光照 | 5 |
| 预计算缓存与昂贵查询加速 | 3 |

## 各章节的主要代码机制

| 学习章节 | Top 机制 |
|---|---|
| composition.large-scene-organization | 混合场景查询与代理加速 16；SDF 表面查询与光线步进 15；完整场景与异构模块组织 10；交互状态、GUI 与 Shader 应用 2；光学深度与大气散射 1；随机路径积分与多策略采样 1 |
| composition.performance-codegolf | 性能预算、短代码与 Demoscene 14；SDF 表面查询与光线步进 6；坐标、时间与直接着色 4；Hash、噪声与多频程序信号 4；反馈纹理与状态生命周期 3；解析射线求交 2 |
| composition.remake-demoscene | 音频采样、合成与音画同步 9；完整场景与异构模块组织 2；交互状态、GUI 与 Shader 应用 1 |
| composition.style-illustration | 显式图层、文字与 NPR 合成 19；2D SDF、曲线与覆盖率 9；音频采样、合成与音画同步 3；Hash、噪声与多频程序信号 2；密度场采样与体积积分 2；反馈纹理与状态生命周期 1 |
| foundation.coordinates-color | 坐标、时间与直接着色 8 |
| foundation.hash-random-noise | Hash、噪声与多频程序信号 41；预计算缓存与昂贵查询加速 2 |
| foundation.reading-debugging | 反馈纹理与状态生命周期 2；SDF 表面查询与光线步进 2；网格、Voronoi 与重复图案 1 |
| foundation.shaping-2d | 2D SDF、曲线与覆盖率 52；Hash、噪声与多频程序信号 4；坐标、时间与直接着色 2；SDF 表面查询与光线步进 2；纹理投影、映射与过滤 2；网格、Voronoi 与重复图案 1 |
| geometry.heightfield-tracing | 高度场求根与单值表面 2；SDF 表面查询与光线步进 2；网格、Voronoi 与重复图案 1 |
| geometry.ray-setup-intersections | 解析射线求交 15；2D SDF、曲线与覆盖率 2；反馈纹理与状态生命周期 1 |
| geometry.sdf-primitives-composition | SDF 表面查询与光线步进 90；Hash、噪声与多频程序信号 1 |
| geometry.space-repetition-folding | 空间折叠与分形距离估计 53；SDF 表面查询与光线步进 26；坐标、时间与直接着色 3；反馈纹理与状态生命周期 2；网格、Voronoi 与重复图案 2；2D SDF、曲线与覆盖率 2 |
| geometry.voxel-grid | DDA、体素与离散网格遍历 21；外部媒体与紧凑数据解码 3；SDF 表面查询与光线步进 3；反馈纹理与状态生命周期 1 |
| material.normals-shadows-ao | 法线、可见性与经验光照 5；SDF 表面查询与光线步进 4；解析射线求交 3；反馈纹理与状态生命周期 1；随机路径积分与多策略采样 1；Hash、噪声与多频程序信号 1 |
| material.pbr-brdf | 随机路径积分与多策略采样 12；微表面 PBR 与环境光照 5；SDF 表面查询与光线步进 4 |
| material.postprocess-color | 屏幕空间过滤与后处理 36；解析射线求交 2；反馈纹理与状态生命周期 2；显式图层、文字与 NPR 合成 2；Hash、噪声与多频程序信号 2；坐标、时间与直接着色 1 |
| material.reflection-refraction-fresnel | 反射、折射与透明介质 24；SDF 表面查询与光线步进 9；反馈纹理与状态生命周期 2；高度场求根与单值表面 2；随机路径积分与多策略采样 2；解析射线求交 1 |
| material.transparency-sss | 厚度、透光与次表面近似 9；SDF 表面查询与光线步进 4；解析射线求交 1；Hash、噪声与多频程序信号 1；密度场采样与体积积分 1 |
| natural.clouds-fog-volume | 密度场采样与体积积分 32；Hash、噪声与多频程序信号 10；光学深度与大气散射 5；SDF 表面查询与光线步进 1；随机采样与跨帧时间积分 1 |
| natural.fire-energy | 发光场、黑体色与能量线 19；密度场采样与体积积分 10；Hash、噪声与多频程序信号 9；反馈纹理与状态生命周期 1；SDF 表面查询与光线步进 1 |
| natural.space-planet-nebula | 密度场采样与体积积分 15；Hash、噪声与多频程序信号 10；解析射线求交 6；空间折叠与分形距离估计 1；混合场景查询与代理加速 1；外部媒体与紧凑数据解码 1 |
| natural.terrain-landscape | Hash、噪声与多频程序信号 12；高度场求根与单值表面 8；SDF 表面查询与光线步进 5；反馈纹理与状态生命周期 4；屏幕空间过滤与后处理 2；法线、可见性与经验光照 1 |
| natural.water-ocean | Hash、噪声与多频程序信号 14；高度场求根与单值表面 11；反馈纹理与状态生命周期 5；屏幕空间过滤与后处理 3；反射、折射与透明介质 2；解析射线求交 1 |
| systems.audio-interaction | 音频采样、合成与音画同步 28 |
| systems.multipass-feedback | 反馈纹理与状态生命周期 10；随机采样与跨帧时间积分 1 |
| systems.shader-app-game-ui | 交互状态、GUI 与 Shader 应用 40；2D SDF、曲线与覆盖率 10；SDF 表面查询与光线步进 4；屏幕空间过滤与后处理 2；坐标、时间与直接着色 1；反馈纹理与状态生命周期 1 |
| systems.simulation-fluid-particles | 网格模拟与固定子步求解 31；反馈纹理与状态生命周期 21；粒子状态、邻域与屏幕贡献 7；屏幕空间过滤与后处理 1 |
| systems.texture-media | 外部媒体与紧凑数据解码 8；纹理投影、映射与过滤 5；SDF 表面查询与光线步进 2；解析射线求交 1；反馈纹理与状态生命周期 1 |

## 优先复核（自动分类且证据较弱）

| ID | Shader | 章节 | 当前机制 | 置信度 | 前两候选 | 公共逻辑数 |
|---|---|---|---|---:|---|---:|
| 4dGGzc | Flower of life RGB | foundation.shaping-2d | 2D SDF、曲线与覆盖率 | 0.66 | 2D SDF、曲线与覆盖率 30 / 网格、Voronoi 与重复图案 16 | 0 |
| MljXzz | Isometric City 2.5D | foundation.shaping-2d | 2D SDF、曲线与覆盖率 | 0.66 | 2D SDF、曲线与覆盖率 30 / 网格、Voronoi 与重复图案 16 | 0 |
| 4djSRW | Hash without Sine | foundation.hash-random-noise | Hash、噪声与多频程序信号 | 0.66 | Hash、噪声与多频程序信号 37 / 音频采样、合成与音画同步 27 | 0 |
| XstXR2 | Windows 95 | composition.style-illustration | 显式图层、文字与 NPR 合成 | 0.68 | 显式图层、文字与 NPR 合成 25 / 2D SDF、曲线与覆盖率 7 | 0 |
| XXtBRr | Balatro Background Shaders | composition.style-illustration | 显式图层、文字与 NPR 合成 | 0.68 | 显式图层、文字与 NPR 合成 25 / 坐标、时间与直接着色 7 | 0 |
| mds3DX | generative art deco 4 | composition.style-illustration | 显式图层、文字与 NPR 合成 | 0.68 | 显式图层、文字与 NPR 合成 25 / 坐标、时间与直接着色 7 | 0 |
| XtBXDz | Atmosphere system test | natural.clouds-fog-volume | 密度场采样与体积积分 | 0.70 | 密度场采样与体积积分 37 / 光学深度与大气散射 23 | 0 |
| ltj3zW | Single Scattering | natural.clouds-fog-volume | 密度场采样与体积积分 | 0.70 | 密度场采样与体积积分 37 / 光学深度与大气散射 23 | 0 |
| 4djXzz | Topologica | natural.fire-energy | 发光场、黑体色与能量线 | 0.70 | 发光场、黑体色与能量线 32 / 密度场采样与体积积分 16 | 0 |
| 4tcXRr | Alien Core | natural.fire-energy | 发光场、黑体色与能量线 | 0.70 | 发光场、黑体色与能量线 32 / 密度场采样与体积积分 16 | 0 |
| Ms2BRz | Chain Spell | natural.fire-energy | 发光场、黑体色与能量线 | 0.70 | 发光场、黑体色与能量线 32 / 密度场采样与体积积分 16 | 0 |
| lsGGDd | Load Custom Textures | systems.texture-media | 外部媒体与紧凑数据解码 | 0.71 | 外部媒体与紧凑数据解码 39 / 纹理投影、映射与过滤 25 | 0 |
| dtSfDD | Gaussian Splatting 3 | systems.texture-media | 外部媒体与紧凑数据解码 | 0.71 | 外部媒体与紧凑数据解码 39 / 纹理投影、映射与过滤 25 | 0 |
| ldccW4 | Digital Rain | systems.shader-app-game-ui | 交互状态、GUI 与 Shader 应用 | 0.72 | 交互状态、GUI 与 Shader 应用 34 / 外部媒体与紧凑数据解码 17 | 0 |
| lsXSDn | Matrix Rain Shader | systems.shader-app-game-ui | 交互状态、GUI 与 Shader 应用 | 0.72 | 交互状态、GUI 与 Shader 应用 34 / 外部媒体与紧凑数据解码 17 | 0 |
| sd3czM | The Typist | systems.shader-app-game-ui | 交互状态、GUI 与 Shader 应用 | 0.72 | 交互状态、GUI 与 Shader 应用 34 / 屏幕空间过滤与后处理 17 | 0 |
| 4slyRs | Alien corridor | composition.large-scene-organization | 完整场景与异构模块组织 | 0.72 | 完整场景与异构模块组织 38 / 反馈纹理与状态生命周期 23 | 0 |
| wdKBz1 | Morning Commute | composition.large-scene-organization | 完整场景与异构模块组织 | 0.72 | 完整场景与异构模块组织 38 / 反馈纹理与状态生命周期 23 | 0 |
| XdlSDs | [SIG2014] - Total Noob | foundation.coordinates-color | 坐标、时间与直接着色 | 0.73 | 坐标、时间与直接着色 30 / 2D SDF、曲线与覆盖率 7 | 0 |
| lX2GDR | Glossy Gradients | foundation.coordinates-color | 坐标、时间与直接着色 | 0.73 | 坐标、时间与直接着色 30 / 法线、可见性与经验光照 7 | 0 |
| 4sjXW1 | Sphere mappings | foundation.coordinates-color | 坐标、时间与直接着色 | 0.73 | 坐标、时间与直接着色 30 / 解析射线求交 7 | 0 |
| lsdGzN | Will it blend | foundation.coordinates-color | 坐标、时间与直接着色 | 0.73 | 坐标、时间与直接着色 30 / SDF 表面查询与光线步进 7 | 0 |
| 4dsGzH | Waves | foundation.shaping-2d | 2D SDF、曲线与覆盖率 | 0.73 | 2D SDF、曲线与覆盖率 30 / 网格、Voronoi 与重复图案 9 | 0 |
| 4tXSzM | square wave | foundation.shaping-2d | 2D SDF、曲线与覆盖率 | 0.73 | 2D SDF、曲线与覆盖率 30 / 网格、Voronoi 与重复图案 9 | 0 |
| XdSSz1 | String theory | geometry.space-repetition-folding | 空间折叠与分形距离估计 | 0.73 | 空间折叠与分形距离估计 30 / 坐标、时间与直接着色 7 | 0 |
| WslyzX | Impossible Ring | geometry.space-repetition-folding | 空间折叠与分形距离估计 | 0.73 | 空间折叠与分形距离估计 30 / 坐标、时间与直接着色 7 | 0 |
| X3XfRM | Radiance Cascades 3D | material.normals-shadows-ao | 法线、可见性与经验光照 | 0.73 | 法线、可见性与经验光照 39 / 反馈纹理与状态生命周期 23 | 0 |
| XdBGzd | Sphere - projection | geometry.ray-setup-intersections | 解析射线求交 | 0.74 | 解析射线求交 32 / 2D SDF、曲线与覆盖率 7 | 0 |
| 4slGzn | Rasterizer - Object | geometry.ray-setup-intersections | 解析射线求交 | 0.74 | 解析射线求交 32 / 外部媒体与紧凑数据解码 10 | 0 |
| tlSSDV | Robotic Arm Hunting Lights | geometry.ray-setup-intersections | 解析射线求交 | 0.74 | 解析射线求交 32 / 坐标、时间与直接着色 7 | 0 |
| cdV3DW | Electric Eel Universe | natural.fire-energy | 发光场、黑体色与能量线 | 0.74 | 发光场、黑体色与能量线 32 / 密度场采样与体积积分 9 | 0 |
| wsB3Rz | [twitch] Ink & Silver | composition.style-illustration | 显式图层、文字与 NPR 合成 | 0.74 | 显式图层、文字与 NPR 合成 32 / 2D SDF、曲线与覆盖率 7 | 0 |
| WdtGWf | Seigaiha Mandala | composition.style-illustration | 显式图层、文字与 NPR 合成 | 0.74 | 显式图层、文字与 NPR 合成 32 / 坐标、时间与直接着色 7 | 0 |
| XtVGD1 | notebook drawings | composition.style-illustration | 显式图层、文字与 NPR 合成 | 0.74 | 显式图层、文字与 NPR 合成 32 / 外部媒体与紧凑数据解码 10 | 0 |

完整复核队列与全部维度分布见 `artifacts/reports/shader-mechanism-audit.json`。
