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

### 整体流程伪代码

```text
引用 公共逻辑::射线到局部二维基的解析求交
Common: 压缩顶点数量 = 290, 压缩三角面数量 = 576
函数 f缓冲区A(像素坐标):
    面编号 = (像素坐标.y / 3) * 64 + 像素坐标.x; 面内顶点 = 像素坐标.y % 3
    如果 面编号 >= 576: 丢弃
    [1] 顶点索引 = f解码九位索引(压缩三角面[面编号], 面内顶点)
    原始顶点 = f解码十位坐标(压缩顶点[顶点索引])
    [2] 量化时间 = f向下取整((时间 + 13) * 8) / 8
    动画顶点 = f身体分区动画(原始顶点, 量化时间)
    输出缓存A = (动画顶点, 1)
函数 f网格求交(射线, 最大距离):
    如果 f包围盒求交(射线, 狐狸包围盒) 为假: 返回 未命中
    [3] 对 面编号 = 0..575: 从 缓存A f读取三顶点并 f三角形求交; 保留最小正距离
    返回 (距离, 面法线, 重心坐标, 面编号)
函数 f地形求交(射线):
    初始化当前格、当前三角形、下一横纵边界距离
    [4] 对 穿越步 = 0..449: 测试当前三角平面; 命中则返回; 否则跨对角线或格边并只读取一个新高度
    如果 射线向上越过高度上界 或 穿越距离 > 200: 停止循环
    返回 未命中哨兵
函数 f缓冲区B(像素坐标):
    [5] 相机射线 = f轨道相机射线(像素坐标, 时间); 最近距离 = 极大值
    网格命中 = f网格求交(相机射线, 最近距离)
    地形命中 = f地形求交(f缩放射线空间(相机射线, 0.5))
    如果 地形距离 < 网格距离: 当前命中 = 地形命中; 否则 当前命中 = 网格命中
    材质 = f按面编号与法线着色(当前命中, 外部纹理0)
    [6] 如果 受光且靠近狐狸: 用 f网格阴影求交(命中点 + 0.001 * 法线, 光照方向) 修正直射光
    输出缓存B = (f环境直射雾合成(材质, 法线, 距离), 最近距离)
函数 f图像输出(像素坐标):
    累积 = 0
    [7] 对 偏移.y = -4..4, 偏移.x = -4..4: 读取 缓存B颜色深度; 按弥散圆半径接纳并加权
    景深颜色 = 累积颜色 / 累积权重
    [8] 最终颜色 = f调色对比暗角(景深颜色) * f读取二十四帧噪声(外部纹理1)
    输出颜色 = (最终颜色, 1)
```

### 逻辑梳理

1. Common 不是渲染 Pass，而是向 Buffer A、Buffer B 共同提供 290 个压缩顶点、576 个压缩三角面和解码函数。
2. Buffer A 把每个面拆成三个纹素位置，解码原始顶点后用 8 fps 量化时间驱动胸腔、尾巴和头部形变，再把 1728 个按面重复的动画顶点写入 64×64 缓存；声明的外部通道 0 实际读取 0 次。
3. Buffer B 从当前帧 Buffer A 的通道 1 精确读取三角顶点，先做狐狸包围盒裁剪，再暴力测试 576 个面并保留最近正距离。
4. 同一条相机射线还进入三角化高度场穿越器；它沿 XZ 网格逐三角前进，每次只补一个新高度，找到当前穿越区间内的三角平面交点后停止。
5. 狐狸和放大两倍后的地形用世界射线距离比较，较近者提供面法线、材质编号和最终深度；这条显式深度比较把两套非 SDF 几何接在一起。
6. 狐狸按面编号分白、棕、深色块，地形按法线、格编号哈希和外部纹理形成雪地斑驳；天空、方向光、背光、Fresnel、雾和只检测狐狸的硬阴影构成 Buffer B 的 RGB。
7. Buffer B 把最近距离写入 alpha。Image Pass 固定读取 9×9 的 81 个颜色/深度样本，根据每个样本相对焦距 `1.5` 的弥散圆筛选并加权，得到近似景深。
8. Image 最后做分通道幂调色、暗角、S 曲线对比和按 24 fps 跳变的外部噪声调制；整条管线没有上一帧反馈。

### 关键算法

**1. 压缩网格怎样进入顶点缓存。** Common 的每个 `uint` 顶点用三个 10 位字段保存 XYZ：`(d,d>>10,d>>20)&1023`，除以 `1023` 后再加固定模型偏移；每个面用三个 9 位字段保存顶点索引：`(face>>(9·vertexID))&511`。Buffer A 的二维地址把 `x` 当面列、每三行当三个面内顶点，因此 576 个面写出 `576×3=1728` 个记录，而不是只写 290 个共享顶点。这样 Buffer B 可按面连续取三点，代价是共享顶点被重复动画和存储。`shader.json` 给 Buffer A 声明了外部纹理通道 0，但源码没有任何采样。

**2. 8 fps 时间量化与局部分区动画。** `animate()` 先执行 `floor((iTime+13)·8)/8`，所有正弦都在这条阶梯时间上求值。胸腔以距 `(0,0.05,0.23)` 的平滑权重做径向缩放；`z<-0.18` 的尾部绕 XZ 平面枢轴摆动；`z>0.16` 的头部先绕 XZ、再绕 YZ 枢轴转动。Buffer A 对 1728 个有效纹素各调用一次动画。删除时间量化而保留形变公式，姿势轨迹不变，但逐帧停顿会变成连续平滑动画。

**3. 双面三角解析求交与最近面选择。** 本例把[射线到局部二维基的解析求交](../公共逻辑/射线到局部二维基的解析求交.md)具体化为三角形边基和重心范围测试。`triIntersect()` 令 `e1=v1-v0`、`e2=v2-v0`、`n=e1×e2`、`q=(ro-v0)×rd`，再用 `1/(rd·n)` 求 `t,u,v`。条件 `u>=0、v>=0、u+v<=1` 把平面交点限制在三角形内；调用者再要求 `t>0` 并以 `t<tmin` 保留最近面。公式不剔除背面，但也没有 `abs(rd·n)>epsilon` 的近平行保护。主射线包围盒命中时最多调用 576 次三角求交和 1728 次 `texelFetch`；局部硬阴影最坏再调用 576 次、读取 1728 个顶点，但遇到第一个正交点就提前停止。

**4. 三角化高度场的区间穿越。** `intersectTerrain()` 把每个整数 XZ 网格拆成两个三角形，维护当前三点 `ta/tb/tc`、射线到下一 X/Z 格边的参数 `c`，以及到单元对角线的参数 `dt`。只在当前区间 `(t0,t1)` 内接受三角平面根 `hh`，否则跨对角线或格边、旋转旧顶点并读取一个新高度。初始读取 3 次高度，最多 450 轮再各读 1 次，所以上限是 453 次 `height()`；命中、向上越过 `maxh`、`t0>200` 或循环耗尽时结束。它是离散三角网格遍历，不是用高度差推进的 sphere tracing。

**5. 两套几何的坐标缩放与深度合并。** 相机由 `setCamera()` 生成世界射线，默认 `AA=1`，每像素一条主射线。狐狸在 `intersectMesh()` 内把射线起点的 z 加 `0.5` 来对齐模型局部空间；地形调用 `intersectTerrain(ro*0.5,rd)/0.5`，等价于把地形整体放大两倍，再用 `length(pos-ro)` 转回世界距离。网格先写 `tmin`，地形只有更近才覆盖，因此深度顺序是正确的。边界是地形未命中时返回 `vec3(10000)`，调用处没有检查 `tid==-1`，只比较巨大距离与初值 `1e10`；脱离预设相机后应增加显式未命中判断。

**6. 面编号材质、方向光与局部阴影。** 狐狸先按 `ttri<126`、`ttri>419` 和中间区间选择三组低多边形颜色，再乘重心坐标纹理、面编号哈希和固定缩放；法线直接取面叉积，保持硬折面。地形材质由法线朝上程度、格编号哈希和位置纹理组成。光照把蓝色环境、暖色方向光、背面反弹和视角 Fresnel 相加。阴影只在直射光有效且命中点靠近狐狸时调用 `intersectShadowMesh()`，只测试狐狸，不测试地形，也没有软阴影采样。

**7. 深度驱动的 9×9 gather 景深。** Buffer B 输出 `vec4(color,tmin)`，Image 对 81 个偏移先全部采样，再为每个样本计算 `coc=0.05+6·abs(depth-1.5)/depth`。只有 `|offset|²<coc²` 才累加，权重是 `1/coc²`；焦平面附近通常只接纳中心样本，离焦样本接纳更大的圆形邻域。采样步长固定为 `1/(800,450)` 而不是当前分辨率，且景深只是屏幕空间 gather，不会补出被前景遮住的真实背景，也不是几何边缘抗锯齿。

**8. 调色与资源边界。** 景深后依次执行分通道 `pow(0.8,0.95,1)`、中心暗角、`x²(3-2x)` 对比曲线，再用 `floor(iTime·24)` 改变噪声纹理坐标。Image 每像素固定读取 Buffer B 81 次、外部噪声 1 次，共 82 次纹理采样；Buffer B 的材质纹理最多再采样两次。本地目录没有两张外部纹理实体，只能从 `shader.json` 确认其通道、mipmap/repeat 等采样协议，不能从本地证据断言具体图案。

### 难点效果怎样形成

- 停格感由“阶梯时间 + 局部枢轴形变”形成，不是播放离散骨骼帧。去掉 `floor(time*8)/8` 后狐狸仍呼吸、摆尾和点头，但动作变为连续平滑，作品最显著的 stop-motion 节奏消失。
- 低模狐狸由压缩网格、Buffer A 动画顶点缓存、双面三角求交、硬面法线和面编号色块共同形成。绕过 Buffer A、让 Buffer B 直接解码 Common 静态顶点后，几何和材质仍在，但所有身体动画消失。
- 雪地山谷不是 SDF，也不是固定步长高度场。删除地形的“只在 `(t0,t1)` 接受平面根”约束后，射线可能选到当前网格之外的三角平面延长线，地形遮挡顺序立即错误。
- 狐狸与地形的组合依赖最小世界距离。去掉 `t<tmin` 让后计算的地形无条件覆盖后，狐狸即使在地形前方也会消失；反过来无条件保留网格则会让被山坡遮住的狐狸穿透显示。
- 景深依赖 Buffer B alpha 中的真实距离。把 alpha 固定为 1 后，主渲染颜色、光照和雾仍存在，但所有像素按同一个离焦半径聚合，焦点层次消失。完全删除 9×9 gather 后，停格、低模和雪景仍保留，只剩清晰的单样本画面。
- 默认 `AA=1`，Buffer B 没有子像素抗锯齿；Image 的景深可软化部分边缘，却不能替代覆盖率采样。把宏改为 2 会产生 4 条主射线、颜色平均并取最小深度，成本近似按四倍增长。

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

### 二次复查记录

Stop Motion Fox 是教学地图里非常重要的“非 SDF 几何路线”样本。很多 Shadertoy 学习会默认把 3D 等同于 raymarch SDF，但这条使用的是内嵌低模 mesh、buffer 顶点缓存、暴力三角形求交和三角地形 traversal。它证明 Shadertoy 也能承载小型传统几何管线。

数据流是这条的重点。Common 存 290 个顶点和 576 个面；Buffer A 按 face/vertex 把原始顶点取出，经过 `animate` 之后写入 64x64 texture。动画本身先把时间量化到 8 fps，再按身体部位做胸腔、尾巴和头部的局部形变，停格质感由时间量化直接产生。Buffer B 再从这张 texture 读取动画后的三角形顶点，做 ray-triangle intersection。

渲染上，`intersectMesh` 先用包围盒裁剪，再遍历所有面；`intersectTerrain` 走的是 triangulated heightfield traversal，而不是高度场固定步进。狐狸按三角 face id 分配白色、棕色、深色块，雪地按法线和 hash 生成颗粒与斑驳，最终 Image pass 用输出 alpha/depth 做景深 gather、胶片噪声和调色。

教学上它可以连接两个世界：一边是 Shadertoy 的多 pass texture 数据流，另一边是传统图形学的 mesh、triangle intersection、barycentric、heightfield、depth postprocess。它不适合直接扩展到复杂模型，但非常适合说明“当模型足够小且风格低模时，暴力三角求交是可接受的”。

### 质量审计记录

审计结论：这是 Shadertoy 中“传统 mesh 管线”非常重要的样本，应放在 geometry.ray-setup-intersections / encoded mesh and triangle tracing 节点。它不是 SDF 角色，而是 Common 内嵌低模网格、Buffer A 烘动画顶点、Buffer B 做 ray-triangle 和地形 traversal、Image 做 DOF 后期的完整多 pass 管线。

教学拆解应以数据流为主：Common 保存 290 顶点和 576 面；Buffer A 把时间量化到 8fps 后做胸腔、尾巴、头部局部形变，并把动画后三角顶点写入 64x64 texture；Buffer B 从 texture 取顶点，包围盒裁剪后暴力遍历三角形，同时用 triangulated heightfield tracer 渲染雪地；Image 读取颜色/深度做景深 gather、胶片噪声和调色。停格感来自时间量化，低模感来自 face-id 材质和硬面网格。

质量边界：源码和资源来源敏感，包含外部狐狸模型与外部地形算法，不适合作为无约束素材；暴力三角求交只适合低面数。手册中应把它作为“非 SDF 几何路线”和多 pass 数据流案例，并明确资源来源链路。
