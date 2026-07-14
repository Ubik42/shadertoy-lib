# PBR + IBL

```yaml
id: 3tlBW7
name: PBR + IBL
author: alro
source_url: https://www.shadertoy.com/view/3tlBW7
local_folder: assets/love-top-1000/000138-3tlBW7-PBR_IBL
thumbnail: assets/love-top-1000/000138-3tlBW7-PBR_IBL/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_mit
```

## 简介

PBR + IBL 是一个在 Shadertoy 中实现完整 PBR/image-based lighting 管线的材质实验。它用 BufferB 预计算 diffuse spherical harmonics，用 BufferC 预计算 specular prefiltered environment maps 和 BRDF integration LUT，再在 Image pass 中渲染一组不同材质球。知识库里应把它作为“如何在 shader toy 环境里拆分 PBR 预计算 pass”的高价值工程案例。

## 视觉理解

本地缩略图是一个 PBR/IBL 材质测试场景：多个球体排列在环境贴图照明下，不同球展示金属、介质、粗糙度、法线细节和各向异性高光。它不是火焰/能量视觉，而是 physically based rendering、image based lighting、BRDF integration、environment prefiltering 的教学型 shader。

原始标签包括：lighting, triplanar, specular, convolution, normal, metal, brdf, diffuse, material, ibl, pbr, dielectric, energy, roughness。

原始描述线索：Use mouse to move camera. Change cubemap in BufferB to change lighting. 这说明 BufferB 的 cubemap 是整个照明系统的入口。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::无UV表面的三向纹理投影与差分凹凸
引用 公共逻辑::实时微表面直接光的DFV分项与金属度分流
引用 公共逻辑::Split-sum镜面IBL的预过滤环境与DFG查找
函数 f缓冲区A(像素坐标):
    上一帧状态 = f读取上一帧缓冲区A前四个像素()
    [1] 当前相机状态 = f按鼠标拖动更新极角并记录分辨率变化(上一帧状态)
    返回 f把极角相机位置分辨率和按键状态写回前四个像素()
函数 f缓冲区B(像素坐标):
    环境已变化 = f比较立方体贴图固定方向颜色与上一帧缓冲区B标记(); 如果 首帧 或 环境已变化:
        环境投影颜色 = f立方体贴图转等距柱状投影(像素坐标)
        [2] 如果 位于左上4x4区域: 球谐矩阵 = f以球面Fibonacci方向积分九个系数(1024或128次)
        返回 f把环境投影球谐矩阵环境标记和尺寸写入缓冲区B()
    否则: 返回 f读取上一帧缓冲区B同像素()
函数 f缓冲区C(像素坐标):
    需要重算 = 首帧 或 第10帧 或 f检测缓冲区B环境标记变化()
    如果 非 需要重算: 返回 f读取上一帧缓冲区C同像素()
    [3] 如果 位于下半区: 返回 f生成五级微表面预过滤环境图集(缓冲区B, 1024或128次)
    [4] 如果 位于左上半区 且 当前帧为0或10: 返回 f积分二维反射查找表(1024或128次)
    返回 空值或状态标记
函数 f图像输出(像素坐标):
    相机 = f读取当前缓冲区A相机位置(); 图集尺度 = f读取当前缓冲区C尺寸()
    相机射线 = f从屏幕空间变换到世界空间(像素坐标, 相机)
    [5] 灯光命中距离 = f光线步进命中(相机射线, f灯光距离, 128, 0.001, 100)
    场景命中 = f光线步进命中(相机射线, f球阵列距离, 128, 0.001, 灯光命中距离)
    如果 未命中: 返回 f读取缓冲区B环境投影(相机射线.方向)
    几何法线 = f四面体差分法线(命中点)
    如果 场景命中.距离 == 灯光命中距离: 返回 f伽马编码(灯光颜色)
    [6] 细节法线与材质 = f三向纹理构造法线基色金属度粗糙度各向异性(命中点, 几何法线)
    [7] 直接光 = f对两盏灯计算软阴影和微表面反射(细节法线, 材质)
    漫反射环境 = f读取缓冲区B球谐矩阵(细节法线) * 材质.漫反射色
    预过滤环境 = f读取缓冲区C相邻粗糙度图块并插值(反射方向)
    查找表 = f读取缓冲区C的反射查找表(法线视线夹角, 材质.粗糙度)
    [8] 镜面环境 = f分离求和合成并做多重散射补偿(预过滤环境, 查找表, 材质.镜面基色)
    返回 f伽马编码(f电影色调映射(直接光 + 漫反射环境 + 镜面环境))
```

### 逻辑梳理

1. Buffer A 是四像素状态页：从自身上一帧读取相机极角、鼠标与分辨率，只在鼠标连续按下时更新角度，并把当前世界空间相机位置写给后续 Pass。
2. Buffer B 读取 cubemap，把整张输出写成线性的等距柱状环境图；左上角少量像素额外覆盖为 RGB 三组 `4x4` 球谐矩阵，并用 `(4,4)` 保存环境探针颜色。环境不变时直接复制自身上一帧。
3. Buffer C 读取当前 Buffer B，在下半区打包 roughness 为 `0/0.25/0.5/0.75/1` 的预过滤环境图，在左上半区打包二通道 BRDF LUT；未触发重算时复制自身上一帧。
4. Image 从 Buffer A 取得相机，从 Buffer B 取得环境图和 SH，从 Buffer C 取得预过滤图集与 LUT，再对两盏发光小球和九个重复材质球分别做 SDF 步进，决定画灯、材质球还是环境。
5. 材质球命中后先用四面体差分求几何法线，再用二维纹理的三向投影构造细节法线、局部金属度和粗糙度；所有量都留在世界空间参与光照。
6. 两盏解析位置的点状光分别做一次最多 128 步软阴影，并评估 Lambert + GGX Cook-Torrance；金属度通过 `F0` 和 `(1-F)(1-metalness)` 同时控制镜面染色与漫反射消失。
7. 环境漫反射查询低频 SH，环境镜面按反射方向读取相邻两级预过滤图，再用 `(NdotV, roughness)` 查询 split-sum LUT；三部分在线性空间相加、ACES 压缩并 gamma 编码，形成材质球矩阵。

### 关键算法

**1. Buffer A 是当前帧管线的相机协议。** 只有 `x==0.5` 且 `y<4` 的四个像素有定义：第 0 行存极角和鼠标，第 1 行存世界空间相机位置，第 2 行存分辨率变化标记，第 3 行存鼠标是否按下。它从 `iChannel0` 读取自身上一帧，前 10 帧把极角固定为 `(PI/4,1.33)`。其他像素没有给 `fragColor` 赋值，是未初始化输出，但后续只读取约定像素。Image 读取的是当前 Buffer A 的相机位置；Buffer B/C 的相机通道只用于潜在状态判断，实际预计算不依赖视角。

**2. 九系数球谐把 cubemap 压成低频漫反射。** Buffer B 的 `getRadiance()` 对 cubemap 做 `pow(c,2.2)` 解 gamma，并额外加 `0.5*c^2` 人工增强。左上 `4x4` 区的每个像素沿球面 Fibonacci 序列积分 9 个二阶 SH 基函数，再乘 `4PI/N`，最后覆盖写入 R/G/B 三个 `4x4` 矩阵。分辨率小于 2000 时 `N=1024`，否则反而降为 128；系数像素每次重算有 1 次环境变化探针采样、1 次该像素环境投影采样和 1024/128 次积分采样，上界 1026 次 cubemap 读取。源码注释承认条件本应是 `fragCoord.x<3` 却使用 `<4`；第 4 列计算后没有矩阵写入，保留投影色，是已知布局异常。

**3. GGX 图集与 split-sum LUT 是两种不同预计算。** 本例是[Split-sum 镜面 IBL 的预过滤环境与 DFG 查找](../公共逻辑/Split-sum镜面IBL的预过滤环境与DFG查找.md)完整锚点。Buffer C 的 `getPreFilteredColour()` 令 `N=V=R`，用 Hammersley 序列和 GGX 半程向量生成 `L=reflect(-V,H)`，按 `NdotL` 加权环境色；粗糙度 0 直接复制环境，其他图块各做 1024/128 次 Buffer B 采样。`integrateBRDF()` 不读取环境，只对同样数量的方向累计 `F_c*S` 与 `S` 两项，供运行时恢复任意 `F0`。这里没有 MIS；PDF 只在关闭的 `ENV_FILTERING==1` 分支用于选择环境 mip，默认预过滤依靠重要性采样和归一化权重。

**4. 缓存刷新协议存在一个真实边界。** Buffer B 在首帧或 cubemap 探针颜色变化时重算，否则从自身上一帧复制。Buffer C 在第 0、10 帧或检测到 Buffer B 标记变化时进入 `run`；但 BRDF LUT 只在 `iFrame==0 || iFrame==10` 时计算。若运行中更换 cubemap，预过滤图会重算，而左上 LUT 区会被初始零值覆盖，不会复用旧 LUT。环境变化只比较一个固定方向的 RGB，也可能漏掉该方向颜色相同的不同 cubemap。

**5. 两次主步进以灯光距离裁剪场景。** 本例接入[《SDF 光线步进与几何缓冲》](../公共逻辑/SDF光线步进与几何缓冲.md)。Image 先对两盏小球组成的灯光距离场步进最多 128 次，再以所得距离为 `end` 对重复球阵列步进最多 128 次；距离小于 `0.001`、达到 `end` 或预算耗尽即返回。函数没有独立命中标记，预算耗尽返回当前 `depth`，可能被当作场景命中。普通材质像素随后用 4 次 `getSDF()` 求法线，并为两盏灯各做最多 128 次软阴影，因此完整上界是 388 次场景距离查询，加 128 次灯光场查询；每次灯光场查询内部固定评估两个球。

**6. 三向纹理同时承担微法线和离散材质。** 本例复用[《无 UV 表面的三向纹理投影与差分凹凸》](../公共逻辑/无UV表面的三向纹理投影与差分凹凸.md)，但它不是公共文档的三轴世界差分：`getDetailNormal()` 在切线与副切线正负方向调用 4 次 extrusion，每次三向投影 3 次纹理，共 12 次 `iChannel3` 采样。混合球的 metalness 与 roughness 最多再各查一次三向纹理，总计 18 次；铜球的额外纹理与混合球分支互斥。纹理只改变着色法线和参数，不改变 SDF 球轮廓。

**7. 直接光是有各向异性分支的确定性 Cook-Torrance。** 对照[实时微表面直接光的 D/F/V 分项与金属度分流](../公共逻辑/实时微表面直接光的DFV分项与金属度分流.md)，漫反射为 `albedo/PI`；镜面为 `D*F*V`，其中各向同性分支的 `V=G/(4NoVNoL)`，各向异性铜球改用 Filament 的 anisotropic GGX `D` 与 correlated visibility。`F0=((IOR-1)/(IOR+1))^2=0.04`，再按二值 metalness 混到金属色。每盏灯的最终贡献乘 radiance、`NdotL` 与软阴影。没有随机采样方向、PDF、throughput 或 direct-light MIS；roughness 是 BRDF 参数，不是路径分布状态。

**8. split-sum 合成还加入经验能量补偿。** Image 每个材质像素读取 12 个 Buffer B texel 重建 SH 矩阵，读取 Buffer C 一次 LUT、两次相邻粗糙度图块。`envBRDF=(A,B)` 后，镜面写为 `prefiltered * mix(A,B,F0)`，并以 `1 + F0*(1/B-1)` 补偿单次微表面散射损失；直接光 BRDF也乘同一补偿。该实现没有独立 irradiance cubemap、运行时 IBL PDF 或可见法线采样，图集接缝仅靠方向坐标 clamp 缓解。最终 `ACESFilm` 后才 `pow(col,1/2.2)`，预计算和光照主体均按线性值工作。

### 难点效果怎样形成

- 材质差异不是单个 roughness 滑块造成的，而是“纹理细节法线 + 二值金属度 + 粗糙度 + GGX 直接光 + SH 漫反射 + 预过滤镜面 + BRDF LUT”共同形成。关闭 `getDetailNormal()` 后球轮廓、金属/介质分类和 IBL 仍在，但细碎高光与表面起伏消失。
- 粗糙环境反射依赖 Buffer C 的图集。把 `getEnvironment(R,roughness,scaleSize)` 替换成 Buffer B 原始环境查询后，直接光高光仍会随 roughness 展宽，环境倒影却始终锐利，可以验证预过滤图与运行时 BRDF 是两条独立链路。
- 删除 `getBRDFIntegrationMap()` 并固定 `(1,0)` 后，预过滤倒影仍可见，但掠射角 Fresnel响应和不同 `F0` 的亮度关系失真；LUT不是模糊图本身，而是剩余 BRDF 角度积分。
- 关闭两次 `softShadow()` 会保留所有 BRDF 与 IBL 材质特征，只让直接光穿过其他球体，说明阴影是可见度层，不是 GGX 几何项。
- SH 只保留低频环境。删除 SH 漫反射后，金属球影响较小，介质球阴影面会明显变黑；这也划清了 diffuse irradiance 与 specular prefilter 的职责边界。

## 其他信息

### 可复用技巧

- 把 diffuse IBL 和 specular IBL 预计算拆进独立 buffer，可避免 Image pass 每帧重复昂贵积分。
- spherical harmonics 适合缓存低频漫反射环境光；prefilter atlas + BRDF LUT 适合缓存不同 roughness 下的高频镜面反射。
- BufferB 同时保存 equirectangular environment map 和 SH 数据，BufferC 再基于它生成 specular 数据，是一个清晰的多 pass 数据依赖示例。
- 在 Shadertoy 里可以用少量像素存全局矩阵/状态，用整张 buffer 的其他区域存 atlas 或 LUT。
- 三平面贴图和细节法线能让简单球体具备材质层次，适合做材质教学和 debug。

### 局限

- 作者注释提到 Shadertoy cubemap 不是 HDR，漫反射 irradiance 可能偏暗，因此代码中有人工强度补偿。
- BufferC 使用 texture atlas 存不同 roughness 的预滤波图，分辨率变化或 atlas 边界可能产生 seam artifacts。
- 这是教学/实验型 PBR 管线，不等同于完整引擎 renderer；迁移时应优先复用算法结构，而不是逐行照搬 Shadertoy buffer 布局。
- License 为 MIT，适合后续作为工程参考，但仍应保留作者和来源信息。

### 当前代码阅读

代码结构为 multi-buffer feedback renderer，复杂度为 high。它不是为了反馈动画，而是用多个 buffer 缓存相机状态、漫反射 SH、环境贴图投影、specular prefilter atlas 和 BRDF LUT。

主要技术归类应收敛为：PBR、image based lighting、spherical harmonics diffuse irradiance、GGX importance sampling、split-sum specular IBL、BRDF integration LUT、environment prefiltering、triplanar normal detail、SDF/raymarched sphere scene。

- GLSL 行数：1433
- GLSL 字节数：50788
- 主要函数名：`ACESFilm`, `BRDF`, `distanceToScene`, `distribution`, `distributionAnisotropic`, `dot_c`, `fresnel`, `fresnelSchlickRoughness`, `gamma`, `geometry`, `getAlbedo`, `getBRDFIntegrationMap`, `getDetailExtrusion`, `getDetailNormal`, `getEnvironment`, `getIndex`, `getIrradiance`, `getLightPosition`, `getLightSDF`, `getMetalness`, `getNormal`, `getPreFilteredColour`, `getRadiance`, `getReflectedVector`, `getRoughness`, `getSDF`, `getSHIrradiance`, `getTriplanar`, `hammersley`, `importanceSampleGGX`, `integrateBRDF`, `inv_gamma`, `lookAt`, `mainImage`, `modulo`, `pixarONB`, `radicalInverse`, `rayDirection`, `rotateToNormal`, `saturate`, `smithShadowing`, `smiths`, `smithsAnisotropic`, `softShadow`, `sphereSDF`

- bufferReads: 24
- textureSamples: 15
- loops: 8
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 77
- derivativeMentions: 2

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 3:texture /media/a/ad56fba948dfba9ae698198c109e71f118a54d209c0ea50d77ea546abad89c57.png<br>0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer02.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 2:cubemap /media/a/585f9546c092f53ded45332b343144396c0b2d70d9965f585ebc172080d8aa58.jpg<br>0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:XsXGR8 |
| Common | common | `common.glsl` | - | - |
| Buffer C | buffer | `buffer_c.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer02.png | 0:4sXGR8 |

核心链路：

- `common.glsl` 提供 gamma/linear 转换、采样数常量、Pixar ONB、Hammersley/GGX 采样等 PBR 预计算基础。
- `buffer_a.glsl` 保存鼠标、相机角度、相机位置和分辨率变化标记，供其他 pass 判断是否需要复用或重算。
- `buffer_b.glsl` 从 cubemap 采样环境光，把它投影成 equirectangular map，并在少量像素中存储 RGB 三组 spherical harmonics 矩阵，用于 diffuse IBL。
- `buffer_c.glsl` 基于 BufferB 的环境贴图生成 specular IBL atlas：不同 roughness 对应不同预滤波环境图，同时生成 split-sum IBL 需要的二通道 BRDF integration map。
- `image.glsl` 渲染球体阵列，`getIrradiance` 同时组合直接光、SH 漫反射、prefiltered specular、BRDF LUT、Fresnel、多重散射补偿、粗糙度/金属度/各向异性和三平面法线细节。
- 更换 BufferB 的 cubemap 会触发后续 pass 重新生成照明缓存，这也是这个 shader 的核心工程结构。

### 教学拆解建议

- 截图保存 BufferB 的 environment/SH 输出和 BufferC 的 specular atlas/BRDF LUT，作为 PBR 预计算教学材料。
- 用不同 cubemap 输入验证照明缓存是否正确刷新。
- 把 `BufferB -> BufferC -> Image.getIrradiance` 的数据依赖整理成图，方便 AI 检索时理解 pass 角色。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、反射、折射、Fresnel 与玻璃/水/晶体、纹理、Cubemap、视频与外部媒体。难度 5，定位：参考样本。

学习说明：

PBR + IBL 是一个在 Shadertoy 中实现完整 PBR/image-based lighting 管线的材质实验。它用 BufferB 预计算 diffuse spherical harmonics，用 BufferC 预计算 specular prefiltered environment maps 和 BRDF integration LUT，再在 Image pass 中渲染一组不同材质球。知识库里应把它作为“如何在 shader toy 环境里拆分 PBR 预计算 pass”的高价值工程案例。

学习要点：
- 把 diffuse IBL 和 specular IBL 预计算拆进独立 buffer，可避免 Image pass 每帧重复昂贵积分。
- spherical harmonics 适合缓存低频漫反射环境光；prefilter atlas + BRDF LUT 适合缓存不同 roughness 下的高频镜面反射。
- BufferB 同时保存 equirectangular environment map 和 SH 数据，BufferC 再基于它生成 specular 数据，是一个清晰的多 pass 数据依赖示例。
- 在 Shadertoy 里可以用少量像素存全局矩阵/状态，用整张 buffer 的其他区域存 atlas 或 LUT。

练习方向：
- 第一阶段只实现直接光 `BRDF()`，把 GGX `distribution()`、Smith `geometry()` 和 `fresnelSchlickRoughness()` 分别可视化。先确认 NdotV、NdotL、roughness、metallic 的基础行为。
- 第二阶段在 Buffer B 中从 cubemap 生成 equirectangular 环境图，并把 diffuse spherical harmonics 写入少量状态像素。单独显示环境图和 SH 系数像素，理解 buffer 同时可存图像和全局数据。
- 第三阶段在 Buffer C 中用 Hammersley + `importanceSampleGGX()` 生成 roughness prefilter atlas，同时生成 split-sum `integrateBRDF()` LUT。把不同 roughness 行/块单独放大检查 seam。
- 第四阶段 Image pass 的 `getIrradiance()` 逐步接入直接光、SH diffuse、prefiltered specular、BRDF LUT、energy compensation 和 tone mapping。每接一层保存材质球对照。
- 第五阶段做材质矩阵：dielectric、metal、rough plastic、mirror、anisotropic 五类球，每类单独显示 direct/IBL diffuse/IBL specular 三个贡献。
- 第六阶段替换 cubemap 并触发重算，检查 BufferB/BufferC 缓存刷新、roughness atlas seam 和非 HDR cubemap 的亮度补偿。
- 第七阶段把 Shadertoy 状态像素/atlas 布局和常规引擎的 irradiance map、prefilter map、BRDF LUT 对照。说明这是同一管线在受限环境里的打包方式。
- 第八阶段保留 MIT 来源和工程边界：cubemap 非 HDR、atlas 布局特定、状态像素特定；教学重点是 split-sum IBL 数据依赖，不是照搬成通用渲染 API。

- 增加 PBR 预计算数据流图。显示 Buffer A 相机/重算标记、Buffer B equirectangular env + SH pixels、Buffer C prefilter atlas + BRDF LUT、Image `getIrradiance` 的依赖链。
- 做直接光 BRDF inspector。分别显示 GGX NDF、Smith geometry、Fresnel、NdotV/NdotL、roughness、metallic、F0 和 Cook-Torrance 直接光贡献。
- 建 IBL 缓存查看器。放大 Buffer B 的环境投影、SH 系数状态像素、Buffer C 的不同 roughness prefilter atlas、BRDF integration LUT 和 atlas seam。
- 做材质贡献矩阵。对 dielectric、metal、rough plastic、mirror、anisotropic 五类球分别显示 direct、SH diffuse、prefiltered specular、BRDF LUT、energy compensation 和 tone-mapped final。
- 前端展示建议：提供 PBR-pass dependency graph、BRDF-term visualizer、SH/prefilter/LUT atlas viewer、material-contribution matrix、cubemap-change recompute indicator、MIT badge 和“Shadertoy 打包版 IBL 管线非通用引擎 API”提示。

### 二次复查记录

复查日期：2026-07-08

复查结论保持：这是目前库里最适合讲“Shadertoy 如何临时搭出完整 PBR/IBL 预计算管线”的样本。它的重点不是球体几何，而是把引擎里通常离线或启动时完成的 irradiance / prefilter / BRDF LUT 拆进 BufferB、BufferC，再由 Image pass 做材质评估。

教学拆解建议按三层讲：

- 第一层是直接光 PBR。`BRDF()` 负责 Cook-Torrance 主体，`distribution()` / `smiths()` / `fresnelSchlickRoughness()` 分别对应 GGX NDF、几何遮蔽和 Fresnel；金属度通过 `F0 = mix(vec3(0.04), tintColour, metalness)` 把介质和金属分开。
- 第二层是 diffuse IBL。BufferB 从 cubemap 生成 equirectangular projection，并在左上角少量像素写入 R/G/B 三组 spherical harmonics 矩阵；Image pass 的 `getSHIrradiance()` 直接用法线二次型查询低频环境漫反射。
- 第三层是 specular IBL。BufferC 用 Hammersley + `importanceSampleGGX()` 对环境图按 roughness 卷积，打包成 5 级 roughness atlas，同时生成 split-sum 需要的二通道 `integrateBRDF()` LUT；Image pass 再用 `getEnvironment()` 和 `getBRDFIntegrationMap()` 合成镜面环境反射。

源码复核补充：

- BufferA 只存鼠标、相机和分辨率变化标记，是全管线的状态页，不参与 PBR 计算。
- BufferB 的 `run = iFrame == 0 || cubemapChangedFlag` 说明 SH 和环境投影只在首帧或 cubemap 变化时重算；左上角 `(4.5, 4.5)` 像素保存 cubemap sample color 用于检测变化。
- BufferC 同样用 cubemap change flag 控制重算，并把 roughness 0、0.25、0.5、0.75、1.0 分别布局到不同 atlas 区域；roughness 0 直接使用环境图，粗糙级别才做昂贵 prefilter。
- Image pass 的 `getIrradiance()` 是最终教学入口：它先取 albedo/metalness/roughness/detail normal，再组合直接光、SH diffuse、prefiltered specular、BRDF LUT、energy compensation、tone mapping。

学习定位：

- 适合放在“PBR 管线拆解”而不是“漂亮材质球”章节；它能讲清楚实时渲染里为什么需要预积分和缓存。
- 对 AI 检索很有价值的关键词是：split-sum IBL、spherical harmonics irradiance、GGX prefilter、BRDF integration LUT、roughness atlas、anisotropic BRDF、triplanar detail normal。
- 迁移到引擎时应保留算法结构，重写资源布局；Shadertoy 版 atlas 和左上角状态像素是环境约束下的工程技巧，不是通用 API 设计。

### 质量审计记录

审计结论：这是 MIT 授权的完整 PBR/IBL 预计算管线样本，是材质教学手册的核心工程条目。它应放在 material.pbr-brdf / split-sum IBL 节点，而不是普通材质球或单一光照 demo。

教学拆解应按数据依赖讲：Buffer A 保存相机和重算标记；Buffer B 从 cubemap 生成 equirectangular 环境图并把 diffuse spherical harmonics 写进少量状态像素；Buffer C 根据环境图生成 roughness prefilter atlas 和 BRDF integration LUT；Image pass 的 `getIrradiance` 再组合直接光、SH diffuse、prefiltered specular、BRDF LUT、Fresnel、金属度、粗糙度、各向异性和 triplanar detail normal。这样能解释引擎里为什么需要 irradiance、prefilter 和 LUT，而不是每帧硬算积分。

质量边界：Shadertoy cubemap 非 HDR，代码有亮度补偿；atlas 布局和左上角状态像素是 Shadertoy 工程约束下的实现，不是通用 API。手册中应配 BufferB/BufferC/最终材质球截图，并保留 MIT 作者来源。
