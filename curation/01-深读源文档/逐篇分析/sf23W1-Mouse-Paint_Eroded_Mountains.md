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

输入
    当前像素：二维位置，像素空间
    屏幕尺寸、帧号、帧率、时间：标量/尺寸；帧率参与笔刷增量除法
    鼠标、键盘：交互输入；Shift削低、Enter切换侵蚀、Backspace重置
    Buffer A上一帧：反馈采样器；RGB=原始高度与两轴坡度
    运行条件：RAYMARCH_QUALITY=2，主追踪/阴影/反射各固定96步，大气固定16步
输出
    Buffer A当前帧：RGBA状态；R=原始高度，GB=解析坡度
    Buffer B当前帧：R=侵蚀后高度，A=量化打包的侵蚀/ridge/树/debug
    Buffer C当前帧：RGB=八层细节值与两轴艺术导数，A=1
    最终颜色：RGBA，显示空间；末尾抖动依赖未绑定iChannel2
核心数据
    绘制状态：跨帧状态，由Buffer A读上一帧并写当前帧
    地图工作区：正方形纹理空间，边长=min(屏宽, 屏高, 1080)
    地形高度差：带符号竖直高度差，世界单位；不是严格SDF
    地形命中：沿射线距离+材质标识+掠射遮蔽比；负距离表示未命中
    地形属性：侵蚀、ridge、树和debug，各量化为8 bit后打包进一个float
    水面命中：解析水盒交点；水面是水平盒边界，不是波浪高度场或真实位移

Pass/模块依赖
    Buffer A当前帧：读取Buffer A上一帧+键盘/鼠标 -> 更新绘制状态
    Buffer B当前帧：读取Buffer A当前帧+键盘 -> 侵蚀高度与打包属性
    Buffer C当前帧：无Buffer输入 -> 程序细节纹理
    Image当前帧：读取Buffer B当前帧和Buffer C当前帧 -> 追踪、着色、大气与显示

函数 f更新可绘制高度状态(
    当前像素: 二维位置<地图纹理空间>,
    绘制状态_上一帧,
    鼠标与键盘,
    帧号与帧率
) -> 绘制状态_当前帧
    [1] 先复制上一帧RGBA；前两帧或Backspace按下时改为高度0.45和中央软丘的高度/解析坡度
    如果鼠标按下：
        用鼠标射线与y=0.45平面交点确定笔刷中心
        计算半径0.2的三次平滑笔刷及二维导数，Shift按下时反号
        RGB += 笔刷 * 0.05 / 帧率，只把R高度钳制到0..1
    返回当前状态；帧率为0或极低时源码没有除零保护

函数 f把绘制状态解释为侵蚀地形(
    地图坐标: 二维位置<纹理空间>,
    绘制状态_当前帧,
    Enter状态
) -> Buffer B像素
    原始高度坡度 = 从Buffer A当前帧采样RGB
    [2] 连续5层Phacelle沟壑：每层混合4x4邻格相位，并用当前坡向更新高度、坡度、遮罩与ridge；频率乘2，强度乘0.5
    如果Enter关闭侵蚀：把侵蚀增量清零并把ridge设为1
    由合并坡度、侵蚀比例和额外噪声生成树权重
    把侵蚀/ridge/树/debug各量化为8 bit后打包到A，返回(侵蚀后高度, 0, 0, 打包值)
    关闭侵蚀后仍计算h.x/h.w，可能产生0/0并污染树权重或打包结果

函数 f生成高频材质细节(
    地图坐标: 二维位置<纹理空间>
) -> 细节: RGBA
    [3] 累加8层解析噪声，频率每层乘2、振幅每层乘0.95
    返回(累计值, 两轴单层导数之和, 1)；GB没有按各层频率做完整链式缩放

函数 f用穿面回退追踪高度场(
    射线起点: 三维位置<世界空间>,
    射线方向: 单位方向<世界空间>,
    Buffer B当前帧
) -> 地形命中
    求射线与地形盒的近远交点
    [4] 固定循环96次，不因接近表面而提前停止：
        高度差 = 当前点.y - f从BufferB读取侵蚀高度(当前点.xz映射到地图工作区)
        用高度差/行程更新掠射遮蔽比
        如果穿到地表下：步幅倍率减半并回退上一段；否则按abs(高度差)+小偏移前进
        如果首样本已在地表下：可返回盒侧壁材质；低于平底则返回未命中
    如果解析水盒交点比地形近：改写为水材质命中
    超过地形盒远端则返回未命中，否则返回当前距离、材质和掠射遮蔽比

函数 f读取过滤后的打包地形属性(
    地图坐标: 二维位置<纹理空间>,
    Buffer B当前帧
) -> 高度法线与地形属性
    [5] 读取相邻4个未过滤texel，分别解包A后再双线性插值四项属性
    再读取正x、正y两个邻点高度，以前向差分构造世界空间法线
    返回高度、单位法线、侵蚀、ridge、树和debug；总计6次Buffer B读取

顶层流程
    Buffer A当前帧 = f更新可绘制高度状态(当前像素, Buffer A上一帧, 鼠标与键盘, 帧号与帧率)
    Buffer B当前帧 = f把绘制状态解释为侵蚀地形(地图坐标, Buffer A当前帧, Enter状态)
    如果当前像素在地图工作区内：Buffer C当前帧 = f生成高频材质细节(地图坐标)
    Image建立相机射线和鼠标射线，并由鼠标射线求笔刷世界位置
    主命中 = f用穿面回退追踪高度场(相机射线, Buffer B当前帧)
    如果主命中有效：
        高度法线与属性 = f读取过滤后的打包地形属性(命中点.xz, Buffer B当前帧)
        材质颜色与光滑度 = f按材质高度侵蚀ridge树和BufferC细节着色(主命中, 高度法线与属性)
        阴影命中 = f用穿面回退追踪高度场(太阳射线, Buffer B当前帧)
        反射命中 = f用穿面回退追踪高度场(反射射线, Buffer B当前帧)
        [6] 表面颜色 = f合成BRDF阴影天空反射和鼠标笔刷圈(材质颜色, 光滑度, 阴影命中, 反射命中.掠射遮蔽比)
        反射只用二次追踪的遮蔽比衰减天空色，不着色二次命中，也不是屏幕空间反射
    否则：表面颜色 = f生成程序天空(相机射线)
    [7] 在相机射线与地形盒区间内固定积分16步Rayleigh/Mie散射，再执行ACES和gamma
    从通道2分辨率计算平铺坐标并采样iChannel2作抖动；shader.json未绑定该通道，结果依赖宿主未绑定采样器行为
    输出最终颜色
```

### 逻辑梳理

一句话心智模型：先把鼠标笔刷保存成跨帧高度状态，再把它单帧解释成侵蚀地形和材质细节，最后用固定预算高度场追踪完成地表、水面、光照与大气。

1. **维护可编辑高度状态。** Buffer A 从上一帧取得R高度与GB解析坡度，前两帧或Backspace重建中央软丘，鼠标按住时以`0.05/iFrameRate`逐帧抬高，Shift则削低。当前绘制状态交给Buffer B；只钳制高度而不钳制坡度，且帧率除法没有零值保护。
2. **把笔刷状态解释成侵蚀。** Buffer B 已拿到当前高度和坡度，五层Phacelle滤镜每层访问4x4邻格，用已有坡向引导更细沟壑，最终产出侵蚀后高度、ridge和树权重。四项属性各量化为8 bit后打包进A通道供Image读取；这是一帧内的解析滤镜，不是跨帧水流模拟。
3. **保留侵蚀关闭缺陷。** Enter关闭侵蚀时，源码把侵蚀向量`h`清零并把ridge设为1，但后续仍计算`h.x/h.w`和树遮蔽。结果可能出现`0/0`传播，因此该开关的Buffer B输出不能当作严格稳定的原始高度旁路。
4. **生成独立材质细节。** Buffer C 在最大1080边长的方形工作区内叠加八层噪声，输出值和两轴艺术导数；工作区外直接返回。Image通过UV缩放只查询有效区域，这张纹理改变雪、土色和水法线等表面细节，不改变Buffer B中的地形轮廓。
5. **固定预算寻找地形或水盒。** Image射线先裁到地形盒，再无条件执行96次竖直高度差采样：在表面上方前进，穿面后减半步幅并回退。它产出近似地形交点而非严格SDF命中；随后解析测试半尺寸`(0.5,0.46,0.5)`水盒，较近时改为水平水材质，所以水没有波浪几何位移。
6. **只在命中后恢复完整属性。** 主命中点已知后，Image读取四个原始Buffer B texel，先分别解包再插值属性，并加两个邻高构造前向差分法线。高度、侵蚀、ridge、树、debug和Buffer C细节共同产出地面、断层或水材质；昂贵的六次完整读取不会进入96步主循环。
7. **追加阴影、反射和大气。** 材质已确定后，太阳阴影和反射方向各再执行固定96步追踪；反射只用` s_t `衰减天空色，不返回二次命中颜色，也不是屏幕空间反射，地面光滑度为0时仍白付这次追踪。随后16步Rayleigh/Mie积分、ACES与gamma生成显示颜色，成本由三次96步追踪和固定大气预算主导。
8. **暴露未满足的输出资源。** Image本应在显示颜色上加纹理抖动，但`shader.json`只把Buffer B/C绑定到通道0/1，通道2及其分辨率均缺失。最终采样坐标可能包含除零，输出取决于宿主处理；删除这次抖动不影响地形、材质、反射和雾的主体因果链。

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
