# 技术簇：地形、高度场与自然场景

[返回技术簇目录](README.md)

对应章节：[地形、山谷、沙漠与自然场景](../04-natural/02-terrain-landscape.md)、[高度场追踪](../02-geometry/04-heightfield-tracing.md)

地形案例要同时看几何和画面组织。高度函数只决定“地面在哪里”；真正的自然场景还需要法线、侵蚀细节、材质分层、雾、天空、云影、水体、相机路径和后处理共同成立。

## 地形学习判别地图

读地形 shader 时，第一步不是找 `noise` 或 `terrain` 关键词，而是判断“地表到底是什么数据结构”。同样看起来是山、峡谷或草地，底层可能是单值高度场、三角高度网格、侵蚀 heightmap、SDF 路径峡谷、真实三维 SDF 地貌，或者完整多 pass 自然场景。学习顺序应从数据结构进入，再读求交、材质和镜头。

| 学习分支 | 先问的问题 | 代表案例 | 核心差异 | 适合学到什么 |
|---|---|---|---|---|
| 普通高度场 fly-through | 地表是否能写成 `y = h(x,z)`，ray 只需要找高度差为 0 的点吗？ | [Elevated](../../../deep-generated/shaders/MdX3Rr-Elevated.md)、[Terrian](../../../deep-generated/shaders/Xd3fR7-Terrian.md) | `Elevated` 把高度函数拆成 L/M/H 三档预算；`Terrian` 用 log-bisection 稳定高度场交点，并单独处理水面。 | 高度函数、raycast、法线差分、坡度/海拔材质、雾和飞行镜头。 |
| 三角高度场 traversal | 高度场是否被当成显式三角网格逐 cell 遍历？ | [Triangulated Heightfield Trick](../../../deep-generated/shaders/XlcBRX-Triangulated_Heightfield_Trick.md)、[Triangulated Heightfield Trick 2](../../../deep-generated/shaders/tlXSzB-Triangulated_Heightfield_Trick_2.md) | 不是 sphere tracing；每跨过一个格子或三角边，只更新一个新顶点高度，用 ray-plane/ray-triangle 判断命中。 | 网格 traversal、height sample 缓存、barycentric 边线、低多边形地形求交。 |
| 侵蚀算法与 heightmap 工具 | 画面重点是完成景观，还是生成 height/ridge/slope 数据？ | [Eroded Terrain Noise](../../../deep-generated/shaders/MtGcWh-Eroded_Terrain_Noise.md)、[Advanced Terrain Erosion Filter](../../../deep-generated/shaders/wXcfWn-Advanced_Terrain_Erosion_Filter.md) | 前者默认是 heightmap/导数工具；后者把高度、侵蚀量、ridge map、树木和调试数据打包后再渲染。 | 解析导数、顺坡沟壑、ridge map、packed terrain data、侵蚀近似和真实水力模拟的区别。 |
| 交互式地形工具链 | 用户输入是否先改变高度数据，再由后续 pass 解释？ | [Mouse-Paint Eroded Mountains](../../../deep-generated/shaders/sf23W1-Mouse-Paint_Eroded_Mountains.md) | Buffer A 保存原始绘制高度，Buffer B 做侵蚀解释，Image 用便宜 `mapHeight` 求交后再解包完整材质。 | 鼠标笔刷、状态 buffer、输入回放、可编辑 heightmap、渲染和数据层解耦。 |
| 路径空间峡谷与 SDF 地貌 | 地形是否还能用单值高度描述，还是需要路径截面、悬垂、草叶或洞穴？ | [Dry Rocky Gorge](../../../deep-generated/shaders/lslfRN-Dry_Rocky_Gorge.md)、[grass field with blades](../../../deep-generated/shaders/dd2cWh-grass_field_with_blades.md)、[Sphere FBM Terrain](../../../deep-generated/shaders/3dGSWR-Sphere_FBM_Terrain.md) | `Dry Rocky Gorge` 用 `path(z)` 同时弯曲世界和相机；`grass field` 在地形 guard 上 raymarch 独立草叶；`Sphere FBM Terrain` 用随机球体 SDF fBm 生成真实三维岩体。 | SDF map、材质 ID、terrain guard、repeat cell、ray differentials、SDF terrain 与 heightmap 的边界。 |
| 大型自然场景管线 | 地形、云、水、后期和镜头是否已经拆成多个职责明确的 pass？ | [Himalayas](../../../deep-generated/shaders/MdGfzh-Himalayas.md)、[Swiss Alps](../../../deep-generated/shaders/ttcSD8-Swiss_Alps.md) | 地形和云分 pass 渲染并各自做 temporal reprojection，Image 再合成尺度参照、lens flare、letterbox 和调色。 | pass 预算、体积云缓存、地形/云重投影、尺度参照、从 demo 到课程案例的拆解方式。 |

推荐学习顺序：

1. 先看 `sin_wave` 或 `Terrian`，理解高度场求交和水面/地形排序。
2. 再读 `Elevated`，学习 L/M/H 高度预算、飞行镜头和 motion blur 如何服务地形。
3. 接着读 `Triangulated Heightfield Trick 2`，建立“高度场不一定要 raymarch，也可以按网格 traversal”的概念。
4. 然后读 `Eroded Terrain Noise` 与 `Advanced Terrain Erosion Filter`，区分算法 heightmap、视觉侵蚀滤镜和完成景观。
5. 再进入 `Dry Rocky Gorge`、`grass field with blades`、`Sphere FBM Terrain`，学习高度场不够用时如何转向 SDF、路径空间和显式近景几何。
6. 最后读 `Himalayas`，把地形、云、重投影、合成和尺度参照看成完整自然场景管线。

最容易混淆的边界：

- `Sphere FBM Terrain` 视觉上像山地，但它不是每个 `xz` 一个高度的 heightmap，而是三维球体 SDF fBm；能表达凹洞、悬垂和遮挡，成本也高得多。
- `Eroded Terrain Noise` 默认输出的是算法 heightmap，不是完整风景；它适合先教导数、坡向和沟壑生成，再进入渲染。
- `Advanced Terrain Erosion Filter` 是视觉近似侵蚀滤镜，不是物理水力侵蚀模拟；学习重点是 gully/ridge 数据如何服务材质和调试。
- `Dry Rocky Gorge` 不是开放世界地形，而是路径空间中的峡谷管道；先让 `path(z)=0` 看直峡谷，再恢复路径。
- `grass field with blades` 不是草贴图，它把独立草叶 SDF、terrain guard 和 TAA 稳定化绑在一起，重点是近景植被几何和历史抗闪烁。
- `Himalayas` 不适合当轻量地形模板；它是多 pass 自然场景组织案例，核心在 pass 职责、云缓存、重投影和合成。

## 簇 1：基础高度场地形与飞行

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何用 `y = h(x,z)` 生成可飞行的大尺度地形。 |
| 最小案例 | `sin_wave` |
| 标准案例 | `Elevated` |
| 变体案例 | `Terrian`、`Canyon`、`Foggy Mountains 2` |
| 边界案例 | `Sphere FBM Terrain`：像地形，但核心是多尺度 SDF 球体而非单值高度场。 |

核心读法：

1. 找高度函数：低频轮廓、中频山体、高频岩纹是否分开。
2. 找求交方法：固定步进、二分、relaxation、log-bisection 或 grid traversal。
3. 找法线差分和距离 LOD：远处少细节，近处补 bump。
4. 看相机路径是否贴合地形和构图。
5. 看雾和天空如何遮住远处高度场不足。

常见误解：

- 高度场不是 SDF，步进策略和误差解释不同。
- 好看的地形不只来自 noise，雾、云影和相机路径常常占一半效果。
- 单值高度场不能表达洞穴、悬垂和桥。

练习路线：

1. 用两层 fBM 写 `height(xz)`。
2. 用二分或 relaxation 找 ray 与地形交点。
3. 用有限差分算法线。
4. 按高度和坡度混合岩石/草/雪。
5. 加远景雾和相机飞行路径。

前端展示建议：

- 高度场热力图。
- ray 与地形交点搜索过程。
- 法线差分采样点。
- 高度/坡度/材质 mask。
- 雾前后对比。

## 簇 2：三角高度场 Traversal

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何把规则高度场当三角网格，稳定、低采样地求交。 |
| 最小案例 | `Triangulated Heightfield Trick` |
| 标准案例 | `Triangulated Heightfield Trick 2` |
| 变体案例 | `Precalculated Voronoi Heightmap` |
| 边界案例 | `Abstract Plane`：也有高度扰动，但重点更偏程序 tile/材质。 |

核心读法：

1. 把 xz 平面分成 grid 或等边三角网格。
2. 沿 ray 在网格中做 DDA/traversal。
3. 每跨 cell 只采样新顶点高度，复用旧顶点。
4. 用 ray-plane/ray-triangle 判断当前 step 是否命中。
5. 复用同一 traversal 做阴影。

常见误解：

- 这是几何 traversal，不是 sphere tracing。
- 每步一个 height sample 的效率来自规则网格约束。
- 算法不依赖具体纹理，但依赖高度场单值且拓扑规则。

练习路线：

1. 在 2D grid 上画出 ray 穿过的 cell。
2. 给每个 cell 拆成两个三角形。
3. 实现 ray-triangle 平面交点判断。
4. 用同一个函数做主射线和阴影射线。

前端展示建议：

- 当前 traversed cell 和三角形边。
- 每步采样的新顶点高亮。
- ray-plane 交点。
- 普通 height raymarch 与 triangle traversal 对比。

## 簇 3：侵蚀、沟壑与地貌细节

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何让噪声地形看起来像被水流、风化和坡度塑造过。 |
| 最小案例 | `Eroded Terrain Noise` |
| 标准案例 | `Advanced Terrain Erosion Filter` |
| 变体案例 | `Mouse-Paint Eroded Mountains`、`Terrain Erosion Noise` |
| 边界案例 | `Desert Sand`：有沙纹和地表细节，但不是侵蚀沟壑主线。 |

核心读法：

1. 找基础高度与导数。
2. 看坡向、曲率或水流方向如何影响沟壑。
3. 看侵蚀结果是否输出高度偏移、ridge map、坡度、树木/雪线等多个通道。
4. 如果是交互地貌，分清绘制输入、模拟更新和最终渲染。

常见误解：

- 侵蚀外观不是简单加高频噪声。
- 沟壑通常沿坡向组织，方向性比随机纹理更重要。
- 交互侵蚀 shader 要先读状态 buffer，再读最终 Image。

练习路线：

1. 给基础 fBM height 计算梯度。
2. 沿梯度方向叠加细沟噪声。
3. 输出 height、slope、ridge 三张 debug 图。
4. 用 slope/height 控制岩石、植被和雪线。

前端展示建议：

- 基础 height 与侵蚀后 height 对比。
- gradient/slope/ridge map。
- 沟壑方向场。
- 鼠标绘制输入与模拟结果分屏。

## 簇 4：大型自然场景组织

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何把地形、云、天空、水、后期和镜头组织成完整风景。 |
| 最小案例 | `Postcard` |
| 标准案例 | `Himalayas` |
| 变体案例 | `Swiss Alps`、`Paroi Jaune`、`valley flight` |
| 边界案例 | `Overcast Cloud`：大型自然镜头，但学习主线更偏体积云。 |

核心读法：

1. 先拆模块：terrain、cloud、sky、water、post。
2. 看哪些模块独立 pass，哪些在同一 raymarch 中混合。
3. 看太阳方向、曝光、雾色是否被全局共享。
4. 找深度、motion vector、circle-of-confusion 等后处理数据。
5. 看相机路径如何暴露场景优势、隐藏算法弱点。

常见误解：

- 大型自然场景不是单个地形函数放大。
- 体积云和地形如果曝光/雾色不统一，会像两张图叠在一起。
- 后处理不是装饰，常用于隐藏 aliasing、低分辨率云和远景细节不足。

练习路线：

1. 做一个地形 + 天空的单 pass 场景。
2. 加一个简单云层或远景雾。
3. 输出深度或 CoC，做景深/雾后处理。
4. 用一个共享太阳方向驱动地形、云和水面。

前端展示建议：

- 模块开关：地形、云、天空、水、后期。
- 深度、CoC、motion vector debug。
- 日照方向 slider。
- 后处理前后对比。

## 簇 5：SDF 地貌、草叶与混合地形

| 字段 | 内容 |
|---|---|
| 学习问题 | 高度场无法表达悬垂、独立物体和近景植被时，如何用 SDF 或混合模型扩展地形。 |
| 最小案例 | `Dry Rocky Gorge` |
| 标准案例 | `grass field with blades` |
| 变体案例 | `Sphere FBM Terrain`、`Woods`、`Desert Passage` |
| 边界案例 | `Minecraft`：也是体素/地貌，但更适合体素网格章节。 |

核心读法：

1. 找高度场和 SDF 各自负责什么。
2. 看 `map` 是否返回距离、材质 ID、局部参数和辅助数据。
3. 找包围体/guard：近似高度、网格 repeat、路径裁剪如何减少计算。
4. 看近景细节如何过渡到远景 impostor 或 fog。

常见误解：

- 自然场景不一定只能用高度场；草叶、岩块、树木常需要独立几何。
- SDF 地貌成本高，需要 guard、repeat、LOD 和后处理稳定。
- 把所有东西塞进一个 `map` 会难以维护，材质 ID 和模块边界要清楚。

练习路线：

1. 在高度场地面上添加几个 SDF 岩石。
2. 用 cell repeat 放置简单草叶或柱体。
3. 给 `map` 返回材质 ID。
4. 根据距离降低细节，远处改用噪声颜色或雾。

前端展示建议：

- 高度场与 SDF 距离分量。
- 材质 ID 图。
- guard 命中区域。
- 近景真实几何/远景 impostor 对比。
