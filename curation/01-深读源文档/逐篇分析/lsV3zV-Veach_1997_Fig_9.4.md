# Veach 1997 Fig 9.4

```yaml
id: lsV3zV
name: Veach 1997 Fig 9.4
author: mplanck
source_url: https://www.shadertoy.com/view/lsV3zV
local_folder: assets/love-top-1000/000141-lsV3zV-Veach_1997_Fig_9.4
thumbnail: assets/love-top-1000/000141-lsV3zV-Veach_1997_Fig_9.4/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_mis_teaching_sample
```

## 简介

Veach 1997 Fig 9.4 是一个 MIS 教学实验 shader。它用 SDF 搭出多光源、多粗糙度平面场景，Buffer A 用单像素状态记录采样模式，Buffer B 在 BRDF sampling、light sampling 和 multiple importance sampling 之间切换并逐帧累积，Image pass 按帧数归一化输出。它适合作为“为什么 MIS 能稳定处理亮小光源与高光 BRDF”的最小可读案例。

## 视觉理解

缩略图是一个 Multiple Importance Sampling 教学测试板：四个球形光源悬在上方，下方是不同粗糙度的反射/半反射长条平面，用来对比 BRDF sampling、light sampling 和 MIS 的收敛差异。它不是太空、星云或行星视觉。

原始标签包括：raymarching, mis, progressive, pbrt。

原始描述线索：A playpen for understanding Veach's ground breaking paper on multiple importance sampling: https://graphics.stanford.edu/papers/veach_thesis/ with PBRT second edition as my bible. Use Keys 1,2,3,4 and Space

本地目前没有 本地样张，但 thumbnail、原始描述和源码都非常明确：这是复现/学习 Veach 1997 Fig 9.4 的 GLSL 实验台，按 1/2/3/4/Space 切换采样策略和可视化模式。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::随机积分的跨帧累积与历史有效性
引用 公共逻辑::直接光双策略MIS与启发式权重
输入
    当前像素：二维位置，像素空间
    当前帧号：整数帧索引
    屏幕尺寸：二维尺寸，单位=像素
    键盘纹理：采样器，按键 1/2/3/4/Space 位于约定纹素
    Buffer A 上一帧：状态纹理，仅 (0,0) 的 RGB 有协议意义
    Buffer B 上一帧：线性 RGB 样本和纹理

输出
    Buffer A 当前帧：状态纹理，(0,0).RGB=(重置帧, 采样模式, 来源着色开关)
    Buffer B 当前帧：线性 RGB 累计样本和
    最终颜色：RGBA，经验 gamma 显示空间，A=1

核心数据
    实验状态：跨帧状态，Buffer A 上一帧读取并由当前帧写回
    累积帧差：标量，当前帧号减重置帧号
    表面命中：记录，含世界空间位置、单位法线、对象标识和累计步进距离
    采样PDF：标量，光源策略与 Blinn BRDF 策略均以立体角为测度
    当前贡献：线性 RGB，当前帧每像素一个直接光样本

Pass/模块依赖
    Buffer A 当前帧 <- Buffer A 上一帧 + 当前键盘
    Buffer B 当前帧 <- Buffer A 当前帧 + Buffer B 上一帧
    Image 当前帧 <- Buffer A 当前帧 + Buffer B 当前帧

顶层流程
    Buffer A 当前帧 = f更新单像素实验状态(当前像素, 当前帧号, Buffer A 上一帧, 键盘纹理)
    Buffer B 当前帧 = f追踪并累计当前直接光样本(当前像素, 当前帧号, Buffer A 当前帧, Buffer B 上一帧)
    最终颜色 = f归一化累计样本供显示(当前像素, 当前帧号, Buffer A 当前帧, Buffer B 当前帧)

函数 f更新单像素实验状态(
    当前像素: 二维位置<像素空间>, 当前帧号: 整数,
    历史状态: 状态纹理<上一帧>, 键盘: 采样器
) -> 状态纹素:
    如果 当前像素不在 (0,0)..(1,0): 丢弃，不写输出
    [1] 重置帧, 采样模式, 来源着色 = 历史状态(0,0).RGB
    如果 首帧 或 Space 按下: 重置帧=当前帧号；采样模式=MIS；来源着色=0
    如果 1/2/3 按下: 重置帧=当前帧号；采样模式依次为 BRDF-only/light-only/MIS
    如果 4 按下: 重置帧=当前帧号；来源着色=1
    如果 当前像素是 (0,0): 返回 (重置帧, 采样模式, 来源着色, 1)
    返回 (0,0,0,1)

函数 f追踪并累计当前直接光样本(
    当前像素: 二维位置<像素空间>, 当前帧号: 整数,
    当前状态: 状态纹理<当前帧>, 历史样本和: 颜色纹理<上一帧>
) -> 线性RGBA:
    实验状态 = 当前状态(0,0).RGB
    累积帧差 = 当前帧号 - 实验状态.重置帧
    相机射线 = f生成按累积帧抖动的世界射线(当前像素, 屏幕尺寸, 累积帧差)
    [2] 表面命中 = f最多64步追踪测试场景并总是差分法线(相机射线, 命中阈值=0.001)
    如果 对象标识无效: 当前贡献 = 线性RGB(0)
    否则如果 对象标识是球灯: 当前贡献 = 线性RGB(1)
    否则:
        [3] 材质 = f把对象标识映射为Blinn材质(粗糙度, 指数, 底色, 镜面强度)
        当前贡献 = f估计四盏球灯直接光(表面命中, 材质, 实验状态.采样模式)
    当前贡献 = f把当前样本加入有效历史(当前贡献, 历史样本和, 当前像素, 累积帧差)
    返回 (当前贡献, 1)

函数 f估计四盏球灯直接光(
    表面命中: 表面记录<世界空间>, 材质: Blinn材质记录, 采样模式: 标识
) -> 线性RGB:
    直接光 = 线性RGB(0)
    循环 灯编号 = 0 到 3:
        如果 模式包含光源采样:
            [4] 灯方向, 光源PDF = f均匀采样球灯所张立体角(表面命中, 当前灯)
            如果 光源PDF有效且该方向解析命中当前灯:
                BRDF_PDF = f评估Blinn反射方向PDF(灯方向)
                [5] 策略权重 = MIS模式 ? f幂启发式(光源PDF, BRDF_PDF) : 1
                直接光 += f评估带可见性的镜面与近似漫反射(灯方向, 策略权重/光源PDF)
        如果 模式包含BRDF采样:
            BRDF方向, BRDF_PDF = f采样Blinn半角后反射(材质固定种子)
            如果 BRDF_PDF有效且该方向解析命中当前灯:
                光源PDF = f评估球灯立体角PDF(表面命中, 当前灯)
                策略权重 = MIS模式 ? f幂启发式(BRDF_PDF, 光源PDF) : 1
                直接光 += f评估带可见性的镜面与近似漫反射(BRDF方向, 策略权重/BRDF_PDF)
    返回 直接光

函数 f把当前样本加入有效历史(当前贡献, 历史样本和, 当前像素, 累积帧差) -> 线性RGB:
    [6] 如果 累积帧差 > 0.5: 当前贡献 += 历史样本和(当前像素).RGB
    返回 当前贡献

函数 f归一化累计样本供显示(当前像素, 当前帧号, 当前状态, 当前样本和) -> RGBA:
    累积帧差 = 当前帧号 - 当前状态(0,0).R
    如果 累积帧差 <= 0.5: 返回 (0,0,0,1)
    返回 (pow(当前样本和(当前像素).RGB / 累积帧差, 0.4545), 1)
```

### 逻辑梳理

一句话心智模型：单像素状态先选择采样策略并重置实验，随后每帧用光源采样、BRDF 采样或两者 MIS 估计四盏球灯的直接光，再把样本和跨帧累积显示。

1. **用 Buffer A 固定实验条件。** 上一帧状态与键盘输入产出 `(重置帧, 采样模式, 来源着色)` 三个值，只有 `(0,0)` 真正保存状态；1/2/3 切换策略，4 开启红绿来源标记，Space 恢复默认 MIS。每次操作同步更新重置帧，使后续 Pass 不再消费旧模式样本。
2. **为当前像素建立一条测试射线。** Buffer B 读取当前帧实验状态，以“当前帧减重置帧”作为随机种子的一部分，产出带亚像素抖动的世界空间相机射线。它没有相机交互或历史重投影，所以重置帧就是全部历史有效性协议。
3. **用有预算的 SDF marcher 找表面。** 相机射线最多推进 64 次，阈值 `d<0.001` 时停止，产出对象标识、位置、法线和累计距离；预算耗尽会把对象标识清零，但仍在最终位置做 6 次差分法线查询。普通表面进入照明，球灯直接为白，失败命中为黑。
4. **把对象标识变成可比较的反射分布。** 四块测试板的经验粗糙度被映射成 Blinn 指数，产出窄到宽的镜面叶；四个不同大小和位置的球灯则提供窄到宽的光源角域。下一步正是比较这两类角域谁更容易采到有效方向。
5. **分别生成两种到灯方向。** 光源策略在当前球灯张成的圆锥内均匀采样，BRDF 策略按 Blinn 半角分布采样后反射；每条方向都产出自身 PDF 与另一策略对同方向的 PDF。材质随机种子在四灯循环中不变，因此四次 BRDF 采样实际复用同一方向，各灯估计彼此相关。
6. **以可见性和 MIS 形成当前贡献。** 每个解析命中球灯的候选方向再调用同一 marcher 检查遮挡，MIS 模式用 power heuristic 分配权重，单策略模式权重为 1；镜面项和源码的 `baseColor/(2PI)` 近似漫反射共同产出当前帧直接光。该权重只防止两策略重复估计，不会修正近似漫反射与镜面 PDF 不匹配。
7. **跨帧累加并暴露计数缺陷。** Buffer B 把当前贡献加到上一帧样本和，Image 用累积帧差归一化后做 gamma；但在帧差为 `N` 时缓冲已有 `N+1` 份样本，却仍除以 `N`。产出的早期画面会偏亮，第一重置帧为黑，长时间后误差才逐渐减小；系统没有 tone mapping 或降噪。

### 关键算法

**1. 单像素状态建立可重复的三策略实验。** Buffer A 只允许 `(0,0)` 到 `(1,0)` 两个像素执行，实际状态只写 `(0,0)`；像素 1 保持零。按 1/2/3 分别选择 BRDF-only、light-only、MIS，按 4 开启红/绿来源着色，空格恢复 MIS。每次操作把 `initialFrame` 更新为当前帧，Buffer B 与 Image 都用 `g_frame=iFrame-initialFrame`，因此旧样本不会进入新模式。这是明确的当前帧 Buffer A 到 Buffer B/Image 协议。

**2. 场景命中和阴影都调用同一个有边界的 marcher。** `dist_march()` 最多 64 步，`d<0.001` 时命中；它没有最大距离判断，预算耗尽后把 `obj.y` 置为 0，按未命中处理，但仍对最终点调用 6 次 `map()` 差分法线。单次调用最多 64 次推进查询加 6 次法线查询，即 70 次 `map()`。默认 MIS 下先做 1 次主命中；四个灯的两种策略若都解析命中球面，各做 1 次可见性 marcher，因此上界为 9 次 marcher、576 次推进迭代、630 次 `map()`。它接入[SDF光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)，但阴影线没有以球灯距离限制 marcher 的搜索范围，`calc_visibility()` 只在结束后比较累计距离。

**3. 这里的“roughness”只是 Blinn 指数控制，不是 metallic-roughness PBR。** 四块材质用 0、0.4、0.8、0.95，再计算 `specExponent=floor(max(1,(1-roughness^0.15)*40000))`。BRDF 的 NDF 为 `D=(e+2)/(2π)*(n·h)^e`，几何项是 Blinn microfacet 的 `min(1,2NoHNoV/VoH,2NoHNoL/VoH)`，Fresnel 被硬编码为 `F=1`，镜面再乘固定 `specIntensity=15`。没有 metallic、IOR/F0、能量守恒、GGX、透射、IBL、预过滤环境或 BRDF LUT。漫反射还使用 `baseColor/(2π)` 而非标准 Lambert `baseColor/π`，源码也明确称其为 cheated lambertian。

**4. 两个采样器必须在同一立体角测度下给出 PDF。** `sample_light()` 在从表面看球灯的圆锥内均匀采样，`p_l=1/[2π(1-cosθmax)]`；每个光源策略样本做 1 次解析球交。`sample_brdf()` 按 `cos^e(theta_h)` 采 Blinn 半角，再反射得到入射方向，方向 PDF 包含半角到反射方向的 Jacobian `1/(4 wo·h)`；每个 BRDF 策略样本也做 1 次球交。MIS 模式四灯共最多 4 个光源方向、4 个 BRDF 方向和 8 次解析球交。`material.seed` 在灯循环中未改变，因此四次 `sample_brdf()` 返回同一方向，只是分别检查它是否击中不同灯；这降低了随机维度，也让各灯估计相关。

**5. power heuristic 只解决重复估计，不修复 BRDF 本身。** 对照[直接光双策略 MIS 与启发式权重](../公共逻辑/直接光双策略MIS与启发式权重.md)，权重为 `(n_f p_f)^2 / [(n_f p_f)^2+(n_g p_g)^2]`，本例两策略样本数都传 1。光源样本用 `w_l/p_l`，BRDF 样本用 `w_b/p_b`；若只开一种策略，权重直接设 1。两边都乘可见性、发光强度、`|n·l|` 和 BRDF。源码把同一权重也乘到额外的漫反射项，但对方 PDF 仍来自 Blinn 镜面分布，并未建立漫反射自己的采样概率，因此该 diffuse 层只是展示用近似。它不等于完整路径 MIS：这里只估计首个表面的四盏灯，没有后续 bounce、throughput 或 Russian roulette。

**6. 跨帧保存样本和，但显示计数存在差一。** Buffer B 在 `g_frame>0.5` 时读取上一帧自身并加当前贡献，重置帧则从零开始；到 `g_frame=N` 时缓冲实际含从 0 到 N 的 `N+1` 个样本。Image 仅在 `g_frame>0.5` 时显示，却除以 `g_frame` 而不是 `g_frame+1`：模式切换后的第一帧为黑，第二个显示帧会把两份样本除以 1，早期偏亮，长时间后偏差才趋近消失。它接入[随机积分的跨帧累积与历史有效性](../公共逻辑/随机积分的跨帧累积与历史有效性.md)，没有相机交互和重投影，状态变化靠重置帧保证历史一致。`calc_pixelColor()` 的深度循环实际只执行一次，循环末尾计算的反射射线不会被下一层消费，是当前配置下的死状态更新。

### 难点效果怎样形成

这幅图的价值来自“光源角域大小 × BRDF 角域宽度”的交叉测试。小灯配光源采样容易命中，高光极窄时 BRDF 采样更集中；大灯或粗糙材质则反过来。MIS 根据同一方向下两种 PDF 选择更可信的估计，所以四组材质和四盏灯的组合能同时暴露单策略的噪声盲区。

关闭光源采样只保留 BRDF 策略后，材质和平均亮度公式仍在，但粗糙表面命中小球灯的概率急剧下降，出现大片慢收敛噪声；关闭 BRDF 策略只保留光源采样后，小灯直接光较稳，极窄镜面峰附近却有大量与 BRDF 不匹配的样本。保留两者但把 `power_heuristic()` 固定为 1 会让同一直接光路径重复计数，亮度不再与单策略基线一致。

红/绿来源着色只乘样本贡献，不改变方向或 PDF：去掉这层后噪声结构和收敛速度完全保留，只失去“红色来自光源策略、绿色来自 BRDF 策略”的诊断信息。把四块材质的 roughness 全设为同一值，MIS 仍工作，但 Veach 测试板最关键的跨粗糙度对照会消失。

## 其他信息

### 可复用技巧

- 用单像素状态 buffer 管理采样模式，比把 UI 状态塞进主渲染 pass 更清晰。
- 同一场景同时实现 `sample_light()`、`sample_brdf()`、`light_pdf()`、`brdf_pdf()`，便于逐项对照。
- `power_heuristic()` 是 MIS 的核心观察点：它根据两个 pdf 的相对可信度调节样本贡献。
- 用 1/2/3 键切换 light/BRDF/MIS，可以直接观察不同采样策略在光源尺寸和粗糙度变化下的噪声差异。
- progressive accumulation 让采样策略差异更容易显现，Image pass 只负责除以帧数和 gamma。

### 局限

- 当前没有本地样张，前端预览应使用 thumbnail，并标记为 visual-only。
- 这是直接光照/MIS 教学样本，不是完整全局光照 path tracer。
- 场景视觉很朴素，学习价值主要在采样策略对照，而不是构图或材质复杂度。
- keyboard 模式切换对理解很关键，静态截图只能展示默认状态。

### 历史代码阅读

### Pass 与数据流

这是 `Direct Light using MIS` 之后的标准实验台：前者用三栏 renderer 讲 BSDF/light/MIS 的直接光估计器，本例把同一个思想放进 Veach Fig 9.4 风格的多光源、多粗糙度场景，并加入键盘模式切换与 progressive accumulation。它的核心不是成片画质，而是让读者看到 bright small light、large light、rough/glossy BRDF 在不同采样策略下怎样失败或收敛。

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Buffer A | buffer | `buffer_a.glsl` | 0:Buffer A self feedback / previous state<br>1:keyboard | 0:`4dXGR8` state pixel |
| Buffer B | buffer | `buffer_b.glsl` | 0:Buffer B self feedback / accumulated radiance<br>1:Buffer A state | 0:`XsXGR8` accumulated radiance sum |
| Image | image | `image.glsl` | 0:Buffer B accumulated radiance<br>1:Buffer A state | 0:`4dfGRr` progressive resolved display |

数据流可以分成七层：

1. State pixel：Buffer A 只保留 `(initialFrame, samplingType, colorSamples)`。`1/2/3` 切 BRDF/light/MIS，`4` 打开采样来源着色，`Space` 重置成 MIS 且清掉着色。
2. Frame count：Buffer B 和 Image 都用 `g_frame = iFrame - initialFrame`，所以切模式或重置会让 progressive accumulation 从新帧开始。
3. SDF testbed：Buffer B 的 `map()` 用 SDF 搭四条不同粗糙度反射平面、背景、环境球和四个球形光源；`dist_march()` 找第一命中点并输出 id、point、normal、ray length。
4. Material parameterization：`calc_pixelColor()` 根据 object id 设置 roughness，再把 roughness 映射为 Blinn `specExponent`；从 mirror 到 rough 的条带让不同 BRDF 和不同光源大小产生明显方差差异。
5. Samplers and PDFs：`sample_light()/light_pdf()` 负责球光源 cone sampling，`sample_brdf()/brdf_pdf()` 负责 Blinn half-vector 采样，二者都能计算同一方向在另一种策略下的 PDF。
6. MIS integration：`integrate_lighting()` 遍历四个光源，按当前 `g_samplingType` 运行 light branch、BRDF branch 或两者；MIS 模式使用 `power_heuristic(1,lpdf,1,bpdf)` 和 `power_heuristic(1,bpdf,1,lpdf)`。
7. Progressive display：Buffer B 把当前样本颜色加到上一帧累计和，Image 用 `g_frame` 除以累计和并 gamma 输出。

### 核心函数与带注释代码

Buffer A 的状态只写左下角一个像素。它先读上一帧状态，再根据键盘纹理改 `initialFrame/samplingType/colorSamples`；每次切换模式都把 `initialFrame` 设为当前帧，后续 Buffer B/Image 便会自动重新计数。

```glsl
vec3 storedState = texture(iChannel0, vec2(0., 0.), -100.).rgb;
float initialFrame = storedState.r;
float samplingType = storedState.g;
float colorSamples = storedState.b;

if (pressSpace > .5 || iFrame == 0) {
    initialFrame = float(iFrame);
    samplingType = MULTIPLE_IMPORTANCE_SAMPLING;
    colorSamples = 0.;
}
if (pressOne > .5)   { initialFrame = float(iFrame); samplingType = BRDF_IMPORTANCE_SAMPLING; }
if (pressTwo > .5)   { initialFrame = float(iFrame); samplingType = LIGHT_IMPORTANCE_SAMPLING; }
if (pressThree > .5) { initialFrame = float(iFrame); samplingType = MULTIPLE_IMPORTANCE_SAMPLING; }
if (pressFour > .5)  { initialFrame = float(iFrame); colorSamples = 1.; }

if (this_pixel_is_being_rendered(fragCoord, vec2(0., 0.))) {
    resultingColor = vec3(initialFrame, samplingType, colorSamples);
}
```

Buffer B 从 Buffer A 取状态。`g_frame` 是当前累积帧数，不是全局 `iFrame`；这就是为什么切换采样策略后图像会重新收敛。

```glsl
void setup_globals() {
    vec3 storedState = texture(iChannel1, vec2(0., 0.), -100.).rgb;
    g_frame = float(iFrame) - storedState.r;
    g_samplingType = int(storedState.g + .5);
    g_colorSamples = storedState.b;
}
```

`map()` 构造教学测试板。四条平面通过不同 `id` 进入不同 roughness；`depth < .5` 时才把光源加入 first-hit 场景，shadow/visibility 查询用 `depth=1`，可以避免阴影 ray 把光源当作普通遮挡对象来 march。

```glsl
vec2 map(float depth, vec3 p) {
    vec2 roughObj      = vec2(roundbox_df(p - vec3(0., -.4,  1.2), vec3(5., .02, 1.), .01), ROUGH_ID);
    vec2 semiroughObj  = vec2(roundbox_df(rotate_xaxis(p - vec3(0., -.38,  0.), cos(-0.12), sin(-0.12)), vec3(5., .02, 1.), .01), SEMI_ROUGH_ID);
    vec2 semimirrorObj = vec2(roundbox_df(rotate_xaxis(p - vec3(0., -.2, -1.2), cos(-0.26), sin(-0.26)), vec3(5., .02, 1.), .01), SEMI_MIRROR_ID);
    vec2 mirrorObj     = vec2(roundbox_df(rotate_xaxis(p - vec3(0., .2, -2.4), cos(-0.5), sin(-0.5)), vec3(5., .02, 1.), .01), MIRROR_ID);

    vec2 resultObj = union_obj(union_obj(mirrorObj, semimirrorObj),
                               union_obj(semiroughObj, roughObj));
    if (depth < .5) {
        vec4 l = get_light(0);
        float lightDF = sphere_df(p - l.xyz, l.w);
        // 其余三个光源同样并入 lightDF。
        resultObj = union_obj(resultObj, vec2(lightDF, LIGHT_ID));
    }
    return union_obj(resultObj, vec2(envsphere_df(p, 11.), ENVIRONMENT_ID));
}
```

光源采样和光源 PDF 是同一套 cone 分布。`sample_light()` 根据球光源半径和距离计算 `cosThetaMax`，在这个 cone 内采方向；`light_pdf()` 对同一 surface/light 返回 `1 / solidAngle`，供 BRDF 分支命中光源时补算对方 PDF。

```glsl
float light_pdf(vec4 light, SurfaceInfo surface) {
    float sinThetaMax2 = light.w * light.w / dist_squared(light.xyz, surface.point);
    float cosThetaMax = sqrt(max(0., 1. - sinThetaMax2));
    return 1. / (TWO_PI * (1. - cosThetaMax));
}

vec3 sample_light(SurfaceInfo surface, MaterialInfo material,
                  vec4 light, out float pdf) {
    vec2 u12 = hash21(material.seed);
    vec3 ldir = normalize(light.xyz - surface.point);
    calc_binormals(ldir, tangent, binormal);

    float sinThetaMax2 = light.w * light.w / dist_squared(light.xyz, surface.point);
    float cosThetaMax = sqrt(max(0., 1. - sinThetaMax2));
    vec3 light_sample = uniform_sample_cone(u12, cosThetaMax, tangent, binormal, ldir);

    pdf = dot(light_sample, surface.normal) > 0.
        ? 1. / (TWO_PI * (1. - cosThetaMax))
        : -1.;
    return light_sample;
}
```

BRDF 采样和 BRDF PDF 也是一对。这里采 Blinn half vector，再反射入射方向得到 `wi`；`brdf_pdf()` 用同样的 half-vector 公式评估某条方向由 BRDF 策略生成的概率。

```glsl
vec3 sample_brdf(SurfaceInfo surface, MaterialInfo material, out float pdf) {
    vec2 u12 = hash21(material.seed);
    float cosTheta = pow(max(0., u12.x), 1. / (material.specExponent + 1.));
    float sinTheta = sqrt(max(0., 1. - cosTheta * cosTheta));
    float phi = u12.y * TWO_PI;
    vec3 whLocal = polar_to_cartesian(sinTheta, cosTheta, sin(phi), cos(phi));

    calc_binormals(surface.normal, tangent, binormal);
    vec3 wh = whLocal.x * tangent + whLocal.y * binormal + whLocal.z * surface.normal;
    vec3 wo = -surface.incomingRayDir;
    if (dot(wo, wh) < 0.) wh *= -1.;

    vec3 wi = reflect(surface.incomingRayDir, wh);
    pdf = ((material.specExponent + 1.) *
           pow(clamp(abs(dot(wh, surface.normal)), 0., 1.), material.specExponent)) /
          (TWO_PI * 4. * dot(wo, wh));
    return wi;
}
```

`power_heuristic()` 是本例最适合做可视化的核心：它用平方后的 `n*pdf` 比值决定两种估计器的权重。亮小光源 + glossy BRDF 会让两个 PDF 的优势区域很不一样，这正是 Veach 图的教学价值。

```glsl
float power_heuristic(float nf, float fPdf, float ng, float gPdf) {
    float f = nf * fPdf;
    float g = ng * gPdf;
    return (f*f) / (f*f + g*g);
}
```

`integrate_lighting()` 对每个光源都做两条路径。Light branch 先 `sample_light()`，再补 `brdf_pdf()`；BRDF branch 先 `sample_brdf()`，如果打中当前光源，再补 `light_pdf()`。单一策略模式下权重强制为 1，MIS 模式才使用 power heuristic。

```glsl
if (g_samplingType == LIGHT_IMPORTANCE_SAMPLING ||
    g_samplingType == MULTIPLE_IMPORTANCE_SAMPLING) {
    vec3 lightSample = sample_light(surface, material, light, lpdf);
    if (lpdf > 0. && intersect_sphere(surface.point, lightSample, light.xyz, light.w).x > 0.) {
        float bpdf = brdf_pdf(wi, lightSample, surface, material);
        float w = power_heuristic(1., lpdf, 1., bpdf);
        if (g_samplingType == LIGHT_IMPORTANCE_SAMPLING) w = 1.;
        lcol += visibility * brdf(wi, lightSample, surface.normal, material) *
                light_emission(...) * abs(dot(lightSample, surface.normal)) * (w / lpdf);
    }
}

if (g_samplingType == BRDF_IMPORTANCE_SAMPLING ||
    g_samplingType == MULTIPLE_IMPORTANCE_SAMPLING) {
    vec3 brdfSample = sample_brdf(surface, material, bpdf);
    if (bpdf > 0. && intersect_sphere(surface.point, brdfSample, light.xyz, light.w).x > 0.) {
        float lpdf = light_pdf(light, surface);
        float w = power_heuristic(1., bpdf, 1., lpdf);
        if (g_samplingType == BRDF_IMPORTANCE_SAMPLING) w = 1.;
        lcol += visibility * brdf(wi, brdfSample, surface.normal, material) *
                light_emission(...) * abs(dot(brdfSample, surface.normal)) * (w / bpdf);
    }
}
```

Buffer B 只保存累计和，Image 才做平均。这个分工让教学界面可以同时展示 raw accumulated radiance、frame count 和 resolved image。

```glsl
// Buffer B
vec3 finalColor = g_frame > .5 ? texture(iChannel0, uv).rgb : vec3(0.);
finalColor += calc_pixelColor(g_frame + hash12(uv));
fragColor = vec4(finalColor, 1.0);

// Image
g_frame = float(iFrame) - texture(iChannel1, vec2(0., 0.), -100.).r;
if (g_frame > .5) {
    vec3 scol = texture(iChannel0, uv).xyz / g_frame;
    fragColor = vec4(pow(scol, vec3(0.4545)), 1.0);
}
```

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、SDF 基元、布尔组合与 Raymarching、Shader 内应用、小游戏、GUI 与文字系统。难度 5，定位：参考样本。

学习说明：

Veach 1997 Fig 9.4 是一个 MIS 教学实验 shader。它用 SDF 搭出多光源、多粗糙度平面场景，Buffer A 用单像素状态记录采样模式，Buffer B 在 BRDF sampling、light sampling 和 multiple importance sampling 之间切换并逐帧累积，Image pass 按帧数归一化输出。它适合作为“为什么 MIS 能稳定处理亮小光源与高光 BRDF”的最小可读案例。

学习要点：
- 用单像素状态 buffer 管理采样模式，比把 UI 状态塞进主渲染 pass 更清晰。
- 同一场景同时实现 sample_light()、sample_brdf()、light_pdf()、brdf_pdf()，便于逐项对照。
- power_heuristic() 是 MIS 的核心观察点：它根据两个 pdf 的相对可信度调节样本贡献。
- 用 1/2/3 键切换 light/BRDF/MIS，可以直接观察不同采样策略在光源尺寸和粗糙度变化下的噪声差异。

练习方向：
- 第一阶段复现测试板，而不是先写 MIS。搭出四个球形光源和四条不同粗糙度的反射/半反射平面，用材质色、roughness 色和光源编号色确认场景结构接近 Veach Fig 9.4。这个场景的价值在于同时包含亮小光源、较大光源、粗糙 BRDF 和高光 BRDF。
- 第二阶段建立交互状态 pass。Buffer A 只用少量像素保存采样模式、帧数和 debug 开关，实现 1/2/3/4/Space 键切换与重置。这样可以把 UI 状态、progressive accumulation 状态和真实采样计算分开，后续阅读会清楚很多。
- 第三阶段在 Buffer B 中独立实现四个函数：`sample_light()` 负责从光源采样，`sample_brdf()` 负责从 BRDF 采样，`light_pdf()` 和 `brdf_pdf()` 负责计算对方策略下的概率密度。每完成一个函数都输出采样方向和 pdf 热力图，避免只看到最终噪声却不知道样本从哪里来。
- 第四阶段实现 `power_heuristic()`，并做三组对照：light-only、BRDF-only、MIS。重点观察亮小光源在 BRDF-only 下为什么很难命中，高光反射在 light-only 下为什么会浪费样本，以及 MIS 如何根据两个 pdf 的相对可信度调整贡献。
- 第五阶段做 progressive accumulation 实验。固定相机后分别观察 1、16、64、256、1024 帧的收敛状态，同时保留“采样来源着色”模式，用不同颜色标出 light sample 和 BRDF sample。这个模式对解释失败路径比最终彩色图更有教学价值。
- 最后把它写成路径追踪采样策略章节的实验台。它的画面朴素是有意的，学习目标是直接光采样、BRDF 采样、pdf 转换、power heuristic 和反馈累积；不要按太空、体积、噪声图案或构图作品来学习。

- 这篇应该作为采样策略教学实验台来展示，视觉朴素是它的优点。用户需要看到同一个场景在 light sampling、BRDF sampling 和 MIS 下如何失败或收敛，而不是只看最终渲染图。
- 前端应把 pass 结构可视化：Buffer A 保存键盘模式与重置状态，Buffer B 做 progressive sampling 与累计，Image pass 做除帧数和 gamma。这样能解释为什么按键切换和帧累积会影响输出，也能帮助用户理解 feedback buffer 在教学 shader 里的用途。
- 核心调试视图建议包括：采样策略模式、当前样本来源、light pdf、BRDF pdf、power heuristic 权重、visibility、单帧贡献、累计帧数。尤其是 bright small light 和 glossy BRDF 的失败模式，需要通过 pdf/权重图解释。
- 教学书里应把它放在路径追踪/直接光采样章节，而不是 PBR 外观章节。学习顺序是先搭测试板，再实现两套 sampler 和两套 pdf，最后才加 `power_heuristic()` 与 progressive accumulation。
- 前端展示建议：做成“Veach MIS 对照实验台”，上方并排显示 light-only、BRDF-only、MIS 和 sample-source debug，下方显示帧数收敛曲线、pdf/weight 热力图、键盘模式状态与重置按钮。

### 二次复查记录

复查日期：2026-07-03

- 结构确认：这是 Multiple Importance Sampling 教学/实验 shader，不是太空类视觉。Buffer A 只用一个像素保存交互状态和采样模式，Buffer B 做实际采样与累积，Image pass 按累计帧数归一化并做 gamma 输出。
- 关键实现：Buffer A 读取 keyboard，1/2/3 分别切换 BRDF importance、light importance、MIS，4 打开采样来源着色，Space 重置。Buffer B 里 `sample_light`、`sample_brdf`、`light_pdf`、`brdf_pdf`、`power_heuristic` 和 `integrate_lighting` 对 Veach 1997 Fig 9.4 的多光源/多粗糙度场景做直接对照。
- 场景与累积：`map` 构造四个不同粗糙度的反射/半反射平面、背景和四个球形光源；每帧用 hash 抖动采样并累加到 Buffer B，Image pass 用 `g_frame` 做 progressive resolve。
- 学习价值：适合作为“shader 里实现 MIS 的最小可读实验台”。后续研究路径追踪、直接光采样、BRDF 采样、power heuristic、progressive accumulation 时应优先索引。

### 质量审计记录

审计日期：2026-07-08

主分类应进入“界面_游戏_教学 / 教程_技法图鉴”一类，而不是星云或宇宙科幻。它是 Veach / PBRT / MIS 概念的可视化实验台，画面里的球形光源和反射条板只是为了展示采样策略。

技术标签保留“SDF_Raymarching”“路径追踪/直接光采样”“PBR_BRDF”“时间累积”“反馈 Buffer”“键盘交互”。移除 volumetric rendering、space-energy 和 procedural-noise 误判：源码没有体积密度积分，hash 只用于采样随机数，背景也不是星空主题。

教学定位：它应该在路径追踪章节里紧跟 Disney BRDF / Spectral Path Tracer 之后，用来解释直接光采样和 BRDF 采样各自的失败模式，以及 `power_heuristic()` 如何把两个 estimator 合在一起。
