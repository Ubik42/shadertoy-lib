# Multiple Transparency

```yaml
id: XtyGWD
name: Multiple Transparency
author: P_Malin
source_url: https://www.shadertoy.com/view/XtyGWD
local_folder: assets/love-top-1000/000152-XtyGWD-Multiple_Transparency
render_sample: artifacts/render-samples/XtyGWD-Multiple_Transparency.png
deep_status: reviewed_visual_and_code
```

## 简介

一个手动 ray stack 的多透明物体实验。它在 Buffer A 中构造反射/折射子光线栈，反向累积颜色和吸收，再由 Image pass 做景深和调色，展示多层玻璃、酒液和高光互相穿透的效果。

## 视觉理解

截图是棋盘桌面上的透明/反射静物：蓝紫玻璃球、红色透明小球和酒杯。透明物体之间有折射、反射和高光，整体偏暖色电影调色。

## 代码理解与教学拆解

### 完整带中文注释源码

完整教学源码已迁移到 [中文注释源码/XtyGWD-Multiple_Transparency](../中文注释源码/XtyGWD-Multiple_Transparency/)。

| Pass | 完整中文注释源码 |
|---|---|
| Buffer A | [buffer_a.glsl](../中文注释源码/XtyGWD-Multiple_Transparency/buffer_a.glsl) |
| Image | [image.glsl](../中文注释源码/XtyGWD-Multiple_Transparency/image.glsl) |

### Pass 与数据流

这篇是“多层透明 ray tree”的标准案例。它解决的是 `Liquid in glass` 没有解决的问题：一次命中透明物体时，反射和折射两条贡献都应该保留，而 GLSL 没有递归函数可用。作者用固定长度数组 `RayInfo rayStack[12]` 先前向展开反射/折射子光线，再从栈尾反向合成颜色。

| Pass | 输入 | 输出 | 教学作用 |
|---|---|---|---|
| Buffer A | channel 1 cubemap、channel 2/3 纹理、可读上一帧 buffer | HDR 颜色 + alpha 中的 CoC | SDF 场景、材质、光照、`RayInfo rayStack[12]`、透明 ray tree 展开与反向合成。 |
| Image | `iChannel0 = Buffer A` | 最终颜色 | 读取 Buffer A 的 RGB 和 CoC，用黄金角 32 taps 做景深，再做 exposure、ColorGrade 和 Tonemap。 |

Buffer A 可以分成三层数据流：

1. 场景层：`Scene_GetDistance()` 组织地面、gloss paint 球、玻璃球/碗、酒杯和酒液。`iInsideObject` 控制当前 ray 在某个透明物体内时该物体距离取反，从而找出射面。
2. 材质层：`Scene_GetSurfaceInfo()` 按 material id 输出 `vR0`、`fSmoothness`、`fTransparency`、`fRefractiveIndex`。玻璃 IOR 为 1.5，酒液 IOR 为 1.3，透明度和颜色由局部位置/纹理调制。
3. 光线树层：`Scene_GetColorAndDepth()` 初始化主 ray，前向循环创建 child ray 并记录 `iChild0/iChild1`，反向循环读取 child 颜色，按 `vAmount` 累加回父 ray，再应用玻璃/酒液吸收和环境 FX。

### 核心函数与带注释代码

`RayInfo` 是这篇的核心数据结构。它把递归调用栈显式写成数组元素：每个元素知道自己从哪里来、往哪走、还剩多少距离、当前介质折射率、当前 inside object、颜色、能量权重和两个 child index。

```glsl
struct RayInfo
{
    vec3 vRayOrigin;
    vec3 vRayDir;
    float fStartDist;
    float fLengthRemaining;

    float fRefractiveIndex; // 当前介质 IOR

    int iObjectId;          // 当前所在透明物体，-1 表示空气/外部
    float fDist;
    vec3 vColor;
    vec3 vAmount;           // 本 ray 对父节点的能量权重

    int iChild0;            // 反射 child
    int iChild1;            // 折射 child
};

#define RAY_STACK_SIZE 12
RayInfo rayStack[RAY_STACK_SIZE];
```

主 ray 初始化为相机光线、空气折射率和满能量。`stackCurrent` 指向正在处理的 ray，`stackEnd` 指向下一个可写位置。

```glsl
int stackCurrent = 0;
int stackEnd = 1;
RayStack_Reset();

rayStack[0].vRayOrigin = vInRayOrigin;
rayStack[0].vRayDir = vInRayDir;
rayStack[0].fLengthRemaining = kMaxTraceDist;
rayStack[0].fRefractiveIndex = 1.0;
rayStack[0].vAmount = vec3(1.0);
rayStack[0].iChild0 = -1;
rayStack[0].iChild1 = -1;
```

前向展开阶段：每条 ray 命中后先算 surface 和 Fresnel。如果表面透明且折射贡献足够大，就创建折射 child。`traceResult.iObjectId == rayInfo.iObjectId` 表示当前 ray 正在离开同一个物体，child 的 `iObjectId` 要重置为空气；否则 child 进入新的透明物体。

```glsl
vec3 vReflectance = Light_GetFresnel(
    -rayInfo.vRayDir, surfaceInfo.vBumpNormal,
    surfaceInfo.vR0, surfaceInfo.fSmoothness
);

vec3 vTransmitAmount = (vec3(1.0) - vReflectance) * surfaceInfo.fTransparency;

if (surfaceInfo.fTransparency > 0.0)
{
    vec3 vTestAmount = vTransmitAmount * rayInfo.vAmount;
    if ((vTestAmount.x + vTestAmount.y + vTestAmount.z) > 0.01)
    {
        RayInfo refractRayInfo;
        refractRayInfo.vAmount = vTransmitAmount;
        refractRayInfo.vRayOrigin = surfaceInfo.vPos;
        refractRayInfo.iObjectId = traceResult.iObjectId;
        refractRayInfo.vRayDir = refract(rayInfo.vRayDir, surfaceInfo.vBumpNormal,
                                         rayInfo.fRefractiveIndex / surfaceInfo.fRefractiveIndex);

        if (traceResult.iObjectId == rayInfo.iObjectId)
            refractRayInfo.iObjectId = -1; // 从物体内部出射回空气

        rayInfo.iChild1 = stackEnd;
        RayStack_Set(stackEnd, refractRayInfo);
        stackEnd++;
    }
}
```

反射 child 只在 `doReflection` 允许时生成。注意它继承父 ray 的 `iObjectId` 和 `fRefractiveIndex`，因为反射不会穿过介质边界。

```glsl
if (doReflection)
{
    RayInfo reflectRayInfo;
    reflectRayInfo.vAmount = vReflectance;
    reflectRayInfo.vRayOrigin = surfaceInfo.vPos;
    reflectRayInfo.vRayDir = normalize(reflect(rayInfo.vRayDir, surfaceInfo.vBumpNormal));
    reflectRayInfo.iObjectId = rayInfo.iObjectId;
    reflectRayInfo.fRefractiveIndex = rayInfo.fRefractiveIndex;

    rayInfo.iChild0 = stackEnd;
    RayStack_Set(stackEnd, reflectRayInfo);
    stackEnd++;
}
```

反向合成阶段才真正把 child 颜色加回父 ray。这一步是替代递归返回值的关键：前面只是建立边，后面才沿 child index 折叠光线树。

```glsl
for (int iStackPos = RAY_STACK_SIZE - 1; iStackPos >= 0; iStackPos--)
{
    RayInfo rayInfo = RayStack_Get(iStackPos);

    if (rayInfo.iChild0 >= 0) {
        RayInfo childRayInfo = RayStack_Get(rayInfo.iChild0);
        if (childRayInfo.fDist > 0.0)
            rayInfo.vColor += childRayInfo.vAmount * childRayInfo.vColor;
    }

    if (rayInfo.iChild1 >= 0) {
        RayInfo childRayInfo = RayStack_Get(rayInfo.iChild1);
        if (childRayInfo.fDist > 0.0)
            rayInfo.vColor += childRayInfo.vAmount * childRayInfo.vColor;
    }

    rayInfo.vColor = Env_ApplyAtmosphere(rayInfo.vColor,
        rayInfo.vRayOrigin, rayInfo.vRayDir, rayInfo.fDist, rayInfo.iObjectId);
    RayStack_Set(iStackPos, rayInfo);
}
```

材质层把 glass/wine 分开，给 ray tree 提供真正的状态差异：

```glsl
if (traceResult.iObjectId == MAT_GLASS) {
    surfaceInfo.fTransparency = clamp(surfaceInfo.vPos.y * 5.0 + vAlbedo.g * 3.0, 0.0, 1.0);
    surfaceInfo.fRefractiveIndex = 1.5;
}

if (traceResult.iObjectId == MAT_WINE) {
    surfaceInfo.fTransparency = 1.0;
    surfaceInfo.fRefractiveIndex = 1.3;
}

if (traceResult.iObjectId == iInsideObject) {
    surfaceInfo.fRefractiveIndex = 1.0; // 当前 ray 正在离开同一物体
}
```

Image pass 的景深不是透明算法的一部分。Buffer A 把 CoC 写入 alpha，Image 再用黄金角 32 taps gather：

```glsl
vec4 vSample = textureLod(iChannel0, vUV, 0.0).rgba;
float fCoC = vSample.w;

for (int i = 1; i < BLUR_TAPS; i++) {
    float t = float(i) / float(BLUR_TAPS);
    float fTheta = t * float(BLUR_TAPS) * fGolden;
    float fRadius = fCoC * sqrt(t * float(BLUR_TAPS)) / sqrt(float(BLUR_TAPS));
    vec2 vTapUV = vUV + vec2(sin(fTheta), cos(fTheta)) * fRadius;
    vec4 vTapSample = textureLod(iChannel0, vTapUV, 0.0).rgba;
    vResult += vTapSample.rgb * max(0.001, vTapSample.w);
}
```

### 教学拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：参考样本。

学习说明：

一个手动 ray stack 的多透明物体实验。它在 Buffer A 中构造反射/折射子光线栈，反向累积颜色和吸收，再由 Image pass 做景深和调色，展示多层玻璃、酒液和高光互相穿透的效果。

学习要点：
- GLSL 中无法递归时，可以用固定数组模拟 ray tree，再反向合成子 ray。
- 透明材质需要同时记录当前 inside object 和 refractive index，才能判断出入介质。
- 子 ray 的能量阈值可用于早停，防止反射/折射栈爆满。
- CoC 写入 alpha 后再做单独景深 pass，是 Shadertoy 多 pass 中常见结构。

练习方向：
- 第一阶段先定义固定光线栈。实现 `RayInfo rayStack[12]`，记录 origin、direction、remaining length、IOR、inside object、color、weight、parent/child index 和 termination reason；用调试表显示当前栈内容。
- 第二阶段只做单透明物体。让主 ray 命中一个玻璃球或酒杯，按 Fresnel 创建 reflection child 与 refraction child，记录每条 child ray 的权重、方向和 IOR；先确保出入介质判断正确。
- 第三阶段扩展到多材质静物。加入 glass、wine、gloss paint、背景和桌面，让不同材质有不同 R0、smoothness、transparency、refractive index 与吸收颜色；分屏显示材质 id、inside object 和当前 IOR。
- 第四阶段实现前向展开。主 ray 从栈头开始，命中后按规则分裂或继续，使用能量阈值和 stack size 防止爆炸；统计被截断的 ray 数、低能早停数和最大深度。
- 第五阶段实现反向合成。从栈尾向前合成 child ray 颜色，在父 ray 上应用玻璃/酒液吸收、环境贡献、反射高光和 FX；对比“只正向 throughput”和“固定栈反向合成”的结构差异。
- 第六阶段系统调边界。分别改变 `RAY_STACK_SIZE`、早停阈值、折射率、吸收强度和透明物体数量，观察多层玻璃互相穿透、颜色变暗、丢失反射或截断伪影的边界。
- 第七阶段拆摄影后处理。Buffer A 写颜色和 CoC，Image pass 用黄金角 32 taps 做景深，再比较无景深、景深前、暖色 tonemap 后的静物摄影感；明确 DOF 是后处理层，不是透明栈本体。
- 最后把它作为透明材质高级案例：GLSL 无递归时用固定数组模拟 ray tree，先前向展开，再反向合成；它和 path tracing bounce、单物体折射、屏幕后处理景深要分层学习。

案例关系：

- 标准角色：本篇是透明材质路线里第一个真正需要“分支光线”的标准案例。它比单 ray inside/outside 状态机更复杂，因为反射和折射同时保留，并在固定数组里形成树。
- 前置依赖：先读 `Liquid in glass` 理解当前介质和 IOR 切换，再读本篇理解多个 child ray 如何继承 `iObjectId`、`fRefractiveIndex` 和 `vAmount`。
- 变体/边界：`Crystal Drops` 也有透明液滴和 DOF，但主体是 cubemap 环境折反射 + 镜头后处理，不维护 ray tree；`2015/12/12` 和 `Cosmic Marble` 是单次折射/内部 SDF 入门，不解决多对象透明互穿。
- 改写方向：先把 `RAY_STACK_SIZE`、能量阈值、反射/折射 child 开关做成可视化调试，再改材质和场景。固定栈最容易出错的不是 Fresnel 公式，而是 child index、inside object 和截断策略。

前端展示建议：提供 ray stack 表、child link 图、当前介质 IOR、`vAmount` 能量、栈截断计数、反向合成步骤和 Buffer A/Image 分屏。景深 pass 要和透明 ray tree 分开开关，避免把摄影后处理误当成多层透明算法的一部分。

## 其他信息

### 可复用技巧

- GLSL 中无法递归时，可以用固定数组模拟 ray tree，再反向合成子 ray。
- 透明材质需要同时记录当前 inside object 和 refractive index，才能判断出入介质。
- 子 ray 的能量阈值可用于早停，防止反射/折射栈爆满。
- CoC 写入 alpha 后再做单独景深 pass，是 Shadertoy 多 pass 中常见结构。

### 局限

- `RAY_STACK_SIZE` 固定为 12，多层复杂透明会被截断。
- 折射、吸收和景深均为演示级近似，不是完整 path tracing。
- 代码把材质、场景和 stack 调度放在一个大 Buffer 中，后续维护成本高。

### 二次复查记录

这篇适合放在“多层透明 / GLSL 无递归 ray tree”的高级材质章节。它的画面里有蓝色玻璃球、红色透明碗、酒杯、酒液和反射地面，重点不是单个折射公式，而是多个透明物体互相遮挡、反射、折射时，如何在 Shadertoy 的固定循环和无递归限制下管理光线分支。

核心结构是 `RayInfo rayStack[12]`。每个 `RayInfo` 保存 origin、direction、剩余长度、当前介质折射率、所在物体 id、当前颜色、能量权重以及两个 child index。`Scene_GetColorAndDepth()` 先从主相机光线开始向前遍历 stack：每条光线命中表面后计算 surfaceInfo、Fresnel、直接光，并按透明度创建折射 child，按反射率创建反射 child。这样它实际生成了一棵被固定数组截断的反射/折射树。

前向生成之后，代码从 stack 尾部倒序合成颜色。父 ray 会读取 `iChild0/iChild1` 指向的子 ray，把子 ray 颜色按 `vAmount` 累加回来，再对本 ray 应用 atmosphere 和 FX。这个“先展开树、再反向折叠”的模式，是 GLSL 中替代递归函数的关键技巧。它比简单循环 bounce 更适合多个透明物体，因为每次命中都可以同时保留反射与折射两条贡献。

材质层也支撑了多透明表现。`Scene_GetSurfaceInfo()` 为 glass、wine、gloss paint 等物体设置不同 R0、smoothness、transparency 和 refractive index；玻璃区域还会根据局部位置和纹理调整透明度，酒液单独使用高透明度和颜色。Image pass 再读取 Buffer A 的颜色与 CoC，使用黄金角 32 taps 做景深 gather，最后用暖色 tonemap/color grade 把技术 demo 变成静物摄影感。

手册中可把它和 `Refraction + post proc` 对照：`Refraction + post proc` 是单条光线在一个抽象玻璃体内有限反弹，代码短、流程集中；本篇是多个透明对象的栈式分支和反向合成，代码更重，但更接近真实场景里“杯子、液体、玻璃球同时出现”的问题。学习重点应是 ray tree 管理，而不是把它误读成完整 path tracing。

### 质量审计记录

审计结论：这是多层透明、反射/折射 ray tree 和景深后处理的高级案例，源码没有明确统一许可证。它应作为透明材质章节的核心工程样本，重点是 GLSL 无递归环境中的光线栈管理。

教学拆解应围绕 `RayInfo rayStack[12]`：前向阶段从主光线展开反射/折射 child，记录介质折射率、所在对象、能量权重和 child index；反向阶段从 stack 尾部合成子光线颜色，并叠加吸收、环境和 FX。材质层再讲 glass/wine/gloss paint 的 R0、smoothness、transparency 和 refractive index 差异。

质量边界：固定栈大小会截断复杂透明，折射/吸收/DOF 都是演示级近似；代码结构较重。手册中应把它与单物体折射、普通 path tracing bounce 和屏幕后处理景深分层对照。
