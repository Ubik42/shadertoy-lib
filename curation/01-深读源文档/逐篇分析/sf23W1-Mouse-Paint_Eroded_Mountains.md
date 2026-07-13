# Mouse-Paint Eroded Mountains

```yaml
id: sf23W1
name: Mouse-Paint Eroded Mountains
author: runevision
source_url: https://www.shadertoy.com/view/sf23W1
local_folder: assets/love-top-1000/000237-sf23W1-Mouse-Paint_Eroded_Mountains
render_sample: artifacts/render-samples/sf23W1-Mouse-Paint_Eroded_Mountains.png
deep_status: reviewed_visual_and_code
```

## 简介

一个可鼠标绘制的实时侵蚀山地 shader。用户先用笔刷塑造高度场，缓冲区再通过堆叠沟壑式侵蚀滤镜生成山脊、排水沟、雪线和植被分布，最后用地形 raymarch、海水反射和大气光照渲染成孤岛山脉。

## 视觉理解

截图是一块方形海面托起的孤岛地形。山体从海岸快速抬升到中心雪线，坡面有深色沟壑、灰白岩面和少量绿色植被带，海岸边缘还能看到浅水浪线。整体不像静态贴图，而像一个可以被鼠标塑形后再经侵蚀滤镜加工出来的高度场。

## 代码理解与教学拆解

### Pass 与数据流

这是一个交互式高度场系统，而不是单纯的 raymarch 风景。Buffer A 存原始鼠标绘制高度：`GetBrushDelta` 根据鼠标射线和地形交点计算笔刷，拖拽抬高，按 Shift 反向降低，并支持 Backspace 复位。Buffer B 在原始高度上叠加 `ErosionFilter`，把山体转换成带沟壑、脊线和植被权重的侵蚀地形。Buffer C 生成细节纹理，Common 放相机、天空、PBR 着色、pack/unpack 等共用函数。

Image pass 渲染时先用较便宜的 `mapHeight` 做地形求交，命中后才调用完整的 `map` 取材质、法线和植被/雪线信息。这样既保留了侵蚀地形的细节，又避免每一步 raymarch 都执行完整材质逻辑。画面中的海水、反射、天空和大气也在 Image/Common 中完成，所以最终看起来像一个微型地理沙盘。

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Buffer A | buffer | `buffer_a.glsl` | mouse / keyboard | raw painted heightmap |
| Buffer B | buffer | `buffer_b.glsl` | 0:Buffer A | eroded height + packed erosion/ridge/tree/debug |
| Buffer C | buffer | `buffer_c.glsl` | - | detail noise |
| Image | image | `image.glsl` | 0:Buffer B<br>1:Buffer C<br>keyboard/mouse | final terrain, water, sky, brush overlay |
| Common | common | `common.glsl` | - | camera, pack/unpack, sky, material helpers |

### 核心函数与带注释代码

Buffer A 的核心不是渲染，而是维护可编辑高度数据。第一帧或 Backspace 会把地形重置为默认小山；鼠标按下时，源码用相机射线找到地图上的笔刷位置，再把 `GetBrushDelta()` 变成高度增量。Shift 只改变符号，因此同一支笔刷可以抬高或削低地形。

```glsl
float GetBrushDelta(vec2 mapPos, vec2 cursorPos, float brushSize)
{
    float d = length(mapPos - cursorPos);
    return smoothstep(brushSize, 0.0, d); // 中心强、边缘软的笔刷权重
}

if (iFrame == 0 || IsKeyDown(KEY_BACKSPACE)) {
    height = defaultMountain;            // 重置为默认地形
}

if (iMouse.z > 0.0) {
    float delta = GetBrushDelta(mapPos, cursorPos, brushSize);
    if (IsKeyDown(KEY_SHIFT)) delta *= -1.0;
    height += delta * brushStrength;     // 用户输入只改 raw heightmap
}
```

Buffer B 继承 `Advanced Terrain Erosion Filter` 的滤镜骨架，但输入不再是自动 fBM 山体，而是 Buffer A 的 raw painted heightmap。它先读 `texture(iChannel0, p).xyz`，用原始高度构造 `fadeTarget`，再调用 `ErosionFilter()` 把手绘地形解释成有沟壑、山脊和植被权重的自然地貌。

```glsl
vec4 Heightmap(vec2 p, bool erosion)
{
    vec3 n = texture(iChannel0, p).xyz;   // Buffer A: 用户画出来的原始高度
    float fadeTarget = clamp((n.x - DEFAULT_HEIGHT) / 0.15, -1.0, 1.0);

    vec4 h = ErosionFilter(p, n, fadeTarget, ..., ridgeMap, debug);
    float eroded = n.x + h.x + offset;    // 原始高度 + 侵蚀偏移

    float packed = pack4(vec4(
        clamp01(h.x / h.w * 0.5 + 0.5),
        clamp01(ridgeMap * 0.5 + 0.5),
        clamp01(trees * 0.5 + 0.5),
        clamp01(debug * 0.5 + 0.5)
    ));
    return vec4(eroded, 0.0, 0.0, packed);
}
```

Image pass 的模式和标准侵蚀滤镜相同：raymarch 阶段用 `mapHeight()` 快速找地表，命中后调用 `map()` 解包完整材质数据。它额外负责把鼠标笔刷半径叠到画面上，让工具状态可见。

```glsl
float mapHeight(vec2 uv)
{
    return GetChannel0(uv).x;             // 每一步 marching 只读取高度
}

vec4 map(vec2 uv, out float erosion,
         out float ridgemap, out float trees, out float debug)
{
    vec4 packed;
    vec3 terrain = GetChannel0Data(uv, packed);
    erosion = packed.x * 2.0 - 1.0;
    ridgemap = packed.y;
    trees = packed.z;
    debug = packed.w;
    return vec4(terrain.x, normal);
}
```

### 教学拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景。辅助关联：Shader 内应用、小游戏、GUI 与文字系统、多 Pass 管线、反馈 Buffer 与时间累积、高度场追踪：海面、地形与单值表面。难度 5，定位：进阶样本。

学习说明：

一个可鼠标绘制的实时侵蚀山地 shader。用户先用笔刷塑造高度场，缓冲区再通过堆叠沟壑式侵蚀滤镜生成山脊、排水沟、雪线和植被分布，最后用地形 raymarch、海水反射和大气光照渲染成孤岛山脉。

学习要点：
- 把“可编辑原始高度”和“侵蚀后高度”分成两个 buffer，方便交互和后处理解耦。
- raymarch 阶段先用简化高度函数求交，命中后再计算完整材质。
- 侵蚀滤镜可以只作为视觉滤镜存在，不一定要做昂贵的真实水流模拟。
- 在高度场里同时输出雪、树、岩石等权重，后续材质会更稳定。
- 鼠标绘制高度是数据源，侵蚀滤镜是解释层，最终渲染只是第三层；这条适合当交互式地形工具学习。
- `pack4` 之类的数据打包让一个 buffer 同时携带高度、ridge、树木和调试值，是后续材质稳定的关键。

练习方向：
- 第一阶段做 Buffer A 原始 heightmap。实现鼠标抬高、Shift 降低、Backspace 复位，并显示笔刷半径、强度和当前输入状态，确认交互数据源稳定。
- 第二阶段做 Buffer B 侵蚀解释层。读取原始高度，添加简化 gully/ridge 侵蚀滤镜，只输出侵蚀前高度、侵蚀后高度和高度差三种 debug view。
- 第三阶段打包材质通道。把 ridge、tree、snow、rock 权重打包进通道，分别做灰阶显示和组合材质预览，检查通道压缩后是否仍能支持稳定着色。
- 第四阶段实现地形求交。Image pass raymarch 时先用简化 `mapHeight` 找交点，命中后再解包完整材质数据，并输出命中步数与高度误差。
- 第五阶段做输入案例集。准备默认地形、手动画山峰、手动画峡谷和低洼盆地四种输入，对比侵蚀滤镜如何改变地貌边缘、排水线和材质权重。
- 第六阶段记录工具状态。保存可编辑高度、侵蚀参数、相机和输入回放，让前端预览可重现同一地形，而不是每次只看默认状态。
- 第七阶段做渲染层分解。分别关闭海水反射、雪线、树木、岩石、雾和大气光，只保留高度场白模，再逐层叠回最终孤岛山脉。这样能分清交互地形数据和最终风景包装。
- 第八阶段写迁移边界。迁移成工具时把“可编辑高度”“侵蚀解释层”“最终渲染层”拆开保存；MPL 2.0 和派生来源声明需要保留。前端分类应标注鼠标/键盘交互和状态保存需求。

前端展示建议：这是交互式地形编辑工具链样本，适合放在 heightmap、反馈 buffer、鼠标输入和侵蚀滤镜之后学习。展示时把 Buffer A 原始绘制高度、Buffer B 侵蚀解释层、Buffer C 细节纹理、Image 地形/海水/大气渲染分开展示；交互素材应覆盖笔刷抬高、Shift 降低、Backspace 重置、输入回放、默认地形、山峰、峡谷和盆地。调试通道可提供 raw height、eroded height、ridge、tree/snow/rock 权重、pack4 通道、mapHeight 命中和完整材质结果。

## 其他信息

### 可复用技巧

- 把“可编辑原始高度”和“侵蚀后高度”分成两个 buffer，方便交互和后处理解耦。
- raymarch 阶段先用简化高度函数求交，命中后再计算完整材质。
- 侵蚀滤镜可以只作为视觉滤镜存在，不一定要做昂贵的真实水流模拟。
- 在高度场里同时输出雪、树、岩石等权重，后续材质会更稳定。

### 局限

- 依赖鼠标和键盘交互，本地批量截图只能捕获默认山体。
- 源码包含 MPL 2.0、Fewes 地形渲染派生说明和多个外部技术来源提示，复用要保留声明。
- 这类数据更适合归入“可交互地形生成/侵蚀滤镜”，不能只按截图归为普通山景。

### 二次复查记录

这篇应当作为“交互式地形工具”的案例来读。Buffer A 存的是用户绘制的原始高度场，鼠标射线先与地形平面/区域求交，再由 `GetBrushDelta` 计算笔刷高度增量和坡度导数；按 Shift 可以反向削低，Backspace 可以复位。这里的重点不是山长什么样，而是它建立了一个可编辑的数据源：用户输入先改变高度数据，后续 pass 再解释这些数据。

Buffer B 把原始高度转换为更像自然山体的侵蚀结果。`ErosionFilter` 并不是昂贵的真实水流仿真，而是把噪声、沟壑方向、坡度、fade target 等视觉规则叠加到高度和 slope 上，同时输出侵蚀强度、ridge map、树木权重和调试信息。多个标量还被 pack 到一个通道里，供 Image pass 解包使用。这个设计很适合教学：视觉上有侵蚀沟和山脊，工程上成本仍可控。

Image pass 的求交策略也很重要。raymarch 阶段先调用便宜的 `mapHeight` 只取高度，命中后才调用完整 `map`，补算法线、材质、雪线、岩面、植被、侵蚀和树木信息。这样把“找表面”和“给表面上材质”分开，避免每一步 marching 都做完整材质逻辑。它的独特亮点是把可编辑高度场、侵蚀滤镜、数据打包和地形渲染串成了一个小工具链，适合放在手册的“程序化地形与交互编辑”章节。

### 质量审计记录

审计结论：这篇应归入 interactive terrain editing pipeline / erosion filter tool。它不是普通山景 shader；截图只是默认状态，核心是鼠标绘制高度、侵蚀滤镜、多层数据打包和地形渲染组成的工具链。

教学手册中建议按数据流讲：Buffer A 保存 raw painted heightmap，`GetBrushDelta` 根据鼠标射线与地图位置抬高/压低高度，Shift 反向、Backspace 复位；Buffer B 用 stacked faded gullies 的 `ErosionFilter` 把原始高度转成侵蚀高度、ridge、trees、debug 等数据，并通过 `pack4` 塞进输出通道；Image pass 用便宜 `mapHeight` 做 raymarch 求交，命中后才调用完整 `map` 解包材质、法线、雪线/岩面/植被/排水信息。这个案例很适合讲“交互编辑数据如何进入渲染”而不是只讲自然景观。

质量边界：源码包含 MPL 2.0 许可提示、Fewes 地形渲染派生说明和多个外部技术来源，复用要保留对应声明。前端应标为需要鼠标/键盘交互的工具型 shader，批量截图只能证明默认画面。
