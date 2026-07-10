# 技术簇：地形、高度场与自然场景

[返回技术簇目录](README.md)

对应章节：[地形、山谷、沙漠与自然场景](../04-natural/02-terrain-landscape.md)、[高度场追踪](../02-geometry/04-heightfield-tracing.md)

地形案例要同时看几何和画面组织。高度函数只决定“地面在哪里”；真正的自然场景还需要法线、侵蚀细节、材质分层、雾、天空、云影、水体、相机路径和后处理共同成立。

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
