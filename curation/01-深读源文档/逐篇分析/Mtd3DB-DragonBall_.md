# DragonBall 

```yaml
id: Mtd3DB
name: DragonBall 
author: ivansafrin
source_url: https://www.shadertoy.com/view/Mtd3DB
local_folder: assets/love-top-1000/000115-Mtd3DB-DragonBall_
thumbnail: assets/love-top-1000/000115-Mtd3DB-DragonBall_/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_cubemap_refractive_dragonball_deep
```

## 简介

DragonBall 是一个极简透明橙色球 SDF shader。它用 32 步 sphere tracing 命中半径 0.3 的球，采样 cubemap 做折射与反射，再用屏幕空间五角星 mask、中心 glow 和 rim lighting 伪装成 Dragon Ball 风格物体。它的学习价值在于展示一个很小的 SDF 场景如何靠环境贴图和屏幕空间图案快速获得可识别主题。

## 视觉理解

画面是一个橙黄色半透明玻璃球悬浮在模糊环境 cubemap 前，球体中心有一枚发光五角星，边缘有金色 rim，内部反射/折射出背景。它是一个 Dragon Ball 风格的单物体材质小练习，不是复杂场景。

这个案例适合教学“最小 SDF 球 + 环境贴图 + 屏幕空间 decal”的做法。它用真正的 sphere tracing 找球体轮廓和法线，但星形图案与内部 glow 很大程度是在屏幕 uv 上伪造的。

原始标签包括：shaderaday, dragonball, dragonballz。

原始描述线索：Shader a day shader #8

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    环境立方体贴图：采样器，绑定 iChannel1，mipmap+clamp
输出
    最终颜色：RGBA，环境与程序发光直接相加，alpha=1
核心数据
    屏幕坐标：二维位置，以画面高度归一化的居中屏幕空间
    射线：起点为三维位置、方向为单位方向，世界空间
    球面场值：严格球面带符号距离，世界空间单位
    命中距离：沿射线的非负距离，世界空间单位；耗尽32步表示未命中
    命中点与法线：三维位置和单位方向，世界空间

函数 f查询龙珠球面距离(世界点：三维位置<世界空间>) -> 带符号距离<世界空间单位>:
    返回 length(世界点) - 0.3

顶层流程
    屏幕坐标 = 当前像素/屏幕尺寸.y - (0.5*屏幕尺寸.x/屏幕尺寸.y, 0.5)
    屏幕坐标.y *= -1
    射线.起点 = (sin(0.1*时间)*2.5, 0, cos(0.1*时间)*2.5)
    相机基 = f建立朝向原点的观察基(射线.起点, 目标=(0,0,0), 滚转=0)
    射线.方向 = normalize(相机基*(屏幕坐标.x, 屏幕坐标.y, 2.5))
    [1] 命中距离, 是否命中 = f在32步内追踪球面(射线, f查询龙珠球面距离, 命中阈值=0.005, 无最大距离退出)
    如果 未命中：返回 (f按方向采样环境立方体贴图(环境立方体贴图, 射线.方向), 1)
    命中点 = 射线.起点 + 命中距离*射线.方向
    [2] 法线 = f用六次球面查询估计中心差分法线(命中点, 偏移=0.01)
    反射方向 = reflect(射线.方向, 法线)
    折射方向 = refract(射线.方向, 法线, 0.7)
    [3] 星形颜色 = f由屏幕角度与半径生成五角星(屏幕坐标, 角周期=PI/5, 半径=0.03..0.06)
    中心光颜色 = f由屏幕半径生成时间脉动橙光(屏幕坐标, 时间)
    边缘光颜色 = max(0, 0.7+dot(法线,射线.方向))*(1,0.5,0)
    [4] 环境颜色 = 0.75*(1,0.8,0)*f按方向采样环境立方体贴图(环境立方体贴图, 折射方向)
                   + 0.3*f按方向采样环境立方体贴图(环境立方体贴图, 反射方向)
    返回 (环境颜色 + 星形颜色 + 中心光颜色 + 边缘光颜色, 1)
```

### 逻辑梳理

一句话心智模型：先追踪一个缓慢环绕镜头下的小球，再用环境反射折射塑造透明球面，并把屏幕空间五角星与橙光叠在命中区域内。

1. **建立环绕球心的观察射线。** 单一 Image Pass 把像素按画面高度归一化并翻转 y，再让相机在半径 2.5 的 xz 圆上随时间移动且始终看向原点。产出是世界空间主射线，下一步用于追踪球体；唯一外部资源是 `iChannel1` cubemap，没有 Buffer 或上一帧状态。
2. **用最小 SDF 闭环寻找球面。** 已有主射线后，对 `length(p)-0.3` 最多推进 32 次，场值低于 `0.005` 即命中，耗尽预算则未命中。产出是命中距离或失败状态；源码没有最大行进距离退出，因此未命中成本固定接近预算上限，但球体本身的场值是严格距离。
3. **从命中点恢复环境查询方向。** 未命中时直接沿主射线采样一次 cubemap；命中时先由 6 次场查询得到世界空间法线，再生成一次反射方向和一次折射方向。产出是两条环境采样方向，下一步用于低成本玻璃近似；命中链最坏需要 38 次场查询。
4. **在屏幕空间生成主题图案。** 已有命中分支和居中屏幕坐标后，角度折叠产生五角星，径向距离产生随时间脉动的橙色中心光。产出是只在球轮廓内出现的程序颜色；因为它们不在球面局部空间，镜头环绕时图案仍固定正对屏幕。
5. **组合透明环境与边缘光。** 已有反射、折射方向和法线后，同一 cubemap 被采样两次，折射染成较强橙色，反射保持较弱环境色，再叠加经验 rim。产出是球面的透明与轮廓读感；这里没有远侧出口、厚度吸收、Fresnel 分权或全反射处理，只是单次方向采样近似。
6. **直接相加得到龙珠画面。** 环境颜色、五角星、中心光和边缘光在命中分支直接相加，未命中分支保留背景 cubemap。产出是 alpha 为 1 的最终 RGBA；固定居中的图案与橙色环境共同形成龙珠识别度，而成本主要来自追踪和法线查询。

### 关键算法

**1. 无距离上界的最小球体步进。** 本例复用[SDF 光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)的距离推进骨架，但 `raymarch` 只实现 32 步预算和 `result<0.005` 命中，没有公共骨架中的最大距离退出。每轮调用一次 `scene`，所以未命中像素最多查询球 SDF 32 次。球本可解析求交，这里保留 sphere tracing 是为了展示最小 SDF 闭环；扩大步长预算能追得更远，却不会增加几何细节。

**2. 六点差分法线及完整查询成本。** `getNormal` 在命中点的 x/y/z 正负方向各调用一次 `scene`，共 6 次，再标准化梯度。一个命中像素的完整链最坏是主步进 32 次加法线 6 次，共 38 次场函数调用；未命中链最多 32 次。偏移 0.01 相对球半径 0.3 较大但球面仍平滑，换到细薄 SDF 时会抹掉局部法线变化。

**3. 屏幕空间主题图案。** `atan(uv.x,uv.y)` 被折成角周期 `2*PI/5` 的三角波，再把阈值半径从 0.06 压到约 0.03，得到五个凹口的星形；中心 glow 同样只依赖 `distance(uv*4,0)`，并由 `abs(sin(iTime))` 调幅。这里的 `uv` 是相机屏幕坐标而非球面 UV，因此相机虽环绕，星形始终正对画面；它适合固定居中主题图，不提供真实表面附着。

**4. 一次方向采样的玻璃近似。** 命中分支对 `refract(rd,N,0.7)` 和 `reflect(rd,N)` 各采样 cubemap 一次，折射色乘橙色 0.75，反射色固定乘 0.3；`rim=max(0,0.7+dot(N,rd))` 另行加色。命中像素共 2 次 cubemap 采样，未命中 1 次。这里没有远侧出口、介质厚度、Beer 吸收、Fresnel 分权或全反射状态，rim 也只是经验边缘光，不能解释为完整透明光路。

### 难点效果怎样形成

可识别外观来自四层分工：半径 0.3 的 SDF 提供稳定圆轮廓，cubemap 的两种方向采样提供环境变化，屏幕五角星与脉动中心光给出主题，rim 在掠射边缘补一圈橙色分离线。相机环绕主要改变 cubemap 方向；星形本身没有三维旋转，这正是画面简洁且容易露馅的原因。

可验证删层：删除 `starColor` 与中心径向 glow 的两项后，球体轮廓、环绕相机、cubemap 折射/反射和 rim 全部保留，但 Dragon Ball 的主题识别与内部发光消失，只剩普通橙色玻璃球；若仅把 `texture(iChannel1,refr)` 替换为常量橙色，星形、中心光、rim 和反射仍在，球内随环境变化的透明错觉会消失。把球移离屏幕中心而不改屏幕遮罩，星形会与球体错位，直接验证 decal 并未绑定几何。

数值边界还包括：步进耗尽统一返回 `-1`，无法区分超距与预算不足；环境折射只使用入口法线；合成是无能量约束的加法。源码没有未使用函数，但 `ballColor` 的 alpha 和各加法项的 alpha 也被一起累加，最终 alpha 不代表物理不透明度。

## 其他信息

### 可复用技巧

- 单球材质实验可以先从 cubemap reflection/refraction 开始。
- 屏幕空间 decal 对固定居中物体很省事，适合 shaderaday 快速表达主题。
- Orbit camera 是检查透明材质和环境反射的低成本镜头。
- Rim/Fresnel 类项能让透明物体边界更清楚。

### 局限

- 星形没有绑定球面 UV，球体大幅移动或旋转时会露馅。
- 折射只是一次 cubemap 采样，没有厚度、吸收、焦散或内部多次反射。
- 场景只有一个球，缺少遮挡、投影和真实光源。
- 使用 Dragon Ball 主题时应把它理解为个人练习/视觉参考，不宜直接作为可商用素材。

### 二次复查记录

这个条目应放在“单物体材质实验”章节。它几何极小，只有一个 `length(p)-0.3` 球体，但通过 cubemap 折射、反射、rim 和屏幕空间星形迅速建立主题。教学价值在于展示一个 SDF 球如何成为材质试验台。

它也适合讲“视觉成立不等于几何正确”。五角星和中心 glow 都在屏幕 uv 上生成，因为球体始终居中，所以看起来像在球内；一旦物体离开中心、变形或需要真实旋转，这套做法就会露出屏幕空间 decal 的限制。这个对比能帮助读者判断什么时候可以用便宜伪装，什么时候必须做球面 UV 或内部几何。

折射部分是最小透明材质骨架：命中球体、差分法线、`reflect` 和 `refract` 采 cubemap，再用橙色 tint 合成。后续可以在此基础上增加 Fresnel、Beer-Lambert 吸收、厚度估计和多次内部反射；本例作为入门起点很清楚。

### 质量审计记录

- 分类确认：虽然它当前在 `material.reflection-refraction-fresnel` 下可以成立，但教学书里应把它标成“单物体透明材质练习 / cubemap 折反射入门”，避免读者误以为它是完整玻璃渲染。
- 技术可信度：现有分析准确指出球体 SDF、差分法线、cubemap reflection/refraction、rim 和屏幕空间五角星。关键限制也已经讲清：星形不是球面贴图，折射没有厚度、焦散、内部路径或真实吸收。
- 学习价值：适合作为透明材质的起步案例。它用极少几何把反射、折射、rim、主题 decal、中心 glow 集成到一个容易理解的物体上，能帮助读者先建立材质实验台意识。
- 对照关系：可和 Reflect/Refract/TIR/Fresnel、钻石/水晶类 shader 对照。这里负责讲“快速视觉成立的透明球”，更高级案例再讲全内反射、Fresnel 权重、厚度估计和多次折射。

### 当前代码阅读

这是 single image pass，依赖一个 cubemap。场景 SDF 只有一个半径 0.3 的球；画面复杂度主要来自 cubemap 反射/折射、径向 glow、rim 和星形 mask。

- GLSL 行数：75
- GLSL 字节数：2434
- 主要函数名：`calcLookAtMatrix`, `getNormal`, `mainImage`, `raymarch`, `scene`
- 关键技术：sphere SDF、raymarching、orbit camera、cubemap background、reflection/refraction、screen-space star mask、rim lighting

### 最小球体 SDF

`scene(position)` 只有一行：

- `return length(position) - 0.3`

`raymarch` 最多 32 步，如果距离小于 0.005 就认为命中，否则返回 -1。这个 shader 的几何部分非常适合入门：它展示了 sphere tracing 的最小闭环，包括 SDF、normal 差分和 hit/miss 分支。

### 环绕相机

相机原点沿圆周缓慢绕球：

- `origin = vec3(sin(iTime*0.1)*2.5, 0, cos(iTime*0.1)*2.5)`

`calcLookAtMatrix(origin, vec3(0), 0)` 让相机始终看向球心。背景 miss 时直接采样 cubemap `texture(iChannel1, direction)`。

### 玻璃感近似

命中球体后，代码计算：

- `ref = reflect(direction, N)`
- `refr = refract(direction, N, 0.7)`

主颜色由折射 cubemap 乘橙黄色 `ballColor` 得到，再加 0.3 倍反射 cubemap。它没有真正追踪球体内部路径，也没有 Beer-Lambert 吸收，但足以得到“透明橙色玻璃球”的观感。

### 星形与内部 glow

五角星不是贴在球面 UV 上，而是在屏幕 `uv` 中生成：

- `P = PI/5.0`
- `starVal` 是基于 `atan(uv.x, uv.y)` 的三角波。
- 距离中心小于 `0.06 - starVal*0.03` 时输出星形颜色。

由于球总在画面中心，这个屏幕空间星形看起来像贴在球上。内部橙色 glow 也来自 `distance(uv*4.0, vec2(0))`，并随 `abs(sin(iTime))` 脉动。

### Rim

`rim = max(0.0, 0.7 + dot(N, direction))` 在视角边缘增强橙色边光。它不是标准 Fresnel，但用途相同：强调球体外轮廓，让透明球从背景中分离。

### 教学拆解

1. 用 `length(p)-r` 建立最小球体 SDF。
2. 用 orbit camera 和 look-at matrix 固定观察球心。
3. miss 时采 cubemap 当背景。
4. hit 时用差分 normal 得到反射和折射方向。
5. 用 cubemap 折射乘橙色作为球体底色。
6. 在屏幕 uv 上生成五角星和中心 glow。
7. 用 rim 项强化透明球外轮廓。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、风格化插画、海报、笔触与非真实感渲染。难度 2，定位：案例样本。

学习说明：

DragonBall 是一个极简透明橙色球 SDF shader。它用 32 步 sphere tracing 命中半径 0.3 的球，采样 cubemap 做折射与反射，再用屏幕空间五角星 mask、中心 glow 和 rim lighting 伪装成 Dragon Ball 风格物体。它的学习价值在于展示一个很小的 SDF 场景如何靠环境贴图和屏幕空间图案快速获得可识别主题。

学习要点：
- 单球材质实验可以先从 cubemap reflection/refraction 开始。
- 屏幕空间 decal 对固定居中物体很省事，适合 shaderaday 快速表达主题。
- Orbit camera 是检查透明材质和环境反射的低成本镜头。
- Rim/Fresnel 类项能让透明物体边界更清楚。

练习方向：
- 先只写 `length(p)-0.3` 球体 SDF、32 步 sphere tracing 和差分法线，建立最小透明球实验台。这个阶段不要加五角星、glow 或调色，只确认球体命中、法线方向、相机 orbit 和背景 miss 都稳定。透明材质实验最好从单物体开始，变量少，问题容易定位。
- miss 时采 cubemap 背景，hit 时分别采 `reflect(direction,N)` 与 `refract(direction,N,0.7)`，只用环境贴图建立玻璃感。分别输出 reflection、refraction 和二者混合结果，观察法线错误、折射率变化和 cubemap 方向对透明读感的影响。这里没有厚度和内部路径，但足以作为折反射入门。
- 在屏幕 `uv` 中生成五角星和中心 glow，随后故意移动球体，观察 screen-space decal 的露馅边界。固定居中的主题图案用屏幕空间很省事，适合 shaderaday 快速表达；但物体移动、缩放或旋转时，星形不会贴着球面走，这正是该技巧的边界。
- 用 rim/Fresnel 类项强化球体边缘，再比较无 rim、弱 rim、强 rim 对透明物体轮廓识别的影响。透明物体如果只靠 cubemap 折射，轮廓容易消失；rim 能把边界从背景中拉出来，但过强会变成卡通描边或发光塑料。
- 进阶改造：把五角星从屏幕空间改成球面 UV 或内部小几何，并加入 Beer 吸收/厚度估计。球面 UV 能让星形跟随球体，内部小几何能做“封在球内”的主题物，Beer 吸收和近似厚度可以让橙色玻璃更像真实透明介质。
- 增加材质实验台视图。依次显示 SDF hit、normal、reflection cubemap、refraction cubemap、orange tint、rim、screen star、glow 和最终合成。
- 做 screen-space decal failure demo。球体居中、偏移、缩放、相机 orbit 四种状态下显示五角星与球轮廓的错位，帮助学习便宜伪装的边界。
- 建透明升级路线图。从当前一次 cubemap 折反射，到 Fresnel 权重、Beer 吸收、厚度估计、内部星形几何、多次内部反射，作为后续学习路径。
- 做 cubemap 依赖诊断。背景、reflect、refract 三个采样方向和颜色分别输出，缺失 cubemap 时给 procedural gradient fallback。
- 前端展示建议：提供 single-object material lab、decal boundary compare、transparent upgrade checklist、cubemap sampler debug、theme/reference note 和“快速视觉成立”提示。
