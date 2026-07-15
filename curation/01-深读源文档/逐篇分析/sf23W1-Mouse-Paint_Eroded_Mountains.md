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

### 整体流程伪代码

```text
引用 公共逻辑::多频信号叠加
引用 公共逻辑::反馈状态生命周期
引用 公共逻辑::二维标量场差分法线与曲率

函数 fBufferA原始绘制状态(像素, 上一帧A, 键盘, 鼠标):
    [1] 状态 = f采样上一帧A(像素)
    如果 帧号<2 或 Backspace按下: 状态 = 默认高度0.45 + 中央软丘的高度与解析坡度
    如果 鼠标按下:
        鼠标射线与y=0.45平面相交得到笔刷中心
        笔刷 = f三次平滑圆形笔刷及其二维导数(像素地图坐标, 中心, 半径0.2)
        如果 Shift按下: 笔刷 = -笔刷
        状态.xyz += 笔刷 * 0.05 / iFrameRate；状态.x限制到0..1
    返回 状态

函数 fBufferB侵蚀解释(像素, 当前A, 键盘):
    原始高度坡度 = f采样当前A(地图UV)
    [2] 连续5层Phacelle沟壑:
        每层固定混合周围4×4格点的正余弦相位
        用当前坡向决定条纹方向，更新高度坡度、组合遮罩、ridge与下一层方向
        频率*=2；强度*=0.5
    若 Enter切换关闭侵蚀: 清零侵蚀增量
    由合并坡度、侵蚀遮蔽和额外解析噪声生成树权重
    输出 = (侵蚀后高度, 0, 0, f把侵蚀/ridge/树/debug量化打包到一个float)

函数 fBufferC细节(像素):
    如果 像素在边长min(宽,高,1080)的正方形外: 不写结果
    [3] 叠加8层解析梯度噪声，频率每层×2、振幅每层×0.95
    返回 (值, 两轴导数, 1)

函数 f地形追踪(射线, 当前B):
    与包围盒求近远交点；步数固定为48*质量2=96
    [4] 循环96次:
        高度差 = 射线点.y - f只采样B高度(映射到正方形缓存)
        更新掠射遮蔽比s_t
        若在地形下: 步幅倍率减半并回退；否则按高度差前进
        首样本入地时可判为盒侧壁材质
    另与半尺寸(0.5,0.46,0.5)水盒求交，若水更近则改为水材质
    返回 命中距离、材质、s_t

函数 fImage着色(像素, 当前B, 当前C):
    主命中 = f地形追踪(相机射线, 当前B)
    如果 命中:
        [5] 用B的4个未过滤纹素分别解包后插值4组属性，并以2个邻高构造法线
        用C细节、侵蚀、ridge、树、高度和材质生成地面/断层/水色
        阴影 = f再执行一次96步地形追踪(太阳方向)
        反射 = f再执行一次96步追踪得到s_t，只衰减天空反射
        [6] 组合BRDF、阴影、反射与鼠标笔刷圈
    否则输出天空
    [7] 沿相机盒内区间固定积分16步Rayleigh/Mie雾，随后ACES与gamma
    尝试从未绑定的iChannel2读取dither并输出
```

### 逻辑梳理

1. Buffer A 是唯一跨帧可编辑状态：前两帧或 Backspace 初始化中央软丘，之后复制上一帧；鼠标每帧按 `0.05/iFrameRate` 抬高，Shift 反向削低。
2. A 的 RGB 不是颜色，而是原始高度和两轴解析坡度；源码还为每个像素计算一次当前像素射线 `rd`，但后续只使用鼠标射线 `mrd`，前者是死变量成本。
3. Buffer B 当前帧读取 A 与键盘，不自反馈；5 层侵蚀每层做一次 4×4 Phacelle 邻域混合，并输出侵蚀后高度及打包的侵蚀、ridge、树、debug。
4. Buffer C 在最大 1080 的方形工作区内生成 8 层值/导数细节；B/C 工作区外直接 `return`，Image 通过 UV 缩放只采样工作区。
5. Image 先与地形盒求交，再固定执行 96 次高度采样并用穿面回退细化；水是另一个半尺寸 `(0.5,0.46,0.5)` 的盒交，不是波浪几何。
6. 命中后才用 6 次 B 读取构造完整属性和前向差分法线，再结合 C、排水、树、雪、沙、断层或水材质着色。
7. 阴影和反射各再次执行固定 96 次追踪；反射不渲染二次命中颜色，只用 `s_t` 衰减天空。随后固定 16 步大气积分、tone map、gamma 和 dithering。
8. `shader.json` 的 Image 只绑定 B 为通道 0、C 为通道 1，没有通道 2；末尾 `iChannelResolution[2]` 与 `texture(iChannel2,...)` 因而是未满足的通道协议，结果依赖宿主对未绑定采样器的处理。

### 关键算法

**1. 高度与坡度一起反馈的笔刷状态。** 参见[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)。A 从上一帧自身读取 RGBA，重置写 `DEFAULT_HEIGHT` 和中央半径 0.35、强度 0.1 的笔刷；交互笔刷半径 0.2，`GetBrushDelta()` 返回三次平滑高度及其解析导数。只钳制 R 高度，GB 坡度继续累加。更新量除以 `iFrameRate` 而非乘 `iTimeDelta`，帧率不可用或极低时需防除零。

**2. 五层 Phacelle 侵蚀滤镜。** 每个 octave 的 `PhacelleNoise()` 固定访问 16 个邻格，以高斯权重混合 cosine/sine 相位，并返回波值及方向导数；5 层合计 80 个邻格贡献。侵蚀初始垂直强度是 `0.22*0.15`，每层乘 0.5，频率乘 2；前层坡度改变后层沟向，组合遮罩控制脊/沟圆钝。它是单次解析滤镜，不是跨帧水流模拟。

**3. 细节纹理的八层信号。** 参见[多频信号叠加](../公共逻辑/多频信号叠加.md)。C 从频率 2、振幅 0.5 开始，8 层频率翻倍但振幅只乘 0.95，因此保留大量高频能量；输出 xyz 是累计值与各单层输入坐标下的导数和。源码没有把 yz 再乘当前频率做链式缩放，所以它们不是总场相对 UV 的严格解析导数，而是供 breakup 和水法线使用的艺术信号。它不改变 B 的地形轮廓；删除 C 后山体沟壑仍在，但雪/土色变化和水面细碎法线消失。

**4. 固定预算的穿面回退追踪。** 主循环次数是 `int(48*2)=96`，没有命中阈值早停；在地表上方按 `abs(altitude)+min(0.01,0.01*abs(altitude))` 前进，进入地下后把 `stepScale` 减半并回退上一段，逐渐夹逼表面。盒远端或首样本侧壁可判未命中/断层，循环后再让水盒覆盖更远地形。固定次数保证成本但浪费已收敛像素，也不能表达洞穴。

**5. 打包属性的正确过滤顺序。** 参见[二维标量场差分法线与曲率](../公共逻辑/二维标量场差分法线与曲率.md)。`GetChannel0Data()` 对 4 个 B 纹素分别 `unpack4()` 后再双线性插值，避免直接插值 bit-cast 浮点包；高度另以两个正轴邻居做前向差分，总计 6 次 B 读取。打包值每项只有 8 bit。Enter 关闭侵蚀时源码把 `h=0`，随后仍计算 `h.x/h.w` 和树遮蔽，存在 `0/0` 传播边界，不能把该开关视为完全稳健的替换路径。

**6. 二次追踪与材质。** 主命中之外，阴影固定再跑 96 步，反射函数也固定跑 96 步并只返回 `SkyColor*(1-exp(-s_t*10*smoothness²))`。地面 `smoothness=0` 时该反射严格归零，但追踪仍执行；按材质在调用前跳过光滑度为 0 的反射 march，应保持地面默认像素结果并节省最多 96 次高度采样。水面光滑度 0.95 时则需要这条地形遮蔽近似。

**7. 固定 16 步大气与未绑定 dither。** 相机盒内区间均分 16 段，累计 Rayleigh/Mie 光学深度和散射，没有透射率阈值早停。之后做 ACES、gamma。源码最后取 `iChannelResolution[2]` 并采 `iChannel2`，但 JSON 未声明该输入；若宿主返回零分辨率，`mod/0` 还会产生未定义坐标。可靠移植应显式绑定噪声纹理或删掉这次 dither，后者不改变地形、材质和雾的主体结果。

### 难点效果怎样形成

- **手绘输入仍能像自然山体。** A 保存可编辑大形和坡度，B 把坡向送入 5 层沟壑方向递推。固定 B 输出原始 A 高度会保留用户笔迹，但山脊、排水沟与细支流会明显消失。
- **一个浮点通道携带四类材质信号。** 侵蚀、ridge、树、debug 各量化为 8 bit 后 bit-cast，Image 必须先逐纹素解包再插值。直接线性采样 W 再解包会产生无意义位模式和跳变材质。
- **找表面与算材质分离。** 96 步追踪每步只采高度，完整解包、法线和 C 细节只在最终命中执行。若在每步调用完整 `map()`，每条射线会把 1 次读取膨胀为至少 6 次 B 读取。
- **孤岛边界与海水。** 地形盒提供垂直断层，水盒可在地形前覆盖，B 高度、ridge 排水、C 细节再生成沙岸、泡沫和水面扰动。把水盒删除后侵蚀岛仍完整，但海岸尺度和反射层消失。
- **成本中的可验证删层。** 删除 A 中未使用的当前像素 `rd` 计算不改变输出；地面材质跳过零 smoothness 的反射 march 也保持其反射贡献为零。相反，删除阴影 march 会直接抬亮山谷和背光坡，属于明显视觉降级。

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

### 原有教学拆解（归档）

#### Pass 与数据流

这是一个交互式高度场系统，而不是单纯的 raymarch 风景。Buffer A 存原始鼠标绘制高度：`GetBrushDelta` 根据鼠标射线和地形交点计算笔刷，拖拽抬高，按 Shift 反向降低，并支持 Backspace 复位。Buffer B 在原始高度上叠加 `ErosionFilter`，把山体转换成带沟壑、脊线和植被权重的侵蚀地形。Buffer C 生成细节纹理，Common 放相机、天空、PBR 着色、pack/unpack 等共用函数。

Image pass 渲染时先用较便宜的 `mapHeight` 做地形求交，命中后才调用完整的 `map` 取材质、法线和植被/雪线信息。这样既保留了侵蚀地形的细节，又避免每一步 raymarch 都执行完整材质逻辑。画面中的海水、反射、天空和大气也在 Image/Common 中完成，所以最终看起来像一个微型地理沙盘。

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Buffer A | buffer | `buffer_a.glsl` | mouse / keyboard | raw painted heightmap |
| Buffer B | buffer | `buffer_b.glsl` | 0:Buffer A | eroded height + packed erosion/ridge/tree/debug |
| Buffer C | buffer | `buffer_c.glsl` | - | detail noise |
| Image | image | `image.glsl` | 0:Buffer B<br>1:Buffer C<br>keyboard/mouse | final terrain, water, sky, brush overlay |
| Common | common | `common.glsl` | - | camera, pack/unpack, sky, material helpers |

#### 核心函数与带注释代码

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

#### 教学拆解与改写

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
