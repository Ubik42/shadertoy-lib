# Liquid in glass

```yaml
id: 3tfcRS
name: Liquid in glass
author: tmst
source_url: https://www.shadertoy.com/view/3tfcRS
local_folder: assets/love-top-1000/000179-3tfcRS-Liquid_in_glass
render_sample: artifacts/render-samples/3tfcRS-Liquid_in_glass.png
deep_status: reviewed_visual_and_code
```

## 简介

一个把玻璃容器、液体晃动和折射整合在单个反馈 buffer 里的 shader。它用少量 texel 保存简化物理状态，用 SDF 描述可替换容器和水体，再在 raymarch 中按 air/glass/water 状态机处理反射、折射、透明度和调试视图。

## 视觉理解

截图是一个透明玻璃容器和内部液体，背景被折射和模糊成暖色块。玻璃边缘、液体界面和内部反射都比较明显，像一个可拖动晃动的 potion/glass SDF demo。

## 代码理解与教学拆解

### 完整带中文注释源码

以下按本地文件和实际执行顺序收录。中文注释标出状态 texel、坐标变换、介质切换和停止条件；保留原函数顺序，读者可以直接将这段与 `assets/love-top-1000/000179-3tfcRS-Liquid_in_glass/` 对照。

#### Buffer A：状态、SDF 与透明介质 raymarch

```glsl
// Buffer A：既保存上一帧交互状态，也输出本帧画面。
#define LAST_FRAME iChannel0
#define SKYBOX(v) texture(iChannel1, v).rgb
#define KEY_SAMPLER iChannel2

#define PI 3.141592653589793
#define HALFPI 1.570796326794896
#define SQRT2INV 0.7071067811865475
#define POLAR(theta) vec3(cos(theta), 0.0, sin(theta))
#define SPHERICAL(theta, phi) (sin(phi) * POLAR(theta) + vec3(0.0, cos(phi), 0.0))

// 键盘纹理中的按键索引：分别切掉 opacity、折射，或显示步数/法线。
#define KEY_A 65
#define KEY_S 83
#define KEY_D 68
#define KEY_F 70

// GLSL refract 在全反射时返回零向量；改用反射方向可以让 ray 继续有效。
vec3 refractFix(vec3 I, vec3 N, float eta) {
    float k = 1.0 - eta * eta * (1.0 - dot(N, I) * dot(N, I));
    return k < 0.0
        ? reflect(I, N)
        : eta * I - (eta * dot(N, I) + sqrt(k)) * N;
}

// 前景以 alpha 覆盖背景。内部介质每步写入的颜色会按这个规则累积。
vec4 blendOnto(vec4 cFront, vec4 cBehind) {
    return cFront + (1.0 - cFront.a) * cBehind;
}
vec4 blendOnto(vec4 cFront, vec3 cBehind) {
    return cFront + (1.0 - cFront.a) * vec4(cBehind, 1.0);
}

// 四元数只用于容器的演示旋转；状态仍只占一个 vec4 texel。
#define QID vec4(0.0, 0.0, 0.0, 1.0)
vec4 slerp(vec4 a, vec4 b, float t) {
    float d = dot(a, b);
    vec4 a2 = a;
    if (d < 0.0) { d = -d; a2 = -a; }
    if (d > 0.999) return normalize(mix(a2, b, t));
    float theta = acos(d);
    return (sin((1.0-t) * theta) * a2 + sin(t * theta) * b) / sin(theta);
}
vec4 qMul(vec4 a, vec4 b) {
    return vec4(
        a.w*b.x + a.x*b.w + a.y*b.z - a.z*b.y,
        a.w*b.y - a.x*b.z + a.y*b.w + a.z*b.x,
        a.w*b.z + a.x*b.y - a.y*b.x + a.z*b.w,
        a.w*b.w - a.x*b.x - a.y*b.y - a.z*b.z
    );
}
vec4 qConj(vec4 q) { return vec4(-q.xyz, q.w); }
vec4 qRot(vec3 nvAxis, float angle) {
    return vec4(nvAxis * sin(angle * 0.5), cos(angle * 0.5));
}
mat3 qToMat(vec4 q) {
    float wx = q.w*q.x, wy = q.w*q.y, wz = q.w*q.z;
    float xx = q.x*q.x, xy = q.x*q.y, xz = q.x*q.z;
    float yy = q.y*q.y, yz = q.y*q.z, zz = q.z*q.z;
    return mat3(
        1.0 - 2.0*(yy + zz), 2.0*(xy + wz),       2.0*(xz - wy),
        2.0*(xy - wz),       1.0 - 2.0*(xx + zz), 2.0*(yz + wx),
        2.0*(xz + wy),       2.0*(yz - wx),       1.0 - 2.0*(xx + yy)
    );
}

// Buffer A 的 (0..4, 0) 五个 texel 是状态表，不能被普通画面覆盖。
struct state {
    vec3 p;  // 容器/摆锤中心
    vec3 q;  // 鼠标投影得到的目标位置
    vec3 v;  // 液面法线，同时是摆锤 bob 方向
    vec3 L;  // 简化角动量
    vec4 pr; // 容器旋转四元数
};

state readState() {
    state s = state(vec3(0.0), vec3(0.0),
        vec3(0.0, -cos(0.25*PI), sin(0.25*PI)), vec3(0.0, 0.5, 0.0), QID);
    if (iFrame > 0) {
        s.p  = texelFetch(LAST_FRAME, ivec2(0, 0), 0).xyz;
        s.q  = texelFetch(LAST_FRAME, ivec2(1, 0), 0).xyz;
        s.v  = texelFetch(LAST_FRAME, ivec2(2, 0), 0).xyz;
        s.L  = texelFetch(LAST_FRAME, ivec2(3, 0), 0).xyz;
        s.pr = texelFetch(LAST_FRAME, ivec2(4, 0), 0);
    }
    return s;
}

// 只在这五个像素写状态；其他像素保留 mainColor 的画面输出。
void writeState(in state s, in vec2 fragCoord, inout vec4 fragColor) {
    if (abs(fragCoord.y - 0.5) < 0.5) {
        if      (abs(fragCoord.x - 0.5) < 0.5) fragColor = vec4(s.p, 1.0);
        else if (abs(fragCoord.x - 1.5) < 0.5) fragColor = vec4(s.q, 1.0);
        else if (abs(fragCoord.x - 2.5) < 0.5) fragColor = vec4(s.v, 1.0);
        else if (abs(fragCoord.x - 3.5) < 0.5) fragColor = vec4(s.L, 1.0);
        else if (abs(fragCoord.x - 4.5) < 0.5) fragColor = s.pr;
    }
}

#define RES iResolution
#define TAN_HALF_FOVY 0.5773502691896257
vec3 nvCamDirFromClip(vec3 iResolution, vec3 nvFw, vec2 clip) {
    vec3 nvRt = normalize(cross(nvFw, vec3(0.0, 1.0, 0.0)));
    vec3 nvUp = cross(nvRt, nvFw);
    return normalize(TAN_HALF_FOVY *
        (clip.x * (RES.x / RES.y) * nvRt + clip.y * nvUp) + nvFw);
}
void getCamera(in state s, in vec2 uv, out vec3 camPos, out vec3 nvCamDir) {
    vec2 mouseAng = vec2(HALFPI*0.75, PI*0.45) +
        0.2 * vec2(cos(0.5*iTime), sin(0.5*iTime));
    camPos = vec3(0.0, 2.0, 0.0) + 5.0 * SPHERICAL(mouseAng.x, mouseAng.y);
    vec3 lookTarget = mix(vec3(0.0), s.p, 0.05);
    vec3 nvCamFw = normalize(lookTarget - camPos);
    nvCamDir = nvCamDirFromClip(iResolution, nvCamFw, uv*2.0 - 1.0);
}

// 鼠标驱动目标 q，目标产生加速度/扭矩，扭矩再改变液面方向 v。
void updateState(inout state s) {
    if (iMouse.z > 0.5) {
        vec3 camPos, nvCamDir;
        getCamera(s, iMouse.xy / iResolution.xy, camPos, nvCamDir);
        float t = -camPos.y / nvCamDir.y; // 相机 ray 与 y=0 平面的交点
        if (t > 0.0 && t < 50.0) {
            s.q = camPos + t * nvCamDir;
            float qToCenter = length(s.q);
            if (qToCenter > 5.0) s.q *= 5.0 / qToCenter;
        }
    }
    float tmod = mod(iTime + 6.0, 9.0);
    vec4 qr = tmod < 3.0 ? qRot(vec3( SQRT2INV, 0.0, SQRT2INV), 0.75*PI) :
              tmod < 6.0 ? qRot(vec3(-SQRT2INV, 0.0, SQRT2INV), 0.5*PI) : QID;
    s.p += 0.25 * (s.q - s.p);
    s.pr = normalize(slerp(s.pr, qr, 0.075));
    vec3 a = -0.25 * (s.q - s.p) + vec3(0.0, -1.0, 0.0);
    a = qToMat(qConj(s.pr)) * a; // 转到容器局部空间
    vec3 T = cross(s.v, a);
    s.L = 0.96 * s.L + 0.2 * T;
    float ang = 0.25 * length(s.L);
    if (ang > 0.0001) s.v = normalize(qToMat(qRot(normalize(s.L), ang)) * s.v);
}

#define BOUNDING_SPHERE_RADIUS 4.0
#define GLASS_THICKNESS 0.25
float sdfPlane(vec3 planePoint, vec3 nvPlaneN, vec3 p) {
    return dot(p - planePoint, nvPlaneN);
}
// 将任意 signed distance 限在 [a,b] 厚度区间内，得到玻璃壳。
float sdfInterval(float a, float b, float x) {
    return abs(x - 0.5*(a+b)) - 0.5*(b-a);
}
float opSubtraction(float d1, float d2) { return max(-d1, d2); }
float opSmoothSubtraction(float d1, float d2, float k) {
    float h = clamp(0.5 - 0.5*(d2+d1)/k, 0.0, 1.0);
    return mix(d2, -d1, h) + k*h*(1.0-h);
}
// 外壳为超椭球，挖掉内圆柱。这里是容器的母体距离场。
float sdfContainer(vec3 p, state s) {
    vec3 d = abs(p - s.p);
    vec3 d2 = d*d;
    float sdBase = pow(dot(d2, d2), 0.25) - 2.0;
    float sdInner = length(d.xz) - 0.6;
    return opSmoothSubtraction(sdInner, sdBase, 0.5);
}
// 水体是容器内部再被倾斜平面裁切；v 直接决定液面方向。
float sdfWater(vec3 p, state s) {
    float dglass = sdfContainer(p, s);
    float dsurf = sdfPlane(s.p - 0.25*s.v, -s.v, p);
    return opSubtraction(opSmoothSubtraction(dsurf, dglass, 0.15), dglass);
}
float sdfGlass(vec3 p, state s) {
    return sdfInterval(0.0, GLASS_THICKNESS, sdfContainer(p, s));
}
#define SDF_N_EPS 0.005
#define SDF_NORMAL(sdfFn, p, s) normalize(vec3( \
    sdfFn(p+vec3(SDF_N_EPS,0.0,0.0),s)-sdfFn(p-vec3(SDF_N_EPS,0.0,0.0),s), \
    sdfFn(p+vec3(0.0,SDF_N_EPS,0.0),s)-sdfFn(p-vec3(0.0,SDF_N_EPS,0.0),s), \
    sdfFn(p+vec3(0.0,0.0,SDF_N_EPS),s)-sdfFn(p-vec3(0.0,0.0,SDF_N_EPS),s)))

#define SDF_EPS 0.01
#define DSTEP_ADJUST_EPS 0.02
#define STEPS 80
#define LIGHT_COLOR vec3(1.0)
#define GLASS_COLOR vec3(0.01, 0.0, 0.4)
#define GLASS_OPACITY 0.6
#define WATER_COLOR vec3(1.0)
#define WATER_OPACITY 0.15
#define IR_AIR 1.0
#define IR_GLASS 1.5
#define IR_WATER 1.333
#define SUBSTANCE_AIR 0
#define SUBSTANCE_GLASS 1
#define SUBSTANCE_WATER 2

vec4 computeSpecular(float coefficient, float exponent, vec3 n, vec3 toLight, vec3 toCam) {
    vec3 h = normalize(toLight + toCam);
    return coefficient * pow(max(0.0, dot(n, h)), exponent) * vec4(LIGHT_COLOR, 1.0);
}

// 一条 ray 只保存当前介质；遇到界面时切换 air/glass/water 并更新方向。
void march(in state s, in vec3 pRay, in vec3 nvRayIn, out vec4 color, out vec3 nvRayOut) {
    bool skipOpacity = texelFetch(KEY_SAMPLER, ivec2(KEY_A, 0), 0).x > 0.5;
    bool skipRefraction = texelFetch(KEY_SAMPLER, ivec2(KEY_S, 0), 0).x > 0.5;
    bool debugSteps = texelFetch(KEY_SAMPLER, ivec2(KEY_D, 0), 0).x > 0.5;
    bool debugNormal = texelFetch(KEY_SAMPLER, ivec2(KEY_F, 0), 0).x > 0.5;
    vec3 pLightO = pRay + vec3(0.0, 10.0, 0.0);
    mat3 prMatInv = qToMat(qConj(s.pr));
    vec3 pCam = prMatInv * (pRay - s.p) + s.p;
    vec3 pLight = prMatInv * (pLightO - s.p) + s.p;
    vec3 pCur = pCam;
    vec3 nvRayCur = prMatInv * nvRayIn;
    color = vec4(0.0);
    int curSubstance = SUBSTANCE_AIR;
    int i = 0;
    for (; i < STEPS; i++) {
        vec3 centerToCur = pCur - s.p;
        // 远离包围球且继续朝外，或颜色已不透明，均停止 marcher。
        if ((length(centerToCur) > BOUNDING_SPHERE_RADIUS && dot(nvRayCur, centerToCur) > 0.0) ||
            color.a > 0.95) break;

        float sdGlass = sdfGlass(pCur, s);
        float sdWater = sdfWater(pCur, s);
        vec3 dpStep = abs(min(sdGlass, sdWater)) * nvRayCur;
        vec3 nvGlass = SDF_NORMAL(sdfGlass, pCur, s);
        vec3 nvWater = SDF_NORMAL(sdfWater, pCur, s);

        if (curSubstance == SUBSTANCE_AIR) {
            if (sdGlass < SDF_EPS && dot(nvGlass, nvRayCur) < 0.0) {
                curSubstance = SUBSTANCE_GLASS;
                color = blendOnto(color, computeSpecular(0.8, 80.0, nvGlass,
                    normalize(pLight-pCur), normalize(pCam-pCur)));
                float cosHit = clamp(dot(nvGlass, -nvRayCur), 0.0, 1.0);
                float r0 = pow((IR_GLASS-IR_AIR)/(IR_GLASS+IR_AIR), 2.0);
                float refl = mix(r0, 1.0, pow(1.0-cosHit, 3.0));
                color = blendOnto(color, refl * vec4(SKYBOX(reflect(nvRayCur, nvGlass)), 1.0));
                dpStep = sdGlass*nvRayCur - DSTEP_ADJUST_EPS*nvGlass;
                if (!skipRefraction) nvRayCur = refractFix(nvRayCur, nvGlass, IR_AIR/IR_GLASS);
            } else if (sdWater < SDF_EPS && dot(nvWater, nvRayCur) < 0.0) {
                curSubstance = SUBSTANCE_WATER;
                color = blendOnto(color, computeSpecular(1.0, 40.0, nvWater,
                    normalize(pLight-pCur), normalize(pCam-pCur)));
                float cosHit = clamp(dot(nvWater, -nvRayCur), 0.0, 1.0);
                float r0 = pow((IR_WATER-IR_AIR)/(IR_WATER+IR_AIR), 2.0);
                float refl = mix(r0, 1.0, pow(1.0-cosHit, 5.0));
                color = blendOnto(color, refl * vec4(SKYBOX(reflect(nvRayCur, nvWater)), 1.0));
                dpStep = sdWater*nvRayCur - DSTEP_ADJUST_EPS*nvWater;
                if (!skipRefraction) nvRayCur = refractFix(nvRayCur, nvWater, IR_AIR/IR_WATER);
            }
        } else if (curSubstance == SUBSTANCE_GLASS) {
            float d = -sdGlass; vec3 n = -nvGlass; // 内部距离和法线都反向解释
            dpStep = abs(d) * nvRayCur;
            if (!skipOpacity) color = blendOnto(color,
                clamp(GLASS_OPACITY*d, 0.0, 1.0) * vec4(GLASS_COLOR, 1.0));
            if (d < SDF_EPS && dot(n, nvRayCur) < 0.0) {
                curSubstance = SUBSTANCE_AIR;
                dpStep = d*nvRayCur - DSTEP_ADJUST_EPS*n;
                if (!skipRefraction) nvRayCur = refractFix(nvRayCur, n, IR_GLASS/IR_AIR);
            }
        } else {
            float d = -sdWater; vec3 n = -nvWater;
            dpStep = abs(d) * nvRayCur;
            if (!skipOpacity) color = blendOnto(color,
                clamp(WATER_OPACITY*d, 0.0, 1.0) * vec4(WATER_COLOR, 1.0));
            if (d < SDF_EPS && dot(n, nvRayCur) < 0.0) {
                curSubstance = SUBSTANCE_AIR;
                dpStep = d*nvRayCur - DSTEP_ADJUST_EPS*n;
                if (!skipRefraction) nvRayCur = refractFix(nvRayCur, n, IR_WATER/IR_AIR);
            }
        }
        pCur += dpStep;
    }
    nvRayOut = qToMat(s.pr) * nvRayCur; // 采样 cubemap 前回到世界空间
    if (debugSteps) color = vec4(vec3(float(i)/float(STEPS)), 1.0);
    else if (debugNormal) color = vec4(0.5 + 0.5*nvRayOut, 1.0);
}

vec4 mainColor(vec2 fragCoord, state s) {
    vec3 camPos, nvCamDir;
    getCamera(s, fragCoord / RES.xy, camPos, nvCamDir);
    vec4 color; vec3 nvRayOut;
    march(s, camPos, nvCamDir, color, nvRayOut);
    return blendOnto(color, SKYBOX(nvRayOut)); // 未被介质覆盖的部分才显示天空盒
}
void mainImage(out vec4 fragColor, in vec2 fragCoord) {
    state s = readState();
    fragColor = mainColor(fragCoord, s);
    updateState(s);
    writeState(s, fragCoord, fragColor);
}
```

#### Image：仅呈现 Buffer A

```glsl
// Image 不参与物理或透明计算，只复制 Buffer A 的最终画面。
void mainImage(out vec4 fragColor, in vec2 fragCoord) {
    vec2 uv = fragCoord / iResolution.xy;
    fragColor = textureLod(iChannel0, uv, 0.0);
}
```

### Pass 与数据流

这篇是“玻璃容器与液体状态机”的最小核心案例。它和 `Multiple Transparency` 的区别很明确：这里没有保留反射/折射子树，也没有固定 ray stack；它沿一条 ray 前进，并维护当前 ray 正处在 `air`、`glass` 还是 `water`。教学重点是“介质状态和界面事件”，不是多透明对象的分支合成。

| Pass | 输入 | 输出 | 教学作用 |
|---|---|---|---|
| Buffer A | `iChannel0 = Buffer A` 上一帧、`iChannel1` cubemap、`iChannel2` keyboard、`iMouse` | 画面颜色，同时在前 5 个 texel 保存状态 | 读取/更新交互物理状态，构建容器/玻璃/水体 SDF，并在 `march()` 中维护 air/glass/water 介质状态。 |
| Image | `iChannel0 = Buffer A` | 最终颜色 | 只复制 Buffer A，说明主体算法全部在 Buffer A。 |

Buffer A 的数据流分两条线：

1. 状态线：`readState()` 从上一帧前 5 个 texel 读取容器位置 `p`、鼠标目标 `q`、液面法线/摆锤向量 `v`、角动量 `L` 和容器旋转四元数 `pr`；`updateState()` 用鼠标投影、简化 torque 和 slerp 更新它们；`writeState()` 把新状态写回同一批 texel。
2. 渲染线：相机 ray 进入 `march()`，先被变换到容器局部空间，再同时查询 `sdfGlass()` 和 `sdfWater()`；每遇到界面就根据当前介质切换状态、计算 Schlick 反射、`refractFix()` 折射、内部 opacity 和调试视图。

`shader.json` 的输入也说明了这一点：Buffer A 的 channel 0 是自反馈，channel 1 是 cubemap，channel 2 是键盘；Image pass 只从 Buffer A 取最终像素。

### 核心函数与带注释代码

前 5 个 texel 是这篇的交互状态表。它们和普通画面像素共存在 Buffer A 中，所以初始化、读取和写回都必须保持 texel 坐标稳定。

```glsl
struct state {
    vec3 p;  // 容器当前位置 / pendulum pivot
    vec3 q;  // 鼠标投影得到的目标点
    vec3 v;  // 液面法线或摆锤 bob，控制液面倾斜
    vec3 L;  // 角动量
    vec4 pr; // 容器旋转四元数
};

state readState() {
    state s = state(...);
    if (iFrame > 0) {
        s.p  = texelFetch(LAST_FRAME, ivec2(0, 0), 0).xyz;
        s.q  = texelFetch(LAST_FRAME, ivec2(1, 0), 0).xyz;
        s.v  = texelFetch(LAST_FRAME, ivec2(2, 0), 0).xyz;
        s.L  = texelFetch(LAST_FRAME, ivec2(3, 0), 0).xyz;
        s.pr = texelFetch(LAST_FRAME, ivec2(4, 0), 0);
    }
    return s;
}
```

几何层拆成三个函数。容器外形、玻璃厚度和液面裁切互相独立，所以后续改成瓶子、杯子或异形罐时，不需要重写整个 marcher。

```glsl
float sdfContainer(vec3 p, state s) {
    vec3 d = abs(p - s.p);
    vec3 d2 = d * d;
    float sdBase = pow(dot(d2, d2), 0.25) - 2.0; // superellipse 外壳
    float sdInner = length(d.xz) - 0.6;          // 内腔
    return opSmoothSubtraction(sdInner, sdBase, 0.5);
}

float sdfWater(vec3 p, state s) {
    float dglass = sdfContainer(p, s);
    float depth = -0.25;
    float dsurf = sdfPlane(s.p + depth * s.v, -s.v, p); // 倾斜液面
    return opSubtraction(opSmoothSubtraction(dsurf, dglass, 0.15), dglass);
}

float sdfGlass(vec3 p, state s) {
    return sdfInterval(0.0, GLASS_THICKNESS, sdfContainer(p, s)); // 壳层 interval
}
```

`refractFix()` 是透明状态机的安全阀。GLSL `refract()` 在全内反射时返回零向量，这会让后续 ray 方向失效；这里直接退回 `reflect()`。

```glsl
vec3 refractFix(vec3 I, vec3 N, float eta) {
    float k = 1.0 - eta * eta * (1.0 - dot(N, I) * dot(N, I));
    return k < 0.0
        ? reflect(I, N) // 全内反射
        : eta * I - (eta * dot(N, I) + sqrt(k)) * N;
}
```

`march()` 的关键不是最近距离，而是 `curSubstance`。同样的 `sdGlass/sdWater`，在空气、玻璃内部和水内部的语义不同；进入和离开界面时要用不同 IOR 比值。

```glsl
int curSubstance = SUBSTANCE_AIR;

for (int i = 0; i < STEPS; i++) {
    float sdGlass = sdfGlass(pCur, s);
    float sdWater = sdfWater(pCur, s);
    vec3 nvGlass = SDF_NORMAL(sdfGlass, pCur, s);
    vec3 nvWater = SDF_NORMAL(sdfWater, pCur, s);

    if (curSubstance == SUBSTANCE_AIR) {
        if (sdGlass < SDF_EPS && dot(nvGlass, nvRayCur) < 0.0) {
            curSubstance = SUBSTANCE_GLASS;
            // 空气 -> 玻璃：Schlick 反射 + cubemap，高折射率进入。
            nvRayCur = refractFix(nvRayCur, nvGlass, IR_AIR / IR_GLASS);
        } else if (sdWater < SDF_EPS && dot(nvWater, nvRayCur) < 0.0) {
            curSubstance = SUBSTANCE_WATER;
            nvRayCur = refractFix(nvRayCur, nvWater, IR_AIR / IR_WATER);
        }
    } else if (curSubstance == SUBSTANCE_GLASS) {
        float sdGlassInv = -sdGlass;
        vec3 nvGlassInv = -nvGlass;
        color = blendOnto(color, clamp(GLASS_OPACITY * sdGlassInv, 0.0, 1.0)
                                * vec4(GLASS_COLOR, 1.0));
        if (sdGlassInv < SDF_EPS && dot(nvGlassInv, nvRayCur) < 0.0) {
            curSubstance = SUBSTANCE_AIR;
            nvRayCur = refractFix(nvRayCur, nvGlassInv, IR_GLASS / IR_AIR);
        }
    } else if (curSubstance == SUBSTANCE_WATER) {
        float sdWaterInv = -sdWater;
        vec3 nvWaterInv = -nvWater;
        color = blendOnto(color, clamp(WATER_OPACITY * sdWaterInv, 0.0, 1.0)
                                * vec4(WATER_COLOR, 1.0));
        if (sdWaterInv < SDF_EPS && dot(nvWaterInv, nvRayCur) < 0.0) {
            curSubstance = SUBSTANCE_AIR;
            nvRayCur = refractFix(nvRayCur, nvWaterInv, IR_WATER / IR_AIR);
        }
    }
}
```

ASDF 键是长期调试入口：A 跳过 opacity，S 跳过 refraction，D 输出 step 数，F 输出 normal。透明容器 shader 出错时，先用这些开关判断问题来自厚度、折射方向、步进还是法线。

### 教学拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：水体与海面、多 Pass 管线、反馈 Buffer 与时间累积、流体、粒子、反应扩散与元胞自动机。难度 5，定位：参考样本。

学习说明：

一个把玻璃容器、液体晃动和折射整合在单个反馈 buffer 里的 shader。它用少量 texel 保存简化物理状态，用 SDF 描述可替换容器和水体，再在 raymarch 中按 air/glass/water 状态机处理反射、折射、透明度和调试视图。

学习要点：
- 交互物理状态可以和渲染结果共用一个 buffer，只要固定保留前几个 texel。
- 折射 marcher 要显式维护当前介质，不能只看最近 SDF。
- refractFix 用全反射替代 GLSL refract 的零向量，能避免黑斑。
- 容器 SDF 和液体平面分离后，替换瓶子形状很容易。

练习方向：
- 用前几个 texel 保存 `p/q/v/L/pr` 交互状态，并做调试视图显示容器位置、目标、液面法线、角动量和四元数。这个 shader 的特殊点是交互物理状态和渲染结果共用一个 feedback buffer；固定 texel 的语义必须先画清楚，否则透明渲染错误很难定位。
- 用鼠标投影更新目标点 `q`，再通过简化 torque 更新 `L` 和液面方向 `v`，明确液体是摆锤式平面晃动。它不是自由表面流体，也没有粒子或压力投影；液面近似为会随容器运动倾斜的平面，适合展示杯中液体晃动的视觉。
- 把容器 SDF、玻璃壳 interval 和液面平面裁切分成三个函数，方便替换杯子/瓶子外形。容器形状决定玻璃外壳，interval 决定厚度，液面平面决定水体截断。三者拆开后，可以把杯子换成瓶子、球罐或异形容器。
- 在 marcher 中显式维护 air/glass/water 介质状态，界面处处理 Schlick、`refractFix`、全反射和厚度 opacity。透明介质不能只找最近 SDF；射线进入玻璃、进入水、离开水、离开玻璃时，每一步的折射率和反射权重都不同。`refractFix` 用全反射替代零向量，能避免黑斑。
- 用 A/S/D/F 或 UI 开关显示 opacity、refraction、step debug、normal debug，排查透明介质状态机的错误。透明 shader 的 bug 往往表现为黑块、错误穿透或边界闪烁；调试视图要长期保留，方便区分是几何 interval、介质状态还是折射方向出了问题。
- 增加状态 texel viewer。把前 5 个 texel 解码成 `p/q/v/L/pr`，显示数值、向量箭头和上一帧/当前帧差值，方便定位 feedback buffer 初始化或采样错误。
- 做介质路径追踪。沿选定 ray 列出 air -> glass -> water -> glass -> air 的界面事件、法线、折射率、Schlick 权重、厚度 opacity 和全反射状态。
- 建几何层剥离。container outer SDF、inner cavity、glass interval、水体平面裁切、最终最近界面五栏显示，帮助替换瓶子形状。
- 做调试键前端化。A/S/D/F 对应 opacity、refraction、step、normal 的状态直接显示在 UI 上，并提供鼠标拖动/固定姿态两种重放。
- 前端展示建议：提供 state texel inspector、medium event log、geometry layer toggles、slosh replay、keyboard debug badges 和 cubemap dependency 提示。

案例关系：

- 锚点角色：本篇是玻璃容器与液体介质状态机的最小核心案例，负责讲 `air -> glass -> water -> air` 这类界面事件如何在单条 ray 中维护。
- 与 `IcePrimitives` 的关系：两者都要处理介质内步进，但 `IcePrimitives` 重点是同一个透明 SDF 的出口追踪，本篇重点是多个介质的 IOR、opacity 和界面顺序。
- 与 `Multiple Transparency` 的关系：本篇保留一个当前介质状态；`Multiple Transparency` 保留反射/折射 child ray 的固定数组栈。先读本篇能理解“光线在哪个介质里”，再读 ray stack 才能理解多个 child 的状态继承。
- 边界提醒：液体晃动只是 pendulum-like 平面近似，不是自由表面流体；cubemap 是主要反射/折射参照，场景内多次折射并不完整。

## 其他信息

### 可复用技巧

- 交互物理状态可以和渲染结果共用一个 buffer，只要固定保留前几个 texel。
- 折射 marcher 要显式维护当前介质，不能只看最近 SDF。
- `refractFix` 用全反射替代 GLSL `refract` 的零向量，能避免黑斑。
- 容器 SDF 和液体平面分离后，替换瓶子形状很容易。

### 局限

- 液体只是 pendulum-like 平面晃动，不是真正流体模拟。
- 透明折射依赖 cubemap 背景，缺少真实场景物体的多次折射。
- 所有状态写在同一个 buffer，改分辨率、清空或采样器设置错误都会影响交互连续性。

### 二次复查记录

复查日期：2026-07-03

复查结论保持：这是“交互状态 + SDF 玻璃/液体折射”的工程型 shader，而不是真实流体。Buffer A 同时承担状态持久化、物理更新、raymarch 和最终颜色，Image pass 只是复制 Buffer A。

补充源码依据：

- `state` 结构把 `p/q/v/L/pr` 写在前 5 个 texel，分别表示容器位置、鼠标目标、液体法线/摆锤、角动量和容器四元数。
- `updateState()` 用鼠标投影驱动 `q`，再用简化 torque 更新 `L` 和液面方向 `v`。
- `sdfContainer()` 用 superellipse 外形减去内部圆柱，`sdfWater()` 用液面平面裁切容器内部，`sdfGlass()` 用 interval 生成玻璃厚度。
- `march()` 显式维护 air/glass/water 三种介质，界面处计算 Schlick 反射、`refractFix()` 折射和厚度 opacity。
- A/S/D/F 键分别控制 opacity、refraction、step debug、normal debug。

学习价值：

- 适合放进“透明介质 raymarch 状态机”主题。
- 这种少量 texel 存交互状态的写法，适合作为固定视角/可拖拽容器类 shader 的模板。
- 本地预览若键盘 sampler 或 self-buffer 失效，会直接破坏调试和晃动状态。

### 质量审计记录

审计结论：这篇应归入 interactive transparent-medium state machine / SDF glass-liquid refraction / feedback-buffer slosh state。它是工程型透明介质 demo，不是真实流体模拟。

教学手册中建议按状态和介质两条线讲：前 5 个 texel 保存 `p/q/v/L/pr`，用于容器位置、鼠标目标、液面法线/摆锤、角动量和四元数旋转；`updateState` 用鼠标投影和简化 torque 更新液面方向。几何上 `sdfContainer` 定义容器，`sdfGlass` 由 interval 生成厚玻璃壳，`sdfWater` 用液面平面裁切容器内部。`march` 显式维护 air/glass/water 三种介质，界面处用 Schlick、`reflect`、`refractFix`、厚度 opacity 和 cubemap skybox 合成透明结果。

质量边界：源码未见明确许可证，并依赖 self-buffer、cubemap 和 keyboard。液面只是 pendulum-like 平面晃动，没有 Navier-Stokes、自由表面破碎或真实多次折射；但它非常适合教学“透明 raymarch 不能只找最近 SDF，必须维护当前介质状态”。
