# Reflect Refract TIR Fresnel RayT

```yaml
id: 4tyXDR
name: Reflect Refract TIR Fresnel RayT
author: demofox
source_url: https://www.shadertoy.com/view/4tyXDR
local_folder: assets/love-top-1000/000116-4tyXDR-Reflect_Refract_TIR_Fresnel_RayT
thumbnail: assets/love-top-1000/000116-4tyXDR-Reflect_Refract_TIR_Fresnel_RayT/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_refraction_fresnel
```

## 简介

透明玻璃材质的反射折射与菲涅耳教学案例。它用 cubemap 作为环境、checkerboard 作为参照平面，主物体默认是玻璃球；相机光线命中玻璃后按 Fresnel 权重混合外部反射和内部折射路径，内部路径会多次反射并按距离累积吸收。适合作为透明材质光线追踪的入门范例。

## 视觉理解

缩略图是一个深蓝近黑的透明玻璃球，放在灰白棋盘平台上，背景是柔焦的 cubemap 环境。球体内部能看到环境和棋盘的扭曲反射/折射，球下有清晰接触阴影，边缘反射更强，中心区域透射更明显。这个画面非常适合作为玻璃、Fresnel、全反射和 Beer 吸收的基础教学案例。

它不是路径追踪噪声型作品，而是一个单 Image pass 的教育向 ray tracer。场景元素很少：一个主物体、一个棋盘盒/平台、一个环境 cubemap、一个方向光。少量对象让反射、折射、全内反射和吸收的职责非常清楚。

## 代码理解与教学拆解

### 完整带中文注释源码

完整教学源码已迁移到 [中文注释源码/4tyXDR-Reflect_Refract_TIR_Fresnel_RayT](../中文注释源码/4tyXDR-Reflect_Refract_TIR_Fresnel_RayT/)。

| Pass | 完整中文注释源码 |
|---|---|
| Image | [image.glsl](../中文注释源码/4tyXDR-Reflect_Refract_TIR_Fresnel_RayT/image.glsl) |

### Pass 与数据流

这是单 Image pass 的解析几何 ray tracer。唯一外部输入是 `iChannel0` cubemap，用来给玻璃的反射和折射提供高频环境参照；没有 feedback buffer，也没有随机路径累积。`mainImage()` 只负责 orbit camera、鼠标控制、4x4 jittered SSAA 和 gamma correction，透明材质光路全部发生在 `RayTracePixelColor()` 与 `GetObjectInternalRayColor()` 中。

| 阶段 | 输入 | 输出 | 教学重点 |
|---|---|---|---|
| Camera / SSAA | `iMouse`、`iTime`、`fragCoord` | 16 条 jittered camera rays | 相机和采样只是画面稳定性层，和玻璃光路可以分开读。 |
| 外部场景求交 | camera ray、解析球/盒/平面 | 最近命中对象和法线 | 平台 checkerboard 与 cubemap 是折射调试背景，主物体由 `OBJECT_TYPE` 切换球、盒、宝石。 |
| 表面第一次命中 | 外部 IOR、内部 IOR、表面法线 | 外部反射色 + 内部折射入口 | `RayTracePixelColor()` 先用 Fresnel 分配反射/透射，再把折射光线送进物体内部。 |
| 内部 bounce | 内部 ray、`MAX_RAY_BOUNCES`、吸收系数 | 折射出射贡献 + 内部反射续传 | `GetObjectInternalRayColor()` 累计内部距离，按 Beer 吸收衰减，遇到 TIR 时继续反射。 |
| 外部采样 | 出射 ray 或反射 ray | checkerboard / cubemap 颜色 | `GetSceneRayColor()` 表示“离开玻璃后看到什么”。 |

这条数据流的重点是“显式光路”，不是 path tracing。它没有随机 BSDF lobe、没有逐帧累积、没有真实 caustics；但它非常适合第一次讲清楚透明材质的四个基础问题：反射和折射怎么分权重、全内反射怎么触发、内部路径长度怎么影响颜色、为什么需要高频背景来观察折射。

### 核心函数与带注释代码

源码顶部的宏就是教学参数面板。`REFRACTIVE_INDEX_OUTSIDE` 和 `REFRACTIVE_INDEX_INSIDE` 决定折射率比，`OBJECT_ABSORB` 是 Beer-Lambert 吸收系数，`OBJECT_TYPE` 决定主物体是球、盒还是宝石切面。

```glsl
#define REFRACTIVE_INDEX_OUTSIDE 1.00029
#define REFRACTIVE_INDEX_INSIDE  1.125
#define OBJECT_TYPE 0
#define OBJECT_REFLECTIVITY 0.01
#define OBJECT_ABSORB vec3(8.0, 8.0, 3.0)
#define MAX_RAY_BOUNCES 10
```

解析求交返回 `vec4(t, normal)`。球体求交里如果相机射线从球体内部出发，会取另一侧交点并把法线翻转；这保证内部 bounce 看到的是“向介质外侧”的边界法线。

```glsl
vec4 RayIntersectSphere(in vec3 rayPos, in vec3 rayDir, in vec4 sphere)
{
    vec3 m = rayPos - sphere.xyz;
    float b = dot(m, rayDir);
    float c = dot(m, m) - sphere.w * sphere.w;
    float discr = b * b - c;
    if(c > 0.0 && b > 0.0) return vec4(-1.0);
    if(discr < 0.0) return vec4(-1.0);

    float normalMultiplier = 1.0;
    float collisionTime = -b - sqrt(discr);
    if (collisionTime < 0.0) {
        collisionTime = -b + sqrt(discr);
        normalMultiplier = -1.0; // 从内部命中另一侧，法线要翻过来
    }
    vec3 normal = normalize((rayPos + rayDir * collisionTime) - sphere.xyz) * normalMultiplier;
    return vec4(collisionTime, normal);
}
```

`FresnelReflectAmount()` 是本例的第一锚点函数。Schlick 近似先给角度相关反射率；当 `n1 > n2` 时说明光线正从高折射率介质射向低折射率介质，需要额外判断 `sinT2 > 1.0`。这个条件成立时折射方向不存在，函数直接返回 1，也就是全内反射。

```glsl
float FresnelReflectAmount(float n1, float n2, vec3 normal, vec3 incident)
{
    float r0 = (n1 - n2) / (n1 + n2);
    r0 *= r0;
    float cosX = -dot(normal, incident);

    if (n1 > n2) {
        float n = n1 / n2;
        float sinT2 = n * n * (1.0 - cosX * cosX);
        if (sinT2 > 1.0) return 1.0; // total internal reflection
        cosX = sqrt(1.0 - sinT2);
    }

    float x = 1.0 - cosX;
    float ret = r0 + (1.0 - r0) * x * x * x * x * x;
    return OBJECT_REFLECTIVITY + (1.0 - OBJECT_REFLECTIVITY) * ret;
}
```

`RayTracePixelColor()` 负责第一次从空气打到玻璃。它先同时测试平台和主物体；如果主物体更近，就把表面贡献拆成两条路径：反射路径立刻采外部场景，折射路径进入 `GetObjectInternalRayColor()`。

```glsl
float reflectMultiplier =
    FresnelReflectAmount(REFRACTIVE_INDEX_OUTSIDE,
                         REFRACTIVE_INDEX_INSIDE,
                         rayDir, rayInfo.yzw);
float refractMultiplier = 1.0 - reflectMultiplier;

vec3 reflectDir = reflect(rayDir, rayInfo.yzw);
ret += GetSceneRayColor(rayPos + reflectDir * 0.001, reflectDir)
     * reflectMultiplier;

vec3 refractDir = refract(rayDir, rayInfo.yzw,
                          REFRACTIVE_INDEX_OUTSIDE / REFRACTIVE_INDEX_INSIDE);
ret += GetObjectInternalRayColor(rayPos + refractDir * 0.001, refractDir)
     * refractMultiplier;
```

`GetObjectInternalRayColor()` 是本例最值得逐行读的部分。每次内部命中都会增加 `absorbDistance`，用 `exp(-OBJECT_ABSORB * absorbDistance)` 得到距离吸收；同时再次计算内部到外部的 Fresnel，把能出射的部分采样外部场景，剩下的部分沿反射方向继续。

```glsl
float multiplier = 1.0;
float absorbDistance = 0.0;
for (int i = 0; i < MAX_RAY_BOUNCES; ++i)
{
    vec4 rayInfo = RayIntersectObject(rayPos, rayDir);
    if (rayInfo.x < 0.0) return ret;

    rayPos += rayDir * rayInfo.x;
    absorbDistance += rayInfo.x;
    vec3 absorb = exp(-OBJECT_ABSORB * absorbDistance);

    float reflectMultiplier =
        FresnelReflectAmount(REFRACTIVE_INDEX_INSIDE,
                             REFRACTIVE_INDEX_OUTSIDE,
                             rayDir, rayInfo.yzw);
    float refractMultiplier = 1.0 - reflectMultiplier;

    vec3 refractDir = refract(rayDir, rayInfo.yzw,
                              REFRACTIVE_INDEX_INSIDE / REFRACTIVE_INDEX_OUTSIDE);
    ret += GetSceneRayColor(rayPos + refractDir * 0.001, refractDir)
         * refractMultiplier * multiplier * absorb;

    rayDir = reflect(rayDir, rayInfo.yzw);
    rayPos += rayDir * 0.001;
    multiplier *= reflectMultiplier;
}
```

最后，`GetSceneRayColor()` 让出射光线看到棋盘盒或 cubemap。checkerboard 是教学必需品：没有高频格子或环境纹理，折射扭曲很难被观察到。

```glsl
vec3 GetSceneRayColor(in vec3 rayPos, in vec3 rayDir)
{
    vec2 uv;
    vec4 hit = RayIntersectBox(rayPos + vec3(0.0, 1.51, 0.0),
                               rayDir, vec3(1.0), uv);
    if (hit.x >= 0.0) {
        return LightPixel(rayPos + rayDir * hit.x, rayDir,
                          Checkerboard(uv), hit.yzw, 100.0, true);
    }
    return texture(iChannel0, rayDir).rgb;
}
```

### 教学拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：相机射线与解析几何求交、PBR、BRDF、粗糙度与金属度、纹理、Cubemap、视频与外部媒体。难度 4，定位：进阶样本。

学习说明：

透明玻璃材质的反射折射与菲涅耳教学案例。它用 cubemap 作为环境、checkerboard 作为参照平面，主物体默认是玻璃球；相机光线命中玻璃后按 Fresnel 权重混合外部反射和内部折射路径，内部路径会多次反射并按距离累积吸收。适合作为透明材质光线追踪的入门范例。

学习要点：
- 透明材质调试需要一个有高频参照的背景，checkerboard 和 cubemap 都能让折射扭曲变得可见。
- Fresnel 应同时影响反射和透射权重；边缘视角反射更强，正视角透射更强。
- 全内反射可以自然来自折射率和入射角判断，不需要手工画亮边。
- Beer absorption 应按光线在介质内走过的距离累积，不能只乘一个固定颜色。
- 它是 `a study of glass` 之前更易读的解析锚点：本例用球/盒解析求交把 Fresnel/TIR/Beer 主链路讲清楚，后者再把相同问题迁移到 SDF inside marching 和多阶段材质实验。

练习方向：
- 先写最小解析求交框架：球、平面、盒子各自返回 hit distance、normal、material id，用棋盘平台和 cubemap 背景做折射参照；这一步不要急着加玻璃颜色，目标是确认射线方向、法线朝向、内外介质判断都稳定。
- 实现 `FresnelReflectAmount` 时把它拆成三张调试图：Schlick 反射率、折射方向是否有效、最终反射/透射权重。尤其要在从高折射率进入低折射率时计算 `sinT2`，让边缘高亮来自物理入射角，而不是额外描边。
- 专门做一次全反射练习：把相机放到玻璃体内部或让射线从玻璃射向空气，当 `sinT2 > 1.0` 时只走反射分支；截图对比普通 Fresnel、接近临界角、完全内反射三种状态，建立 TIR 的直觉。
- 玻璃内部路径不要写成一次 refract 后直接采样背景，而是循环求交、反射、再次出射；每次命中都更新当前介质、法线朝向和 ray origin 偏移，记录 bounce 序列，理解透明材质为什么比普通镜面更依赖路径状态。
- Beer absorption 用“实际内部路径长度”累计，先输出 path length，再输出 `exp(-absorbColor * length)`，最后再乘到透射颜色上；和固定蓝绿色 tint 版本做对照，说明厚处更深、薄边更亮的透明体积感来自路径长度差异。
- 把 SSAA、`MAX_RAY_BOUNCES`、对象数量拆成三个性能档位：教学档保持清晰路径，展示档提高采样，低配档减少内部反弹；透明材质 shader 很容易把抗锯齿和多次折反射混在一起，需要单独记录成本来源。
- 扩展练习可以加入 rough refraction、色散和 caustics 的伪实现，但文档中要标出它们不是本例核心；本例最适合学习解析 ray tracing 中透明材质的 Fresnel/TIR/Beer absorption 主链路。
- 最后写一个“和路径追踪的边界”小结：这里有多次确定性射线和 cubemap 背景，但没有随机采样、能量守恒的 BSDF 积分、真实焦散或粗糙微表面统计，所以它是透明材质教学 ray tracer，不是完整离线路径追踪器。

前端展示建议：

- 增加 analytic-raytracing inspector。显示相机射线、球/盒/平面解析求交、命中法线、材质 ID、棋盘平台和 cubemap 环境采样。
- 做 Fresnel-TIR debugger。分别输出 Schlick 反射率、入射角、折射率比、`sinT2`、全内反射触发状态、反射权重和透射权重。
- 建 internal-bounce path viewer。逐 bounce 显示内部交点、法线翻转、反射方向、折射出射方向、ray origin 偏移、路径长度和是否继续在介质内弹射。
- 做 Beer-absorption lab。把内部 path length、`exp(-absorb*distance)`、固定 tint、真实距离吸收和不同 `MAX_RAY_BOUNCES` 结果并排比较。
- 前端展示建议：提供 ray path overlay、Fresnel/TIR charts、internal bounce table、Beer absorption controls、object-type switcher、SSAA/bounce performance presets、cubemap dependency badge 和“透明材质解析 ray tracer 教学样本非完整路径追踪器”提示。

## 其他信息

### 可复用技巧

- 透明材质调试需要一个有高频参照的背景，checkerboard 和 cubemap 都能让折射扭曲变得可见。
- Fresnel 应同时影响反射和透射权重；边缘视角反射更强，正视角透射更强。
- 全内反射可以自然来自折射率和入射角判断，不需要手工画亮边。
- Beer absorption 应按光线在介质内走过的距离累积，不能只乘一个固定颜色。
- 单 Image pass 也可以做教育向 ray tracer，只要对象数量少、求交解析、反弹次数有限。

### 局限

- 这不是完整物理路径追踪；没有 rough refraction、色散、能量严格守恒、多光源重要性采样或真实 caustics。
- 主物体和棋盘都是解析几何，没有模型资源；真实复杂玻璃模型需要另外的 mesh/ray intersection 或 SDF 表达。
- 透明效果依赖 cubemap，缺少环境贴图时折射/反射会失去大量可读信息。
- `MAX_RAY_BOUNCES` 和 16 次 SSAA 会增加成本，移动端或低性能 viewer 需要降级。
- 参数是教学向宏开关，适合实验，不适合直接当材质系统接口。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：优先级 96；这是反射/折射/Fresnel/TIR 教学链路中结构最清楚的解析 ray tracer 样本。
- 视觉复查：缩略图为透明深蓝玻璃球、棋盘平台、柔焦 cubemap 背景和接触阴影。边缘强反射、中心折射和内部暗色吸收都清晰可见。
- Pass / 状态结构：单 Image pass，输入 cubemap ch0；没有 buffer feedback。`mainImage` 负责 orbit camera 和 16 次 jittered SSAA。
- 源码关键点：`FresnelReflectAmount` 中的 Schlick 和 TIR 判断、`GetObjectInternalRayColor` 的多次内部反射与 Beer 吸收、`GetSceneRayColor` 的棋盘/环境分支、`RayTracePixelColor` 的反射折射混合是阅读主轴。
- 资源判断：没有模型资源；主物体、平台和阴影全由解析求交生成。外部资源是 cubemap 环境贴图。
- 后续可扩展笔记：拆成“Schlick Fresnel 与 TIR”“Beer absorption by path length”“analytic ray tracing vs SDF raymarching”“透明材质调试背景设计”四个教学条目。

### 质量审计记录

- 分类确认：应放在透明/折射/Fresnel/TIR 基础教程章节。它是解析 ray tracer 教学样本，不是 SDF 或路径追踪噪声型作品。
- 技术可信度：现有分析准确覆盖 Schlick Fresnel、TIR 判断、内部多 bounce、Beer 吸收、棋盘/环境调试背景和解析求交。需要保留“非完整物理路径追踪”的边界。
- 学习价值：适合作为透明材质学习链路的起点。读者能先理解折射率、内部/外部状态、全反射和吸收，再进入钻石、宝石、SDF 内部 march 等复杂案例。
- 对照关系：可与 simple refraction test、A lonely diamond、Creation Stone、Raytraced Quartic Surface 对照；本例负责最清晰的基础折射概念。
