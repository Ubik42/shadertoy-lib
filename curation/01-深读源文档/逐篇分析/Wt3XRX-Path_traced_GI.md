# Path traced GI

```yaml
id: Wt3XRX
name: Path traced GI
author: loicvdb
source_url: https://www.shadertoy.com/view/Wt3XRX
local_folder: assets/love-top-1000/000237-Wt3XRX-Path_traced_GI
thumbnail: assets/love-top-1000/000237-Wt3XRX-Path_traced_GI/thumbnail.jpg
render_sample: artifacts/render-samples/Wt3XRX-Path_traced_GI.png
deep_status: reviewed_visual_and_code_path_traced_gi_reprojection
```

## 简介

一个多 buffer path traced GI 实验。它把命中位置、间接光重投影、直接光/体积雾合成和最终 DOF/bloom 分成不同 pass，只对 GI 部分做历史累积，以避免整个画面被时域混合拖糊。它适合学习“世界空间 hit reprojection”和“把 noisy GI 与清晰 direct/fog composite 分离”的实时路径追踪组织方式。

## 视觉理解

缩略图是一个偏抽象的蓝灰色 fractal 岩体/云状结构，边缘有强烈直接光，阴影里有柔和的蓝色间接光和雾化散射。它不像 Cornell box 那样展示明确的彩色墙面反弹，而更像用复杂 SDF/fractal 表面验证“只重投影 GI 后，直接光和体积雾仍保持清晰”的效果。

本地截图是黑屏，不能代表作者效果。结合代码看，它依赖 Buffer B hit position、Buffer A previous hit、Buffer C GI history、Buffer D 体积雾合成和多帧重投影；当前预览链路很可能没有正确积累这些历史状态。

## 代码理解与教学拆解

### Pass 与数据流

这条是“世界空间 hit reprojection + GI-only temporal accumulation”的锚点案例。它和 `Screen Space Horizon GI` 都依赖历史验证，但验证对象不同：Screen Space Horizon GI 用当前/上一帧 G-buffer 的位置和法线筛历史；本例让 Buffer B 写真实世界 hit position，Buffer A 保存上一帧 hit position，Buffer C 把当前 hit 投到上一帧相机下，在 3x3 邻域里按世界距离找历史样本。

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:Buffer D composite | 0:`4dfGRr` DOF + bloom + ACES final |
| Buffer A | buffer | `buffer_a.glsl` | 0:Buffer B current hit position | 0:`4dXGR8` previous hit buffer |
| Buffer B | buffer | `buffer_b.glsl` | - | 0:`XsXGR8` current hit position / alpha hit flag |
| Buffer C | buffer | `buffer_c.glsl` | 0:Buffer C self history；1:Buffer B current hit；2:Buffer A previous hit | 0:`4sXGR8` accumulated indirect GI + sample count |
| Buffer D | buffer | `buffer_d.glsl` | 0:Buffer C GI；1:Buffer B current hit；2:noise texture jitter | 0:`XdfGR8` direct + GI + fog composite，alpha 为相机距离 |
| Common | common | `common.glsl` | - | camera、fractal SDF、direct light、fog phase、normal 和参数 |

主数据流如下：

1. Common 的 `sdf()` 是一个 Mandelbox/折叠类 fractal，`getCam()` 给出当前时间相机，`directLight()` 用 SDF shadow march 估计面光源可见性。常量里 `IndirectSamples=1`、`Bounces=1`、`SamplesLimit=150` 表明它追求实时稳定，不追求单帧高精度。
2. Buffer B 只做主视线命中。命中时输出 `vec4(worldHit, 1.)`，没命中则输出 0。它不计算颜色。
3. Buffer A 只是把本帧 Buffer B 复制到自己的输出。由于下一帧 Buffer C 会读取 Buffer A，这张 buffer 实际上就是 previous hit buffer。
4. Buffer C 是唯一做随机间接光和历史累积的 pass。它读取当前 hit、上一帧 hit 和自身上一帧 GI；如果当前像素未命中，就写背景雾光；如果命中，就用 cosine-weighted hemisphere 采一个间接方向，再通过 `previousSample()` 接入历史。
5. Buffer D 每帧重新合成清晰项：命中处用 `emissive + diffuse * (GI + directLight)`，未命中走远处背景；随后沿视线分 `FogSteps=8` 采样体积雾。雾和直射不进入 Buffer C 的历史。
6. Image 在 Buffer D 上做可变半径 DOF gather 和一层 bloom，最后用 ACESFilm 输出。

这条和前一条 `Screen Space Horizon GI` 的对照很重要：前者是 screen-space horizon integral，Buffer B 不再追踪世界；本例是真正对 SDF 发随机 bounce，但只把 noisy GI 历史化。读者应把它当“低样本 path tracing 如何工程化稳定”的案例，而不是离线 path tracer。

### 核心函数与带注释代码

Buffer B 的 `trace()` 只负责找到当前主射线的世界命中点。它先做两次 `pos += dir*sdf(pos)` 跳过相机附近空域，再最多走 `MaxStepsDirect=128` 步；命中后沿反方向微调，避免 hit 点陷进表面。

```glsl
bool trace(inout vec3 pos, in vec3 dir){
    pos += dir*sdf(pos);
    pos += dir*sdf(pos);
    for(int i = 0; i < MaxStepsDirect; i++){
        float dist = sdf(pos);
        if(dist > MaxDist) break;
        if(dist < MinDist){
            pos -= (2.*MinDist-dist) * dir;
            pos -= (2.*MinDist-sdf(pos)) * dir;
            pos -= (2.*MinDist-sdf(pos)) * dir;
            return true;
        }
        pos += dir*dist;
    }
    return false;
}
```

Buffer B 的 `mainImage()` 因此非常薄：由相机和像素 UV 得到主射线，命中则把 world position 写入 RGB，alpha 写 1。后续所有历史判断都靠这张 hit texture，而不是颜色图。

```glsl
vec3 pos = cam.pos;
if(trace(pos, dir)) fragColor = vec4(pos, 1.);
```

Buffer A 的全部职责是一行复制：

```glsl
fragColor = texelFetch(iChannel0, ivec2(fragCoord), 0);
```

这行看似没有算法，但它建立了“上一帧 hit buffer”。如果本地 renderer 没按 Shadertoy 的 pass 顺序保留反馈，Buffer C 的 `previousSample()` 就会一直拿不到有效 history，最终 Image 可能黑屏或只剩单帧噪声。

Buffer C 的随机方向是 cosine-weighted hemisphere。`getCosineWeightedSample(normal)` 构造法线周围的正交基，用两个随机数生成偏向法线的半球方向，适合漫反射 GI。

```glsl
vec3 getCosineWeightedSample(vec3 dir) {
    vec3 o1 = normalize(ortho(dir));
    vec3 o2 = normalize(cross(dir, o1));
    vec2 r = vec2(randomFloat(), randomFloat());
    r.x = r.x * 2.0 * Pi;
    r.y = pow(r.y, .5);
    float oneminus = sqrt(1.0-r.y*r.y);
    return cos(r.x)*oneminus*o1 + sin(r.x)*oneminus*o2 + r.y*dir;
}
```

`sampleIndirectLight()` 是低样本 path tracing 本体。默认只跑 1 个 bounce：沿随机漫反射方向继续 trace；命中则加发光和直接光，再用 diffuse color 更新 throughput；未命中返回带相函数的背景雾光。

```glsl
vec3 sampleIndirectLight(vec3 pos, vec3 normal){
    vec3 abso = vec3(1.), light = vec3(0.), dc, ec;
    for(int i = 0; i < Bounces; i++){
        vec3 dir = getCosineWeightedSample(normal);
        if(!trace(pos, dir, normal)) return light + abso*background(dir);
        sdf(pos, dc, ec);
        light += abso * (ec + dc*directLight(pos, normal));
        abso *= dc;
    }
    return light;
}
```

`previousSample(hit)` 是整条教程的关键。它用上一帧相机 `getCam(iTime-iTimeDelta)` 把当前 world hit 投回上一帧屏幕，在 3x3 邻域中读取 Buffer A 的 previous hit，找与当前 hit 距离最近的候选。接受阈值随当前点到相机距离、焦距和分辨率缩放，远处允许更大的世界误差。

```glsl
vec4 previousSample(vec4 hit){
    vec2 prevUv = pos2uv(getCam(iTime-iTimeDelta), hit.xyz);
    vec2 prevFragCoord = prevUv * iResolution.y + iResolution.xy/2.0;

    vec2 finalpfc = prevFragCoord;
    float finaldist = MaxDist;
    for(int x = -1; x <= 1; x++)
    for(int y = -1; y <= 1; y++){
        vec2 pfc = prevFragCoord + PixelCheckDistance*vec2(x, y);
        float dist = distancePixel(pfc, hit);
        if(dist < finaldist){
            finalpfc = pfc;
            finaldist = dist;
        }
    }

    Camera cam = getCam(iTime);
    if(finaldist < PixelAcceptance*length(hit.xyz-cam.pos)/cam.focalLength/iResolution.y)
        return texture(iChannel0, finalpfc/iResolution.xy);
    return vec4(0.);
}
```

这和纯 screen-space TAA 的差别在于：它不因为 UV 接近就接受历史，而是要求上一帧邻域里确实有一个世界 hit 和当前 hit 足够接近。阈值太大，GI 会贴错表面；阈值太小，history 经常断掉，噪声难以收敛。

Buffer C 的最终累积把历史样本数存在 alpha。`SamplesLimit=150` 控制样本数上限；`iLight` 先按低样本 count 做 clamp，再用 `1.0/(sampleCount/IndirectSamples)` 做增量平均。

```glsl
vec3 iLight = vec3(0.);
for(int i = 0; i < IndirectSamples; i++)
    iLight += sampleIndirectLight(hit.xyz, normal)/float(IndirectSamples);

fragColor = previousSample(hit);
fragColor.a += fragColor.a > float(SamplesLimit) ? 0. : float(IndirectSamples);
iLight = clamp(iLight, vec3(.0), vec3(fragColor.a/10.));
fragColor.rgb = mix(fragColor.rgb, iLight,
                    1.0/(fragColor.a/float(IndirectSamples)));
```

Buffer D 再把这个稳定后的 GI 与本帧清晰直射、材质和雾合成。命中表面时，`col.rgb` 来自 Buffer C 的 GI；`tx.rgb` 是 Buffer B 的 hit position；`col.a` 被改成相机到 hit 的距离，供 Image 的 DOF 使用。

```glsl
vec4 col = texelFetch(iChannel0, ivec2(fragCoord), 0); // GI
vec4 tx = texelFetch(iChannel1, ivec2(fragCoord), 0);  // hit
vec3 finalPos = tx.rgb;
col.a = length(cam.pos-finalPos);

if(tx.a != 0.) {
    sdf(finalPos, dc, ec);
    col.rgb = ec + dc * (col.rgb + directLight(finalPos, normalEstimation(finalPos)));
}
```

随后 `FogSteps=8` 沿视线累积体积散射。雾没有被写回 Buffer C history，所以相机运动时不会把整张雾图拖糊；代价是每帧都要重新算雾。

```glsl
float stepDist = (tx.a == 0. ? FogRange : min(FogRange, col.a))/float(FogSteps);
vec3 stepAbs = exp(-Density*stepDist);
vec3 stepCol = (vec3(1.) - stepAbs) * henyeyGreenstein(-LightDir, dir);
pos += stepDist * dir * texture(iChannel2, fragCoord/vec2(1024)).a;
for(int i = 0; i < FogSteps; i++){
    volAbs *= stepAbs;
    volCol += stepCol*volAbs*directLight(pos, -LightDir);
    pos += dir * stepDist;
}
col.rgb = col.rgb*volAbs + volCol;
```

### 教学拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 法线、阴影、AO 与基础光照。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、云、雾、烟与体积积分、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：参考样本。

学习说明：

一个多 buffer path traced GI 实验。它把命中位置、间接光重投影、直接光/体积雾合成和最终 DOF/bloom 分成不同 pass，只对 GI 部分做历史累积，以避免整个画面被时域混合拖糊。它适合学习“世界空间 hit reprojection”和“把 noisy GI 与清晰 direct/fog composite 分离”的实时路径追踪组织方式。读者应先读 `Screen Space Horizon GI` 的 screen-space history，再用本例理解“有真实 world hit 时，历史验证可以更严格”。

学习要点：
- GI 的历史累积可以按命中点位置重投影，而不是简单屏幕空间累积。
- previousSample 用上一帧相机把世界点投回屏幕，再用邻域距离筛选历史样本。
- 间接光采样和体积雾合成分 pass，便于分别调噪声和清晰度。
- 对预览器来说，历史 buffer 自拷贝/反馈链路是必须重点验证的能力。
- Buffer A 这种“只复制上一帧 Buffer B”的 pass 也很重要；它承担 previous hit memory，而不是视觉效果。
- 只累积 Buffer C 的 GI，不累积 Buffer D/Image，能让 direct light、fog、DOF 和 bloom 保持当前帧响应。

练习方向：
- 第一阶段按 pass 调试。Buffer B 只显示当前 hit position/depth、normal 和主射线命中状态，确认 fractal SDF 主射线确实命中。
- 第二阶段建立历史 hit 缓存。Buffer A 只复制上一帧 hit buffer，再把当前 hit 投影回上一帧屏幕，画出 previous UV、屏幕速度和 3x3 邻域搜索范围。
- 第三阶段实现 `previousSample(hit)`。用世界距离筛选历史样本，分别显示 history accepted/rejected、sample count 和拒绝原因，防止旧 GI 贴错表面。
- 第四阶段只做 noisy GI。Buffer C 只采 1 次 cosine hemisphere indirect light，再比较 current-only GI、history averaged GI、不同 bounce 数和不同邻域半径。
- 第五阶段重新合成清晰项。Buffer D 每帧重新合成 direct light、emissive、GI 和 `FogSteps` 体积雾，验证只累积 noisy GI、不累积最终整张画面的取舍。
- 第六阶段做稳定性测试。移动相机、改变 SDF 形体、切换分辨率，观察重投影历史何时拖影、闪烁或断裂，并记录 settle 帧数。
- 第七阶段写教程边界。本地预览黑屏不能代表作者效果，后续应按 Buffer B/C/D/Image 分阶段截图验证；它是实时 GI 稳定性实验，不是离线路径追踪精度范例。

前端展示建议：
- 提供 BufferB hit-position、BufferA previous-hit、BufferC GI/sample-count、BufferD fog composite、Image DOF/bloom 五段切换。
- 给 `previousSample()` 做重投影调试层：previous UV、3x3 search candidate、final distance、accept/reject mask 和 sample count。
- 提供 GI-only accumulation 开关：current-only GI、history GI、direct-only、GI+direct、fog-only、full composite。
- 加黑屏排查向导：先查 Buffer B alpha，再查 Buffer C alpha/sample count，再查 Buffer D RGB，最后查 Image DOF 半径和 bloom。

## 其他信息

### 可复用技巧

- GI 的历史累积可以按命中点位置重投影，而不是简单屏幕空间累积。
- `previousSample` 用上一帧相机把世界点投回屏幕，再用邻域距离筛选历史样本。
- 间接光采样和体积雾合成分 pass，便于分别调噪声和清晰度。
- 对预览器来说，历史 buffer 自拷贝/反馈链路是必须重点验证的能力。
- 低样本 path tracing 可以只稳定噪声项，把 direct lighting、fog、postprocess 留在当前帧。

### 局限

- 当前本地预览黑屏，文档只记录代码结构；后续应修复 preview 对反馈 buffer 的支持后重截。
- 单帧 GI 噪声高，必须依赖多帧积累。
- 未在源码中看到明确许可声明。
- 默认 bounce/sample 数很低，目标是实时稳定感，不是离线路径追踪精度。
- fractal SDF 场景适合展示复杂遮挡，但不代表通用 mesh 场景的重投影成本。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：预览受限、多 buffer path traced GI、体积雾、reprojection 和 history accumulation；需要明确黑屏不是普通媒体缺失，而是反馈/历史链路问题。
- Pass / 状态结构：Common 定义 fractal SDF scene、材质、直接光、相机和雾参数。Buffer B 输出当前 hit position/depth；Buffer A 只是把上一帧 Buffer B 线性拷贝成 previous hit buffer。Buffer C 是 GI 历史层，读取当前 hit、previous hit 和上一帧 GI，`previousSample` 用上一帧相机投回屏幕并在 3x3 邻域筛选历史，`sampleIndirectLight` 做 cosine hemisphere indirect samples。Buffer D 合成 GI、directLight、emissive 和 `FogSteps` 体积散射。Image 做 bloom 和 ACESFilm。
- 资源判断：没有模型、音频或外部媒体资源；唯一 texture 是噪声/抖动辅助。效果成败取决于 buffer feedback 顺序、历史重投影和足够帧数。
- 预览边界：黑屏应优先查 Buffer B hit、Buffer C history、Buffer D composite 是否逐层有值，而不是按单 Image shader 调试。
- 教学定位：放入“路径追踪 GI / 世界空间重投影 / GI-only temporal accumulation / 体积雾合成”章节；后续导出 Buffer B/C/D 和 Image 的分阶段截图，补“历史 buffer settle 帧数”测试。

### 质量审计记录

审计结论：这篇应作为 path traced GI architecture / hit reprojection 的高阶参考，而不是靠单张截图学习的视觉 shader。当前本地预览黑屏，问题更可能在多 buffer feedback、历史帧和合成链路，而不是媒体资源缺失。

教学手册中建议用 pass 图讲：Buffer B 输出当前 hit position；Buffer A 保存上一帧 hit；Buffer C 只计算 noisy indirect GI，并通过 `previousSample` 把当前 world hit 投回上一帧相机，在 3x3 邻域按世界距离筛选历史样本；Buffer D 每帧重新合成 direct light、emissive 和 `FogSteps` 体积雾；Image 再做 DOF、bloom 和 ACES。这个结构的关键是只稳定 GI，不把整张最终图做 temporal blur。

质量边界：源码未见明确许可证；本地截图不能代表作者效果。后续应按 Buffer B/C/D/Image 分阶段截图和 settle 帧数验证，再写更完整教程。默认 `IndirectSamples=1`、`Bounces=1`，它是实时稳定性实验，不是离线路径追踪精度范例。
