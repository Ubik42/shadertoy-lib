# PBR、BRDF 与环境光照：迁移公式前先统一参数约定

PBR 是 Shadertoy 与游戏引擎之间最容易“公式看起来一样，结果完全不同”的部分。问题通常不在 GGX 名称，而在粗糙度定义、法线空间、Fresnel 参数、几何项约定、光源单位、环境预过滤和色彩空间没有对齐。

## 1. 最高价值的不是一个高光函数

| 可迁移模块 | 评级 | 必须明确的契约 |
|---|---|---|
| `N/V/L/H` 几何关系 | ⭐⭐⭐ | 全部归一化，空间一致，`V` 指向相机还是离开表面。 |
| GGX `D/F/V` 分项 | ⭐⭐⭐ | 感知粗糙度到 `alpha` 的映射、可见度项公式和分母约定。 |
| 金属/非金属能量分流 | ⭐⭐⭐ | dielectric `F0`、base color 是否进入漫反射、金属度混合方式。 |
| Split-sum IBL | ⭐⭐⭐ | 预过滤环境 mip、DFG LUT 坐标、环境强度与曝光。 |
| 法线/粗糙度/材质 ID 调试 | ⭐⭐⭐ | 空间、编码、线性值和数据来源。 |
| Shadertoy 手工 cubemap 多点模糊 | ⭐⭐ | 引擎中通常应换预过滤环境或 reflection probe。 |
| 完整随机 Path Tracer | ⭐⭐ | 可作参考真值或教学器，实时材质通常不原样迁移。 |

## 2. 先把输入写成材质数据

```hlsl
struct SurfaceData {
    float3 baseColor;          // linear RGB
    float3 normalWS;
    float  perceptualRoughness;
    float  metallic;
    float  ambientOcclusion;
    float3 emission;
};

struct LightingData {
    float3 positionWS;
    float3 viewWS;
    float3 lightWS;
    float3 lightRadiance;
    float  visibility;
};
```

`baseColor` 必须在线性空间参与光照；AO 不应直接乘全部 direct specular；roughness 不能和 glossiness 混用；法线贴图要先从切线空间转换到世界空间。

## 3. 实时微表面直接光的最小数据链 ⭐⭐⭐

```hlsl
float3 EvaluateDirectSpecular(SurfaceData s, LightingData l)
{
    float3 N = normalize(s.normalWS);
    float3 V = normalize(l.viewWS);
    float3 L = normalize(l.lightWS);
    float3 H = normalize(V + L);

    float NoV = saturate(dot(N, V));
    float NoL = saturate(dot(N, L));
    float NoH = saturate(dot(N, H));
    float VoH = saturate(dot(V, H));

    float alpha = max(s.perceptualRoughness * s.perceptualRoughness, 0.002);
    float  D = D_GGX(NoH, alpha);
    float3 F0 = lerp(0.04.xxx, s.baseColor, s.metallic);
    float3 F = F_Schlick(F0, VoH);
    float  Vis = V_SmithGGXCorrelated(NoV, NoL, alpha);

    return l.lightRadiance * l.visibility * NoL * D * Vis * F;
}
```

上面使用的是“已将常见分母并入 `Vis`”的写法。若从另一份源码复制 `G/(4 NoV NoL)`，必须检查是否重复除法。公共骨架见[实时微表面直接光的 D/F/V 分项与金属度分流](../../curation/01-深读源文档/公共逻辑/实时微表面直接光的DFV分项与金属度分流.md)。

## 4. D、F、V 各自回答什么

### 4.1 D：微表面法线有多少朝向 H

GGX 的长尾让粗糙高光保留更远的能量。`alpha` 越大，高光越宽、峰值越低。常见错误是把 UI 上的感知粗糙度直接当 `alpha`，导致中段材质响应不符合引擎约定。

### 4.2 F：界面把多少能量反射

Schlick 近似：

```hlsl
float3 F_Schlick(float3 F0, float VoH)
{
    float f = Pow5(1.0 - VoH);
    return F0 + (1.0 - F0) * f;
}
```

非金属通常使用约 0.04 的介电 `F0`；金属的镜面颜色来自 base color，漫反射趋近零。Fresnel 是能量分配，不是单纯边缘光。

### 4.3 V：微表面之间是否互相遮挡

Visibility/Geometry 项抑制掠射角处不可能全部可见的微表面。不同 Smith 近似的命名和分母约定不同，迁移时应对照最终 BRDF，而不是只对照函数名。

## 5. 漫反射也要与金属度和 Fresnel 配合

最小 Lambert 分流：

```hlsl
float3 diffuseColor = s.baseColor * (1.0 - s.metallic);
float3 diffuseBRDF = diffuseColor * INV_PI;
float3 directDiffuse = diffuseBRDF * l.lightRadiance * l.visibility * NoL;
```

更完整实现会根据 Fresnel 减少漫反射、使用 Burley diffuse 或处理次表面分支。首先要保证金属不保留彩色漫反射，避免总能量随参数增加而无界变亮。

## 6. Split-sum IBL：环境光不是采一次 Cubemap ⭐⭐⭐

实时镜面 IBL 常拆成：

```hlsl
float3 R = reflect(-V, N);
float mip = RoughnessToMip(s.perceptualRoughness);
float3 prefiltered = SamplePrefilteredEnvironment(R, mip);
float2 dfg = SampleDFGLut(NoV, s.perceptualRoughness);
float3 F0 = lerp(0.04.xxx, s.baseColor, s.metallic);
float3 specularIBL = prefiltered * (F0 * dfg.x + dfg.y);
```

预过滤环境负责“这个粗糙度下从哪些方向接收环境”，DFG LUT 负责积分后的 Fresnel/可见度响应。公共骨架见[Split-sum 镜面 IBL 的预过滤环境与 DFG 查找](../../curation/01-深读源文档/公共逻辑/Split-sum镜面IBL的预过滤环境与DFG查找.md)。

[Image Based PBR Material](../../curation/01-深读源文档/逐篇分析/ld3SRr-Image_Based_PBR_Material.md) 在 Shadertoy 缺少可控预过滤 cubemap 的条件下，用随机/固定方向多点采样和两张锐/模糊环境近似 roughness。这段实现适合理解需求，不应覆盖引擎已有 reflection probe 与 prefilter 管线。

## 7. Direct、IBL、AO 与 Emission 的职责

```hlsl
float3 color = directDiffuse
             + directSpecular
             + diffuseIBL * s.ambientOcclusion
             + specularIBL * SpecularOcclusion(NoV, s.ambientOcclusion, roughness)
             + s.emission;
```

工程边界：

- Shadow visibility 约束某个灯到表面的路径。
- AO 近似低频局部环境遮挡，不应把可见太阳光直接压黑。
- Reflection probe/SSR/ray tracing 决定镜面环境来源。
- Emission 是表面自发光输入，不自动照亮场景；Bloom 也不产生真实间接光。
- Tone mapping 和曝光应在 HDR 光照完成后处理。

## 8. 法线是整个材质系统的地基

法线来源可能是：

1. 网格插值法线。
2. 切线空间 normal map。
3. 高度梯度/bump。
4. SDF 差分法线。
5. DDA 进入面轴法线。

混合前必须转到同一空间。非均匀缩放下，对象法线不能直接乘模型矩阵；应使用逆转置或引擎提供的变换。

三向投影的切线空间 normal 不能像颜色一样按轴权重直接相加。每个轴采样的法线要重定向到世界空间，再按投影权重混合并归一化。见[无 UV 表面的三向纹理投影与差分凹凸](../../curation/01-深读源文档/公共逻辑/无UV表面的三向纹理投影与差分凹凸.md)。

## 9. Path Tracing 中真正可迁移的是 PDF 与 Throughput

随机路径不是“反弹几次再乘颜色”。每次选择材质叶并采样方向后，需要：

```hlsl
throughput *= bsdfValue * abs(dot(N, wi)) / samplePdf;
radiance += throughput * emissionOrDirectLight;
```

多个 diffuse/specular/transmission 叶时，`samplePdf` 必须包含选择叶的概率。直接光若同时使用光源采样与 BSDF 采样，要用 MIS 合并竞争 PDF。

公共骨架：

- [固定反弹随机路径积分与吞吐量更新](../../curation/01-深读源文档/公共逻辑/固定反弹随机路径积分与吞吐量更新.md)
- [多叶 BSDF 采样与混合 PDF 通量更新](../../curation/01-深读源文档/公共逻辑/多叶BSDF采样与混合PDF通量更新.md)
- [直接光双策略 MIS 与启发式权重](../../curation/01-深读源文档/公共逻辑/直接光双策略MIS与启发式权重.md)

[Path Tracing (Disney BRDF)](../../curation/01-深读源文档/逐篇分析/cll3R4-Path_Tracing_Disney_BRDF_.md) 适合学习 lobe、PDF 和 throughput；[Path Tracing (Disney BSDF)](../../curation/01-深读源文档/逐篇分析/Dtl3WS-Path_Tracing_Disney_BSDF_.md) 再加入 transmission、IOR、Beer 和历史接口。它们是算法教学器，不等于 UE/Unity 完整材质实现。

## 10. 常见迁移失败

| 症状 | 高概率原因 | 先看什么 |
|---|---|---|
| 粗糙度变化很弱 | 环境没有预过滤，或 roughness/alpha 约定不一致。 | `D`、env mip、DFG UV。 |
| 金属像涂了灰塑料 | 金属仍保留漫反射，或 F0 没有取 base color。 | diffuse/specular 分量。 |
| 掠射角爆亮 | `D/G/V` 分母重复或 `NoV/NoL` 未保护。 | 分项热力图和 NaN mask。 |
| Normal map 方向错误 | 切线基、Y 通道约定或空间转换错误。 | 几何 N、纹理 N、最终 N。 |
| AO 让直射光变脏 | AO 直接乘 final color。 | direct、IBL、AO 分流。 |
| Shadertoy 很亮，引擎很暗 | 线性/sRGB、HDR 环境强度、曝光或 tone map 不一致。 | 线性 HDR 值和曝光前颜色。 |

## 11. 引擎调试视图

1. Geometry normal、tangent normal、final normal。
2. `NoV`、`NoL`、`NoH`、`VoH`。
3. `D`、`F`、`Vis` 独立输出。
4. Direct diffuse/specular。
5. Diffuse IBL/specular IBL。
6. Base color、roughness、metallic、AO、emission 原始值。
7. Reflection probe mip 与 DFG LUT 坐标。
8. Shadow visibility 与 specular occlusion。
9. Pre-exposure HDR、tone-map 后 LDR、NaN/Inf mask。

## 12. 迁移练习

1. 只用一个平面和一盏灯，验证 N/V/L/H 与线性颜色。
2. 独立实现并显示 D、F、V；先不用纹理。
3. 加金属度分流，确认 `metallic=1` 时漫反射消失。
4. 接预过滤环境和 DFG LUT，对比不同 roughness 的 mip。
5. 加 normal map 和三向投影，逐层验证空间变换。
6. 用路径追踪小场景生成参考图，比较实时 BRDF 的能量和粗糙度趋势，而不是追求像素完全一致。
