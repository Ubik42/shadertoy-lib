# Volumetric lighting

```yaml
id: tdjBR1
name: Volumetric lighting
author: tmst
source_url: https://www.shadertoy.com/view/tdjBR1
local_folder: assets/love-top-1000/000415-tdjBR1-Volumetric_lighting
thumbnail: assets/love-top-1000/000415-tdjBR1-Volumetric_lighting/thumbnail.jpg
render_sample: artifacts/render-samples/tdjBR1-Volumetric_lighting.png
deep_status: reviewed_visual_and_code_cubemap_volume_lighting_quality
```

## 简介

一个体积数据光照实验。它把 cubemap 当作 3D 体素存储：Page 1 写入程序化烟雾密度，Page 2 为每个 voxel 预计算沿光源方向的透射光，最终 Image 从相机方向穿过体积盒，读取 density 和 light amount 做前向 alpha 合成。它适合学习 Shadertoy 中如何模拟 volume 纹理、如何把体积光照拆成预计算 pass，以及为什么体积渲染需要 debug 通道。

## 视觉理解

缩略图是一个放在透明体积盒里的烟云/星云：盒体左侧和顶部边界能看出来，内部有蓝灰、褐色、黑色密度团，右上方向有光穿入后被烟雾吸收，形成明显的体积遮蔽和柔软阴影。它的目标不是做开放天空云层，而是展示“先把 3D 密度和光照存起来，再从相机方向合成”的体积数据管线。

本地截图几乎只是暗灰背景，没有呈现出明显体积云/烟雾。它没有编译报错，但依赖 Cube A 初始化、cubemap 状态、keyboard debug 状态和足够帧数 settle。当前截图只能说明离线默认帧没有读到完整体积页，不能代表原作。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::固定步长前到后体积 Alpha 合成

输入
    当前像素：二维位置，像素空间
    当前Cubemap方向：单位方向，Cube A 各面局部采样方向
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    帧号：整数，当前帧
    鼠标：二维位置与按下状态，像素空间
    随机纹理：二维采样器，256×256、repeat，用于程序密度
    键盘纹理：二维采样器，第0行 A/S/D/F 通道控制调试
    体数据Cubemap_上一帧：Cube A 自反馈采样器，nearest/clamp

输出
    体数据Cubemap_当前帧：Cube A；Page 1 RGBA=(密度,1,1,1)，Page 2 RGBA=(密度,朝光透射率,1,1)
    最终颜色：RGBA，显示空间，alpha=1

核心数据
    体素坐标：三维位置，128³ 离散体素空间，范围=0..127
    体积盒：世界空间轴对齐盒，范围=[-1,1]³，单位=世界单位
    密度：非负标量，介质状态通道，Page 1/2 的 R 通道
    朝光透射率：权重，范围约=0..1，Page 2 的 G 通道
    相机射线：起点与单位方向，世界空间
    累计体积色：预乘 RGBA，线性空间，当前像素相机路径上的前到后累计状态

Pass/模块依赖
    Common：向 Cube A 与 Image 提供体素分页、盒求交、密度和合成函数，不输出纹理
    Cube A_当前帧：读取随机纹理与体数据Cubemap_上一帧；同时生成当前帧 Page 1 和 Page 2
    Image_当前帧：读取 Cube A_当前帧 Page 2 与键盘纹理；声明的随机纹理 iChannel1 在实际路径中未采样

顶层流程
    页号, 体素坐标 = f从Cubemap方向解码体素页(当前Cubemap方向)
    若页号=1：
        当前密度 = f生成程序烟雾密度(体素坐标, 时间, 随机纹理)
        体数据Cubemap_当前帧 = (当前密度, 1, 1, 1)
    若页号=2：
        页面密度 = f读取初始化或历史密度(体素坐标, 时间, 帧号, 随机纹理, 体数据Cubemap_上一帧)
        光源方向 = normalize(光源位置(时间) - f把体素转换到世界位置(体素坐标))
        朝光透射率 = f沿光路累计剩余透射率(体素坐标, 光源方向, 时间, 帧号, 随机纹理, 体数据Cubemap_上一帧)
        体数据Cubemap_当前帧 = f打包密度与透射页(页面密度, 朝光透射率)
    若页号=3：丢弃该 Cube A 片元，输出未定义且没有消费者

    相机射线 = f由自动轨道或鼠标建立体积相机(当前像素, 屏幕尺寸, 时间, 鼠标)
    累计体积色 = f沿相机路径合成体数据(相机射线, 当前像素, 体数据Cubemap_当前帧, 键盘纹理)
    背景颜色 = f生成灰色天空(相机射线.方向)
    最终线性颜色 = 累计体积色 + (1 - 累计体积色.a) * (背景颜色, 1)
    最终颜色 = (f应用暗角(最终线性颜色, 当前像素, 屏幕尺寸), 1)

函数 f从Cubemap方向解码体素页(
    Cubemap方向：单位方向<Cubemap采样空间>
) -> (页号：标识<1=±X,2=±Y,3=±Z>, 体素坐标：三维位置<128³体素空间>):
    [1] 选绝对值最大的方向轴确定页号和正负面
    把 1024² 面拆成 8×8 张 128² 切片；正面映射 x=0..63，负面映射 x=64..127
    返回 页号, (x切片, 切片内y, 切片内z)

函数 f生成程序烟雾密度(
    体素坐标：三维位置<128³体素空间>,
    时间：标量<秒>,
    随机纹理：二维采样器
) -> 密度：非负标量:
    归一位置 = (体素坐标 - 63.5) / 63.5
    [2] 扭曲场 = f采样三层纹理场(各层尺度依次乘0.6、0.3、0.3)
    主场 = f采样三层纹理场(由扭曲场偏移后的坐标)
    主场 = pow(主场, 从盒中心的4次幂渐变到xz边缘的12次幂)
    返回 0.02 + 三段 smoothstep 密度塑形

函数 f读取初始化或历史密度(
    体素坐标：三维位置<128³体素空间>, 时间：标量<秒>, 帧号：整数,
    随机纹理：二维采样器, 体数据Cubemap_上一帧：采样器
) -> 密度：非负标量:
    [3] 若帧号<5：返回 f生成程序烟雾密度(体素坐标, 时间, 随机纹理)
    否则：返回 体数据Cubemap_上一帧 Page 1 的R通道

函数 f沿光路累计剩余透射率(
    起始体素：三维位置<128³体素空间>, 光源方向：单位方向<世界空间>,
    时间：标量<秒>, 帧号：整数, 随机纹理：二维采样器, 体数据Cubemap_上一帧：采样器
) -> 透射率：权重<0..1>:
    起点_世界 = f把体素转换到世界位置(起始体素)
    进入距离, 离开距离 = f求射线与体积盒区间(起点_世界, 光源方向)
    若未命中体积盒：返回 0
    路径距离 = max(0, 进入距离) + min(盒内区间长度, 0.025) * f位置哈希(起点_世界)
    透射率 = 1
    [4] 循环最多150次：
        若路径距离>离开距离 或 透射率<0.05：停止
        样本体素 = f把世界位置转换到体素(起点_世界 + 路径距离 * 光源方向)
        样本密度 = f读取初始化或历史密度(样本体素, 时间, 帧号, 随机纹理, 体数据Cubemap_上一帧)
        样本Alpha = clamp(样本密度 * 10 * 0.025, 0, 1)
        透射率 = 透射率 * (1 - 样本Alpha)
        路径距离 = 路径距离 + 0.025
    返回 透射率

函数 f打包密度与透射页(
    密度：非负标量, 朝光透射率：权重<0..1>
) -> Page2纹素：RGBA:
    [5] 返回 (密度, 朝光透射率, 1, 1)；R/G是Image的有效数据通道，B/A没有消费者

函数 f沿相机路径合成体数据(
    相机射线：起点与单位方向<世界空间>, 当前像素：二维位置<像素空间>,
    体数据Cubemap_当前帧：采样器, 键盘纹理：二维采样器
) -> 累计体积色：预乘RGBA<线性空间>:
    进入距离, 离开距离 = f求射线与体积盒区间(相机射线)
    若未命中体积盒：返回 (0,0,0,0)
    路径距离 = max(0, 进入距离) + min(盒内区间长度, 0.025) * f像素哈希(当前像素)
    累计体积色 = (0,0,0,0)
    [6] 循环最多150次：
        若路径距离>离开距离 或 累计体积色.a>0.99：停止
        样本体素 = f把世界位置转换到体素(相机射线.起点 + 路径距离 * 相机射线.方向)
        密度, 朝光透射率 = f从Page2三线性读取八个邻体素(样本体素, 体数据Cubemap_当前帧)
        若S键按下：朝光透射率=1；随后始终把它向1混合2.5%
        若A键按下：样本颜色=(1,1,1)；否则按密度查程序色
        若D键按下：密度=0.1
        样本Alpha = 密度 * 10 * 0.025
        样本预乘色 = clamp((样本颜色 * 朝光透射率, 1) * 样本Alpha, 0, 1)
        累计体积色 = 累计体积色 + (1 - 累计体积色.a) * 样本预乘色
        路径距离 = 路径距离 + 0.025
    若F键按下：返回 (实际循环次数/150, 实际循环次数/150, 实际循环次数/150, 1)
    否则按0.99归一化末端alpha并返回累计体积色

函数 f由自动轨道或鼠标建立体积相机(
    当前像素：二维位置<像素空间>, 屏幕尺寸：二维尺寸<像素>, 时间：标量<秒>, 鼠标
) -> 相机射线：起点与单位方向<世界空间>:
    [7] 未按鼠标时按时间环绕体积盒，按下时由鼠标映射方位角和极角；相机半径=2.5并朝向世界原点
    返回 当前像素对应的透视射线
```

### 逻辑梳理

一句话心智模型：先把动态烟雾密度和每个体素朝光源的剩余光分页写进 cubemap，再沿相机射线读取这份体数据并做前到后透明度合成。

1. **把 Cubemap 解释成三页体素内存。** Common 接收 cubemap 面方向，把每个 1024² 面拆成 `8×8` 张 `128²` 切片，产出 `128³` 体素坐标；Cube A 和 Image 都用同一地址协议读写 Page 1/2，因此 cubemap 在这里是体数据存储而非环境贴图。
2. **生成当前帧烟雾密度。** Page 1 消费体素坐标、时间和随机纹理，用两组三层纹理场先扭曲再塑形，产出当前帧密度到 R 通道。盒子 xz 边缘使用更高幂指数压低密度，决定烟团集中在体积盒内部。
3. **选择初始化或历史密度。** Page 2 需要沿光路反复查询密度：前 5 帧直接重算当前密度，第 5 帧后改读 Page 1 的上一帧 R 通道。产出是光照预计算所用的密度场；稳定阶段因此降低噪声采样成本，但动态密度与光照之间保留一帧延迟。
4. **为每个体素预计算朝光透射。** 每个 Page 2 体素从自身世界位置朝移动光源最多走 150 个 `0.025` 世界单位样本，把密度转成 alpha 后连乘剩余透射率；离开盒子或透射率低于 `0.05` 即停止。该步产出 Page 2 的 `(R=密度,G=透射率)`，让最终相机积分无需在每个视线样本处再嵌套一条光线。
5. **平滑读取同帧 Page 2。** Image 消费当前帧 Cube A，对每个相机路径样本读取 8 个邻体素并三线性插值，产出连续的密度和透射率。默认最坏 150 个相机样本对应 1200 次 cubemap 查询；S 键可把透射率固定为 1，以隔离体积自遮挡。
6. **沿相机路径累计体积颜色。** 相机射线进入 `[-1,1]³` 后以像素哈希抖动首样本，再用固定 `0.025` 步长前到后累计预乘 RGBA；离盒、累计 alpha 超过 `0.99` 或 150 次预算耗尽时停止。A/D/F 分别隔离颜色、密度和步数，产出可诊断的体积前景。
7. **把体积前景合到最终画面。** 上一步的预乘体积色按剩余透明度覆盖灰色天空，再乘暗角并输出 alpha 1。Image 声明的随机纹理没有进入这条路径，Page 3 也被丢弃，因此缺失这些未消费数据不改变默认像素；Cube A 未充分稳定则会直接让最终体积偏暗或为空。

### 关键算法

**1. Cubemap 分页体素地址。** 对应 `[1]`，`vcubeFromLMN()` 与 `lmnFromVCube()` 在 `128³` lmn 坐标和 cubemap 方向之间双向映射。每页占两个 1024² face，每面 8×8 个 128² 切片；x 切片 `<64` 用正面，其他用负面。nearest/clamp 的 Cube A 通道保证地址读取不跨切片，平滑由 Image 自己完成。

**2. 程序密度生成。** 对应 `[2]`，`fDensity()` 每次调用两次 `fbm()`，每个 `fbm` 做 3 次噪声纹理读取，共 6 次。其尺度是 `0.6→0.18→0.054` 的降频递归混合，不是常见升频 octave；第一场 `d2` 通过三角函数扭曲第二场坐标，盒边 `len2Inf(uvw.xz)` 再把指数从 4 提到 12。

**3. 自反馈初始化协议。** 对应 `[3]`，`getPage1()` 的分支以 `iFrame<5` 为准。初始化阶段 Page 2 每个光线样本现场重算当前帧密度；稳定阶段读取上一帧 Page 1。Page 1 本身每帧仍写当前 `iTime` 密度，Image 则始终消费本帧生成的 Page 2；这不是只初始化一次的静态 volume。

**4. 每体素朝光透射预计算。** 对应 `[4]`，`cubemap.glsl::march()` 输入体素世界点和归一化光向，输出剩余光。固定步长为 `0.025`，样本 alpha 是 `clamp(density×10×step,0,1)`，以乘法递推透射率；盒外、透射低于 5% 或 150 次预算是三类停止。

**5. Page 2 数据契约。** 对应 `[5]`，`doPage2()` 把当前体素的密度放 `.s`、光线透射放 `.t`；`.p/.q` 固定为 1。Page 2 后续读取的是 Page 1 数据，因此 Page 1 和 Page 2 不可交换；Page 3 没有消费者且直接 `discard`。

**6. 相机前到后体积合成。** 对应 `[6]`，流程匹配[固定步长前到后体积 Alpha 合成](../公共逻辑/固定步长前到后体积Alpha合成.md)：盒求交限制区间，首样本按像素哈希抖动，颜色先乘样本 alpha，再由 `blendOnto(front,behind)` 使用剩余透明度累积。相机步长与光步长都为 `0.025`；改 `PERFORMANCE_MODE` 后分别变为 `0.035/0.05`，且关闭八角插值。

**7. 相机、调试与最终合成。** 对应 `[7]`，未按鼠标时相机方位由时间决定，按下时用鼠标角度；A/S/D/F 都通过 keyboard texture 第 0 行读取。march 末尾把 alpha 相对 `QUIT_ALPHA` 归一，再将前景覆盖不透明天空，所以最终输出 alpha 恒为 1。

### 难点效果怎样形成

- **把 3D 数据塞进 cubemap：** 两个 face 存满一个 `128³` page，Page 1/2 分离密度和光照缓存。把 Page 2 改成直接复制 Page 1 密度后，体积形状仍在，但所有体素 `lightAmount` 相同，朝光吸收形成的内部阴影消失。
- **体积自遮挡：** 每个 voxel 预先朝 `LIGHT_POS` 积分剩余光，Image 只做一次查表。按 S 键把光量固定为 1 后密度轮廓不变，暗团和由光路厚度造成的层次明显消失。
- **体素不显块：** Image 对 Page 2 做 8 角三线性插值。启用 `PERFORMANCE_MODE` 后改为单次 nearest 读取，速度提高，但旋转镜头时 128³ 网格台阶和块状边界更容易显现。
- **稳定的前后遮挡：** 相机 march 用预乘 alpha 与 `(1-A)` 合成。删掉剩余透明度后烟团会随样本数过曝，远层穿过近层；只把步长增大却不重调 alpha 时消光也会改变。
- **初始化与反馈：** 前 5 帧重算密度保证 Page 2 不依赖尚未可靠的历史页；强制从第 0 帧读取反馈时，首帧 Page 2 可能读到预览 cubemap 或空数据，最终 Image 会暗、空或带错误页内容。
- **调试闭环：** A/S/D/F 分别固定颜色、光量、密度和步数，能区分“页地址错、密度空、光全灭、步进未入盒”。删掉这些分支不改变默认美术结果，但会显著降低多 Pass 管线的可诊断性。

## 其他信息

### 可复用技巧

- Shadertoy 中可以用 cubemap 分页模拟 3D volume 数据。
- 把光照穿透预计算到体素里，能把最终相机 pass 简化。
- 三线性插值是体素数据可视化的关键，否则 128^3 volume 很容易显块。
- `boxClip` 先求 ray 与体积盒的进入/离开距离，可以避免在空空间浪费步数。
- 键盘切换 debug 通道对理解体积管线很有用，适合前端做教学按钮。

### 局限

- 本地默认截图过暗，需要后续针对初始化帧数和调试键位复核。
- 这更像技术实验，不是完整美术场景；它展示体积光照管线，而不是最终云景美术。
- 依赖 cubemap 状态，批量渲染时容易受 settle time 影响。
- 预计算光照适合单主光和缓慢变化体积；若光源或密度快速变化，Page 2 会成为更新成本。
- 真实工程里应优先使用 volume 纹理 / compute / 3D texture；cubemap 分页主要是 Shadertoy 约束下的技巧。

### 原有 Pass 与数据流

这个 shader 的重点是把体积数据和光照预计算到 cubemap。它和 [Isosurface with SSS](WdjfDG-Isosurface_with_SSS.md) 共享“128^3 density/light-penetration page”的骨架，但最后一步不同：本例不先找等值面，而是沿相机 ray 穿过整个体积盒，把每个 sample 的密度和透射光前向合成。

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:cubemap Cube A<br>1:texture random/noise<br>2:keyboard `/presets/tex00.jpg` | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Cube A | cubemap | `cubemap.glsl` | 0:cubemap self-feedback/previz cubemap<br>1:texture random/noise | 0:4dX3Rr |

数据流可以按四段读：

1. Common 定义 128^3 体数据地址。体积盒是 `[-1,1]^3`，`BOX_N=128`；`lmnFromWorldPos()` / `worldPosFromLMN()` 在世界坐标和 voxel 坐标之间转换；`vcubeFromLMN(page,lmn)` / `lmnFromVCube()` 把一个 volume page 铺到 cubemap 的两个 face 上。
2. Cube A page 1 写介质密度。`fDensity()` 用随机纹理做 3D fbm，叠加低频扭曲、径向衰减和 smoothstep 阈值，生成盒内烟云团块。
3. Cube A page 2 写体积光照缓存。`doPage2()` 先读取当前 voxel 的 density，再从这个 voxel 朝 `LIGHT_POS` march，沿途读 page 1 密度并累计吸收，把 `(density, lightAmount)` 写进 page 2 的 `.st`。
4. Image pass 做相机前向体积合成。`march(camPos,nvCamDir)` 只在体积盒内步进；每步通过 `readLMN()` 从 page 2 读 density/lightAmount，把 density 转为局部 alpha，把 `colormap(density) * lightAmount` 当作烟雾颜色，用 `blendOnto()` 从前往后累积。

这条路径的学习价值在边界判断：它不是普通云层 shader，因为密度和光照先写进 cubemap；它也不是 `Isosurface with SSS` 那种等值面材质，因为最终输出来自整个体积的 alpha 合成，而不是一次表面命中。

### 核心函数与带注释代码

Cubemap 地址系统与 `WdjfDG` 同源：一个 page 占两个 cubemap face，每个 face 放 8x8 张 128x128 slice。这里 cubemap 不是天空盒，而是 Shadertoy 中模拟 3D storage texture 的数据库。

```glsl
vec3 vcubeFromLMN(in int page, in vec3 lmn) {
    // l 是 x 方向 slice；tmn 是 8x8 slice atlas 的格子位置。
    float l = mod(round(lmn.x), 128.0);
    float tm = mod(l, 8.0);
    float tn = mod((l - tm)/8.0, 8.0);

    // mn 是单张 slice 内的 y/z 像素。
    vec2 mn = mod(round(lmn.yz), 128.0);
    vec2 fragCoord = 128.0*vec2(tm, tn) + mn + 0.5;
    vec2 p = fragCoord*(2.0/1024.0) - 1.0;

    // page 1/2/3 分别选择 x/y/z 主轴，正负 face 各装 64 张 slice。
    vec3 fv = page == 1 ? vec3(1.0, p) :
              page == 2 ? vec3(p.x, 1.0, p.y) :
                          vec3(p, 1.0);
    return l < 64.0 ? fv : -fv;
}
```

`fDensity()` 不是简单噪声阈值。`d2` 是低频扭曲场，`d1` 是主密度；`len2Inf(uvw.xz)` 越接近体积盒侧边，`pow()` 的指数越大，密度越容易被压空。最后三段 smoothstep 把柔软噪声变成有团块边界的烟雾密度。

```glsl
float fDensity(sampler2D randSrc, vec3 lmn, float t) {
    vec3 uvw = (lmn - vec3(63.5))/63.5;

    float d2 = fbm(randSrc, vec3(0.6, 0.3, 0.6)*lmn + vec3(0.0, 8.0*t, 0.0));
    float d1 = fbm(randSrc,
        0.3*lmn + vec3(0.0, 4.0*t, 0.0) +
        5.0*vec3(cos(d2*TWOPI), 2.0*d2, sin(d2*TWOPI)));

    // 盒子边缘密度被更强地压低，中心区域保留烟团。
    d1 = pow(d1, mix(4.0, 12.0, smoothstep(0.6, 1.0, len2Inf(uvw.xz))));

    return 0.02
        + 0.2*smoothstep(0.0, 0.02, d1)
        + 0.5*smoothstep(0.02, 0.08, d1)
        + 0.18*smoothstep(0.08, 1.0, d1);
}
```

Cube A 的 page 1/page 2 分工很直接。初始化前 5 帧，page 2 不能假设 page 1 已经写好，所以 `getPage1()` 直接重新计算密度；稳定后再从上帧 cubemap 回读，降低重复计算。

```glsl
vec4 doPage1(vec3 lmn) {
    return vec4(fDensity(iChannel1, lmn, iTime), 1.0, 1.0, 1.0);
}

vec4 getPage1(vec3 lmn) {
    bool isInit = iFrame < 5;
    return isInit ? doPage1(lmn) : texture(iChannel0, vcubeFromLMN(1, lmn));
}
```

Page 2 的 `march()` 是预计算体积光照。它从当前 voxel 的世界位置朝光源方向走，遇到高密度就按 `density * MAX_ALPHA_PER_UNIT_DIST * RAY_STEP_L` 扣掉透射率；透射率低于阈值或离开盒子就停止。

```glsl
float march(vec3 p, vec3 nv) {
    float lightAmount = 1.0;
    boxClip(BOX_MIN, BOX_MAX, p, nv, tRange, didHitBox);

    for (int i=0; i<150; i++) {
        if (t > tRange.t || lightAmount < 1.0-QUIT_ALPHA_L) { break; }

        vec3 lmn = lmnFromWorldPos(p + t*nv);
        float density = getPage1(lmn).s;
        float calpha = clamp(density * MAX_ALPHA_PER_UNIT_DIST * RAY_STEP_L, 0.0, 1.0);

        // 密度越高，沿光路剩下的 lightAmount 越小。
        lightAmount *= 1.0 - calpha;
        t += RAY_STEP_L;
    }
    return lightAmount;
}

vec4 doPage2(vec3 lmn) {
    float density = getPage1(lmn).s;
    float lightAmount = march(worldPosFromLMN(lmn), normalize(LIGHT_POS - worldPosFromLMN(lmn)));
    return vec4(density, lightAmount, 1.0, 1.0);
}
```

Image pass 只读 page 2 的 `.st`：`.s` 是 density，`.t` 是 lightAmount。`getDataInterp()` 手写 8 角三线性插值，避免 nearest 采样让 128^3 体素块直接暴露出来。S 键会把 `lightAmount` 固定为 1，用于观察“没有体积自遮挡”的结果。

```glsl
#define DATA(lmn) texture(iChannel0, vcubeFromLMN(2, lmn)).st

void readLMN(in vec3 lmn, out float density, out float lightAmount) {
    vec2 data = getDataInterp(lmn);

    bool noLight = texelFetch(iChannel2, ivec2(KEY_S,0), 0).x > 0.5;
    lightAmount = noLight ? 1.0 : data.t;
    lightAmount = mix(lightAmount, 1.0, 0.025);
    density = data.s;
}
```

最终相机 march 是前向 alpha 合成。`boxClip()` 先求 ray 进入/离开体积盒的区间；循环里每步读 density/light，A 键把颜色固定为白色，D 键把密度固定为 0.1，F 键显示步数。`color.a > QUIT_ALPHA` 时提前退出，避免在几乎不透明的烟雾后继续采样。

```glsl
for (; i<150; i++) {
    if (t > tRange.t || color.a > QUIT_ALPHA) { break; }

    readLMN(lmnFromWorldPos(p + t*nv), density, lightAmount);

    vec3 cfrag = noColor ? vec3(1.0) : colormap(0.7*density+0.8);
    density = noDensity ? 0.1 : density;

    float calpha = density * MAX_ALPHA_PER_UNIT_DIST * RAY_STEP;
    vec4 ci = clamp(vec4(cfrag * lightAmount, 1.0) * calpha, 0.0, 1.0);
    color = blendOnto(color, ci);

    t += RAY_STEP;
}
```

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：纹理、Cubemap、视频与外部媒体、读 ShaderToy 工程、拆函数与调试。难度 5，定位：进阶样本。

学习说明：

一个体积数据光照实验。它把 cubemap 当作 3D 体素存储：Page 1 写入程序化烟雾密度，Page 2 为每个 voxel 预计算沿光源方向的透射光，最终 Image 从相机方向穿过体积盒，读取 density 和 light amount 做前向 alpha 合成。它适合学习 Shadertoy 中如何模拟 volume 纹理、如何把体积光照拆成预计算 pass，以及为什么体积渲染需要 debug 通道。

学习要点：
- Shadertoy 中可以用 cubemap 分页模拟 3D volume 数据。
- 把光照穿透预计算到体素里，能把最终相机 pass 简化。
- 三线性插值是体素数据可视化的关键，否则 128^3 volume 很容易显块。
- boxClip 先求 ray 与体积盒的进入/离开距离，可以避免在空空间浪费步数。

练习方向：
- 第一阶段先把 cubemap 地址系统可视化。把 `vcubeFromLMN()` 与 `lmnFromVCube()` 的结果画成坐标色、slice 编号和 face 编号，确认 128^3 voxel 如何分页铺到 cubemap face；这一步是读懂体积数据存储的入口。
- 第二阶段只生成密度页。Cube A page 1 写入 `fDensity()`，导出 XY/XZ/YZ 三组切片，观察 fbm 扭曲、径向衰减、smoothstep 阈值和空区域；先确保体数据本身有内容，再谈光照。
- 第三阶段实现密度三线性读取。写 `getDataInterp()` 手动取 8 个角插值，并和 nearest 采样比较块状感、边界平滑度和成本；128^3 体素如果没有插值，很容易显出离散台阶。
- 第四阶段预计算光照页。Cube A page 2 对每个 voxel 沿 `LIGHT_POS` march，把透射率写成 `lightAmount`；和相机 pass 每个 sample 实时二次 march 对比成本，理解为什么要把体积光照拆成预计算 pass。
- 第五阶段实现相机合成。Image pass 用 `boxClip()` 求 ray 与体积盒 near/far，只在盒内步进；每步读取 density/light amount，用 `blendOnto()` 前向 alpha 合成，单独显示 transmittance、scattering 和最终颜色。
- 第六阶段复现 debug 键。A/S/D/F 分别关闭颜色、关闭光照、固定密度、显示步数或类似调试模式，用它们排查本地过暗、初始化不足、体积盒未命中和光照页未写入等问题。
- 第七阶段测试分辨率和步数。比较 64^3、128^3、不同相机步长和不同光照步数下的块状感、噪声、亮度和性能；把它作为 Shadertoy 中模拟 3D texture 的工程边界案例。
- 最后将它归为 cubemap volume lighting workaround：体素地址编码、密度页、预计算光照页、相机前向合成四个阶段必须分开教学，最终样张偏暗不影响其架构学习价值。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：Top 200 复查候选；依赖 Cube A 的体素页写入、keyboard ASDF debug 状态和 cubemap 反馈，本地默认截图过暗。
- Pass / 状态结构：Common 定义 128^3 voxel 到 cubemap 的分页映射、`fDensity`、`blendOnto` 和键盘常量；Cube A 的 page 1 存 density，page 2 沿 `LIGHT_POS` march 后存 light penetration；Image pass 用 `readLMN` 从 page 2 读取 density/lightAmount 并做前向体积合成。
- 资源判断：没有外部模型资源；体积形态由 `fDensity` 的 fbm 和径向密度曲线生成，外部输入主要是随机纹理、keyboard 和 cubemap 历史。
- 预览边界：如果 cubemap 没有经历足够初始化帧，Image 只会读取到不完整 density/light 页，表现为暗灰或近空画面。
- 教学定位：放入“体积渲染 / Cubemap 体素存储 / 预计算透射光 / Volume Debug 通道”章节；后续应单独导出 Cube A page 1 density、page 2 lightAmount 和最终 Image。

### 质量审计记录

这篇应归到“体素体积存储 / cubemap 分页 / 预计算透射光”。本地样张仍然偏暗，不能作为最终视觉质量依据；但源码结构完整，能明确判断它是体积渲染管线实验，而不是开放天空云或普通屏幕雾效。

核心证据在 Common、Cube A 和 Image 的分工。Common 定义 `BOX_N=128`、`vcubeFromLMN()`、`lmnFromVCube()`，把 128^3 voxel 页打包到 cubemap face；`fDensity()` 用 fbm 和径向曲线生成烟雾密度。Cube A 中 page 1 写 density，page 2 对每个 voxel 朝 `LIGHT_POS` march，把透射率写成 `lightAmount`。Image 通过 `getDataInterp()` 三线性读取 page 2，再在相机 ray 上做前向 alpha 合成 `blendOnto()`。

教学上要把它当“Shadertoy 约束下的 volume 纹理/lighting workaround”：先讲体素地址编码，再讲密度页和光照页，最后讲相机合成和 A/S/D/F debug 键位。源码未见标准许可证声明；知识库可学习架构，但复用整段代码前需要确认授权。
