# Liquid in glass

```yaml
id: 3tfcRS
name: Liquid in glass
author: tmst
source_url: https://www.shadertoy.com/view/3tfcRS
local_folder: assets/love-top-1000/000179-3tfcRS-Liquid_in_glass
render_sample: artifacts/render-samples/3tfcRS-Liquid_in_glass.png
deep_status: reviewed_visual_and_code
```

## 简介

一个把玻璃容器、液体晃动和折射整合在单个反馈 buffer 里的 shader。它用少量 texel 保存简化物理状态，用 SDF 描述可替换容器和水体，再在 raymarch 中按 air/glass/water 状态机处理反射、折射、透明度和调试视图。

## 视觉理解

截图是一个透明玻璃容器和内部液体，背景被折射和模糊成暖色块。玻璃边缘、液体界面和内部反射都比较明显，像一个可拖动晃动的 potion/glass SDF demo。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::反馈状态生命周期
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    帧号：标量，当前帧序号
    时间：标量，单位=秒
    鼠标：二维位置与按下状态，像素空间
    历史 Buffer A：采样器，上一帧；第 0 行前 5 像素保存摆锤状态，其余像素是旧画面
    环境立方体：采样器，iChannel1，以世界空间方向索引
    键盘纹理：采样器，iChannel2，按键码索引 A/S/D/F 状态

输出
    Buffer A 当前帧：RGBA；绝大多数像素是场景颜色，第 0 行前 5 像素被下一帧状态覆盖
    最终颜色：RGBA，Image 最近邻复制当前帧 Buffer A

核心数据
    摆锤状态：状态，跨帧读写，包含容器位置 p、鼠标目标 q、液面方向 v、角动量 L、容器单位四元数 pr
    世界射线：记录，世界空间相机位置与单位方向
    局部射线：记录，绕状态四元数逆旋转到容器局部空间
    玻璃距离与水距离：带符号的场值，容器局部空间；玻璃为厚 0.25 的壳，水由倾斜平面裁切内腔
    当前介质：标识，空气/玻璃/水；没有玻璃到水的直接界面事件
    前景累计色：RGBA，前向 alpha 叠加的高光、环境反射与介质固定色

顶层流程
    Pass 依赖 = Buffer A 读取自身上一帧、cubemap 与键盘；Image 读取当前帧 Buffer A
    [1] 摆锤状态 = 帧号为0 ? f建立默认容器摆锤状态() : f读取五个历史状态像素(历史 Buffer A)
    相机位置, 世界射线 = f由当前像素建立世界相机射线(当前像素, 屏幕尺寸, 摆锤状态.容器位置, 时间)
    [2] 前景累计色, 世界出射方向 = f沿单路径穿过玻璃和液体(摆锤状态, 相机位置, 世界射线, 环境立方体, 键盘纹理)
    当前场景颜色 = f按前向透明度叠加环境背景(前景累计色, 环境立方体[世界出射方向])
    [3] 下一帧摆锤状态 = f由鼠标和简化力矩更新容器液面(摆锤状态, 鼠标, 时间)
    Buffer A 当前帧[当前像素] = 当前场景颜色
    如果 当前像素属于第0行前5像素:
        Buffer A 当前帧[当前像素] = f把摆锤状态编码到指定像素(下一帧摆锤状态, 当前像素.x)
    Image 最终颜色 = textureLod(Buffer A 当前帧, 当前像素/屏幕尺寸, 0)

关键子过程
    函数 f沿单路径穿过玻璃和液体(
        摆锤状态: 跨帧状态,
        世界起点: 三维位置<世界空间>,
        世界方向: 单位方向<世界空间>,
        环境立方体: 方向采样器,
        键盘纹理: 状态采样器
    ) -> 前景累计色<RGBA>, 世界出射方向<单位方向>
        局部点, 局部方向 = 用摆锤状态.pr的共轭四元数把世界射线逆旋转到容器空间
        当前介质 = 空气；前景累计色 = 透明黑
        循环 步索引 从 0 到 79:
            如果 局部点在半径4包围球外且方向朝外，或 前景累计色.A>0.95: 停止
            [4] 玻璃距离, 水距离及两条法线 = f查询玻璃水场和六点法线(局部点, 摆锤状态)
            默认步长 = abs(min(玻璃距离, 水距离))
            如果 当前介质为空气且射线从正面到达玻璃或水界面:
                [5] 前景累计色, 局部方向, 当前介质 = f在入口叠加高光反射并选择折射(当前界面, 局部方向, 环境立方体, 键盘纹理)
                沿命中距离前进并向界面内偏移 0.02
            否则如果 当前介质为玻璃或水:
                [6] 前景累计色 = f按内部负距离前向叠加介质色(前景累计色, 当前介质, 玻璃距离, 水距离, 键盘纹理)
                如果 负距离已到对应出口且射线朝外:
                    局部方向 = f折射失败时改用反射(局部方向, 反法线, 当前介质IOR/空气IOR)
                    当前介质 = 空气
                按内部正推进量或 0.02 界面偏移前进
            否则:
                局部点 += 默认步长 * 局部方向
        世界出射方向 = 用摆锤状态.pr把局部方向旋回世界空间
        D 键用步数比例覆盖前景色；否则 F 键用世界出射方向覆盖前景色

    函数 f由鼠标和简化力矩更新容器液面(
        当前状态: 摆锤状态,
        鼠标: 像素位置与按下状态,
        时间: 秒
    ) -> 下一帧摆锤状态
        鼠标按下时让鼠标射线与 y=0 平面求交，并把目标限制在原点半径5内
        容器位置向目标插值，四元数向预设姿态球面插值
        用重力与目标加速度产生力矩，衰减累计角动量，再旋转液面方向
```

### 逻辑梳理

一句话心智模型：用五个反馈像素让容器和液面像摆锤一样运动，再把每条观察射线变到容器空间，用空气、玻璃、水三态沿单一路径穿过各界面。

1. **恢复五像素摆锤状态。** Buffer A 拿到自身上一帧，第 0 行前 5 像素分别恢复容器位置、鼠标目标、液面方向、角动量和旋转四元数，首帧则使用固定初值。产出的摆锤状态同时提供当前渲染姿态与下一帧更新起点；这种压缩协议成本很低，但 Image 会把这 5 个状态 texel 一并显示在画面底边。
2. **把世界射线搬到容器空间。** 当前状态和像素相机射线已经具备，代码用容器四元数的共轭矩阵逆旋转相机、灯光和射线，同时保留以容器位置为中心的坐标关系。产出是容器局部射线，交给玻璃与水场查询；结束时方向再旋回世界空间，使 cubemap 反射和最终背景与容器旋转一致。
3. **构造玻璃壳和倾斜液面。** 局部采样点与摆锤状态已知后，容器场先定义基础形状，玻璃场把距离限制成厚 0.25 的壳，水场再用法线为 `-v` 的平面裁切内腔。产出是两份带符号场值及法线，供介质状态机判断入口与出口；这里的液面只是稳定倾斜平面，不模拟速度、压力、晃荡波或破碎。
4. **在固定预算内推进单条路径。** 局部射线与两场已经建立，步进最多循环 80 次，并维护空气、玻璃、水三种当前介质；离开半径 4 包围球且朝外，或累计 alpha 超过 0.95 时提前停止。每轮产出下一个局部点或界面事件，下一步据此着色；两场与两条六点法线无条件查询，满预算最多 1120 次容器场求值。
5. **在界面更新光路与颜色。** 空气侧命中玻璃或水后，当前点、法线和介质已知，代码叠加 Blinn 高光与一次 cubemap 反射，再用对应 IOR 折射；介质内部则翻转距离和法线，以内部距离前向叠加固定色，并在出口折射失败时反射。产出新的方向、介质标识和前景 RGBA，继续下一轮；反射不分叉成新路径，玻璃到水也必须先退回空气状态。
6. **渲染后更新下一帧姿态。** 当前像素已经用旧状态完成着色，代码才让鼠标射线更新目标，用简化力矩衰减累计角动量，并球面插值容器姿态。产出的新状态只覆盖前 5 个状态像素，供下一帧读取；这种统一更新避免当前帧像素扫描顺序影响姿态。
7. **叠加环境并直接显示。** 介质步进给出前景透明色和世界出射方向，cubemap 既补成最终背景，也为每次入口反射提供参照。Image 最近邻复制当前 Buffer A；A/S 可关闭 opacity/refraction，D/F 可改为步数或出射方向调试，因此外部 cubemap 或键盘资源缺失会直接改变可见结果与调试能力。

### 关键算法

**1. 五像素反馈状态协议。** 复用[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)的“上一帧读取、当前帧更新、写回”骨架，但本例只把状态压在 `(0..4, 0)`，而不是更新整张模拟纹理。`readState()` 在 `iFrame == 0` 使用固定初值；从第 1 帧起固定执行 5 次 `texelFetch`。渲染使用旧状态，随后每个片元都计算同一份新状态，只有前 5 个片元通过 `writeState()` 覆盖颜色，因此 Image 复制的是当前画面加 5 个状态像素。

**2. 世界射线与容器局部空间。** `getCamera()` 生成世界射线，`march()` 再以 `qToMat(qConj(s.pr))` 逆旋转相机、灯和方向。容器 SDF 自身仍以 `s.p` 为中心，所以旋转只改变射线相对容器的方向；结束时用 `qToMat(s.pr)` 把折射后的方向转回世界空间采 cubemap。这个顺序让容器旋转、液面摆动和环境方向保持一致。

**3. 摆锤式液面状态更新。** 鼠标按下时，鼠标射线与 `y=0` 平面求交得到 `q`，并把目标限制在距原点 5 以内。随后 `p += 0.25(q-p)`，容器朝预设姿态以 `0.075` 做 slerp；局部加速度为 `-0.25(q-p)+(0,-1,0)`，力矩 `T=cross(v,a)`，角动量按 `L=0.96L+0.2T` 衰减累积，最后用 `0.25|L|` 旋转单位向量 `v`。它只产生稳定的倾斜自由表面，不求解液体速度、压力或破碎。

**4. 两个场与固定查询成本。** 每轮先各调用一次 `sdfGlass`、`sdfWater`，又无条件为两者做 6 点中心差分，因此是 14 次顶层 SDF 查询；每次查询内部都恰好调用一次 `sdfContainer`，满 80 轮即 1120 次容器场求值。法线即使远离界面也会计算，这是稳定但昂贵的实现边界。`sdfWater` 的平面法线来自 `-s.v`，`sdfGlass` 的 interval 厚度固定为 `0.25`。

**5. 单路径介质事件与全内反射。** 空气侧以 `distance < 0.01` 且 `dot(normal, ray) < 0` 判断进入；Schlick 基础反射率为 `((n2-n1)/(n2+n1))^2`，玻璃分支把常见五次幂改为三次幂，水仍用五次幂。`refractFix()` 计算 `k=1-eta^2(1-(N·I)^2)`；`k<0` 时直接 `reflect`，否则返回折射方向。这里始终只保留一条透射主射线，反射只采一次 cubemap 后叠色，不是反射/折射 ray tree。

**6. 内部距离着色与状态边界。** 在玻璃或水中使用 `-sdGlass` / `-sdWater` 作为正推进量，并分别以 `clamp(0.6*d,0,1)`、`clamp(0.15*d,0,1)` 前向叠加固定颜色；出口命中后使用玻璃/空气或水/空气 IOR。状态机没有直接的 glass-to-water 事件，而是玻璃出口先回到 air，再由后续步进进入 water，因此它是分离壳层的工程近似，不是任意接触介质的通用边界求解器。

### 难点效果怎样形成

玻璃容器的可读性来自四层共同作用：`sdfInterval` 形成有厚度的壳；入口法线产生高指数高光与角度相关 cubemap 反射；`refractFix` 改变后续背景方向；介质内负距离又给玻璃和水加入随深度增加的 alpha。只有固定 alpha 而没有方向变化时，背景不会弯折；只有折射而没有壳厚和高光时，边缘又很难辨认。

“晃动液体”由反馈状态而非流体网格形成。容器目标、角动量和单位向量 `v` 跨帧延续，`v` 同时成为液面平面的朝向，软差集再把平面与容器内腔组合。四元数只负责容器局部空间，液面方向由简化摆锤单独更新，所以拖拽后会出现滞后和回摆，但不会出现波纹、飞溅或体积守恒。

可验证删层：删除 `updateState(s)` 与 `writeState(...)`，并固定首帧状态，容器 SDF、玻璃厚度、air/glass/water 折射、高光和 cubemap 背景都会保留，但鼠标拖动、液面滞后和跨帧回摆全部消失。另一条更细的验证是按 S 键跳过 `refractFix`：壳轮廓、内部 opacity、高光和 cubemap 反射仍在，背景弯折与介质方向变化消失，可直接区分“透明着色”与“折射光路”。

实现上每像素还固定读取 4 个键盘 texel；`skipRefraction` 只禁止方向更新，介质状态仍会切换。A 键只关闭内部颜色累积，不关闭界面高光和反射。最大步数、包围球离开条件与 alpha 早停共同限制成本，但没有显式总行进距离上限；若非保守组合场给出异常小步长，只能依赖 80 轮预算结束。

## 其他信息

### 可复用技巧

- 交互物理状态可以和渲染结果共用一个 buffer，只要固定保留前几个 texel。
- 折射 marcher 要显式维护当前介质，不能只看最近 SDF。
- `refractFix` 用全反射替代 GLSL `refract` 的零向量，能避免黑斑。
- 容器 SDF 和液体平面分离后，替换瓶子形状很容易。

### 局限

- 液体只是 pendulum-like 平面晃动，不是真正流体模拟。
- 透明折射依赖 cubemap 背景，缺少真实场景物体的多次折射。
- 所有状态写在同一个 buffer，改分辨率、清空或采样器设置错误都会影响交互连续性。

### Pass 与数据流

这篇是“玻璃容器与液体状态机”的最小核心案例。它和 `Multiple Transparency` 的区别很明确：这里没有保留反射/折射子树，也没有固定 ray stack；它沿一条 ray 前进，并维护当前 ray 正处在 `air`、`glass` 还是 `water`。教学重点是“介质状态和界面事件”，不是多透明对象的分支合成。

| Pass | 输入 | 输出 | 教学作用 |
|---|---|---|---|
| Buffer A | `iChannel0 = Buffer A` 上一帧、`iChannel1` cubemap、`iChannel2` keyboard、`iMouse` | 画面颜色，同时在前 5 个 texel 保存状态 | 读取/更新交互物理状态，构建容器/玻璃/水体 SDF，并在 `march()` 中维护 air/glass/water 介质状态。 |
| Image | `iChannel0 = Buffer A` | 最终颜色 | 只复制 Buffer A，说明主体算法全部在 Buffer A。 |

Buffer A 的数据流分两条线：

1. 状态线：`readState()` 从上一帧前 5 个 texel 读取容器位置 `p`、鼠标目标 `q`、液面法线/摆锤向量 `v`、角动量 `L` 和容器旋转四元数 `pr`；`updateState()` 用鼠标投影、简化 torque 和 slerp 更新它们；`writeState()` 把新状态写回同一批 texel。
2. 渲染线：相机 ray 进入 `march()`，先被变换到容器局部空间，再同时查询 `sdfGlass()` 和 `sdfWater()`；每遇到界面就根据当前介质切换状态、计算 Schlick 反射、`refractFix()` 折射、内部 opacity 和调试视图。

`shader.json` 的输入也说明了这一点：Buffer A 的 channel 0 是自反馈，channel 1 是 cubemap，channel 2 是键盘；Image pass 只从 Buffer A 取最终像素。

### 核心函数与带注释代码

前 5 个 texel 是这篇的交互状态表。它们和普通画面像素共存在 Buffer A 中，所以初始化、读取和写回都必须保持 texel 坐标稳定。

```glsl
struct state {
    vec3 p;  // 容器当前位置 / pendulum pivot
    vec3 q;  // 鼠标投影得到的目标点
    vec3 v;  // 液面法线或摆锤 bob，控制液面倾斜
    vec3 L;  // 角动量
    vec4 pr; // 容器旋转四元数
};

state readState() {
    state s = state(...);
    if (iFrame > 0) {
        s.p  = texelFetch(LAST_FRAME, ivec2(0, 0), 0).xyz;
        s.q  = texelFetch(LAST_FRAME, ivec2(1, 0), 0).xyz;
        s.v  = texelFetch(LAST_FRAME, ivec2(2, 0), 0).xyz;
        s.L  = texelFetch(LAST_FRAME, ivec2(3, 0), 0).xyz;
        s.pr = texelFetch(LAST_FRAME, ivec2(4, 0), 0);
    }
    return s;
}
```

几何层拆成三个函数。容器外形、玻璃厚度和液面裁切互相独立，所以后续改成瓶子、杯子或异形罐时，不需要重写整个 marcher。

```glsl
float sdfContainer(vec3 p, state s) {
    vec3 d = abs(p - s.p);
    vec3 d2 = d * d;
    float sdBase = pow(dot(d2, d2), 0.25) - 2.0; // superellipse 外壳
    float sdInner = length(d.xz) - 0.6;          // 内腔
    return opSmoothSubtraction(sdInner, sdBase, 0.5);
}

float sdfWater(vec3 p, state s) {
    float dglass = sdfContainer(p, s);
    float depth = -0.25;
    float dsurf = sdfPlane(s.p + depth * s.v, -s.v, p); // 倾斜液面
    return opSubtraction(opSmoothSubtraction(dsurf, dglass, 0.15), dglass);
}

float sdfGlass(vec3 p, state s) {
    return sdfInterval(0.0, GLASS_THICKNESS, sdfContainer(p, s)); // 壳层 interval
}
```

`refractFix()` 是透明状态机的安全阀。GLSL `refract()` 在全内反射时返回零向量，这会让后续 ray 方向失效；这里直接退回 `reflect()`。

```glsl
vec3 refractFix(vec3 I, vec3 N, float eta) {
    float k = 1.0 - eta * eta * (1.0 - dot(N, I) * dot(N, I));
    return k < 0.0
        ? reflect(I, N) // 全内反射
        : eta * I - (eta * dot(N, I) + sqrt(k)) * N;
}
```

`march()` 的关键不是最近距离，而是 `curSubstance`。同样的 `sdGlass/sdWater`，在空气、玻璃内部和水内部的语义不同；进入和离开界面时要用不同 IOR 比值。

```glsl
int curSubstance = SUBSTANCE_AIR;

for (int i = 0; i < STEPS; i++) {
    float sdGlass = sdfGlass(pCur, s);
    float sdWater = sdfWater(pCur, s);
    vec3 nvGlass = SDF_NORMAL(sdfGlass, pCur, s);
    vec3 nvWater = SDF_NORMAL(sdfWater, pCur, s);

    if (curSubstance == SUBSTANCE_AIR) {
        if (sdGlass < SDF_EPS && dot(nvGlass, nvRayCur) < 0.0) {
            curSubstance = SUBSTANCE_GLASS;
            // 空气 -> 玻璃：Schlick 反射 + cubemap，高折射率进入。
            nvRayCur = refractFix(nvRayCur, nvGlass, IR_AIR / IR_GLASS);
        } else if (sdWater < SDF_EPS && dot(nvWater, nvRayCur) < 0.0) {
            curSubstance = SUBSTANCE_WATER;
            nvRayCur = refractFix(nvRayCur, nvWater, IR_AIR / IR_WATER);
        }
    } else if (curSubstance == SUBSTANCE_GLASS) {
        float sdGlassInv = -sdGlass;
        vec3 nvGlassInv = -nvGlass;
        color = blendOnto(color, clamp(GLASS_OPACITY * sdGlassInv, 0.0, 1.0)
                                * vec4(GLASS_COLOR, 1.0));
        if (sdGlassInv < SDF_EPS && dot(nvGlassInv, nvRayCur) < 0.0) {
            curSubstance = SUBSTANCE_AIR;
            nvRayCur = refractFix(nvRayCur, nvGlassInv, IR_GLASS / IR_AIR);
        }
    } else if (curSubstance == SUBSTANCE_WATER) {
        float sdWaterInv = -sdWater;
        vec3 nvWaterInv = -nvWater;
        color = blendOnto(color, clamp(WATER_OPACITY * sdWaterInv, 0.0, 1.0)
                                * vec4(WATER_COLOR, 1.0));
        if (sdWaterInv < SDF_EPS && dot(nvWaterInv, nvRayCur) < 0.0) {
            curSubstance = SUBSTANCE_AIR;
            nvRayCur = refractFix(nvRayCur, nvWaterInv, IR_WATER / IR_AIR);
        }
    }
}
```

ASDF 键是长期调试入口：A 跳过 opacity，S 跳过 refraction，D 输出 step 数，F 输出 normal。透明容器 shader 出错时，先用这些开关判断问题来自厚度、折射方向、步进还是法线。

### 教学拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：水体与海面、多 Pass 管线、反馈 Buffer 与时间累积、流体、粒子、反应扩散与元胞自动机。难度 5，定位：参考样本。

学习说明：

一个把玻璃容器、液体晃动和折射整合在单个反馈 buffer 里的 shader。它用少量 texel 保存简化物理状态，用 SDF 描述可替换容器和水体，再在 raymarch 中按 air/glass/water 状态机处理反射、折射、透明度和调试视图。

学习要点：
- 交互物理状态可以和渲染结果共用一个 buffer，只要固定保留前几个 texel。
- 折射 marcher 要显式维护当前介质，不能只看最近 SDF。
- refractFix 用全反射替代 GLSL refract 的零向量，能避免黑斑。
- 容器 SDF 和液体平面分离后，替换瓶子形状很容易。

练习方向：
- 用前几个 texel 保存 `p/q/v/L/pr` 交互状态，并做调试视图显示容器位置、目标、液面法线、角动量和四元数。这个 shader 的特殊点是交互物理状态和渲染结果共用一个 feedback buffer；固定 texel 的语义必须先画清楚，否则透明渲染错误很难定位。
- 用鼠标投影更新目标点 `q`，再通过简化 torque 更新 `L` 和液面方向 `v`，明确液体是摆锤式平面晃动。它不是自由表面流体，也没有粒子或压力投影；液面近似为会随容器运动倾斜的平面，适合展示杯中液体晃动的视觉。
- 把容器 SDF、玻璃壳 interval 和液面平面裁切分成三个函数，方便替换杯子/瓶子外形。容器形状决定玻璃外壳，interval 决定厚度，液面平面决定水体截断。三者拆开后，可以把杯子换成瓶子、球罐或异形容器。
- 在 marcher 中显式维护 air/glass/water 介质状态，界面处处理 Schlick、`refractFix`、全反射和厚度 opacity。透明介质不能只找最近 SDF；射线进入玻璃、进入水、离开水、离开玻璃时，每一步的折射率和反射权重都不同。`refractFix` 用全反射替代零向量，能避免黑斑。
- 用 A/S/D/F 或 UI 开关显示 opacity、refraction、step debug、normal debug，排查透明介质状态机的错误。透明 shader 的 bug 往往表现为黑块、错误穿透或边界闪烁；调试视图要长期保留，方便区分是几何 interval、介质状态还是折射方向出了问题。
- 增加状态 texel viewer。把前 5 个 texel 解码成 `p/q/v/L/pr`，显示数值、向量箭头和上一帧/当前帧差值，方便定位 feedback buffer 初始化或采样错误。
- 做介质路径追踪。沿选定 ray 列出 air -> glass -> water -> glass -> air 的界面事件、法线、折射率、Schlick 权重、厚度 opacity 和全反射状态。
- 建几何层剥离。container outer SDF、inner cavity、glass interval、水体平面裁切、最终最近界面五栏显示，帮助替换瓶子形状。
- 做调试键前端化。A/S/D/F 对应 opacity、refraction、step、normal 的状态直接显示在 UI 上，并提供鼠标拖动/固定姿态两种重放。
- 前端展示建议：提供 state texel inspector、medium event log、geometry layer toggles、slosh replay、keyboard debug badges 和 cubemap dependency 提示。

案例关系：

- 锚点角色：本篇是玻璃容器与液体介质状态机的最小核心案例，负责讲 `air -> glass -> water -> air` 这类界面事件如何在单条 ray 中维护。
- 与 `IcePrimitives` 的关系：两者都要处理介质内步进，但 `IcePrimitives` 重点是同一个透明 SDF 的出口追踪，本篇重点是多个介质的 IOR、opacity 和界面顺序。
- 与 `Multiple Transparency` 的关系：本篇保留一个当前介质状态；`Multiple Transparency` 保留反射/折射 child ray 的固定数组栈。先读本篇能理解“光线在哪个介质里”，再读 ray stack 才能理解多个 child 的状态继承。
- 边界提醒：液体晃动只是 pendulum-like 平面近似，不是自由表面流体；cubemap 是主要反射/折射参照，场景内多次折射并不完整。

### 二次复查记录

复查日期：2026-07-03

复查结论保持：这是“交互状态 + SDF 玻璃/液体折射”的工程型 shader，而不是真实流体。Buffer A 同时承担状态持久化、物理更新、raymarch 和最终颜色，Image pass 只是复制 Buffer A。

补充源码依据：

- `state` 结构把 `p/q/v/L/pr` 写在前 5 个 texel，分别表示容器位置、鼠标目标、液体法线/摆锤、角动量和容器四元数。
- `updateState()` 用鼠标投影驱动 `q`，再用简化 torque 更新 `L` 和液面方向 `v`。
- `sdfContainer()` 用 superellipse 外形减去内部圆柱，`sdfWater()` 用液面平面裁切容器内部，`sdfGlass()` 用 interval 生成玻璃厚度。
- `march()` 显式维护 air/glass/water 三种介质，界面处计算 Schlick 反射、`refractFix()` 折射和厚度 opacity。
- A/S/D/F 键分别控制 opacity、refraction、step debug、normal debug。

学习价值：

- 适合放进“透明介质 raymarch 状态机”主题。
- 这种少量 texel 存交互状态的写法，适合作为固定视角/可拖拽容器类 shader 的模板。
- 本地预览若键盘 sampler 或 self-buffer 失效，会直接破坏调试和晃动状态。

### 质量审计记录

审计结论：这篇应归入 interactive transparent-medium state machine / SDF glass-liquid refraction / feedback-buffer slosh state。它是工程型透明介质 demo，不是真实流体模拟。

教学手册中建议按状态和介质两条线讲：前 5 个 texel 保存 `p/q/v/L/pr`，用于容器位置、鼠标目标、液面法线/摆锤、角动量和四元数旋转；`updateState` 用鼠标投影和简化 torque 更新液面方向。几何上 `sdfContainer` 定义容器，`sdfGlass` 由 interval 生成厚玻璃壳，`sdfWater` 用液面平面裁切容器内部。`march` 显式维护 air/glass/water 三种介质，界面处用 Schlick、`reflect`、`refractFix`、厚度 opacity 和 cubemap skybox 合成透明结果。

质量边界：源码未见明确许可证，并依赖 self-buffer、cubemap 和 keyboard。液面只是 pendulum-like 平面晃动，没有 Navier-Stokes、自由表面破碎或真实多次折射；但它非常适合教学“透明 raymarch 不能只找最近 SDF，必须维护当前介质状态”。
