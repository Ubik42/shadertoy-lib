# Screen Space Horizon GI

```yaml
id: dsGBzW
name: Screen Space Horizon GI
author: Mathis
source_url: https://www.shadertoy.com/view/dsGBzW
local_folder: assets/love-top-1000/000268-dsGBzW-Screen_Space_Horizon_GI
thumbnail: assets/love-top-1000/000268-dsGBzW-Screen_Space_Horizon_GI/thumbnail.jpg
render_sample: artifacts/render-samples/dsGBzW-Screen_Space_Horizon_GI.png
deep_status: reviewed_visual_and_code_screen_space_horizon_gi
```

## 简介

一个基于屏幕空间 horizon integral 的多反弹 GI shader。它先生成 G-buffer，再沿屏幕方向用 32-bit bitmask 累积可见 horizon 角度贡献，最后通过重投影、双边/自适应空间滤波和时域累积降噪，在动态室内场景中展示彩色间接光。学习价值在于“如何从屏幕空间 G-buffer 近似可见性积分”，以及这种方法为什么快、为什么有屏幕外信息缺失。

## 视觉理解

缩略图是一个暗室内测试场景：橙色穿孔墙、绿色发光地板块、白色/黄色/蓝色发光竖窗、桌椅和墙面共同构成一个小型光照实验台。画面重点是彩色发光面在周围墙体和物体上的间接串色，不是建模复杂度。它更像 GI 算法验证房间，而不是最终美术场景。

## 代码理解与教学拆解

### Pass 与数据流

这是 screen-space GI 路线的锚点案例。它不像 `Radiance Cascades 3D` 那样在几何表面上缓存 probe，也不像 `Light Propagation Volume` 那样在 3D voxel 中传播 SH；它先把当前屏幕可见世界写成 G-buffer，再只沿屏幕方向做 horizon integral，最后用历史帧和空间滤波稳定结果。

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 2:Buffer C / accumulated GI；meta 也声明 0/1 但当前 GLSL 只采 `iChannel2` | 0:`4dfGRr` tone mapped final |
| Common | common | `common.glsl` | - | `Trace()` 场景、pack/unpack、TBN、盒体求交和天空函数 |
| Buffer A | buffer | `buffer_a.glsl` | 0:Buffer A self/history；1:keyboard；2:Buffer C history GI | 0:`4dXGR8` G-buffer + camera state |
| Buffer B | buffer | `buffer_b.glsl` | 0:Buffer A G-buffer；1:Buffer B self 在 meta 中声明但当前 GLSL 没有采样 | 0:`XsXGR8` 单帧 horizon GI |
| Buffer C | buffer | `buffer_c.glsl` | 0:Buffer A current G-buffer；1:Buffer B new GI；2:Buffer C history；3:Buffer D previous G-buffer | 0:`4sXGR8` temporal accumulated GI + sample count |
| Buffer D | buffer | `buffer_d.glsl` | 0:Buffer A current G-buffer | 0:`XdfGR8` previous-frame G-buffer copy |

Buffer A 的前几个 texel 是状态表，不是画面像素：`x<1` 存 mouse，`x<2` 存 eye angles，`x<3` 存 eye vector，`x<4` 存 player position，`x<5` 存 sun angles，`x<6` 存 sun direction，`x<7/8/9` 存上一帧 eye、position、sun direction。其他屏幕像素才是 G-buffer：`.x` 保存上一帧或发光 radiance，`.y` 保存 packed material color，`.z` 保存 packed normal，`.w` 保存 depth。

整条数据流的关键循环是：

1. Buffer A 用 `Trace(Pos, Dir, iTime)` 生成当前帧可见表面，并把颜色、法线、深度打进 float。它还会把上一帧 Buffer C 的 accumulated GI 重投影到当前 G-buffer 的 `.x`，让 Buffer B 的采样可以看到历史反弹光。
2. Buffer B 只读 Buffer A，不再追踪 3D 场景。它把屏幕邻居像素还原到 view space，沿 4 个屏幕方向各走最多 32 步，用 horizon bitmask 计算“新露出的角度区间”贡献。
3. Buffer C 用 Buffer D 保存的上一帧 G-buffer 做 temporal reprojection：位置接近、法线接近才接受历史 GI；然后对 Buffer B 当前单帧结果做自适应邻域 denoise，并把样本数累到最多 64。
4. Buffer D 是一帧延迟的 G-buffer copy，专门给 Buffer C 验证历史。Image 只读取 Buffer C 的 RGB，做 ACES 和 gamma。

因此这条案例的“世界”是屏幕空间 G-buffer。屏幕外发光面、背后遮挡和已经离开画面的间接光不会凭空出现；速度来自少量 texture fetch，边界也来自同一个假设。

### 核心函数与带注释代码

Common 的打包函数把三个 10-bit 分量塞进一个 float。Buffer A 用它写材质、法线和 radiance；Buffer B/C 再用 `FloatToVec3()` 还原。教学时必须把这个 pack/unpack 当作数据契约，而不是普通颜色值。

```glsl
vec3 FloatToVec3(float v) {
    int VPInt = floatBitsToInt(v);
    int VPInt1024 = VPInt%1024;
    int VPInt10241024 = ((VPInt-VPInt1024)/1024)%1024;
    return vec3(VPInt1024, VPInt10241024,
                ((VPInt-VPInt1024-VPInt10241024)/1048576))*I1024;
}

float Vec3ToFloat(vec3 v) {
    ivec3 intv = min(ivec3(floor(v*1024.)), ivec3(1023));
    return intBitsToFloat(intv.x + intv.y*1024 + intv.z*1048576);
}
```

Buffer A 写 G-buffer 时用材质标记区分发光、普通几何和天空。发光面把 radiance 放入 `.x`，`.y = -1.`；普通几何把 material 放 `.y`，normal 放 `.z`，depth 放 `.w`；天空用 `.y = -2.`。后续 pass 都靠这些哨兵值判断如何采样。

```glsl
HIT Pixel = Trace(Pos, Dir, iTime);
if (Pixel.C.x > 1.) {
    // 发光材质：.x 是 radiance，.y=-1 表示 emissive。
    Output = vec4(Vec3ToFloat(vec3(Pixel.C.x-1., Pixel.C.yz)*ILightCoeff),
                  -1., Vec3ToFloat(Pixel.N*0.5+0.5), Pixel.D);
} else if (Pixel.C.x > -0.5) {
    // 普通几何：.y 材质色，.z 法线，.w 深度。
    Output.w = Pixel.D;
    Output.z = Vec3ToFloat(Pixel.N*0.5+0.5);
    Output.y = Vec3ToFloat(Pixel.C);
} else {
    Output = vec4(0., -2., 0., 100000.); // 天空
}
```

Buffer A 还会把上一帧的 accumulated GI 投回当前像素。这一步使用上一帧相机位置和方向，把当前世界点 `PPos` 转进上一帧 view space，再用 `ManualBilinear()` 从 Buffer C history 采样。权重同时检查平面距离和法线相似度，避免把旧 GI 贴到另一面墙上。

```glsl
vec3 RPPos = PPos - LastPos;
RPPos = vec3(dot(RPPos, LastTan), dot(RPPos, LastBit), dot(RPPos, LastEye));
vec2 LastUV = (RPPos.xy/(RPPos.z*(ASPECT*CFOV)))*0.5 + 0.5;

if (DFBox(LastUV*RES-1., RES-1.) < 0.) {
    float LastWeight;
    vec4 LastPixel = ManualBilinear(LastUV*RES, PPos, Pixel.N,
                                    LastPos, TBN(LastEye), LastWeight);
    Output.x = Vec3ToFloat(LastPixel.xyz*ILightCoeff);
    if (LastWeight < 0.01 || isnan(Output.x) || isinf(Output.x)) Output.x = 0.;
}
```

Buffer B 的 `CountBits()` 是 horizon visibility 的核心工具。它计算一个 32-bit mask 中有多少个 bit 为 1；Buffer B 用它得到“当前样本新增覆盖了多少 horizon 角度”。

```glsl
int CountBits(int val) {
    val = (val&0x55555555) + ((val>>1)&0x55555555);
    val = (val&0x33333333) + ((val>>2)&0x33333333);
    val = (val&0x0F0F0F0F) + ((val>>4)&0x0F0F0F0F);
    val = (val&0x00FF00FF) + ((val>>8)&0x00FF00FF);
    val = (val&0x0000FFFF) + ((val>>16)&0x0000FFFF);
    return val;
}
```

实际 horizon trace 每个方向从近到远走。样本点 `SUV` 只来自屏幕坐标；`SAttr.w` 是该像素深度。源码把样本点和当前点都放进 view space，计算相对于当前法线的高度 `NorDot` 和切向距离 `TanDist`，得到一段角度区间 `[Angle2, Angle1]`。`SBitMask & (~BitMask)` 是“以前没被近处挡住的新角度”，只有这些 bit 才贡献光。

```glsl
float NorDot = dot(VNormal, SVPPos - VPPos) - 0.001;
float TanDist = length(SVPPos - VPPos - NorDot*VNormal);
float Angle1f = atan(NorDot, TanDist);
float Angle2f = atan(NorDot - 0.03*max(1., StepDist*0.07), TanDist);
float Angle1 = max(0., ceil(Angle1f/(PI*0.5)*32.));
float Angle2 = max(0., floor(Angle2f/(PI*0.5)*32.));

int SBitMask = (int(pow(2., Angle1-Angle2)) - 1) << int(Angle2);
Output.xyz += float(CountBits(SBitMask & (~BitMask))) / max(1., Angle1-Angle2)
            * FloatToVec3(SAttr.x)*LightCoeff
            * (pow(cos(Angle2*I64*PI), 2.) - pow(cos(Angle1*I64*PI), 2.));
BitMask = BitMask | SBitMask;
```

这段是本例最适合做交互教学的部分：关闭 `~BitMask` 后，远处样本会重复累加已经被近处挡住的角度，画面变亮且漏光；降低步数会噪声更大；增加方向数会更稳但更贵。

Buffer C 是稳定器。它先从 Buffer D 取上一帧 G-buffer 做 reprojection，然后对 Buffer B 的新 GI 做小半径邻域滤波。最后的 `Output.w` 是样本计数，最多 64；`LastPixel.w` 越大，历史越稳定，空间滤波半径越小。

```glsl
vec4 LastPixel = ManualBilinear(LastUV*RES, PPos, Normal,
                                LastPos, TBN(LastEye), LastWeight);
if (LastWeight < 0.01) LastPixel = vec4(0.);

vec4 NewPixel = texture(iChannel1, fragCoord*IRES);
float NewRadius = max(1., ceil(1.99 - LastPixel.w*0.25));
// 邻域滤波也用位置/法线一致性筛选，避免跨边缘糊光。

Output = vec4((LastPixel.xyz*LastPixel.w + NewPixel.xyz*FloatToVec3(Attr.y)) /
              (LastPixel.w + 1.),
              min(64., LastPixel.w + 1.));
```

注意这里把 `NewPixel.xyz` 乘以 `FloatToVec3(Attr.y)`，即当前材质色。Buffer B 更像在估计入射光，Buffer C 再把它和当前表面反射率结合并累积。

### 教学拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 法线、阴影、AO 与基础光照。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：参考样本。

学习说明：

一个基于屏幕空间 horizon integral 的多反弹 GI shader。它先生成 G-buffer，再沿屏幕方向用 32-bit bitmask 累积可见 horizon 角度贡献，最后通过重投影、双边/自适应空间滤波和时域累积降噪，在动态室内场景中展示彩色间接光。读者应把它放在 `Screen Space Horizon GI -> Radiance Cascades 3D -> Light Propagation Volume -> Path traced GI` 的对照线上：同样追求间接光，但数据可见性、缓存位置和误差边界完全不同。

学习要点：
- 屏幕空间 GI 可以把 horizon 可见性压缩成 bitmask，降低重复遮挡计算。
- G-buffer、horizon trace、temporal accumulation、display 的 pass 分工很清晰。
- 重投影采样需要同时比较深度/位置和法线，避免把旧帧混错。
- 暗场景加彩色发光面适合验证多次反弹是否生效。
- `Output.w` 作为历史样本数控制 denoise 半径，说明 temporal accumulation 不只是颜色混合，还会改变后续滤波策略。
- 它的边界来自屏幕空间：看不见的表面不会参与 horizon，屏幕外光源和遮挡缺失是算法性质，不是实现 bug。

练习方向：
- 第一阶段只实现 Buffer A G-buffer。分别预览 packed material/emissive、normal、depth、position reconstruction 和相机状态 texel，确认 GI 后续 pass 读到的是稳定屏幕空间数据。
- 第二阶段在 Buffer B 只开一个屏幕方向的 horizon trace。用颜色显示每个样本的屏幕位置、深度差、遮挡角度区间和 32-bit `BitMask` 的新增可见部分，先理解 bitmask 如何避免重复累加同一角度。
- 第三阶段扩展到 4 个方向、32 步。比较“bitmask 去重遮挡”和“朴素累加所有样本”的漏光、过亮、边缘噪声和性能差异，记录 horizon 近似对墙角、薄物体和洞口的行为。
- 第四阶段实现 Buffer C 的上一帧重投影。按 position、normal、depth 做 history rejection，再叠加 3x3 bilateral denoise；分别输出 history weight、rejection mask、单帧 GI 和累积 GI，定位拖影和错配。
- 第五阶段搭测试场景。用暗室、彩色发光面、穿孔墙、薄物体、移动相机和屏幕外光源测试，专门观察屏幕外信息缺失、边缘 history 错配、间接光串色和薄片漏光。
- 最后与 path tracing 对照：本例速度来自只看屏幕已有 G-buffer 和历史帧，代价是屏幕外光源、遮挡和历史错误不可避免。教学页应同时展示 Buffer B 单帧噪声、Buffer C 累积降噪和最终 Image。

前端展示建议：
- 增加 G-buffer world panel。分屏显示 material/emissive、normal、depth、reconstructed position、camera state texels 和上一帧重投影坐标，明确后续 GI 只依赖屏幕可见数据。
- 做 horizon-bitmask visualizer。沿一个屏幕方向展开 32 步采样，逐步显示 sample depth、horizon angle interval、`SBitMask`、已有 `BitMask`、新增可见 bit 和累计入射光。
- 建 temporal-denoise lab。输出 single-frame horizon GI、history reprojection、position/normal/depth rejection mask、3x3 bilateral filter、frame count 和 64 帧累计结果。
- 做 failure-case gallery。用屏幕外光源、薄物体、穿孔墙、快速相机、遮挡边缘和暗室彩色发光面展示漏光、缺失、拖影和过度累积。
- 提供 BufferA/B/C/D/Image pass split、direct-only vs horizon-GI toggle、bitmask step scrubber、history rejection overlay、accumulation frame slider、path-tracing comparison note、keyboard/mouse interaction badge 和“屏幕空间 GI 快速近似非完整世界空间全局光照”提示。

## 其他信息

### 可复用技巧

- 屏幕空间 GI 可以把 horizon 可见性压缩成 bitmask，降低重复遮挡计算。
- G-buffer、horizon trace、temporal accumulation、display 的 pass 分工很清晰。
- 重投影采样需要同时比较深度/位置和法线，避免把旧帧混错。
- 暗场景加彩色发光面适合验证多次反弹是否生效。
- 用穿孔墙、彩色发光面和薄物体可以快速暴露屏幕空间 GI 的漏光、遮挡和 history 问题。

### 局限

- 屏幕空间方法看不到屏幕外几何，遮挡和间接光有天然缺失。
- 注释也说明动态场景需要更好的 denoiser，当前只是简单时域累积。
- 本地截图偏暗，适合作为算法验证，不适合作为最终视觉风格样本。
- Horizon 在屏幕空间按直线采样，真实世界中的 horizon 形状可能更复杂。
- 依赖 G-buffer 精度和法线/深度打包，压缩误差会直接影响 GI 稳定性。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：Top 200 深读、keyboard/mouse 交互、screen-space GI、多 pass 反馈和暗预览；需要补 G-buffer/horizon/temporal pass 的精确分工。
- Pass / 状态结构：Common 定义解析 scene、TBN、颜色/法线/深度打包和 `Trace`。Buffer A 是 G-buffer 与相机状态，前几个 texel 存 mouse/eye/position/sun direction/angles，读取 keyboard 控制 speed 和参数，其他像素写 material、normal、depth，并做上一帧 camera state reproject。Buffer B 对 G-buffer 做 horizon tracing，沿多个屏幕方向采样，用 32-bit bitmask 表示可见 horizon 区间，只对新增可见角累加入射光。Buffer C 从 Buffer D 读取上一帧 history，按位置/法线/深度权重做 temporal accumulation 和 3x3 bilateral denoise。Buffer D 复制 G-buffer；Image 读取 GI 结果做输出。
- 资源判断：没有模型、贴图或音频资源；所有几何和光源都是程序测试场。真实依赖是 keyboard/mouse 状态、多个 feedback buffer 和稳定的历史帧。
- 预览边界：默认截图偏暗且不覆盖交互相机/参数；要看算法效果，应比较 direct-only、horizon trace、temporal accumulation 的分阶段输出。
- 教学定位：放入“屏幕空间 GI / Horizon Integral / Bitmask Visibility / Temporal Denoise”章节；后续导出 Buffer A/B/C/Image 对比和 keyboard 参数切换样例。

### 质量审计记录

复查日期：2026-07-08

- 分类结论：归入“屏幕空间 GI / G-buffer / horizon visibility bitmask / temporal denoise / keyboard-mouse interaction”。不归入 path tracing；它虽然做 global illumination 近似，但没有世界空间随机路径采样、Monte Carlo bounce 或 progressive path tracer 结构。
- 源码证据：Common 的 `Trace` 只服务于程序测试场和 G-buffer 生成；GI 主体在 Buffer B 读取 Buffer A 的屏幕空间属性，沿屏幕方向走样本，把样本遮挡角度写入 32-bit `BitMask`，用 `CountBits(SBitMask & (~BitMask))` 只累加新可见 horizon 区间。
- 多 pass 重点：Buffer A 写材质/发光、法线、深度和相机状态；Buffer B 做 horizon light gathering；Buffer C 做上一帧重投影、空间 denoise 和最多 64 帧累积；Buffer D 保存上一帧 G-buffer；Image 只做 ACES/gamma 输出。
- 运行与预览：不依赖外部媒体资源。默认静帧偏暗会低估间接光效果，教学截图应同时展示 Buffer B 的单帧噪声、Buffer C 的累积降噪和最终 Image。
- 学习拆法：先解释 G-buffer 里存的 packed color/normal/depth，再解释 horizon bitmask 如何近似遮挡，最后对比 path tracing 的差异：本例速度来自“只看屏幕已有信息”，代价是屏幕外光源、遮挡和历史错配不可避免。
