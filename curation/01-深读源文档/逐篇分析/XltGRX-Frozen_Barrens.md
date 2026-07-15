# Frozen Barrens

```yaml
id: XltGRX
name: Frozen Barrens
author: knarkowicz
source_url: https://www.shadertoy.com/view/XltGRX
local_folder: assets/love-top-1000/000230-XltGRX-Frozen_Barrens
render_sample: artifacts/render-samples/XltGRX-Frozen_Barrens.png
deep_status: reviewed_visual_and_code
```

## 简介

一个多 pass 科幻冰原 shader。它用高度场生成雪地，用重复 SDF 冰板构成外星荒原结构，再结合 PBR 反射折射、体积雾、星空天体和 bloom 后期渲染出寒冷的异星地表。

## 视觉理解

截图是寒冷外星荒原：前景有巨大的蓝色冰板/晶体，地面覆雪并带有风蚀纹理，天空里有一颗巨大的黄褐色天体和雾状星尘。画面像 No Man's Sky 式的科幻冰原探索场景。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::多频信号叠加
引用 公共逻辑::无UV表面的三向纹理投影与差分凹凸
引用 公共逻辑::SDF光线步进与几何缓冲

函数 f场景距离(世界点):
    地形高度 = 三组三角函数(世界点.xz)
    地形高度 += 0.5 * f采样LOD(iChannel0, 世界点.xz / 32)
    地形高度 += 1.0 * f采样LOD(iChannel0, 世界点.xz / 64)
    地形距离 = 世界点.y - 地形高度
    [1] 将世界点分别按 200、150、30、70 周期归域，构造多组旋转圆角盒
    返回 f平滑并集(地形距离, 周期冰柱与拱架距离)

函数 f主场景BufferA(像素):
    相机.x = 5 * 时间；相机.y = f地形高度((相机.x,0)) + 3；相机.z = 0
    由 40 秒分段镜头或鼠标自由镜头构造射线
    行进距离 = 0；上次场值 = 1
    最多循环 128 次:
        如果 上次场值 < 0.01 或 行进距离 > 500: 结束循环
        上次场值 = f场景距离(相机 + 行进距离 * 射线)
        行进距离 += 上次场值
    [2] 如果 行进距离 > 500: 标记未命中；否则按当前距离进入命中着色

    如果命中:
        几何法线 = 6 次 f场景距离 的中心差分后取反
        三向权重 = f归一化法线绝对值
        雪遮罩 = 三张纹理的多尺度和 * f朝下法线权重
        微法线 = 三个投影面各 3 tap 的 iChannel2 差分
        [3] 表面色 = f冰雪PBR近似 + f天空反射 + 6 tap 伪折射层
        表面色 = f距离雾(表面色, 行进距离)
    否则:
        表面色 = f星空太阳行星流星(射线, iChannel3)

    [4] 沿射线固定检查 64 个、间距 1 的雾样本，只累计命中点之前的样本
    输出BufferA = (f一次混合雾色(表面色, 累计雾量), 1)

函数 fBloom链():
    BufferB: [5] 把 BufferA 以 5 tap 下采样到输出纹理左下四分之一区域，并按亮度阈值提亮
    BufferC: 在左下四分之一区域沿 x 做 -32 到 32 的 65 tap 高斯模糊
    BufferD: 在左下四分之一区域沿 y 做 -32 到 32 的 65 tap 高斯模糊

函数 f最终Image(像素):
    主色 = f采样(BufferA, 屏幕UV)
    Bloom = f采样(BufferD, 屏幕UV / 4)
    主色 += 0.15 * Bloom
    主色 *= f暗角(屏幕UV)
    主色 = f幂变换与ACESFilm(主色)
    [6] 输出 (f伽马校正(主色), 1)
```

### 逻辑梳理

1. `shader.json` 虽把 Image 列在前面，真实依赖顺序是 `Buf A -> Buf B -> Buf C -> Buf D -> Image`，全部为同帧前向数据，没有任何上一帧反馈。
2. Buf A 的四个输入全是 mipmap/repeat 纹理：`iChannel0` 供地形、雪和折射，`iChannel1` 供三维雾噪声，`iChannel2` 供微法线和雪，`iChannel3` 供天空与雪；输出是已着色 HDR 场景色，不是几何 G-buffer。
3. 相机沿世界 x 轴每秒前进 5 单位，并用 `Terrain(x,0)+3` 贴地。默认镜头在 40 秒内分四段插值 yaw/pitch；启用 `FREE_CAMERA` 才用鼠标覆盖。
4. `Scene` 把三角函数和两层纹理组成的高度场，与四组不同周期、旋转和尺寸的圆角盒做平滑并集，形成地形、冰柱和拱架。主追踪最多 128 次，远平面为 500。
5. 命中后先用 6 次场查询求法线，再做雪遮罩、三向微法线、直接光、环境反射和两层伪折射；随后所有像素都执行最多 64 个雾采样，雾只累计主表面之前的区间。
6. Buf B 把全分辨率场景缩到纹理左下 `1/4 x 1/4` 区域并做亮度门限；Buf C、D 分别做 65 tap 横向与纵向高斯模糊。其余区域通过 `discard` 不写。
7. Image 用正常 UV 读取 Buf A，用 `screenUV/4` 读取 Buf D 左下四分之一区域，按 0.15 加回 bloom，再依次做暗角、`pow(color,1.3)`、ACES Filmic 和 `1/2.2` 伽马。

### 关键算法

**1. 周期地形与结构并集。** `Terrain` 固定叠加三组三角波和 `iChannel0` 的两个 LOD 层，属于[多频信号叠加](../公共逻辑/多频信号叠加.md)的纹理变体；每次地形查询有 2 次纹理读取。`Scene` 再把点分别按 200、150、30、70 的 XZ 周期归域，旋转 YZ 或 XZ 后构造圆角盒，并以 `UnionRound` 接到地形。重复结构提供科幻尺度，但平滑并集和高度纹理使结果不再是严格 SDF。

**2. 有预算歧义的主追踪。** `CastRay` 与[SDF 光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)共享距离推进骨架：每步 `t+=Scene(ro+rd*t)`，在场值低于 0.01 或 `t>500` 时停。判断发生在下一轮查询之前；只有超距会返回 -1，若 128 次预算耗尽但 `t<=500`，当前实现仍把它当命中。Buf A 输出最终颜色而非几何缓冲，所以后续 bloom 无法重建法线或深度。

**3. 三向冰材质、雪与伪折射。** 微法线与[无 UV 表面的三向纹理投影与差分凹凸](../公共逻辑/无UV表面的三向纹理投影与差分凹凸.md)同类，但实现不是中心加三轴的 12 tap：`NormalMapTex` 每个二维投影用当前、负 x、负 y 共 3 tap，三个投影合计 9 次 `iChannel2` 读取。命中着色还需 3 tap 雪遮罩和 6 tap `iChannel0` 伪折射。由于 `SceneNormal` 返回负梯度，雪使用 `saturate(-normal.y)`、灯方向也朝负 y；这是本例内部一致但与常见朝外法线相反的约定。

**4. 固定层雾累加。** `VolumetricFog` 最多检查 64 个样本，`t=(i+0.5+dither)*1`，只有 `t<=sceneT` 才取密度；每个有效样本调用两次 `SmoothNoise`，每次又读取 `iChannel1` 两次，即 4 次纹理读取。它把 `s*0.1*(1-exp(-0.1*t))` 直接求和、最后钳制并一次 `mix`，没有前到后透射率，也没有饱和提前退出。删除该函数调用后，地形、天空和距离雾仍在，但贴地流动雾与太阳相函数暖色消失。

**5. 四分之一分辨率可分离 Bloom。** Buf B 只在 `fragCoord<resolution/4` 的区域写入，`srcUV=4*fragCoord/resolution` 把完整场景压入该区域；中心加四角共 5 tap，亮度先减 0.5 再映射到 `[0,1]`。Buf C、D 各 65 tap，显式屏蔽超过 0.25 的采样权重；二维 65x65 卷积因此被拆成每像素 130 tap。删除 Buf C/D、把 Image 的 bloom 改读 Buf B，会保留亮部提取但出现硬、小块的光晕。

**6. 最终显示变换。** Image 读取主场景和缩小区 bloom，执行暗角、幂增对比、ACES 近似与 gamma。Bloom 系数只有 0.15，因此它主要扩散太阳、冰面高光和雾亮部；把 bloom 系数设为 0，几何与材质颜色不变，但科幻冰面失去宽范围辉光，亮点更尖锐。

### 难点效果怎样形成

- **地形与人造结构共享一个距离查询。** 高度场给连续冰原，周期圆角盒给巨型冰柱和拱架，平滑并集把二者焊在一起。删掉四组盒体并集后，镜头和冰雪材质仍可运行，但场景会退化成起伏冰面，科幻遗迹尺度消失。
- **冰感由三种法线/颜色信号叠加。** 几何法线负责轮廓，`iChannel2` 差分负责细碎高光，雪遮罩把粗糙白层放到当前法线约定下的朝上表面，反射与伪折射再提供透明蓝绿层。删除伪折射的 6 tap 后轮廓与雪仍在，裸冰会明显变黑，主要只剩天空反射。
- **雾分为两层。** 命中分支先按距离把地表混向棕色背景，随后 `VolumetricFog` 对地表和天空统一加入近场非均匀雾。删除固定层雾后仍有远景距离雾，因此不会完全失去深度，但近地流动感和光束方向性消失。
- **Bloom 的内存布局是协议的一部分。** Buf B/C/D 只使用纹理左下四分之一区域，Image 必须用 `screenUV/4` 读取；若误用正常 UV，只有左下屏幕区域能取到有效模糊，其余位置会读到未写区域。
- **源码含未进入主链的函数。** `SRGB`、`Sphere`、`Intersect`、`Substract` 和 `SubstractRound` 在当前主流程未调用；它们不应被写成实际材质或几何步骤。删除这些死函数不会改变输出。

## 其他信息

### 可复用技巧

- 冰雪场景可以把地形高度场和重复 SDF 晶体组合起来，快速建立尺度感。
- 冰材质需要同时考虑反射、折射和法线扰动，单纯蓝色 diffuse 不够。
- 低空体积雾能隐藏地形远端的简化，并增强寒冷氛围。
- Bloom 与 ACES tone mapping 让高亮冰缘和太阳更自然。

### 局限

- 源码中未看到明确许可声明。
- 本地截图只验证默认相机，未测试 `FREE_CAMERA`。
- 分类时应同时标注 icy terrain、alien planet、SDF crystals、multi-pass bloom。

### 二次复查记录

Frozen Barrens 是“多 pass 科幻冰原场景”的综合型样本。它不是单一冰材质测试，而是地形高度场、重复 SDF 晶体、PBR 风格冰雪着色、体积雾、天体天空和 bloom/ACES 后期共同完成的场景。教学时适合放在 alien terrain showcase / icy material pipeline，也可作为多通道 Shadertoy 工程结构案例。

Buffer A 承担主渲染。`Terrain(vec2 p)` 用三角函数和噪声纹理生成起伏雪地高度；`Scene(vec3 p)` 把地形距离与多组重复、倾斜、圆角化的冰板/晶体合成，重复尺度有 200、150、70、30 等层级，因此既有大地貌也有近处结构。`CastRay` 最多 128 步命中场景，`SceneNormal` 求法线后进入材质阶段。

冰雪材质的重点是“分层而不是单色”。地表根据纹理和法线方向得到 snow mask，雪用高粗糙度，冰用低粗糙度和环境反射。`NormalMapTex` 与 `NormalMap` 采用三平面思路把纹理扰动投到复杂表面；冰层还使用折射方向和 triplanar 权重采样，让蓝色冰板内部有厚度和透光感。源码里有 PBR helper：Visibility、Distribution、Fresnel、LightSpecular，这让冰面高光比普通 lambert 更有硬冷质感。

氛围层非常完整。`Sky` 生成渐变天空、太阳、巨大行星、星点和流星；`VolumetricFog` 沿视线 64 步积分，带高度衰减、噪声密度和 Schlick 相函数，把远处冰原压进雾里。默认相机沿 40 秒路径贴近地形运动，`FREE_CAMERA` 可切到鼠标自由视角。后期链路清晰：Buffer B 以四分之一分辨率做 bloom downsample，Buffer C/D 分别做横向和纵向 32 半径高斯模糊，Image pass 合成 bloom、vignette、ACESFilm 和 gamma。

独特亮点是它把很多“看起来贵”的内容拆成可管理模块：主 pass 解决几何和材质，后续 pass 只处理高亮扩散和色调映射。学习时不应只记“冰原很好看”，而要拆成地形、晶体、冰雪 BRDF、体积雾、天空、后期六个层次。

### 质量审计记录

审计结论：这篇应归入 multi-pass alien terrain / SDF ice crystals / PBR-ish ice material / bloom pipeline。它不是单个冰材质 demo，而是完整异星冰原场景：地形、高耸冰板、天空天体、体积雾和后期共同成立。

教学手册中建议按管线拆：Buffer A 的 `Terrain` 生成雪地高度，`Scene` 用多尺度重复 `RoundBox` 和 `UnionRound` 加入倾斜冰板与小晶体；命中后用三平面法线扰动、雪层 mask、反射、折射层采样和 Fresnel/Distribution/Visibility helper 做冰雪材质；`Sky` 提供大天体、星点、太阳和环境反射；`VolumetricFog` 用 64 步低空雾压远景。Buffer B/C/D 是四分之一分辨率 bloom downsample 和横纵模糊，Image 再合成 bloom、vignette、ACES 和 gamma。

质量边界：源码未见明确许可证，默认样张只覆盖作者预设相机，`FREE_CAMERA` 未在本地验证。教学书中应把它拆进“冰材质”“外星地形”“多 pass bloom”三个入口。
