# Path tracing cornellbox with MIS

```yaml
id: 4lfcDr
name: Path tracing cornellbox with MIS
author: cschied
source_url: https://www.shadertoy.com/view/4lfcDr
local_folder: assets/love-top-1000/000149-4lfcDr-Path_tracing_cornellbox_with_MIS
thumbnail: assets/love-top-1000/000149-4lfcDr-Path_tracing_cornellbox_with_MIS/thumbnail.jpg
render_sample: artifacts/render-samples/4lfcDr-Path_tracing_cornellbox_with_MIS.png
deep_status: reviewed_visual_and_code_path_tracing
```

## 简介

Cornell Box MIS 路径追踪 shader。它在单个 image pass 中手写几何求交、TEA 随机数、余弦半球采样、面积光 next event estimation 和 BRDF/light 双策略 MIS，是学习小型 GLSL path tracer 的高密度参考。

## 视觉理解

本地截图是典型 Cornell Box：左红墙、右绿墙、灰色地面和天花板，顶部矩形面积光，室内有一个高长方体和一个低方体。画面有明显 Monte Carlo 噪声，这是单帧每像素 32 samples、3 次 bounce 的路径追踪结果；顶部光源周围和墙角能看到间接光与软阴影。

原始标签包括：cornellbox、pathtracing、mis。原始描述是 path tracing in the cornell box。

## 代码理解与教学拆解

### Pass 与数据流

这是 `Simple path tracer` 之后的下一步：它仍然是单 Image pass、硬编码 Cornell Box、单帧多样本，但不再只做“是否主动采光”的对照，而是在同一个 bounce 内把 next event estimation 与 BRDF sampling 两种估计器合并。学习重点是：同一条直接光路径既可能由“采面积光”得到，也可能由“采 BRDF 后碰到灯”得到，因此需要用两个 PDF 的相对大小分配贡献。

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

数据流可以分成七层：

1. Render constants：`NUM_SAMPLES=32`、`NUM_BOUNCES=3`，没有 feedback buffer，所以噪声只靠单帧 sample 数压低。
2. Light state：`light_size`、`light_area`、`light_position`、`light_normal` 和 `light_albedo.a` 在 `mainImage()` 初始化；矩形面积光随时间在顶部移动。
3. Random stream：`flat_idx` 加 sample seed，经 `encrypt_tea()` 得到每像素每样本随机数，驱动相机 jitter、光源采样和 BRDF 采样。
4. Local sampling：`sample_cos_hemisphere()` 在局部坐标采余弦半球，`construct_ONB_frisvad()` 把局部方向转到世界空间。
5. Scene and visibility：`intersect_light()`、`intersect_box()`、`intersect_plane()` 组成 Cornell box、两个盒子和矩形灯；`test_visibility()` 用同一套求交判断点到灯采样点是否无遮挡。
6. `pt_mis()` path state：`contrib` 累计 radiance，`tp` 是 throughput；每个 bounce 先做 NEE 分支，再做 BRDF 分支，二者都计算另一种策略的 PDF。
7. Display：`mainImage()` 每像素 32 samples 调 `pt_mis()`，最后 `pow(..., 1/2.2)` gamma 输出。

和相邻案例的关系：`Simple path tracer` 只显示主动采光降低噪声，不补 PDF；本例开始讲 `light_pdf`、`brdf_pdf` 和 balance heuristic；`Direct Light using MIS` 把直接光估计器做成三栏对照；`Veach 1997 Fig 9.4` 再扩展到多光源、多粗糙度与 power heuristic。

### 核心函数与带注释代码

随机数由 TEA hash 生成。`flat_idx` 固定像素，`seed++` 区分同一像素内的多次采样，适合单 pass 中得到稳定且分布较好的 sample stream。

```glsl
void encrypt_tea(inout uvec2 arg) {
    uvec4 key = uvec4(0xa341316c, 0xc8013ea4, 0xad90777d, 0x7e95761e);
    uint v0 = arg[0], v1 = arg[1];
    uint sum = 0u;
    uint delta = 0x9e3779b9u;
    for (int i = 0; i < 32; i++) {
        sum += delta;
        v0 += ((v1 << 4) + key[0]) ^ (v1 + sum) ^ ((v1 >> 5) + key[1]);
        v1 += ((v0 << 4) + key[2]) ^ (v0 + sum) ^ ((v0 >> 5) + key[3]);
    }
    arg[0] = v0; arg[1] = v1;
}

vec2 get_random() {
    uvec2 arg = uvec2(flat_idx, seed++);
    encrypt_tea(arg);
    return fract(vec2(arg) / vec2(0xffffffffu));
}
```

BRDF 采样用余弦半球。`sample_disk()` 先把随机数映射到单位圆盘，`sample_cos_hemisphere()` 把圆盘提升成局部半球方向，`construct_ONB_frisvad()` 用命中法线构造正交基。这样 BRDF 分支可以直接写成 `normalize(onb * sample_cos_hemisphere(...))`。

```glsl
vec3 sample_cos_hemisphere(vec2 uv) {
    vec2 disk = sample_disk(uv);
    return vec3(disk.x, sqrt(max(0.0, 1.0 - dot(disk, disk))), disk.y);
}

mat3 construct_ONB_frisvad(vec3 normal) {
    mat3 ret;
    ret[1] = normal;
    if (normal.z < -0.999805696) {
        ret[0] = vec3(0.0, -1.0, 0.0);
        ret[2] = vec3(-1.0, 0.0, 0.0);
    } else {
        float a = 1.0 / (1.0 + normal.z);
        float b = -normal.x * normal.y * a;
        ret[0] = vec3(1.0 - normal.x * normal.x * a, b, -normal.x);
        ret[2] = vec3(b, 1.0 - normal.y * normal.y * a, -normal.y);
    }
    return ret;
}
```

面积光是一个顶部矩形。`sample_light()` 直接在矩形内均匀取点；`light_area = light_size * light_size` 给 light sampling 的面积 PDF 使用。`light_albedo.a = 2.0 / area` 把发光强度存在 alpha 里，命中灯时用 `rgb * a` 得到 `Le`。

```glsl
vec3 sample_light(vec2 rng) {
    return light_position + vec3(rng.x - 0.5, 0, rng.y - 0.5) * light_size;
}

light_size = 0.5;
light_area = light_size * light_size;
light_position = vec3(0.5 * sin(iTime), 0.90, 0.5 * cos(iTime));
light_normal = vec3(0, -1, 0);
light_albedo = vec4(1, 1, 1, 2.0 / (light_size * light_size));
```

`test_visibility()` 用场景求交复用 shadow ray。它从表面点略微偏移 `eps`，如果最近命中距离大于到光源采样点的距离，就说明中间无遮挡。

```glsl
bool test_visibility(vec3 p1, vec3 p2) {
    const float eps = 1e-5;
    Ray r = Ray(p1, normalize(p2 - p1));
    r.origin += eps * r.dir;

    vec3 n, p;
    vec4 a;
    float t_shadow = intersect(r, p, n, a);
    return t_shadow > distance(p1, p2) - 2.0 * eps;
}
```

`pt_mis()` 的 NEE 分支先采面积光。`G` 把表面余弦、灯面余弦和距离平方合成几何项；`light_pdf = 1/(area*G)` 相当于把面积采样转换到当前路径测度；`brdf_pdf` 是另一种策略在同方向上的 PDF。权重 `w = light_pdf / (light_pdf + brdf_pdf)` 是本例的 balance heuristic 写法；源码使用了简化的 `brdf_pdf = 1/PI`，教学时要把它当作紧凑示例，而不是完整 PDF 审计模板。

```glsl
vec3 pos_ls = sample_light(get_random());
vec3 l_nee = pos_ls - position;
float rr_nee = dot(l_nee, l_nee);
l_nee /= sqrt(rr_nee);
float G = max(0.0, dot(normal, l_nee)) *
          max(0.0, -dot(l_nee, light_normal)) / rr_nee;

if (G > 0.0) {
    float light_pdf = 1.0 / (light_area * G);
    float brdf_pdf = 1.0 / PI;
    float w = light_pdf / (light_pdf + brdf_pdf);
    vec3 brdf = albedo.rgb / PI;
    if (test_visibility(position, pos_ls)) {
        vec3 Le = light_albedo.rgb * light_albedo.a;
        contrib += tp * (Le * w * brdf) / light_pdf;
    }
}
```

BRDF 分支按余弦半球继续路径。如果下一次命中光源，就用同一个 `G` 反推 light sampling 会给这条路径多大的 `light_pdf`，再使用另一侧权重 `brdf_pdf/(light_pdf+brdf_pdf)`。如果没命中光源，就更新 throughput 和 path state 继续下一次 bounce。

```glsl
vec3 dir = normalize(onb * sample_cos_hemisphere(get_random()));
vec3 brdf = albedo.rgb / PI;
Ray ray_next = Ray(position, dir);
ray_next.origin += ray_next.dir * 1e-5;

float t = intersect(ray_next, position_next, normal_next, albedo_next);
float brdf_pdf = 1.0 / PI;

if (albedo_next.a > 0.0) {
    float G = max(0.0, dot(ray_next.dir, normal)) *
              max(0.0, -dot(ray_next.dir, normal_next)) / (t * t);
    float light_pdf = 1.0 / (light_area * G);
    float w = brdf_pdf / (light_pdf + brdf_pdf);
    vec3 Le = light_albedo.rgb * light_albedo.a;
    contrib += tp * (Le * w * brdf) / brdf_pdf;
    break;
}

tp *= brdf / brdf_pdf;
position = position_next;
normal = normal_next;
albedo = albedo_next;
```

主函数没有逐帧累积。每帧每像素做 32 次 `pt_mis()`，用 `dFdx/dFdy` 做亚像素 jitter，因此单帧仍会有 Monte Carlo 噪声。若要做学习展示，最自然的扩展是把 `s` 和样本数搬到 feedback buffer 中做 progressive accumulation。

```glsl
for (int i = 0; i < NUM_SAMPLES; i++) {
    Ray ray;
    ray.origin = cam_center;
    vec2 r = get_random();
    vec3 ray_dir = normalize(vec3(p + r.x * dFdx(p) + r.y * dFdy(p), -1));
    ray.dir = ray_dir;
    s += pt_mis(ray);
}

fragColor = vec4(pow(s / float(NUM_SAMPLES), vec3(1.0 / 2.2)), 1.0);
```

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：相机射线与解析几何求交、法线、阴影、AO 与基础光照。难度 4，定位：进阶样本。

学习说明：

Cornell Box MIS 路径追踪 shader。它在单个 image pass 中手写几何求交、TEA 随机数、余弦半球采样、面积光 next event estimation 和 BRDF/light 双策略 MIS，是学习小型 GLSL path tracer 的高密度参考。

学习要点：
- 用 Cornell Box 做 path tracing 教学时，先手写 plane / box / light 求交，能避免场景加载和 BVH 分散注意力。
- 在每个 bounce 同时采样光源和 BRDF，再用两者 pdf 做权重，可以显著减少小面积光噪声。
- construct_ONB_frisvad() 是适合 shader 的法线正交基构造函数，避免分支复杂的 tangent 生成。
- 没有 accumulation buffer 时，sample 数和噪声需要在文档里明确标注，避免误把噪点当材质问题。
- 本例和 `Simple path tracer` 的区别是 PDF 合成：后者只证明主动采光有用，本例说明主动采光和 BRDF 命中灯需要通过 MIS 去重。

练习方向：
- 第一阶段手写 Cornell Box 几何。实现 `intersect_plane()`、`intersect_box()`、`intersect_light()`，用材质 id 色、normal 和 hit distance 确认墙面、盒子和面积光命中正确。
- 第二阶段建立普通 path tracing 基线。实现 TEA 随机数、Frisvad ONB 和余弦半球采样，只做漫反射 BRDF bounce，不做 NEE；保存小面积光下的高噪声基线。
- 第三阶段加入 next event estimation。每个 bounce 采样矩形面积光，计算光源采样点、几何项、light pdf、brdf pdf 和 `test_visibility()`；单独显示 NEE 贡献和可见性。
- 第四阶段处理 BRDF sampling 命中光源。BRDF 分支如果打到面积光，需要用另一侧 MIS 权重合成；分别输出 NEE 分支权重、BRDF 分支权重和两者贡献，避免重复计数。
- 第五阶段实现 balance heuristic。对比无 MIS、只有 NEE、只有 BRDF、NEE+BRDF+MIS 四种版本，观察噪声、亮度偏差、firefly 和小光源收敛速度；再把 `brdf_pdf` 从源码的紧凑常量扩展成完整 cosine PDF 做审计练习。
- 第六阶段测试采样参数。改变 `NUM_SAMPLES`、bounce 数、面积光大小和是否加入 feedback accumulation，记录单帧噪声与 MIS 降噪关系；没有 accumulation 时噪点仍是预期现象。
- 第七阶段和 Simple path tracer 对照。那篇讲 direct light sampling 的直观差异，本篇讲双策略 pdf 和 MIS 权重；把两者串成 path tracing 采样策略学习链。
- 最后把它归为 Cornell Box MIS 教学样本：手写几何只是舞台，核心是每个 bounce 同时理解光源采样、BRDF 采样、pdf 和权重。
- 增加 path-sample inspector。显示当前像素 sample 的 TEA seed、bounce 序号、命中几何、法线、材质反照率、throughput 和累计 radiance。
- 做 MIS 双策略面板。分别展示 NEE 光源采样点、light pdf、brdf pdf、visibility、MIS 权重，以及 BRDF sampling 命中光源时的另一侧权重。
- 建噪声/收敛对照。比较 only BRDF、only NEE、NEE+BRDF 无 MIS、NEE+BRDF+MIS、不同 samples 和带/不带累积 buffer 的结果。
- 做 Cornell Box 几何调试。输出 plane/box/light 命中 id、距离、normal、shadow ray 可见性和 soft shadow 分布，避免把求交错误误认为采样噪声。
- 前端展示建议：提供 path-bounce timeline、NEE/BRDF/MIS probability table、sample-noise convergence grid、Cornell geometry inspector、accumulation toggle 和“MIS 采样策略样本非完整生产路径追踪器”提示。

## 其他信息

### 可复用技巧

- 用 Cornell Box 做 path tracing 教学时，先手写 plane / box / light 求交，能避免场景加载和 BVH 分散注意力。
- 在每个 bounce 同时采样光源和 BRDF，再用两者 pdf 做权重，可以显著减少小面积光噪声。
- `construct_ONB_frisvad()` 是适合 shader 的法线正交基构造函数，避免分支复杂的 tangent 生成。
- 没有 accumulation buffer 时，sample 数和噪声需要在文档里明确标注，避免误把噪点当材质问题。

### 局限

- 没有上一帧累积，单帧噪声明显；如果做展示或学习图，需要增加 feedback buffer 或离线多帧累积。
- 场景几何是硬编码 Cornell Box，不包含复杂材质、纹理、BVH、折射或 Russian roulette。
- `NUM_SAMPLES = 32` 与 `NUM_BOUNCES = 3` 对实时预览尚可，但不代表收敛质量。

### 二次复查记录

这篇应放在“path tracing 采样策略 / MIS”的章节。它和 `GLSL smallpt` 都是 Cornell box，但教学重点完全不同：`smallpt` 讲路径状态、材质分支和跨帧累积；本篇把材质简化到漫反射，把精力集中在 next event estimation 与 BRDF sampling 的权重组合上。

`pt_mis()` 是核心。第一次相交如果直接打到面积光，就返回光源辐射；否则每个 bounce 先构建基于法线的正交基，再执行两种采样。第一种是 NEE：`sample_light()` 在矩形面积光上取一点，计算到该点方向、几何项 `G`、light pdf 和 brdf pdf，如果 `test_visibility()` 没被遮挡，就把 `Le * brdf / light_pdf` 按 MIS 权重加入贡献。第二种是 BRDF sampling：按余弦半球采样下一条路径，如果下一次命中光源，再用 brdf pdf 与 light pdf 计算另一侧权重。

这里的 MIS 权重是 balance heuristic 的简化形式：NEE 分支使用 `light_pdf / (light_pdf + brdf_pdf)`，BRDF 命中光源分支使用 `brdf_pdf / (light_pdf + brdf_pdf)`。虽然示例把漫反射 brdf pdf 写成常量 `1/PI`，没有完整表达余弦加权 pdf 的所有细节，但它清楚展示了一个核心思想：同一条光路可能被“采光源”或“采 BRDF”两种策略采到，不能简单相加，需要按各自概率分配贡献。

场景求交全部手写。`intersect_plane()`、`intersect_box()`、`intersect_light()` 构成 Cornell box、两个盒子和矩形灯；`test_visibility()` 用二次求交判断阴影线段是否被挡；`encrypt_tea()` 和 `get_random()` 给每像素每 sample 提供随机数；`dFdx/dFdy` 用于亚像素 jitter。没有 buffer 累积，所以它用 `NUM_SAMPLES=32` 尽量在单帧内压低噪声。

手册中应强调它是“采样策略样本”，不是完整渲染器。想理解 path tracing 全局光，可以先看 `GLSL smallpt`；想理解为什么小面积光噪声大、为什么要直接采光、为什么 MIS 能合并两种估计器，再看本篇。后续如果做工程扩展，最自然的方向是加 feedback buffer 累积、Russian roulette、更多 BSDF 和 BVH，但教学核心已经在 `pt_mis()` 里。

### 质量审计记录

审计结论：这是 Cornell Box 中 next event estimation 与 BRDF sampling 的 MIS 教学样本，源码没有明确统一许可证。它应放在 path tracing 采样策略章节，而不是泛泛归为 Cornell Box 场景。

教学拆解应围绕 `pt_mis()`：每个 bounce 先直接采面积光，计算 light pdf、brdf pdf、可见性和 MIS 权重；再做余弦半球 BRDF sampling，如果下一次命中光源，用另一侧 MIS 权重合成。手写 plane/box/light 求交、TEA 随机数和 Frisvad ONB 都服务于这个采样核心。

质量边界：无 feedback 累积，32 samples 单帧噪声明显；材质简化为漫反射，没有 BVH、Russian roulette 或复杂 BSDF。手册中应把它与 smallpt/Disney BSDF 类样本建立路径追踪学习链。
