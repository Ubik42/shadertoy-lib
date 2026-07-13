# Himalayas

```yaml
id: MdGfzh
name: Himalayas
author: reinder
source_url: https://www.shadertoy.com/view/MdGfzh
local_folder: assets/love-top-1000/000433-MdGfzh-Himalayas
render_sample: artifacts/render-samples/MdGfzh-Himalayas.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa_4_terrain_cloud_reprojection_pipeline_quality
```

## 简介

一个雪山与实时体积云综合场景。它用程序高度场生成喜马拉雅式山脉，用预计算噪声 buffer 生成云基础和细节，再通过体积积分、自阴影、天空散射、地形光照和时间重投影做出电影感雪山云海。

## 视觉理解

截图是雪山高原和巨大云层，画面上下有电影宽银幕黑边。前景雪坡、中景山脉、远处雾化山体和天空体积云衔接自然，右上角强阳光穿过云层。画面里还有一个极小的人形/旗帜作为尺度参照。

## 代码理解与教学拆解

### Pass 与数据流

这是大型多 pass 场景。Buffer A/B 预生成云形状 lookup：A 是云基础形状纹理，B 把 32x32x32 Worley noise 打包进 2D buffer 作为云细节。Buffer C 渲染地形，Buffer D 渲染云，Image pass 合成地形、云和人形。

地形 `terrainMap` 基于 value noise 和解析导数，接近 IQ 的 Elevated，高度按 `MOUNTAIN_HEIGHT` 缩放。Buffer C 对地形做时间重投影降噪。云层在 Buffer D：`cloudMapBase` 取基础纹理，`cloudMapDetail` 采样打包的 3D 细节噪声，`renderClouds` 用 Hillaire/Frostbite 风格体积积分和自阴影，最后同样做 temporal reprojection。

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Buffer A | buffer | `buffer_a.glsl` | 0:self history, 1:Buffer D camera/state | cloud base shape lookup |
| Buffer B | buffer | `buffer_b.glsl` | 0:self history, 1:Buffer D camera/state | 32x32x32 Worley detail volume packed into 2D |
| Buffer C | buffer | `buffer_c.glsl` | 0:self history, 1:Buffer D camera/state | terrain color + terrain distance with temporal reprojection |
| Buffer D | buffer | `buffer_d.glsl` | 0:Buffer A, 1:self history/camera, 2:Buffer C terrain distance, 3:Buffer B packed detail | volumetric clouds + cloud distance/transmittance with temporal reprojection |
| Image | image | `image.glsl` | 0:Buffer C terrain, 1:Buffer D clouds | final composite, humanoid/flag scale reference, lens flare, letterbox |
| Common | common | `common.glsl` | - | scene scale, camera storage/reprojection, noise helpers, sky/lighting |

数据流的关键是“资源、几何、体积、合成”分层：Buffer A/B 只在分辨率变化时更新云噪声资源；Buffer C 用同一相机渲染雪山高度场并保存命中距离；Buffer D 用 terrain distance 裁剪云积分，避免云穿过前景地形，并把云也做重投影稳定；Image 不再重新求地形或云，而是把两个稳定后的结果合成，再加入人物尺度参照和后期。

### 核心函数与带注释代码

`terrainMap()` 继承 Elevated 式导数噪声。循环里把导数累积到 `d`，再用 `1.0 + dot(d,d)` 抑制过陡细节，这让大山有高频层次但不至于变成噪声墙。

```glsl
float terrainMap(in vec2 x, const int OCTAVES)
{
    vec2 p = x * (MOUNTAIN_HW_RATIO * SCENE_SCALE);
    float a = 0.0;
    float b = 1.0;
    vec2 d = vec2(0.0);
    for (int i = 0; i < OCTAVES; i++) {
        vec3 n = noised(p);              // x: height, yz: analytic derivative
        d += n.yz;
        a += b * n.x / (1.0 + dot(d, d));
        b *= 0.5;
        p = m2 * p;
    }
    return a * (MOUNTAIN_HEIGHT * INV_SCENE_SCALE * 0.5);
}
```

Buffer C 的 `render()` 先用 128 步高度场追踪雪山，命中后计算高 octave 法线、低频阴影、AO、高度雾和三点 outdoor lighting。随后 `mainImage()` 把当前命中点投回上一帧，混合少量新结果，降低地形抖动。

```glsl
vec4 res = render(ro + rd * o.z, rd);
vec2 spos = reprojectPos(ro + rd * res.w, iResolution.xy, iChannel1);

if (!resolutionChanged() && !mouseChanged()) {
    vec4 ocol = texture(iChannel0, spos, 0.0);
    res.rgb = mix(max(ocol.rgb, vec3(0)), res.rgb, 0.125);
}
```

云层资源分两级。`cloudMapBase()` 从 Buffer A 的 RGB 取大形、coverage 和高度梯度；`cloudMapDetail()` 从 Buffer B 的 2D 打包纹理中按 y 切片读回 32x32x32 Worley 细节，并在相邻切片之间插值。

```glsl
float cloudMapDetail(vec3 p)
{
    p = abs(p) * (0.0016 * CLOUDS_BASE_SCALE * CLOUDS_DETAIL_SCALE);
    float yi = mod(p.y, 32.0);
    ivec2 offset = ivec2(mod(yi, 8.0), mod(floor(yi / 8.0), 4.0)) * 34 + 1;
    float a = texture(iChannel3, (mod(p.xz, 32.0) + vec2(offset) + 1.0) / iResolution.xy).r;

    yi = mod(p.y + 1.0, 32.0);
    offset = ivec2(mod(yi, 8.0), mod(floor(yi / 8.0), 4.0)) * 34 + 1;
    float b = texture(iChannel3, (mod(p.xz, 32.0) + vec2(offset) + 1.0) / iResolution.xy).r;
    return mix(a, b, fract(p.y));
}
```

`renderClouds()` 在地球曲率近似的云壳中积分 12 步。每步先查密度，再用 Henyey-Greenstein 相函数和 6 步 `volumetricShadow()` 估算太阳透射，最后用改进散射积分累加颜色并更新 transmittance；当透射率低于阈值就提前退出。

```glsl
for (int s = 0; s < CLOUD_MARCH_STEPS; s++) {
    vec3 p = ro + d * rd;
    float norY = clamp((length(p) - (EARTH_RADIUS + CLOUDS_BOTTOM))
                       / (CLOUDS_TOP - CLOUDS_BOTTOM), 0.0, 1.0);
    float alpha = cloudMap(p, rd, norY);
    if (alpha > 0.0) {
        vec3 S = (ambientLight + SUN_COLOR * (scattering * volumetricShadow(p, sundotrd))) * alpha;
        float dTrans = exp(-alpha * dD);
        scatteredLight += transmittance * (S - S * dTrans) / alpha;
        transmittance *= dTrans;
    }
    if (transmittance <= CLOUDS_MIN_TRANSMITTANCE) break;
    d += dD;
}
```

Image pass 的人形和旗帜是教学上必须保留的部分。它们不是装饰，而是把 5000 米级雪山、千米级云层和相机距离放回可感知尺度；改写大型自然场景时，也应保留类似的尺度参照。

### 教学拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景。辅助关联：云、雾、烟与体积积分、多 Pass 管线、反馈 Buffer 与时间累积、大型场景组织、材质 ID、模块化与镜头。难度 5，定位：综合案例。

学习说明：

一个雪山与实时体积云综合场景。它用程序高度场生成喜马拉雅式山脉，用预计算噪声 buffer 生成云基础和细节，再通过体积积分、自阴影、天空散射、地形光照和时间重投影做出电影感雪山云海。

学习要点：
- 这是完整自然场景管线：Buffer A 云基础 lookup，Buffer B 打包 Worley 细节 volume，Buffer C 地形，Buffer D 云，Image 合成。
- Buffer B 把 32x32x32 Worley 噪声打包进 2D buffer，是在 Shadertoy 中模拟 volume texture 的关键策略。
- Buffer C 的 `terrainMap` 使用带导数 value noise 生成雪山高度场，并通过 temporal reprojection 降低地形抖动。
- Buffer D 的 `cloudMapBase/cloudMapDetail/renderClouds` 做体积云形状、细节侵蚀、Henyey-Greenstein 相函数和自阴影。
- Image pass 的小人/旗帜不是装饰，它提供尺度参照，让雪山高度、云层厚度和相机距离成立。

练习方向：
- 先做一个单 pass 高度场雪山，输出高度、法线、低频 AO、雪线/岩石 mask 和高度雾调试图；确认山体大形、雪坡和远景雾化先成立，再考虑多 pass 云。
- 把 3D Worley 噪声切片打包进 2D buffer，再写一个采样函数从 volume 坐标读回细节噪声；单独可视化 x/y/z 切片，理解 Shadertoy 中用 2D buffer 模拟 volume texture 的策略。
- 单独实现体积云积分：基础 coverage、底部/顶部梯度、细节侵蚀、Henyey-Greenstein 太阳相函数和少步自阴影；分别保存 coverage、detail erosion、light transmittance 和最终云色，避免把所有云参数混在一起调。
- 给地形和云分别加入 temporal reprojection，比较开关前后的噪声稳定性、拖影、相机移动重置条件和 settle time；这一步要把“多 buffer 稳定积累”当成大型自然场景管线的一部分。
- 在最终合成中加入小人或旗帜的 2D/SDF 尺度参照，并测试地形遮挡关系、远近雾和颜色是否匹配。结论里写清它是完整多 pass 场景组织案例，许可为 CC BY-NC-SA 4.0，不适合作轻量 shader 直接搬用。
- 增加 pass 预算表。记录 Buffer A/B/C/D/Image 各自的分辨率、采样次数、历史依赖和视觉职责，明确大型自然场景的成本不是集中在单个 `mainImage`。
- 做重投影错误案例。故意关闭相机变化 reset、错用历史坐标或提高历史权重，观察云/地形拖影和鬼影，帮助理解 temporal reprojection 的边界。
- 做管线瘦身计划。列出只保留雪山、只保留云海、保留地形+低质云、完整电影版四档，方便前端和教学手册按复杂度组织阅读路径。

前端展示建议：做成“Himalayas 自然场景管线页”，先展示 Buffer A/B/C/D/Image 的 pass 预算表：分辨率、采样次数、历史依赖、视觉职责和 settle 需求。地形层单独展示高度、法线、低频 AO、雪线/岩石 mask、高度雾和地形 temporal reprojection；云层展示基础 shape lookup、打包 3D Worley 切片、coverage、detail erosion、light transmittance、HG 相函数、自阴影和云重投影。重投影错误案例需要可见：关闭相机 reset、错用历史坐标、提高历史权重时的鬼影和拖影。

## 其他信息

### 可复用技巧

- 大型自然场景可以拆成地形 pass、云 pass、合成 pass，并分别重投影降噪。
- 将 3D 噪声打包进 2D buffer 是 Shadertoy 里模拟 volume 纹理 的常见策略。
- 给大尺度景观加入微小人形能显著增强尺度感。

### 局限

- 渲染依赖多 buffer 稳定积累，截图前需要足够 settle time。
- 云模型参考 HZD/Frostbite 论文，但作者说明最终仍有大量 trial and error。
- 许可证为 CC BY-NC-SA 4.0，后续公开复用要谨慎。

### 二次复查记录

Himalayas 是这批自然场景里最接近“完整生产管线”的样本。Common 先统一了场景尺度、相机、重投影和噪声函数；Buffer A 生成云基础形状 lookup；Buffer B 把 32x32x32 Worley 细节噪声打包进 2D buffer；Buffer C 渲染地形；Buffer D 渲染云；Image 负责合成、人物尺度参照、镜头光晕、调色和黑边。

地形部分来自 Elevated 系高度场思想。`terrainMap` 使用带导数的 value noise 累积山脉高度，`render` 沿高度场 march，命中后用高 octave 法线、低频法线近似阴影、AO 差值、三点 outdoor lighting 和高度雾塑造雪山。Buffer C 会对地形结果做 temporal reprojection：用上一帧相机矩阵把当前命中点投回旧屏幕，再以小比例混合新结果，降低抖动。

云部分是更大的重点。`cloudMapBase` 从 Buffer A 的 RGB 读基础形状、底部/顶部梯度和 coverage，`cloudMapDetail` 从 Buffer B 的打包 3D texture 读取细节并侵蚀云边。`renderClouds` 在地球曲率近似的云壳内积分，只走 12 步，但每步用 Henyey-Greenstein 相函数、环境光、太阳光和 6 步自阴影估算散射；向下看的视线则走单独的低空云层 `renderCloudLayer`。

Image pass 的人物和旗帜非常值得在教学里强调。宏大的山云系统容易失去尺度，作者用一个 2D SDF humanoid 放在固定世界位置，并用 plane intersection 判断是否被地形遮挡。这个小剪影让雪山高度、云层厚度和摄影机距离立刻有了参照，是场景构图层面的关键技术。

迁移时可以把它拆成四个可学习模块：预计算/缓存云形状、地形高度场与雾、体积云积分与自阴影、最终合成和尺度参照。它不适合直接作为轻量 shader 复制，但非常适合当“复杂自然场景如何拆 pass”的课程案例。真正项目化时，还需要把 trial-and-error 的云 coverage 参数、重投影重置条件和分辨率依赖整理成可配置系统。

### 质量审计记录

这篇应归到“大型自然场景管线 / 高度场雪山 / 实时体积云 / temporal reprojection”。它不是单一云 shader，也不是单纯地形 shader，而是完整多 pass 场景组织案例。本地样张中的电影宽银幕、雪山、体积云、雾化远景和小人尺度参照都来自 Image、Buffer C、Buffer D 的协作。

源码的 pass 划分是核心：Buffer A 生成云基础 lookup；Buffer B 把 32x32x32 Worley detail volume 打包进 2D buffer；Buffer C 用 `terrainMap()` 渲染雪山高度场并做 temporal reprojection；Buffer D 用 `cloudMapBase()`、`cloudMapDetail()`、`renderClouds()` 和 `renderCloudLayer()` 进行体积云积分、自阴影和重投影；Image pass 再合成 terrain/cloud、添加 humanoid/flag、lens flare、letterbox 和调色。

教学上应把它拆成“缓存噪声资源、地形高度场、体积云积分、自阴影、重投影降噪、尺度参照、最终合成”七层。源码明确标注 Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International，并引用 HZD、Frostbite、Elevated、Rain Forest 等技术来源；知识库中要强调它是综合管线案例，不适合作为轻量可直接移植 shader。
