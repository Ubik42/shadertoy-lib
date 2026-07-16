# Refraction + post proc

```yaml
id: flGyDd
name: Refraction + post proc
author: mrange
source_url: https://www.shadertoy.com/view/flGyDd
local_folder: assets/love-top-1000/000166-flGyDd-Refraction_post_proc
render_sample: artifacts/render-samples/flGyDd-Refraction_post_proc.png
deep_status: reviewed_visual_and_code
```

## 简介

一个实时 SDF 折射和后处理示例。它用有限 bounce、内外侧 marching、Fresnel、Beer 吸收和 bloom，把简单 torus/球体做成玻璃感强的画面。

## 视觉理解

截图是蓝色地平线前的透明玻璃环/球体组合，主体有清晰折射、反射和后处理光晕。画面不像严格路径追踪，而是实时 SDF 多次反弹加 bloom 的干净 demo。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::距离场几何与材质载荷同步合并
引用 公共逻辑::反馈状态生命周期
引用 公共逻辑::符号翻转的SDF介质内部出射追踪
引用 公共逻辑::透明介质的Fresnel全反射与Beer吸收
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    Buffer B 历史：上一帧 RGBA 状态纹理；宿主提供初始内容，源码无首帧清零或重置条件

输出
    最终颜色：RGBA，sRGB 显示空间；A 固定为 1

核心数据
    相机射线：世界空间射线，含三维起点与单位方向
    场查询载荷：全局材质颜色与路径指数颜色；会被每次距离查询覆盖
    介质状态：当前射线位于物体内部或外部，折射成功时翻转
    路径权重：RGB 权重；源码负指数颜色使内部路程产生增益而非物理吸收
    Buffer A 主体：当前帧线性 HDR RGBA 颜色
    Buffer B 状态：当前帧写入“Buffer A 主体 + 上一帧 Buffer B 扩散光晕”

Pass 依赖
    Buffer A：当前帧程序几何与折反射追踪，不读纹理
    Buffer B：iChannel0 读当前帧 Buffer A；iChannel1 读上一帧 Buffer B，并写回当前帧 Buffer B
    Image：iChannel0 读当前帧 Buffer B，完成色调映射与显示编码

函数 f沿介质侧寻找下一边界(
    射线起点: 三维位置<世界空间>,
    射线方向: 单位方向<世界空间>,
    距离符号: 标量<外部=1, 内部=-1>
) -> 距离<近似累计路程, 世界单位>
    [1] 累计路程 = 0
    最多循环 60 次:
        若累计路程 > 20：返回 20
        近似推进量 = 距离符号 * f查询旋转环与球的组合场(射线起点 + 累计路程 * 射线方向)
        若近似推进量 < 0.0001：返回累计路程
        累计路程 += 近似推进量
    返回累计路程；预算耗尽不额外标记是否命中

函数 f追踪当前帧透明主体(
    相机射线: 世界空间射线
) -> RGB颜色<线性HDR>
    介质状态 = f查询组合场(相机射线.起点) < 0
    累计颜色 = (0, 0, 0)；路径权重 = (1, 1, 1)
    最多循环 6 个边界事件:
        若 min(路径权重) < 0.025：结束循环
        距离符号 = 介质状态为内部 ? -1 : 1
        行进距离 = f沿介质侧寻找下一边界(相机射线.起点, 相机射线.方向, 距离符号)
        若行进距离 >= 20：累计颜色 += 路径权重 * f生成程序天空(相机射线)；结束循环
        命中点 = 相机射线.起点 + 行进距离 * 相机射线.方向
        法线 = 距离符号 * f用六次场查询估计法线(命中点)
        [2] 反射方向、折射方向、局部边界色 = f根据材质和介质侧计算边界光照(命中点, 相机射线.方向, 法线, 介质状态)
        若介质状态为内部：
            [3] 路径权重 *= exp(-行进距离 * 当前全局指数颜色)
            当前全局指数颜色来自最后一次法线偏移查询，且源码值为负，所以此处通常放大路径
        累计颜色 += 路径权重 * 局部边界色
        若折射方向为零向量：相机射线.方向 = 反射方向
        否则：路径权重 *= 0.9；翻转介质状态；相机射线.方向 = 折射方向
        相机射线.起点 = 命中点 + 0.1 * 相机射线.方向
    返回累计颜色

函数 f从历史状态扩散光晕(
    当前纹理坐标: 二维位置<纹理空间>,
    上一帧BufferB: RGBA状态采样器,
    扩散半径: 标量
) -> RGB颜色<线性HDR>
    [4] 围绕缩放后的纹理坐标旋转采样 30 次上一帧 Buffer B
    每次把历史 RGB 钳到 0..10 后累加并除以 30
    返回历史光晕

顶层流程
    Buffer A:
        屏幕坐标 = f把像素转换为宽高比校正坐标(当前像素, 屏幕尺寸)
        相机射线 = f建立旋转透明物体相机(屏幕坐标, 时间)
        Buffer A 主体 = f追踪当前帧透明主体(相机射线)
        写出 (Buffer A 主体, 1)

    Buffer B:
        当前主体 = 采样当前帧 Buffer A(当前像素 / 屏幕尺寸)
        径向门控 = f根据屏幕半径与时间计算反馈权重(当前像素, 屏幕尺寸, 时间)
        若径向门控 > 0.05：历史光晕 = f从历史状态扩散光晕(缩放纹理坐标, 上一帧BufferB, 时间半径)
        否则：历史光晕 = (0, 0, 0)
        写出 (当前主体 + 径向门控 * 历史光晕, 1) 作为当前帧 Buffer B

    Image:
        当前HDR = 采样当前帧 Buffer B(当前像素 / 屏幕尺寸)
        [5] 显示颜色 = f应用ACES近似并转为sRGB(当前HDR)
        输出 (显示颜色, 1)
```

### 逻辑梳理

一句话心智模型：先让一条射线在旋转环球组合体的内外边界间折反射，再把当前 HDR 主体与上一帧自反馈光晕相加，最后映射成可显示颜色。

1. **建立当前帧透明场。** 当前像素和屏幕尺寸生成世界空间相机射线，时间旋转三个扁环与一个球组成的硬并集；Buffer A 不读取任何纹理。产出是相机射线与可查询组合场，下一步用符号判断射线当前位于介质内部还是外部。
2. **按介质侧寻找下一个边界。** 已有射线和内外状态后，外部直接使用正场值找入口，内部乘 `-1` 把负场转换为正推进量找出口。每段最多 60 步，以 `0.0001` 为界面阈值、20 为最远路程；预算耗尽没有独立命中标识，因此产出只是近似累计路程而非严格解析交点。
3. **在边界生成折反射方向。** 行进距离给出命中点后，源码用 6 次场查询估计法线并朝当前介质侧翻转，再计算局部漫反射、程序天空反射、经验 Fresnel，以及进入 `0.8`、离开 `1/0.8` 的折射方向。产出的局部色立即加入累计颜色，反射或折射方向供下一段继续。
4. **保留增益型介质状态机。** 边界方向已经得到，零折射向量沿反射方向继续且不切换状态，折射成功则将路径权重乘 `0.9`、翻转内外状态并沿新方向偏移 `0.1`。内部段执行 `exp(-距离*g_beer)`，但启用的 `g_beer` 为负，因此路径随距离放大而非 Beer 吸收；法线的最后一次偏移查询还会覆盖这份全局载荷。
5. **写出当前帧 HDR 主体。** 最多 6 个边界事件、路径任一通道低于 `0.025`、逃逸到 20 或步数预算会结束追踪，得到 Buffer A 的当前帧线性 HDR 颜色。由于负指数颜色通常放大权重，低权重早停很少触发，成本主要由 6 次反弹上限约束。
6. **从上一帧递推扩散光晕。** 当前 Buffer A 已可读取，Buffer B 再采自身上一帧状态；径向门控大于 `0.05` 时执行 30 次旋转扩散采样，并把结果加到当前主体后写回。产出是当前帧 Buffer B，这是真正的时间反馈而非单帧 bloom；源码没有首帧初始化或重置条件，稳定结果依赖宿主初始内容。
7. **压缩为显示颜色。** 当前帧 Buffer B 已包含主体与历史光晕，Image 只采样一次，先用 ACES 近似压缩非负 HDR，再按分段 sRGB 曲线编码。最终输出 alpha 1，画面中的透明环球来自 Buffer A，彩色增强来自负指数路径权重，柔光拖尾来自 Buffer B 的帧间递推。

### 关键算法

**1. 带符号的透明 SDF 步进。** 对应[SDF 光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)和[符号翻转的 SDF 介质内部出射追踪](../公共逻辑/符号翻转的SDF介质内部出射追踪.md)。源码 `rayMarch` 每步查询 `d=dfactor*df(ro+rd*t)`；`dfactor=1` 找外表面，`-1` 找出口。最多 60 次，`d<0.0001` 命中，循环开头发现 `t>20` 就钳到 20 并停止；耗尽预算也直接返回累计值。最坏 6 次反弹都命中时，共 `1+6*(60+6)=397` 次 `df`。

**2. 材质载荷与边界状态。** `df` 在旋转局部空间计算三个 `flatTorus` 和球，并通过全局 `g_mat/g_beer` 写载荷。几何上球获胜时会换 `g_beer`，但 `g_mat` 对所有部件固定为 `(0.9,0.5,0.8)`；这比公共逻辑 [距离场几何与材质载荷同步合并](../公共逻辑/距离场几何与材质载荷同步合并.md) 建议的结构化场记录脆弱，因为法线的 6 次额外 `df` 会把全局 `g_beer` 留在最后一个偏移样本。边界处的 `sn=dfactor*normal`、`refract(rd,sn,isInside?1/0.8:0.8)` 和状态翻转构成单射线介质状态机；零折射向量代表全内反射，反射分支不切换状态。

**3. 源码实际是路径增益而非 Beer 吸收。** [透明介质的 Fresnel、全反射与 Beer 吸收](../公共逻辑/透明介质的Fresnel全反射与Beer吸收.md)要求正消光系数；本例写作 `ragg *= exp(-st*g_beer)`，但启用的环和球颜色是负数，所以指数为正，内部路程越长反而放大。只有注释掉的正色候选才会衰减。这层制造强烈内部彩光，却不是物理 Beer-Lambert；当前 `min(ragg)<0.025` 早停通常也不会触发，主要停止于 6 次反弹或逃逸。

**4. 上一帧自反馈旋转模糊。** 对应公共 [反馈状态生命周期](../公共逻辑/反馈状态生命周期.md) 中“自反馈读上一帧”。`dblur` 只采 `iChannel1=上一帧 Buffer B`，方向每次乘旋转矩阵 `ROT(2.399)`，半径按 `rad+=1/rad` 增长，共 30 个线性钳制采样；主程序另采当前 Buffer A 一次，所以 Buffer B 每像素是 1 次固定采样，加径向门控内最多 30 次历史采样。`bf` 同时控制是否执行和加回强度，画面外圈可跳过模糊。该递推没有归一化历史衰减之外的显式清屏协议，会积累拖尾。

**5. HDR 到显示颜色。** Image 的唯一纹理读取来自当前 Buffer B。`aces_approx` 先将非负 HDR 乘 `0.6`，再经有理多项式压到 `[0,1]`；`sRGB` 按 `0.0031308` 分段进行线性或 `1/2.4` 幂编码。它改变高亮压缩和显示响应，不改变任何折射路径。

### 难点效果怎样形成

透明装置由三组独立层叠成。几何层用旋转扁环和球提供多次可穿越边界；光路层用内外符号、法线翻转、折射/TIR、程序天空反射和内部路径增益产生玻璃与彩色厚度；镜头层把上一帧 Buffer B 的高亮旋转扩散，再用 ACES/sRGB 收束亮度。主体运动来自当前时间下的 `g_rot`，光晕的柔软和滞后来自历史反馈，二者不能互相替代。

可验证删层：删除 Buffer B 中 `dblur(...)` 与 `col += bcol*bf` 后，Buffer A 的环球轮廓、反射、折射、TIR、内部彩色路径和旋转全部保留，只有外溢柔光与历史拖尾消失；删除 Buffer A 的内外状态切换和后续反弹、只保留第一次命中时，Buffer B 仍会给高亮加光晕，但透明体会退化成有反光边缘的不透明表面。把 `g_beer` 改为零则边界折反射仍在，随内部路程增长的彩色亮度消失。

实现边界还包括：`g_mat/g_beer` 是查询副作用而非稳定命中记录；`smoothstep(1.0,0.9,fre)` 使用反序边缘，其结果按 GLSL 规范未定义；Buffer B 无反馈初始化；`glowCol`、`rot_y`、函数版 `hsv2rgb`、`rayMarch` 的 `tol`、`render` 的 `ii`、`skyColor` 的 `tp` 和 Buffer B 的 `off` 均不参与最终结果。它不是 ray tree，也没有同时保留反射与折射两条能量路径。

## 其他信息

### 可复用技巧

- 折射 SDF 需要显式记录光线是否在物体内部，并反转 distance marching 方向。
- Beer 吸收可以只按内部行进距离指数衰减，成本低但能明显增加玻璃厚度感。
- 主渲染和 bloom 分 pass 写，Image pass 只做 tonemap，结构清晰且便于调试。

### 局限

- 反射/折射选择是实时近似，不是能量严格守恒的路径追踪。
- 场景几何少，主要价值在折射流程和后处理，而不是复杂建模。

### Pass 与数据流

这篇是 `IcePrimitives` 之后的紧凑变体：它没有 slider，也不展示很多基元，而是用很少的代码把“透明 SDF 内外状态机 + 后处理 glow”拆成三个 pass。学习时要把玻璃主体和 bloom 分开看，主体的折射来自 Buffer A，画面高级感很大一部分来自 Buffer B 的模糊扩散和 Image pass 的 ACES/sRGB。

| Pass | 输入 | 输出 | 教学作用 |
|---|---|---|---|
| Buffer A | 无外部纹理 | 透明 torus/球体的 raw HDR color | `df()` 组合几何并写 `g_mat/g_beer`，`render()` 用最多 6 次 bounce 维护 inside/outside、反射、折射和 Beer 吸收。 |
| Buffer B | `iChannel0 = Buffer A`、`iChannel1 = Buffer B` | bloom/blur 后的 HDR color | `dblur()` 用 30 次旋转采样扩散高亮，形成折射体周围的光晕。 |
| Image | `iChannel0 = Buffer B` | 最终 LDR color | `aces_approx()` 压缩 HDR，再做 sRGB 输出。 |

Buffer A 的数据流是：相机 ray -> `render()` -> 当前是否在介质内 -> 带 `dfactor` 的 raymarch -> 命中点材质副作用 `g_mat/g_beer` -> Fresnel/反射/折射 -> 如果在内部就按行进距离 Beer 衰减 -> 更新 ray 和 inside 状态。Buffer B/Image 不改变几何光路，只负责让高亮更像镜头里的发光玻璃。

### 核心函数与带注释代码

`df()` 是短 shader 里常见的“距离查询顺便写材质”模式。它不只返回距离，还把最近几何对应的折射/反射参数和吸收颜色写到全局变量，供命中后使用。

```glsl
vec3 g_mat  = vec3(0.0);
vec3 g_beer = vec3(0.0);

float df(vec3 p)
{
    // 旋转空间里组合三个 flat torus 和一个 sphere。
    // 选出最近距离时，同时更新 mat / beer。
    g_mat = mat;   // 材质参数，后续用于反射/折射权重和 IOR
    g_beer = beer; // 内部传播吸收色
    return d;
}
```

内部/外部出口追踪靠 `dfactor` 完成。外部追踪使用正距离；光线已经在物体内部时，距离值为负，所以乘以 `-1` 才能继续向出口推进。

```glsl
float rayMarch(vec3 ro, vec3 rd, float dfactor, out int ii)
{
    float t = MIN_RAY_LENGTH;
    for (ii = 0; ii < MAX_RAY_MARCHES; ++ii)
    {
        float d = dfactor * df(ro + rd * t);
        if (d < TOLERANCE || t > MAX_RAY_LENGTH) break;
        t += d;
    }
    return t;
}
```

`render()` 是这篇的核心状态机。它用 `isInside` 决定当前 ray 应该找入口还是出口，用 `dfactor * normal` 保证法线朝当前介质外侧，再用 `refract()` 的成功/失败决定是切换介质还是走全反射。

```glsl
bool isInside = df(ro) < 0.0;

for (int bounce = 0; bounce < MAX_BOUNCES; ++bounce)
{
    float dfactor = isInside ? -1.0 : 1.0;
    float st = rayMarch(ro, rd, dfactor, iter);

    vec3 sp = ro + rd * st;
    vec3 sn = dfactor * normal(sp); // 内部出射时翻转法线

    float fre = 1.0 + dot(rd, sn);
    fre *= fre;
    fre = mix(0.1, 1.0, fre);       // 近似 Fresnel

    vec3 ref  = reflect(rd, sn);
    vec3 refr = refract(rd, sn, !isInside ? mat.z : 1.0 / mat.z);

    if (isInside)
        ragg *= exp(-st * g_beer);  // 内部路径越长，吸收越强

    if (dot(refr, refr) == 0.0)
        rd = ref;                   // 折射失败，按全反射继续
    else
    {
        ragg *= mat.x;
        isInside = !isInside;       // 穿过边界后切换介质状态
        rd = refr;
    }

    ro = sp + INIT_DISTANCE * rd;   // 偏移，避免自命中
}
```

Buffer B 的后处理要单独看。它不是透明体求交的一部分，而是把 Buffer A 的高亮沿旋转方向采样扩散：

```glsl
vec3 dblur(vec2 q, float rad)
{
    vec3 acc = vec3(0.0);
    vec2 pixel = vec2(0.0025 * RESOLUTION.y / RESOLUTION.x, 0.0025);
    vec2 angle = vec2(0.0, rad);

    for (int j = 0; j < 30; ++j)
    {
        rad += 1.0 / rad;
        angle *= brot; // 旋转采样方向，形成柔和的 directional blur。
        vec4 col = texture(iChannel1, q + pixel * (rad - 1.0) * angle);
        acc += clamp(col.xyz, 0.0, 10.0);
    }
    return acc / 30.0;
}

col = texture(iChannel0, q).xyz; // raw transparent render
col += bcol * bf;                // 只把高亮/径向区域扩散出来
```

Image pass 最后做 tone mapping：

```glsl
vec3 col = texture(iChannel0, q).xyz;
col = aces_approx(col);
col = sRGB(col);
fragColor = vec4(col, 1.0);
```

### 教学拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、SDF 基元、布尔组合与 Raymarching。难度 4，定位：核心样本。

学习说明：

一个实时 SDF 折射和后处理示例。它用有限 bounce、内外侧 marching、Fresnel、Beer 吸收和 bloom，把简单 torus/球体做成玻璃感强的画面。

学习要点：
- 学习主线是实时 SDF 折射状态机：进入透明体、内部 marching、出射、反射/折射切换。
- `isInside` 决定 distance factor 的符号，光线在物体内部时需要反向解释距离场来寻找出射面。
- 命中后用朝当前介质外侧的法线计算 Fresnel、反射方向和 `refract`，再决定下一段 ray。
- Beer 吸收只按内部路径长度做 `exp(-distance * g_beer)` 衰减，成本低但能明显增加厚度感。
- 三 pass 分工清楚：Buffer A 做透明体 bounce，Buffer B 做 blur/bloom，Image 做 ACES 与 sRGB 输出。

练习方向：
- 第一阶段写单玻璃球。只实现外部命中、法线、Fresnel 反射和一次 `refract`，把背景设成棋盘或渐变来观察折射偏移，不加 bloom。
- 第二阶段加入介质状态。加入 `isInside` 和累计内部距离两个状态，让 ray 进入球内后继续 march 到出射面，并输出 inside/outside、法线朝向和 bounce 次数调试色。
- 第三阶段加入 Beer 吸收。按内部行进距离做 `exp(-distance * absorb)`，对比无吸收、弱吸收、强吸收三组，记录厚玻璃边缘和薄中心的颜色差异。
- 第四阶段拆能量权重。把反射颜色、折射颜色、Fresnel 权重和 Beer 权重分别输出成调试画面，检查高光是否来自权重设计而不是重复叠加过曝。
- 第五阶段扩展到 torus/多物体。把球换成 torus 或球+环，观察内部 marching、出射和最大 bounce 限制在复杂形体上如何失效或变贵。
- 第六阶段拆三 pass。Buffer A 只做透明体 bounce，Buffer B 只做高亮提取和模糊，Image pass 只做 tonemap 与 sRGB，练习把主体渲染和镜头后处理拆开。
- 第七阶段写近似边界。标注它是实时近似流程：单 ray 多次转向不能等价路径追踪，迁移到复杂场景时要先限制折射层数和最大行进距离。
- 做介质状态时间线：每个 bounce 记录 inside/outside、命中距离、法线方向、反射/折射选择、Beer 累积和当前 ray direction。透明体 shader 最容易错在状态切换。
- 建立内部/外部法线测试：球体、torus、薄壳三种几何下显示 `sn=dfactor*normal`，检查进入和出射时法线是否朝向当前介质外侧。
- 分离吸收与后处理：关闭 Beer 只看透明偏移，关闭 bloom 只看折射主体，再开启二者对照。玻璃厚度感和发光高级感来自不同层。
- 做最大 bounce 表：1、2、4、6、10 次 bounce 下记录漏光、黑块、成本和过曝。实时透明体要有明确的层数预算。
- 前端学习页建议显示 Buffer A/Buffer B/Image 三个 pass 输出，并提供 bounce 调试表，方便区分透明体求交和后处理光晕。

案例关系：

- 继承骨架：它继承 `IcePrimitives` 和 `a study of glass` 的 inside/outside SDF 追踪思想，核心仍是“进入后翻转距离语义，找到出口，再根据 Fresnel/Beer 合成”。
- 自身差异：本篇把几何压缩成 flat torus + sphere，把材质参数通过 `g_mat/g_beer` 副作用传出，并把画面完成度交给 Buffer B bloom 和 Image tone mapping。
- 学习价值：适合作为“实时透明状态机最小工程版”。它比 `IcePrimitives` 少 UI 和多 primitive 展示，比 `Multiple Transparency` 少 ray stack 管理，刚好用来练习单 ray 多次转向和 pass 拆分。
- 边界提醒：它不是物理正确路径追踪，也不是多透明物体排序方案。反射/折射选择、Fresnel 和 Beer 都是实时近似，成本和视觉收益受 `MAX_BOUNCES` 强烈限制。

前端展示建议：提供 BufferA/BufferB/Image pass split、inside-outside state overlay、refractive-bounce table、Beer absorption graph、bloom toggle stack、bounce-budget chart、CC0/license-note badge 和“实时 SDF 折射状态机 + bloom 后期”提示。每次 bounce 显示 inside/outside、dfactor、hit distance、normal、Fresnel、reflection direction、refraction direction、Beer 累积和下一段 ray；同时展示 `df()` 顺便写出的 `g_mat/g_beer`，说明短 shader 的材质传递方式。

### 二次复查记录

这篇适合放在“实时折射 SDF + 后处理”的小节。它的几何只有几个旋转扁 torus 和一个球，但画面有很强的玻璃厚度、内部色散感和 bloom。学习重点是有限 bounce 如何在 SDF 里处理进入/离开透明体，而不是复杂建模。

Buffer A 是主渲染。`df()` 在旋转空间里组合三个不同朝向的 flat torus 和一个 sphere，同时通过全局 `g_mat` 与 `g_beer` 写出材质反射/折射参数和 Beer 吸收颜色。这个写法不是最纯净的函数式 SDF，但在短 shader 中很常见：距离查询顺便更新当前最近材质，让后续命中点能拿到吸收参数。

`render()` 的关键状态是 `isInside` 和 `ragg`。如果起点在物体内部，就把 `dfactor` 设为 -1，让 `rayMarch()` 沿负距离场寻找出射面；外部时正常 marching。每次命中后用 `sn = dfactor * normal(sp)` 保证法线朝当前介质外侧，再计算 Fresnel 近似、反射方向和折射方向。如果折射方向为零就反射，否则切换 inside 状态并沿折射方向继续。

Beer 吸收只在内部传播时发生：`ragg *= exp(-st*g_beer)`。这让透明体越厚、内部路径越长，颜色衰减越强。后续 Buffer B 用 30 次旋转采样做 directional blur/bloom，Image pass 再用 ACES 近似和 sRGB 转换输出。也就是说，画面“发光玻璃”的一半来自光线流程，另一半来自后处理把高亮扩散出来。

手册中可把它作为 `Multiple Transparency` 的简化前置练习：先理解 inside/outside、反转 marching、Fresnel 和 Beer 吸收，再去看多对象 ray stack。它不追求严格能量守恒，但非常适合快速搭建实时玻璃、能量环、透明 logo 或抽象折射装置。

### 质量审计记录

审计结论：这是一个 CC0 声明的实时 SDF 折射 + 后处理案例，三 pass 结构清楚：Buffer A 负责透明体 bounce，Buffer B 负责 blur/bloom，Image 做 ACES 与 sRGB 输出。它适合放在玻璃材质和多 pass 后处理的交叉位置。

教学拆解应优先讲状态机而不是几何：`isInside` 决定 marching 符号，命中后用外侧法线计算 Fresnel、反射和 `refract`，进入内部后按路径长度用 `exp(-st*g_beer)` 做 Beer 吸收。`g_mat/g_beer` 由距离函数顺便写出，是短 shader 常见的材质传递方式。

质量边界：反射/折射切换和能量分配是实时近似，不是物理正确路径追踪；源码里包含若干外部小函数的单独 license 注释，归档时应保留。学习手册中可把它作为透明体入门，不要把它等同于完整多层透明排序或色散模拟。
