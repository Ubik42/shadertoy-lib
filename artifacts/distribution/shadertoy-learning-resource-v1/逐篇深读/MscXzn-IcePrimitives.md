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

### 完整带中文注释源码

完整教学源码已迁移到 [中文注释源码/MscXzn-IcePrimitives](../中文注释源码/MscXzn-IcePrimitives/)。

| Pass | 完整中文注释源码 |
|---|---|
| Buffer A | [buffer_a.glsl](../中文注释源码/MscXzn-IcePrimitives/buffer_a.glsl) |
| Image | [image.glsl](../中文注释源码/MscXzn-IcePrimitives/image.glsl) |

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
