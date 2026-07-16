# Path Tracing (Disney BSDF)

```yaml
id: Dtl3WS
name: Path Tracing (Disney BSDF)
author: XT95
source_url: https://www.shadertoy.com/view/Dtl3WS
local_folder: assets/love-top-1000/000147-Dtl3WS-Path_Tracing_Disney_BSDF_
thumbnail: assets/love-top-1000/000147-Dtl3WS-Path_Tracing_Disney_BSDF_/thumbnail.jpg
render_sample: artifacts/render-samples/Dtl3WS-Path_Tracing_Disney_BSDF_.png
deep_status: reviewed_visual_and_code_path_tracing_visual_only
```

## 简介

Disney BSDF 茶具 path tracing shader。它用 SDF 建模茶壶、玻璃杯、茶水和面光，在 Buffer A 中按 diffuse/specular/refraction lobe 采样 Disney 风格 BSDF，Buffer B 做帧累积和相机状态，Image pass 做 ACES 输出。

## 视觉理解

本地截图是室内茶具 path tracing 场景：木纹桌面上有白色茶壶、透明玻璃茶杯和深色茶水，右上角有明亮矩形面光，桌面上可以看到噪声尚未完全收敛的采样颗粒。玻璃杯边缘、茶水吸收、白瓷茶壶高光和木纹 bump 都可读，说明本地 renderer 已能跑出主要视觉；但由于依赖 keyboard/cubemap/buffer 反馈，当前仍标为 visual-only。

原始描述 Tea time!，源码注释说明这是为清晰度而写的 Disney BSDF path tracer，包含 diffuse、specular 和 transmittance 三部分。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::固定反弹随机路径积分与吞吐量更新
引用 公共逻辑::随机积分的跨帧累积与历史有效性
引用 公共逻辑::多叶BSDF采样与混合PDF通量更新

输入
    当前像素：二维位置，像素空间，单位=像素
    屏幕尺寸：二维尺寸，单位=像素
    当前帧号：整数状态，当前帧
    鼠标与键盘：相机交互输入；W/S/Space 与拖动可刷新累计
    木纹纹理：二维采样器，linear/repeat，Buffer A iChannel2；地面底色、粗糙度与三向凹凸来源
    环境立方图：方向采样器，linear/clamp，Buffer A iChannel3；逃逸路径的环境辐射
    相机与历史均值：上一帧 Buffer B，iChannel0；首行 9 个槽保存相机状态，其余像素保存线性运行均值

输出
    最终颜色：RGBA，近似显示空间

核心数据
    世界射线：记录，起点=三维位置<世界空间>，方向=单位方向<世界空间>
    材质：记录，albedo/emissive=线性RGB，metallic/roughness/specTrans=标量，ior=折射率，absorption=每世界单位吸收系数近似
    介质状态：当前路径状态，isRefracted=是否在介质内，hasBeenRefracted=本次采样前是否在介质内，lastIOR=源码记录的上一折射率
    BSDF样本：记录，rgb=BSDF * abs(dot(n,l))，a=叶片选择概率 * 方向 PDF
    路径通量：线性 RGB Monte Carlo 权重，当前路径状态，源码名 abso
    首命中深度：近似世界距离；大于 1000 时写 -1，恰好等于 1000 的逃逸仍写 1000，供未启用的重投影分支预留

Pass/模块依赖
    Common 共享随机数、相机状态、GGX/Disney、SDF 茶具场景与纹理工具，不独立输出
    Buffer A 当前帧读取上一帧 Buffer B iChannel0 的相机状态、木纹 iChannel2、环境 iChannel3，写单路径 RGB 与首深度
    Buffer B 当前帧 iChannel1 读取当前 Buffer A，iChannel0 读取上一帧自身，iChannel2 读取键盘，并写当前均值与相机状态
    Image 当前帧读取当前 Buffer B iChannel0；默认 MODE=1，MODE=2 重投影代码未编译

顶层流程
    相机状态 = f读取上一帧轨道相机状态(相机与历史均值)
    如果 当前帧号 == 0：相机状态 = f初始化轨道相机状态()
    随机状态 = f由像素和帧号初始化随机数(当前像素, 当前帧号)
    世界射线 = f生成抖动世界射线(当前像素, 屏幕尺寸, 相机状态)
    [1] 对焦距离 = f沿SDF追踪命中(相机状态.位置, 相机前向, 最近=0.01, 最远=100, 最多步数=256, 阈值=0.001)
    世界射线 = f由对焦距离采样薄透镜射线(世界射线, 对焦距离, 光圈半径=0.015)
    累计辐射 = 线性 RGB(0)
    路径通量 = 线性 RGB(1)
    介质状态 = f初始化介质状态(isRefracted=false, hasBeenRefracted=false, lastIOR=1)
    首命中深度 = 0
    对 反弹编号 从 0 到 7：
        [2] 命中距离 = f沿SDF追踪命中(世界射线, 最近=0.01, 最远=1000, 最多步数=256, 阈值=0.001)
        如果 反弹编号 == 0：首命中深度 = 命中距离
        如果 命中距离 >= 1000：
            累计辐射 += pow(texture(环境立方图, 世界射线.方向).rgb, 2.2) * 路径通量
            结束反弹循环
        命中点 = 世界射线.起点 + 世界射线.方向 * 命中距离
        表面法线 = f由四次场查询估计法线(命中点)
        如果 介质状态.isRefracted：表面法线 = -表面法线
        材质 = f按茶壶杯体茶水盒灯或地面取得材质(命中点, 表面法线, 木纹纹理)
        累计辐射 += 材质.emissive * 路径通量
        [3] 下一方向, BSDF样本, 介质状态 = f采样Disney漫反射镜面折射三叶(-世界射线.方向, 表面法线, 材质, 介质状态)
        如果 BSDF样本.a > 0：路径通量 *= BSDF样本.rgb / BSDF样本.a
        [4] 如果 介质状态.hasBeenRefracted：
            路径通量 *= exp(-命中距离 * (1 - 材质.albedo) * 材质.absorption)
        世界射线 = f按介质内外偏移后续射线(命中点, 下一方向, 表面法线, 介质状态, 偏移=0.01)
        存活概率 = max(路径通量.r, 路径通量.g, 路径通量.b)；源码未钳到 0..1
        如果 随机数(0..1) > 存活概率：结束反弹循环
        路径通量 /= 存活概率
    当前 Buffer A = RGBA(min(累计辐射, 10), 首命中深度 > 1000 ? -1 : 首命中深度)
    当前原始样本 = texture(当前 Buffer A, 当前像素 / 屏幕尺寸)
    上一均值与状态 = f读取上一帧均值和相机状态(当前像素, 相机与历史均值)
    新相机状态, 需要刷新 = f由鼠标键盘更新轨道相机(上一均值与状态)
    [5] 如果 需要刷新：
        当前均值 = 当前原始样本
        新相机状态.刷新帧 = 当前帧号
    否则：
        当前样本权重 = 1 / (当前帧号 - 新相机状态.刷新帧 + 1)
        当前均值 = 线性混合(上一均值与状态.颜色, 当前原始样本, 当前样本权重)
    如果 当前像素位于首行：当前均值 = f覆写九个相机状态槽(当前均值, 新相机状态)
    当前 Buffer B = 当前均值
    [6] 最终颜色 = pow(f添加暗角(f执行近似ACES(1.2 * 当前 Buffer B.rgb)), 1 / 2.2)
```

### 逻辑梳理

一句话心智模型：先用 SDF 茶具场景和薄透镜相机发射路径，再在漫反射、镜面和折射三叶 BSDF 中推进通量，最后跨帧平均出透明茶水与杯体。

1. **从历史状态建立薄透镜射线。** Buffer A 读取上一帧 Buffer B 首行的相机数据，生成抖动世界射线；它额外沿相机前向执行一次最多 256 步的 SDF 追踪取得焦距，再移动镜头起点。这个对焦结果只控制景深，不是路径首命中深度。
2. **追踪茶具场景命中。** 每条路径最多 8 段，每段最多 256 步；命中点通过重算距离并用浮点相等判断茶壶、杯体、茶水、盒灯或地面，地面还读取木纹并做三向凹凸。步数耗尽没有失败标志，浮点相等也可能误分材质，这两项都直接继承源码风险。
3. **抽样 Disney 三叶 BSDF。** 材质的金属度、透射率和 Fresnel 亮度生成漫反射、GGX 镜面反射、GGX 微表面折射的选择概率；选中叶片后输出方向、BSDF 值和“选择概率乘方向 PDF”，供下一步更新路径。场景没有显式盒灯采样、光源 PDF 或 MIS，小发光盒只能被随机命中。
4. **维护通量与透明介质。** 路径以 `BSDF*|n·l|/pdf` 更新通量，介质内段再按传播距离做 Beer 吸收，并用最大通量分量执行俄罗斯轮盘赌；该存活值没有钳到 1，超过 1 时路径必定存活却仍会除以该值。逃逸路径采样环境立方图；若用完第八段仍未逃逸，则不补环境贡献。源码的出口 `eta` 会因 `lastIOR` 更新时机变成 1，`refract()` 零向量没有全反射回退，零 PDF 也不会终止路径，因此透明传输只是带已知缺陷的近似。
5. **运行平均并携带相机状态。** Buffer B 消费当前 Buffer A 单样本、上一帧均值和键盘，默认 MODE 1 从最近刷新帧开始做算术运行平均；鼠标、W/S、Space 触发刷新，首行 9 个像素被状态覆盖。未编译的 MODE 2 虽读取首深度做重投影，但含 `oldTa` 自赋值缺陷。
6. **把线性均值送到屏幕。** Image 只读取当前 Buffer B，执行曝光系数、Narkowicz 近似 ACES、暗角和 gamma；这些非线性结果不回写积分。Buffer A 已把单样本 RGB 截到 10，所以 firefly 被压制的同时也给最终均值引入偏差。

### 关键算法

**1. 自动对焦和路径追踪共用同一个 SDF marcher。** `trace()` 先调用 1 次 `map(ro)` 确定距离符号，再最多循环 256 次，以 `t>far` 或 `abs(d)<0.001` 停止；预算耗尽时直接返回当前 `t`，没有单独命中布尔值。每像素固定 1 次对焦追踪，路径最多再追踪 8 次，所以最多 9 次 `trace()`。每次最坏 257 次 `map()`，每个有效命中还由 `normal()` 调 4 次、`getMaterial()` 调 1 次 `map()`；八段都命中时总上界是 `9*257+8*5=2353` 次场函数。它接入[SDF光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)，但这里场函数以起点符号翻转支持薄壳内部，且耗尽预算可能把非命中位置继续当表面。

**2. SDF 命中记录没有材质 id，而是用浮点距离相等重新判类。** `getMaterial()` 先求 `d=map(p)`，再依次比较 `d==bowl(p)`、`d==teapot2(p)`、`d==tea(p)`、`d==boxLight(p)`；否则当作地面。该写法依赖命中点数值与同一函数重算完全一致，平滑并集或浮点扰动可能误分类。地面先采 1 次纹理作为 albedo，再由 `bumpMapping()` 调 4 次 `tex3D()`、每次三向采样 3 次，总计一次地面材质查询最多 13 次 `iChannel2` 纹理读取。输入纹理经 `pow(rgb,2.2)` 近似转到线性空间，粗糙度取亮度；环境 cubemap 也以 `pow(...,2.2)` 解码。

**3. 三叶 BSDF 是本例真正的 PBR 核心。** 本例把[多叶 BSDF 采样与混合 PDF 通量更新](../公共逻辑/多叶BSDF采样与混合PDF通量更新.md)扩展到透射。漫反射使用 Disney diffuse：`FD90=0.5+2*roughness*LoH^2`，两侧 Schlick 因子修正掠射反照率。镜面反射采用 GTR2/GGX 的 NDF `D_GTR`、Smith 几何项和 Schlick Fresnel，`F0=mix(0.04,albedo,metallic)` 让金属把底色带入镜面；折射叶使用 GGX 微表面法线、Jacobian 和 `(1-F)`。方向来自 `SampleGGXVNDF()` 或余弦半球，`bsdf.a` 保存“叶片选择概率 × 该叶 PDF”，路径以 `BSDF*|n·l|/pdf` 更新。源码仅包含 diffuse、specular reflection、specular refraction，没有 clearcoat、sheen、subsurface、anisotropy，也没有 IBL 预过滤或 BRDF LUT，因此是 Disney 风格 BSDF 子集，不是完整 Principled 材质。

叶片权重为 `diffW=(1-metallic)(1-specTrans)`、`reflectW=luma(F)`、`refractW=(1-metallic)*specTrans*(1-dielF)`，归一化后作 CDF。这里没有显式光源采样、light PDF 或 MIS；盒灯只能被随机路径命中，所以小发光体噪声较高。反射 PDF 使用 `GGXVNDFPdf`，折射 PDF 在 `evalDisneySpecularRefraction()` 中计算；roughness 先平方，再进入 NDF/几何项，参数接近 0 时高光极尖、收敛更慢。

**4. 介质状态、Beer 吸收与俄罗斯轮盘赌决定长路径。** 本例扩展[固定反弹随机路径积分与吞吐量更新](../公共逻辑/固定反弹随机路径积分与吞吐量更新.md)：`State` 记录 `isRefracted/hasBeenRefracted/lastIOR`，法线在介质内翻转，传播段以 `exp(-t*(1-albedo)*absorption)` 衰减。随后以 `q=max(abso)` 存活，存活路径除以 `q` 保持期望。实现边界是折射分支直接令 `lastIOR=mat.ior`；从同一材质出射时计算的 `eta=lastIOR/mat.ior` 会成为 1，之后才重置为空气，出口折射并未严格使用 `n_material/n_air`。`refract()` 返回零向量时也没有显式全反射回退；若 BSDF 因非法半球返回 alpha 0，通量不更新但路径仍使用已写出的方向继续。

**5. 默认历史是运行平均，不是样本和。** Buffer B 当前样本来自当前 Buffer A，历史来自上一帧自身；`w=1/(iFrame-refreshTime+1)` 后执行 `old*(1-w)+new*w`，接入[随机积分的跨帧累积与历史有效性](../公共逻辑/随机积分的跨帧累积与历史有效性.md)。鼠标、W/S、空格会刷新，首帧初始化。首行既保存图像均值又覆写 9 个状态槽，因此这些像素不是渲染结果。`MODE=2` 的重投影代码当前未编译；其中还有 `data.oldTa=data.oldTa`，即使启用也不会更新上一目标点，需先修正才能把它当可靠 TAA。

**6. 显示阶段不是物理 ACES。** `ACES()` 是常见的 Narkowicz 有理式近似，之后乘暗角并做 gamma；没有曝光估计、色域转换或真正 ACES RRT/ODT。Buffer A 把单样本 RGB 截到 10，属于抑制 firefly 的有偏裁剪。Image 每像素只采 Buffer B 一次，所有 roughness、metallic、Fresnel 与透射差异都已在路径阶段形成。

### 难点效果怎样形成

茶具材质差异由“SDF 薄壳几何 + 材质叶片概率 + GGX VNDF 方向 + 环境/盒灯终端”共同形成。茶壶是低粗糙度不透明介电反射，杯体用 `specTrans=1`，茶水同时有 IOR 和强 Beer 吸收，地面则把纹理亮度变成 roughness 并用三向差分扰动法线。把地面 `metallic` 从 1 改成 0，木纹形状与凹凸仍在，但镜面 F0 不再带底色，反射会从有色金属变成介电高光加漫反射。

透明层最难之处不是 `refract()` 本身，而是界面法线、介质状态、PDF 和段长吸收必须落在同一条路径。关闭 `specTrans` 后杯和茶仍保留 SDF 轮廓与表面镜面，但穿透背景、内部层叠和厚度着色消失；只把 `absorption` 设为 0，折射与界面 Fresnel 保留，茶水却会像无色、无厚度衰减的透明体。

稳定画面由跨帧均值承担。关闭 Buffer B 的上一帧混合后，完整 BSDF、景深和 tone mapping 都仍工作，但每帧每像素只有一条路径，盒灯与低粗糙度反射会强烈闪烁。删除 Image 的 gamma 只会让显示整体偏暗，不会改变噪声分布或材质路径，说明显示变换与线性积分是两层不同问题。

## 其他信息

### 可复用技巧

- 把 BSDF 公式、SDF 场景、pathtrace loop、累积 buffer 和 tonemapping 分 pass/模块管理，复杂度会低很多。
- 透明材质需要维护 refracted state 和 last IOR，否则玻璃/液体内外切换很容易错。
- 用 first depth 写进 alpha，可为 temporal reprojection 或深度 rejection 留接口。
- path tracer 场景适合先做小 SDF 物体，茶壶/茶杯比大场景更容易观察材质差异。
- 自动截图要给累积 buffer 足够时间，否则会保留明显 Monte Carlo 噪声。

### 局限

- 本地源码没有明显许可声明，复用前需要回到原始页面确认授权。
- 当前 viewer 只做 visual-only 验证：cubemap、keyboard、mouse 和累积交互路径没有完整人工操作测试。
- 源码注释说明 BSDF 目前只覆盖 diffuse、specular 和 transmittance，不是完整 Disney principled model。
- 多 pass 累积依赖帧历史，相机或输入变化后需要刷新，否则会混入旧样本。

### 历史代码阅读

### Pass 与数据流

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer01.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 2:texture /media/a/1f7dca9c22f324751f2a5a59c9b181dfe3b5564a04b724c657732d0bf09c99db.jpg<br>3:cubemap /media/a/585f9546c092f53ded45332b343144396c0b2d70d9965f585ebc172080d8aa58.jpg<br>0:buffer /media/previz/buffer01.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 2:keyboard /presets/tex00.jpg<br>1:buffer /media/previz/buffer00.png<br>0:buffer /media/previz/buffer01.png | 0:XsXGR8 |

这篇是 `Path Tracing (Disney BRDF)` 的标准扩展：BRDF 篇只处理 diffuse 和 specular reflection，本篇加入 specular refraction、transmission 权重、IOR、inside/outside state 和 Beer absorption。学习时不要把它当作普通茶具 SDF 场景，茶壶/玻璃杯/茶水只是为了让透明 BSDF 路径可观察。

数据流按四层读：

1. `Common` 提供随机数、采样基、Fresnel、Schlick、GTR/GGX、Smith geometry、GGX VNDF、tri-planar bump、相机状态 IO，以及 `teapot2()`、`bowl()`、`tea()`、`boxLight()`、地面的 SDF。
2. `Buffer A` 读取木纹 texture、环境 cubemap 和 Buffer B 的相机状态，生成带景深的 raw path traced frame；alpha 写 first depth，供 Buffer B 的 reprojection/depth rejection 使用。
3. `Buffer B` 读取 Buffer A raw frame、自身历史和 keyboard。默认 `MODE 1` 做 progressive running average；`MODE 2` 保留 temporal reprojection、深度 rejection 和 YCoCg color clipping。
4. `Image` 从 Buffer B 读累积颜色，执行 `ACES(col*1.2)`、vignetting 和 gamma。

通道职责要分清：Buffer A 的 `iChannel2` 是桌面木纹，`iChannel3` 是环境 cubemap，`iChannel0` 是 Buffer B 状态；Buffer B 的 `iChannel1` 是 Buffer A raw frame，`iChannel0` 是自身历史，`iChannel2` 是键盘。调试顺序应是 raw pathtrace、BSDF state、Buffer B average、Image tonemap。

### 核心函数与带注释代码

SDF 场景由茶壶、玻璃杯、茶水、面光和地面组成。`trace()` 在起点 inside/outside 不同的情况下用 `sign(map(ro))` 调整距离前进方向，这对透明物体内部继续追踪很重要。

```glsl
float map(vec3 p) {
    float d = p.y;               // ground
    d = min(d, teapot2(p));      // white teapot
    d = min(d, min(bowl(p), tea(p)));
    d = min(d, boxLight(p));     // emissive area light
    return d;
}

float trace(vec3 ro, vec3 rd, vec2 nf) {
    float t = nf.x;
    float s = sign(map(ro));     // inside 时反向使用距离，避免卡在介质内壁。
    for(int i = 0; i < 256; i++) {
        float d = map(ro + rd * t) * s;
        if(t > nf.y || abs(d) < 0.001) break;
        t += d;
    }
    return t;
}
```

材质结构在 BRDF 篇的 `albedo/metallic/roughness/emissive` 上增加 `specTrans/ior/absorption`。玻璃杯 `ior=1.5`、透明但不吸收；茶水 `ior=1.33`、`absorption=5.`，并用负 albedo 参与源码里的吸收表达；地面读木纹 texture 并做 bump mapping。

```glsl
struct Material {
    vec3 albedo;
    float metallic;
    float roughness;
    vec3 emissive;
    float specTrans;   // 是否走透明/折射 lobe
    float ior;
    float absorption;
};

if (d == bowl(p)) {
    mat.specTrans = 1.;
    mat.absorption = 0.;
    mat.ior = 1.5;
} else if (d == tea(p)) {
    mat.albedo = vec3(0., -1., -2.);
    mat.specTrans = 1.;
    mat.absorption = 5.;
    mat.ior = 1.33;
} else if (d == boxLight(p)) {
    mat.emissive = vec3(3.0);
} else {
    mat.albedo = texture(iChannel2, p.zx).rgb;
    n = bumpMapping(iChannel2, p.zyx, n, 0.01);
    mat.roughness = luma(mat.albedo);
}
```

透明路径的关键状态集中在 `State`。`isRefracted` 表示当前路径是否处在介质内部；`hasBeenRefracted` 保存本次采样前的状态，用于之后判断是否需要介质吸收；`lastIOR` 保存上一介质的折射率，从空气默认 1.0 开始。

```glsl
struct State {
    bool isRefracted;
    bool hasBeenRefracted;
    float lastIOR;
};

State initState() {
    State s;
    s.hasBeenRefracted = false;
    s.isRefracted = false;
    s.lastIOR = 1.;
    return s;
}
```

`sampleDisneyBSDF()` 先沿用 BRDF 篇的 GGX VNDF 采样 microfacet normal，再计算三类 lobe 权重：diffuse、specular reflection、specular refraction。折射权重由 `specTrans` 和介质 Fresnel 的 `(1 - dielF)` 控制，因此玻璃/茶水在掠射角更容易反射，正入射时更容易折射。

```glsl
float dielF = Fresnel(state.lastIOR, mat.ior, abs(VoH), 0., 1.);

float diffW = (1. - mat.metallic) * (1. - mat.specTrans);
float reflectW = luma(F);
float refractW = (1. - mat.metallic) * mat.specTrans * (1. - dielF);
float invW = 1. / (diffW + reflectW + refractW);
diffW *= invW;
reflectW *= invW;
refractW *= invW;
```

diffuse 和 reflection 分支分别对应 BRDF 篇的漫反射和镜面反射。refraction 分支会翻转 `state.isRefracted`，用 `eta = state.lastIOR / mat.ior` 计算折射方向，再把 `lastIOR` 更新为当前材质 IOR。源码没有显式处理 `refract()` 返回零向量的全反射 fallback，教学实现时要把这个作为边界检查点。

```glsl
else { // refraction
    state.isRefracted = !state.isRefracted;
    float eta = state.lastIOR / mat.ior;
    l = refract(-v, h, eta);
    state.lastIOR = mat.ior;

    float NoL = dot(n, l);
    if (NoL <= 0.) return vec4(0.);

    float pdf;
    vec3 spec = evalDisneySpecularRefraction(
        mat, dielF, NoH, NoV, NoL, VoH, LoH, eta, pdf
    );

    bsdf.rgb = spec;
    bsdf.a = refractW * pdf;
}

bsdf.rgb *= abs(dot(n, l)); // 最终统一乘 cos 项
```

`pathtrace()` 最多 8 次 bounce。它在进入/离开介质时翻转法线、更新 ray origin 偏移，命中 cubemap 或面光时累积能量，并用 `bsdf.rgb / bsdf.a` 推进 throughput。介质吸收发生在 `state.hasBeenRefracted` 为真时，相当于沿上一段介质距离做 Beer-style attenuation。

```glsl
State state = initState();
vec3 acc = vec3(0.);
vec3 abso = vec3(1.);

for(int i = 0; i < 8; i++) {
    float t = trace(ro, rd, vec2(0.01, 1000.));
    vec3 p = ro + rd * t;

    if(t >= 1000.) {
        acc += pow(texture(iChannel3, rd).rgb, vec3(2.2)) * abso;
        break;
    }

    vec3 n = normal(p, t);
    if(state.isRefracted) n = -n;
    Material mat = getMaterial(p, n);

    vec4 bsdf = sampleDisneyBSDF(-rd, n, mat, outDir, state);
    acc += mat.emissive * abso;
    if(bsdf.a > 0.) abso *= bsdf.rgb / bsdf.a;

    if(state.hasBeenRefracted) {
        abso *= exp(-t * ((vec3(1.) - mat.albedo) * mat.absorption));
    }

    ro = p;
    rd = outDir;
    if(state.isRefracted) {
        ro += -n * 0.01;
    } else if(state.hasBeenRefracted && !state.isRefracted) {
        ro += -n * 0.01;
        state.lastIOR = 1.;
    } else {
        ro += n * 0.01;
    }
}
```

Buffer A 还加入了 autofocus depth of field：先沿相机 forward 方向 `trace()` 出 focus distance，再在镜头平面随机偏移 `ro`，把 `rd` 指向 focal point。这会增加玻璃高光和面光噪声，调试 BSDF 时可以先关闭。

```glsl
float focusDistance = trace(ro, fw, vec2(0.01, 100.));
vec3 focalPoint = ro + rd * focusDistance;
vec3 go = blurAmount * vec3(normalize(frand2() * 2. - 1.) * sqrt(frand()), 0.0);
ro += go.x * uu + go.y * vv;
rd = normalize(focalPoint - ro);
```

Buffer B 与 BRDF 篇同构：默认 `MODE 1` 做运行平均，W/S、Space 或鼠标交互刷新累积；`MODE 2` 留有 reprojection 分支，使用 alpha 中的 first depth 做 world position 重建和 depth rejection。

```glsl
#define MODE 1

vec4 rawCol = texture(iChannel1, rawUv);
vec4 col = rawCol;
Data data = readData(iChannel0, invRes);

if(!needRefresh) {
    float w = 1. / (float(iFrame) - data.refreshTime + 1.);
    col = lastCol * (1. - w) + col * w;
} else {
    data.refreshTime = float(iFrame);
}

if(fragCoord.y < 1.) {
    col = writeData(col, fragCoord, data);
}
```

Image pass 是最终显示层：

```glsl
vec3 col = texture(iChannel0, uv).rgb;
col = ACES(col * 1.2);
col *= smoothstep(1.8, .5, length(uv * 2. - 1.)) * .5 + .5;
fragColor = vec4(pow(col, vec3(1./2.2)), 1.0);
```

### 教学拆解与改写

案例家族关系：
- 锚点案例：`Path Tracing (Disney BRDF)` 负责 diffuse/specular reflection、GGX VNDF、`brdf.rgb/brdf.a` throughput 和 Buffer A/B/Image 的 raw/accumulated/tonemapped 分层。
- 标准案例：本篇在 BRDF 骨架上加入 specular refraction、`State`、IOR 切换、Beer absorption、texture bump、environment cubemap 和 first-depth reprojection 接口。
- 边界案例：`GLSL smallpt` 有 DIFF/SPEC/REFR 递归分支，但不是 PBR/Disney 材质系统；`Reflect Refract TIR Fresnel RayT` 讲显式折射物理，但没有完整 progressive BSDF path tracer。
- 高阶案例：`Spectral Path Tracer Test` 把透明路径进一步扩展到 wavelength sampling、CIE 转换和波长相关 IOR。

核心学习问题：

1. `specTrans` 如何把一个材质从纯 BRDF 推到 BSDF。
2. `State` 如何记录路径当前是否在介质内部，以及上一段介质的 IOR。
3. 折射分支的 PDF 和 throughput 如何进入同一条 path loop。
4. Beer absorption 需要沿介质内路径距离衰减，而不是在表面简单乘一个颜色。
5. raw frame、累积 frame、reprojection depth 和 tonemap frame 如何分 pass 管理。

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、反射、折射、Fresnel 与玻璃/水/晶体、SDF 基元、布尔组合与 Raymarching。难度 5，定位：参考样本。

学习说明：

Disney BSDF 茶具 path tracing shader。它用 SDF 建模茶壶、玻璃杯、茶水和面光，在 Buffer A 中按 diffuse/specular/refraction lobe 采样 Disney 风格 BSDF，Buffer B 做帧累积和相机状态，Image pass 做 ACES 输出。

学习要点：
- 把 BSDF 公式、SDF 场景、pathtrace loop、累积 buffer 和 tonemapping 分 pass/模块管理，复杂度会低很多。
- 透明材质需要维护 refracted state 和 last IOR，否则玻璃/液体内外切换很容易错。
- 用 first depth 写进 alpha，可为 temporal reprojection 或深度 rejection 留接口。
- path tracer 场景适合先做小 SDF 物体，茶壶/茶杯比大场景更容易观察材质差异。

练习方向：
- 第一阶段只调场景 SDF。渲染茶壶、玻璃杯、茶水、桌面和 box light，用 material id 色检查 `map()` 与 `getMaterial()`，先不要打开复杂 BSDF。
- 第二阶段拆 Disney lobe。 在 `sampleDisneyBSDF()` 中分别实现 diffuse、specular reflection、specular refraction 三个 lobe 的权重、采样方向、pdf 和 throughput。
- 第三阶段验证 lobe 选择概率。输出每条路径选择的 lobe id、pdf、throughput 和 bounce 深度，检查高 roughness、金属、玻璃三类材质的采样是否合理。
- 第四阶段维护透明介质状态。为玻璃杯与茶水维护 `State`：inside/outside、last IOR、absorption，并测试进入玻璃、进入茶水、离开介质的路径。
- 第五阶段搭多 pass 累积。Buffer A 写 raw path traced frame 与 first depth，Buffer B 做 progressive accumulation，并比较默认累积和 temporal reprojection 分支。
- 第六阶段拆输出后期。Image pass 做 ACES、vignette、gamma，同时记录累积帧数不足时玻璃噪声、面光噪声和火点表现。
- 第七阶段写进阶定位。把它接在 smallpt、MIS Cornell Box 之后学习；它是 Disney 风格 BSDF 与透明状态练习，不是完整 Disney principled 生产实现。

前端与 AI 索引展示建议：
- 增加 BSDF-lobe inspector。逐 bounce 显示 diffuse、specular reflection、specular refraction 权重、随机选择、sample direction、pdf、throughput 和贡献。
- 做 transparent-state debugger。展示 glass/tea 的 inside-outside 状态、last IOR、enter/exit event、Beer absorption、surface normal flip 和折射失败/全反射分支。
- 建 SDF-tea-scene material atlas。按 teapot、glass cup、tea volume、wood table、box light、environment cubemap 输出 material id、roughness、IOR、albedo、emission 和 bump 来源。
- 做 accumulation-quality lab。对比 Buffer A raw、Buffer B progressive average、temporal reprojection branch、first-depth alpha、reset condition、1/16/128/512 帧噪声和 Image ACES 输出。
- 前端展示建议：提供 Common/BufferA/BufferB/Image pass split、BSDF lobe probability chart、per-bounce path table、transparent medium state overlay、accumulation frame counter、reset/reprojection controls、cubemap/texture/keyboard badges 和“Disney 风格 BSDF 教学实现非完整 principled renderer”提示。

### 二次复查记录

- 复查日期：2026-07-03
- 入库理由：高优先级，原因包括复杂技术、交互审计、多 pass 反馈和预览能力缺口；需要把 Disney BSDF 采样、透明介质状态和累积 buffer 单独固化为知识点。
- Pass / 状态结构：Common 保存 teapot/bowl/tea/box light SDF、采样和材质工具。Buffer A 读取木纹 texture、cubemap 和历史 buffer，执行 raw path tracing 并写 first depth。Buffer B 读取 keyboard、raw frame 和自身历史，`MODE 1` 做累积，保留 `MODE 2` temporal reprojection；Image 做 ACES、vignette 和 gamma。
- 核心算法：`sampleDisneyBSDF()` 在 diffuse、specular reflection、specular refraction lobe 间采样，反射/折射用 GGX VNDF；`State` 记录 refraction 内外、IOR 和吸收，`pathtrace()` 最多 8 bounce，命中 area light 或 cubemap 环境时累积能量。W/S 控制缩放，space 或相机变化会刷新累积。
- 资源判断：没有模型、视频、musicstream、sound 或 volume；依赖 texture、cubemap、keyboard 和反馈 buffer。场景几何全部来自 SDF。
- 预览边界：静态截图仍有 Monte Carlo 噪声，不能代表高样本收敛结果；keyboard 交互、相机变化后的 reset 和 temporal reprojection 分支未被前端自动覆盖。
- 知识库用途：适合作为“Disney BSDF lobe sampling”“SDF 茶具 path tracer”“透明介质状态/Beer 吸收”“累积 buffer 与深度 rejection”的路径追踪教学案例。

### 质量审计记录

审计结论：这是 SDF 茶具场景中的 Disney 风格 BSDF 路径追踪与多 pass 累积案例，源码没有明确统一许可证。它应作为 path tracing 材质体系的高级样本，重点不是茶具造型，而是 lobe sampling、透明介质状态和累积 buffer 组织。

教学拆解应按 pass 与函数分层：Common 放 SDF、材质和 BSDF 工具，Buffer A 执行 raw path tracing 并写 first depth，Buffer B 做累积/重投影状态，Image 做 ACES 输出。`sampleDisneyBSDF` 需要拆成 diffuse、specular reflection、specular refraction 的权重、采样方向、pdf 和 throughput；`State` 则讲 refraction 内外、IOR 与 Beer 吸收。

质量边界：当前只是 visual-only 静态复查，keyboard/mouse/cubemap/累积重置没有完整交互覆盖；BSDF 也不是完整 Disney principled。手册中应把它与 smallpt、MIS Cornell Box、progressive path tracing 串成进阶路径。
