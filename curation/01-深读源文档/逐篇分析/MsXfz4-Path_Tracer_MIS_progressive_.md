# Path Tracer MIS (progressive)

```yaml
id: MsXfz4
name: Path Tracer MIS (progressive)
author: koiava
source_url: https://www.shadertoy.com/view/MsXfz4
local_folder: assets/love-top-1000/000174-MsXfz4-Path_Tracer_MIS_progressive_
render_sample: artifacts/render-samples/MsXfz4-Path_Tracer_MIS_progressive_.png
deep_status: reviewed_code_local_preview_issue_progressive_mis_path_tracer
```

## 简介

一个 progressive MIS path tracer。它在 Buffer A 中维护相机状态和累积颜色，使用 sphere/plane/cylinder/AABB 场景、纹理材质、GGX BRDF、球光采样和 BSDF 采样的 MIS 组合来计算直接光与多次反弹。

## 视觉理解

本地截图是黑屏，只显示画布边框和预览遮罩。脚本没有报告编译错误，但 progressive Buffer A 没有在本地 renderer 中产出可见累积结果；因此这张预览不能作为视觉判断依据。

从源码看，原作应是带球光、纹理平面、圆柱、球体和盒子的 progressive path tracer，用来展示 next event estimation、multiple importance sampling、GGX microfacet 和法线贴图。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::解析射线基元求交与最近命中
引用 公共逻辑::固定反弹随机路径积分与吞吐量更新
引用 公共逻辑::随机积分的跨帧累积与历史有效性
引用 公共逻辑::直接光双策略MIS与启发式权重
输入
    当前像素：二维位置，像素空间
    当前帧号与时间：整数帧索引、秒
    鼠标：四维交互状态；按下时调整相机并重置累计
    三张JPEG纹理：重复+mipmap采样，分别供底色、粗糙度/权重、法线高度；均标记 srgb=false
    Buffer A 上一帧：RGBA 反馈纹理，通道3绑定

输出
    Buffer A 当前帧：普通像素为线性 RGB 运行平均；前三像素保存累计起点、相机位置、相机目标
    最终颜色：RGBA，经验显示变换后的颜色，A=1

核心数据
    相机状态：跨帧状态，Buffer A 像素 (1,0)/(2,0) 保存世界空间位置与目标
    累计起始帧：跨帧整数状态，Buffer A 像素 (0,0).R
    表面事件：路径记录，含世界空间位置、几何法线/切线、UV、材质标识
    路径吞吐量：线性 RGB 权重，单条路径跨最多四个表面事件更新
    光源PDF与BSDF_PDF：立体角 PDF；两策略各一条样本并用平方启发式合并
    下一事件：可能未写入的表面记录；仅 BSDF 方向命中普通表面时有效

Pass/模块依赖
    Common：提供射线记录、PDF 测度转换和解析平面/球/圆柱/AABB 求交
    Buffer A 当前帧 <- 三张当前纹理 + Buffer A 上一帧(ch3) + 鼠标
    Image 当前帧 <- Buffer A 当前帧(ch0)

顶层流程
    随机状态 = f按时间与像素初始化递增正弦随机流(时间, 当前像素)
    上帧累计起点, 上帧相机位置, 上帧相机目标 = f读取前三状态像素(Buffer A 上一帧)
    当前相机 = f应用鼠标滑条并建立世界空间针孔相机(上帧相机位置, 上帧相机目标)
    场景 = f建立一盏球灯与七个解析表面(五个有效材质)
    [1] 相机射线 = f生成抖动针孔射线(当前相机, 当前像素, 随机状态)
    [2] 当前线性样本 = clamp(f积分最多四跳辐射(相机射线, 随机状态), 0, 16)
    如果 当前像素是 (0,0): Buffer A 当前帧 = (鼠标按下 ? 当前帧号 : 上帧累计起点, 0, 0, 1)
    否则如果 当前像素是 (1,0): Buffer A 当前帧 = (当前相机位置, 1)
    否则如果 当前像素是 (2,0): Buffer A 当前帧 = (当前相机目标, 1)
    否则:
        [3] 上一帧均值 = Buffer A 上一帧(当前像素).RGB
        有效历史帧数 = 鼠标按下 ? 0 : 当前帧号 - 上帧累计起点
        Buffer A 当前帧.rgb = f更新运行平均(上一帧均值, 当前线性样本, 有效历史帧数)
    最终颜色 = f对当前运行平均做经验显示变换(Buffer A 当前帧, 当前帧号, 当前像素)

函数 f积分最多四跳辐射(
    初始射线: 射线记录<世界空间>, 随机状态: 随机流<当前像素当前帧>
) -> 线性RGB:
    累计辐射 = 线性RGB(0)；路径吞吐量 = 线性RGB(1)
    [4] 当前事件 = f把射线变换到八个物体局部空间并选最近命中(初始射线)
    如果 当前事件不存在: 返回 累计辐射
    如果 当前事件是球灯正面: 累计辐射 = f读取球灯辐射(当前事件.UV)
    循环 反弹编号 = 0 到 3:
        如果 当前事件是灯: 结束循环
        材质, 着色法线 = f由UV读取并修正底色粗糙度权重与法线(当前事件, 三张纹理)
        如果 入射方向位于着色法线背面: 结束循环
        [5] 光源策略贡献 = f采样球灯可见立体角并评估MIS直接光(当前事件, 材质)
        [6] BSDF策略贡献, 下一方向, BSDF_PDF, 完整混合响应, 命中标志, 下一事件 =
            f采样朗伯或GGX单叶并查询下一命中(当前事件, 材质)
        累计辐射 += 路径吞吐量 * (光源策略贡献 + BSDF策略贡献)
        如果 命中标志未写入或为假: 结束循环
        几何余弦 = dot(当前事件.几何法线, 下一方向)
        如果 几何余弦 < 0 或 BSDF_PDF == 0: 结束循环
        路径吞吐量 *= 完整混合响应 * 几何余弦 / BSDF_PDF
        当前事件 = 下一事件
        如果 下一轮开始时路径吞吐量任一分量 > 1: 结束循环
    返回 累计辐射

函数 f对当前运行平均做经验显示变换(当前均值纹理, 当前帧号, 当前像素) -> RGBA:
    [7] 线性颜色 = 当前帧号 > 0 ? 当前均值纹理(当前像素).RGB : 线性RGB(0)
    显示颜色 = pow(线性颜色, 0.4545)
    显示颜色 = pow(显示颜色, (0.8,0.85,0.9)) * f计算暗角(当前像素)
    返回 f叠加鼠标滑条边框(显示颜色, 当前像素)
```

### 逻辑梳理

一句话心智模型：Buffer A 每帧追踪一条最多四跳的路径，用球灯采样和材质采样共同估计直接光，再把截断后的线性结果写进跨帧运行平均，Image 只负责显示。

1. **恢复相机与累计状态。** Buffer A 从自身上一帧的前三像素读取累计起点、世界空间相机位置和目标，鼠标滑条可修改相机位置并把累计起点改为当前帧。产出的当前相机和有效历史长度同时供射线生成与最终运行平均使用。
2. **为普通像素生成当前路径。** 当前像素与时间初始化随机流，像素内抖动后由相机基生成世界空间针孔射线；虽然相机记录含镜头半径和焦距，`genRay()` 在景深代码前已经返回，所以产出始终是针孔射线。
3. **在八个解析物体中选择最近事件。** 世界射线被送到各物体局部空间，依次测试球灯、两个平面、圆柱、两个球、AABB 和末尾球，产出世界空间命中记录。首次 miss 返回黑，首次命中灯正面直接取得发光纹理值，普通表面进入反弹。
4. **把纹理变成当前表面的反射数据。** 命中 UV 从三张 JPEG 读取底色、粗糙度/镜面权重和五点高度差分法线，产出 Lambert 与 GGX 的混合材质及世界空间着色法线。纹理绑定均声明 `srgb=false`，源码也不解码，因此这些样本按原值直接进入线性积分。
5. **用两种策略估计同一次直接照明。** 光源策略在球灯可见锥内取一个方向，BSDF 策略在朗伯与 GGX 单叶之间取一个方向；双方评估另一策略 PDF 并用平方启发式加权，产出当前反弹的直接光。BSDF 样本若命中普通表面，还把该命中记录交给下一跳，从而兼任路径传播器。
6. **更新吞吐量并忠实保留接线缺陷。** 完整混合响应乘几何余弦再除以 `mtlSample()` 返回的单叶 PDF，产出下一跳吞吐量；这与未采用的混合 `mtlPdf()` 不一致。无效响应时 `hitRes` 可能未写，`spec` 始终未赋值，完全 miss 的灯可见性查询还可能读取未初始化材质编号，因此停止与贡献都存在未定义风险。
7. **按固定预算停止并累计当前样本。** miss、命中灯、着色法线背向、无下一命中、负几何余弦、零 PDF、吞吐量分量大于 1 或四跳耗尽都会停止；没有俄罗斯轮盘赌和环境项。停止前的辐射被钳到 0..16，再以累计起始帧计算权重写入普通像素运行平均。
8. **把状态纹理当作显示纹理。** Image 在首帧输出黑，之后直接读取当前 Buffer A，依次做 `pow(0.4545)`、分通道幂、暗角和滑条边框。前三状态像素也会被当颜色显示，且没有标准 sRGB、tone mapping 或降噪；本地黑屏不能据此证明路径积分本身无输出。

### 关键算法

**1. 实际相机是针孔相机，源码声明的景深没有生效。** `genRay()` 在返回中心相机射线后才放着 `lensSize`、焦平面和圆盘采样代码，因此后半段不可达；`LENS_SIZE=0.3`、`focusDist=9.2` 以及传入的随机镜头样本不会改变射线。`cameraOld` 被初始化但之后也未使用。屏幕 UV 先映射到相机局部成像平面，再乘相机旋转基进入世界空间。

**2. `Radiance()` 把完整路径限制为四个表面事件。** 入口先做一次场景查询，之后每跳最多做一次球灯可见性查询和一次 BSDF 延续查询，因此满预算是一条相机路径、9 次场景查询。停止条件包括首次 miss、命中灯、着色法线背向、BSDF 无有效下一命中、几何余弦为负、PDF 为零、通量任一分量大于 1 或四跳耗尽；没有 Russian roulette。四跳耗尽时返回已经累计的直接光，不补环境光，`backgroundColor` 常量也没有接入。

**3. 普通像素保存运行平均，前三像素保存控制状态。** 鼠标未按下时，`spp1=iFrame-frame_start`，新样本权重为 `1/(spp1+1)`；鼠标按下时累积起点设为当前帧，权重恢复为 1。它属于[随机积分的跨帧累积与历史有效性](../公共逻辑/随机积分的跨帧累积与历史有效性.md)的运行平均协议。非首帧普通像素最多读取四次反馈数据：相机位置、相机目标、起始帧和旧均值；满四跳最复杂材质再读 32 次外部纹理，因此 Buffer A 最坏约 36 次纹理读取。没有分辨率或场景动画验证，状态像素也会被 Image 当作颜色显示。

**4. 最近命中统一八个解析物体。** 每次 `raySceneIntersection()` 无条件调用八次 `rayObjectIntersect()`；后者先用逆矩阵把射线送入局部空间，再选择平面、球、圆柱或 AABB 方程，最后把命中属性送回世界空间。参考[解析射线基元求交与最近命中](../公共逻辑/解析射线基元求交与最近命中.md)。结合上面的 9 次场景查询，完整上界是 72 次基元求交。`OBJ_TORUS`、`createTorus()` 和注释场景块未接线，交集分派也没有 torus 分支；当前场景变换都是刚体变换，所以直接用物体矩阵送回法线尚可，扩展到非均匀缩放时则缺少逆转置法线处理。

**5. 球灯采样会评估真实 GGX D、G、F，再与 BSDF 采样做 MIS。** 本例把[直接光双策略 MIS 与启发式权重](../公共逻辑/直接光双策略MIS与启发式权重.md)放进每个 bounce。`mtlEval()` 的镜面项为 `specular_color * D_GGX * G_Smith * F_Schlick / (4|n·l||n·v|)`，漫反射为 `diffuse/π*(1-F)`，两者按 `specular_weight` 混合。球灯方向在可见立体角锥内均匀采样，`pdf_light=1/[2π(1-cosθmax)]`；另一策略在 Lambert 余弦半球和 GGX 可见法线反射之间抽样，双方用 `w(a,b)=a²/(a²+b²)` 的 power heuristic。每跳各一条样本，`pickOneLight()` 固定返回唯一球灯。粗糙度在 `fixMtl()` 中开平方；最复杂材质每次命中读 1 次底色、1 次粗糙度、1 次镜面权重和 5 次高度差分法线。代码没有 metallic、透射、IBL、预过滤环境图或 BRDF LUT，`specular_weight` 只是两叶权重。

**6. BSDF 样本同时承担直接光和路径延续，但 PDF 接线存在不一致。** `sampleBSDF()` 命中球灯时计算 `Li*fr*cos/pdf` 并参与 MIS，命中普通表面时把 `nextEvent` 交给下一跳；通量按 `pathWeight *= fr*dotWoN/woPdf` 更新，符合[固定反弹随机路径积分与吞吐量更新](../公共逻辑/固定反弹随机路径积分与吞吐量更新.md)的形式。可是 `mtlSample()` 返回被选中单一叶的 PDF，响应却是完整混合 `mtlEval()`，没有使用 `mtlPdf()` 的混合 PDF；后者还用世界空间 `Ng` 去判断两个局部空间方向的半球，存在坐标空间混用。若响应或 PDF 无效，`sampleBSDF()` 可能不写 `hitRes`；`spec` 输出也从未赋值，只在关闭的 `CLAMP_CAUSTICS` 中读取。`isLightVisible()` 完全 miss 时还读取未初始化材质编号。这些都使它不能被视为严格无偏参考实现。

**7. 线性积累与显示被分开，但色彩管理仍是经验式。** 三张 JPEG 在 `shader.json` 中均标记 `srgb=false`，采样值直接进入 BRDF，源码没有显式 sRGB 解码；线性结果在 Buffer A 中累积并截断到 16。Image 先 `pow(0.4545)`，再执行 `(0.8,0.85,0.9)` 分通道幂和暗角，没有 ACES、曝光标定或标准 sRGB 分段函数。`iFrame==0` 时 Image 强制黑色，也是首帧黑屏的一项明确来源。

### 难点效果怎样形成

本例的中高级价值来自完整接线而非某一个公式：解析局部物体提供稳定命中与 UV，贴图和五点高度差分生成着色法线，Lambert/GGX 混合决定方向响应，球灯立体角采样与 BSDF 采样通过 MIS 降低高光和直接光噪声，最后状态像素控制跨帧运行平均。它是“带实现缺口的 MIS 路径追踪框架”，不是金属度 PBR 或 IBL 材质查看器。

具体把 `directLight += salmpleLight(...)` 删除后，BSDF 方向仍可偶然命中球灯，间接反弹和 GGX 高光结构也仍在，但粗糙表面上的直接照明会显著增噪，尤其 BSDF 主瓣偏离小球灯时会出现大量黑样本。若改为删除 `sampleBSDF(...)`，灯采样能保留单跳直接光，却同时失去下一命中和路径延续，所有多跳间接照明会消失；这能直观看出本实现把“第二种 MIS 策略”和“路径传播器”绑在同一调用中。

## 其他信息

### 可复用技巧

- Shadertoy buffer 的前几个像素可以保存相机状态、累积起点等小型持久状态。
- MIS 结构要把 light sampling PDF 和 BSDF PDF 都写清楚，后续 debug 才有抓手。
- 材质贴图、roughness 贴图和 normal map 最好在 `fixMtl` 这类函数中统一展开。
- Progressive path tracer 的 Image pass 应尽量只做显示和 UI，不混进采样逻辑。

### 局限

- 当前本地 renderer 下 progressive buffer 没有有效出图，预览为黑屏。
- 代码规模大且包含大量 path tracing 基础设施，单个参数改动可能影响 MIS 能量守恒。
- `PIXEL_SAMPLES=1` 依赖长时间累积，短时间截图难以代表最终质量。

### 历史 Pass 与数据流

| Pass | 类型 | 源码 | 输入通道 | 输出/职责 |
|---|---|---|---|---|
| Common | common | `common.glsl` | 无 | 定义 `Ray`、`Camera`、`SurfaceHitInfo`、面积/立体角 PDF 转换、`misWeight`、半球/圆盘/圆锥采样和几何求交。 |
| Buffer A | buffer | `buffer_a.glsl` | `iChannel0/1/2` 三张纹理，`iChannel3` 自反馈 Buffer A | 初始化场景和材质，生成景深相机射线，执行 MIS path tracing，并把逐帧运行平均和前三个状态像素写回 Buffer A。 |
| Image | image | `image.glsl` | `iChannel0` = Buffer A | 读取已经平均好的颜色，做 gamma、轻量色调、vignette 和底部 slider UI。 |

这篇和 `Path tracing cornellbox with MIS` 共享同一个核心学习问题：同一条直接光路径可能由 light sampling 或 BSDF sampling 生成，必须用两边的 PDF 计算 MIS 权重。差异在于 Cornell 案例是单 pass、简化盒子和少量材质，本篇把同一估计器放进更接近工程结构的 progressive tracer：Buffer A 维护历史颜色、鼠标拖动会重置累积，材质由纹理、roughness 贴图、specular weight 和 normal map 展开，再进入 GGX BRDF。

Buffer A 的数据流可以按八层读：

1. `Common` 先给所有 pass 提供测度转换、采样和求交基础。
2. Buffer A 的 `(0,0)`、`(1,0)`、`(2,0)` 三个像素分别保存 accumulation start、camera pos、camera dir；其他像素保存 progressive color。
3. `initScene()` 创建球光、平面、圆柱、球体和 AABB，`createMaterial()` 为各物体绑定 diffuse/specular/roughness/normal 相关参数。
4. `fixMtl()` 在真正 shading 前读取纹理，把材质贴图展开成当前 hit 点的 `Material` 和切线空间 normal。
5. `salmpleLight()` 从光源出发估计直接光，`sampleBSDF()` 从材质 lobe 出发估计同一类直接光，两者都补算另一种策略的 PDF。
6. `Radiance()` 在每个 bounce 中累加两条直接光估计，再用 BSDF 采样出的 `wo`、`fr`、`woPdf` 更新 `pathWeight` 并推进下一次求交。
7. `mainImage()` 每帧每像素只采 `PIXEL_SAMPLES=1`，用 `mix(oldAverage, newSample, 1/(oldCount+1))` 写回运行平均。
8. Image pass 不再除以帧数，只负责显示；这说明 Buffer A 存的是平均值，不是累加和。

当前本地样张黑屏更像 progressive self-feedback、状态像素或 settle 帧数链路没有被本地 renderer 稳定复现。教学上不应把黑屏当作视觉分类依据，而应把它作为 Shadertoy feedback buffer 的调试案例。

### 历史核心函数与带注释代码

`Common` 里的 PDF 转换和 `misWeight` 是整篇的数学入口。面积光采样常从光源表面积得到 PDF，但 BRDF 采样天然在方向空间中工作，所以合并前必须转成同一种测度。

```glsl
float PdfAtoW( float aPdfA, float aDist2, float aCosThere ){
    float absCosTheta = abs(aCosThere);
    if( absCosTheta < EPSILON )
        return 0.0;

    // 面积 PDF -> 立体角 PDF：距离越远概率密度越大，掠射角越小越容易爆。
    return aPdfA * aDist2 / absCosTheta;
}

float misWeight( in float a, in float b ) {
    float a2 = a*a;
    float b2 = b*b;
    return a2 / (a2 + b2); // power heuristic，给当前策略 a 的贡献权重。
}
```

Buffer A 不是只存颜色。它用前三个像素做持久状态，小型状态和图像数据混在同一个 feedback buffer 里，这是 Shadertoy progressive renderer 常见但容易出错的做法。

```glsl
const vec2 acc_start_uv = vec2(0.0);
const vec2 camera_pos_uv = vec2(1.0, 0.0);
const vec2 camera_dir_uv = vec2(2.0, 0.0);

int getAccStart() {
    if( iMouse.z > 0.0 ) {
        return iFrame; // 鼠标交互时把当前帧作为新的累积起点。
    } else {
        return int(texture(iChannel3, (acc_start_uv + vec2(0.5)) / iResolution.xy).x);
    }
}

vec4 LoadVec4(vec2 uv) {
    return texture(iChannel3, (uv + vec2(0.5)) / iResolution.xy);
}
```

`fixMtl()` 是材质展开的集中入口。它先用 `tex_scale_` 缩放 uv，再按材质里的 texture id 决定是否覆盖 diffuse、roughness、specular weight 和 normal。教学时先看这个函数，比直接跳进 GGX 更容易明白“纹理如何改变 BRDF 参数”。

```glsl
void fixMtl(inout Material mtl, vec2 uv, out vec3 ns) {
    uv = uv * mtl.tex_scale_;

    if(mtl.diffuse_color_tex_ != -1) {
        mtl.diffuse_color_ = getColor(uv, mtl.diffuse_color_tex_);
    }

    if(mtl.specular_roughness_tex_ != -1) {
        // 贴图越亮，源码里换算出的 roughness 越低，高光更集中。
        mtl.specular_roughness_ =
            (1.0 - sqrt(getColor(uv, mtl.specular_roughness_tex_).x)) * 0.8;
    } else {
        mtl.specular_roughness_ = sqrt(mtl.specular_roughness_);
    }

    if(mtl.normal_map_ != -1) {
        ns = getNormal(uv, mtl.normal_map_); // 切线空间 normal，随后转到世界空间。
    } else {
        ns = vec3(0.0, 0.0, 1.0);
    }
}
```

直接光有两条估计路径。源码函数名写作 `salmpleLight`，它从光源采一个方向，算材质 `fr`，如果阴影射线可见，就用 light PDF 除贡献；开启 MIS 时再补算 BRDF PDF。

```glsl
vec3 salmpleLight(vec3 x, vec3 ng, vec3 ns, vec3 wi, Material mtl, bool useMIS, ...) {
    Light light = pickOneLight(lightPickingPdf);
    vec3 Li = sampleLightSource(x, Xi1, Xi2, rec);
    wo = rec.w;
    lightPdfW = rec.pdf * lightPickingPdf;

    if(dot(wo, ng) > 0.0 && dot(wo, ns) > 0.0 && lightPdfW > EPSILON) {
        vec3 fr = mtlEval(mtl, ng, ns, wi, wo);
        if(isLightVisible(Ray(x, wo))) {
            vec3 contribution = (Li * fr * dot(wo, ns)) / lightPdfW;

            if(useMIS) {
                float brdfPdfW = mtlPdf(mtl, ng, ns, wi, wo);
                contribution *= misWeight(lightPdfW, brdfPdfW);
            }
            Lo += contribution;
        }
    }
}
```

`sampleBSDF()` 反过来从材质采样方向。若采样方向正好打到光源，贡献先按 BRDF PDF 除，再补算 light PDF 参与 `misWeight`。它还把 `wo`、`fr`、`woPdf` 和下一次命中的 `SurfaceHitInfo` 传回 `Radiance()`，所以这条路径既是直接光估计器，也是下一跳路径状态的来源。

```glsl
fr = mtlSample(mtl, ng, ns, wi, xi, wo, brdfPdfW, spec);
Ray shadowRay = Ray(x, wo);

if(raySceneIntersection(shadowRay, EPSILON, false, hit, distToHit)) {
    if(hit.mtl_id_ >= LIGHT_ID_BASE) {
        Li = getRadiance(hit.uv_); // BSDF 采样方向命中光源。
    } else {
        hitRes = true;             // 未命中光源，但给下一 bounce 用。
    }
}

vec3 contribution = (Li * fr * dot(wo, ns)) / brdfPdfW;
if(useMIS) {
    float lightPdfW = sampleLightSourcePdf(x, wi, distanceToLight, cosAtLight);
    contribution *= misWeight(brdfPdfW, lightPdfW);
}
```

`Radiance()` 把两条直接光估计放进同一个 bounce loop。终止条件包括：首次没命中、命中光源、normal map 后方向落到背面、没有下一次命中、`woPdf==0`、或 `pathWeight` 分量超过 1 后主动截断。`MAX_DEPTH=4` 决定最多推进四次散射。

```glsl
for (int i = 0; i < MAX_DEPTH; i++) {
    if(event.mtl_id_ >= LIGHT_ID_BASE) break;

    vec3 wi = -ray.dir;
    Material mtl = getMaterial(event.mtl_id_);
    fixMtl(mtl, event.uv_, ns);

    // 两条直接光估计器：光源采样 + BSDF 采样，内部各自做 MIS。
    directLight  = salmpleLight(x, ng, ns, wi, mtl, true, strataCount, strataIndex);
    directLight += sampleBSDF(x, ng, ns, wi, mtl, true, strataCount, strataIndex,
                              wo, woPdf, fr, hitResult, nextEvent, spec);

    Lo += directLight * pathWeight;

    if(!hitResult || dot(event.normal_, wo) < 0.0 || woPdf == 0.0) break;
    pathWeight *= fr * dot(event.normal_, wo) / woPdf;
    ray = Ray(event.position_, wo);
    event = nextEvent;
}
```

最后看 progressive 累积。本篇和 `Veach 1997 Fig 9.4` 最大的实现差异在这里：Veach 一类样本常把累计和存在 buffer，再由显示 pass 除以帧数；本篇 Buffer A 直接把历史颜色和新样本混成运行平均，所以 Image pass 不能再除一次。

```glsl
if(all(equal(coord.xy, acc_start_uv))) {
    col_acc = vec3(getAccStart());
} else if(all(equal(coord.xy, camera_pos_uv))) {
    col_acc = camera_pos;
} else if(all(equal(coord.xy, camera_dir_uv))) {
    col_acc = camera_dir;
} else {
    int frame_start = getAccStart();
    int spp1 = iMouse.z > 0.0 ? 0 : iFrame - frame_start;
    int spp2 = 1;

    vec3 oldAverage = texture(iChannel3, fragCoord / iResolution.xy).xyz;
    vec3 newSample = accumulatedColor;
    col_acc = mix(oldAverage, newSample, float(spp2) / float(spp1 + spp2));
}
```

Image pass 因此只做显示：

```glsl
if( iFrame > 0 ) {
    col = texture(iChannel0, uv).xyz;
    col = pow(col, vec3(0.4545)); // gamma
}
```

### 教学拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、法线、阴影、AO 与基础光照、纹理、Cubemap、视频与外部媒体。难度 5，定位：参考样本。

学习说明：

一个 progressive MIS path tracer。它在 Buffer A 中维护相机状态和累积颜色，使用 sphere/plane/cylinder/AABB 场景、纹理材质、GGX BRDF、球光采样和 BSDF 采样的 MIS 组合来计算直接光与多次反弹。

案例家族关系：
- 锚点案例：`Direct Light using MIS` 负责把 light sampling、BRDF sampling 和 MIS 三栏对照讲清；`Veach 1997 Fig 9.4` 负责多粗糙度、多光源和收敛实验；`Path tracing cornellbox with MIS` 负责把 NEE + BRDF hit-light 合入 path tracer bounce。
- 本篇位置：工程化 progressive 变体。它继承 Cornell MIS 的 bounce-level 双估计器，但加入 feedback buffer 状态像素、景深相机、纹理材质、GGX normal map 和运行平均。
- 边界案例：`Simple path tracer` 有 next-event estimation 动机，但没有补算两种策略 PDF；`Path Tracing (Disney BRDF)` 进入 lobe 概率和 progressive 材质系统，但重点从直接光 MIS 转向 Disney/BSDF 材质组织。
- 高阶延伸：掌握本篇后再读 Disney BRDF/BSDF 和 spectral path tracer，会更容易区分“采样估计器”“材质 lobe”“透明介质状态”和“显示累积”四件事。

学习要点：
- Shadertoy buffer 的前几个像素可以保存相机状态、累积起点等小型持久状态。
- MIS 结构要把 light sampling PDF 和 BSDF PDF 都写清楚，后续 debug 才有抓手。
- 材质贴图、roughness 贴图和 normal map 最好在 fixMtl 这类函数中统一展开。
- Progressive path tracer 的 Image pass 应尽量只做显示和 UI，不混进采样逻辑。
- 本篇 Buffer A 保存运行平均，Image pass 不做帧数归一；如果误以为 Buffer A 保存累计和，会导致显示亮度和收敛判断都错。

练习方向：
- 第一阶段先调试状态像素。Buffer A 前三个像素分别保存 accumulation start、camera pos、camera dir，单独显示这些值，确认自反馈状态不会污染普通颜色区域。
- 第二阶段建立几何 debug。用 `initScene()` 创建球光、平面、圆柱、球体和 AABB，只输出 hit id、normal、uv、roughness、normal map 和是否命中光源；先排除黑屏来自场景相交。
- 第三阶段拆 progressive accumulation。让 Buffer A 存 radiance 和 sample count，Image pass 只做显示/UI；保存第 1、16、128、512 帧，确认历史帧、reset 条件和 camera movement 处理正确。
- 第四阶段实现两条采样路径。`Radiance()` 中分别写 light sampling 与 BSDF sampling，记录每条路径的 PDF、选灯概率、shadow visibility、throughput 和 `misWeight()`；先用伪色而不是最终颜色调试。
- 第五阶段接入 GGX。分别实现 GGX eval/sample/pdf、diffuse/specular 混合、roughness 贴图和 normal map，并通过 `fixMtl` 统一展开材质；观察粗糙度和法线贴图对 PDF 和高光噪声的影响。
- 第六阶段排查黑屏链路。按顺序检查状态像素、scene hit、light sampling、BSDF sampling、accumulation、Image 显示和足够 settle 帧；当前本地黑屏应作为 viewer/反馈链路风险记录。
- 第七阶段和 Cornell MIS 对照。Cornell 条目讲单 pass MIS 公式，本篇讲 progressive 状态像素、复杂材质和长期累积；把两者串成从最小 MIS 到工程化 progressive tracer 的路径。
- 最后把它作为 progressive MIS path tracer 结构页：视觉样张要等本地 viewer 能稳定保留历史帧后再更新，当前学习重点是采样器、PDF、MIS 权重和状态像素。

前端与 AI 索引展示建议：
- 推荐学习定位：这是 progressive MIS path tracer 结构样本，应放在基础路径追踪、直接光采样、GGX BRDF 和多帧累积之后。
- 前端首要展示不是黑屏截图，而是调试链路：状态像素、scene hit、light sampling、BSDF sampling、MIS weight、accumulation、Image pass。
- 页面应明确本地预览问题：当前样张黑屏，学习重点先看采样结构和状态像素；可用第 1/16/128/512 帧占位说明渐进收敛需求。
- 调试通道建议：输出 hit id、normal、roughness、light PDF、BSDF PDF、MIS 权重、path throughput、sample count 和 reset 状态。
- 前端展示建议：做成“Progressive MIS 调试页”，默认显示数据流和帧序列占位，视觉预览等本地 viewer 能稳定反馈后再替换。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括预览受限、progressive multi-pass、path tracing/MIS/GGX 主题和复杂 renderer 基础设施；需要确认黑屏是预览流程问题还是采样逻辑问题。
- Pass / 状态结构：Common 放 MIS 权重、PDF 面积/立体角转换、采样、Ray/Camera/SurfaceHitInfo 等基础设施。Buffer A 定义 `PIXEL_SAMPLES=1`、`DL_SAMPLES=1`、`MAX_DEPTH=4`、`LENS_SIZE=0.3`，前三个像素保存 accumulation start、camera pos、camera dir；`initScene` 建球光、平面、圆柱、球体和 AABB，材质支持 diffuse/specular/roughness/normal map；`Radiance` 逐 bounce 追踪，直接光同时走 light sampling 和 BSDF sampling，并用 `misWeight` 合并。Image pass 读取 Buffer A 做显示和底部 slider UI。
- 资源判断：没有模型资源；依赖 texture x3 和 Buffer A 自反馈累积。当前能力报告显示输入链路可支持，但历史预览仍是黑屏，需要重跑足够帧数。
- 预览边界：`PIXEL_SAMPLES=1` 需要多帧渐进累积，截图前必须 settle；还要检查前三个状态像素是否被 viewer 当普通颜色污染或未正确保留。
- 调试建议：导出 Buffer A 第 1/16/128/512 帧、状态像素和 Image pass；知识库拆“Shadertoy progressive path tracer state pixels”“direct lighting MIS light-vs-BSDF sampling”“GGX material sampling in GLSL”三个条目。

### 质量审计记录

复查日期：2026-07-08

- 分类结论：归入“progressive path tracer / MIS 直接光 / GGX microfacet / 状态像素累积 / 景深相机”。它不是普通 raymarch 场景，也不是静态材质 demo；重点是采样器、PDF、MIS 权重和多帧累积如何组合。
- 源码证据：Common 的 `misWeight`、PDF 转换、hemisphere sampling 和几何相交是采样基础；Buffer A 用 `PIXEL_SAMPLES=1`、`DL_SAMPLES=1`、`MAX_DEPTH=4`、`LENS_SIZE=0.3` 控制渐进采样，并把 accumulation start、camera pos、camera dir 存在前三个像素。
- 光照证据：`initScene` 创建球光、平面、圆柱、球体和 AABB，材质支持 diffuse/specular/roughness/normal map。`Radiance` 每个 bounce 同时调用 `salmpleLight` 和 `sampleBSDF`，分别走 light sampling 与 BSDF sampling，再用 `misWeight` 合并贡献。
- 预览状态：当前本地样张仍是黑屏，说明 Buffer A 自反馈累积、状态像素或足够帧数 settle 仍未被本地 viewer 正确验证；读者应先按采样结构学习，视觉样张需要等本地 viewer 能稳定保留历史帧后再更新。
- 教学拆法：先单独讲状态像素和累积帧，再讲 direct lighting MIS 的两条采样路径，最后讲 GGX visible normal sampling 与材质贴图；视觉样张要等 128/512 帧以上再用于手册。
