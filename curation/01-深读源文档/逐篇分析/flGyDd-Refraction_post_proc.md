# Refraction + post proc

```yaml
id: flGyDd
name: Refraction + post proc
author: mrange
source_url: https://www.shadertoy.com/view/flGyDd
local_folder: assets/love-top-1000/000166-flGyDd-Refraction_post_proc
render_sample: artifacts/render-samples/flGyDd-Refraction_post_proc.png
deep_status: reviewed_visual_and_code
```

## 简介

一个实时 SDF 折射和后处理示例。它用有限 bounce、内外侧 marching、Fresnel、Beer 吸收和 bloom，把简单 torus/球体做成玻璃感强的画面。

## 视觉理解

截图是蓝色地平线前的透明玻璃环/球体组合，主体有清晰折射、反射和后处理光晕。画面不像严格路径追踪，而是实时 SDF 多次反弹加 bloom 的干净 demo。

## 代码理解与教学拆解

### 完整带中文注释源码

本例以三个短 pass 展示完整工程边界：Buffer A 只负责 SDF 透明光路，Buffer B 只扩散高亮，Image 只做显示变换。代码保留本地源码的函数顺序，中文注释标出每个状态和 Pass 的职责。

#### Buffer A：有限 bounce 的透明 SDF 主渲染

```glsl
#define PI 3.141592654
#define TAU (2.0 * PI)
#define TIME iTime
#define RESOLUTION iResolution
#define ROT(a) mat2(cos(a), sin(a), -sin(a), cos(a))
#define TOLERANCE 0.0001
#define MAX_RAY_LENGTH 20.0
#define MAX_RAY_MARCHES 60
#define NORM_OFF 0.001
#define MAX_BOUNCES 6

// df() 每次查询都会重置/输出当前最近物体的材质与吸收参数。
mat3 g_rot = mat3(1.0);
vec3 g_mat = vec3(0.0);
vec3 g_beer = vec3(0.0);

const vec4 hsv2rgb_K = vec4(1.0, 2.0/3.0, 1.0/3.0, 3.0);
vec3 hsv2rgb(vec3 c) {
    vec3 p = abs(fract(c.xxx + hsv2rgb_K.xyz) * 6.0 - hsv2rgb_K.www);
    return c.z * mix(hsv2rgb_K.xxx, clamp(p - hsv2rgb_K.xxx, 0.0, 1.0), c.y);
}
#define HSV2RGB(c) (c.z * mix(hsv2rgb_K.xxx, clamp(abs(fract(c.xxx + hsv2rgb_K.xyz) * 6.0 - hsv2rgb_K.www) - hsv2rgb_K.xxx, 0.0, 1.0), c.y))

const float hoff = 0.0;
const vec3 skyCol = HSV2RGB(vec3(hoff+0.6, 0.86, 1.0));
const vec3 glowCol = HSV2RGB(vec3(hoff+0.065, 0.8, 6.0));
const vec3 diffuseCol = HSV2RGB(vec3(hoff+0.6, 0.85, 1.0));
const vec3 lightPos = vec3(0.0, 10.0, 0.0);
const float initt = 0.1; // 每次命中后的起点偏移，避免下一轮再次命中同一表面

float box(vec2 p, vec2 b) {
    vec2 d = abs(p) - b;
    return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
}
float rayPlane(vec3 ro, vec3 rd, vec4 p) {
    return -(dot(ro, p.xyz) + p.w) / dot(rd, p.xyz);
}
mat3 rot_z(float a) {
    float c = cos(a), s = sin(a);
    return mat3(c,s,0, -s,c,0, 0,0,1);
}
mat3 rot_y(float a) {
    float c = cos(a), s = sin(a);
    return mat3(c,0,s, 0,1,0, -s,0,c);
}
mat3 rot_x(float a) {
    float c = cos(a), s = sin(a);
    return mat3(1,0,0, 0,c,s, 0,-s,c);
}
float sphere(vec3 p, float r) { return length(p) - r; }
float flatTorus(vec3 p, vec2 dim) {
    float d = length(p.xy) - dim.x;
    d = abs(d) - dim.y;
    vec2 w = vec2(d, abs(p.z) - dim.y);
    return min(max(w.x, w.y), 0.0) + length(max(w, 0.0));
}

// 环境同时提供背景和反射/折射 ray 最终没有命中时的颜色。
vec3 skyColor(vec3 ro, vec3 rd) {
    vec3 col = clamp(vec3(0.0025 / abs(rd.y)) * skyCol, 0.0, 1.0);
    float tp0 = rayPlane(ro, rd, vec4(vec3(0.0, 1.0, 0.0), 4.0));
    float tp1 = rayPlane(ro, rd, vec4(vec3(0.0, -1.0, 0.0), 6.0));
    if (tp1 > 0.0) {
        vec2 pp = (ro + tp1*rd).xz;
        float db = box(pp, vec2(6.0, 9.0)) - 1.0;
        col += vec3(4.0) * skyCol * rd.y*rd.y * smoothstep(0.25, 0.0, db);
        col += vec3(0.8) * skyCol * exp(-0.5 * max(db, 0.0));
    }
    if (tp0 > 0.0) {
        float ds = length((ro + tp0*rd).xz) - 0.5;
        col += vec3(0.25) * skyCol * exp(-0.5 * max(ds, 0.0));
    }
    return clamp(col, 0.0, 10.0);
}

// 三个不同朝向的扁 torus 加一个球；最近距离对应的材质通过全局变量带出。
float df(vec3 p) {
    p *= g_rot;
    vec3 p0 = p, p1 = p, p2 = p;
    p1.zx *= ROT(0.5);
    p2.zy *= ROT(1.0);
    const float w = 0.2, rnd = 0.025;
    float d0 = flatTorus(p0, vec2(2.0, w)) - rnd;
    float d1 = flatTorus(p1, vec2(1.4, w)) - rnd;
    float d2 = flatTorus(p2, vec2(0.8, w)) - rnd;
    float d3 = sphere(p, 0.4);
    vec3 mat = vec3(0.9, 0.5, 0.8); // 透射权重、反射权重、IOR
    vec3 beer = -2.5 * HSV2RGB(vec3(0.025, 0.925, 1.0));
    float d = min(d0, min(d1, d2));
    if (d3 < d) {
        beer = -10.0 * HSV2RGB(vec3(0.06, 0.65, 1.0));
        d = d3;
    }
    g_mat = mat;
    g_beer = beer;
    return d;
}

// 以中心差分从距离场重建法线。
vec3 normal(vec3 pos) {
    vec2 eps = vec2(NORM_OFF, 0.0);
    return normalize(vec3(
        df(pos+eps.xyy) - df(pos-eps.xyy),
        df(pos+eps.yxy) - df(pos-eps.yxy),
        df(pos+eps.yyx) - df(pos-eps.yyx)
    ));
}

// dfactor=1 找外表面；dfactor=-1 时把内部负距离翻成正步长来找出口。
float rayMarch(vec3 ro, vec3 rd, float dfactor, out int ii) {
    float t = 0.0;
    ii = MAX_RAY_MARCHES;
    for (int i = 0; i < MAX_RAY_MARCHES; ++i) {
        if (t > MAX_RAY_LENGTH) { t = MAX_RAY_LENGTH; break; }
        float d = dfactor * df(ro + rd*t);
        if (d < TOLERANCE) { ii = i; break; }
        t += d;
    }
    return t;
}

// 主状态机：每轮命中后把 ray 留在同一介质或穿过边界，并累计能量。
vec3 render(vec3 ro, vec3 rd) {
    vec3 agg = vec3(0.0);
    vec3 ragg = vec3(1.0);
    bool isInside = df(ro) < 0.0;
    for (int bounce = 0; bounce < MAX_BOUNCES; ++bounce) {
        float dfactor = isInside ? -1.0 : 1.0;
        if (min(ragg.x, min(ragg.y, ragg.z)) < 0.025) break; // 能量早停
        int iter;
        float st = rayMarch(ro, rd, dfactor, iter);
        vec3 mat = g_mat;
        if (st >= MAX_RAY_LENGTH) { agg += ragg * skyColor(ro, rd); break; }

        vec3 sp = ro + rd*st;
        vec3 sn = dfactor * normal(sp); // 始终令法线朝当前介质外侧
        float fre = 1.0 + dot(rd, sn);
        fre = mix(0.1, 1.0, fre*fre); // 简化 Fresnel
        vec3 ld = normalize(lightPos - sp);
        vec3 ref = reflect(rd, sn);
        float re = mat.z;
        vec3 refr = refract(rd, sn, !isInside ? re : 1.0/re);
        vec3 col = diffuseCol * max(dot(ld, sn), 0.0) * max(dot(ld, sn), 0.0) * (1.0-mat.x);
        col += skyColor(sp, ref) * mat.y * fre * smoothstep(1.0, 0.9, fre);
        if (isInside) ragg *= exp(-st * g_beer); // Beer 吸收仅发生在介质内部
        agg += ragg * col;

        if (refr == vec3(0.0)) rd = ref; // 全反射：不切换介质
        else {
            ragg *= mat.x;
            isInside = !isInside;
            rd = refr;
        }
        ro = sp + initt * rd;
    }
    return agg;
}

vec3 effect(vec2 p) {
    g_rot = rot_x(-0.3*TIME) * rot_z(0.5*TIME);
    vec3 ro = 0.9 * vec3(0.0, 2.0, 5.0);
    vec3 ww = normalize(-ro);
    vec3 uu = normalize(cross(vec3(0.0, 1.0, 0.0), ww));
    vec3 vv = normalize(cross(ww, uu));
    vec3 rd = normalize(-p.x*uu + p.y*vv + tan(TAU/6.0)*ww);
    return render(ro, rd);
}
void mainImage(out vec4 fragColor, in vec2 fragCoord) {
    vec2 q = fragCoord / RESOLUTION.xy;
    vec2 p = -1.0 + 2.0*q;
    p.x *= RESOLUTION.x / RESOLUTION.y;
    fragColor = vec4(effect(p), 1.0);
}
```

#### Buffer B：只把 Buffer A 的高亮做旋转采样扩散

```glsl
#define TIME iTime
#define RESOLUTION iResolution
#define ROT(a) mat2(cos(a), sin(a), -sin(a), cos(a))
#define PI 3.141592654
#define TAU (2.0 * PI)
const mat2 brot = ROT(2.399);

vec3 dblur(vec2 q, float rad) {
    vec3 acc = vec3(0.0);
    vec2 pixel = vec2(0.0025 * RESOLUTION.y / RESOLUTION.x, 0.0025);
    vec2 angle = vec2(0.0, rad);
    rad = 1.0;
    for (int j = 0; j < 30; ++j) {
        rad += 1.0 / rad;
        angle *= brot; // 黄金角式旋转，避免采样沿固定方向出现条纹
        acc += clamp(texture(iChannel1, q + pixel*(rad-1.0)*angle).xyz, 0.0, 10.0);
    }
    return acc / 30.0;
}
void mainImage(out vec4 fragColor, in vec2 fragCoord) {
    vec2 q = fragCoord / RESOLUTION.xy;
    vec2 p = -1.0 + 2.0*q;
    vec2 q2 = 0.5 + 0.5*(0.9*p);
    p.x *= RESOLUTION.x / RESOLUTION.y;
    float pp = smoothstep(0.0, 1.0, sin(0.25*TAU*TIME));
    float bf = mix(0.66, 0.75, pp) * smoothstep(mix(0.65, 0.85, pp), 0.0, dot(p,p));
    vec3 bcol = bf > 0.05 ? dblur(q2, mix(0.5, 1.0, pp)) : vec3(0.0);
    fragColor = vec4(texture(iChannel0, q).xyz + bcol*bf, 1.0);
}
```

#### Image：ACES 近似和 sRGB 输出

```glsl
vec3 sRGB(vec3 t) {
    return mix(1.055*pow(t, vec3(1.0/2.4)) - 0.055,
               12.92*t, step(t, vec3(0.0031308)));
}
vec3 aces_approx(vec3 v) {
    v = max(v, 0.0) * 0.6;
    return clamp((v*(2.51*v+0.03))/(v*(2.43*v+0.59)+0.14), 0.0, 1.0);
}
void mainImage(out vec4 fragColor, in vec2 fragCoord) {
    vec3 col = texture(iChannel0, fragCoord / iResolution.xy).xyz;
    fragColor = vec4(sRGB(aces_approx(col)), 1.0);
}
```

### Pass 与数据流

这篇是 `IcePrimitives` 之后的紧凑变体：它没有 slider，也不展示很多基元，而是用很少的代码把“透明 SDF 内外状态机 + 后处理 glow”拆成三个 pass。学习时要把玻璃主体和 bloom 分开看，主体的折射来自 Buffer A，画面高级感很大一部分来自 Buffer B 的模糊扩散和 Image pass 的 ACES/sRGB。

| Pass | 输入 | 输出 | 教学作用 |
|---|---|---|---|
| Buffer A | 无外部纹理 | 透明 torus/球体的 raw HDR color | `df()` 组合几何并写 `g_mat/g_beer`，`render()` 用最多 6 次 bounce 维护 inside/outside、反射、折射和 Beer 吸收。 |
| Buffer B | `iChannel0 = Buffer A`、`iChannel1 = Buffer B` | bloom/blur 后的 HDR color | `dblur()` 用 30 次旋转采样扩散高亮，形成折射体周围的光晕。 |
| Image | `iChannel0 = Buffer B` | 最终 LDR color | `aces_approx()` 压缩 HDR，再做 sRGB 输出。 |

Buffer A 的数据流是：相机 ray -> `render()` -> 当前是否在介质内 -> 带 `dfactor` 的 raymarch -> 命中点材质副作用 `g_mat/g_beer` -> Fresnel/反射/折射 -> 如果在内部就按行进距离 Beer 衰减 -> 更新 ray 和 inside 状态。Buffer B/Image 不改变几何光路，只负责让高亮更像镜头里的发光玻璃。

### 核心函数与带注释代码

`df()` 是短 shader 里常见的“距离查询顺便写材质”模式。它不只返回距离，还把最近几何对应的折射/反射参数和吸收颜色写到全局变量，供命中后使用。

```glsl
vec3 g_mat  = vec3(0.0);
vec3 g_beer = vec3(0.0);

float df(vec3 p)
{
    // 旋转空间里组合三个 flat torus 和一个 sphere。
    // 选出最近距离时，同时更新 mat / beer。
    g_mat = mat;   // 材质参数，后续用于反射/折射权重和 IOR
    g_beer = beer; // 内部传播吸收色
    return d;
}
```

内部/外部出口追踪靠 `dfactor` 完成。外部追踪使用正距离；光线已经在物体内部时，距离值为负，所以乘以 `-1` 才能继续向出口推进。

```glsl
float rayMarch(vec3 ro, vec3 rd, float dfactor, out int ii)
{
    float t = MIN_RAY_LENGTH;
    for (ii = 0; ii < MAX_RAY_MARCHES; ++ii)
    {
        float d = dfactor * df(ro + rd * t);
        if (d < TOLERANCE || t > MAX_RAY_LENGTH) break;
        t += d;
    }
    return t;
}
```

`render()` 是这篇的核心状态机。它用 `isInside` 决定当前 ray 应该找入口还是出口，用 `dfactor * normal` 保证法线朝当前介质外侧，再用 `refract()` 的成功/失败决定是切换介质还是走全反射。

```glsl
bool isInside = df(ro) < 0.0;

for (int bounce = 0; bounce < MAX_BOUNCES; ++bounce)
{
    float dfactor = isInside ? -1.0 : 1.0;
    float st = rayMarch(ro, rd, dfactor, iter);

    vec3 sp = ro + rd * st;
    vec3 sn = dfactor * normal(sp); // 内部出射时翻转法线

    float fre = 1.0 + dot(rd, sn);
    fre *= fre;
    fre = mix(0.1, 1.0, fre);       // 近似 Fresnel

    vec3 ref  = reflect(rd, sn);
    vec3 refr = refract(rd, sn, !isInside ? mat.z : 1.0 / mat.z);

    if (isInside)
        ragg *= exp(-st * g_beer);  // 内部路径越长，吸收越强

    if (dot(refr, refr) == 0.0)
        rd = ref;                   // 折射失败，按全反射继续
    else
    {
        ragg *= mat.x;
        isInside = !isInside;       // 穿过边界后切换介质状态
        rd = refr;
    }

    ro = sp + INIT_DISTANCE * rd;   // 偏移，避免自命中
}
```

Buffer B 的后处理要单独看。它不是透明体求交的一部分，而是把 Buffer A 的高亮沿旋转方向采样扩散：

```glsl
vec3 dblur(vec2 q, float rad)
{
    vec3 acc = vec3(0.0);
    vec2 pixel = vec2(0.0025 * RESOLUTION.y / RESOLUTION.x, 0.0025);
    vec2 angle = vec2(0.0, rad);

    for (int j = 0; j < 30; ++j)
    {
        rad += 1.0 / rad;
        angle *= brot; // 旋转采样方向，形成柔和的 directional blur。
        vec4 col = texture(iChannel1, q + pixel * (rad - 1.0) * angle);
        acc += clamp(col.xyz, 0.0, 10.0);
    }
    return acc / 30.0;
}

col = texture(iChannel0, q).xyz; // raw transparent render
col += bcol * bf;                // 只把高亮/径向区域扩散出来
```

Image pass 最后做 tone mapping：

```glsl
vec3 col = texture(iChannel0, q).xyz;
col = aces_approx(col);
col = sRGB(col);
fragColor = vec4(col, 1.0);
```

### 教学拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、SDF 基元、布尔组合与 Raymarching。难度 4，定位：核心样本。

学习说明：

一个实时 SDF 折射和后处理示例。它用有限 bounce、内外侧 marching、Fresnel、Beer 吸收和 bloom，把简单 torus/球体做成玻璃感强的画面。

学习要点：
- 学习主线是实时 SDF 折射状态机：进入透明体、内部 marching、出射、反射/折射切换。
- `isInside` 决定 distance factor 的符号，光线在物体内部时需要反向解释距离场来寻找出射面。
- 命中后用朝当前介质外侧的法线计算 Fresnel、反射方向和 `refract`，再决定下一段 ray。
- Beer 吸收只按内部路径长度做 `exp(-distance * g_beer)` 衰减，成本低但能明显增加厚度感。
- 三 pass 分工清楚：Buffer A 做透明体 bounce，Buffer B 做 blur/bloom，Image 做 ACES 与 sRGB 输出。

练习方向：
- 第一阶段写单玻璃球。只实现外部命中、法线、Fresnel 反射和一次 `refract`，把背景设成棋盘或渐变来观察折射偏移，不加 bloom。
- 第二阶段加入介质状态。加入 `isInside` 和累计内部距离两个状态，让 ray 进入球内后继续 march 到出射面，并输出 inside/outside、法线朝向和 bounce 次数调试色。
- 第三阶段加入 Beer 吸收。按内部行进距离做 `exp(-distance * absorb)`，对比无吸收、弱吸收、强吸收三组，记录厚玻璃边缘和薄中心的颜色差异。
- 第四阶段拆能量权重。把反射颜色、折射颜色、Fresnel 权重和 Beer 权重分别输出成调试画面，检查高光是否来自权重设计而不是重复叠加过曝。
- 第五阶段扩展到 torus/多物体。把球换成 torus 或球+环，观察内部 marching、出射和最大 bounce 限制在复杂形体上如何失效或变贵。
- 第六阶段拆三 pass。Buffer A 只做透明体 bounce，Buffer B 只做高亮提取和模糊，Image pass 只做 tonemap 与 sRGB，练习把主体渲染和镜头后处理拆开。
- 第七阶段写近似边界。标注它是实时近似流程：单 ray 多次转向不能等价路径追踪，迁移到复杂场景时要先限制折射层数和最大行进距离。
- 做介质状态时间线：每个 bounce 记录 inside/outside、命中距离、法线方向、反射/折射选择、Beer 累积和当前 ray direction。透明体 shader 最容易错在状态切换。
- 建立内部/外部法线测试：球体、torus、薄壳三种几何下显示 `sn=dfactor*normal`，检查进入和出射时法线是否朝向当前介质外侧。
- 分离吸收与后处理：关闭 Beer 只看透明偏移，关闭 bloom 只看折射主体，再开启二者对照。玻璃厚度感和发光高级感来自不同层。
- 做最大 bounce 表：1、2、4、6、10 次 bounce 下记录漏光、黑块、成本和过曝。实时透明体要有明确的层数预算。
- 前端学习页建议显示 Buffer A/Buffer B/Image 三个 pass 输出，并提供 bounce 调试表，方便区分透明体求交和后处理光晕。

案例关系：

- 继承骨架：它继承 `IcePrimitives` 和 `a study of glass` 的 inside/outside SDF 追踪思想，核心仍是“进入后翻转距离语义，找到出口，再根据 Fresnel/Beer 合成”。
- 自身差异：本篇把几何压缩成 flat torus + sphere，把材质参数通过 `g_mat/g_beer` 副作用传出，并把画面完成度交给 Buffer B bloom 和 Image tone mapping。
- 学习价值：适合作为“实时透明状态机最小工程版”。它比 `IcePrimitives` 少 UI 和多 primitive 展示，比 `Multiple Transparency` 少 ray stack 管理，刚好用来练习单 ray 多次转向和 pass 拆分。
- 边界提醒：它不是物理正确路径追踪，也不是多透明物体排序方案。反射/折射选择、Fresnel 和 Beer 都是实时近似，成本和视觉收益受 `MAX_BOUNCES` 强烈限制。

前端展示建议：提供 BufferA/BufferB/Image pass split、inside-outside state overlay、refractive-bounce table、Beer absorption graph、bloom toggle stack、bounce-budget chart、CC0/license-note badge 和“实时 SDF 折射状态机 + bloom 后期”提示。每次 bounce 显示 inside/outside、dfactor、hit distance、normal、Fresnel、reflection direction、refraction direction、Beer 累积和下一段 ray；同时展示 `df()` 顺便写出的 `g_mat/g_beer`，说明短 shader 的材质传递方式。

## 其他信息

### 可复用技巧

- 折射 SDF 需要显式记录光线是否在物体内部，并反转 distance marching 方向。
- Beer 吸收可以只按内部行进距离指数衰减，成本低但能明显增加玻璃厚度感。
- 主渲染和 bloom 分 pass 写，Image pass 只做 tonemap，结构清晰且便于调试。

### 局限

- 反射/折射选择是实时近似，不是能量严格守恒的路径追踪。
- 场景几何少，主要价值在折射流程和后处理，而不是复杂建模。

### 二次复查记录

这篇适合放在“实时折射 SDF + 后处理”的小节。它的几何只有几个旋转扁 torus 和一个球，但画面有很强的玻璃厚度、内部色散感和 bloom。学习重点是有限 bounce 如何在 SDF 里处理进入/离开透明体，而不是复杂建模。

Buffer A 是主渲染。`df()` 在旋转空间里组合三个不同朝向的 flat torus 和一个 sphere，同时通过全局 `g_mat` 与 `g_beer` 写出材质反射/折射参数和 Beer 吸收颜色。这个写法不是最纯净的函数式 SDF，但在短 shader 中很常见：距离查询顺便更新当前最近材质，让后续命中点能拿到吸收参数。

`render()` 的关键状态是 `isInside` 和 `ragg`。如果起点在物体内部，就把 `dfactor` 设为 -1，让 `rayMarch()` 沿负距离场寻找出射面；外部时正常 marching。每次命中后用 `sn = dfactor * normal(sp)` 保证法线朝当前介质外侧，再计算 Fresnel 近似、反射方向和折射方向。如果折射方向为零就反射，否则切换 inside 状态并沿折射方向继续。

Beer 吸收只在内部传播时发生：`ragg *= exp(-st*g_beer)`。这让透明体越厚、内部路径越长，颜色衰减越强。后续 Buffer B 用 30 次旋转采样做 directional blur/bloom，Image pass 再用 ACES 近似和 sRGB 转换输出。也就是说，画面“发光玻璃”的一半来自光线流程，另一半来自后处理把高亮扩散出来。

手册中可把它作为 `Multiple Transparency` 的简化前置练习：先理解 inside/outside、反转 marching、Fresnel 和 Beer 吸收，再去看多对象 ray stack。它不追求严格能量守恒，但非常适合快速搭建实时玻璃、能量环、透明 logo 或抽象折射装置。

### 质量审计记录

审计结论：这是一个 CC0 声明的实时 SDF 折射 + 后处理案例，三 pass 结构清楚：Buffer A 负责透明体 bounce，Buffer B 负责 blur/bloom，Image 做 ACES 与 sRGB 输出。它适合放在玻璃材质和多 pass 后处理的交叉位置。

教学拆解应优先讲状态机而不是几何：`isInside` 决定 marching 符号，命中后用外侧法线计算 Fresnel、反射和 `refract`，进入内部后按路径长度用 `exp(-st*g_beer)` 做 Beer 吸收。`g_mat/g_beer` 由距离函数顺便写出，是短 shader 常见的材质传递方式。

质量边界：反射/折射切换和能量分配是实时近似，不是物理正确路径追踪；源码里包含若干外部小函数的单独 license 注释，归档时应保留。学习手册中可把它作为透明体入门，不要把它等同于完整多层透明排序或色散模拟。
