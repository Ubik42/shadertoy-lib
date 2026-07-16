# Fire!Fire!

```yaml
id: sdGBzt
name: Fire!Fire!
author: zguerrero
source_url: https://www.shadertoy.com/view/sdGBzt
local_folder: assets/love-top-1000/000184-sdGBzt-Fire_Fire_
render_sample: artifacts/render-samples/sdGBzt-Fire_Fire_.png
deep_status: reviewed_visual_and_code_fake_fluid_fire_preview_issue
```

## 简介

一个三 buffer 假流体火焰 shader。它不解 Navier-Stokes，而是用噪声、mask、邻域平均、回采样 advection 和力场旋转制造火焰运动；最终以 force magnitude 和 glow mask 生成火焰颜色。

## 视觉理解

本地截图是黑屏，渲染时也出现 volume 纹理 / texture overload 相关编译问题。因此当前样本不能展示原作的火焰外观。

从描述和源码看，这是一个可鼠标拖动火球的假流体火焰实验，视觉目标是用速度/力场反馈生成火焰扰动，再用暖色 gradient、glow 和简化法线光照着色。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::反馈状态生命周期

输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    鼠标状态：位置与按下标志，像素空间
    体积噪声：采样器，三维 volume、mipmap、repeat；本地目录缺少绑定的 `.bin` 资源
    上一帧 Buffer C：采样器，RG=编码二维力，BA 固定为 (0,1)
输出
    最终颜色：RGBA，程序渐变与伪光照结果，Alpha 恒为 1
核心数据
    发射器纹理：当前帧 Buffer A；RG=编码力，B=注入力遮罩，A=宽辉光遮罩
    搬运力纹理：当前帧 Buffer B；RG=平流并注入后的编码力
    力场状态：当前帧 Buffer C；RG=平滑旋转后的编码力，供 Image 与下一帧 Buffer B 读取
    有符号力：二维向量，归一纹理空间运动语义，分量范围先钳制到 -1..1

Pass/模块依赖
    Common -> Buffer A(当前发射器)
    上一帧 Buffer C + 当前帧 Buffer A -> 当前帧 Buffer B
    当前帧 Buffer B + 当前帧 Buffer A未使用样本 + 体积噪声 -> 当前帧 Buffer C
    当前帧 Buffer A + 当前帧 Buffer C -> Image
    跨帧闭环仅为：上一帧 C -> 当前 B -> 当前 C -> 下一帧 B

函数 f编码二维力到纹理RG(有符号力: 二维向量<-1..1>) -> 二维向量<0..1>
    [1] 返回 clamp(有符号力, -1, 1) * 0.5 + 0.5

顶层流程
    Buffer A:
        归一UV = 当前像素 / 屏幕尺寸
        发射中心 = 鼠标按下时的鼠标UV，否则为屏幕中心附近的双频摆动位置
        力遮罩, 辉光遮罩 = f由圆形与底边生成双层发射遮罩(归一UV, 发射中心, 屏幕宽高比)
        [2] 噪声 = f以两组移动三维坐标采样体积噪声(归一UV, 时间, 体积噪声)
        有符号力 = f由圆形径向底边上升与噪声生成注入力(归一UV, 发射中心, 力遮罩, 噪声)
        发射器纹理 = (f编码二维力到纹理RG(有符号力), 力遮罩, 辉光遮罩)

    Buffer B:
        当前发射器 = 采样当前帧 Buffer A
        旧力 = f从纹理RG解码二维力(采样上一帧 Buffer C.RG)
        [3] 回溯位移 = f由旧力加入向上偏移并换算UV步长(旧力, 速度=0.02, 屏幕宽高比)
        搬运编码力 = 采样上一帧 Buffer C(归一UV - 回溯位移).RG
        注入权重 = smoothstep(0.5, 0.75, 当前发射器.B)
        搬运力纹理 = (mix(搬运编码力, 当前发射器.RG, 注入权重), 0, 1)

    Buffer C:
        未使用源样本 = 采样当前帧 Buffer A
        当前力 = f从纹理RG解码二维力(采样当前帧 Buffer B.RG)
        邻域间距 = mix(0.006, 0.0001, smoothstep(-0.25, 0.65, length(当前力)))
        加权力和 = (0,0)；权重和 = 0
        [4] 遍历 5x5 邻域共 25 次:
            邻力 = f从纹理RG解码二维力(采样当前帧 Buffer B邻点.RG)
            权重 = length(邻力)
            加权力和 += 邻力 * 权重；权重和 += 权重
        新力 = 加权力和 / 权重和
        新力 *= 0.99
        旋转角 = f由两次体积噪声与当前力长生成湍流角(归一UV, 时间, 当前力, 体积噪声)
        力场状态 = (f编码二维力到纹理RG(旋转(新力, 旋转角)), 0, 1)

    Image:
        当前发射器 = 采样当前帧 Buffer A
        当前力 = f从纹理RG解码二维力(采样当前帧 Buffer C.RG)
        [5] 基色 = f按力长映射五段火焰渐变(length(当前力))
        辉光权重 = (当前发射器.A + 0.75 * 当前发射器.B) / 2
        基色 += f按发射遮罩生成局部加色辉光(辉光权重)
        伪法线 = normalize((当前力.x, 当前力.y, 1) * 0.5)
        基色 += 基色 * f由伪法线计算向下方向光(伪法线)
        输出 (基色, 1)

初始化与缺陷
    没有首帧、分辨率变化或边界清零协议；中性力编码应为 (0.5,0.5)，不是清零纹理
    若 25 个邻力长度全为 0，则权重和为 0，Buffer C 的除法产生未定义数值
```

### 逻辑梳理

一句话心智模型：每帧先生成火源力，再把上一帧力场反向搬运、邻域平滑并噪声旋转，最后把当前力长映射成火焰颜色。

1. **生成当前帧火源。** Buffer A 不读历史，只消费鼠标、时间和外部 volume 噪声；它输出 RG 编码力、B 注入遮罩和 A 宽辉光遮罩。鼠标未按下时圆形火源自动摆动，底边持续提供随机上升力，为下一 Pass 提供本帧注入数据。
2. **读取上一帧力场。** Buffer B 同时拿到当前 A 和上一帧 C：先从旧 C 解码中心力并加入正 y 偏移，再换算为带宽高比修正的 UV 回溯位移。第二次旧 C 采样从 `uv-force` 搬运历史图案，当前 A 只在发射遮罩内覆盖它，产出当前 B。
3. **平滑当前搬运结果。** Buffer C 接收当前 B，以中心力长选择邻域间距，再固定采 5x5 共 25 个邻点；邻力长度同时作为向量权重和除数，强邻居主导产出的平均方向。该步骤没有收敛循环，成本固定；若所有权重为 0，除零会产生未定义状态。
4. **加入阻尼与卷曲。** 上一步的平均力先乘 0.99，再由两次 volume 噪声的 z 通道决定旋转角，产出当前 C。于是唯一反馈链是“上一帧 C -> 当前 B -> 当前 C”，每帧阻尼与持续注入共同维持运动，不是完整流体求解，也没有压力或散度约束。
5. **把二维力场解释为火焰。** Image 读取当前 A 和当前 C，以力长选择深蓝到白色的五段渐变，再把 A 的宽遮罩作为局部直接加色辉光。由 `(force.x, force.y, 1)` 构造的伪法线只提供二维凹凸光感，不代表三维表面；最终不做体积积分或后处理 bloom。
6. **核算输入与成本。** 每像素 A 读 2 次 volume，B 读 1 次 A 和 2 次旧 C，C 读 1 次未使用的 A、26 次 B 与 2 次 volume，Image 再读 A/C 各一次，共 36 次纹理读取。C 中未使用的 A 样本是纯成本，Buffer B 声明的 volume 通道也不参与计算。
7. **保留初始化与资源风险。** 系统没有首帧、分辨率重置或边界清零协议，而中性编码是 0.5；清零状态会被解码成 (-1,-1)。绑定的 volume `.bin` 不在本地目录，现有本地黑屏结果仍需在正确三维采样器和多帧反馈环境中验证。

### 关键算法

**1. 有符号力通过 RG 编码跨 Pass 保存。** `[1]` 的 `EncodeForce/DecodeForce` 在 `[-1,1]` 与 `[0,1]` 间线性映射。输入输出都是二维向量；A、B、C 写入前都保持编码格式，只有参与运算时解码。中性力对应 `(0.5,0.5)`，这也解释了为什么没有显式初始化会成为兼容性风险。

**2. 发射器把圆形交互与底边火源写成当前帧输入。** `[2]` 每像素固定采样 2 次三维 volume texture。小圆 `masks.x` 产生径向力和随机扰动，但 `upForce.x=0`，不直接获得浮力；底边 `masks.z` 产生随机力和 `0.8` 的向上力。删除底边分支后仍可看到移动圆扰动力，但不会形成持续从底部上升的火焰供给。

**3. 反向回采样搬运上一帧力。** `[3]` 对应 [反馈状态生命周期](../公共逻辑/反馈状态生命周期.md) 的回采样阶段。源码的 `gravity=-0.15`，而更新是 `force.y -= gravity`，实际每帧给 y 增加 0.15；再乘 `speed=0.02` 转成 UV 位移，x 按宽高比修正。B 每像素对上一帧 C 采 2 次；`uv-force` 是 semi-Lagrangian 近似，但没有压力投影、散度约束或时间步长输入。

**4. 力长加权邻域与噪声旋转制造卷曲。** `[4]` 的双循环严格是 5x5、25 taps，不是简单除以 25：分子累计 `force*length(force)`，分母累计所有 `length(force)`，强邻居主导方向。采样间距随中心力从 `0.006` 缩到 `0.0001`；之后乘 0.99 并按噪声旋转。`source = texture(iChannel0,uv)` 在 C 中被读取却从未使用，可删除并减少 1 次采样而不改画面。

**5. 最终火焰语义来自力长调色和伪法线。** `[5]` 先把 `length(force)` 通过四个 smoothstep 段混成深蓝、紫红、橙黄到白色，再叠当前 A 的发射器辉光。法线只是 `(force.x,force.y,1)` 的归一化，向下方向光根据力的 y 分量调亮；它不代表三维几何表面。把渐变改为灰度力长后反馈运动仍完整，但火焰温度层次消失。

### 难点效果怎样形成

- **持续上升。** 底边每帧注入向上力，B 再额外给所有旧力增加正 y 偏移；反向采样把历史图案向上搬运。
- **卷曲而非整块平移。** A 的双尺度噪声扰动力、C 的力长加权平滑和噪声角旋转共同破坏规则流线，形成视觉湍流。
- **火源与流场分工。** A 的遮罩只用于本帧注入和最终辉光，长期形态保存在 C；因此移动发射器后，旧力还能在后续帧继续搬运和衰减。
- **二维图案的体积错觉。** 五段高动态渐变、源区辉光和 force-as-normal 方向光让平面力场出现热芯与凹凸，但没有真实密度、压力、温度或三维遮挡。
- **删层验证。** 删除 C 的噪声旋转后，平流和 5x5 平滑仍会形成上升火带，但卷曲方向更单一；再删除邻域平均则每像素主要沿自身旧力搬运，图案更碎、更容易保留噪声尖点。两层分别负责转向与空间连贯性。

## 其他信息

### 可复用技巧

- 对视觉火焰，force field 可以比真实速度/密度方程更容易控制。
- Encode/Decode force 能把有符号向量安全塞进普通 RG 通道。
- 初始化、移动、更新、显示拆成独立 pass，便于替换某一阶段。
- 用 force 当伪 normal 可以给 2D 火焰增加局部光照起伏。

### 局限

- 当前本地预览黑屏，需修复 volume 纹理 适配后再补视觉截图。
- 这是 fake fluid，缺少压力投影、不可压缩约束和真实密度传输。
- 效果依赖 Shadertoy volume noise 输入，离线运行要先补齐相同资源。

### 原有代码阅读与教学拆解

### Pass 与数据流

| 阶段 | 源码文件 | 写入内容 | 它在火焰中的语义 |
|---|---|---|---|
| 力场编码工具 | `common.glsl` | `EncodeForce` / `DecodeForce` | 把有正负方向的二维向量塞进普通 0-1 RG 纹理。 |
| 发射器 | `buffer_a.glsl` | RG 为新注入的 force，BA 为圆形 source/glow mask | 定义火从哪里出现，以及一开始向哪里吹。 |
| 平流 | `buffer_b.glsl` | 移动后的 force | 从上一帧 force 反向采样，把已有流场搬到新位置。 |
| 平滑与湍流 | `buffer_c.glsl` | 阻尼、邻域平均、旋转后的 force | 让流场卷曲、扩散、衰减。 |
| 着色 | `image.glsl` | 最终颜色 | 把 force 大小和 source mask 翻译成火焰渐变、辉光和伪法线光照。 |

这个图比最终画面更值得先看：Buffer A/B/C 传递的是“可视化运动的控制向量”，不是物理温度、密度、压力和速度的完整流体状态。因此它归入“反馈力场火焰”，并作为流体章节的工程近似边界案例，而不是 Navier-Stokes 教程。

### 核心函数与带注释代码

Common 的编码对是整条管线的第一个关键：

```glsl
vec2 EncodeForce(vec2 force) {
    force = clamp(force, -1.0, 1.0); // 有符号向量先限制范围
    return force * 0.5 + 0.5;        // [-1, 1] 映射为纹理可保存的 [0, 1]
}

vec2 DecodeForce(vec2 force) {
    return force * 2.0 - 1.0;        // 读取时还原方向与大小
}
```

只要忘掉 `DecodeForce()`，看起来平静的 0.5 就会被误当成有正方向的力，后面的平流和光照都会出错。教学时应先把 decoded RG 显示为箭头或方向色，再看最终火焰。

Buffer A 将 source mask、噪声和浮力合成一个新注入：

```glsl
vec2 force = circleCoord * noise.xy * circleForceAmount * masks.x;
force += (noise.xy - 0.5) * (...);       // 打破完全径向的规则扩散
force.y += (0.25 + 0.75 * noise.z) * (...); // 向上浮力，强度随噪声变化
force = EncodeForce(force);
fragColor = vec4(force.x, force.y, mask.x, mask.y);
```

RG 是下一帧要读取的控制向量，B/A 同时保存发射器范围和辉光范围。这里出现的 volume noise 只是一个三维噪声输入，用来让每一帧的力不规则，不代表有模型或贴图火焰资源。

Buffer B 是反向平流的最小版本：

```glsl
vec2 force = DecodeForce(texture(iChannel1, uv).xy);
force.y -= gravity;
force *= vec2(speed / ratio, speed);
vec2 movedForce = texture(iChannel1, uv - force).xy;
movedForce = mix(movedForce, source.xy, source.z);
```

`uv - force` 的意思是“为了知道现在这个像素应该有什么力，去上一帧它会被吹来的位置取样”。这就是 semi-Lagrangian advection 的核心方向。`source.z` 为真时用 Buffer A 的新注入力覆盖移动结果，保证火口不会被历史场完全冲走。它只搬运 force，既没有压力投影，也没有对散度作约束。

Buffer C 再把局部力场加工成湍流外观：

```glsl
totalForce += force * length(force); // 强的邻居权重更高
totalForce /= iterations;
totalForce -= totalForce * forceDamping;
float turbulence = GetNoise(uv, ratio).z - 0.5;
totalForce *= rot(turbulence);       // 旋转，不是物理解出来的涡量
```

5x5 邻域平均负责去掉过尖的向量变化，`forceDamping` 使旧运动逐渐消失，`rot(turbulence)` 给流场一个噪声角度偏转。三者的组合看上去像卷曲火焰，但代码没有求压力、密度守恒或边界条件，这就是它与完整流体求解的本质区别。

Image pass 最后才决定“它看上去像火”：

```glsl
float value = length(force);
float glow = source.w + source.z * 0.75;
vec3 color = gradient(value);
color += mix(glowColor1, glowColor2, glow) * glow;
vec3 normal = normalize(vec3(force.x, force.y, 1.0) * 0.5);
```

`length(force)` 控制冷暗到白热的颜色带，source 提供火口辉光；用二维 force 拼出 z=1 的伪 normal，只是为了让 2D 图案有局部明暗起伏。它不是来自几何表面的真实法线，因此应与 SDF 体积火焰分开学习。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：流体、粒子、反应扩散与元胞自动机、多 Pass 管线、反馈 Buffer 与时间累积。难度 4，定位：进阶样本。

学习说明：

一个三 buffer 假流体火焰 shader。它不解 Navier-Stokes，而是用噪声、mask、邻域平均、回采样 advection 和力场旋转制造火焰运动；最终以 force magnitude 和 glow mask 生成火焰颜色。

学习要点：
- 这是 fake-fluid fire：目标是可控火焰运动，不是完整 Navier-Stokes，也没有压力投影或不可压缩约束。
- `EncodeForce/DecodeForce` 把有符号力场塞进普通 RG 通道，是理解多 pass feedback 数据传输的入口。
- Buffer A 负责注入 source、径向 force、随机扰动和浮力，等于定义“火从哪里来、往哪里推”。
- Buffer B 用 `uv - force` 回采样做简化 advection，Buffer C 再用 5x5 邻域平均、damping 和 volume noise 旋转制造 turbulence。
- Image pass 把 force magnitude 映射成火焰渐变，并把 force 当伪 normal 做光照；当前本地预览受 volume sampler/feedback 初始化影响，学习时应以 pass 结构为准。

练习方向：
- 单独实现 RG force 的 encode/decode，并用调试色确认负方向、正方向和零向量都能恢复；先把有符号力场塞进普通纹理通道的基础打稳。
- 做 Buffer A 最小实验：鼠标或自动圆形 source 产生向上浮力、径向推力和随机扰动；分别输出 source mask、force xy、force length 和 volume noise 采样。
- 做 Buffer B 回采样实验，把 source texture 按 `uv - force` advect，观察火焰形状如何被拉长、弯曲和衰减；对比无 force、固定 force、反馈 force 三种情况。
- 做 Buffer C 邻域平均和噪声旋转开关，对比 5x5 平滑、damping、turbulence 对火焰运动的影响；记录它是 fake fluid，没有压力投影或不可压缩约束。
- 在 Image pass 中分别输出 force length、source glow、伪 normal 光照、gradient 色带和最终合成；同时标出当前本地预览受 volume sampler/feedback 初始化影响。
- 教学与工程排查分开：文档先讲 `EncodeForce/DecodeForce -> source 注入 -> advection -> turbulence -> shading` 管线，后续补图再验证 volume 纹理和多帧反馈。
- 增加 pass pipeline placeholder。即使当前黑屏，也为 Buffer A source/force、Buffer B advection、Buffer C turbulence、Image gradient/glow 预留分层截图位，后续修复 volume 后直接补图。
- 做 force field debugger。显示 decoded vector、length、方向角、source mask、gravity 和 turbulence 旋转前后差值，避免只看最终火焰颜色。
- 建 volume dependency card。标出 volume noise 输入、sampler 类型、当前本地预览问题、fallback 2D noise 方案和需回归的 renderer 能力。
- 做 fake-fluid 边界对照。该管线与真实 Navier-Stokes 的缺项：压力投影、散度约束、密度守恒、边界条件，用表格写清。
- 前端展示建议：提供 preview-limited badge、pass layer placeholders、force vector viewer、volume sampler diagnostics、2D fallback toggle 和 fake-fluid caveat。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 volume 纹理 编译/预览问题、多 pass fake-fluid 管线和火焰力场样本价值；当前黑屏应归因到 volume sampler 兼容和 feedback 初始化。
- Pass / 状态结构：Common 提供 `EncodeForce/DecodeForce`；Buffer A 从 volume noise 和鼠标/自动圆形 mask 生成径向 force、随机扰动、向上浮力和 source mask；Buffer B 读取 source 与上一帧 force，加入 gravity 后用 `uv-force` 回采样，形成简化 advection；Buffer C 在 5x5 邻域按 force magnitude 加权平均、damping，并用 volume noise 旋转力场制造 turbulence；Image 根据 force magnitude 做 fire gradient，叠加 source glow，用 force 构造伪 normal 光照。
- 资源判断：没有模型资源；唯一外部资源是 volume noise `.bin`，不是几何资产。火焰是 buffer force field 与 source mask 的反馈视觉。
- 预览边界：本地黑屏/编译问题集中在 volume 纹理 和 texture overload；修好 volume sampler 后还需要等待 feedback 稳定。
- 调试建议：补 renderer 的 volume 纹理 回归样例，导出 Buffer A source/force、Buffer B advection、Buffer C turbulence 和 Image；知识库拆“有符号 force 编码”“fake-fluid fire advection”“force-as-normal 着色”条目。

### 质量审计记录

复查日期：2026-07-08

- 分类结论：归入“fake-fluid fire / force-field feedback / volume-noise input / glow fire shading”。这是视觉驱动的力场反馈火焰，不是完整 Navier-Stokes 流体，也不是模型或贴图火焰素材。
- 源码证据：Buffer A 从 volume noise、鼠标/自动圆形 mask 生成 source 与 force；Buffer B 用 `uv - force` 回采样 source/force，形成简化 advection；Buffer C 用 5x5 邻域按 force magnitude 做平均、damping，再用 volume noise 旋转 totalForce 制造 turbulence；Image 以 force length 映射 `gradient`，叠加 source glow，并把 force 当伪 normal 做光照。
- 预览状态：当前预览能力已能识别 volume 输入，但本地样张仍是黑屏，和原作缩略图的暖色烟火效果不一致。因此当前样张应标记为预览受限；补图时应继续排查 volume sampler、feedback 初始化和渲染帧数。
- 教学拆法：先讲 `EncodeForce/DecodeForce` 如何把有符号力塞进 RG，再讲 Buffer B 的回采样移动，最后讲 Buffer C 的邻域平均与 turbulence。这个案例适合学习“看起来像流体”的工程近似，而不是学习物理正确流体。
