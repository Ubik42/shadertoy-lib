# For the neon style enjoyers

```yaml
id: ddcGW8
name: For the neon style enjoyers
author: mrange
source_url: https://www.shadertoy.com/view/ddcGW8
local_folder: assets/love-top-1000/000164-ddcGW8-For_the_neon_style_enjoyers
render_sample: artifacts/render-samples/ddcGW8-For_the_neon_style_enjoyers.png
deep_status: reviewed_visual_and_code_cc0
```

## 简介

一个程序化 synthwave 霓虹场景。它用 ray-plane/ray-sphere/SDF 组合三角框、玻璃球、网格地面、分形行星和远山，并通过地面反射把霓虹元素串成完整画面。

## 视觉理解

截图是合成器浪潮风格的霓虹场景：前景有透视网格地面，中景是发光三角框和球体，远处有山脊、行星和环带。色彩以蓝紫天空、粉色霓虹和青色高光为主。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::二维SDF组合与覆盖率

函数 f远景(射线起点, 射线方向):
    颜色 = f太阳方向逆平方发光(射线方向)
    如果 射线命中半径50的远处球体:
        球面坐标 = f旋转并球面化(命中点-球心)
        [1] 行星纹理 = f执行12次Kali迭代(球面坐标.yz)
        颜色 = f按球内路径长度混合行星光照与纹理(颜色, 行星纹理)
    如果 倾斜环平面在行星之前被命中:
        颜色 += f按环半径和掠射角生成发光环()
    返回 颜色

函数 f三角层(已有颜色, 射线, 当前最近距离):
    平面距离 = f射线平面求交(z=2)
    如果 平面在相机后或被更近层遮挡: 返回原值
    三角距离 = f等边三角形距离(平面点)
    [2] 如果 三角距离 < 0: 颜色 = f独立相机渲染反射球体(平面点)
    颜色 += 霓虹色 / max(abs(三角距离), 0.001) * f边缘范围(三角距离)
    如果 三角距离 < 0: 更新最近距离
    返回 (颜色, 最近距离)

函数 f山脉层(已有颜色, 射线, 反射侧, 当前最近距离):
    命中远处z平面后，把点转到重复的二维山脊坐标
    低频高度 = f三层ValueNoise()
    循环 相邻3条线段:
        两端高度各由f五层ValueNoise()求值
        最近线距 = f最小值(最近线距, f有限线段距离())
    [3] 用导数方向选择山体内侧，并按最近线距叠加霓虹轮廓
    返回 (颜色, 最近距离)

函数 f地面层(已有颜色, 射线):
    如果 未命中y=0平面: 返回原值
    地面点.xz += (0, 时间); 单元坐标 = f二维重复(地面点.xz, 1)
    网格距离 = min(abs(单元坐标.x), abs(单元坐标.y))
    反射方向 = reflect(射线方向, 向上法线)
    [4] 反射颜色 = f远景(地面点,反射方向) -> f山脉层(反射侧) -> f三角层()
    返回 f网格逆距离发光() + f按掠射Fresnel混入(反射颜色)

函数 f渲染像素(像素坐标):
    屏幕坐标 = f中心化并按宽高比修正(像素坐标)
    射线 = f由固定相机看向(0,1,0)
    [5] 颜色 = f远景() -> f地面层() -> f山脉层(正向) -> f三角层()
    输出 = f转ACES后再转sRGB(颜色 - 固定色偏)
```

### 逻辑梳理

1. 唯一的 Image pass 声明了 musicstream `iChannel0`，但全部 GLSL 没有任何 `texture(iChannel0,...)` 或 `texelFetch`；画面只依赖时间、分辨率和程序函数。
2. 主相机固定在 `(0,1,-4)`，像素先转中心化等比例坐标，再构造朝 `(0,1,0)` 的射线；场景不是统一距离场，也没有 raymarch 循环。
3. `outerSkyRender` 先做大球和倾斜平面解析求交：球面命中时执行 12 次 `cityOfKali`，环平面只有在正向且比行星交点更近时覆盖。
4. `mountainRender` 在固定 z 平面上用 3 层低频噪声判定填充、5 层高频噪声构造折线山脊，并用 `maxt` 与导数符号处理正向/反射侧遮挡。
5. `triRender` 在 `z=2` 平面计算等边三角距离；内部直接替换成另一套相机的玻璃球渲染，边界用逆距离放大为霓虹框。
6. `groundRender` 命中 `y=0` 后生成移动网格，并沿镜面反射方向再次调用远景、山脉和三角层；这是一层显式二次合成，不会递归调用地面。
7. `render` 按远景、地面、正向山脉、正向三角排序，再经 ACES 近似与 sRGB 编码输出；`maxt` 只在局部层间充当最近距离，不是完整深度缓冲。

### 关键算法

**1. 球面 Kali 纹理。** `raySphere` 返回近远两个交点，命中后把局部点重排、旋转并转成球面坐标；`cityOfKali` 固定 12 次执行 `kp=abs(kp)/dot(kp,kp)+c`，同时记录到一条投影线和原点的最小量及其迭代编号，再以逆平方根和逆四次距离发光。一次正向远景至多调用一次，地面反射命中时还会再调用一次；当 `dot(kp,kp)` 接近 0 时没有除零保护。

**2. 二维距离场充当门户与霓虹核。** 三角形、盒和有限线段骨架与 [二维SDF组合与覆盖率](../公共逻辑/二维SDF组合与覆盖率.md) 一致，但本例不把距离转成常规抗锯齿覆盖率，而用 `gcol/max(abs(d),0.001)` 产生 HDR 发光。三角内部的负号语义决定是否调用 `sphereEffect`，并更新 `maxt` 阻挡后层。

**3. 导数选择山体内侧。** 每次 `mountainRender` 先调用一次 3 octave `lofbm`，再对 3 条候选线段各求两端高度，每端调用 5 octave `hifbm`，即一层最多 33 次 `vnoise`。`(dFdy(d)<0)==!flip` 在正向与镜像视图选择相反一侧做填充，避免反射山体内外颠倒；导数也意味着该逻辑依赖相邻像素一致执行。

**4. 非递归平面反射。** 地面法线固定向上，`grr=reflect(rd,gpn)` 后只重放 `outerSkyRender -> mountainRender -> triRender`，刻意不再调用 `groundRender`，所以每像素最多一层反射。反射权重 `gpfre=(1+dot(rd,n))^8` 强调掠射角，网格则由重复坐标的轴向最小距离产生。

**5. 层序与局部深度协议。** 正向初始 `maxt=1e6`；地面命中会先把它设为地面距离，随后山脉和三角只能在其之前覆盖。地面内部另建 `rmaxt` 管反射山脉/三角。`rgb2hsv`、`sunCol1`、`skyRender` 中的 `tp`、三角层的 `op/gp`、环层的 `nrl`、地面的 `ggn` 和 `effect` 的 `aa` 在启用默认宏时均不影响输出；`THAT_CRT_FEELING` 未定义，CRT 分支不执行。

### 难点效果怎样形成

- **远景尺度**：太阳方向尖峰、巨大行星、球面 Kali 灯纹和倾斜光环建立远距离科幻背景。
- **中景符号**：倒三角的解析 SDF 给出强构图锚点，内部独立球体相机制造不受主场景深度约束的“门户”。
- **前景统一**：移动网格确定透视，单层镜面反射把行星、山和三角复制到地面，形成湿润霓虹空间。
- **显示层**：逆距离 HDR 光、`tanh` 压缩、ACES 与 sRGB 共同保留亮核和大范围辉光；musicstream 对这些层没有贡献。
- 关闭 `groundRender` 后行星、山脉、三角和球体仍在，但画面失去前景透视与上下呼应；把三角逆距离项替换为普通 `smoothstep` 描边后构图不变，霓虹外溢显著收窄；删掉 `cityOfKali` 只保留行星光照后，右上球体仍可辨认但会失去“城市灯网”细节。

## 其他信息

### 可复用技巧

- 霓虹风格可以先用几何 SDF 定义轮廓，再用距离场反向生成 glow。
- 平面反射不一定要物理准确，重复调用远景渲染函数就能得到足够可信的镜面地面。
- Kali fractal 适合做“远看像城市灯光”的高密度发光纹理。

### 局限

- 音频输入没有在当前代码路径中使用，实际不是音频响应 shader。
- 场景由多个 2D/解析求交拼接，缺少统一的真实 3D 遮挡体系。

### 原教学建议与学习拆解

- 与 Hexagone 对照：两者都用 neon，但一个是图案网格，一个是分层场景。
- 前端能力提示应标记 musicstream 未采样，默认视觉不依赖音频。
- 前端源码重点跳转 `cityOfKali()`、`triRender()`、`groundRender()`、`render()`。

主学习章节：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染。辅助关联：火焰、极光、闪电、等离子与能量线、地形、山谷、沙漠与自然场景、反射、折射、Fresnel 与玻璃/水/晶体。难度 4，定位：核心样本。

学习说明：

一个程序化 synthwave 霓虹场景。它用 ray-plane/ray-sphere/SDF 组合三角框、玻璃球、网格地面、分形行星和远山，并通过地面反射把霓虹元素串成完整画面。

学习要点：
- 这篇是解析层合成，不是统一 raymarch 场景：天空、行星、三角框、玻璃球、山脊、网格地面分别独立求交再合成。
- 霓虹轮廓先由 2D/解析 SDF 定义，再把距离反向转成 glow，适合 synthwave 这种轮廓和发光主导的风格。
- `triRender` 在二维三角 mask 内嵌入 `sphereEffect` 小渲染器，是“2D 框架里嵌 3D 物体”的可复用构图。
- `groundRender` 用反射方向重新调用天空、山脉和三角渲染函数，平面反射不物理精确但能统一整张画。
- `cityOfKali` 在行星表面制造高密度发光纹理，远看像城市灯光或科幻地表细节。

练习方向：
- 第一阶段搭分层构图骨架。分别实现天空渐变、远山、网格地面和发光三角框，每层都做开关和颜色调试。先得到 synthwave 构图，不急着加入行星和反射。
- 第二阶段实现 2D 框内 3D 物体。用 `triRender` 式三角 SDF mask 限制一个独立球体渲染函数，观察 mask 内外如何切换，边缘 glow 如何统一 2D 框和 3D 小渲染器。
- 第三阶段做镜面地面近似。根据地面法线反射 ray direction，重复调用天空、远山、三角框和行星渲染函数，比较无反射、弱反射、强反射以及湿地/镜面网格对整体统一度的影响。
- 第四阶段加入远景尺度。用 `cityOfKali` 或其他 fractal 在行星表面生成高密度发光纹理，再加入环带和山脊。分别开关行星、环、山脉、三角框，理解哪些层负责科幻尺度，哪些层负责前景构图。
- 第五阶段拆霓虹工作流。单独输出三角距离、地面网格距离、行星纹理、glow 强度、反射贡献和最终颜色。训练“几何轮廓先定义，发光再按距离反向扩散”的霓虹方法。
- 第六阶段做合成顺序表。列出天空、行星、远山、三角框、球体、地面和反射的遮挡关系，画出每一层的 alpha/深度假设，理解为什么解析层合成能比统一 raymarch 更便宜。
- 第七阶段做风格迁移。保留三角框、镜面地面和远景行星，分别换成赛博城市、复古唱片封面、科幻车库和游戏加载界面，记录 synthwave 风格由构图符号、发光距离场和高饱和调色共同决定。
- 第八阶段写边界和音频说明。标明它是 CC0 程序霓虹解析层合成，musicstream 未参与视觉路径；平面反射和分层遮挡是美术近似，不是统一 3D 遮挡体系。

原前端展示补充：

- 增加 synthwave-layer compositor。分层显示天空渐变、远山、行星/环带、三角框、框内球体、网格地面和反射贡献，说明它是解析层合成。
- 做 triangle-portal inspector。输出三角 SDF、内部 mask、边缘 glow、`sphereEffect` 小渲染器、三角内外切换和球体 Fresnel/高光。
- 建 ground-reflection panel。展示地面平面交点、网格距离、反射方向、二次调用 `outerSkyRender/mountainRender/triRender` 和湿润镜面强度。
- 做 cityOfKali planet breakdown。显示球面求交、球面坐标、Kali fractal 表面纹理、环带平面求交和远景科幻尺度贡献。
- 前端展示建议：提供 sky/mountain/planet/triangle/ground layer toggles、triangle portal mask viewer、reflection ray overlay、neon distance-to-glow controls、musicstream-not-used note、CC0 badge 和“解析层 synthwave 场景合成非统一 3D raymarch/音频响应”提示。

### 二次复查记录

这篇适合放在“解析求交场景合成 / synthwave 霓虹风格”的章节。它不是单一 raymarch，而是多个可解析层的组合：外天空、行星和环带、发光三角框、框内玻璃球、远山、地面网格与反射。

`outerSkyRender()` 负责最大视觉背景。它对远处大球做 `raySphere()` 求交，在球面坐标上调用 `cityOfKali()`，用 Kali fractal 迭代生成类似城市灯光/分形纹理的行星表面；环带则通过斜平面 `rayPlane()` 求交，再按半径范围和 Fresnel 淡出。

中景由 `triRender()` 处理。它把射线打到 z=2 平面，在二维平面上用 `equilateralTriangle()` 得到三角形距离；三角形内部直接调用 `sphereEffect()` 渲染一个独立小相机里的球体，外部则用 `gcol/max(abs(dt),0.001)` 把距离场转成强烈 neon glow。这是“2D SDF mask 内嵌 3D 小渲染器”的好例子。

地面是视觉统一的关键。`groundRender()` 先求 y=0 平面交点，用 `mod2()` 生成网格距离，再用反射方向 `grr=reflect(rd,gpn)` 重新调用 `outerSkyRender()`、`mountainRender()`、`triRender()`。它不是完整递归反射，但对湿地/镜面网格已经足够可信。

手册中应把它归为风格化场景合成模板：解析求交比 full raymarch 更容易控制构图，尤其适合 synthwave 这种轮廓、发光和反射主导的画面。

### 质量审计记录

审计结论：这是 CC0 的 synthwave/霓虹风格解析场景合成案例。metadata 中有 musicstream，但当前源码没有采样音频通道，视觉应按纯程序场景理解。

教学拆解应按层组织：`outerSkyRender` 用大球、Kali fractal 和环带做背景行星；`triRender` 用二维三角 SDF 做发光框，并在三角内部嵌入 `sphereEffect` 小渲染器；`mountainRender` 生成霓虹山脊；`groundRender` 用网格平面和反射方向重复调用远景函数，把场景统一到湿润镜面地面上。

质量边界：它不是统一 3D 遮挡体系，而是多个解析求交层的构图合成；平面反射是美术近似。前端应把 musicstream 标为未使用，避免误导用户认为它是音频响应 shader。
