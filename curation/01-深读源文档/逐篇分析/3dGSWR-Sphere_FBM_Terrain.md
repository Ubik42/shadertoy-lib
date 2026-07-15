# Sphere FBM Terrain

```yaml
id: 3dGSWR
name: Sphere FBM Terrain
author: iq
source_url: https://www.shadertoy.com/view/3dGSWR
local_folder: assets/love-top-1000/000144-3dGSWR-Sphere_FBM_Terrain
thumbnail: assets/love-top-1000/000144-3dGSWR-Sphere_FBM_Terrain/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_restricted
```

## 简介

Sphere FBM Terrain 的核心不是“噪声高度地形”，而是“由随机球体构成的多尺度 SDF 地形”。它展示了 SDF fBm 可以避免传统高度场在悬垂、凹洞、遮挡处的 marching artifact；同时也展示了在高成本 raymarching 中用 ray differentials 和 temporal reprojection 稳定画面的工程做法。

## 视觉理解

Sphere FBM Terrain 是一个写实山地/湖泊/天空场景：镜头在低矮岩脊和远处山谷之间移动，画面重点是凹凸密集、阴影很深的岩石地貌，而不是传统 heightmap 地形。

原始标签包括：3d, terrain, sphere, spherenoise。

原始描述线索：Creating a terrain using only sphere SDFs doesn't suffer from marching artifacts. Article about this technique: [url]https://iquilezles.org/articles/fbmsdf/fbmsdf.htm[/url]. Video render: [url]https://www.youtube.com/watch?v=mCdlfdpN-AM[/url]

这篇适合作为“用真实体积 SDF 组织地形细节”的学习样本：它把一组随机半径球体距离场做成 fBm，而不是把高度噪声贴到平面上。缩略图里的岩石质感主要来自这种 sphere SDF fBm、软阴影、AO、雾和贴图过滤的组合。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::多频信号叠加
引用 公共逻辑::随机积分的跨帧累积与历史有效性

函数 f单层球簇距离(三维点):
    [1] 对所在网格单元8个角点生成半径0..0.7的随机球
    返回 点到8个球表面的最小距离

函数 f球体SDF多尺度组合(三维点, 像素阈值, 初始距离):
    距离 = 初始距离；累计形变 = 0；尺度 = 1
    [2] 最多循环11层:
        如果 距离 > 0.866*尺度 或 尺度 < 像素阈值: 结束
        新层 = 尺度 * f单层球簇距离(层坐标)
        新层 = f平滑最大(新层, 距离-0.1*尺度, 0.3*尺度)
        距离 = f平滑最小(新层, 距离, 0.3*尺度)
        层坐标 = f旋转并放大2倍(层坐标)
        尺度 *= 0.415；累计形变 += 距离；层坐标.z -= 4.33*累计形变*尺度
    返回 (距离, 累计形变)

函数 f场景距离(世界点, 当前射线距离):
    基底 = f到半径250大球面的距离(世界点)
    地形 = f球体SDF多尺度组合(世界点, 当前射线距离*0.0005, 基底)
    湖面 = f取最大值(世界点.y-湖高, 世界点.xz长度-5)
    返回 湖面更近 ? (湖面, 水材质与水深信号) : (地形距离, 地形材质信号)

函数 fBufferA当前样本(像素):
    子像素偏移 = 8×8帧格抖动 + 正弦偏移
    相机和湖高 = f按75秒内5个15秒镜头设置(iTime)
    天空 = f用9层纹理fBM生成远云()
    [3] 地形命中 = f最多推进512次(步长=1.5*场景距离, 精度=0.0005*t, 远端=15, y=0.25裁界)
    如果 命中:
        法线 = f四面体差分场景距离()
        屏幕导数 = f由相邻射线与命中平面求世界点导数()
        [4] 颜色 = f材质纹理AO三路软阴影与雾(命中点, 材质ID, 屏幕导数)
    否则: 深度=1000
    返回 当前颜色与深度

函数 fBufferA历史更新(像素, 当前样本, 上一帧A):
    旧相机 = f读取上一帧A首行3个矩阵纹素()
    历史UV = f把当前世界命中点投到旧相机并撤销当前抖动()
    [5] 普通像素 = f混合(f采样上一帧A(历史UV), 当前颜色, 当前权重0.25)
    首帧把历史色替换为当前色
    首行前3个像素改写为当前相机矩阵
    返回 普通像素或相机状态

函数 fImage(当前A):
    [6] 颜色 = f曝光偏移、通道校正、暗角和正弦抖色(f读取当前A)
    返回 (颜色, 1)
```

### 逻辑梳理

1. `sdBase()` 不读高度图：它在当前三维网格单元的 8 个角点生成随机半径球，并取最近球面距离。
2. `sdFbm()` 最多组合 11 个旋转倍频尺度，以 smooth max 把新球限制在已有地形附近，再以 smooth min 并入，因此可形成悬垂与凹洞。
3. `map()` 先给半径 250 的大球面基底，再加入球簇地形；有限半径湖面进入同一距离查询，并以返回值第二分量的符号区分水和地形。
4. Buffer A 的主射线最多 512 步，命中后用 4 次场查询求法线、最多 8 次 AO 查询，以及最多三条各 256 步的软阴影路径着色。
5. 相邻像素射线在命中切平面上产生 `dposdx/dposdy`，交给岩石纹理的 `textureGrad`；水面波法线仍用普通纹理采样。
6. Buffer A 自反馈保存上一帧颜色和首行 3 个相机矩阵纹素；当前世界点回投旧相机后，以旧色 0.75、当前色 0.25 做固定权重时间平均。
7. Image 不再查询几何，只做曝光式校正、通道调整、暗角和廉价 dithering；源码许可仅允许机制学习、链接和未改截图引用。

### 关键算法

**1. 八角点随机球基础场。** `sph()` 对网格角点哈希出 `r=0.7*w²`，`sdBase()` 固定调用 8 次并取最小值。输入和输出都在三维空间，所以同一 `xz` 可有多个表面；这正是它与单值高度场的边界。哈希半径接近 0 时该角点影响很小，球簇也不是连续噪声位移。

**2. 带空间约束和 LOD 的 SDF fBm。** 参见[多频信号叠加](../公共逻辑/多频信号叠加.md)。矩阵 `m` 同时旋转并把层坐标放大 2 倍，世界尺度 `s` 每层乘 `0.415`。`d>s*0.866` 表示该尺度球体已不可能影响当前距离，`s<th` 则按 `th=t*0.0005` 丢弃亚像素层。每个有效 octave 支付 8 个球距离；`smax(...,0.3s)` 限制漂浮细节，`smin(...,0.3s)` 控制岩块接缝。

**3. 过步进的统一场景 raycast。** `raycast()` 先用 `y=0.25` 平面收紧 0..15 区间，再最多循环 512 次；停止条件是 `abs(h.x)<0.0005*t` 或 `t>tmax`，推进为 `t+=1.5*h.x`。返回材质 ID 1/2 和距离信号。1.5 倍 overstep 依赖场函数足够接近保守距离；把它用于普通高度差会穿面。

**4. 命中后的过滤与遮蔽预算。** 法线固定 4 次 `map()`；AO 最多 8 次并在累积超过 8 时早停。天空遮蔽、反射遮蔽、太阳阴影可分别调用上限 256 的 `calcSoftShadow2/calcSoftShadow`，各自以遮蔽值或远端退出。`calcDpDxy()` 用射线与切平面交点关系得到世界导数，两次 `textureGrad` 以 1×、6×尺度采岩石纹理，减轻移动镜头下远景闪烁。

**5. 固定权重重投影。** 参见[随机积分的跨帧累积与历史有效性](../公共逻辑/随机积分的跨帧累积与历史有效性.md)。抖动为 64 帧格点序列，当前点由深度还原并投到上一帧相机，历史更新是 `mix(old,current,0.25)`，等效短记忆 EMA。实现只排除历史地址落入首行状态区并处理 `iFrame==0`，没有屏外、深度、法线、材质或 15 秒切镜验证；切镜和湖高突变时可能拖影。状态像素也先执行完整渲染再在末尾覆盖，存在少量死成本。

**6. 显示层与历史层分离。** Image 读取当前 A 后执行 `max(1.4*col-0.17,0)`、绿蓝微调、暗角及振幅 `1/512` 的正弦抖色。后期没有回写历史，符合先稳定、后显示的协议。删除 Image dithering 只会增加低位色带，不改变几何和时间累积；关闭重投影则会暴露子像素抖动与高频 SDF/纹理闪烁。

### 难点效果怎样形成

- **体积岩山而非噪声山皮。** 大球面给整体地表，8 球基础场给团块，11 层 smooth max/min 逐级切削和并入。把 `sdFbm()` 替换成大球面后，湖仍能命中，但悬垂、洞口和岩块全部消失。
- **湖面与岩体共用交点。** 圆盘约束的水平面直接参与 `map()`，材质 ID 决定波纹、泡沫、深度色和高光。删除湖面分支只移除水，不需改 raycast 协议。
- **近远细节稳定。** 距离相关 LOD 控制 SDF octave，ray differentials 控制纹理 mip，重投影积累 64 帧抖动样本；三层分别解决几何成本、材质闪烁和时间噪声。只关 `USE_RAYDIFFS` 时几何不变，但远景纹理更易游动。
- **深凹处仍有层次。** 随机 AO、天空/反射/太阳软阴影与距离雾共同读出凹洞。删除 AO 会抬亮微小缝隙；删除软阴影则大尺度遮挡与水面反射遮蔽同时减弱，体积感下降更明显。

## 其他信息

### 可复用技巧

- 用球体 SDF 的多尺度 smooth min/max 叠加，可以生成比 heightmap 更具体积感的岩石地形。
- 把湖面当作同一 `map` 的另一个距离对象，并通过命中 id 切换材质，能避免另写一套求交。
- 对 raymarched 命中点使用 ray differentials，再用 `textureGrad` 采样地表纹理，是减少远景闪烁的高价值技巧。
- temporal reprojection 不一定要完整 motion vector；把上一帧相机矩阵存进 buffer 顶部像素，也能做低成本颜色积累。
- 先由核心 SDF 产出形体，再用少量纹理做材质细节，是“程序几何 + 素材纹理”的实用组合。

### 局限

- 源码头部明确声明禁止托管、展示、分发、改作、商用/非商用产品使用、NFT 和 AI 训练；知识库只保留机制学习、链接和截图级引用。
- 512 步 raymarch + 阴影/AO + reprojection 对性能要求高，不适合作为实时网页默认效果直接复刻。
- 相机、光照和湖面高度由 `sceneSetup` 写死，适合电影镜头，不是可交互地形编辑器。
- 地表材质仍依赖外部纹理输入；没有纹理时地形几何仍成立，但岩石/水面细节会明显减弱。

### 二次复查记录

Sphere FBM Terrain 是“真实 SDF 体积地形”章节的核心样本，应和普通 heightmap terrain 明确区分。heightmap 地形只能表达每个 xz 一个高度；这里的 `sdFbm` 是三维距离场，能表达凹陷、悬垂、遮挡和更像岩石团块的地貌。它的学习价值在于展示 IQ 的 fbmSDF 思路如何落到完整镜头里。

`sph` 在网格角点生成随机半径球，`sdBase` 取当前 cell 八个角点球距离的最小值，得到一层由随机球体拼出的距离场。`sdFbm` 再通过旋转缩放矩阵重复采样多 octave，用 `smax` 把新细节限制在已有地形附近，用 `smin` 合并到当前距离。这个过程不像噪声高度叠加，而是在三维空间不断加入小球形凹凸，因此 raymarch 得到的是体积岩面。

工程上它也很值得教。`raycast` 最多 512 步，并根据距离精度 `precis * t` 判断命中；湖泊被插入同一个 `map`，用 material id 区分地面和水面。命中后 `calcDpDxy` 把相邻屏幕射线转成命中点导数，再把 `textureGrad` 用到岩石/水面纹理，避免远处纹理闪烁。`USE_REPROJECTION` 则把上一帧相机矩阵写入 buffer 顶部像素，再把当前世界点投回上一帧做颜色混合。

教学手册应把它拆成四层：球体 SDF fBm 生成形体；raymarch/soft shadow/AO 得到空间遮挡；ray differentials 和纹理提供材质细节；reprojection 稳定电影镜头。由于许可限制，适合做机制讲解和结构图，不适合生成可复制源码模板。

### 质量审计记录

审计结论：这是受限源码的真实体积 SDF 地形案例，只能保留机制分析和原始链接。它应作为 “heightmap terrain vs true SDF terrain” 的核心对照样本。

教学拆解应分四层：`sph/sdBase` 在网格角点生成随机半径球体距离，`sdFbm` 多 octave 旋转缩放并用 smooth min/max 组合成立体岩面；`map/raycast` 将球面基底、SDF fBm 和湖面并入同一距离场；`calcNormal/AO/softShadow` 建立遮挡；`calcDpDxy + textureGrad` 做 ray differentials 纹理过滤，`USE_REPROJECTION` 用上一帧相机矩阵回投稳定画面。

质量边界：源码明确禁止托管、分发、改作、产品使用和 AI 训练；512 步 raymarch 和阴影/AO 成本高。手册中应只总结球体 SDF fBm、ray differential filtering 和 reprojection 三个机制。

### 原有教学拆解（归档）

#### Pass 与数据流

代码结构为 Buffer A 渲染/积累 + Image 调色后处理，复杂度为 high。Buffer A 是核心渲染 pass，Image 只做读取、调色、暗角和轻微 dithering。

主要技术归类为：restricted educational reference、sphere SDF terrain、volumetric SDF fBm、raymarching、ray differentials filtering、temporal reprojection、terrain/lake material split、soft shadow/AO、fog、texture-assisted material detail。

- GLSL 行数：614
- GLSL 字节数：17665
- 主要函数名：`calcDpDxy`, `calcNormal`, `calcOcclusion`, `calcSoftShadow`, `calcSoftShadow2`, `fbm`, `fog`, `mainImage`, `map`, `raycast`, `refVector`, `sceneSetup`, `sdBase`, `sdFbm`, `setCamera`, `smax`, `smin`, `sph`, `sphIntersect`

- bufferReads: 1
- textureSamples: 10
- loops: 6
- noiseMentions: 7
- raymarchMentions: 1
- sdfMentions: 8
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 1:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png<br>2:texture /media/a/79520a3d3a0f4d3caa440802ef4362e99d54e12b1392973e4ea321840970a88a.jpg<br>0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

核心链路：

- `sph` 在网格顶点生成随机半径球体距离，`sdBase` 取 8 个角点球体的最小距离，得到单 octave 的球体距离场。
- `sdFbm` 用旋转缩放矩阵反复采样 `sdBase`，通过 `smin`/`smax` 合并不同尺度的球体距离，形成可凹陷、可遮挡的三维体积地形。
- `map` 先给一个大球面基底，再叠加 `sdFbm`；湖泊通过 `p.y - gLakeHei` 和半径限制插入到同一距离场中，并用 material id 区分地形/水面。
- `raycast` 最多 512 步沿距离场推进，并用上界平面裁剪可见空间；命中后 `calcNormal`、`calcOcclusion`、`calcSoftShadow`/`calcSoftShadow2` 给出法线、AO、天空遮蔽和反射阴影。
- `USE_RAYDIFFS` 分支计算相邻 ray differential，再把 `textureGrad` 用在地表/水面纹理采样上，降低远处岩石和湖面纹理闪烁。
- `USE_REPROJECTION` 把上一帧相机矩阵写在 buffer 顶部像素，并按世界命中点回投上一帧颜色，用 `mix(ocol, col, 0.25)` 做时间稳定。
- `sceneSetup` 每 75 秒切换多段镜头、湖面高度和太阳方向；`Image` pass 只做曝光式调色、暗角和廉价 dithering。

#### 核心函数与带注释代码

`sph()` 和 `sdBase()` 是这篇和普通 heightmap 的分界线。它不是在 `xz` 上取高度，而是在 3D 网格八个角点放随机半径球，返回当前位置到最近球体的距离：

```glsl
float sph(vec3 i, vec3 f, vec3 c)
{
    vec3  p = 17.0*fract((i+c)*0.3183099+vec3(0.11,0.17,0.13));
    float w = fract(p.x*p.y*p.z*(p.x+p.y+p.z));
    float r = 0.7*w*w;
    return length(f-c) - r; // 到 cell 角点随机球的距离
}
```

`sdBase(p)` 对当前 cell 的 8 个角点调用 `sph()` 并取最小值，所以一层基础形体已经是三维球体集合。它天然可以形成凹陷、遮挡和局部悬垂；这正是 `Terrian` 或 `Elevated` 这类 `y=h(x,z)` 无法表达的部分。

`sdFbm()` 把基础球体距离场做多 octave 组合。每层先判断是否还值得采样：`d>s*0.866` 表示当前距离已经远过该尺度可能影响的范围，`s<th` 表示小于当前像素/距离阈值；满足任一条件就提前退出。

```glsl
float n = s * sdBase(q);
n = smax(n, d - 0.1*s, 0.3*s); // 限制新细节不要离当前地形太远
d = smin(n, d,       0.3*s);   // 把这一层球体细节并入距离场
q = m * q;
s = 0.415 * s;
```

`smax` 像切削，避免小球体在空中到处生成；`smin` 像平滑并入，把新尺度岩块合到现有地形。改 `0.3*s` 会直接改变岩体接缝硬度；改 `s=0.415*s` 会改变细节尺度衰减和成本。

`map()` 先给一个大球面基底，再调用 `sdFbm()`，最后把湖面作为第二种距离对象插入同一场景。返回值的 `x` 是距离，`y` 既参与材质/遮蔽，也用负值标识水面：

```glsl
float d = length(p-vec3(0.0,-250.0,0.0))-250.0; // 大尺度地表基底
vec2 dt = sdFbm(p, dis*precis, d);
float dp = p.y - gLakeHei;
dp = max(dp, length(p.xz)-5.0);                 // 有半径限制的湖面
if(dp < dt.x) { dt.y = -abs(dp-dt.x+...); dt.x = dp; }
return dt;
```

`raycast()` 最多 512 步，命中后返回 `vec3(t, abs(h.y), materialId)`：`materialId` 为 1 表示地形，为 2 表示水。这里可以 overstep `t += h.x*1.5`，因为 `map` 是真正的三维距离场近似；这和 height-field 的符号跨越/二分读法不同。

画质工程有两条主线。第一条是 ray differentials：当前像素和相邻像素的 ray 命中同一表面后，`calcDpDxy()` 估计命中点在世界空间的导数，再交给 `textureGrad` 采样岩石/水面纹理：

```glsl
calcDpDxy(ro, rd, rdx, rdy, t, nor, dposdx, dposdy);
vec3 te1 = textureGrad(iChannel2, pos.xz, dposdx.xz, dposdy.xz).xyz;
```

相机移动时，远处纹理不会因为普通 `texture()` 的隐式导数失效而闪烁。第二条是 reprojection：Buffer A 顶部 3 个像素保存当前相机矩阵，下一帧把当前世界命中点投回旧相机，并和历史颜色混合：

```glsl
mat4 oldCam = mat4(textureLod(iChannel0, vec2(0.5,0.5)/iResolution.xy, 0.0), ...);
vec4 wpos = vec4(ro + rd*t, 1.0);
vec2 spos = 0.5 + 0.5 * (fl*(wpos*oldCam).xy/(wpos*oldCam).z) * vec2(asr,1.0);
col = mix(textureLod(iChannel0, spos, 0.0).xyz, col, 0.25);
```

这套稳定化只适合镜头连续移动。快速切镜、湖面高度变化或错误的旧相机矩阵会导致 ghosting，所以教学中应把它作为“高成本 SDF 场景的画质工程”，而不是普通颜色平均技巧。

#### 教学拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景。辅助关联：SDF 基元、布尔组合与 Raymarching、多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体。难度 5，定位：参考样本。

学习说明：

Sphere FBM Terrain 的核心不是“噪声高度地形”，而是“由随机球体构成的多尺度 SDF 地形”。它展示了 SDF fBm 可以避免传统高度场在悬垂、凹洞、遮挡处的 marching artifact；同时也展示了在高成本 raymarching 中用 ray differentials 和 temporal reprojection 稳定画面的工程做法。

学习要点：
- 先把它和 heightmap terrain 分开理解：`sdBase/sdFbm` 是三维球体 SDF fBm，能生成悬垂、凹洞和遮挡，不是每个 xz 只有一个高度。
- `sph` 在网格角点生成随机球，`sdBase` 取八角点最小距离，`sdFbm` 再用旋转缩放和 smooth min/max 叠加多尺度岩石体积。
- 湖面被插入同一个 `map`，通过 material id 与地形共用 raymarch、法线、AO 和阴影链路，体现了 SDF 场景的对象合并方式。
- `calcDpDxy + textureGrad` 把相邻屏幕射线变成命中点导数，用来稳定岩石和水面纹理，这是高成本 raymarch 场景的关键画质工程。
- `USE_REPROJECTION` 把上一帧相机矩阵写到 buffer 角落，再用世界命中点回投做颜色积累；源码权限严格，教学应只分析机制和结构。

练习方向：
- 写一个 `sdBase` 最小实验：在一个 cell 的八个角点放随机半径球，并输出最近角点、随机半径、原始距离和 cell 边界；先确认岩石团块来自三维体积最小距离，而不是 heightmap 高度扰动。
- 在 `sdBase` 上叠两到三层旋转缩放 fBm，分别显示单层、多层、`smin` 合并和 `smax` 切削结果；记录旋转矩阵、尺度倍率和平滑半径怎样影响洞穴、悬垂和岩块厚度。
- 把水平湖面作为第二种 material id 插进同一个 `map`，调试地形/水面命中 id、法线、AO 和反射方向；重点理解 SDF 场景里水面不是单独屏幕特效，而是 raymarch 对象的一部分。
- 给命中点实现 `calcDpDxy + textureGrad`，并和普通 `texture` 采样做远景对照；用录屏观察相机运动时岩石和水面纹理的闪烁、糊化和稳定性差异。
- 单独复刻 AO、软阴影和 reprojection：先关掉 reprojection 看噪声/闪烁，再把上一帧相机矩阵写入 buffer 顶部像素做颜色积累，理解高成本 raymarch 场景的画质工程。
- 教学手册中把它和 height-field terrain 并排讲：对比悬垂、洞穴、湖面合并、512 步成本、材质过滤和源码权限边界；知识库只保留机制学习与链接，不做改作分发。
- 增加 true SDF terrain 调试切片。沿 y 或相机方向显示 `sdBase`、`sdFbm`、球面基底和湖面距离，帮助学习者看到悬垂/凹洞来自三维距离场，而不是高度贴图的明暗错觉。
- 做 `smin/smax` 合并表。分别渲染直接 min、smooth min、smooth max 限制、多 octave 组合四种结果，记录岩体厚度、洞口边缘、噪声侵蚀和 raymarch 稳定性的变化。
- 做 material id 可视化。把地形、水面、远裁剪、天空分别用纯色显示，并附上命中距离、法线和 AO，避免学生把湖面误认为后处理反射层。
- 做 reprojection 失败案例。快速切镜头、改变湖面高度、改变分辨率和关闭上一帧相机矩阵存储，记录 ghosting、拖影和闪烁，说明 temporal 稳定不是免费增强。
- 前端学习页建议只展示机制拆解与链接引用：`sdBase -> sdFbm -> map material id -> ray differentials -> reprojection` 五步流程图，不提供可改作源码模板，符合这条的权限边界。

- 增加八角点 sphere cell inspector。显示当前 cell、8 个角点随机半径球、最近球距离、cell 边界和 `sdBase` 结果，让用户理解地形基础不是 height noise。
- 做 `sdFbm` 体积切片。沿 y/相机方向显示单 octave、多 octave、`smin` 合并、`smax` 限制、球面基底与最终地形距离，突出悬垂和凹洞来自三维 SDF。
- 建 material/raycast 调试。用纯色显示地形、水面、天空、远裁剪命中 id，并展示命中距离、法线、AO、soft shadow 和湖面反射方向。
- 做画质工程面板。比较普通 `texture` 与 `textureGrad`，展示 ray differentials、上一帧相机矩阵、world hit reprojection、temporal mix、ghosting/闪烁失败案例。
- 前端展示建议：仅提供机制拆解与原始链接引用，展示 sphere-cell inspector、SDF-fBm slice stack、material-id viewer、ray-differential/reprojection panel、restricted-license badge 和“不提供可改作源码模板”提示。
