# VolumetricIntegration

```yaml
id: XlBSRz
name: VolumetricIntegration
author: SebH
source_url: https://www.shadertoy.com/view/XlBSRz
local_folder: assets/love-top-1000/000564-XlBSRz-VolumetricIntegration
render_sample: artifacts/render-samples/XlBSRz-VolumetricIntegration.png
deep_status: reviewed_visual_and_code_volumetric_integration_formula_quality
```

## 简介

一个参与介质体积积分教学 shader。它用简单 SDF 场景和高度雾展示普通散射积分与改进解析步长积分的差异，尤其针对高 extinction/high scattering 情况。适合学习 volumetric fog、transmittance、single scattering、体积阴影和能量更稳定的步内积分。

## 视觉理解

本地截图可信。画面是一个雾中的球体、太阳和远处墙/地面，左右可能隐约分割出不同积分方式。整体刻意朴素，因为它主要是参与介质积分演示，而不是艺术场景。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::多频信号叠加
引用 公共逻辑::固定步长前到后体积 Alpha 合成

函数 f参与介质(世界点, 噪声纹理):
    [1] 高度雾 = f由四频纹理噪声和高度得到密度(世界点)
    球形雾 = f球内径向密度(世界点, 中心(20,19,-17), 半径5)
    散射系数 = 0.02 + 高度雾 + 球形雾
    消光系数 = f最大(散射系数 + 吸收系数0, 1e-9)
    返回 (散射系数, 消光系数)

函数 f体积阴影(起点, 点光位置):
    透射率 = 1; 步长 = 两点距离除以16
    [2] 沿线段中心固定采样16次并累乘 exp(-消光系数乘步长)
    返回 透射率

函数 f追踪场景(相机射线):
    距离 = 1; 上一步长 = 0; 总透射率 = 1; 累计散射 = 0
    最多循环100次:
        样本点 = 射线起点 + 距离乘射线方向
        散射系数, 消光系数 = f参与介质(样本点)
        入射源 = f点光反平方衰减(样本点)乘散射系数乘各向同性相函数乘f体积阴影(样本点, 光源)
        [3] 段透射率 = exp(-消光系数乘上一步长)
        [4] 段散射 = (入射源 - 入射源乘段透射率)除以消光系数
        累计散射 += 总透射率乘段散射; 总透射率 *= 段透射率
        上一步长, 材质 = f房间边界距离且把步长限制到最多1(样本点)
        [5] 如果 上一步长小于0.2: 结束循环
        距离 += 上一步长
    返回 (表面位置, 法线, 材质颜色, 累计散射, 总透射率)

函数 f最终输出(像素):
    相机射线 = f由固定相机和可选鼠标偏移构造射线(像素)
    表面数据, 散射, 透射率 = f追踪场景(相机射线)
    表面直射 = fLambert点光(表面数据)乘f体积阴影(表面位置, 光源)
    [6] 颜色 = 表面直射乘透射率 + 散射
    返回 f伽马校正(颜色)
```

### 逻辑梳理

1. 单一 Image Pass 读取 iChannel0 噪声纹理；默认 `D_DEMO_FREE`、噪声雾与 16 步体积阴影开启，墙面 bump 关闭，改进积分固定开启。
2. `getClosestDistance` 用地面、左右墙和后墙四个半空间给出最近距离，并因 `minD=1` 把每次几何推进限制在最多 1 单位；场景里没有球体表面，球只存在于参与介质密度中。
3. `getParticipatingMedia` 将常量雾、噪声高度雾和半径 5 的球形浓雾相加，输出标量 `sigmaS` 与 `sigmaE=sigmaS+sigmaA`，默认吸收为零。
4. `traceScene` 最多推进 100 次，在同一循环里做受限距离步进和视线体积积分；每个视线样本都调用一次 16 步 `volumetricShadow` 估计点光到样本的透射率。
5. 改进路径对当前 segment 使用解析散射积分，再独立更新总透射率；当下一个表面距离小于 `0.2` 时停止，若 100 次预算用完则以当前距离结束。
6. 表面着色再调用一次 16 步体积阴影，随后以 `surface*T + scatteredLight` 合成并做 `1/2.2` 伽马；默认宏下左右半屏传入的 `improvedScattering` 参数实际上被忽略。

### 关键算法

**1. 介质字段明确分离散射与消光。** `displacementSimple` 对同一纹理按 `0.5/0.25/0.125/0.0625` 四层采样，是[多频信号叠加](../公共逻辑/多频信号叠加.md)；它只扰动高度雾，因为 `D_DETAILED_WALLS=0`。`sigmaS` 决定源项强度，`sigmaE` 决定视线与光线衰减，`max(1e-9)` 防止后续除零。

**2. 体积阴影是点到光源整段的固定 16 点积分。** 每点读取介质并执行 `shadow*=exp(-sigmaE*dd)`，没有提前终止。默认改进积分的每个 view step 都调用它，最坏为 `100x16` 次阴影介质查询，最终表面 Lambert 还会再调用 16 次；低步数阴影条带正是源码注释指出的质量边界。

**3. 每段透射率遵循 Beer-Lambert。** 这与[固定步长前到后体积 Alpha 合成](../公共逻辑/固定步长前到后体积Alpha合成.md)共享维护剩余透射率的骨架，不过步长来自受限 SDF 距离而非常量。`dd` 初始为 0，所以第一轮只建立下一步长度、不贡献体积；之后每轮在当前样本位置使用上一轮得到的 `dd`，属于低成本左/右端近似而非严格中心采样。

**4. 解析 segment 积分是本例核心。** 对一段内视为常量的入射源 `S`，代码计算 `Sint=(S-S*exp(-sigmaE*dd))/sigmaE`，再乘此前累计的 `T`。相较 `S*T*dd`，它把段内消光包含进积分，高 `sigmaE` 或大步长时不会把整段能量都当作无遮挡抵达。

**5. 停止条件属于表面接近而非透射率收敛。** `dd<0.2` 即认为接近墙面；代码没有在 `T` 很小时 early out，也没有显式远裁面，只有 100 次循环和单步最大 1 的总预算。删除最大步长限制会更快撞墙，却会跨过介质变化，使体积采样不足。

**6. 默认配置并没有左右积分对照。** `mainImage` 虽传入 `fragCoord.x>width/2`，但 `D_DEMO_FREE` 分支改用编译常量 `D_USE_IMPROVE_INTEGRATION=1`，所以全屏都是改进公式。另有一个实现细节：循环内 `vec3 p` 遮蔽了外层 `p`，循环后 `getSceneColor(p, material)` 收到的 p 恒为零；当前 `getSceneColor` 只看 material，因此结果未变，但若以后按位置着色会出错。

### 难点效果怎样形成

- 雾的可见亮度来自点光反平方衰减、各向同性相函数、光路体积阴影和视线解析段积分共同作用；删除 `volumetricShadow` 后雾仍存在，但墙后与浓雾内部会明显漏光。
- 地面附近的层状雾由高度 clamp 形成，纹理四频采样只打破均匀边界；删除噪声后公式对照更干净，画面会变成平滑高度雾加一个球形浓雾区。
- 墙面仍保持清晰，是因为每段体积贡献和剩余透射率与最终 Lambert 表面按 `surface*T+scatter` 合成。替换成直接 `surface+scatter` 会让远墙不受雾消光，只像叠了一层发光滤镜。
- 要真正观察旧/新积分差异，应关闭 `D_DEMO_FREE` 并启用对应预设。仅保留默认代码的屏幕二分条件不会产生差异，因为布尔参数被宏分支绕过。

## 其他信息

### 可复用技巧

- 体积积分可以和受限 SDF sphere tracing 合并在一个 trace 循环里。
- 高散射介质中，用解析步长积分比简单欧拉累加更稳定。
- `sigmaS` 和 `sigmaE` 分开建模，方便控制散射与消光。
- 体积阴影可通过从采样点到光源的短 march 估计。

### 局限

- 场景故意简单，重点是积分公式而非美术效果。
- 只做单次散射近似，没有多重散射。
- 默认 `D_DEMO_FREE` 固定启用改进积分，左右半屏并不形成对照。
- 本地源码未见明确开源许可文本。

### 原有代码阅读

单 Image pass，输入噪声纹理。文件顶部说明它展示一种 improved scattering integration，来自作者 SIGGRAPH 2015 分享：在高 scattering 参与介质中，每一步不是简单 `S * transmittance * dd`，而是解析积分当前步长内的散射：

`Sint = (S - S * exp(-sigmaE * dd)) / sigmaE`

并用 transmittance 累积。

`getClosestDistance` 定义场景 SDF：球体、地面/墙面和可选噪声细节；`getParticipatingMedia` 根据高度和噪声给出 `sigmaS`、`sigmaE`；`volumetricShadow` 从采样点到光源做 shadow march；`traceScene` 同时推进表面距离和体积散射。`mainImage` 通过 `fragCoord.x > iResolution.x/2.0` 控制是否展示 improved scattering。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：法线、阴影、AO 与基础光照、读 ShaderToy 工程、拆函数与调试。难度 3，定位：教程样本。

学习说明：

一个参与介质体积积分教学 shader。它用简单 SDF 场景和高度雾展示普通散射积分与改进解析步长积分的差异，尤其针对高 extinction/high scattering 情况。适合学习 volumetric fog、transmittance、single scattering、体积阴影和能量更稳定的步内积分。

学习要点：
- 这条是参与介质积分公式课，朴素画面服务于普通欧拉积分与解析步长积分的对比。
- SDF surface marching 和体积积分可以共用一个 `traceScene` 推进循环，同时处理表面命中和雾贡献。
- `sigmaS` 表示散射，`sigmaE=sigmaA+sigmaS` 表示消光，二者分离能清楚控制介质能量行为。
- 高 extinction/high scattering 时，`Sint=(S-S*exp(-sigmaE*dd))/sigmaE` 比简单 `S*transmittance*dd` 更稳定。
- `volumetricShadow` 从采样点到光源短 march，沿路累乘 transmittance，提供单次散射下的体积阴影。

练习方向：
- 第一阶段建立最小参与介质场景。只含高度雾、球体、地面/墙面，把表面距离推进和体积步进放在同一个 `trace` 循环里。
- 第二阶段输出核心状态。分别显示表面命中距离、当前 transmittance、累计散射、当前高度雾密度和步长，让体积积分过程可见。
- 第三阶段实现普通欧拉积分。用 `S * transmittance * dd` 累加散射，扫描步长、散射强度和消光系数，观察亮度偏差、能量爆炸和低步数条纹。
- 第四阶段实现解析步长积分。加入 `Sint=(S-S*exp(-sigmaE*dd))/sigmaE`，用左右半屏对比普通积分和解析积分在 high extinction/high scattering 下的稳定性。
- 第五阶段单独调介质参数。分别调 `sigmaS`、`sigmaA` 和 `sigmaE=sigmaS+sigmaA`，观察散射亮度、吸收、消光和 transmittance 的区别，并用 HUD 打印每步透射率。
- 第六阶段加入体积阴影。为每个体积采样点做一次朝光源的短 march，输出有无体积阴影对照，再改变 shadow march 步数，观察阴影质量、成本和漏光。
- 第七阶段迁移到 slab cloud。保留积分公式，替换成简单 slab cloud 密度，区分积分基础和云形状建模：coverage、噪声、高度衰减、边缘侵蚀。
- 第八阶段写公式课定位。它是参与介质积分教学，不是完整美术云雾系统；可复用变量组织和公式思路，源码许可未明时不把整段代码当开放素材。

### 既有其他信息

#### 可复用技巧（原记录）

- 体积积分可以和 SDF sphere tracing 合并在一个 trace 循环里。
- 高散射介质中，用解析步长积分比简单欧拉累加更稳定。
- `sigmaS` 和 `sigmaE` 分开建模，方便控制散射与消光。
- 体积阴影可通过从采样点到光源的短 march 估计。

#### 局限（原记录）

- 场景故意简单，重点是积分公式而非美术效果。
- 只做单次散射近似，没有多重散射。
- 左右对比模式在静态截图里不如源码说明清晰。

### 二次复查记录

这篇应放在“参与介质积分基础”的核心章节。它不是为了画好看的雾，而是用最小场景解释高 extinction / high scattering 情况下，为什么普通欧拉式体积累加会不稳定。手册里要把它当公式课，而不是自然场景案例。

`getClosestDistance()` 提供球体、地面和墙面的 SDF；`getParticipatingMedia()` 返回 `sigmaS` 和 `sigmaE`，其中 `sigmaS` 是散射系数，`sigmaE=sigmaA+sigmaS` 是消光系数。`volumetricShadow(p, lightPos)` 从采样点向光源短 march，沿途累乘 `exp(-sigmaE*dd)`，得到单次散射下的体积阴影。

关键在 `traceScene(improvedScattering, ...)`。普通路径里先更新或使用 transmittance，然后用 `sigmaS * incomingLight * transmittance * dd` 近似当前步贡献；当介质很厚或步长较大时，这相当于把整段当成一个点，会产生能量误差。改进路径先计算当前步内的入射散射 `S`，再用 `Sint=(S-S*exp(-sigmaE*dd))/sigmaE` 解析积分整个 segment，然后乘以前面所有步累计的 transmittance。

主函数用屏幕左右半边切换 improved scattering，方便比较。教学时可把它和云/雾 shader 连接起来：`Cloud Ten`、`Protean clouds` 更偏视觉体积，而这篇解释体积积分的数值基础。复用时最该记住的是：步内散射积分、transmittance 累积、`sigmaS/sigmaE` 分离和体积阴影是四个独立概念。

### 质量审计记录

本轮复核把它稳定归入“参与介质积分 / 公式教学”。本地样张朴素，画面主体是雾中球体、墙面和光源；源码也明确指向 SIGGRAPH 2015/Frostbite 体积系统里的 improved scattering integration，而不是完整自然云雾美术。

学习价值集中在 `traceScene()` 的数值结构：SDF surface marching 和体积积分共用一个推进循环，`getParticipatingMedia()` 分离 `sigmaS` 与 `sigmaE`，`volumetricShadow()` 从采样点向光源累积 transmittance，改进路径用 `Sint=(S-S*exp(-sigmaE*dd))/sigmaE` 对当前步长内散射做解析积分。它应作为体积渲染章节的基础公式课，先于复杂云海和雾场案例。

本地源码未见明确开源许可文本；知识库中按学习分析归档。可复用的是积分思路和变量组织方式，不把整段源码标为开放素材。
