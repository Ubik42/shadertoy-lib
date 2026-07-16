# Direct Light using MIS

```yaml
id: 4sSXWt
name: Direct Light using MIS
author: koiava
source_url: https://www.shadertoy.com/view/4sSXWt
local_folder: assets/love-top-1000/000132-4sSXWt-Direct_Light_using_MIS
thumbnail: assets/love-top-1000/000132-4sSXWt-Direct_Light_using_MIS/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_mis_direct_lighting
```

## 简介

Direct Light using MIS 是一个在 shader 内实现的直接光 MIS 教学 renderer。它把同一场景分成三栏，直观看到“只按材质采样”“只按光源采样”和“组合二者 MIS”的噪声差异。它最适合作为学习 PDF、一致性权重、球形面积光采样和直接光估计器的样本，而不是作为追求成片画质的渲染场景。

## 视觉理解

Direct Light using MIS 是一个直接光采样策略对比教学 shader。画面是一个简单室内场景：几块黑色平面/挡板、多个彩色球形光源和大球体，整体带强 Monte Carlo 噪声。交互分割时屏幕分成三个竖向区域：左侧 BRDF/BSDF sampling，中间 MIS，右侧 Light sampling，底部还用像素字体标出策略名称；无鼠标输入时源码默认全屏 MIS。

原始标签包括：mis, rendering, realtime, directlight, unbiased。

原始描述线索：左侧只用 BSDF sampling，右侧只用 light sampling，中间组合两种策略并使用 Veach/Guibas 的 multiple importance sampling。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::解析射线基元求交与最近命中
引用 公共逻辑::直接光双策略MIS与启发式权重
输入
    当前像素：二维位置，像素空间
    分辨率、时间与鼠标：屏幕分区、相机/球光运动及采样输入

输出
    最终颜色：RGBA，2.2伽马编码后的显示颜色，A=1

核心数据
    采样策略：标识，取 BSDF采样、光源采样、双策略MIS 或分隔线
    表面命中：世界空间记录，含距离、法线、出射方向、材质编号和物体编号
    BSDF方向PDF：标量概率密度，测度=每立体角；Lambert 或 Blinn 分布生成当前入射方向的密度
    光源方向PDF：标量概率密度，测度=每立体角；等于选灯离散概率乘球光立体角内方向PDF
    直接光贡献：线性RGB蒙特卡洛估计；每种启用策略各2样本后取平均，无跨帧状态

顶层流程
    f初始化四个运动球光两个墙面三个展示平面与八种材质(当前时间)
    采样策略, 两条分隔线 = f由鼠标横坐标划分三种估计器(当前像素.X)
    如果鼠标未输入: 当前像素强制落入全屏MIS区
    如果当前像素位于两像素宽分隔线: 输出白色并停止
    像素颜色 = (0,0,0)
    固定循环 2 个像素样本:
        样本时间 = f在当前时间到当前时间加0.05秒之间分层采样()
        f按样本时间更新球光位置和运动相机()
        相机射线 = f生成带子像素抖动的世界射线()
        [1] 首命中 = f在四个球光两个墙面三个展示平面中选择最近命中(相机射线)
        如果没有命中: 样本颜色 = (0.2,0.2,0.2)
        否则:
            材质 = f按命中编号读取材质()
            自发光 = 材质为球光 ? 材质.线性发光色 : (0,0,0)
            表面乘色 = 材质为球光 ? (1,1,1) : 材质.线性颜色
            BSDF贡献 = (0,0,0); 光源贡献 = (0,0,0)

            如果策略包含BSDF采样:
                固定循环 2 次:
                    [2] 入射方向, BSDF方向PDF, BRDF值 = f按Lambert或Blinn分布采样方向(命中法线, 出射方向, 材质)
                    次命中 = f沿入射方向选择最近命中()
                    如果次命中是球光且 BSDF方向PDF > 0.0001:
                        对应光源方向PDF = f计算选中该灯概率(距离平方倒数CDF) * f计算该球立体角方向PDF()
                        [3] BSDF权重 = 策略为MIS ? BSDF方向PDF/(BSDF方向PDF+对应光源方向PDF) : 1
                        BSDF贡献 += BRDF值 * max(dot(法线,入射方向),0) * 球光发光色 * BSDF权重 / BSDF方向PDF
                BSDF贡献 /= 2

            如果策略包含光源采样:
                固定循环 2 次:
                    [4] 灯编号, 选灯概率 = f按着色点到四灯距离平方倒数构建CDF并分层选灯()
                    入射方向, 球内方向PDF, 灯面距离 = f在所选球光张成的立体角锥内均匀采样()
                    光源方向PDF = 选灯概率 * 球内方向PDF
                    遮挡命中 = f沿入射方向选择最近命中()
                    如果遮挡命中距离与灯面距离之差 < 0.0001 且法线余弦为正:
                        BRDF值, 对应BSDF方向PDF = f评估Lambert或Blinn及其方向PDF(入射方向)
                        [5] 光源权重 = 策略为MIS ? 光源方向PDF/(光源方向PDF+对应BSDF方向PDF) : 1
                        光源贡献 += 球光发光色 * BRDF值 * 法线余弦 * 光源权重 / 光源方向PDF
                光源贡献 /= 2

            [6] 样本颜色 = 自发光 + 表面乘色 * (BSDF贡献 + 光源贡献)
        像素颜色 += 样本颜色 + f绘制当前策略文字覆盖(子像素位置, 分隔区宽度)
    像素颜色 /= 2
    最终颜色 = (pow(像素颜色, 1/2.2), 1)
```

### 逻辑梳理

一句话心智模型：同一处直接光既可由材质分布“碰巧射中灯”，也可由显式选灯“主动找到灯”，MIS 把两条路径的同测度 PDF 配对后降低各自失败区域的噪声。

1. **先建立同屏可比条件。** 单 Image Pass 消费时间和鼠标，按横向区域选择 BSDF、MIS 或光源采样；每个像素都共享同一解析场景和每像素2次时间/子像素采样。鼠标未输入时整屏走 MIS，分隔线直接输出白色。
2. **取得唯一的着色表面。** 每个像素样本先更新运动球光和相机，再在4个球光、2个墙面、3个有限平面中选最近命中。命中记录产出世界位置、法线和材质，随后两种直接光估计器都从这份相同输入出发。
3. **让 BSDF 分布提出方向。** BSDF 路径消费材质与表面方向，按 Lambert 余弦或 Blinn 半程向量分布生成2个方向；只有最近命中为球光时才产出贡献。贡献除以每立体角 BSDF PDF，因此小光源或粗糙材质下大量方向会失败并形成高方差。
4. **让光源分布主动提出方向。** 光源路径消费着色点，先按距离平方倒数 CDF 选择一盏灯，再在该球光张成的立体角内均匀生成2个方向。选灯概率与球内方向 PDF 相乘后才是完整路径 PDF，阴影射线确认所采灯面确实是最近交点。
5. **在统一测度上计算 MIS 权重。** BSDF 命中灯时补算对应光源方向 PDF，光源采到方向时补算对应 BSDF PDF；两者都以每立体角为测度，当前启用 balance heuristic。各自贡献乘本策略 PDF 占两者 PDF 之和的比例，使两种可生成同一路径的方式共同承担估计。
6. **平均样本并直接显示方差。** 每种启用策略内部2样本平均，MIS 区再相加两种带权估计；外层2个像素样本平均后叠加程序文字并做2.2伽马编码。工程没有纹理输入和历史累计，所以噪点就是单帧估计器方差，光源 CDF也只考虑距离、不考虑灯强度或面积。

### 关键算法

**1. 最近命中是固定九基元的解析测试。** 本例复用[《解析射线基元求交与最近命中》](../公共逻辑/解析射线基元求交与最近命中.md)。`raySceneIntersection()` 每次固定测试 4 个球、2 个无限平面和启用 `SHOW_PLANES` 后的 3 个有限平面，即 9 次基元求交，再以最小正距离更新统一命中记录。球函数只取近根 `-b-sqrt(h)`，不支持球内起射的远根；阴影线从表面原点出发，只靠 `distMin=EPSILON` 抑制自交。

**2. “BSDF”分支实际只有 Lambert 与归一化 Blinn 标量反射。** Lambert 评估为 `1/PI`，方向按余弦半球采样，PDF 为 `NdotL/PI`。Glossy 材质的 `roughness_` 实际存的是 Blinn 指数 `4096/128/32`，不是 PBR roughness；`evaluateBlinn()`、`pdfBlinn()` 与半程向量反射构成高光。源码没有 GGX NDF、Smith 几何项、Fresnel、metallic、透射或多 lobe BSDF。更严格地说，`sampleBlinn()` 使用 `cosTheta=r1^(1/exponent)`，而 `pdfBlinn()` 使用 `(exponent+1)cos^exponent` 的半程分布，二者不是完全相同的教科书采样/PDF 参数化，因此作品标题中的 “unbiased” 不能当作已证明性质。

**3. 两个 PDF 必须处在同一立体角测度。** 本例是[直接光双策略 MIS 与启发式权重](../公共逻辑/直接光双策略MIS与启发式权重.md)的单表面教学锚点。当前启用 `SAMPLE_LIGHT_SOLIDANGLE`，球外点直接在球光张成的圆锥立体角内均匀采样，`p_球=1/[2PI(1-cos(thetaMax))]`；再乘 `p_选灯` 得完整光源策略 PDF。BSDF 策略打中灯后用同一球立体角公式补算竞争 PDF。`misWeight(a,b)=a/(a+b)` 是 balance heuristic；power heuristic 代码存在但宏未开启。两种策略各 2 个样本，样本数因相等而在权重比中抵消，最终各自再除以 2 求平均。

**4. 选灯 CDF 是距离启发式，不是精确功率重要性。** `chooseOneLight()` 以 `1/distance^2` 为四灯权重，经过 4 次权重计算、3 次前缀和、4 次归一化和最多 4 次查找得到灯编号与概率。它没有把灯面积或 RGB 强度纳入 CDF；而材质库又按 `1/(4PI r^2)` 缩放不同半径球的辐亮度，因此这个 CDF 只近似几何贡献。每个光源样本都必须把选灯概率乘进方向 PDF，否则不同灯的估计会偏亮。

**5. 可见性以“最近命中距离等于采样灯距离”判定。** 光源采样发出一条完整场景射线，只有 `abs(newHit.dist-sampleRec.d)<0.0001` 才认为可见。BSDF 采样则要求最近命中的 `obj_id<LIGHT_COUNT`。若方向落到下半球、PDF 小于阈值、射线未命中灯或被其他基元截住，该样本贡献保持零；没有重试。MIS 模式下每个像素样本执行 1 次首命中、2 次 BSDF 次命中和 2 次光源阴影命中，共 5 次场景查询，即 45 次基元求交；每像素 2 个样本的上界是 10 次场景查询、90 次基元求交。

**6. 这是直接光估计器，不维护路径 throughput。** `Radiance()` 只处理相机首命中，普通表面使用 `f=material.color, Le=0`；灯面使用 `f=1, Le=material.color`，但源码仍继续运行同一套直接光估计器，所以结果严格写成 `Le + f*directLight`，并非命中灯后立即返回。不存在 bounce 循环、间接光、Russian roulette 或路径吞吐量。两个时间分层样本让移动光源和相机产生短时间窗运动模糊。最终只做 gamma 幂，没有线性 HDR 历史、tone mapping 或曝光控制；程序文字也在同一个线性累加变量中加入后一起 gamma。

### 难点效果怎样形成

- 三栏差异来自采样分布，不来自不同材质或场景。BSDF 采样在高光朝向灯时有效、对小灯很容易漏采；光源采样稳定找到灯，却可能在尖锐 Blinn lobe 上浪费样本；MIS 将两种方向 PDF 互相加权，降低两端的极端方差。
- 把 MIS 中的 `misWeight()` 固定为 1 后，两条估计器都会完整计算同一直接光，平均亮度接近重复相加并明显偏亮；场景、阴影和单策略结果仍在，这是一条可直接验证 MIS 权重职责的删层测试。
- 关闭 `IMPORTANCE_SAMPLE_LIGHT_SOURCE` 后改为四灯均匀选择，估计仍保持同一形式，但远处或小贡献灯获得更多样本，近灯区域噪声上升。它影响方差，不应改变长期期望值。
- 删除 `SHADOWS` 后，球光采样方向和 BRDF 高光仍存在，但光会穿过墙面与展示板；这说明 shadow ray 是路径可见性条件，不是 BRDF 的几何遮蔽项。
- 将 `PIXEL_SAMPLES` 从 2 改为 1 会同时取消一次子像素抗锯齿和一次时间分层，轮廓更锯齿、运动光噪声更强；它不会引入或删除间接反弹，因为源码本来就没有 path tracing 循环。

## 其他信息

### 可复用技巧

- 用屏幕分区同时渲染多个算法版本，是讲解采样策略差异的好方式。
- 做光源采样时要明确 PDF 的测度：面积 PDF 和立体角 PDF 不能直接混用。
- MIS 权重只在两种策略都可能生成同一条路径时使用；代码中 `sampleBSDF` 和 `sampleLight` 分别补对方 PDF。
- 多光源可先按近似贡献构建 CDF，再在单个光源内部做几何采样。
- 文字 overlay 可以直接用简单 SDF/像素字母函数绘制，避免外部字体资源。

### 局限

- 单帧噪声明显，代码没有使用历史帧 accumulation buffer。
- 示例只处理直接光，不能代表完整全局光照 path tracing。
- 为教学可读性写了大量 UI 字母和策略分支，作为通用渲染器较臃肿。
- 鼠标改变分隔比例会影响三种策略的屏幕区域，截图对比需固定视口。
- 这是无历史累积的实时对比，教学时应把噪声差异作为采样策略现象解释，而不是把单帧噪声当作渲染错误。
- 光源和材质都被简化为教学场景，不能直接覆盖复杂 BSDF、纹理材质或多次反弹路径。

### Pass 与数据流

这是直接光 MIS 的锚点案例：它不是多 bounce path tracer，而是单次命中表面后的 direct lighting estimator 对照。`Simple path tracer` 只证明主动采样光源能降噪，`Path tracing cornellbox with MIS` 把 MIS 放进 path tracer bounce；本例最集中地拆开三种估计器：BSDF sampling、light sampling、BSDF+light MIS。

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

数据流可以分成八层：

1. Sampling switches：`PIXEL_SAMPLES=2`、`LIGHT_SAMPLES=2`、`BSDF_SAMPLES=2`，当前启用 `IMPORTANCE_SAMPLE_LIGHT_SOURCE`、`SAMPLE_LIGHT_SOLIDANGLE`、`SHADOWS`、`SHOW_TEXT`。
2. Screen strategy：`initSamplingTechnique()` 根据鼠标和像素 x 选择 `SAMPLING_BSDF`、`SAMPLING_LIGHT_AND_BSDF_MIS`、`SAMPLING_LIGHT` 或分隔线。无鼠标时 `split1=0, split2=iResolution.x`，默认全屏走 MIS；三栏对照需要鼠标位置参与分割。
3. Scene setup：`initScene()` 建 4 个不同半径、不同亮度的运动球光源、墙面和 glossy 平面；`initMaterialLibrary()` 把墙、平面和光源映射到 diffuse/glossy/light 三类 BSDF。
4. PDF utilities：`PdfWtoA()` / `PdfAtoW()` 在立体角 PDF 和面积 PDF 之间转换；`misWeight()` 当前使用 balance heuristic，power heuristic 保留为宏。
5. Light selection：`chooseOneLight()` 在启用 importance sampling 时按到表面点的 `1/d^2` 构造 CDF，返回被选中光源和选灯概率；`lightChoosingPdf()` 为 BSDF 命中光源时补算同一个选灯概率。
6. Light sampling：`sampleSphericalLight()` 当前走 solid-angle cone sampling，并返回方向、距离和光源方向 PDF；`sampleLight()` 再乘选灯概率、发 shadow ray、计算 BRDF PDF 和 MIS 权重。
7. BSDF sampling：`sampleBSDF()` 按 Lambertian 或 Blinn 采样方向；只有射线直接命中球光源时才有贡献，启用 MIS 时补算 light sampling 对同一方向的 PDF。
8. Radiance/display：`Radiance()` 根据当前屏幕策略选择 BSDF-only、Light-only 或 MIS；`mainImage()` 做时间分层采样、运动模糊、文字 overlay 和 gamma。

### 核心函数与带注释代码

屏幕分区决定学习视角。默认无鼠标时全屏 MIS，交互时左栏 BSDF、中栏 MIS、右栏 Light，分隔线返回 `SAMPLING_NONE` 并画白色线。文档和前端截图要固定鼠标位置，才能得到稳定三栏对照。

```glsl
#define SAMPLING_LIGHT              0
#define SAMPLING_BSDF               1
#define SAMPLING_LIGHT_AND_BSDF_MIS 2
#define SAMPLING_NONE               3

void initSamplingTechnique(float p) {
    float k = iMouse.x / iResolution.x;
    if (iMouse.z < 0.0 || iMouse.x == 0.0) {
        split1 = 0.0;
        split2 = iResolution.x;
    } else {
        split1 = iMouse.x * k;
        split2 = iMouse.x + (iResolution.x - iMouse.x) * k;
    }

    if (p < split1 - 1.0) samplingTechnique = SAMPLING_BSDF;
    else if ((p > split1 + 1.0) && (p < split2 - 1.0))
        samplingTechnique = SAMPLING_LIGHT_AND_BSDF_MIS;
    else if (p > split2 + 1.0) samplingTechnique = SAMPLING_LIGHT;
    else samplingTechnique = SAMPLING_NONE;
}
```

MIS 权重和 PDF 测度转换是本例最重要的基础设施。`PdfAtoW()` 把面积采样转换到立体角测度，`PdfWtoA()` 做反向转换。权重默认是 balance heuristic：谁的 PDF 大，谁的样本更可信，贡献权重更高。

```glsl
float PdfWtoA(float aPdfW, float aDist2, float aCosThere) {
    if (aDist2 < EPSILON) return 0.0;
    return aPdfW * abs(aCosThere) / aDist2;
}

float PdfAtoW(float aPdfA, float aDist2, float aCosThere) {
    float absCosTheta = abs(aCosThere);
    if (absCosTheta < EPSILON) return 0.0;
    return aPdfA * aDist2 / absCosTheta;
}

float misWeight(float pdfA, float pdfB) {
    return misWeightBalance(pdfA, pdfB); // 当前宏启用 balance heuristic
}
```

光源采样当前走 solid-angle sampling，而不是直接在球面面积上采点。表面点在球外时，它计算球光源张成的 cone，在 cone 内采方向；返回的 `sampleRec.pdf` 已经是立体角 PDF。表面点在球内时退化为全方向采样。

```glsl
void sampleSphericalLight(vec3 x, Sphere sphere,
                          float Xi1, float Xi2,
                          out LightSamplingRecord sampleRec) {
    vec3 w = sphere.pos - x;
    float dc_2 = dot(w, w);
    float dc = sqrt(dc_2);

    if (dc_2 > sphere.radiusSq) {
        float sin_theta_max_2 = sphere.radiusSq / dc_2;
        float cos_theta_max = sqrt(1.0 - clamp(sin_theta_max_2, 0.0, 1.0));
        float cos_theta = mix(cos_theta_max, 1.0, Xi1);
        float sin_theta = sqrt(1.0 - cos_theta*cos_theta);
        sampleRec.w = uniformDirectionWithinCone(w, TWO_PI*Xi2, sin_theta, cos_theta);
        sampleRec.pdf = 1.0 / (TWO_PI * (1.0 - cos_theta_max));
        sampleRec.d = dc*cos_theta - sqrt(sphere.radiusSq - dc_2*(1.0 - cos_theta*cos_theta));
    } else {
        sampleRec.w = randomDirection(Xi1, Xi2);
        sampleRec.pdf = 1.0 / FOUR_PI;
        raySphereIntersection(Ray(x, sampleRec.w), sphere, sampleRec.d);
    }
}
```

多光源选择不是均匀随机。启用 `IMPORTANCE_SAMPLE_LIGHT_SOURCE` 时，`chooseOneLight()` 按 `1/d^2` 构造 CDF，更近的光源更容易被选到；最终 `lightPdfW = lightPickPdf * sampleRec.pdf`，所以选灯概率必须参与 MIS。

```glsl
int chooseOneLight(in vec3 x, in float Xi, out float pdf) {
    float cdf[LIGHT_COUNT];
    for (int i = 0; i < LIGHT_COUNT; i++) {
        float len = length(lights[i].pos - x);
        cdf[i] = 1.0 / (len * len);
    }
    for (int i = 1; i < LIGHT_COUNT; i++) cdf[i] += cdf[i - 1];
    for (int i = 0; i < LIGHT_COUNT; i++) cdf[i] /= cdf[LIGHT_COUNT-1];

    int id = 0;
    for (int i = 0; i < LIGHT_COUNT; i++) {
        if (Xi < cdf[i]) {
            id = i;
            pdf = cdf[i] - (i == 0 ? 0.0 : cdf[i-1]);
            break;
        }
    }
    return id;
}
```

`sampleBSDF()` 是左栏策略。它按材质采 Lambertian 或 Blinn 方向，只有这条方向直接命中球光源时才贡献 `Li`。启用 MIS 时，它补算 light sampling 对同一条方向的 PDF：球光源方向 PDF 乘以 `lightChoosingPdf()`，再用 `misWeight(bsdfPdfW, lightPdfW)` 降低高方差路径的权重。

```glsl
if (raySceneIntersection(Ray(x, bsdfDir), EPSILON, newHit) &&
    (newHit.obj_id < LIGHT_COUNT)) {
    vec3 Li;
    Sphere lightSphere;
    getLightInfo(newHit.obj_id, lightSphere, Li);

    float weight = 1.0;
    if (useMIS) {
        float lightPdfW = sphericalLightSamplingPdf(
            x, bsdfDir, newHit.dist, newHit.N, lightSphere);
        lightPdfW *= lightChoosingPdf(x, newHit.obj_id);
        weight = misWeight(bsdfPdfW, lightPdfW);
    }

    Lo += brdf * dotNWi * (Li / bsdfPdfW) * weight;
}
```

`sampleLight()` 是右栏策略。它先选一个光源，再采该光源 solid angle，并用 shadow ray 验证命中距离是否等于采样记录距离。启用 MIS 时，它反过来评估这条光方向由 BSDF 采样得到的 `brdfPdfW`，再用 `misWeight(lightPdfW, brdfPdfW)`。

```glsl
int lightId = chooseOneLight(x, Xi, lightPickPdf);
sampleSphericalLight(x, lightSphere, Xi1, Xi2, sampleRec);
float lightPdfW = lightPickPdf * sampleRec.pdf;
vec3 Wi = sampleRec.w;

bool visible = raySceneIntersection(shadowRay, EPSILON, newHit) &&
               EQUAL_FLT(newHit.dist, sampleRec.d, EPSILON);
if (visible) {
    float brdf, brdfPdfW;
    if (mtl.bsdf_ == BSDF_R_GLOSSY) {
        brdf = evaluateBlinn(hit.N, hit.E, Wi, mtl.roughness_);
        brdfPdfW = pdfBlinn(hit.N, hit.E, Wi, mtl.roughness_);
    } else {
        brdf = evaluateLambertian(hit.N, Wi);
        brdfPdfW = pdfLambertian(hit.N, Wi);
    }

    float weight = useMIS ? misWeight(lightPdfW, brdfPdfW) : 1.0;
    Lo += (Li * brdf * weight * dotNWi) / lightPdfW;
}
```

`Radiance()` 把三栏策略接起来。BSDF-only 只调用 `sampleBSDF(..., false)`；Light-only 只调用 `sampleLight(..., false)`；MIS 中栏两者都调用且 `useMIS=true`，所以两种估计器的贡献都被权重约束。

```glsl
if (samplingTechnique == SAMPLING_LIGHT) {
    directLight += sampleLight(hitPos, hit, mtl, false);
} else if (samplingTechnique == SAMPLING_BSDF) {
    directLight += sampleBSDF(hitPos, hit, mtl, false);
} else {
    directLight += sampleBSDF(hitPos, hit, mtl, true);
    directLight += sampleLight(hitPos, hit, mtl, true);
}

return Le + f * directLight;
```

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：相机射线与解析几何求交、读 ShaderToy 工程、拆函数与调试。难度 5，定位：参考样本。

学习说明：

Direct Light using MIS 是一个在 shader 内实现的直接光 MIS 教学 renderer。它把同一场景分成三栏，直观看到“只按材质采样”“只按光源采样”和“组合二者 MIS”的噪声差异。它最适合作为学习 PDF、一致性权重、球形面积光采样和直接光估计器的样本，而不是作为追求成片画质的渲染场景。

学习要点：
- 用屏幕分区同时渲染多个算法版本，是讲解采样策略差异的好方式。
- 源码无鼠标输入时默认全屏 MIS；做三栏截图或前端实验时要固定 `iMouse.x` 或显式设置 split。
- 做光源采样时要明确 PDF 的测度：面积 PDF 和立体角 PDF 不能直接混用。
- MIS 权重只在两种策略都可能生成同一条路径时使用；代码中 sampleBSDF 和 sampleLight 分别补对方 PDF。
- 多光源可先按近似贡献构建 CDF，再在单个光源内部做几何采样。

练习方向：
- 第一阶段搭同屏三栏。用 `initSamplingTechnique()` 把屏幕切成 BSDF、MIS、Light 三栏，并显式设置 split/mouse 条件，保证三栏共用同一场景、相机、样本数、随机种子和运动模糊条件。
- 第二阶段实现 BSDF sampling。写 `sampleBSDF()`，按 Lambert/Blinn 采方向；只有射线打到球光源时才给直接光贡献，并输出 BSDF 方向、PDF 和命中光源 mask。
- 第三阶段实现 light sampling。写 `chooseOneLight()`、`sampleSphericalLight()` 和 `sampleLight()`，把选灯概率、面积 PDF、立体角 PDF 和可见性 shadow ray 全部显示出来。
- 第四阶段统一 PDF 测度。用 `PdfAtoW()` / `PdfWtoA()` 把面积与立体角转换到同一单位，在两条路径中补算对方 PDF，避免 MIS 权重比较不同测度。
- 第五阶段比较权重与噪声。对比 balance heuristic、power heuristic、只 BSDF、只 Light、固定光源、运动光源，以及 2/8/32 samples 下的三栏噪声。
- 第六阶段写教学边界。强调这是直接光估计器和 MIS 权重实验，不是完整 path tracer；单帧噪声是教学现象，手册中应抽成路径/PDF/权重图示。
- 增加单样本路径 inspector。点击像素后显示该样本的命中表面、BSDF 类型、采样方向、是否命中光源、shadow ray 可见性、贡献颜色和最终权重。
- 做 PDF 审计表。逐项列出选灯概率、光源面积 PDF、立体角 PDF、BSDF PDF、转换后的统一 PDF 和 MIS weight，专门抓“单位不一致”的错误。
- 建收敛对比图。固定场景后累积 1/2/8/32/128 samples 的三栏结果和方差热力图，把 MIS 的价值从单帧噪点扩展成可量化收敛差异。
- 做策略适用性案例。分别放小亮光、大面积光、强 glossy、diffuse 遮挡四个场景，观察 BSDF sampling、light sampling 和 MIS 的优势区域。
- 前端展示建议：同屏三栏之外，要有 sample path、PDF table、heuristic switch、sample count slider、variance heatmap 和伪代码折叠页。

### 二次复查记录

复查日期：2026-07-08

复查结论保持：这是“直接光估计器对比”而不是完整 path tracer。它的教学价值在于把同一场景分为 BSDF sampling、light sampling、MIS 三栏，直接展示采样分布和 PDF 权重如何影响噪声，而不是展示最终画质。

教学拆解建议按闭环讲：

- 先讲屏幕分区。`initSamplingTechnique()` 在无鼠标时默认全屏 MIS；需要用鼠标或前端显式 split 才能形成左栏 `sampleBSDF()`、右栏 `sampleLight()`、中栏两者都走并启用 `misWeight()` 的三栏对照。
- 再讲测度统一。`PdfWtoA()` 和 `PdfAtoW()` 负责把立体角 PDF 与面积 PDF 互转；如果这一步错了，光源采样和 BSDF 采样会用不同单位比较，MIS 权重会失真。
- 然后讲两条路径。`sampleBSDF()` 先按 Lambert/Blinn 采方向，只有当这条方向正好打到球光源时才贡献直接光；`sampleLight()` 先选一个球光源，再在球光源张成的 solid angle 内采样方向，并用 shadow ray 验证可见性。
- 最后讲 MIS。BSDF 路径打到光时补算 light PDF，light 路径采到方向时补算 BSDF PDF；`misWeight(bsdfPdfW, lightPdfW)` 或反向权重只在两种策略都可能生成同一路径时使用。

源码复核补充：

- 当前启用的是 balance heuristic，power heuristic 被保留为宏开关；这适合做对照练习，让学习者比较不同 MIS 权重的噪声变化。
- `chooseOneLight()` 不是均匀选灯，而是用近似贡献构建 CDF；最终 `lightPdfW = lightPickPdf * sampleRec.pdf`，说明“选灯概率”也是路径 PDF 的一部分。
- `sampleSphericalLight()` 从观察点到球光源构造 cone 采样，最后通过 `PdfAtoW()` 变成立体角 PDF，避免近距离球光源被错误估计。
- `mainImage()` 每像素只做 `PIXEL_SAMPLES = 2`，还带 object/camera motion blur 抖动，所以单帧噪声明显是预期教学效果。

学习定位：

- 适合放在“采样与直接光”章节，和普通 PBR shader 分开；它讲的是估计器，不是材质外观。
- 对 AI 检索很有价值的关键词是：multiple importance sampling、balance heuristic、solid angle sampling、area-to-solid-angle PDF、BSDF sampling、light sampling、direct lighting estimator、spherical area light。
- 后续手册可以把这篇抽象成一段伪代码：`hit surface -> choose estimator -> compute matching PDFs -> apply MIS weight -> accumulate direct light`。

### 质量审计记录

审计结论：这是直接光 multiple importance sampling 的高价值教学 renderer，应放在 material.pbr-brdf / sampling and direct lighting 节点。它的核心不是 PBR 外观，而是把同一条直接光路径的 BSDF sampling、light sampling 和 MIS 估计器放在同屏三栏比较。

教学拆解应按“路径、PDF、权重”三件事展开：`sampleBSDF()` 从材质分布采方向，只有打到球光源才产生直接光；`sampleLight()` 先选择球光源并按 solid angle 采样，再用 shadow ray 判断可见；两条路径都要补算对方 PDF，`PdfAtoW/PdfWtoA` 负责统一面积测度和立体角测度；中栏用 `misWeight()` 把两种可能生成同一路径的估计器组合起来。`chooseOneLight()` 的选灯概率也必须乘进最终 PDF，这是多光源采样里容易漏掉的点。

质量边界：它是无历史累积的直接光对比实验，单帧噪声明显是教学现象，不应当按最终 path tracer 画质评价。手册中应把它抽成伪代码和图示，不建议把整段千行 shader 当作通用模板。
