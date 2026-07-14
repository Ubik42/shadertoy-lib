# Spout

```yaml
id: lsXGzH
name: Spout
author: P_Malin
source_url: https://www.shadertoy.com/view/lsXGzH
local_folder: assets/love-top-1000/000305-lsXGzH-Spout
render_sample: artifacts/render-samples/lsXGzH-Spout.png
deep_status: reviewed_visual_and_code_transparent_sdf_spout_refraction_quality
```

## 简介

一个折射水柱 raymarch 实验。它用 SDF 建出砖墙、管口、地面水槽和由运动学抛物线变形的透明水流，再用反射、双面折射、Fresnel、吸收、阴影和 AO 让水柱扭曲并反射周围环境。

## 视觉理解

截图是一个砖墙里的管口喷出透明水柱，水流弯曲落入地面水槽，管口和地面有明显反射/折射，水体里能看到扭曲的墙砖纹理。画面重点是 raymarch 透明材质，而不是粒子喷泉。

## 代码理解与教学拆解

### Pass 与数据流

`Spout` 是透明 SDF 出口追踪路线里的高阶应用案例。它只有一个 Image pass，但这个 pass 同时完成场景建模、透明水柱求交、反射/折射、局部光照、阴影、AO 和雾。教学时要先把它从“喷泉/粒子”误解中拿出来：源码没有粒子系统，水柱是一个沿抛物线运动学路径变形的连续 SDF 管状体。

| Pass | 输入 | 输出 | 教学作用 |
|---|---|---|---|
| Image | `iChannel0` 砖墙/地面纹理 | 最终水柱场景 | `GetDistanceScene()` 构建墙、地面、水槽、管口和水体；主 ray 先用 `kTransparency` 命中水面，再在 `GetTransmission()` 里用 `kInverseTransparency` 找背面出口。 |

核心数据流：

1. `GetDistanceScene(vPos, fTransparentScale)` 同时返回场景距离和材质 ID。砖墙、管口、地面是普通不透明 SDF，水柱和沟槽水面是透明 SDF。
2. 水柱先把世界点移动到管口局部空间，再用 `t = x / velocity` 和 `s = 0.5 * a * t * t` 把局部圆柱弯成下落水流。
3. 主 ray 用 `Raymarch(..., kTransparency)` 命中透明前表面；`GetObjectMaterial()` 发现 `kMaterialIdWater` 后启用透射。
4. `GetTransmission()` 先用 `refract()` 进入水体，再用 `Raymarch(..., kInverseTransparency)` 找背面出射点，最后从出口折射出去采样二级场景。
5. 内部路径长度用于吸收，反射和透射通过 Fresnel/Schlick 与局部 Blinn-Phong 光照合成。

### 核心函数与带注释代码

水柱不是用曲线 mesh 建出来的，而是在距离函数中把采样点反向变换到“水柱局部直圆柱”空间。只要局部空间变换正确，一个普通圆柱 SDF 就会在世界空间看起来像抛物线喷流。

```glsl
vec3 vWaterDomain = vPos - vec3(0.0, kPipeHeight, 0.0);

float t = max(vWaterDomain.x / kWaterVelocity, 0.0);
float s = 0.5 * kWaterAccel * t * t;
float v = -kWaterAccel * t;

// 扣掉下落位移后，抛物线水流重新变成局部直圆柱。
vWaterDomain.y -= s;
float fDistWater = length(vWaterDomain.yz) - kPipeRadius;

// 下落速度越大，距离场步长做一点补偿，减轻变形后的 raymarch 误差。
fDistWater /= (1.0 + v * 0.5);
```

透明对象进入场景 SDF 的方式由 `fTransparentScale` 控制。同一个水体距离，在主 ray、内部出射 ray 和二级场景 ray 中有三种语义。

```glsl
vec4 DistCombineUnionTransparent(vec4 v1, vec4 v2, float fTransparentScale)
{
    vec4 vScaled = vec4(v2.x * (fTransparentScale * 2.0 - 1.0), v2.yzw);

    // kTransparency = 1：正常命中透明前表面。
    // kInverseTransparency = 0：距离符号翻转，从内部找背面出口。
    // kNoTransparency = -1：透明物体不参与 secondary scene。
    return mix(v1, vScaled, step(vScaled.x, v1.x) * step(0.0, fTransparentScale));
}
```

`Raymarch()` 使用 `abs(vSceneDist.x)` 判断命中，原因是透明体内部追踪时距离可能被翻成负值。这个写法配合上面的 `kInverseTransparency`，才能从水体内部找到背面。

```glsl
void Raymarch(C_Ray ray, out C_HitInfo result, int maxIter, float fTransparentScale)
{
    for (int i = 0; i < maxIter; ++i)
    {
        result.vPos = ray.vOrigin + ray.vDir * result.fDistance;
        vec4 vSceneDist = GetDistanceScene(result.vPos, fTransparentScale);

        if (abs(vSceneDist.x) <= result.fSurfaceDist) break;
        result.fDistance += vSceneDist.x;
    }
}
```

水材质把折射率、透明度和吸收集中在 `GetObjectMaterial()`。这里的 IOR 使用 `1.0 / 1.3330`，因为 GLSL `refract(I, N, eta)` 需要传入两侧折射率比。

```glsl
if (hitInfo.fMaterialId == kMaterialIdWater)
{
    material.fR0 = 0.01;
    material.fSmoothness = 1.0;
    material.fTransparency = 1.0;
    material.fRefractiveIndex = 1.0 / 1.3330;
    material.cExtinction = vec3(0.7, 0.3, 0.1); // 按路径长度吸收后的水色
}
```

`GetTransmission()` 是透明教学核心。它不是只把背景 UV 偏一下，而是真正做“前表面折入 -> 内部 travel -> 背面折出 -> 采样二级场景”。

```glsl
refractRay.vDir = refract(ray.vDir, surface.vNormal, material.fRefractiveIndex);
refractRay.vOrigin = hitInfo.vPos;
refractRay.fLength = 16.0;
refractRay.fStartDistance = fSeparation / abs(dot(refractRay.vDir, surface.vNormal));

#ifdef DOUBLE_SIDED_TRANSPARENCY
    C_HitInfo hitInfo2;
    Raymarch(refractRay, hitInfo2, 32, kInverseTransparency);

    vec3 vNormal = GetSceneNormal(hitInfo2.vPos, kInverseTransparency);

    C_Ray refractRay2;
    refractRay2.vDir = refract(refractRay.vDir, vNormal, 1.0 / material.fRefractiveIndex);
    refractRay2.vOrigin = hitInfo2.vPos;
    refractRay2.fLength = 16.0;
    refractRay2.fStartDistance = 0.0;

    float fExtinctionDist = hitInfo2.fDistance;
    vec3 vSceneColour = GetSceneColourSecondary(refractRay2);
#else
    float fExtinctionDist = 0.5;
    vec3 vSceneColour = GetSceneColourSecondary(refractRay);
#endif

vec3 cMaterialExtinction = material.cAlbedo;
vec3 cExtinction = 1.0 / (1.0 + cMaterialExtinction * fExtinctionDist);
return vSceneColour * cExtinction;
```

最终合成发生在 `GetSceneColourPrimary()` 和 `ShadeSurface()`：主 ray 命中水时同时计算 `surface.cReflection` 和 `surface.cTransmission`，局部 diffuse/specular 负责管口和墙面读得出来，Fresnel 决定水面斜视角更偏反射、正视角更偏透射。

### 教学拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：水体与海面、SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。

学习说明：

一个折射水柱 raymarch 实验。它用 SDF 建出砖墙、管口、地面水槽和由运动学抛物线变形的透明水流，再用反射、双面折射、Fresnel、吸收、阴影和 AO 让水柱扭曲并反射周围环境。

学习要点：
- 水流路径可以先用简单运动学定义，再在路径局部坐标里构造圆柱 SDF。
- 透明 SDF 需要双面追踪：进入表面、内部传播、离开表面，再采样背景。
- Fresnel + Schlick + 吸收距离是做水/玻璃质感的核心组合。
- GetSceneColourPrimary/Secondary 分层很适合递归反射/折射结构。

练习方向：
- 先把管口局部坐标和抛物线水流轨迹画成 debug 线，验证 `t=x/velocity` 与 `s=0.5*a*t*t`；运动学路径正确后再做透明材质。轨迹错了，折射再好也会像硬管而不是喷流。
- 在扣掉抛物线位移后的局部空间里构造圆柱 SDF，先显示圆柱距离和法线，再逐步加入噪声扰动、落地沟槽水面和管口连接。这个局部空间转换是把简单圆柱弯成水柱的关键。
- 分别实现 `GetReflection` 与 `GetTransmission`，比较只反射、只折射、反射+折射的水柱；透明水体的可读性来自两者与 Fresnel 的混合。只折射会薄，只反射会像金属/玻璃皮。
- 打开 `DOUBLE_SIDED_TRANSPARENCY`，检查进入水体、内部传播、背面出射和吸收距离；输出内部路径长度，观察厚水体如何变色。双面追踪是这篇区别普通透明表面近似的核心。
- 调 Schlick Fresnel、吸收色、折射率和表面法线扰动，记录水柱从玻璃管、清水、蓝绿厚水到脏水的变化。把这些参数写成表，便于以后复用到液态玻璃或宝石。
- 修改速度、重力、管口半径和吸收色，做细水流、粗水柱、弯曲喷流三个变体；每个变体都保存轨迹 debug 和最终透明效果。几何轨迹和材质吸收要一起看。
- 把砖墙、管口、地面水槽和水体分层显示，说明场景 SDF 与水材质互相配合，不是一个孤立通用水材质函数。水柱要靠周围环境提供反射/折射参照物。
- 标清它是运动学轨迹 + 透明 SDF 近似，不是流体模拟；没有粒子飞溅、体积流体求解或真实表面张力。学习重点是路径变形后的透明材质追踪。

案例关系：

- 高阶角色：本篇不是新的透明算法锚点，而是 `IcePrimitives` 的出口追踪骨架在完整场景里的应用。它额外加入路径变形、墙面纹理参照、管口/水槽几何和局部光照。
- 与 `Refraction + post proc` 的差异：`Refraction + post proc` 靠抽象 torus、有限 bounce 和 bloom 做玻璃装置；`Spout` 靠可读环境和双面水体出射让折射扭曲成立。
- 与水面案例的边界：`RiverScape`、`Buoy` 等水面案例重点是表面波、高度场或路径追踪水面；本篇重点是透明 SDF 体的 entry/exit 和厚度吸收。
- 改写优先级：先改轨迹参数和水柱半径，再改折射率/吸收/法线扰动；不要一开始就加粒子飞溅，否则会掩盖这篇真正的教学核心。

前端展示建议：做成“透明水柱 raymarch 实验台”。先显示轨迹 debug：`t=x/velocity`、`s=0.5*a*t*t`、扣掉下落后的局部圆柱距离、噪声扰动和沟槽水面合并；再显示透明追踪流程：主 ray 命中前表面、折射进入水体、内部传播、命中背面、折射离开、采样环境、按距离吸收、与反射/Fresnel 混合。材质参数可组织成“玻璃/清水/厚蓝水/脏水”预设，同时显示内部路径长度和透射颜色。

## 其他信息

### 可复用技巧

- 水流路径可以先用简单运动学定义，再在路径局部坐标里构造圆柱 SDF。
- 透明 SDF 需要双面追踪：进入表面、内部传播、离开表面，再采样背景。
- Fresnel + Schlick + 吸收距离是做水/玻璃质感的核心组合。
- `GetSceneColourPrimary/Secondary` 分层很适合递归反射/折射结构。

### 局限

- 水柱不是流体模拟，形状主要来自抛物线轨迹和噪声扰动。
- 透明折射成本较高，低质量宏会明显影响结果。
- 砖墙和水槽是专用 SDF 场景，不是通用材质库。

### 二次复查记录

这篇适合放在“透明 SDF 水体/折射物体”的章节。它很容易被误看成喷泉粒子效果，但源码完全不是粒子系统，而是把水柱作为一个会沿抛物线变形的距离场来 raymarch。这样做的优势是水体天然有连续表面，可以用法线、Fresnel、反射和双面折射来塑造透明材质。

`GetDistanceScene()` 中的水柱先把世界点移到管口局部坐标 `vWaterDomain`，再用 `t=max(x/velocity,0)` 得到沿水流方向的飞行时间，`s=0.5*a*t*t` 把 y 方向下落量扣掉。扣掉抛物线后，水流又变回局部圆柱距离 `length(vWaterDomain.yz)-kPipeRadius`。随后根据速度、沟槽位置和噪声坐标加入表面扰动，并把落地后的 trench water 与喷流合并。

透明渲染是第二个重点。主 ray 用 `Raymarch(..., kTransparency)` 找到透明水面；`GetTransmission()` 先折射进入水体，在 `DOUBLE_SIDED_TRANSPARENCY` 下继续用 `kInverseTransparency` 找到背面，再从背面折射出去采样场景颜色。传播距离还用于吸收，让水柱内部有轻微染色/衰减。`GetReflection()` 走反射 ray，最终用 Schlick/Fresnel 在反射、透射和局部高光之间混合。

手册中可把它和 `Buoy`、`RiverScape` 区分：`Buoy` 讲水面与物体交互，`RiverScape` 讲 path traced 水面 BSDF，`Spout` 讲透明 SDF 体的进出界面追踪。复用时最该保留的是“先用运动学路径改写局部坐标，再在局部坐标里造水体 SDF”的思路；如果要真实喷泉，则还需要粒子、断裂水滴或流体模拟。

### 质量审计记录

这篇应放在“透明 SDF / 折射水体”章节。它不是粒子喷泉，也不是流体求解；水柱是被抛物线运动学变形后的连续 SDF 管状体，因此可以用法线、Fresnel、反射、折射和吸收做透明材质。

`GetDistanceScene()` 同时构建砖墙、地面、水槽、管口和水体。水柱先进入管口局部坐标，再用 `t=max(x/velocity,0)` 与 `s=0.5*a*t*t` 表示下落，扣掉抛物线位移后回到圆柱距离 `length(yz)-radius`。水面扰动来自噪声，落地沟槽水面与喷流通过距离场合并。

透明追踪是核心。`Raymarch()` 支持透明缩放参数；`GetTransmission()` 先折射进水体，在 `DOUBLE_SIDED_TRANSPARENCY` 下继续追到背面，再从背面折射出去采样场景颜色，同时用内部传播距离做吸收。`GetReflection()` 与 Schlick/Fresnel 再把反射、透射和高光混合。

源码未发现标准许可声明。教材可以复用“路径变形后的透明 SDF + 双面折射追踪”方法，直接代码复用需谨慎。
