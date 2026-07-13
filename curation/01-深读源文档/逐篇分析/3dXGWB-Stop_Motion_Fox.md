# Stop Motion Fox

```yaml
id: 3dXGWB
name: Stop Motion Fox
author: iq
source_url: https://www.shadertoy.com/view/3dXGWB
local_folder: assets/love-top-1000/000129-3dXGWB-Stop_Motion_Fox
thumbnail: assets/love-top-1000/000129-3dXGWB-Stop_Motion_Fox/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_multipass_mesh_animation
```

## 简介

Stop Motion Fox 是一个“shader 内嵌低模网格 + buffer 顶点动画 + 三角地形 ray tracing + 后期景深”的完整风格化场景。它的重点不是 SDF，而是如何把小型 mesh 和地形追踪塞进 Shadertoy 多 pass 管线，并通过 8fps 动画量化、低多边形材质、雪地色调和 DOF 做出 stop-motion 质感。

## 视觉理解

Stop Motion Fox 是一个低多边形狐狸站在雪地山谷里的风格化 3D 场景。画面有明显 stop-motion 氛围：模型是硬边三角面，身体、尾巴和头部有轻微逐帧摆动；远处是蓝紫色雪山，前景雪地有颗粒感、阴影和浅景深。

原始标签包括：3d。

原始描述线索：作者明确说明这是组合他人资源和技术的快速作品：地形 raytracer 来自 Fizzer，狐狸模型来自 pixelmannen 的 OpenGameArt 资源。

## 代码理解与教学拆解

### 当前代码阅读

代码结构为 Common + Buffer A + Buffer B + Image，复杂度 high。Common 内嵌狐狸网格的顶点和三角面索引；Buffer A 把动画后的顶点烘到一张 64x64 texture；Buffer B 做主要 ray tracing，追踪狐狸三角网格和三角地形；Image 从 Buffer B 取颜色/深度做景深、调色、暗角和胶片噪声。

主要技术归类为：encoded mesh in shader、procedural vertex animation、buffer-baked geometry texture、brute-force triangle intersection、triangulated heightfield traversal、stylized low-poly shading、depth of field postprocess、rights-sensitive asset reuse。

- GLSL 行数：679
- GLSL 字节数：25147
- 主要函数名：`animate`, `getVertex`, `triIntersect`, `intersectMesh`, `intersectShadowMesh`, `height`, `intersectTerrain`, `setCamera`, `mainImage`

- bufferReads: 1
- textureSamples: 4
- loops: 7
- noiseMentions: 1
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 1:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png<br>0:buffer /media/previz/buffer01.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:texture /media/a/0c7bf5fe9462d5bffbd11126e82908e39be3ce56220d900f633d58fb432e56f5.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:texture /media/a/0c7bf5fe9462d5bffbd11126e82908e39be3ce56220d900f633d58fb432e56f5.png<br>1:buffer /media/previz/buffer00.png | 0:XsXGR8 |
| Common | common | `common.glsl` | - | - |

核心链路：

- Common 定义 `numVertices=290` 和 `numFaces=576`，用 packed uint 数组存狐狸模型顶点与 face index。
- Buffer A 的 `animate` 先把时间量化为 8 fps：`floor(time*8.0)/8.0`，这是 stop-motion 感的来源。
- `animate` 分别对胸腔呼吸、尾巴摆动和头部点头/转动做局部形变，然后把每个三角形三个顶点写入 64x64 buffer。
- Buffer B 的 `getVertex(faceID, vertexID)` 从 Buffer A 取动画后的顶点，`intersectMesh` 先用包围盒裁剪，再 brute force 遍历 576 个三角形。
- `triIntersect` 使用 iq intersectors 中的三角形射线求交，返回距离和 barycentric 坐标。
- 地形来自 Fizzer 的 triangulated heightfield tracer：`intersectTerrain` 不是高度场 raymarch，而是按三角网格逐格穿越，每步只采样新的高度顶点。
- Buffer B 同时比较狐狸网格和雪地地形命中，给狐狸按三角面 id 分 brown/white/dark 材质，给地形按法线和 hash 做雪地斑驳。
- 光照包含蓝色天空环境、暖色太阳、背面 bounce、fresnel 和雾；狐狸投影通过 `intersectShadowMesh` 做硬阴影。
- Buffer B 输出 `vec4(color, depth)`，Image pass 用 alpha/depth 算 circle of confusion，做 9x9 近似 DOF gather，再进行调色、暗角和 24fps 噪声。

### 教学拆解建议

- 可作为“shader 内 mesh 编码”“多 pass 几何缓存”“低 FPS 风格动画”的重点样本。
- 和 Triangulated Heightfield Trick、mesh/voxel 类样本建立关联，便于 AI 检索到非 SDF 的几何渲染路线。
- 教学书中应单独标出资源/许可来源，避免把外部狐狸模型误认为纯程序生成。
- 可补数据流图：Common packed mesh -> Buffer A animated vertices -> Buffer B ray tracing -> Image DOF。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 相机射线与解析几何求交。辅助关联：高度场追踪：海面、地形与单值表面、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、风格化插画、海报、笔触与非真实感渲染。难度 5，定位：参考样本。

学习说明：

Stop Motion Fox 是一个“shader 内嵌低模网格 + buffer 顶点动画 + 三角地形 ray tracing + 后期景深”的完整风格化场景。它的重点不是 SDF，而是如何把小型 mesh 和地形追踪塞进 Shadertoy 多 pass 管线，并通过 8fps 动画量化、低多边形材质、雪地色调和 DOF 做出 stop-motion 质感。

学习要点：
- 小型模型可以编码进 Common，用 buffer pass 把动画后的顶点烘成 texture，再供主渲染 pass 查询。
- 对低面数 mesh，暴力三角形求交配合包围盒裁剪在 shader 中可行。
- 将时间量化到 8fps 是制造 stop-motion 手感的直接方法。
- 主渲染 pass 输出深度到 alpha，后处理 pass 可独立做景深和风格调色。

练习方向：
- 第一阶段先画数据流图。标出 Common packed mesh、Buffer A animated vertices、Buffer B triangle/terrain tracing、Image DOF 的输入输出、纹理尺寸和通道含义；这篇不是 SDF，要先切换阅读心智。
- 第二阶段读 packed mesh。把 Common 中的顶点、三角面、face id 和模型包围盒解码成调试图或统计表，确认低模资源如何塞进 shader 常量。
- 第三阶段在 Buffer A 烘动画顶点。把时间量化到 8fps，只给狐狸头、胸腔和尾巴做局部形变，导出动画后三角顶点 texture；同时比较连续动画和 8fps 量化的停格手感。
- 第四阶段实现 triangle tracing。Buffer B 从 texture 取顶点，先用包围盒裁剪，再暴力遍历 576 个三角形；调试 `triIntersect()` 的距离、法线、barycentric 和 face id。
- 第五阶段单独做 triangulated heightfield traversal。渲染雪地山谷，比较三角地形 traversal 与固定步长高度场追踪在斜坡、遮挡和远景稳定性上的差异。
- 第六阶段组织低模材质。用 face id、法线方向和简单调色表现狐狸、雪地和背景，避免在低模场景里过度平滑；低多边形感是风格组成，不是瑕疵。
- 第七阶段接入后期。Buffer B alpha 输出 first depth，Image pass 做 DOF gather、胶片噪声、调色和轻微 vignette；分开保存无 DOF、有 DOF、8fps 动画三组对照。
- 最后把它归为“shader 内嵌 mesh + 多 pass 顶点动画 + ray-triangle tracing”案例，明确外部模型/地形算法来源敏感，不作为可自由复用素材。

- 增加 mesh 数据流图。显示 Common packed vertices/faces、Buffer A animated vertex texture、Buffer B triangle/terrain tracing、Image depth-of-field 后期的纹理尺寸、通道和依赖关系。
- 做 8fps 动画 inspector。并排展示连续时间、`floor(time*8)/8` 量化时间、头部/胸腔/尾巴局部形变、动画后顶点 texture 和 stop-motion 帧跳。
- 建 triangle tracing 调试。显示包围盒命中、face id、三角顶点、barycentric 坐标、法线、距离、暴力遍历成本和 shadow mesh 命中。
- 做地形与后期拆层。分别显示 triangulated heightfield traversal、雪地材质、狐狸 face-id 材质、Buffer B 输出 depth、DOF circle of confusion、9x9 gather、胶片噪声和调色。
- 前端展示建议：提供 encoded-mesh database viewer、animated-vertex texture inspector、ray-triangle stepper、terrain traversal debug、DOF/depth postprocess panel、asset/source license badge 和“非 SDF 低模 mesh 管线”提示。

## 其他信息

### 可复用技巧

- 小型模型可以编码进 Common，用 buffer pass 把动画后的顶点烘成 texture，再供主渲染 pass 查询。
- 对低面数 mesh，暴力三角形求交配合包围盒裁剪在 shader 中可行。
- 将时间量化到 8fps 是制造 stop-motion 手感的直接方法。
- 主渲染 pass 输出深度到 alpha，后处理 pass 可独立做景深和风格调色。
- 地形单三角穿越算法适合雪地/山谷这类单值高度场，比固定步进更稳定。

### 局限

- 源码包含 CC BY-NC-SA 声明，并使用外部狐狸模型和外部地形算法；知识库中应作为本地学习和来源明确的技术分析，不当作无约束训练/复用素材。
- 狐狸网格只有 576 个三角面，靠风格化低模成立，不适合直接扩展到高精模型。
- `intersectMesh` 是 brute force，面数增加后成本会快速上升。
- 景深 gather 用固定屏幕步长，分辨率变化时视觉强度可能需要重新调。

### 二次复查记录

Stop Motion Fox 是教学地图里非常重要的“非 SDF 几何路线”样本。很多 Shadertoy 学习会默认把 3D 等同于 raymarch SDF，但这条使用的是内嵌低模 mesh、buffer 顶点缓存、暴力三角形求交和三角地形 traversal。它证明 Shadertoy 也能承载小型传统几何管线。

数据流是这条的重点。Common 存 290 个顶点和 576 个面；Buffer A 按 face/vertex 把原始顶点取出，经过 `animate` 之后写入 64x64 texture。动画本身先把时间量化到 8 fps，再按身体部位做胸腔、尾巴和头部的局部形变，停格质感由时间量化直接产生。Buffer B 再从这张 texture 读取动画后的三角形顶点，做 ray-triangle intersection。

渲染上，`intersectMesh` 先用包围盒裁剪，再遍历所有面；`intersectTerrain` 走的是 triangulated heightfield traversal，而不是高度场固定步进。狐狸按三角 face id 分配白色、棕色、深色块，雪地按法线和 hash 生成颗粒与斑驳，最终 Image pass 用输出 alpha/depth 做景深 gather、胶片噪声和调色。

教学上它可以连接两个世界：一边是 Shadertoy 的多 pass texture 数据流，另一边是传统图形学的 mesh、triangle intersection、barycentric、heightfield、depth postprocess。它不适合直接扩展到复杂模型，但非常适合说明“当模型足够小且风格低模时，暴力三角求交是可接受的”。

### 质量审计记录

审计结论：这是 Shadertoy 中“传统 mesh 管线”非常重要的样本，应放在 geometry.ray-setup-intersections / encoded mesh and triangle tracing 节点。它不是 SDF 角色，而是 Common 内嵌低模网格、Buffer A 烘动画顶点、Buffer B 做 ray-triangle 和地形 traversal、Image 做 DOF 后期的完整多 pass 管线。

教学拆解应以数据流为主：Common 保存 290 顶点和 576 面；Buffer A 把时间量化到 8fps 后做胸腔、尾巴、头部局部形变，并把动画后三角顶点写入 64x64 texture；Buffer B 从 texture 取顶点，包围盒裁剪后暴力遍历三角形，同时用 triangulated heightfield tracer 渲染雪地；Image 读取颜色/深度做景深 gather、胶片噪声和调色。停格感来自时间量化，低模感来自 face-id 材质和硬面网格。

质量边界：源码和资源来源敏感，包含外部狐狸模型与外部地形算法，不适合作为无约束素材；暴力三角求交只适合低面数。手册中应把它作为“非 SDF 几何路线”和多 pass 数据流案例，并明确资源来源链路。
