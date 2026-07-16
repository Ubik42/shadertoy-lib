# GLSL smallpt

```yaml
id: 4sfGDB
name: GLSL smallpt
author: Zavie
source_url: https://www.shadertoy.com/view/4sfGDB
local_folder: assets/love-top-1000/000184-4sfGDB-GLSL_smallpt
render_sample: artifacts/render-samples/4sfGDB-GLSL_smallpt.png
deep_status: reviewed_visual_and_code
```

## 简介

一个 GLSL 版 smallpt path tracer。它用解析 sphere 场景构造 Cornell box，在 buffer 中进行多材质路径追踪并跨帧累积样本，Image pass 只负责 gamma 校正显示。

## 视觉理解

截图是 Cornell box path tracing 场景：红色左墙、蓝色右墙、白色顶灯，地面上有一个镜面/玻璃小球和一个较大的半透明球。画面有明显 Monte Carlo 噪声，但全局光、彩色墙面反弹和焦散/反射已经可见。

左下角显示 `image:buffer, buffer:buffer`，说明它用自反馈 buffer 做跨帧累积。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::解析射线基元求交与最近命中
引用 公共逻辑::固定反弹随机路径积分与吞吐量更新
引用 公共逻辑::随机积分的跨帧累积与历史有效性
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    当前时间：标量，单位=秒；参与随机种子
    鼠标位置：二维位置，像素空间；控制相机位置
    Buffer A 历史：上一帧 RGBA；RGB=运行均值，alpha=累计样本数

输出
    Buffer A 当前状态：RGBA；RGB=更新后的线性均值，alpha=更新后的样本数
    最终颜色：RGBA，近似显示空间，alpha=1

核心数据
    历史累积状态：Buffer A 上一帧读、当前帧写；源码无首帧、尺寸或相机变化重置
    全局随机种子：标量；每像素初始化一次，四条路径及全部反弹连续调用 rand() 递增
    当前射线：起点与单位方向，世界空间
    路径通量 mask：线性 RGB 权重，单条路径跨最多 6 次反弹递推
    累计辐射 acc：线性 RGB，单条路径已收集的发光与直接光

Pass/模块依赖
    Buffer A 当前帧：从 iChannel0 读取 Buffer A 上一帧 4dXGR8，写回当前帧 4dXGR8
    Image 当前帧：从 iChannel0 读取 Buffer A 当前帧 4dXGR8，写最终 Image
    两个绑定均标为线性、clamp、vflip、非 sRGB、internal=byte；算法却要求 alpha 长期保存大于 1 的计数

顶层流程
    Buffer A：
        场景 = f建立九球康奈尔盒()
        全局随机种子 = 当前时间 + 屏幕尺寸.y * 当前像素.x / 屏幕尺寸.x + 当前像素.y / 屏幕尺寸.y
        相机 = f由鼠标建立康奈尔盒相机(鼠标位置, 屏幕尺寸)
        当前四样本和 = (0, 0, 0)
        对 样本编号 = 0..3：
            相机射线 = f由像素建立世界空间相机射线(当前像素, 屏幕尺寸, 相机)
            [1] 当前四样本和 += f追踪固定六跳路径(相机射线, 场景, 全局随机种子)
        [2] 上一帧均值, 上一帧样本数 = f读取历史累积状态(Buffer A 历史, 当前像素)
        当前样本数 = 上一帧样本数 + 4
        当前均值 = (上一帧均值 * 上一帧样本数 + 当前四样本和) / 当前样本数
        写 Buffer A 当前状态 = (当前均值, 当前样本数)
        首帧纹理内容没有显式初始化；源码直接把读值当有效历史

函数 f追踪固定六跳路径(
    初始射线：起点与单位方向<世界空间>,
    场景：九球记录数组,
    随机种子：可变标量状态
) -> 累计辐射<线性RGB>：
    当前射线 = 初始射线；累计辐射 = 0；路径通量 = 1；上次物体编号 = -1
    对 深度 = 0..5：
        [3] 命中 = f遍历九球跳过上次物体并取最近正根(当前射线, 上次物体编号)
        如果 未命中：停止并返回已有累计辐射
        命中点, 朝向法线 = f建立球面着色数据(当前射线, 命中)
        如果 命中.材质 == 漫反射：
            [4] 下一方向 = f用递增种子采样余弦半球(朝向法线, 随机种子)
            [5] 直接光 = f采样唯一球灯可见立体角(命中点, 命中.编号, 随机种子, 场景)
            累计辐射 += 路径通量 * 命中.发光 + 路径通量 * 命中.底色 * 直接光
            路径通量 *= 命中.底色；当前射线 = (命中点, 下一方向)
        否则如果 命中.材质 == 完美镜面：
            累计辐射 += 路径通量 * 命中.发光
            路径通量 *= 命中.底色；当前射线 = (命中点, reflect(当前射线.方向, 几何法线))
        否则：
            [6] 当前射线, 路径通量 = f按施里克概率选择补偿后的反射或折射(当前射线, 命中点, 几何法线, 路径通量, 随机种子)
        上次物体编号 = 命中.编号
    六跳耗尽后返回已有累计辐射；没有 Russian roulette

顶层流程续：
    Image：
        [7] 线性均值 = f读取当前帧Buffer均值(Buffer A 当前状态, 当前像素)
        最终颜色.rgb = pow(clamp(线性均值, 0, 1), 1 / 2.2)
        最终颜色.a = 1
```

### 逻辑梳理

一句话心智模型：Buffer A 每帧再追四条最多六跳的 smallpt 路径，把结果并入自反馈运行均值，Image 只读取当前均值并做截断 gamma 显示。

1. **建立反馈 Pass 协议。** Buffer A 从 `iChannel0` 读取上一帧自身，RGB 被解释为线性运行均值，alpha 被解释为累计样本数；当前帧写回后，Image 再读取这份新状态。源码没有首帧清零逻辑，而本地绑定还标为 byte，因此初始化内容和大于 1 的 alpha 计数都依赖宿主实际格式行为。
2. **用九个球统一表达场景。** 六个半径 `1e5` 的球近似 Cornell 盒墙面，两个小球分别提供完美镜面与电介质折射，第九个大球提供顶面发光。相机由鼠标位置建立，场景和相机共同成为每帧四条路径的固定几何输入。
3. **线性扫描最近命中。** 每条路径最多六跳，每跳遍历九球并跳过上次命中的编号，输出最近正根、命中点与朝向法线；无命中时没有环境光，只返回已有辐射。跳过上次物体虽避免自相交，却让玻璃内部射线不能再次命中同一球的出射面，折射语义因此有缺陷。
4. **按材质推进路径状态。** 漫反射用余弦半球方向并乘底色，镜面使用完美反射，折射按 IOR 1.5 的 Schlick 概率选择反射或透射并补偿抽样概率。`mask` 把后续能量带到下一跳，`acc` 只保存已经收集的发光与直接光；六跳耗尽保留 `acc`，没有 Russian roulette。
5. **在漫反射点主动采唯一顶灯。** 漫反射命中额外在近似灯球可见圆锥内取方向，再遍历九球确认首先命中编号 8，把立体角与余弦贡献加入累计辐射。普通路径仍可能自行命中灯，且两种策略没有 MIS；源码已注明该 next-event estimation 在 furnace test 中会增加过多能量。
6. **把四条新路径并入无效性未检测的历史。** Buffer A 使用 `(旧均值×旧计数+四样本和)/(旧计数+4)` 写回运行平均，但相机、鼠标和分辨率变化都不会重置。旧画面会烧入新视图，计数精度还受本地 byte 绑定边界影响。
7. **只显示当前累积均值。** Image 消费当前帧 Buffer A.rgb，先截断到 0..1，再做 `1/2.2` 次幂并令 alpha 为 1。它没有曝光、tone mapping 或标准 sRGB 分段，高于 1 的顶灯和高光会被压成同一白色，噪声则只能依靠前面的历史平均逐帧降低。

### 关键算法

**1. smallpt 的教学价值是把路径状态压缩到 `acc/mask/ray`。** `radiance()` 在最多六次反弹中分别维护累计辐射、路径通量与当前射线，符合[固定反弹随机路径积分与吞吐量更新](../公共逻辑/固定反弹随机路径积分与吞吐量更新.md)的经典骨架。每帧外层 `SAMPLES + min(0,iFrame)` 对非负帧号始终等于 4，所以真实预算就是四条路径，不会随帧号增采样。

**2. feedback 保存运行均值和样本数。** 更新式为 `(oldMean*oldCount+sum4)/(oldCount+4)`，与[随机积分的跨帧累积与历史有效性](../公共逻辑/随机积分的跨帧累积与历史有效性.md)的运行平均协议一致。源码自己说明 resize 不会重置，切换尺寸会把旧缩略图烧进新结果；相机变化同样会重影。本地 `shader.json` 把反馈采样器标为 `internal: byte`，而算法假设 alpha 能持续保存大于 1 的样本数；若运行时确实钳制为 8 位归一化值，计数会失真，这是本地预览必须核验的资源格式边界。

**3. 所有几何都统一为解析球求交。** 单球函数计算 `det=b²-|op|²+r²`，优先返回大于 `1e-3` 的近根，否则尝试远根；场景函数遍历九球取最小距离。参考[解析射线基元求交与最近命中](../公共逻辑/解析射线基元求交与最近命中.md)。每条满六跳路径有 6 次主场景查询；若六跳都是漫反射，还会有 6 次直接灯查询，共 12×9=108 次球求交，四条样本上界为 432 次。解析球没有 SDF 步进的收敛问题，失败状态是判别式为负、两个根都小于阈值或场景编号保持 `-1`。

**4. 漫反射和镜面是两种最小方向模型。** 漫反射用余弦半球采样，Lambert 的 `f*cos/pdf` 约掉后只需 `mask*=obj.c`；`SPEC` 则是完美 delta 反射。整个材质系统没有 GGX NDF、Smith 几何项、roughness、metallic、显式通用 PDF、IBL、预过滤环境图或 BRDF LUT，因此它是路径状态教学器，不是粗糙度金属度 PBR。

**5. 顶灯 next-event estimation 没有 MIS。** 漫反射顶点在近似灯体 `lightSourceVolume` 的可见圆锥内采方向，以 `omega=2π(1-cos_a_max)` 和 Lambert 余弦加入直接光，再遍历九球确认首先命中编号 8。与此同时普通余弦路径仍可能自行命中发光球，却没有计算两种策略的 PDF 和 MIS 权重；源码注释已明确 `ENABLE_NEXT_EVENT_PREDICTION` 在 furnace test 中会加出过多能量。它只针对一个灯做固定优化，也没有环境采样或多灯选择 PDF。

**6. 折射分支与固定停止共同限定玻璃效果。** `REFR` 用 IOR 1.5 和 Schlick Fresnel，在 `P=.25+.5Re` 下抽反射或折射，并以 `RP=Re/P`、`TP=(1-Re)/(1-P)` 补偿；全反射保留反射射线和原通量。miss 立即结束，六跳耗尽保留已有辐射，`DEPTH_RUSSIAN` 对应代码被注释，所以没有 Russian roulette。更严重的是查询会完全跳过上一命中球：这能避开自相交，却使玻璃球内部射线无法再次命中同一球的出射面。发光球命中后也不立即退出，只是把通量乘到零，可能继续空耗预算。

**7. Image 只有近似 gamma，没有 tone mapping。** Buffer A 中的计算按线性辐射组织，Image 执行 `pow(clamp(rgb,0,1),1/2.2)`；没有曝光、ACES、标准 sRGB 分段变换、预过滤环境图或颜色查找表。它能快速显示收敛结果，却会把所有超过 1 的顶灯和间接高光压成同一白色。

### 难点效果怎样形成

Cornell box 的全局光由“巨大球墙面的稳定解析命中 + 余弦漫反射多跳 + 红蓝墙面通量染色 + 镜面 delta 反射 + Fresnel 折射分支 + 跨帧运行平均”共同形成。顶灯显式采样让漫反射面更快出现照明，但玻璃和焦散仍主要依赖随机路径，且已知直接光会产生能量偏差。

关闭 `ENABLE_NEXT_EVENT_PREDICTION` 后，九球场景、漫反射颜色传递、镜面球和折射分支都仍保留，但墙面只有在随机余弦路径最终命中灯时才变亮，噪声会明显增加，同时注释所述的重复计能偏差消失。若只删除 Buffer A 对上一帧的读取，单帧仍会得到四路径的粗糙 Cornell 盒，却永远不会随时间收敛。

## 其他信息

### 可复用技巧

- 用大球模拟平面是 smallpt 经典技巧，能用统一 sphere intersection 表达 Cornell box。
- 自反馈 buffer 的 alpha 可保存累计样本数，RGB 保存累计均值。
- path tracer 文档要明确材质分支：diffuse、specular、refractive。
- 解析求交场景适合教学全局光，比 SDF raymarch 更直观。

### 局限

- 需要多帧收敛，自动截图仍有明显噪声。
- 原注释说明不支持 resize，累积 buffer 尺寸变化会破坏结果。
- 只支持固定球场景，不是通用 mesh/path tracing 管线。

### 历史 Pass 与数据流

这是 `Basic Montecarlo` 之后最适合读的经典 path tracer。两者都用 feedback buffer 做渐进收敛，但数据语义略有差别：`Basic Montecarlo` 在 buffer 里保存颜色总和和样本数；本例 Buffer A 保存累计均值和样本数，每帧用新样本更新均值。几何也从 SDF raymarch 换成 smallpt 的解析 sphere 场景，重点转向材质分支和路径状态机。

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Buffer A | buffer | `buffer_a.glsl` | 0:Buffer A self feedback / previous mean | 0:`4dXGR8` accumulated mean RGB + sample count |
| Image | image | `image.glsl` | 0:Buffer A accumulation | 0:`4dfGRr` gamma display |

数据流可以分成六层：

1. Scene setup：`initSpheres()` 用 9 个 sphere 构造 Cornell box。前 6 个半径 `1e5` 的大球模拟墙面，两个小球分别是镜面和折射材质，顶灯也是球。
2. Analytic intersection：`intersect(Sphere, Ray)` 解二次方程，`intersect(Ray, out t, out Sphere, avoid)` 遍历 9 个球并跳过刚命中过的 `avoid`，避免自相交。
3. Path state：`radiance()` 保存 `mask` throughput、`acc` radiance 和当前 `Ray`，最多走 `MAXDEPTH=6` 次。
4. Material branch：`DIFF` 用随机半球 `jitter()`，`SPEC` 完美反射，`REFR` 计算折射方向、Fresnel 反射率和概率分支。
5. Progressive accumulation：Buffer A 每帧跑 `SAMPLES=4` 条路径，读上一帧 `accum.rgb/accum.a`，用新样本更新均值和样本数。
6. Display：Image 不参与路径追踪，只把 buffer RGB clamp 到 0-1，再做 `pow(1/2.2)` gamma。

本例注释里有几个边界要直接写进教材：它基于 smallpt 与 David Cline slides；为了优化只考虑一个光源；Russian roulette 和 tent filter 没实现；`ENABLE_NEXT_EVENT_PREDICTION` 在炉膛测试里有已知能量过量问题；resize 不会重置累积，会把旧分辨率结果残留到新画面。

### 历史核心函数与带注释代码

`initSpheres()` 体现 smallpt 的经典教学技巧：用超大球模拟平面，这样 Cornell box 不需要 plane/box 求交，只用同一个 sphere intersection。

```glsl
#define DIFF 0
#define SPEC 1
#define REFR 2
#define NUM_SPHERES 9

struct Sphere {
    float r;
    vec3 p, e, c;
    int refl;
};

spheres[0] = Sphere(1e5, vec3(-1e5+1., 40.8, 81.6),
                    vec3(0.), vec3(.75, .25, .25), DIFF); // 左墙
spheres[6] = Sphere(16.5, vec3(27., 16.5, 47.),
                    vec3(0.), vec3(1.), SPEC);            // 镜面球
spheres[7] = Sphere(16.5, vec3(73., 16.5, 78.),
                    vec3(0.), vec3(.7, 1., .9), REFR);    // 折射球
```

解析球求交返回最近正根。外层 `intersect()` 遍历所有 sphere，找到最近命中，并把该 sphere 的完整材质信息带回 `radiance()`。

```glsl
float intersect(Sphere s, Ray r) {
    vec3 op = s.p - r.o;
    float b = dot(op, r.d);
    float det = b*b - dot(op, op) + s.r*s.r;
    if (det < 0.) return 0.;
    det = sqrt(det);
    return (b - det) > 1e-3 ? b - det :
           ((b + det) > 1e-3 ? b + det : 0.);
}
```

`jitter()` 负责在某个目标方向周围构造随机方向。漫反射时目标方向是表面法线，next event prediction 时目标方向是光源方向，折射分支不走它。

```glsl
vec3 jitter(vec3 d, float phi, float sina, float cosa) {
    vec3 w = normalize(d);
    vec3 u = normalize(cross(w.yzx, w));
    vec3 v = cross(w, u);
    return (u*cos(phi) + v*sin(phi)) * sina + w * cosa;
}
```

`radiance()` 是路径状态机。`mask` 是路径 throughput，`acc` 是已收集的 radiance；每次命中都用材质类型决定下一条 ray。

```glsl
vec3 radiance(Ray r) {
    vec3 acc = vec3(0.);
    vec3 mask = vec3(1.);
    int id = -1;
    for (int depth = 0; depth < MAXDEPTH; ++depth) {
        float t;
        Sphere obj;
        if ((id = intersect(r, t, obj, id)) < 0) break;
        vec3 x = t * r.d + r.o;
        vec3 n = normalize(x - obj.p);
        vec3 nl = n * sign(-dot(n, r.d));

        if (obj.refl == DIFF) {
            // 漫反射：可选直接采样顶灯，然后随机半球继续。
        } else if (obj.refl == SPEC) {
            acc += mask * obj.e;
            mask *= obj.c;
            r = Ray(x, reflect(r.d, n));
        } else {
            // 折射：计算 Fresnel 概率，在反射和透射之间随机选一支。
        }
    }
    return acc;
}
```

漫反射分支里，`ENABLE_NEXT_EVENT_PREDICTION` 会直接朝光源球采样一次。如果这条 shadow ray 命中顶灯球，就按光源立体角 `omega` 和 Lambert 项加入贡献。注释也说明这里只有一个光源，所以作者把通用 light loop 优化成固定光源。

```glsl
Sphere s = lightSourceVolume;
vec3 l0 = s.p - x;
float cos_a_max = sqrt(1. - clamp(s.r*s.r / dot(l0, l0), 0., 1.));
float cosa = mix(cos_a_max, 1., rand());
vec3 l = jitter(l0, 2.*PI*rand(), sqrt(1. - cosa*cosa), cosa);

if (intersect(Ray(x, l), t, s, id) == 8) {
    float omega = 2. * PI * (1. - cos_a_max);
    e += (s.e * clamp(dot(l, n),0.,1.) * omega) / PI;
}
```

折射分支是 smallpt 里最适合教学的部分：先判断是否发生全内反射；如果可以折射，就用 Schlick Fresnel 计算反射概率 `Re`，再构造 `P/RP/TP` 做概率补偿。源码注释说 Russian roulette 未实现，指的是没有按路径亮度提前终止；这里的 `rand()<P` 是 Fresnel 反射/折射分支抽样。

```glsl
float nc=1., nt=1.5;
float nnt=mix(nc/nt, nt/nc, float(a>0.));
float cos2t=1.-nnt*nnt*(1.-ddn*ddn);
r = Ray(x, reflect(r.d, n));
if (cos2t>0.) {
    vec3 tdir = normalize(r.d*nnt + sign(a)*n*(ddn*nnt+sqrt(cos2t)));
    float R0=(nt-nc)*(nt-nc)/((nt+nc)*(nt+nc));
    float c = 1.-mix(ddn,dot(tdir, n),float(a>0.));
    float Re=R0+(1.-R0)*c*c*c*c*c;
    float P=.25+.5*Re, RP=Re/P, TP=(1.-Re)/(1.-P);
    if (rand()<P) { mask *= RP; }
    else { mask *= obj.c*TP; r = Ray(x, tdir); }
}
```

Buffer A 的累积方式和 `Basic Montecarlo` 不同：它保存的是累计均值而不是总和。每帧新生成 `SAMPLES=4` 条路径，读上一帧 `accum.a` 作为样本数，再用加权平均更新 RGB。

```glsl
vec3 color = vec3(0.);
for (int i = 0; i < SAMPLES; ++i) {
    vec3 rd = normalize(.53135 * (iResolution.x/iResolution.y*uv.x * cx + uv.y * cy) + cz);
    color += radiance(Ray(camPos, rd));
}
vec4 accum = texture(iChannel0, fragCoord.xy / iResolution.xy);
float samples = accum.a + float(SAMPLES);
fragColor = vec4((accum.rgb * accum.a + color)/samples, samples);
```

Image pass 很薄，只显示结果：

```glsl
fragColor = vec4(pow(clamp(texture(iChannel0, fragCoord.xy / iResolution.xy).rgb,
                          0., 1.),
                     vec3(1./2.2)), 1.);
```

### 教学拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：相机射线与解析几何求交、多 Pass 管线、反馈 Buffer 与时间累积、反射、折射、Fresnel 与玻璃/水/晶体。难度 4，定位：进阶样本。

学习说明：

一个 GLSL 版 smallpt path tracer。它用解析 sphere 场景构造 Cornell box，在 buffer 中进行多材质路径追踪并跨帧累积样本，Image pass 只负责 gamma 校正显示。读者应先通过 `Basic Montecarlo` 建立 progressive accumulation，再用本例学习解析 sphere Cornell box、DIFF/SPEC/REFR 材质状态机和 Fresnel 抽样。

学习要点：
- 用大球模拟平面是 smallpt 经典技巧，能用统一 sphere intersection 表达 Cornell box。
- 自反馈 buffer 的 alpha 可保存累计样本数，RGB 保存累计均值。
- path tracer 文档要明确材质分支：diffuse、specular、refractive。
- 解析求交场景适合教学全局光，比 SDF raymarch 更直观。

练习方向：
- 第一阶段用 9 个 sphere 复刻 Cornell box。先只显示墙体、镜面球、折射球和顶灯的 id 色、法线与命中深度，理解“用超大球模拟平面”的 smallpt 结构如何让场景只需要一种解析求交函数。
- 第二阶段按顺序实现 `radiance()` 的材质分支。每次只打开 `DIFF`、`SPEC` 或 `REFR` 一种材质，显示当前 bounce 的 ray direction、throughput mask、累计 radiance 和命中材质，观察路径状态机如何工作。
- 第三阶段给 diffuse 分支加入余弦半球采样和顶灯 next event prediction。比较只靠随机反弹、直接采样顶灯、二者混合三种版本的噪声、能量偏差和收敛速度，记录源码中已知能量问题的影响。
- 第四阶段实现 progressive accumulation。Buffer A 的 alpha 保存累计样本数，RGB 保存累计均值；分别观察 1、16、64、256、1024 帧时 Cornell box 彩色反弹、镜面反射和玻璃焦散近似如何收敛。
- 第五阶段测试路径控制参数。调整 `SAMPLES`、最大路径深度、Fresnel 概率、是否补实现 Russian roulette 和是否重置累积，记录玻璃球、镜面球、漫反射墙面和顶灯周围噪声变化。
- 最后把它和 MIS Cornell/path tracing 样本对照：smallpt 更适合学路径状态、材质分支和跨帧累积；MIS 样本更适合学直接光采样权重。不要用单帧截图评价最终质量。
- 增加 smallpt scene inspector。9 个 sphere 的位置、半径、材质、是否为墙面/物体/灯和解析相交结果逐项显示。
- 做 radiance path debugger。每个 bounce 的命中物体、材质分支 DIFF/SPEC/REFR、ray direction、throughput mask、emission/direct light 和累计 radiance 记录成表。
- 建 progressive accumulation 面板。上一帧 RGB/alpha 样本数、新样本、累计均值、resize/reset 风险和 1/16/64/256/1024 帧收敛队列并排显示。
- 做材质分支对照。只漫反射、只镜面、只折射、三者混合、带/不带 next event prediction 的噪声和能量差异并排。
前端展示建议：
- 提供 Cornell sphere scene map，列出 9 个 sphere 的位置、半径、材质、是否为墙面/物体/灯和解析相交结果。
- 做 path-bounce table，记录每个 bounce 的命中物体、材质分支 DIFF/SPEC/REFR、ray direction、throughput mask、emission/direct light 和累计 radiance。
- 做 feedback-accumulation timeline：上一帧 RGB/alpha、新样本、累计均值、resize/reset 风险和 1/16/64/256/1024 帧收敛队列。
- 做材质分支对照：只漫反射、只镜面、只折射、三者混合、带/不带 next event prediction 的噪声和能量差异。
- 提供 material-branch toggles、sample-count scrubber 和“渐进式 path tracer 单帧噪声正常”提示。

### 二次复查记录

这篇适合放在“渐进式 path tracing / smallpt 移植”的基础章节。它的价值不在画面干净，而在把经典 smallpt 的核心结构搬到 GLSL：球体解析求交、Cornell box、大球模拟墙面、漫反射/镜面/折射三种材质、随机路径和 feedback buffer 跨帧累积。

场景由 9 个 sphere 构成。前 6 个半径 `1e5` 的巨大球模拟左右墙、前后墙、地面和天花板；第 6 个小球是镜面， 第 7 个小球是折射玻璃，第 8 个大球/光源提供顶灯。用球模拟平面让 `intersect()` 只需要一种解析求交函数，这正是 smallpt 适合教学的原因：几何系统极简，注意力集中在路径采样。

`radiance()` 是路径循环。每次命中后根据材质分三支：`DIFF` 用余弦半球随机方向，并可选 next event prediction 直接采样顶灯球体；`SPEC` 只做完美反射；`REFR` 计算折射方向和 Fresnel 反射概率，并在反射与折射之间随机选择；源码注释明确 Russian roulette 未实现。`mask` 保存路径 throughput，`acc` 累积发光和直接采样贡献。

Buffer A 负责 progressive accumulation。每帧每像素跑 `SAMPLES=4` 条路径，从 iChannel0 读取上一帧累计均值和样本数 `accum.a`，再用 `(accum.rgb * accum.a + color) / samples` 更新平均值。Image pass 只把 buffer 结果 clamp 后做 `pow(1/2.2)` 显示。这个结构能解释为什么截图有噪声：它依赖时间收敛，单帧或少帧预览不会干净。

手册中可把它和 `Path tracing cornellbox with MIS` 对照：`smallpt` 用 feedback buffer 累积、多材质和折射，适合讲路径状态；`MIS Cornell` 单 pass、无累积、材质简单，但重点讲面积光直接采样和 MIS 权重。二者合起来能构成“从最小 path tracer 到降噪采样策略”的学习路线。

### 质量审计记录

审计结论：这篇应归入 progressive path tracing / smallpt GLSL port / feedback accumulation。它是学习路径追踪状态机的基础案例，不是通用 mesh renderer 或稳定降噪成品。

教学手册中建议按 smallpt 主循环讲：`initSpheres` 用 9 个球构造 Cornell box，其中 6 个超大球模拟墙面，两个物体球分别为镜面和折射，顶灯也是球；`radiance` 循环保存 `mask` throughput 和 `acc` radiance，材质分为 `DIFF/SPEC/REFR` 三支。漫反射用随机半球并可启用 next event prediction 直接采样顶灯；镜面只反射；折射使用 Fresnel 概率在反射和透射之间随机选择。Buffer A 读取上一帧 `accum.a` 作为样本数，把新样本并入累计均值。

质量边界：源码未见明确许可证，且注释说明基于 Kevin Beason smallpt 与 David Cline slides。作者还标注 next event estimation 有已知能量问题，Russian roulette 和 tent filter 未实现，resize 不会重置累积。知识库应把噪声和多帧收敛作为核心现象，而不是要求单帧截图干净。
