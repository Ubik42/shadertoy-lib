# Eroded Terrain Noise

```yaml
id: MtGcWh
name: Eroded Terrain Noise
author: clayjohn
source_url: https://www.shadertoy.com/view/MtGcWh
local_folder: assets/love-top-1000/000125-MtGcWh-Eroded_Terrain_Noise
thumbnail: assets/love-top-1000/000125-MtGcWh-Eroded_Terrain_Noise/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_eroded_terrain_noise_mit_mixed
```

## 简介

一个用解析导数噪声模拟侵蚀沟壑的 procedural terrain noise 样本。Buffer A 负责生成高度和导数，Image 默认展示灰度 heightmap，也可切换为简单 3D terrain 或着色高度图。

## 视觉理解

默认画面是灰度 heightmap：中心向外放射出像水流侵蚀形成的细密沟壑，视觉上接近侵蚀地形的高度/法线图。源码注释说明注释掉 `#define HEIGHTMAP` 后可以看 3D terrain visualization，打开 `SHADED` 可做基本着色。

原始标签包括：noise, raytrace, derivative, erosion。它更像 procedural noise 研究样本，而不是完成的景观渲染。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::多频信号叠加

输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
输出
    最终颜色：RGBA；默认宏下为当前帧高度灰度图
核心数据
    山体数据：瞬时 Pass 产物，当前帧 Buffer A 写入；R=高度，GB=编码到0..1的两轴导数，A=1
    山体高度：标量，范围约为0..1，写入山体数据R通道
    流向：方向，二维程序域，未归一化；来自基础高度解析导数并逐层受侵蚀导数修正
Pass/模块依赖
    Buffer A（当前帧，无输入）-> 山体数据
    Image（当前帧 iChannel0）<- Buffer A 山体数据，linear + clamp

顶层流程

函数 f解析梯度噪声(二维点):
    读取格点四角随机梯度并做五次平滑插值
    返回 (噪声值, x偏导, y偏导)

函数 f方向侵蚀层(二维点, 流向):
    对周围4×4格点:
        随机偏移 = f哈希(格点) * 0.5
        相对向量 = 小数坐标 + 格偏移 - 随机偏移
        权重 = exp(-2 * 相对向量长度平方)
        相位 = dot(相对向量, 流向) * 2π
        累加 (cos相位, 相位导数) * 权重
    返回 加权和 / 权重和

函数 f生成侵蚀山体(二维点, 基础尺度):
    [1] 基础场 = 0
    连续2层:
        基础场 += f解析梯度噪声(二维点 * 基础尺度 * 频率) * 振幅，并同步缩放导数
        频率 *= 2；振幅 *= 0.5
    [2] 流向 = 基础场.yz * (1, -1)
    侵蚀场 = 0；振幅 = 0.7 * smoothstep(0.3, 0.5, 基础高度映射值)
    [3] 每次f方向侵蚀层固定汇总周围4×4格点
    [4] 连续5层:
        当前层 = f方向侵蚀层(二维点 * 频率, 流向 + 侵蚀场.yz * (1,-1))
        侵蚀场 += 当前层 * 振幅，并同步按频率缩放导数
        振幅 *= 0.4；频率 *= 2
    返回 (基础高度重映射 + 0.05*侵蚀高度, 合并导数*0.5+0.5)

函数 fBufferA(像素):
    UV = 4 * 像素 / 分辨率
    UV.x += iTime
    山体数据 = f生成侵蚀山体(UV * 4, 0.1)
    返回 (高度, 编码后的两轴导数, 1)

函数 fImage(像素, 当前A):
    先构造相机并调用f固定步长地形预览，最多采样1400次，越界或命中或距离>1.5停止
    [5] 因HEIGHTMAP已定义，最终以当前A红通道覆盖为灰度高度图
    如果 另行定义SHADED，再以高度分层色和A中导数光照覆盖前述输出
    返回 最后一次写入的颜色
```

### 逻辑梳理

一句话心智模型：先从带解析导数的基础山形取得下坡方向，再让五层定向噪声沿该方向分叉，最后把高度和导数写入 Buffer A 供 Image 显示。

1. **移动程序窗口。** Buffer A 把像素 UV 两次放大并让 x 随时间平移，产出当前帧二维程序域；这里没有读取上一帧，因此不是反馈模拟。
2. **生成基础山形。** 四角梯度噪声同时产出值和解析偏导，两层 fBM 合成基础高度与坡度，交给流向计算。
3. **建立侵蚀方向。** 基础导数旋转为 `(dx,-dy)`，产出初始下坡/旋流方向；后续侵蚀层都沿这个方向组织纹路。
4. **累积分叉侵蚀。** 每层在 `4×4` 邻格内累计方向余弦波与导数，五层共评估80个邻格，并让已有侵蚀导数改变下一层流向，产出分叉沟壑。
5. **写入山体数据。** Buffer A 将高度写入 R、编码导数写入 GB、1写入 A，产出当前帧纹理；Image 默认只用 R 输出灰度。
6. **支付被覆盖的预览成本。** Image 仍先执行最多1400次采样的地形 march和着色，随后 `HEIGHTMAP` 宏覆盖结果，因此默认画面看不到该预览但仍承担成本。
7. **按宏决定最终写入。** `SHADED` 与 `HEIGHTMAP` 独立；若同时定义，后执行的 SHADED 分层色与导数光照覆盖灰度，成为最终颜色。

### 关键算法

**1. 带解析导数的两层基础 fBM。** 参见[多频信号叠加](../公共逻辑/多频信号叠加.md)。`noised()` 用 quintic 插值同时返回值、`dx`、`dy`；基础层频率为 1、2，振幅为 0.6、0.3，导数分量额外乘当前频率以维持链式法则。输出高度经 `smoothstep(-1,1,n.x)` 映射到 0..1。

**2. 从基础坡度得到侵蚀方向。** `dir=n.zy*vec2(1,-1)` 把解析导数改写为定向波的控制向量。它不是水滴积分或物理水流速度，只是用地形局部梯度约束后续纹理朝向；导数符号和交换顺序决定沟线朝哪一族方向弯曲。

**3. 4×4 加权方向噪声。** `erosion()` 对 `i,j=-2..1` 固定 16 个邻格计算 `exp(-2d)` 权重，以 `dot(pp,dir)*2π` 作为余弦相位，并解析返回值与两轴变化。每次调用包含 16 次哈希及三分量累积；权重和归一化避免邻格覆盖量改变振幅。方向过小会退化成近常量余弦，方向突变则产生断裂纹。

**4. 导数反馈到后续 octave。** 侵蚀共 5 层，频率每层翻倍，振幅从受基础高度门控的值开始每层乘 0.4；调用方向是 `dir+h.zy*(1,-1)`。这不是跨帧反馈，而是同一次函数求值内的层间递推：前层导数让后层沟线分叉。最终侵蚀高度只以 `0.05` 加入基础高度，导数则与基础导数直接相加后编码。

**5. 输出模式与实际死成本。** 默认 `HEIGHTMAP` 最后执行 `texture(iChannel0,uv).xxxw`，可见结果只需一次纹理读取；但源码在此前无条件执行固定步长 `march()`，循环上限 1400、步长 `0.001`、最大距离 `1.5`，且还读取命中法线。这些计算的结果被覆盖。把 3D 预览计算整体移入 `#else`，默认图像应像素级一致，却会移除最多约 1400 次无效采样。

### 难点效果怎样形成

- **沟壑沿坡而非随机铺贴。** 基础噪声的解析导数提供连续方向，定向余弦核沿该方向排列。把 `dir` 替换为常量后，所有山坡都会出现同向条纹，失去随地貌转弯的沟道。
- **分叉来自层内递推。** 5 个 octave 不只叠加高度，还把 `h.yz` 回送给下一层方向。删除这项、始终只传 `dir` 时，大沟仍顺坡，但支沟会更平行、更少分叉。
- **高度与导数同源。** 同一解析函数同时输出 R 高度和 GB 坡度，预览法线无需再对高度纹理做邻域差分。把 GB 固定为 0.5 不影响默认灰度高度，却会让 SHADED/3D 模式失去沟壑光照。
- **它首先是数据生成器。** 当前 Image 显示移动的灰度窗口，不包含完整天空、材质或镜头叙事。删掉 Image 的 march 死路径不会改变默认画面；取消 `HEIGHTMAP` 才会暴露那个固定步长、边界粗糙的 3D 调试视图。

## 其他信息

### 可复用技巧

- 先生成带解析导数的基础 terrain，再用导数方向驱动 erosion noise，可得到顺坡流动的沟壑。
- 每一层 erosion 的导数继续影响下一层方向，可以自然产生分叉结构。
- 高度、导数/法线一起写入 buffer，便于后续渲染 pass 做 shading 或 terrain march。
- 用宏在 heightmap、3D visualization、shaded map 间切换，适合算法实验文档化。

### 局限

- Buffer A 主体为 MIT，但 `erosion()` 改写自 CC BY-NC-SA 3.0 的 Gavoronoise，复用时要区分组件授权。
- 默认输出只是 heightmap，不是完整地形场景；3D 模式也只是简单步进展示。
- `march()` 固定 0.001 步长、最多 1400 步，主要用于调试而非高性能 terrain renderer。

### 二次复查记录

这个条目应放在“程序地形的算法研究”章节。它不是完成的景观渲染，而是把侵蚀纹理的生成过程放到 Buffer A 中，默认 Image pass 只展示 heightmap。对学习者来说，这比直接看最终山景更有价值，因为可以专注理解高度、导数和沟壑方向如何生成。

核心思想是“导数决定侵蚀方向”。基础 `noised()` 返回高度和解析导数，代码从导数里构造沿坡向下的方向，再把方向传给改写后的 Gavoronoise；每层 erosion 的导数还会继续影响下一层方向，于是沟壑自然分叉，而不是简单叠加随机线纹。

手册中要把它和 `Foggy Mountains 2` 区分开：后者是气氛场景，本例是 height/noise 算法工具。这里的 Buffer A 输出高度和导数数据，Image pass 可在 heightmap、3D visualization、shaded map 之间切换，适合教学“先做地形数据，再谈渲染”。

### 质量审计记录

审计结论：这是程序地形侵蚀噪声的算法工具条目，应放在 natural.terrain-landscape / derivative driven erosion noise 节点。它默认展示 heightmap，不是完成景观；教学重点是解析导数如何驱动沟壑方向。

教学拆解应从 Buffer A 开始：`noised()` 提供带解析导数的基础 gradient noise；`mountain()` 先生成基础高度和斜率，再由导数构造沿坡方向；改写自 Gavoronoise 的 `erosion()` 接收方向并返回导数，每一层 erosion 的导数继续影响下一层方向，于是沟壑会分叉并顺坡流动。Buffer 输出高度和导数/法线数据，Image pass 可用宏切换 heightmap、简单 3D visualization 或 shaded map。

质量边界：主体为 MIT，但 erosion 组件改写自 CC BY-NC-SA 3.0，需要混合授权标记；3D march 只是调试展示。手册中应把它作为“先生成地形数据，再讨论渲染”的算法页。

### 原有教学拆解（归档）

#### Pass 与数据流

这是 Buffer A + Image 两段结构。Buffer A 不是最终渲染器，而是一个 procedural heightmap 生成器：它用带解析导数的 `noised()` 做基础山体，再把导数转成顺坡方向，交给 `erosion()` 生成沿坡分叉的沟壑。输出的 `vec4(h.xyz, 1.0)` 中，`x` 是高度，`y/z` 是后续可用于法线或方向调试的导数编码。

Image pass 只负责查看这张数据图。源码默认打开 `#define HEIGHTMAP`，因此直接把 Buffer A 的高度显示成灰度图；注释掉这个宏后，`march()` 会从固定相机沿高度场做简单步进，把同一张 buffer 当 3D terrain visualization 来看；再打开 `SHADED` 时，Image 会按高度分层调色并用 buffer 中的导数做简易光照。它的教学重点是“如何生成侵蚀地形数据”，不是完整景观包装。

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer Buffer A | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | - | 0:4dXGR8 |

#### 核心函数与带注释代码

`noised()` 是本例的地形基础。它返回三元组：噪声高度、x 方向导数、y 方向导数。普通 fBM 只能告诉你“哪里高”，解析导数额外告诉你“坡面朝哪里变化”，后面的侵蚀方向就从这里来。

```glsl
vec3 noised(in vec2 p)
{
    // x: noise value, yz: analytic derivatives.
    // 教学上可把三个通道分别显示成 height / dx / dy。
}
```

`erosion()` 改写自 Gavoronoise，但多了 `dir` 输入。每个网格邻域点不只按距离贡献，还会沿 `dir` 投影，形成“顺着方向拉开的沟线”。返回值同样包含高度贡献和导数贡献，后续 octave 可以继续使用这些导数改变流向。

```glsl
vec3 erosion(in vec2 p, vec2 dir)
{
    for (int i = -2; i <= 1; i++)
    for (int j = -2; j <= 1; j++)
    {
        vec2 pp = ...;                 // 当前随机特征点相对采样点的位置
        float w = exp(-dot(pp, pp) * 2.0);
        float mag = dot(pp, dir);       // 沿坡向投影，控制沟线方向
        va += vec3(cos(mag * f), -sin(mag * f) * (pp + dir)) * w;
        wt += w;
    }
    return va / wt;                     // x 是沟壑高度，yz 是沟壑导数
}
```

`mountain()` 是完整骨架：先用两层导数噪声生成基础山体 `n`，再由 `n.zy` 构造方向 `dir`，最后把多层 erosion 叠上去。关键细节是 `dir + h.zy`：上一层沟壑的导数会改变下一层流向，因此沟道会分叉，而不是成为一组均匀斜纹。

```glsl
vec3 mountain(vec2 p, float s)
{
    vec3 n = vec3(0.0);
    for (int i = 0; i < 2; i++)
    {
        n += noised(p * s * nf) * na * vec3(1.0, nf, nf);
        na *= 0.5;
        nf *= 2.0;
    }

    vec2 dir = n.zy * vec2(1.0, -1.0);  // 用基础高度导数得到顺坡方向
    vec3 h = vec3(0.0);
    for (int i = 0; i < 5; i++)
    {
        h += erosion(p * f, dir + h.zy * vec2(1.0, -1.0))
             * a * vec3(1.0, f, f);
        a *= 0.4;
        f *= 2.0;
    }

    return vec3(smoothstep(-1.0, 1.0, n.x) + h.x * 0.05,
                (n.yz + h.yz) * 0.5 + 0.5);
}
```

Image pass 的 `HEIGHTMAP` 分支说明了它默认是数据查看器。改动宏开关时，学习者看到的是同一份 buffer 从灰度高度图、着色高度图到简易 3D 地形的不同解释方式。

```glsl
#define HEIGHTMAP

#ifdef HEIGHTMAP
    fragColor = texture(iChannel0, uv).xxxw; // 只显示高度，适合检查数据
#else
    float t = march(ro, rd);                 // 用同一 heightmap 做简单 3D 预览
#endif
```

#### 教学拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景。辅助关联：高度场追踪：海面、地形与单值表面、Hash、随机、噪声与 fBM、多 Pass 管线、反馈 Buffer 与时间累积。难度 4，定位：进阶样本。

学习说明：

一个用解析导数噪声模拟侵蚀沟壑的 procedural terrain noise 样本。Buffer A 负责生成高度和导数，Image 默认展示灰度 heightmap，也可切换为简单 3D terrain 或着色高度图。

学习要点：
- 先生成带解析导数的基础 terrain，再用导数方向驱动 erosion noise，可得到顺坡流动的沟壑。
- 每一层 erosion 的导数继续影响下一层方向，可以自然产生分叉结构。
- 高度、导数/法线一起写入 buffer，便于后续渲染 pass 做 shading 或 terrain march。
- 用宏在 heightmap、3D visualization、shaded map 间切换，适合算法实验文档化。
- 它默认是算法/heightmap 工具，不是完成风景；学习重点应放在导数、方向和沟壑生成。
- 组件授权混合，复用时要把 MIT 部分和 CC BY-NC-SA 改写部分分开记录。

练习方向：
- 先实现带解析导数的 2D gradient noise，把高度、x 导数、y 导数分别输出到 RGB。普通 height noise 只能告诉你哪里高，带导数的 noise 还能告诉你坡面朝哪里变化；侵蚀沟壑的方向感正是建立在这个梯度信息上。
- 用基础高度导数构造顺坡方向，只显示方向场，确认沟壑会沿坡面流动。可以把方向编码成 HSV 或小箭头调试图，观察山脊、山谷和坡面上的流向如何变化。若方向场不连续，后续 erosion 纹理会像随机裂纹，而不是顺地形下切的沟道。
- 写一层 direction-aware erosion noise，让沟线受方向控制，而不是随机覆盖在地形上。练习时先固定一条方向，再接入真实导数方向，对比沟壑从“统一斜纹”变成“跟随地形”的过程。这里的核心是把噪声坐标沿坡向拉伸或偏移，模拟水流长期切割的痕迹。
- 叠加多层 erosion，并让上一层导数影响下一层方向，观察分叉沟壑如何出现。每一层不仅增加高度细节，也会改变后续层的流向，这会自然生成主沟、支沟和细碎纹理。建议输出每一层的高度增量和导数增量，避免把所有层混在一起后只看到一张复杂灰度图。
- 在 Image pass 中做 heightmap、shaded map、简易 3D visualization 三个开关，作为算法调试面板。heightmap 用于检查数据，shaded map 用于检查法线和沟壑可读性，3D visualization 用于确认高度场在透视下是否有可信地形结构。它默认是地形数据工具，不是完成风景作品。
- 在知识库中标注混合授权：基础 Buffer A 主体和改写自 Gavoronoise 的 erosion 组件需要分开记录。复用时应优先学习“导数驱动侵蚀”的方法，而不是直接复制整段代码；若要沉淀为本地工具函数，需要把 MIT 部分与 CC BY-NC-SA 改写部分拆开。

- 增加解析导数噪声面板。显示 `noised()` 的 height、dx、dy、gradient direction、slope magnitude 和基础 terrain，让学习者理解侵蚀并不是后期贴图，而是依赖高度导数构造方向场。
- 做侵蚀方向场 viewer。由基础导数构造的顺坡方向、HSV/箭头编码、流向连续性和方向异常区域可视化，用来检查沟壑是否沿着合理的地貌坡向生长。
- 建 erosion layer stack。每层 Gavoronoise/erosion 高度增量、导数增量、方向更新、主沟/支沟/细纹贡献逐层显示，把复杂地形拆成可解释的多尺度沉积。
- 做输出模式对照。HEIGHTMAP、SHADED、3D visualization、normal/derivative debug 和 fixed-step march 结果并排，让用户区分“算法高度场”和“最终景观渲染”的不同学习对象。
- 前端展示建议：提供 derivative-noise inspector、flow-direction field viewer、erosion-octave stack、heightmap/shaded/3D mode switch、mixed-license badge 和“算法 heightmap 工具非完成景观”提示。
