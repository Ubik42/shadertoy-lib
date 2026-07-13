# Swiss Alps

```yaml
id: ttcSD8
name: Swiss Alps
author: piyushslayer
source_url: https://www.shadertoy.com/view/ttcSD8
local_folder: assets/love-top-1000/000229-ttcSD8-Swiss_Alps
render_sample: artifacts/render-samples/ttcSD8-Swiss_Alps.png
deep_status: reviewed_visual_and_code
```

## 简介

一个多 pass 阿尔卑斯山体与体积云 shader。它用 fBm 高度场渲染山脉，用 Perlin/Worley 噪声和光照积分生成可昼夜变化的厚云层，再通过时间稳定、镜头光晕和 tone mapping 合成夜空或日照山景。

## 视觉理解

截图是夜色下的山脉和厚云层。前景山体很暗，只能看到雪峰轮廓；天空有星点、深色体积云和一点绿色极光/天光。截图不像白天阿尔卑斯，而是自动昼夜或当前时间下的夜间山景。

## 代码理解与教学拆解

### Pass 与数据流

这是一个完整多 pass 山景/云层系统。Common 里有相机、太阳、Bayer/blue-noise 相关 helper、atmospheric scattering、value/Worley/Perlin 噪声。Buffer A 保存交互/分辨率相关状态。Buffer B 用 `terrainFbm` 生成山体高度，`raymarchTerrain` 追地形，命中后用法线、阴影和天空环境给山体着色，同时处理星空和远雾。

Buffer C 是体积云核心。`cloudBase` 和 `getCloudDensity` 把 Perlin/Worley 噪声映射到云层高度分布，`marchToLight` 沿太阳方向估计云内透光，主循环沿相机射线积累散射和透射，并使用蓝噪声 offset 减少条纹。Buffer D 实现 Marco Salvi/Chris Wyman 风格的邻域裁剪抗闪烁/时间稳定处理。Image pass 再做高斯 blur、lens flare、light scattering 和 tone mapping。

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Buffer A | buffer | `buffer_a.glsl` | 0:self history, 1:Buffer B history/state | Perlin-Worley base noise and Worley detail/inverse detail |
| Buffer B | buffer | `buffer_b.glsl` | 0:texture noise, 1:self history | terrain color + terrain distance, updated through 4x4 Bayer pattern |
| Buffer C | buffer | `buffer_c.glsl` | 0:Buffer B terrain distance, 1:self history, 2:Buffer A cloud noise, 3:blue-noise texture | cloud scattering/transmittance, updated through 4x4 Bayer pattern |
| Buffer D | buffer | `buffer_d.glsl` | 0:Buffer C current clouds, 1:self history | TXAA neighborhood-clamped cloud history |
| Image | image | `image.glsl` | 0:Buffer B terrain, 1:Buffer D stabilized clouds | cloud blur, terrain/cloud composite, light scattering, lens flare, Reinhard tone mapping |
| Common | common | `common.glsl` | - | terrain/cloud constants, camera, Bayer matrix, noise, atmosphere helpers |

和 `Himalayas` 相比，Swiss Alps 的独特亮点不是尺度参照，而是低采样预算管理：Buffer B 和 Buffer C 每帧只更新 4x4 Bayer 网格中的 1/16 像素，其余像素复用历史；Buffer D 再把云的历史颜色 clamp 回当前 3x3 邻域统计范围，减少蓝噪声和 ghosting。读者应把它当“低采样体积云如何稳定”的高阶变体。

### 核心函数与带注释代码

Common 的 `writeToPixel()` 是整条管线的性能开关。它用 4x4 Bayer 序列决定当前帧只更新哪些像素，地形和云都依赖这个函数。改写时先把更新 mask 可视化，否则很难判断历史复用和闪烁来自哪里。

```glsl
bool writeToPixel(vec2 fragCoord, int iFrame)
{
    ivec2 iFragCoord = ivec2(fragCoord);
    int index = iFrame % BAYER_LIMIT;
    return (((iFragCoord.x + BAYER_LIMIT_H * iFragCoord.y) % BAYER_LIMIT)
            == bayerFilter[index]);
}
```

Buffer A 生成云噪声 LUT。红通道把 Perlin fBM 通过 Worley 重新映射，绿通道保存 Worley fBM 细节，蓝通道保存反向细节；Buffer C 会把这些通道解释为云大形和边缘刻蚀。

```glsl
col.r += perlinFbm(vec3(uv, .4), 4., 15) * .5;
col.r = abs(col.r * 2. - 1.);
col.r = remap(col.r, worleyFbm(vec3(uv, .2), 4., true) - 1., 1., 0., 1.);
col.g += worleyFbm(vec3(uv, .5), 8., true) * .625
       + worleyFbm(vec3(uv, .5), 16., true) * .25
       + worleyFbm(vec3(uv, .5), 32., true) * .125;
col.b = 1. - col.g;
```

Buffer B 的 `terrainFbm()` 和基础高度场路线相同：value noise 带导数，`d` 累积后抑制高频；`raymarchTerrain()` 用高度误差推进，命中后 alpha 写入 terrain distance，供云和 Image 判断遮挡。

```glsl
float terrainFbm(vec2 uv, int octaves, sampler2D smp)
{
    vec2 p = uv * TERRAIN_FREQ;
    float a = 0.0;
    float b = 1.0;
    vec2 d = vec2(0.0);
    for (int i = 0; i < octaves; ++i) {
        vec3 n = valueNoiseDerivative(p, smp);
        d += n.yz;
        a += b * n.x / (1.0 + dot(d, d));
        b *= 0.5;
        p = m2 * p * 2.0;
    }
    return smoothstep(-.95, .5, abs(a) * 2.0 - 1.0) * a * TERRAIN_HEIGHT;
}
```

Buffer C 的云密度先从 Buffer A 读 Perlin-Worley 大形，再用高度梯度和 coverage 限制云层，只有在边缘密度区才调用昂贵的 `cloudDetail()`。主积分维护 `intScatterTrans.rgb` 和 `intScatterTrans.a`，这和 `Himalayas` 的体积积分思想一致。

```glsl
float getCloudDensity(vec3 p, float y, bool detail)
{
    p.xz -= WIND_DIR.xz * y * CLOUD_TOP_OFFSET;
    float d = cloudBase(p, y);
    d = remap01(d, CLOUD_COVERAGE, 1.0) * CLOUD_COVERAGE;
    d *= cloudGradient(y);
    bool edge = (d > 0.0 && d < 0.3) && detail;
    return edge ? cloudDetail(p, d, y) : d;
}

for (int i = 0; i < CLOUD_STEPS; ++i) {
    float density = getCloudDensity(p, heightFract, true);
    float transmittance = exp(-density * cameraRayStepSize);
    intScatterTrans.rgb += intScatterTrans.a * integScatter;
    intScatterTrans.a *= transmittance;
    if (intScatterTrans.a < .05) break;
}
```

Buffer D 是本例最值得单独练的部分。它用当前云图的 3x3 邻域求均值和方差，构造 min/max color box，把历史帧 clamp 到当前邻域允许范围内，再以 0.95 复用历史。这样可以保留跨帧低采样收益，同时减少历史拖影。

```glsl
vec4 colorAvg = currentBuffer;
vec4 colorVar = currentBuffer * currentBuffer;
for (int i = 0; i < 8; i++) {
    vec4 n = texelFetch(iChannel0, ivec2(fragCoord.xy) + offsets[i], 0);
    colorAvg += n;
    colorVar += n * n;
}
colorAvg /= 9.0;
colorVar /= 9.0;
vec4 sigma = sqrt(max(vec4(0), colorVar - colorAvg * colorAvg));
historyBuffer = clamp(historyBuffer, colorAvg - .75 * sigma, colorAvg + .75 * sigma);
fragColor = mix(currentBuffer, historyBuffer, 0.95);
```

Image pass 负责收尾：云先 3x3 高斯模糊，alpha 与 terrain distance 一起决定合成遮挡，再叠 screen-space light scattering、lens flare 和 luminance Reinhard。这里的后处理服务于隐藏低采样云和夜景噪声，不只是风格化滤镜。

### 教学拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景。辅助关联：云、雾、烟与体积积分、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：综合案例。

学习说明：

一个多 pass 阿尔卑斯山体与体积云 shader。它用 fBm 高度场渲染山脉，用 Perlin/Worley 噪声和光照积分生成可昼夜变化的厚云层，再通过时间稳定、镜头光晕和 tone mapping 合成夜空或日照山景。

学习要点：
- 山体和云层分 buffer 渲染，能分别控制地形 march 和体积 march 成本。
- Perlin/Worley 组合适合做 Horizon Zero Dawn 式的云体密度。
- 云层 raymarch 中加入蓝噪声起点，可以减少固定步长 banding。
- 时间稳定/邻域裁剪对体积云非常关键，否则噪声在运动时会闪。
- 4x4 Bayer 跨帧更新和 temporal clamp 是这条的核心工程价值，它不是普通全分辨率云 raymarch。
- Buffer A/B/C/D/Image 构成完整环境渲染管线：云噪声、地形、云积分、历史稳定、后期合成各有职责。

练习方向：
- 第一阶段先画完整数据流图。标出 Buffer A 云噪声 LUT、Buffer B 地形、Buffer C 云积分、Buffer D temporal clamp、Image 后期合成的输入输出、分辨率、历史依赖和通道含义；这篇必须按管线读。
- 第二阶段单独实现地形 pass。Buffer B 用 fBM 高度场渲染山脉，输出高度、法线、shadow march、材质色和 depth；先确保山体在无云状态下稳定。
- 第三阶段实现 4x4 Bayer 跨帧更新。每帧只更新 1/16 像素，并可视化当前更新格、复用历史像素和最终重建结果；学习低采样环境渲染如何把成本摊到时间上。
- 第四阶段生成 Perlin-Worley 云密度。Buffer A 输出 base density、Worley detail、combined density 和高度 fade；单独截取切片或平面投影，确认云噪声不是最终光照。
- 第五阶段实现云 raymarch 与蓝噪声起点。Buffer C 用球壳/高度范围 march 云体，加入蓝噪声 offset 后对比 banding、低步数层状纹和时间闪烁；记录主步数与 light march 步数的成本。
- 第六阶段做历史稳定。Buffer D 实现邻域均值/方差或 min-max clamp，把历史云颜色夹回当前邻域范围；比较无历史、简单历史、clamp 历史下的 ghosting、闪烁和拖影。
- 第七阶段补 Image 后期。加入云高斯模糊、light scattering、lens flare、Reinhard/tone mapping，并保存白天、黄昏、夜景三个固定时间点，避免单张暗夜样张误导。
- 最后把它作为环境渲染 capstone：地形、体积云、跨帧更新、reprojection/clamp、后期合成各有职责；源码授权未明时只做本地学习拆解，不抽成可复用代码模板。

## 其他信息

### 可复用技巧

- 山体和云层分 buffer 渲染，能分别控制地形 march 和体积 march 成本。
- Perlin/Worley 组合适合做 Horizon Zero Dawn 式的云体密度。
- 云层 raymarch 中加入蓝噪声起点，可以减少固定步长 banding。
- 时间稳定/邻域裁剪对体积云非常关键，否则噪声在运动时会闪。

### 局限

- 源码中未看到明确许可声明。
- 截图处于较暗夜景状态，白天/黄昏效果需另取样本补充。
- 分类时应标为 volumetric clouds、terrain rendering、day-night sky、multi-pass postprocess。

### 二次复查记录

Swiss Alps 是“多 pass 山体 + 体积云 + 时间重投影后期”的完整案例。它比普通地形 shader 更像一个缩小版实时渲染管线：Common 放常量和共享噪声/相机/天空函数，Buffer A 生成云噪声 LUT，Buffer B 渲染地形，Buffer C 渲染云，Buffer D 做云的 temporal AA，Image 合成后期。教学时应作为 multi-pass environment renderer，而不是单纯山景截图。

Common 里定义了整套控制参数：`TERRAIN_FREQ/HEIGHT`、相机深度和 FOV、太阳速度、云层高度 `CLOUD_BOTTOM/TOP`、云覆盖率、风向、云步数、光照步数、Bayer 矩阵。`writeToPixel` 每帧只允许 4x4 Bayer 网格中的一个像素更新，这是性能设计的核心：昂贵地形和云体不是全分辨率每帧重算，而是跨帧填充和重投影。

Buffer A 只在分辨率变化时重建云噪声。红通道混合 Perlin fBm 和 Worley，绿/蓝通道保存 Worley 细节/反向细节，为 Buffer C 的云 base/detail density 服务。Buffer B 使用 IQ 风格 `terrainFbm`，value noise 导数会抑制过强细节，`raymarchTerrain` 追高度场，`raymarchShadow` 做地形阴影；着色用 rock/grass/snow 三色、太阳漫反射、sky ambient、backlight ambient、specular 和高度雾。Buffer B 的 alpha 存 terrain distance，后面用于判断天空/地形遮挡。

Buffer C 是云体核心。它在地球半径球壳之间求 ray-sphere 交点，用 `CLOUD_STEPS=18` 沿相机射线积分密度；`cloudBase` 从 Buffer A 的 Perlin-Worley 纹理采样，`cloudDetail` 再用 3D Worley fBm 刻蚀边缘；`marchToLight` 用 6 个 cone-sampling 偏移估计向太阳方向的透光。散射积分使用 Sébastien Hillaire 改进写法，维护 `intScatterTrans.rgb` 和 alpha transmittance。蓝噪声起点来自 iChannel3，减少固定步长 banding。

Buffer D 对云做 Marco Salvi/Chris Wyman 风格邻域裁剪：取当前像素和 8 邻域的均值/方差，生成 min/max box，把历史帧 clamp 进去，再以 0.95 混合历史。这一步专门解决体积云跨帧填充带来的噪声和 ghosting。Image pass 对云做 3x3 Gaussian blur，按云 alpha 与 terrain alpha 合成，添加 screen-space light scattering、lens flare、luminance Reinhard tone mapping 和少量噪声。独特亮点是它把“低采样体积云的性能、噪声和稳定性”完整串起来。

### 质量审计记录

审计结论：这篇应归入 multi-pass environment renderer / terrain heightfield / volumetric clouds with temporal reprojection。它比普通山景复杂得多，真正学习点是低采样体积云如何通过 Bayer 跨帧更新、reprojection 和 TXAA 稳定下来。

教学手册中建议按 buffer 数据流讲：Common 定义地形、太阳、云层高度、Perlin/Worley、Bayer 更新和相机；Buffer A 生成 Perlin-Worley/Worley 云噪声 LUT；Buffer B 用 `terrainFbm/raymarchTerrain/raymarchShadow` 渲染山体，并每帧只更新 4x4 Bayer 中的 1/16 像素；Buffer C 用 `cloudBase/getCloudDensity/marchToLight` 做球壳体积云积分，并用蓝噪声偏移起点；Buffer D 采用 Marco Salvi/Chris Wyman 邻域 min/max 夹取历史帧；Image 做云高斯模糊、light scattering、lens flare 和 Reinhard。

质量边界：源码未见明确许可证。本地样张处于夜间状态，不能代表全昼夜效果；前端应标为需要 settle 帧/历史反馈的体积云案例，教学书应把它作为环境渲染 capstone 处理。
