# Arlo

```yaml
id: 4dtGWM
name: Arlo
author: iq
source_url: https://www.shadertoy.com/view/4dtGWM
local_folder: assets/love-top-1000/000126-4dtGWM-Arlo
thumbnail: assets/love-top-1000/000126-4dtGWM-Arlo/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_restricted
```

## 简介

Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景。它把角色建模、地形、纹理过滤和光照全部写在 GLSL 中，尤其适合作为“复杂 SDF 角色如何由 ellipsoid/Bezier/segment 组合出来”和“ray differentials 如何改善 raymarched texture filtering”的学习样本。由于源码许可严格受限，知识库中只作为机制学习和链接引用，不作为可复用代码素材。

## 视觉理解

本地缩略图是绿色卡通恐龙 Arlo 站在开阔荒原上，远景有岩石地形和蓝天云层。它的核心不是普通地形，而是用 SDF 重建一个具备头、长颈、身体、四肢、尾巴、眼睛、脚趾和材质层次的角色。

原始标签包括：procedural, 3d, raymarching, distancefield, sdf。

原始描述线索明确说明：这是 Pixar 电影 The Good Dinosaur 中 Arlo 的简化 procedural distance field fan-art，并使用 ray differentials 做 heightmap 和 texture filtering，避免边缘伪影。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::射线微分程序纹理过滤
引用 公共逻辑::粗代理筛选后的局部高精度距离查询

输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒，驱动环绕相机
    角色细节纹理：通道0，二维 RGB 纹理，repeat + mipmap，非 sRGB
    皮肤地面纹理：通道1，二维 RGB 纹理，repeat + mipmap，非 sRGB
    地形云层纹理：通道2，二维 RGB 纹理，repeat + mipmap，非 sRGB

输出
    最终颜色：RGBA，显示输出，alpha=1

核心数据
    相机射线组：主、右邻、上邻三条单位方向，世界空间
    距离材质记录：近似距离<世界单位>与材质编号，0=皮肤、1=眼睛、2=地形、3=指甲
    命中记录：射线距离、世界空间位置、单位法线与材质编号
    表面位置差分：两个三维向量，世界空间/像素，用于显式纹理梯度

顶层流程
    [1] 完整角色查询函数 = f查询完整角色距离材质
    [2] 地形查询函数 = f查询地形距离材质
    [3] 场景追踪函数 = f分别追踪角色与地形
    相机位置 = f计算环绕角色相机位置(时间)
    主观察射线, 右邻射线, 上邻射线 = f生成三条相邻透视射线(当前像素, 屏幕尺寸, 相机位置)
    天空颜色 = f绘制地平线与双层云(相机位置, 主观察射线, 角色细节纹理, 地形云层纹理)
    [4] 命中记录 = f分别追踪角色与地形(相机位置, 主观察射线)
    如果 命中记录存在:
        命中点 = 相机位置 + 命中记录.射线距离 * 主观察射线
        命中法线 = f用四次总场查询估计法线(命中点, 0.001 * 命中记录.射线距离)
        横向表面差分, 纵向表面差分 = f投影邻射线到命中切平面(
            主观察射线, 右邻射线, 上邻射线, 命中法线, 命中记录.射线距离
        )
        [5] 环境遮蔽, 太阳阴影 = f查询角色地形遮蔽(命中点, 命中法线, 命中记录.射线距离)
        [6] 材质参数 = f按材质编号构造过滤材质(
            命中记录.材质编号, 命中点, 命中法线,
            横向表面差分, 纵向表面差分, 三张输入纹理
        )
        [7] 线性场景颜色 = f合成多源光照与距离雾(
            材质参数, 命中法线, 主观察射线,
            环境遮蔽, 太阳阴影, 命中记录.射线距离
        )
    否则:
        线性场景颜色 = 天空颜色
    gamma颜色 = pow(线性场景颜色, (0.4545, 0.4545, 0.4545))
    曲线颜色 = 0.6 * gamma颜色 + 0.4 * gamma颜色^2 * (3 - 2 * gamma颜色)
    暗角权重 = f计算四边暗角(当前像素 / 屏幕尺寸)
    最终颜色 = (曲线颜色 * 暗角权重, 1)

函数 f查询完整角色距离材质(世界位置: 三维位置<世界空间>) -> 距离材质记录:
    身体距离 = f组合身体颈尾四肢与头部(世界位置)
    皮肤距离 = f从身体平滑挖去眼窝与鼻孔(身体距离, 世界位置)
    眼球距离 = f计算头部局部眼球距离(世界位置)
    指甲距离 = f计算四足指甲最小距离(世界位置)
    最近记录 = f按距离保留材质编号((皮肤距离, 0), (眼球距离, 1), (指甲距离, 3))
    头部局部位置 = f变换世界点到头部局部空间(世界位置)
    纹理位移 = textureLod(角色细节纹理, 3 * 头部局部位置.xy, 0).r
    最近记录.近似距离 -= f按头部方向衰减纹理位移(头部局部位置, 0.01 * 纹理位移)
    返回 最近记录

函数 f查询地形距离材质(
    世界位置: 三维位置<世界空间>,
    当前射线距离: 标量<世界单位>
) -> 距离材质记录:
    地表高度 = -1.97 + 5 * textureLod(地形云层纹理, 0.0004 * 世界位置.xz, 0).r
    远方抬升权重 = smoothstep(100, 500, length(世界位置.xz))
    地表高度 = (地表高度 + 2 * 远方抬升权重) * (1 + 3 * 远方抬升权重)
    如果 世界位置.y - 地表高度 < 0.5 且 当前射线距离 < 100:
        地表高度 += f叠加近景石块与草地起伏(世界位置, 当前射线距离, 角色细节纹理, 地形云层纹理)
    返回 (0.8 * (世界位置.y - 地表高度), 材质编号=2)

函数 f分别追踪角色与地形(
    射线起点: 三维位置<世界空间>,
    射线方向: 单位方向<世界空间>
) -> 命中记录或未命中:
    最近命中 = 未命中
    最近距离上限 = 1500
    角色包围球区间 = f求射线与球区间(射线起点, 射线方向, 中心=(-0.05, 0.45, 0.2), 半径=3.5)
    如果 角色包围球远端 > 0:
        角色行进距离 = max(8, 角色包围球近端为正时的近端距离)
        最多循环 128 次:
            角色记录 = f查询完整角色距离材质(射线起点 + 角色行进距离 * 射线方向)
            如果 角色记录.近似距离 < 0.0001 * 角色行进距离 或 角色行进距离 > 角色包围球远端: 停止角色循环
            角色行进距离 += 0.9 * 角色记录.近似距离
        如果 角色行进距离 < 角色包围球远端:
            最近命中 = (角色行进距离, 角色记录.材质编号)
            最近距离上限 = 角色行进距离
    高空平面距离 = (55 - 射线起点.y) / 射线方向.y
    如果 高空平面距离 > 0: 最近距离上限 = min(最近距离上限, 高空平面距离)
    地形行进距离 = 5
    最多循环 256 次:
        地形记录 = f查询地形距离材质(射线起点 + 地形行进距离 * 射线方向, 地形行进距离)
        如果 地形记录.近似距离 < 0.0001 * 地形行进距离 或 地形行进距离 > 最近距离上限: 停止地形循环
        地形行进距离 += 0.75 * 地形记录.近似距离
    如果 地形行进距离 < 最近距离上限: 最近命中 = (地形行进距离, 材质编号=2)
    返回 最近命中
```

### 逻辑梳理

一句话心智模型：先用独立预算分别追踪复杂角色和纹理高度地形，再在最近命中点重建表面足迹、材质与遮蔽，把一个单 Pass SDF 场景照成动画电影式角色镜头。

1. **准备相机与三张纹理。** 时间驱动相机绕角色缓慢旋转，主、右邻、上邻像素各生成一条世界空间射线；三张 repeat+mipmap 纹理分别在角色位移、皮肤地面材质、地形高度、草地与云层阶段被重复消费，本例没有 Buffer 或上一帧状态。
2. **把角色组织成距离与材质协议。** 身体椭球、二次曲线颈尾、四条分段肢体和头部局部几何先平滑组合，再挖眼窝和鼻孔；眼球与指甲参与最近距离选择，最终每次查询同时产出近似距离和 0、1、3 材质编号。
3. **把地形组织成高度差估计。** 超低频通道2给出大尺度高度并在远方抬升，只有点接近地面且射线距离小于 100 时才加入石块和草地纹理；输出的 `0.8*(y-h)` 是保守的竖直高度差，不是任意坡面的严格欧氏 SDF。
4. **用两条 marcher 竞争最近命中。** 角色先经过半径 3.5 包围球裁剪，在球内最多走 128 步；地形从距离 5 开始最多走 256 步，并把角色命中或 y=55 高空平面作为上限，两者都以 `距离估计 < 0.0001*t` 停止而非固定世界阈值。
5. **命中后恢复法线与像素足迹。** 最近射线距离定位世界点，四次“角色与地形取最小”的总场查询生成法线；右邻和上邻射线再投影到该点切平面，产出世界空间位置差分，下一步用它们给 `textureGrad` 选择 mip。
6. **按用途分配遮蔽预算。** 环境遮蔽固定对完整角色和地形各采 8 点并取较暗者；表面朝太阳时，角色阴影最多 32 步查询删去眼窝等细节的简化场，地形阴影另走最多 32 步，二者都可因遮蔽足够强而提前停止。
7. **从材质编号构造表面参数。** 皮肤用多组三平面纹理并按射线微分过滤，眼球使用头部局部解析花纹，地形读取过滤后的土壤与草地，指甲读取各向缩放三平面纹理；这些结果产出漫反射、镜面强度、粗糙指数和局部遮蔽供照明使用。
8. **合成命中或天空颜色。** 命中材质依次接收太阳直射与高光、近似 SSS、天空光、地面反弹、背光和指数雾；未命中射线则投到 y=1000 云平面做两次四层纹理云采样并混入地平线，最后全画面统一做 gamma、曲线调色和暗角。

### 关键算法

**1. 复杂角色不是单一严格 SDF，而是分层距离估计与材质协议。** `mapArlo()` 用最小半径缩放的椭球估计、线段距离、二次 Bezier 最近距离和 `smin/smax` 组合身体；四次 `leg()` 每次继续拼接大腿、小腿、膝盖、脚掌、脚趾和指甲。`headTransform()` 将世界点绕固定中心按 xy、yz、xz 三次旋转后再构造头部。平滑布尔、变化半径曲线和纹理位移都使结果不再是严格欧氏 SDF；返回 `vec2(distance,material)` 才让眼睛与指甲在同一次最近距离选择中保留独立材质。

**2. 地形是单值高度场估计。** `mapTerrain()` 读取通道 2 的超低频纹理形成远景山势，并按离原点距离抬升远方地平线；只有 `(p.y-h)<0.5 && t<100` 时才读取额外通道 0/2 纹理增加石块与草地。返回 `0.8*(p.y-h)` 是沿世界 y 的高度差缩放，不是点到任意斜坡的欧氏距离；0.8 和后续 0.75 步长共同提供保守余量。

**3. 两条独立 marcher 共享最近深度。** 本例接入 [SDF 光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md) 的命中协议，但角色从距离 8 或包围球近端开始，以 `0.9*d` 推进；地形从距离 5 开始，以 `0.75*d` 推进。两者都使用随距离增长的阈值 `d<0.0001*t`，远处容许更大的世界误差。角色最多 128 次 `mapArlo()`，地形最多 256 次 `mapTerrain()`；没有把地形与角色先合成后统一 march，因而能使用不同包围、步长和预算。

**4. 法线和射线微分在命中后才重建。** `calcNormal()` 的循环固定四次调用 `mapTotal=min(mapArlo,mapTerrain)`，以 `(Sx-Sw,Sy-Sw,Sz-Sw)` 形成前向差分法线。随后 `dposdx=t*(rdx*(rd·n)/(rdx·n)-rd)` 和 y 方向同式估算相邻像素在切平面上的位置差，接入方式对应 [射线微分程序纹理过滤](../公共逻辑/射线微分程序纹理过滤.md)。当邻射线与切平面近平行时分母接近零，源码没有额外钳制。

**5. 完整场、简化场和高度场承担不同遮蔽预算。** 角色包围球与 `mapArloSimple()` 分别对应[粗代理筛选后的局部高精度距离查询](../公共逻辑/粗代理筛选后的局部高精度距离查询.md)中的解析裁剪和用途专用简化场。`calcOcclusionArlo()` 与 `calcOcclusionTerrain()` 各固定采 8 个半球方向；太阳可见时，角色阴影先过同一包围球，再最多 32 步查询 `mapArloSimple()`，它保留身体、颈尾、四肢和头部大形但删掉眼窝、鼻孔等细节；地形阴影最多 32 步并把步长钳制到 `[0.05,10]`。一个最坏命中像素除主追踪外，还会调用完整角色场 12 次（4 法线 + 8 AO）、地形场 44 次（4 法线 + 8 AO + 32 阴影）和简化角色场 32 次。

**6. `textureGrad` 把像素足迹送入三平面材质。** 皮肤最多执行三组 `texcube()`，每组分别采 yz、zx、xy 三个投影，再按 `|N|^4` 混合；地形直接以 `dposdx/dposdy` 调用四次 `textureGrad()`。因此远处或斜视表面的 mip 选择来自显式射线微分，而不是屏幕阶段自动推断。几何追踪中的 `textureLod()` 则固定 LOD 0，角色场每次固定采通道 0 一次，地形场每次 1 到 4 次；按所有条件都成立的理论上限，单个命中像素可超过 1300 次纹理读取，实际数量取决于包围球、地形近景分支和提前停止。

**7. 多源光照和天空共同完成角色镜头。** `shade()` 将太阳漫反射/高光、`fre=1+N·V` 的近似 SSS、天空 dome、地面反弹、背光和指数雾相加；材质编号只改变反射率、镜面强度和纹理，不改变求交协议。天空云先把射线投到 y=1000，再对两处 uv 各执行四层纹理和，差值 `cl2-cl1` 控制暖色云边。它没有独立后处理 Pass，所有镜头统一都在当前像素内完成。

### 难点效果怎样形成

- 角色辨识度来自椭球比例、长颈/尾巴曲线、四肢分段和头部局部细节；皮肤纹理、SSS 与高光只能增强已有轮廓，不能替代这些几何层。
- 去掉角色包围球后，最终几何原则上不变，但每条未指向角色的射线也会进入最多 128 次完整角色求值，纹理和 Bezier 计算成本会显著增加。
- 把阴影查询从 `mapArloSimple()` 替换为 `mapArlo()`，眼窝等细节可能进入阴影，但每步还会增加完整头部、指甲和纹理位移计算；删掉角色阴影则 AO、材质和太阳明暗仍在，角色对自身与地面的定向遮挡消失。
- 去掉射线微分并把 `textureGrad` 换成固定 LOD 采样，角色轮廓和几何光照保留，但远处地形、皮肤斑纹和三平面纹理更容易闪烁或出现错误清晰度。
- 该场景的地面是高度场，角色是组合距离估计；二者都通过保守缩放追踪，不能因为函数名含 `map` 或旧描述写了 SDF 就统一视为严格 SDF。

## 其他信息

### 可复用技巧

- 角色建模可分为身体 ellipsoid、四肢 segment/ellipsoid、尾巴/脖子 Bezier tube、头部局部变换几个模块。
- 用简化 SDF 版本服务阴影查询，可降低复杂角色的额外 raymarch 成本。
- ray differentials 能把 raymarched 命中点的屏幕导数传入纹理采样，改善地形和皮肤纹理的边缘过滤。
- 皮肤颜色可以用位置、法线和纹理噪声混合，形成腹部、鼻子、背部斑纹等区域差异。
- 地形、角色、天空云可以在单 pass 内做出完整构图，但需要严格控制 bounding 和采样成本。

### 局限

- 源码头部明确限制托管、展示、分发、改作、商用/非商用产品使用、NFT 和 AI 训练；只能作为学习笔记与链接引用。
- 角色是固定姿态 fan-art，不是可动画骨骼模型。
- 材质依赖三张纹理输入；本地渲染要确保资源完整。
- 单 pass 高耦合，拆成教学材料时应按 geometry、terrain、filtering、lighting 分段讲。

### 当前代码阅读

代码结构为 single image pass，复杂度为 high。一个 pass 内同时完成角色 SDF、地形高度、ray differentials、材质过滤、阴影/AO、天空云和最终调色。

主要技术归类应收敛为：SDF character modeling、procedural fan-art、Bezier limb/neck/tail SDF、ellipsoid body modeling、terrain height field、ray differentials texture filtering、soft shadow/AO、cartoon material shading、restricted IQ license。

- GLSL 行数：882
- GLSL 字节数：26548
- 主要函数名：`base`, `calcNormal`, `calcOcclusionArlo`, `calcOcclusionTerrain`, `calcShadowArlo`, `calcShadowTerrain`, `cloud`, `det`, `getClosest`, `headTransform`, `leg`, `legSimple`, `mainImage`, `mapArlo`, `mapArloSimple`, `mapTerrain`, `mapTotal`, `raycast`, `render`, `sdBezier`, `sdEllipsoid`, `sdSegment`, `sdSphere`, `setCamera`, `shade`, `smax`, `smin`, `sphIntersect`, `texcube`, `textureImproved`

- bufferReads: 0
- textureSamples: 9
- loops: 7
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 45
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 2:texture /media/a/92d7758c402f0927011ca8d0a7e40251439fba3a1dac26f5b8b62026323501aa.jpg<br>1:texture /media/a/3871e838723dd6b166e490664eead8ec60aedd6b8d95bc8e2fe3f882f0fd90f0.jpg<br>0:texture /media/a/ad56fba948dfba9ae698198c109e71f118a54d209c0ea50d77ea546abad89c57.png | 0:4dfGRr |

核心链路：

- 文件头部声明严格许可限制，并说明这是手工 eyeballing 的 SDF fan-art，没有使用 Pixar 资产。
- `mapArlo` 用 ellipsoid、segment、Bezier tube、smooth min/max 拼出身体、尾巴、脖子、头、嘴、眉毛、眼窝、鼻孔、四肢、脚掌和指甲；`headTransform` 单独控制头部姿态。
- `mapArloSimple` 是简化几何，主要用于阴影等低成本查询。
- `mapTerrain` 用纹理采样构造远景地形高度、石块扰动和草地 mask；`mapTotal` 将角色和地形组合。
- `raycast` 先检查 Arlo 的 bounding sphere，再分别对 Arlo 和 terrain 做 raymarch，减少角色 SDF 的无效求值。
- `shade` 根据 material id 区分 Arlo 皮肤、眼睛、地形和指甲；核心亮点是 ray differentials 计算 `dposdx/dposdy`，再用 `textureGrad`/`texcube` 做抗伪影过滤。
- 光照由太阳、天空 dome、地面 bounce、背光、AO、软阴影、Fresnel/SSS 近似和雾共同组成。

### 教学拆解建议

- 在 UI/检索结果中保留 restricted 标记，AI 调用时只总结机制，不生成可复制源码。
- 单独整理 `mapArlo -> raycast -> shade` 的结构图。
- 如果做角色 SDF 专题，可和 `Happy Jumping`、`Monster` 等 iq 角色样本对照。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：大型场景组织、材质 ID、模块化与镜头、高度场追踪：海面、地形与单值表面、纹理、Cubemap、视频与外部媒体。难度 5，定位：参考样本。

学习说明：

Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景。它把角色建模、地形、纹理过滤和光照全部写在 GLSL 中，尤其适合作为“复杂 SDF 角色如何由 ellipsoid/Bezier/segment 组合出来”和“ray differentials 如何改善 raymarched texture filtering”的学习样本。由于源码许可严格受限，知识库中只作为机制学习和链接引用，不作为可复用代码素材。

学习要点：
- 角色建模可分为身体 ellipsoid、四肢 segment/ellipsoid、尾巴/脖子 Bezier tube、头部局部变换几个模块。
- 用简化 SDF 版本服务阴影查询，可降低复杂角色的额外 raymarch 成本。
- ray differentials 能把 raymarched 命中点的屏幕导数传入纹理采样，改善地形和皮肤纹理的边缘过滤。
- 皮肤颜色可以用位置、法线和纹理噪声混合，形成腹部、鼻子、背部斑纹等区域差异。

练习方向：
- 第一阶段做原创角色骨架。不要复刻原题材，先用一个自定义小生物作为练习对象：身体用 ellipsoid，脖子/尾巴用 Bezier tube，四肢用 segment capsule，头部放在局部坐标系里。目标是学习复杂 SDF 角色的分层组织，而不是学习某个具体角色外形。
- 第二阶段单独拆肢体函数。以一条腿为例，把大腿、小腿、膝盖、脚掌、脚趾、指甲和软连接分别做成 SDF 小件，用 smooth min/max 组合。输出每个子件的 material id 和距离值，帮助理解角色感来自多个简单 primitive 的比例关系。
- 第三阶段建立部位级局部坐标。为头、眼、嘴、四肢、尾巴分别建立局部变换，测试旋转、缩放和偏移如何改变表情与姿态。复杂 SDF 角色的可维护性取决于局部坐标是否清晰，这一节要画出结构树。
- 第四阶段写简化阴影 SDF。为完整角色单独写 simple map 服务 shadow/AO 查询，比较完整 SDF 与简化 SDF 在阴影成本、轮廓误差、接触阴影和穿帮上的差异。这个练习能解释高复杂度角色为什么常需要多套距离场。
- 第五阶段加入 bounding sphere 或 coarse proxy。先用粗略包围体裁掉无效角色求值，再进入精细角色 SDF；记录不同相机距离和屏幕占比下的性能收益。它是单 pass 复杂角色能跑起来的重要工程技巧。
- 第六阶段练 ray differentials。命中后计算相邻屏幕射线差分，把 `dposdx/dposdy` 传给 `textureGrad` 或三平面采样，观察远处地形、皮肤纹理、斑点和噪声的闪烁变化。把普通 `texture` 和带梯度采样并排录屏。
- 第七阶段分层恢复完整镜头。按角色白模、角色材质、地形、天空云、太阳光、天空光、地面反弹、SSS 近似、雾和色调的顺序打开；每层写明它解决的是形体、空间、质感、气氛还是镜头统一问题。
- 第八阶段形成 SDF 角色学习模板。总结为“primitive 组合 -> 局部坐标 -> 简化查询 -> 纹理过滤 -> 光照整合”的路线。受限边界要写清楚：只保留机制抽象、结构图和原创练习，不照搬 fan-art 造型或源码。
- 增加角色 SDF 拆层。分别显示身体 ellipsoid、长颈/尾巴 Bezier tube、四肢 segment capsule、头部局部坐标、眼嘴鼻细节、脚趾/指甲、材质 id 和 smooth union/cut 结果。
- 做表情/姿态参数面板。显示 `headTransform`、头部朝向、眼睛/嘴部局部构造、四肢比例、尾巴曲线和局部变换如何改变最终轮廓。
- 建材质与轮廓可读性对照。关闭纹理/光照只看 silhouette，逐层打开皮肤区域、背部斑纹、眼睛高光、SSS 近似、AO、soft shadow、地形和背景，说明角色识别来自比例与关键特征。
- 做工程边界剖面。对比完整角色 SDF、`mapArloSimple` 简化阴影版本、bounding sphere 裁剪、ray differentials 纹理过滤和三张纹理输入，说明复杂单 pass 角色的性能与资产依赖。
- 前端展示建议：提供 character-shape layer viewer、expression/pose phase graph、silhouette readability compare、material-id debugger、ray-differential texture panel、license/source badge 和“角色结构学习非通用模型资产”提示。

### 二次复查记录

Arlo 是“复杂 SDF 角色场景”的高价值案例，应该放在教学书的高级章节。它不是靠一个巧妙公式生成图案，而是把角色建模、地形、天空、纹理过滤、阴影和调色全部压进单个 Image pass。学习者不应先复制代码，而应先学它的分层组织方式。

角色建模可以拆成几个模块：身体是多个 ellipsoid 的平滑组合，四肢由 segment/ellipsoid/paw/nail 组成，尾巴和脖子用 Bezier tube，头部先通过 `headTransform` 进入局部坐标再构建嘴、眉、眼窝、鼻孔和眼球。`leg` 函数尤其适合教学，因为它展示了一个肢体如何由上肢、下肢、膝盖、脚掌、脚趾和指甲多个 SDF 小件组合成有角色感的结构。

渲染链路上，`raycast` 先用 Arlo 的 bounding sphere 避免无意义地评估复杂角色 SDF；阴影使用 `mapArloSimple` 的简化版本降低成本；地形由 height field 和纹理输入构建。最值得单独成章的是 ray differentials：`render` 计算相邻屏幕射线，`shade` 把命中点差分 `dposdx/dposdy` 传入 `textureGrad` 和 tri-planar `texcube`，让 raymarched 物体上的贴图过滤不至于在边缘和远处严重闪烁。

材质也不是单一 cartoon diffuse。皮肤有腹部、鼻子、背部斑纹、纹理扰动和近似 SSS；眼睛有独立材质和高光；地形有石头/草地混合；整体光照包含太阳、天空 dome、地面 bounce、背光、AO、软阴影和雾。它的独特亮点是“用 SDF 做到接近完整角色镜头”，但也正因为如此，高耦合和许可限制都很强。教学书中应强调机制提炼，不把它当模板工程。

### 质量审计记录

审计结论：这是受限授权的复杂 SDF 角色镜头案例，应放在 geometry.sdf-primitives-composition / advanced character SDF and ray differentials 节点。它的核心价值是展示角色建模、terrain、纹理过滤、简化阴影 SDF 和完整光照如何在单 pass 中协作。

教学拆解应按模块讲：`mapArlo()` 用 ellipsoid、segment、Bezier tube、smooth min/max 和头部局部变换构造身体、长颈、尾巴、四肢、脚趾、眼睛和嘴鼻；`mapArloSimple()` 服务阴影查询，避免每条阴影 ray 都评估完整角色；`raycast()` 先用 bounding sphere 裁掉无效角色求值；`shade()` 计算 ray differentials，把命中点差分传给 `textureGrad/texcube`，解决 raymarched 表面纹理过滤和远处闪烁问题。材质层再叠皮肤区域、眼睛、高光、SSS 近似、地形和天空雾。

质量边界：源码限制托管、分发、改作、产品使用、NFT 和 AI 训练；题材也是 fan-art。手册中应只做机制抽象和结构图，不把它作为可复制角色模板。
