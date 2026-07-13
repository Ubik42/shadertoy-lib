# Basic Montecarlo

```yaml
id: MsdGzl
name: Basic Montecarlo
author: iq
source_url: https://www.shadertoy.com/view/MsdGzl
local_folder: assets/love-top-1000/000218-MsdGzl-Basic_Montecarlo
render_sample: artifacts/render-samples/MsdGzl-Basic_Montecarlo.png
deep_status: reviewed_visual_and_code_restricted
```

## 简介

一个渐进式 Monte Carlo/path tracing 教学 shader。它用 SDF sphere tracing 找交点，用随机半球方向做多次反弹，并把每帧的一条路径累积到 buffer 中，最终在 image pass 里平均、tone map 和 gamma 校正。

## 视觉理解

截图是带强烈噪点的路径追踪画面：重复分形/盒体结构形成室内峡谷，中央有金属球，阳光从上方照入并在地面产生间接照明。噪点不是渲染失败，而是每像素每帧一条路径、逐帧累积尚未完全收敛的结果。

## 代码理解与教学拆解

### Pass 与数据流

这是渐进式 Monte Carlo/path tracing 的入门锚点。它只有 Buffer A 和 Image 两个 pass：Buffer A 每帧每像素打一条随机路径，并把颜色总和与样本数累积在同一张 buffer；Image 只把累计值转成可看的平均颜色。它和刚读的 `Path traced GI` 不同：本例没有复杂重投影，只让静态相机下的样本数逐帧增加，用最少工程解释“为什么路径追踪需要多帧收敛”。

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Buffer A | buffer | `buffer_a.glsl` | 0:Buffer A self feedback / previous accumulation | 0:`4dXGR8` accumulated RGB + sample count |
| Image | image | `image.glsl` | 0:Buffer A accumulation | final display，`rgb/a` mean + tone map + gamma + vignette |

数据流可以分成五层：

1. 随机层：`srand(ivec2(fragCoord), iFrame)` 用像素坐标和帧号初始化旧式随机数。作者描述里也提醒随机数质量较差，因此会更噪且可能有偏。
2. 几何层：`map()` 返回 `vec2(distance, materialId)`，场景包含重复盒体/分形式空间、一个金属球和地面；`intersect()` 用最多 128 步 sphere tracing 找首交。
3. 采样层：`cosineDirection(nor)` 采样漫反射半球方向；`uniformVector()` 给金属粗糙反射扰动和可选天空均匀采样使用。
4. 路径层：`calculateColor()` 最多做 4 次 bounce。每个命中点先显式采样太阳和天空，再按材质更新 `colorMask` 和新方向，继续收集间接光。
5. 累积层：Buffer A 读取上一帧 `data`，首帧清零，然后 `data += vec4(sampleColor, 1.0)`；Image 用 `data.xyz / data.w` 得到当前均值，再做显示映射。

授权边界必须和技术结构一起讲：本条是受限教育参考，适合链接、未改截图和思想归纳；教材应讲 Monte Carlo 累积、显式光源采样、随机 bounce 和吞吐量，不把源码当可复用模板。

### 核心函数与带注释代码

随机数初始化把当前像素和帧号混成一个整数 seed。这个设计让同一像素每帧得到不同路径，同时让不同像素不共享同一随机序列。

```glsl
void srand( ivec2 p, int frame )
{
    int n = frame;
    n = (n<<13)^n; n=n*(n*n*15731+789221)+1376312589;
    n += p.y;
    n = (n<<13)^n; n=n*(n*n*15731+789221)+1376312589;
    n += p.x;
    n = (n<<13)^n; n=n*(n*n*15731+789221)+1376312589;
    seed = n;
}
```

它的教学价值在于展示 seed 维度，而不是随机质量本身。替换为更好的 hash、blue noise 或低差异序列后，同样帧数下噪声会明显改变；这是很适合做 A/B 实验的入口。

`cosineDirection()` 负责漫反射 bounce。源码里保留了三种构造方法，实际启用的是不显式构造 TBN 的 compact 版本：随机生成一个单位球方向，再和法线相加并归一化，让方向集中在法线附近。

```glsl
vec3 cosineDirection( in vec3 nor)
{
    float u = frand();
    float v = frand();
    float a = 6.2831853*v;
    float b = 2.0*u-1.0;
    vec3 dir = vec3(sqrt(1.0-b*b)*vec2(cos(a),sin(a)), b);
    return normalize( nor + dir );
}
```

这一段说明 path tracer 的“随机”不是随便乱打方向，而是按 BRDF 需要的分布采样。把它换成完全均匀半球采样，需要同步修改权重，否则会改变亮度和收敛速度。

`map()` 的返回值把几何距离和材质 ID 合在一起。`intersect()` 不直接知道材质，它只沿 ray 前进，命中后把最近的 `materialId` 交给 `calculateColor()`。

```glsl
vec2 intersect( in vec3 ro, in vec3 rd )
{
    vec2 res = vec2(-1.0,-1.0);
    float t = 0.01;
    for(int i=0; i<128; i++ )
    {
        vec2 h = map(ro+rd*t);
        res = vec2(t,h.y);
        if( h.x<0.0001 || t>16.0 ) break;
        t += h.x;
    }
    if( t>16.0 ) res.x = -1.0;
    return res;
}
```

`calculateColor()` 是路径积分闭环。每次命中后，它先显式问一次太阳和天空是否可见，再决定下一条随机 bounce。`colorMask` 是 throughput：路径经过的每个材质都会继续衰减后续贡献。

```glsl
vec3 calculateColor(vec3 ro, vec3 rd )
{
    vec3 colorMask = vec3(1.0);
    vec3 accumulatedColor = vec3(0.0);

    for( int bounce = 0; bounce<4; bounce++ )
    {
        vec2 tm = intersect( ro, rd );
        if( tm.x < 0.0 ) break;

        vec3 pos = ro + rd * tm.x;
        vec3 nor = calcNormal( pos );
        // 根据 tm.y 选择 surfColor / surfIsMetal / surfSpecN。

        accumulatedColor += light(surfColor*colorMask, surfSpecN, surfIsMetal,
                                  pos, nor, rd, sunDir, sunCol);
        vec3 skyDir = cosineDirection(nor);
        if( skyDir.y<0.0 ) skyDir=-skyDir;
        accumulatedColor += light(surfColor*colorMask, surfSpecN, surfIsMetal,
                                  pos, nor, rd, skyDir, skyCol)
                            /(dot(nor,skyDir)+0.00001);

        colorMask *= surfColor;
        float glo = surfIsMetal ? clamp(1.0-surfSpecN/2048.0,0.0,1.0) : 0.0;
        rd = surfIsMetal ? normalize(reflect(rd,nor)) + glo*glo*uniformVector()
                         : cosineDirection(nor);
        ro = pos;
   }
   return accumulatedColor;
}
```

这不是“路径随机撞到太阳才有光”的最朴素版本。每个顶点都会主动采样太阳和天空，再继续随机反弹。这正好引出 next-event estimation：显式采样光源能降低小光源方差，但仍需要随机 bounce 来近似间接光。

Buffer A 的主函数展示了渐进累积的最小写法：当前帧路径贡献加到历史 RGB，alpha 加 1。只要相机和场景不变，`data.w` 越大，均值越稳定。

```glsl
srand( ivec2(fragCoord), iFrame );
vec4 data = texture( iChannel0, fragCoord/iResolution.xy );
if( iFrame==0 ) data = vec4(0.0);
data += vec4( calculateColor( ro, rd ), 1.0 );
fragColor = data;
```

Image pass 不做采样，只负责显示平均值。`data.xyz / data.w` 是 Monte Carlo 估计的当前均值；后面的 tone map、gamma 和 vignette 都是显示层，不应和 path tracing 本体混在一起。

```glsl
vec4 data = texelFetch( iChannel0, ivec2(fragCoord), 0 );
vec3 col = data.xyz/data.w;
col = col*1.4/(1.0+col);
col = pow( col, vec3(0.4545) );
fragColor = vec4( col, 1.0 );
```

### 教学拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 法线、阴影、AO 与基础光照。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、SDF 基元、布尔组合与 Raymarching。难度 4，定位：进阶样本。

学习说明：

一个渐进式 Monte Carlo/path tracing 教学 shader。它用 SDF sphere tracing 找交点，用随机半球方向做多次反弹，并把每帧的一条路径累积到 buffer 中，最终在 image pass 里平均、tone map 和 gamma 校正。读者应先用它理解 progressive accumulation，再进入 `GLSL smallpt`、`Path traced GI`、MIS 和 Disney BRDF/BSDF 这些更复杂的路径。

学习要点：
- 这条是渐进式 Monte Carlo/path tracing 结构课，不是普通直接光照 SDF shader。
- Buffer A 每帧每像素只打一条随机路径并累加到历史 buffer，Image pass 用 `rgb/a` 显示逐渐收敛的均值。
- 随机数、半球采样方向、SDF sphere tracing 求交、显式 sun/sky 采样和 bounce 吞吐量构成完整闭环。
- 每个命中点主动估计太阳与天空可见性，再继续随机反弹，能引出 next-event estimation 的降噪意义。
- 随机质量、样本数和帧累积直接决定噪点与偏差，本地有限帧截图不代表长时间收敛质量。

练习方向：
- 第一阶段建立渐进累积框架。写一个每帧每像素 1 sample 的 Buffer A，把 sample count 存进 alpha，Image pass 用 `rgb/a` 求均值；同时输出 sample count、首帧随机种子、当前帧贡献和累积均值四个调试视图。
- 第二阶段做最小 SDF 路径追踪场景。用平面和球体作为唯一几何，先只实现一次 diffuse 半球 bounce，单独显示 first hit normal、albedo、命中距离和是否 miss sky。把几何求交和路径积分分开读。
- 第三阶段加入多 bounce throughput。用 `colorMask` 或 throughput 记录每次反弹后的能量衰减，把 bounce 0、1、2、3 的贡献分别输出。学习者要理解路径颜色不是每次独立算出来的，而是被前面材质不断乘掉。
- 第四阶段加入显式太阳采样。每个命中点主动采样 sun 和 sky dome，再用 shadow 查询可见性；用相同帧数对比“只靠随机路径碰到光源”和“next-event estimation”在噪点、阴影和收敛速度上的差异。
- 第五阶段加入材质分支。分别做 diffuse、metal mirror、rough metal 和不同 albedo，把反射方向、粗糙扰动、throughput 和最终贡献输出。通过这个练习解释材质如何改变路径方向和能量分布。
- 第六阶段研究随机数质量。更换 hash、frame seed、pixel seed、blue-noise/white-noise 输入和半球采样策略，保存同样帧数下的噪点差异。要区分方差、偏差、条纹相关和低频闪烁。
- 第七阶段做收敛曲线。输出 1、4、16、64、256、1024 帧的同一视角截图，记录噪声下降、暗部收敛、caustic 缺失和小光源难采样问题。有限帧静态样张不能代表长时间 path tracing 质量。
- 第八阶段整理原创最小 path tracer。受限源码只作为结构学习材料；可复用练习应另写累积 buffer、SDF 求交、显式光源采样、随机 bounce、throughput 和 tone mapping 这些概念，不复制原实现。

前端展示建议：
- 突出受限源码边界，只展示结构、链接和未改截图。
- 让累积框架可见：当前帧 sample、历史 buffer、alpha sample count、`rgb/a` 均值、tone map/gamma/vignette。
- 拆路径状态：随机种子、first hit、normal、material、throughput、sun/sky 直接光、bounce 方向和每次贡献。
- 用时间轴展示 1/4/16/64/256/1024 帧截图、噪声下降、暗部收敛、小光源方差和随机数质量对照。
- 做成“Basic Montecarlo 渐进路径追踪页”，包含累积 buffer、bounce 路径调试、next-event estimation 对照、随机质量测试和严格受限授权提示。

## 其他信息

### 可复用技巧

- path tracing 示例可拆成随机数、采样方向、SDF 求交、显式光源采样、累积显示五层。
- 将 sample count 存在累计 buffer 的 alpha 里，image pass 可直接 `rgb/a` 得到收敛结果。
- 低质量随机数会显著影响噪点和偏差，作者也在描述里明确提示。

### 局限

- 源码明确限制托管、展示、分发、商业/非商业项目使用、NFT 和 AI 训练；本条仅作为个人理解资料，不作为训练候选。
- 本地截图只跑了有限帧，画面噪点会比长时间累积更强。

### 二次复查记录

这篇是渐进式 path tracing 的基础课，适合放在“Monte Carlo 积分为什么需要累积”的章节。它和单帧多采样 path tracer 不同：Buffer A 每帧只给每个像素打一条随机路径，然后把颜色累加到上一帧 buffer，Image pass 再用 `rgb/a` 得到均值。这种结构让学习者直接看到样本数、噪声和收敛之间的关系，也解释了为什么预览截图会带噪点。

源码层次可以拆成五层。第一层是随机数：`srand(ivec2(fragCoord), iFrame)` 把像素和帧号混成旧式 `rand()` 种子。第二层是采样方向：`cosineDirection(nor)` 做漫反射半球采样，`uniformVector()` 给金属粗糙反射和天空采样使用。第三层是几何：`map()` 用重复盒分形、一个金属小球和地面组成 SDF，`intersect()` 仍然用 sphere tracing 找最近命中。第四层是每个命中点的显式光照：太阳方向与天空方向都被直接采样，并通过 `shadow()` 判断遮挡。第五层才是 bounce：`colorMask` 乘上表面颜色后，漫反射随机半球继续，金属沿反射方向加粗糙扰动继续。

`calculateColor()` 最多做 4 次 bounce，但它不是纯粹“打到光源才有贡献”的 naive path tracer；每个顶点都会显式估计 sun 和 sky dome 的直接光，再继续随机弹射收集间接光。这能在教学上引出 next-event estimation 的动机：完全靠路径偶然命中小光源会非常慢，而在每个表面点主动问一次“光源从这里可见吗”可以大幅降噪。它还保留了雾化远景 `ff = exp2(-0.2*fdis)` 和 Image pass 的 tone map/gamma/vignette，说明 path tracing 输出仍然需要显示映射。

它的独特亮点是“最少工程包住完整路径追踪闭环”：SDF 求交、显式直接光、随机 bounce、逐帧累积、显示平均都在一处。局限也必须严肃标注：源码声明非常严格，只能作为链接和截图层面的教育参考；同时它使用旧式随机数，作者也提示随机质量会影响噪声与偏差。我们的手册应讲思想和结构，不应把源码当可复用素材。

### 质量审计记录

审计结论：这篇应归入 progressive Monte Carlo path tracing / SDF intersection / restricted educational reference。它是路径追踪结构课，不是普通 SDF 光照 shader。

教学手册中建议按闭环讲：Buffer A 每帧每像素打一条随机路径，`srand(ivec2(fragCoord), iFrame)` 初始化随机数，`intersect` 用 sphere tracing 找 SDF 命中；每个顶点显式采样 sun 和 sky dome，用 `shadow` 做遮挡；diffuse 用 `cosineDirection(nor)` 继续弹射，metal 用反射加 `uniformVector` 粗糙扰动；`colorMask` 累乘路径吞吐，最终把 `vec4(calculateColor(...),1)` 累加到 buffer。Image pass 用 `rgb/a` 求均值，再 tone map、gamma 和 vignette。

质量边界：源码明确禁止托管、展示、分发、商业/非商业项目、NFT 和 AI 训练，只能作为链接、归纳和未改截图层面的教育参考。知识库应讲 Monte Carlo 累积、显式直接光和随机 bounce 的思想，不复用源码。
