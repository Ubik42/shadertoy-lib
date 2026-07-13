# Dry Rocky Gorge

```yaml
id: lslfRN
name: Dry Rocky Gorge
author: Shane
source_url: https://www.shadertoy.com/view/lslfRN
local_folder: assets/love-top-1000/000134-lslfRN-Dry_Rocky_Gorge
thumbnail: assets/love-top-1000/000134-lslfRN-Dry_Rocky_Gorge/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_texture_input
```

## 简介

Dry Rocky Gorge 是一个单 pass 的峡谷飞行 terrain shader。它用一条二维路径控制相机和峡谷中心线，把平面切成沿路径弯曲的峡谷，再叠加噪声、岩石纹理、bump、AO、软阴影、天空云层和雾。知识库中它适合作为“路径驱动地形飞行”“峡谷 SDF 构造”“三平面纹理地形材质”的学习样本。

## 视觉理解

本地缩略图是干燥岩石峡谷飞行镜头：两侧陡峭岩壁、谷底少量绿色植被、远处雾化山体和浅色天空。它应主要归入 terrain fly-through、canyon/gorge、procedural terrain，而不是抽象图案。

原始标签包括：noise, terrain, clouds, flythrough, canyon, gorge。

原始描述线索说明这是一个 simple canyon/gorge fly-through。作者注释也直说几何很基础：渲染一个平面，切出方形/圆形混合管道，让它沿相机路径弯曲，再加入噪声层。

## 代码理解与教学拆解

### Pass 与数据流

代码结构为 single image pass，复杂度为 medium。核心是一个沿 `path(z)` 扭曲的峡谷 SDF/height-like map，配合 triplanar texture、bump、软阴影、AO、远景云层和雾。

主要技术归类应收敛为：terrain raymarching、canyon tunnel carving、procedural noise terrain、camera path fly-through、triplanar texture mapping、texture bump mapping、soft shadow/AO、fake cloud layers、distance fog。

- GLSL 行数：662
- GLSL 字节数：25381
- 主要函数名：`calcAO`, `cloudLayers`, `doColor`, `fmap`, `getNormal`, `getObjectColor`, `getSky`, `hash21`, `hash31`, `hash33`, `mainImage`, `map`, `n2D`, `n3D`, `path`, `r2`, `smax`, `smin`, `softShadow`, `terrain`, `tex3D`, `texBump`, `trace`, `tri`

- bufferReads: 0
- textureSamples: 0
- loops: 5
- noiseMentions: 21
- raymarchMentions: 0
- sdfMentions: 14
- lightingMentions: 16
- derivativeMentions: 3

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/3871e838723dd6b166e490664eead8ec60aedd6b8d95bc8e2fe3f882f0fd90f0.jpg | 0:4dfGRr |

核心链路：

- `path(z)` 定义随时间前进的峡谷中心线，`mainImage` 同步把 camera、look-at 和 light 都沿同一路径移动，形成连续 fly-through。
- `terrain` 用 5 层 2D smooth noise 叠加岩石起伏，`map` 先把 `p.xy` 减去 `path(p.z)`，再用圆形/方形混合截面从平面中切出峡谷，最后加噪声变成岩壁。
- `trace` 做 160 步距离场步进，命中后 `getNormal` 用四面体采样估计法线。
- `tex3D` 和 `texBump` 对单张岩石纹理做三平面映射和法线扰动，让峡谷壁有真实纹理方向感。
- `doColor` 组合软阴影、AO、点光源衰减、diffuse/specular、坡度驱动的绿色植被混色。
- `getSky` 和 `cloudLayers` 提供远景天空/稀薄云，最后用距离雾和 vignette 把场景压成峡谷飞行镜头。

数据流的核心顺序是：相机位置随时间沿 z 前进；`ro/lk/lp` 都加上 `path(z)`；射线方向再根据当前路径段做少量旋转；`trace()` 用同一个 `map()` 找峡谷岩壁；命中后做三平面纹理、bump、AO/soft shadow；未命中或远处混入天空云和雾。

### 核心函数与带注释代码

`path(z)` 是这篇的入口。先把它改成 `vec2(0)` 可以看到一条直峡谷；恢复正弦路径后，世界空间和相机同步弯曲，才形成稳定 fly-through。

```glsl
vec2 path(in float z)
{
    // return vec2(0);                    // 教学调试：直峡谷
    return vec2(sin(z * .075) * 8.0,
                cos(z * .1) * .75);       // 弯曲峡谷中心线
}
```

`map()` 先算基础岩石起伏 `terrain(p.xz)`，再把采样点横截面减去 `path(p.z)`，相当于进入沿路径前进的局部峡谷坐标。`ca` 是被拉伸和下移后的截面，`mix(length(ca), max(ca.x, ca.y), .25)` 在圆形管道和方形管道之间混合；`smax()` 把这个管道从平面中平滑切出。

```glsl
float map(vec3 p)
{
    float trSf = terrain(p.xz);           // 岩壁噪声起伏
    p.xy -= path(p.z);                    // 进入路径局部空间

    vec2 ca = abs(p.xy * vec2(1, .7) + vec2(0, -2.75));
    float tube = 6.0 - mix(length(ca), max(ca.x, ca.y), .25);
    float plane = p.y - 1.75;
    return smax(tube, plane, 2.0) + (.5 - trSf) * 4.0;
}
```

`trace()` 是普通 sphere tracing，但步长乘 `0.7` 保守推进，命中阈值随距离放宽。峡谷里的陡峭岩壁和 bump 纹理会放大误差，保守步进比追求极少步数更稳定。

```glsl
float trace(vec3 ro, vec3 rd)
{
    float t = 0.0;
    for (int i = 0; i < 160; i++) {
        float d = map(ro + rd * t);
        if (abs(d) < .001 * (t * .025 + 1.0) || t > FAR) break;
        t += d * .7;
    }
    return min(t, FAR);
}
```

`mainImage()` 用同一条路径同步相机、look-at 和光源。后面的 `rd.xy/rd.yz` 旋转不是几何必须条件，而是为了让镜头随路径轻微摆动，增强飞行感；如果只移动相机不对 `map()` 做路径空间变换，画面会变成相机横穿普通地形。

```glsl
vec3 ro = vec3(0, 0, iTime * 5.0);
vec3 lk = ro + vec3(0, -.04, .25);
vec3 lp = ro + vec3(8, FAR * .26, FAR * .52) * 3.0;

ro.xy += path(ro.z);
lk.xy += path(lk.z);
lp.xy += path(lp.z);

vec2 sw = path(lk.z);
rd.xy *= r2(-sw.x / 24.0);
rd.yz *= r2(-sw.y / 16.0);
```

命中后的材质依赖三平面岩石纹理。`tex3D()` 用法线绝对值作为 x/y/z 三个投影面的权重，`texBump()` 再用纹理灰度差扰动法线；这让近乎垂直的峡谷岩壁不会出现普通 UV 拉伸。

```glsl
vec3 tex3D(sampler2D t, in vec3 p, in vec3 n)
{
    n = max(abs(n), 0.001);
    n /= dot(n, vec3(1));
    vec3 tx = texture(t, p.yz).xyz;
    vec3 ty = texture(t, p.zx).xyz;
    vec3 tz = texture(t, p.xy).xyz;
    return tx * tx * n.x + ty * ty * n.y + tz * tz * n.z;
}
```

### 教学拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景。辅助关联：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、云、雾、烟与体积积分。难度 4，定位：核心样本。

学习说明：

Dry Rocky Gorge 是一个单 pass 的峡谷飞行 terrain shader。它用一条二维路径控制相机和峡谷中心线，把平面切成沿路径弯曲的峡谷，再叠加噪声、岩石纹理、bump、AO、软阴影、天空云层和雾。知识库中它适合作为“路径驱动地形飞行”“峡谷 SDF 构造”“三平面纹理地形材质”的学习样本。

学习要点：
- 用同一个 path(z) 同时驱动地形弯曲和相机前进，可以快速得到稳定的 fly-through 体验。
- 峡谷可由“平面 - 管道截面 + 噪声”构造，不需要复杂高度图或 mesh；核心是路径空间中的截面切割。
- 三平面贴图适合陡峭岩壁，能避免普通 UV 在垂直面上拉伸。
- 坡度/法线 `n.y` 可作为植被、岩石和砂色材质的混合权重。
- 远景云层和雾主要服务空间深度，作者也说明光照和云有 hack，不应当作物理地形渲染。

练习方向：
- 先让 `path(z)=0`，实现一条直峡谷：从平面中切出圆形/方形混合管道截面，再叠少量噪声得到岩壁起伏。直峡谷能把截面公式看清楚，避免一开始被弯曲路径、相机飞行和雾效干扰。
- 恢复 `path(z)`，让峡谷中心线、相机位置、look-at 和光源共享同一条路径；练习时故意只移动相机、不弯曲地形，对比空间错位感。路径函数同时塑造世界和镜头，只有二者同步，飞行穿越才不会像相机在普通地形上横移。
- 把 5 层地形噪声和截面切割分开调试，分别输出基础截面、噪声高度和最终 `map`，确认峡谷几何不是普通高度场。它更像沿路径的峡谷管道被噪声侵蚀，而不是单值地形高度图；这个分类差异会影响后续学习路径。
- 加三平面岩石纹理和 `texBump`，专门测试陡峭岩壁、谷底和转弯处是否拉伸；纹理缺失时先用程序条纹替代，保持坐标逻辑可见。三平面贴图适合陡峭岩壁，因为普通 UV 在垂直面会严重拉伸。
- 用 `n.y`、高度和噪声输出坡度材质 mask，分别显示岩石、砂地、植被或暗部权重。峡谷材质不是单张贴图覆盖，而是由形体坡度和三平面纹理共同决定。
- 加 AO、soft shadow、坡度植被、远景云和距离雾，完成 fly-through 镜头；这些画面包装应放在形体稳定之后，避免用雾遮盖路径构造问题。光照和云层有明显 hack 属性，学习重点仍是路径驱动地形和峡谷 SDF 组织。
- 做路径参数对照：直线峡谷、宽缓 S 弯、急转峡谷和窄谷飞行四版，记录相机提前看向、光源位置和雾强度需要怎样配合。路径驱动场景的镜头设计和几何设计是同一个系统。
- 文档中标注纹理依赖和许可不明边界。它适合作为路径空间地形、飞行镜头和三平面岩壁材质案例，不适合作为开放世界地形、真实侵蚀或完整云层光照范例。

前端展示建议：详情页做“路径空间地形”工作台，左侧最终 fly-through 帧，右侧显示 path、截面和材质堆栈；拖动时间时同步显示相机/峡谷/光源三者如何沿同一路径移动。调试图包括基础截面、terrain 噪声、最终 map、trace 步数、法线、三平面纹理权重、texBump、坡度材质 mask、AO/softshadow、远景云和雾因子；可交互参数包括路径幅度、峡谷宽度、截面圆/方混合、噪声层数、三平面纹理缩放、bump 强度、雾密度、云层强度和相机速度。

## 其他信息

### 可复用技巧

- 用同一个 `path(z)` 同时驱动地形弯曲和相机前进，可以快速得到稳定的 fly-through 体验。
- 峡谷可由“平面 - 管道截面 + 噪声”构造，不需要复杂高度图或 mesh。
- 三平面贴图适合陡峭岩壁，能避免普通 UV 在垂直面上拉伸。
- 坡度/法线 `n.y` 可作为植被、雪、岩石材质混合权重，成本低且直观。
- 远景云层和雾可以很简化；对峡谷题材来说，空间深度通常比物理准确性更重要。

### 局限

- 作者注释明确说光照和云层有不少 fudged/hacky 部分，不应当作物理地形渲染参考。
- 单张岩石纹理对最终观感影响很大，本地资源缺失或替换会明显改变画面。
- 几何主要是沿路径的峡谷管道，适合飞行镜头，不适合直接扩展成可自由探索的大地形。

### 二次复查记录

### 学习定位

这个条目应放在“路径驱动地形飞行”和“峡谷/管道型地形 SDF”交叉位置。它比单纯高度场沙漠更接近可穿行场景：相机、光源和峡谷中心线都绑定到同一个 `path(z)`，学习者能直接看到“路径函数既控制镜头，又控制世界空间变形”的组织方式。

### 源码确认

源码注释和实现都强调几何很基础：`map` 先取 2D 噪声地形，再把 `p.xy` 减去 `path(p.z)`，用圆形和方形截面混合出一条被切开的峡谷管道。`trace` 做 160 步 sphere tracing，命中后通过 `tex3D`/`texBump` 使用三平面岩石贴图，`softShadow`、`calcAO`、`getSky` 和 `cloudLayers` 负责把简单几何包装成完整峡谷镜头。

### 和相邻案例的区别

它和 `desert` 的差异在于：`desert` 是连续高度场，射线只需寻找地表高度；本条目是沿路径挖出的半封闭峡谷，岩壁可以近似垂直，三平面贴图也更关键。它和复杂体积云/地形案例的差异在于：云层只是远景气氛，核心教学对象仍是路径扭曲后的地形 SDF。

### 学习建议

阅读时先临时让 `path(z)` 返回零，观察直峡谷；再恢复路径，理解相机同步移动的必要性。练习可以拆成三步：先实现峡谷截面，再加入 5 层 `terrain` 噪声，最后补三平面材质和雾。这样能把“形体构造”和“画面质感”分开学。

### 质量审计记录

审计结论：这是路径驱动的干燥岩石峡谷 fly-through 案例，源码没有明确统一许可证且依赖岩石纹理。它应放在 natural.terrain-landscape / path-driven canyon 节点，而不是普通高度场或抽象图案。

教学拆解应以 `path(z)` 为中心：相机、look-at、光源和峡谷中心线共享同一路径；`map` 先把 `p.xy` 减去 `path(p.z)`，再用圆形/方形混合截面从平面中切出峡谷，并叠加多层噪声；命中后 `tex3D/texBump` 用三平面岩石贴图处理陡峭岩壁，`doColor` 再加 AO、软阴影、坡度植被、远景云和雾。路径函数同时塑造世界和镜头，是核心组织方式。

质量边界：作者也说明光照和云层偏 hack，几何更像沿路径的峡谷管道，不适合直接当开放世界地形。手册中应建议先让 `path(z)=0` 观察直峡谷，再恢复路径理解空间变形。
