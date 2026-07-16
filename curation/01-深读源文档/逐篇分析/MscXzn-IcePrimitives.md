# IcePrimitives

```yaml
id: MscXzn
name: IcePrimitives
author: Bers
source_url: https://www.shadertoy.com/view/MscXzn
local_folder: assets/love-top-1000/000224-MscXzn-IcePrimitives
render_sample: artifacts/render-samples/MscXzn-IcePrimitives.png
deep_status: reviewed_visual_and_code
```

## 简介

一个可调参数的 SDF 冰材质基元展示。它把多种 raymarched primitives 组合在同一场景里，通过内部 sphere tracing、折射出口追踪、反射、三平面噪声法线和 slider UI 演示半透明冰块的近似渲染。

## 视觉理解

截图是一个冰材质基元展示台：地面是交叉纹理，场景里有冰球、冰块、圆环、三棱柱、圆柱、挖孔盒子和扭曲环。每个物体都有半透明、粗糙法线和折射，右上还有四个可调 slider UI。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::反馈状态生命周期
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::无UV表面的三向纹理投影与差分凹凸
引用 公共逻辑::符号翻转的SDF介质内部出射追踪
引用 公共逻辑::透明介质的Fresnel全反射与Beer吸收
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    鼠标位置：二维位置，像素空间；源码不检查按下状态
    历史滑杆纹理：采样器，Buffer A 上一帧，线性 clamp；像素 (0,0) 保存四个 0..1 参数
    噪声纹理：采样器，iChannel0，重复 mipmap，用于三向粗糙法线
    地面纹理：采样器，iChannel1，重复 mipmap，用于解析地面材质

输出
    Buffer A 当前帧：RGBA，像素 (0,0)=滑杆状态，其余像素=滑杆透明覆盖层
    最终颜色：RGBA，冰场景经暗角、伽马和当前帧 UI 合成

核心数据
    滑杆状态：状态，Buffer A 跨帧读写，依次控制粗糙度/等值面偏移/冰色或调试视图/折射率
    观察射线：记录，世界空间原点与单位方向
    冰场距离：带符号的距离估计，世界单位；多个基元组合后统一减等值面偏移，不保证所有组合处为严格 SDF
    外部命中：记录，包含距离、世界法线、材质标识与材质坐标；源码 miss 判断存在错误
    内部出口：记录，从冰内翻转距离符号得到，距离同时作为内部旅行长度
    反射与折射颜色：线性 RGB，来自便宜的解析地面/固定距离天空路径

顶层流程
    Pass 依赖 = Buffer A 读取自身上一帧并写状态/UI；Image 读取当前帧 Buffer A、噪声纹理和地面纹理
    [1] 滑杆状态 = f从上一帧像素零恢复并按鼠标更新四参数(历史滑杆纹理, 鼠标位置, 默认=(0.25,0.22,0,0.31))
    Buffer A 当前帧[当前像素] = 当前像素接近(0,0) ? 滑杆状态 : f绘制右上四滑杆覆盖层(当前像素,滑杆状态,鼠标位置)

    Image 滑杆状态 = texture(Buffer A 当前帧, (0,0))
    粗糙度 = 4*滑杆状态.x；等值面偏移 = 0.005+0.1*滑杆状态.y
    冰色调试参数 = 滑杆状态.z；折射率 = 1+滑杆状态.w
    滑杆覆盖层 = 当前像素非状态像素 ? texture(Buffer A 当前帧,当前像素/屏幕尺寸) : 透明黑
    观察射线 = f建立绕冰基元展台旋转的相机射线(当前像素, 屏幕尺寸, 鼠标位置, 时间)
    [2] 外部命中 = f在冰距离估计与便宜环境间选前方记录(观察射线, 等值面偏移)

    如果 外部命中.材质标识 == 冰 且 外部命中.距离 < 50:
        入口点 = 观察射线.原点 + 外部命中.距离 * 观察射线.方向
        [3] 粗糙法线 = f由三频三向纹理差分扰动冰法线(噪声纹理, 入口点, 外部命中.法线, 粗糙度)
        反射方向 = reflect(观察射线.方向, 粗糙法线)
        入冰方向 = refract(观察射线.方向, 粗糙法线, 1/折射率)
        反射命中 = f解析求交地面或固定距离天空(入口点, 反射方向)
        [4] 内部出口 = f翻转冰场符号寻找出口(入口点, 入冰方向, 起步0.01, 最多50步, 阈值0.001, 远界10)
        出口点 = 入口点 + 内部出口.距离 * 入冰方向
        [5] 出水方向 = refract(入冰方向, -内部出口.法线, 折射率)
        如果 length(出水方向) <= 0.95: 出水方向 = reflect(入冰方向, -内部出口.法线)
        折射命中 = f解析求交地面或固定距离天空(出口点, 出水方向)
        折射命中.材质标识 = 地面  // 即使原先选中天空，源码也强制按地面纹理着色

        如果 冰色调试参数 > 0.8:
            按 >0.95/>0.90/>0.85/>0.80 顺序输出出水方向/出口材质坐标/内部距离/反射权重
        否则:
            折射色 = f用材质和六步软阴影着色便宜命中(折射命中, 地面纹理)
            内部色 = f按冰色参数选择固定介质颜色(冰色调试参数)
            反射色 = f用材质和六步软阴影着色便宜命中(反射命中, 地面纹理)
            [6] 场景色 = f按内部旅行长度和近似反射权重混合冰色(折射色, 内部色, 反射色, 内部出口.距离, 粗糙法线)
    否则:
        场景色 = f用材质和六步软阴影着色便宜命中(外部命中, 地面纹理)
        // 源码仍把两份只部分初始化的 ice trace 传给材质函数，最终虽返回场景色，但存在未定义读取

    场景色 = pow(f应用镜头暗角(场景色,当前像素,屏幕尺寸),0.4545)
    最终颜色 = mix((场景色,1), 滑杆覆盖层, 滑杆覆盖层.A)

关键子过程
    函数 f在冰距离估计与便宜环境间选前方记录(
        观察射线: 世界空间射线,
        等值面偏移: 距离<世界单位>
    ) -> 外部命中<距离/法线/材质标识/材质坐标>
        外部冰追踪从0.1开始，最多50步，按冰场值推进，以 abs(场值)<0.0001 或累计距离>10 停止
        无论是否命中都在停止点做6次场查询求法线，再与解析地面或50距离天空选较近者
        源码用“末次场值<10”而非“累计距离<=10”判定有效，远射线可能留下大于10的伪冰命中

    函数 f由三频三向纹理差分扰动冰法线(
        噪声纹理: 三维投影采样器,
        入口点: 三维位置<世界空间>,
        几何法线: 单位方向<世界空间>,
        粗糙度: 标量
    ) -> 粗糙法线<单位方向，世界空间>
        每个噪声值按法线绝对分量混合 YZ/XZ/XY 三个投影，并叠加3个频率
        在中心及正 X/Y/Z 偏移共求4个噪声值，固定36次纹理采样
        梯度未投影到切平面，粗糙度同时放大坐标与扰动，过大时方向会明显偏斜
```

### 逻辑梳理

一句话心智模型：先用滑杆控制一组冰基元的等值面和表面粗糙度，再从外表面折射进冰、翻转距离找出口，最后用旅行长度和便宜环境路径混合出近似冰色。

1. **用单像素维持四个滑杆。** Buffer A 拿到自身上一帧，像素 `(0,0)` 恢复粗糙度、等值面偏移、冰色/调试和折射率参数，其余像素绘制透明 UI。当前帧状态与覆盖层直接供后续 Image 使用，因此交互同帧可见；读取依赖线性 clamp 到边缘，且不检查鼠标按下状态，只要记录位置落入区域就会改值。
2. **从距离估计与环境中选前景。** Image 已把滑杆映射到物理参数，并建立世界观察射线；外部追踪最多查询冰场 50 次、再做 6 次法线查询，同时解析地面与固定 50 距离天空。产出最近命中记录，决定是否进入透明分支；组合冰场不应表述为严格 SDF，而且错误的末次场值 miss 判断可能让越过 10 单位的伪命中胜过天空。
3. **用三向纹理打碎入口法线。** 冰入口点和几何法线已经得到，噪声纹理从三个轴向投影混合三个频率，并在四个位置差分出梯度。产出的粗糙法线同时决定反射和入冰方向，带来无 UV 的颗粒折射；固定成本是 36 次纹理采样，且未投影到切平面的强扰动可能偏离合理表面方向。
4. **分出便宜反射与内部路径。** 粗糙法线提供两条方向：反射只解析求交地面或天空，不再追踪其他冰块；折射则从入口内侧开始，把冰场符号翻转并最多前进 50 次找出口。产出反射命中、出口法线和内部旅行长度，供下一步继续；便宜反射降低成本，但缺少冰块之间的反射和遮挡。
5. **从出口折射并处理近似全反射。** 内部出口记录已经具备，代码用反法线和冰到空气折射率计算出水方向，长度不超过 0.95 就改用反射。产出的方向再次只查询地面或天空；该阈值比 GLSL 零向量判定宽，而且随后把天空材质也强制改成地面，因此环境着色协议带有明确的摄影式偏差。
6. **按厚度与反射权重合成冰。** 折射、内部和反射三份颜色已经准备，内部距离控制未 clamp 的插值与额外加亮，近似反射权重只用 `0.5*(1-|d·n|)`。产出的常规冰色再经过暗角和伽马；厚物体可能超出插值范围，模型也没有标准 Fresnel `R0` 或能量守恒，最坏还需124次冰场查询及36次噪声采样。
7. **保留调试视图和未定义边界。** 冰色滑杆高于 0.8 时，前一步结果会被反射权重、旅行长度、出口坐标或出水方向覆盖，随后与当前帧滑杆 UI 合成最终画面。非冰分支虽然最终返回便宜环境色，却仍让材质函数读取两份未完整初始化的 trace；冰分支还用原观察方向计算一个地面着色点，这些都是跨驱动可移植性风险，而不是应被教学改写修正的行为。

### 关键算法

**1. 滑杆反馈的读写时序。** 复用[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)，但状态只有 Buffer A 的像素 `(0,0)`。`SLIDER_init()` 从自身 channel 0 读取上一帧该像素，长度近零时保留默认值；当前帧鼠标更新后，Buffer A 立即写回状态和覆盖层。Image 在后续 Pass 读取的是当前帧 Buffer A，所以参数与 UI 同帧生效。Buffer A 的线性采样与 `vec2(0)` 依赖 clamp 到边缘像素，是紧凑但不如 `texelFetch` 明确的协议；滑杆更新也没有检查 `iMouse.z`，只要记录的鼠标坐标落在区域内就会重设参数。

**2. 外部 SDF 步进。** 复用[SDF 光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)。`sphereTracing(o,d,0.1,0.0001,false)` 最多 50 轮，按 `map(p).d` 推进，以 `abs(dist)<eps` 或 `t>10` 停止；命中点法线固定再做 6 次 `map`。`map` 把十类基元并集后减 `ISOVALUE`，因此滑杆增大时所有等值面一起外扩。实现里返回前用 `(dist<tmax)` 判断 miss，而不是比较 `t`，且 `TRACE_geometry` 无论是否命中都计算法线并创建 ice 记录；远离几何的射线可能把 `t>10` 的记录和 50 距离天空错误比较，这是明确的 miss 判定边界。

**3. 三频三向粗糙法线。** 关联[无 UV 表面的三向纹理投影与差分凹凸](../公共逻辑/无UV表面的三向纹理投影与差分凹凸.md)。本例每次 `triplanarSampling` 按 `abs(n)` 混合 YZ/XZ/XY 三个投影，即 3 次 channel 0 纹理采样；`triplanarNoise` 连续取 3 个旋转、放大的 octave，即 9 次；`normalMap` 在中心和正 X/Y/Z 偏移共调用 4 次噪声，总计固定 36 次纹理采样。它返回归一化三维梯度，再以 `ROUGHNESS/10` 加到几何法线，并未像公共骨架那样投影到切平面；粗糙度增大还同时缩放采样坐标和扰动幅度，容易产生过强方向偏移。

**4. 内部负距离出口追踪。** 复用[符号翻转的 SDF 介质内部出射追踪](../公共逻辑/符号翻转的SDF介质内部出射追踪.md)。`sphereTracing(..., true)` 将每次 `map(p).d` 乘 `-1`，从入口内侧以 `tmin=0.01`、`eps=0.001`、最多 50 轮、`t>10` 停止，出口法线再花 6 次 `map`。内部路径长度直接成为 `rayLen`。反射路径没有 SDF 查询，避免再次命中其他冰块，但也因此缺少冰块之间的反射与遮挡。

**5. 出口折射与近似 TIR。** 对应[透明介质的 Fresnel、全反射与 Beer 吸收](../公共逻辑/透明介质的Fresnel全反射与Beer吸收.md)的方向与 TIR 部分。入口使用 `refract(dir,n,1/IOR)`，出口使用 `refract(refractDir,-exitNormal,IOR)`。GLSL 全内反射会返回零向量，代码却用 `length<=0.95` 的宽阈值统一回退到 `reflect`，会把一部分仍非零但较短的异常方向也当成 TIR。出口后的 `TRACE_cheap` 先选地面或天空，随后 `renderIce()` 无条件把 `matID` 改成 `FLOOR`，所以天空方向也按地面纹理着色；这是当前画面风格的一部分，也是材质协议边界。

**6. 厚度、内部色与反射混合。** `ICE_COLOR` 在 `[0,0.8]` 才作为白、灰、蓝、绿、红的内部色参数；大于 `0.8/0.85/0.90/0.95` 的有序分支分别提前输出反射权重、内部距离、出口 `matUVW`、出射方向。常规区间中，内部旅行距离 `fTrav` 控制 `mix(cTerrain,cIceInner,0.3*fTrav+0.2*sqrt(3*fTrav))`，随后再加 `0.3*fTrav`；该权重未 clamp，厚物体可超过线性插值范围。反射权重只是 `0.5*(1-|d·n|)`，没有 IOR 的 `R0`。冰路径的 `map()` 最坏成本为外部 50+法线6、内部50+法线6、透射地面阴影6、反射地面阴影6，共 124 次；粗糙法线另有固定 36 次噪声纹理采样，地面纹理最多采 2 次。

`ptReflect` 在 `renderIce()` 内计算后未使用，`triplanarNoise` 的 `fTotal` 是死变量。未命中冰时只初始化了 `iceData.translucentTraceData.rayLen`，却仍调用另外两份未初始化 trace 的 `MAT_apply`，虽然最终返回 `cTerrain`，这些未定义读取仍是可移植性风险。冰分支中 `ptGeometry = ptRefract + rayLen*dir` 还使用原始观察方向而非 `exitTraceData.rayDir`，会让地面材质与阴影起点偏离真实出射路径。

### 难点效果怎样形成

冰的轮廓由严格几何层建立，表面粗粝感却只改法线：`ISOVALUE` 外扩真正影响 silhouette 和厚度，三向噪声只改变入口反射/折射方向。之后内部负距离给出出口与旅行长度，白/灰/彩色内部材质模拟浑浊，近似菲涅耳再混合反射。把这些层分开看，才能避免把噪声法线误当成凹凸几何或把加亮项误当成物理散射。

场景可读性还依赖解析地面和棋盘纹理。折射本身只改变射线方向；有高频地面格纹后，方向变化才显成弯曲。固定 6 步 `RAYMARCH_DFSS` 给接触区域压暗，但首轮 `t=0` 导致 `dist/t` 为无穷，第一样本不会收紧 aperture，实际有效约为后 5 轮。

可验证删层：删除 `normalDelta = normalMap(...) * ROUGHNESS/10` 并令 `iceSurfaceNormal=iceSurface.normal`，所有 SDF 基元轮廓、入口/出口位置、内部旅行距离、地面折射、近似反射和滑杆 UI 都保留；表面的小尺度闪烁、粗糙折射和方向破碎消失，画面变成光滑玻璃状冰。若再跳过 `TRACE_translucentDensity`，外轮廓和入口反射仍在，但出口法线、厚度色、内部浑浊与背后地面折射全部消失。

这个案例不是物理冰：内部色允许负通道，旅行距离直接加亮，反射权重不是标准 Fresnel，出口材质还被强制设成地面。它的教学价值是完整展示 entry、internal march、exit normal、second refract/TIR 的接线与成本，而不是作为能量守恒材质模型。

## 其他信息

### 可复用技巧

- 对透明 SDF 物体，命中外表面后还需要向内部继续 march 找出口。
- 折射、反射和内部旅行距离混合，是冰材质可信度的关键。
- slider buffer 很适合材质实验，能直接调 roughness、厚度、色彩和折射率。
- 三平面噪声法线可以让冰表面粗糙而不需要 UV。

### 局限

- 源码标注 Creative Commons Non-commercial (NC) license。
- 作者也说明散射/消光是粗略近似，不是严格物理模型。
- UI slider 状态会影响外观，本地截图只是默认参数。

### Pass 与数据流

这篇是“透明 SDF 出口追踪”的锚点案例。它不像 `DragonBall` 那类一次 cubemap 折射，也不是完整路径追踪，而是把普通 SDF 表面命中继续扩展成一条介质内路径：先从外部 hit 冰表面，再折射进入物体内部，用同一个 SDF 反向解释距离找出射面，最后从出口折射/反射去采样地面或天空。

| Pass | 输入 | 输出 | 教学作用 |
|---|---|---|---|
| Buffer A | `iChannel0 = Buffer A` 自反馈、`iMouse` | `iChannel2` 里的 slider 状态和右上 UI | 在像素 `(0,0)` 保存四个交互参数：粗糙法线、等值面厚度、冰色/调试、折射率。 |
| Image | `iChannel0` 噪声纹理、`iChannel1` 地面纹理、`iChannel2` Buffer A | 最终冰基元展示 | 读取 slider，raymarch 多个 SDF 基元，命中外层冰后执行反射、入射折射、内部出口追踪、二次折射和近似吸收/散射合成。 |

Image pass 的数据流可以按 6 步读：

1. `processSliders()` 从 Buffer A 的 `(0,0)` 读 `sliderVal`，映射为 `ROUGHNESS`、`ISOVALUE`、`ICE_COLOR`、`REFRACTION_IDX`。
2. `TRACE_geometry()` 调 `sphereTracing(..., false)`，在外部距离场中找第一个冰表面或地面。
3. `renderIce()` 在入口点叠加三平面噪声法线，得到粗糙冰面 normal。
4. 同一个入口点分出反射 ray 和折射进入 ray，反射 ray 只走便宜场景采样，折射 ray 进入冰体。
5. `TRACE_translucentDensity()` 调 `sphereTracing(..., true)`，把距离符号翻转，从物体内部找出口、出口法线和内部旅行距离。
6. 出口处再用 `refract()` 折出到空气；如果折射失败或方向长度异常，就退回反射方向近似全反射。最后用 `rayLen`、近似 Fresnel 和内部色混合出冰块厚度感。

### 核心函数与带注释代码

Buffer A 的 UI 不是装饰，它是一个很小的状态系统。默认值和鼠标更新都落在 `sliderVal`，Image pass 只需要采样一个像素就能拿到交互参数。

```glsl
// Buffer A：默认 slider 值，范围都是 0..1。
vec4 sliderVal = vec4(0.25, 0.22, 0, 0.31);

void SLIDER_init(vec2 mousePos, vec2 cMin, vec2 cMax)
{
    // 从上一帧 Buffer A 的 (0,0) 读回状态，形成反馈参数。
    vec4 cPingPong = texture(iChannel0, vec2(0.0));
    if (iFrame > 0) sliderVal = cPingPong;

    // 鼠标落在右上 slider 区域时，按 x 位置选择 4 个参数之一。
    if (SLIDER_within(mousePos, cMin, cMax))
        SLIDER_setValue((mousePos.x - cMin.x) / (cMax.x - cMin.x),
                        (mousePos.y - cMin.y) / (cMax.y - cMin.y));
}
```

```glsl
// Image：把四个 UI 值转换成材质和几何参数。
vec4 sliderVal = texture(iChannel2, vec2(0, 0));
ROUGHNESS      = sliderVal[0] * 4.0;        // 噪声法线强度/频率
ISOVALUE       = 0.005 + sliderVal[1] * 0.1; // SDF 等值面膨胀厚度
ICE_COLOR      = sliderVal[2];              // 冰色和调试通道
REFRACTION_IDX = 1.0 + sliderVal[3];         // IOR，默认约 1.31
```

几何 `map()` 把 sphere、round box、torus、tri prism、cylinder、hollow box、twisted torus 等 IQ primitive 合成展示台。关键不是某一个基元，而是所有冰物体最后共享同一个材质 ID 和等值面偏移：

```glsl
// dist 是多个冰基元 union/smooth subtract 后的最小距离。
outData.d     = dist - ISOVALUE;      // slider 控制冰壳膨胀/厚度感
outData.matID = MATERIALID_ICE_OUTER; // 外部命中先标为冰表面
```

透明 SDF 的核心是这段改造后的 sphere tracing。普通外部追踪使用 `map(p).d`；进入物体后，点已经在负距离一侧，必须把符号翻过来，才能沿 ray 推进到出射面。

```glsl
vec2 sphereTracing(vec3 o, vec3 d, float tmin, float eps, bool bInternal)
{
    float t = tmin;
    for (int i = 0; i < 128; i++)
    {
        vec3 p = o + d * t;
        float dist = (bInternal ? -1.0 : 1.0) * map(p).d;

        // 外部：dist 趋近 0 表示打到表面。
        // 内部：-map(p).d 趋近 0 表示从负距离区域走到出口。
        if (abs(dist) < eps || t > tmax) break;
        t += dist;
    }
    return vec2(t, dist);
}
```

`renderIce()` 是这篇的教学主函数。它把“表面材质”和“体内路径”接起来：入口粗糙法线影响反射和入射折射，内部出口追踪提供厚度，出口法线决定二次折射，失败时用反射兜底。

```glsl
vec3 normalDelta = normalMap(ptIce * ROUGHNESS, iceSurface.normal) * ROUGHNESS / 10.0;
vec3 iceSurfaceNormal = normalize(iceSurface.normal + normalDelta);

vec3 refract_dir = refract(dir, iceSurfaceNormal, 1.0 / REFRACTION_IDX);
vec3 reflect_dir = reflect(dir, iceSurfaceNormal);

iceData.reflectTraceData     = TRACE_reflexion(ptIce, reflect_dir);
iceData.translucentTraceData = TRACE_translucentDensity(ptIce, refract_dir);

// 出口点和出口法线来自内部 tracing。
vec3 ptRefract = ptIce + refract_dir * iceData.translucentTraceData.rayLen;
vec3 exitRefract_dir = refract(refract_dir,
                               -iceData.translucentTraceData.normal,
                               REFRACTION_IDX);

// 方向异常时近似按全反射处理，避免折射路径断掉。
if (length(exitRefract_dir) <= 0.95)
    exitRefract_dir = reflect(refract_dir, -iceData.translucentTraceData.normal);
```

最终合成也要按数据来源拆开，而不是把它理解成一个神秘冰色公式：

```glsl
float fTrav = iceData.translucentTraceData.rayLen; // 内部路径长度
vec3 cRefract = mix(cTerrain, cIceInner, 0.3 * fTrav + 0.2 * sqrt(fTrav * 3.0));
cRefract += fTrav * 0.3;                           // 近似浑浊散射/雾化
vec3 cIce = mix(cRefract, cReflect, iceData.reflectTraceData.alpha);
```

`ICE_COLOR > 0.80` 之后的几个分支是隐藏调试视图：反射权重、内部路径长度、出口材质坐标和出射方向。把它们做成显式前端开关，比只看最终截图更适合教学。

### 教学拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：SDF 基元、布尔组合与 Raymarching、Shader 内应用、小游戏、GUI 与文字系统、多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：参考样本。

学习说明：

一个可调参数的 SDF 冰材质基元展示。它把多种 raymarched primitives 组合在同一场景里，通过内部 sphere tracing、折射出口追踪、反射、三平面噪声法线和 slider UI 演示半透明冰块的近似渲染。

学习要点：
- 这条是透明 SDF 材质实验台，不只是 IQ primitives 展示集合。
- Buffer A 用反馈像素保存 slider 值，Image pass 将其映射为 roughness、isosurface thickness、ice color 和 refraction index。
- 外部 sphere tracing 命中冰表面后，内部 tracing 需要翻转距离符号继续 march 到出口。
- `renderIce` 组合三平面噪声法线、反射、折射进入、出口法线、二次折射/全反射和环境追踪。
- 内部旅行距离、近似 Fresnel、吸收和散射共同决定冰块厚度感，但不是严格物理模型。

练习方向：
- 实现一个透明 SDF 球：外部命中后计算入射折射方向，再从内部继续 sphere trace 到出口，输出入口点、出口点和旅行距离。透明 SDF 和普通表面 shading 的区别在于它需要处理介质内部路径，而不只是命中点法线。
- 将内部 tracing 的距离符号翻转做成调试开关，观察错误符号会如何卡住、漏出或找不到出口，理解透明 SDF 与普通表面命中的区别。进入物体内部后，距离场的“外部为正”语义要反过来使用，否则 ray 会错误推进。
- 给透明体加三平面噪声法线，不使用 UV 也能获得粗糙冰面，并比较光滑玻璃、粗糙冰和过强法线扰动三种结果。冰的粗糙感很大程度来自表面微扰和内部浑浊，法线过强会让折射破碎到不可读。
- 做四个 slider：roughness、thickness、color、IOR，并把状态写入 buffer 像素，练习 Shadertoy 内部交互参数管理。Buffer A 的少量状态像素能把材质实验台变成交互工具，方便理解每个参数对透明外观的影响。
- 输出反射、折射、内部旅行距离、Fresnel 权重和最终合成五张图，拆清冰材质的来源，并注明它是近似散射/消光不是严格物理冰。这个条目应作为 transparent SDF material lab，而不是普通 primitive 展示。
- 做 slider preset：清玻璃、蓝冰、磨砂冰、厚冰块、过强折射五组参数，并保存同一视角对比图。交互实验台需要可复现 preset，学习者才知道每个 slider 的合理范围。
- 加入全反射与出口失败调试：显示 `refract` 失败、内部 march 未找到出口、出口法线异常三种状态。透明 SDF 的黑斑和爆亮通常来自这些分支没有被显式处理。
- 与 `a study of glass` 做对照表：本条是多 primitive + slider UI + 内部出口追踪，glass study 是多 impulse 周期实验 + Beer 吸收。两者都讲透明介质，但教学角色不同。

案例关系：

- 锚点角色：本篇承担透明 SDF 材质实验台，负责完整讲清 outer hit -> refract enter -> internal trace -> exit normal -> second refract/TIR -> environment trace。
- 继承前置：读者应先读 `Reflect Refract TIR Fresnel RayT` 的解析 Fresnel/TIR/Beer，再读 `a study of glass` 的 SDF inside marching；本篇把这套骨架扩展到多 primitive、可调 UI 和粗糙冰面。
- 变体连接：`Refraction + post proc` 用更短的 inside/outside 状态机和 bloom 后处理做抽象玻璃；`Spout` 把同一出口追踪能力放进抛物线水柱场景。
- 边界提醒：本篇不是严格物理冰模拟。源码也说明内散射和消光是近似，重点是透明 SDF 光路结构和调试方法。

前端展示建议：做成“IcePrimitives 透明 SDF 实验台”。界面应显示 outer hit、refract enter、internal trace、exit normal、second refract/total internal reflection、environment trace 的数据流；显示 Buffer A 反馈像素、roughness、ISOVALUE/thickness、ICE_COLOR、IOR 当前值和 preset；提供反射颜色、折射颜色、内部旅行距离、Fresnel 权重、吸收/散射近似和最终合成分屏；失败调试应覆盖内部距离符号错误、未找到出口、出口法线异常、`refract` 失败和法线扰动过强。

### 二次复查记录

IcePrimitives 是“透明 SDF 材质实验台”的高价值样本。它不只是摆了一组 IQ primitive，而是围绕冰/玻璃的核心问题组织代码：外表面命中、粗糙法线、反射、折射进入、内部 travel distance、出口方向、环境二次追踪、近似吸收/内散射和可调参数 UI。教学时应放在 transparent SDF material / refraction pipeline。

Buffer A 是四个 slider 的状态管理。左上/右上 UI 不只是装饰，像素 `(0,0)` 会存 `sliderVal`，Image pass 再通过 `iChannel2` 读取并映射到 `ROUGHNESS`、`ISOVALUE`、`ICE_COLOR`、`REFRACTION_IDX`。这说明 Shadertoy 里简单交互参数可以用 feedback buffer 保存，不需要外部 UI 系统。

几何 `map` 使用 plane、sphere、round box、torus、tri prism、cylinder、torus88、box、twisted torus 和 smooth subtract 组合成展示台，最后 `outData.d = dist - ISOVALUE`。`ISOVALUE` 实际控制等值面厚度/膨胀程度。`sphereTracing` 加了 `bInternal` 参数，内部追踪时把距离符号翻转：外部找进入点，内部找离开点，这是理解透明 SDF 的关键。

`renderIce` 先用三平面噪声 `normalMap` 扰动外表面法线，再算 `refract(dir, normal, 1./REFRACTION_IDX)` 和 `reflect(dir, normal)`。反射只走 `TRACE_reflexion/TRACE_cheap` 到地面或天空；折射会调用 `TRACE_translucentDensity` 在冰体内部 march 到出口，再用出口法线计算二次折射方向，如果发生近似全反射就退回 `reflect`。之后 `TRACE_cheap` 追出射方向看到的地面/天空。

材质合成不是严格物理，但结构完整：内部颜色由 `ICE_COLOR` 在白、灰、蓝、绿、红之间切换，旅行距离 `fTrav` 同时增加雾化和消光感，反射 alpha 使用近似 Fresnel `0.5*(1-abs(dot(dir,n)))`。源码标注 Creative Commons Non-commercial，且作者明确承认内散射/消光是近似；教学书应把它作为透明材质结构教材，而不是物理正确冰模拟。

### 质量审计记录

审计结论：这篇应归入 transparent SDF material lab / internal sphere tracing / slider-buffer UI。它不是单纯 primitive 集合，而是透明冰材质的结构化实验台。

教学手册中建议用管线图讲：Buffer A 把四个 slider 的值保存在反馈像素中；Image 读取 `iChannel2` 并映射为 `ROUGHNESS`、`ISOVALUE`、`ICE_COLOR`、`REFRACTION_IDX`；外部 `sphereTracing(..., false)` 命中冰表面后，`renderIce` 加 triplanar normal map，计算反射和折射进入方向；`TRACE_translucentDensity` 用 `sphereTracing(..., true)` 翻转距离符号从内部追到出口，再用出口法线决定二次折射/全反射，最后混合地面/天空、内部旅行距离和近似 Fresnel。它是透明 SDF 学习路线中很好的参考点。

质量边界：源码为 Creative Commons Non-commercial (NC) license，作者也说明内散射和消光只是近似。前端应保留 slider 交互提示，默认样张不能代表所有材质参数。
