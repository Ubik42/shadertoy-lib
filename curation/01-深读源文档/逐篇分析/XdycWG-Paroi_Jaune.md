# Paroi Jaune

```yaml
id: XdycWG
name: Paroi Jaune
author: XT95
source_url: https://www.shadertoy.com/view/XdycWG
local_folder: assets/love-top-1000/000116-XdycWG-Paroi_Jaune
thumbnail: assets/love-top-1000/000116-XdycWG-Paroi_Jaune/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_paroi_jaune_multi_buffer_cc_by_nc_sa
```

## 简介

Paroi Jaune 是一个黄色岩壁/地貌特写 shader。主 pass 使用噪声导数和 displacement 塑造粗糙岩面，并叠加云层、云影、AO、软阴影和 bump mapping；后续 pass 做 bloom、景深、vignette 与 ACES 调色。适合作为“导数噪声岩石”“景深地貌”“多 pass 后处理”的参考。

## 视觉理解

这是一个黄色岩壁/山体近景 shader，画面有强烈景深、bloom 和云雾遮挡。缩略图的主体是被暖黄色光照照亮的粗糙岩面，远处有云和天空，整体更像“电影感地貌特写”而不是完整可漫游地形。视觉关键词是岩壁噪声导数、粗糙 displacement、云层投影、景深和 ACES 调色。

适合放入“岩石材质”“噪声导数地形”“云影/体积云”“多 pass 后处理”参考组。对学习者来说，它的价值在于展示导数噪声如何同时服务高度形变、法线细节和材质粗糙度。

原始标签：raymarching, noise, terrain, sdf, clouds。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::多频信号叠加
引用 公共逻辑::无UV表面的三向纹理投影与差分凹凸

函数 f岩壁位移(空间点):
    原点 = 空间点
    [1] 连续5层调用f带导数噪声，累加值分量，并用导数扭曲下一层坐标
    从 原点 * 32 开始再累加4层未扭曲高频噪声
    返回 位移

函数 f岩壁场(世界点):
    返回 0.4 * (0.5 * 世界点.y + 10.3 * f岩壁位移(世界点 * 0.1))

函数 fBufferA主渲染(像素):
    相机原点 = (-1, 4.5, 182)
    射线 = f经YZ和XZ固定旋转的相机射线(像素)
    点 = 相机原点 + 5 * 射线
    累计距离 = 0
    [2] 最多循环128次:
        步长 = f岩壁场(点)
        累计距离 += 步长
        点 += 射线 * 步长
        如果 步长 < 0.001 或 累计距离 > 80: 结束
    法线 = f对岩壁场做中心值加三个负轴偏移的差分(点)
    [3] 颜色 = f岩壁AO阴影与三向凹凸着色(点, 法线)
    如果 点距相机 < 80:
        颜色 = f沿视线回采32层云并按密度混合(颜色)
    [4] CoC = f钳制((点距相机 / 100 + 0.65) ^ 50)
    返回 (颜色, CoC)

函数 fBloom链(当前A):
    [5] B = f横向采样13次LOD3(当前A, 间隔3像素) / 12
    C = f纵向采样13次(B, 间隔3像素) / 12
    返回 C

函数 fImage(当前A, 当前C):
    CoC = f采样(当前A).a
    [6] 远景模糊 = f在7×7邻域按邻居CoC和高斯权重采样LOD2(当前A)
    颜色 = f混合(当前A.rgb, 远景模糊, CoC)
    颜色 += 0.7 * fBloom非线性增强(当前C) ^ 2
    返回 fACES映射(f暗角(颜色))
```

### 逻辑梳理

1. Common 的 `noised()` 实际返回 `(dx,dy,dz,value)`；岩壁位移前 5 层用导数扭曲后继坐标，后 4 层从原坐标的 32 倍频率补细节。
2. Buffer A 从固定相机生成射线，在近端 5 处开始，最多 128 次按 `map()` 返回值推进；小于 `0.001` 或累计推进超过 80 时停止。
3. 近于 80 的点进入岩壁着色：材质、两组各 8 次的随机半球 AO、最多 32 步软阴影，以及 12 次纹理读取的三向差分凹凸共同塑造表面。
4. 开启的云层沿相机到表面回采 32 层；密度足够时每层还会调用最多 16 步的快速阴影，因此云是当前最重的可选层。
5. Buffer A 的 alpha 保存远景 CoC；自反馈 `iChannel1` 只在未启用的 `ENABLE_TEMPORAL_JITTERING` 分支使用，当前画面没有时间累积。
6. Buffer B/C 分别做水平、垂直 13 tap bloom，形成当前帧的两级模糊纹理。
7. Image 用 A 的 alpha 控制 49 tap LOD2 景深，再叠加 C 的 bloom、暗角和 ACES；最终 alpha 固定为 1。

### 关键算法

**1. 导数域扭曲的九层位移。** 参见[多频信号叠加](../公共逻辑/多频信号叠加.md)。前 5 层振幅从 `0.5` 起每层减半，频率每层翻倍；`rnd.w` 是噪声值，`rnd.xyz*0.2*s` 扭曲下一层坐标，且第 3 层后 `s` 翻转。后 4 层从原点 `*32` 开始，仅倍频并继续减半。`map()` 将这个信号以 `10.3` 放大后叠加 `0.5*y`，再整体乘 `0.4`；它服务艺术位移，未证明为严格 SDF。

**2. 有上限但无命中标志的距离推进。** `raymarch()` 从 `ro+5*rd` 开始，循环上限 128，以 `d<0.001` 或累计 `l>80` 停止，并总是返回最后一点。之后 `shade()` 只按 `length(p-ro)<80` 判断是否着色岩壁，否则保留天空；法线仍在分支前计算。负步长或非保守位移可能影响稳定性，这是把噪声场当距离推进的边界。

**3. 表面、云和阴影的组合成本。** `normal()` 是 4 次 `map()`；两次 `ambientOcclusion()` 各固定 8 次 `map()`，主阴影最多 32 次。凹凸参见[无UV表面的三向纹理投影与差分凹凸](../公共逻辑/无UV表面的三向纹理投影与差分凹凸.md)：中心与三个负轴偏移各做一次 `tex3D()`，合计 12 次二维纹理采样，再去除法线方向梯度。这里 `tex3D()` 按 `abs(n)` 加权后固定除以 3，而不是除以权重和，亮度会随朝向变化。云固定回采 32 层，每层为当前位置和 `p+sunDir` 各做一次 5-octave 密度查询；当前位置有云时再做最多 16 次 `map()` 的 `shadowFast()`。

**4. CoC 写入跨 Pass 协议。** `depth=length(ro-p)/100`，`coc=clamp((depth+0.65)^50,0,1)`，所以远点迅速接近 1。这个 alpha 不是几何深度，而是已经塑形的模糊权重；Image 既用中心 CoC 混合清晰/模糊结果，也用每个邻居自身 alpha 作为模糊 tap 权重。

**5. 两级 bloom 的真实采样核。** B 从 `-6` 到 `6` 共采 13 个 LOD3 样本，C 同样采 13 个线性样本，步距均为 3 像素。源码却都除以 12，因此常量输入会被每级放大 `13/12`，两级后约为 `1.174`；这不是归一化高斯或双边滤波，注释中的“bilateral”与实现不符。

**6. 49 tap 远景模糊与最终映射。** `farBlur()` 对 7×7 邻域调用 `textureLod(...,2)`，权重是邻居 alpha 乘可分离四项高斯表；权重为零时返回黑色。形参 `r` 没有被函数使用。Image 再把 bloom 向 `dot(bloom,bloom)` 偏置、平方放大高亮，随后暗角并进入 Narkowicz ACES 曲线。

### 难点效果怎样形成

- **岩壁的层级粗糙度。** 低中频位移决定轮廓，导数域扭曲破坏规则 octave，高频四层补碎裂，纹理差分凹凸只改变光照法线。删除后四层时大形仍在但表面更蜡；删除位移只留 bump 时轮廓会变成近似平面。
- **黄色岩体的体积感。** 暖色漫反射、冷环境光、背向暖光、双尺度 AO 与太阳软阴影同时读出凹凸。只去掉 AO 会让沟槽和接触暗部明显变浅，但几何交点不变。
- **云雾遮挡。** 32 层密度混合把云放在相机与岩壁之间，快速阴影又让云内部产生亮暗结构。关闭 `ENABLE_CLOUDS` 会直接露出更清晰、更便宜的岩壁，并移除主要的大尺度空气遮挡。
- **电影感后期。** CoC 先把远处岩壁送入 49 tap 景深，13×13 的可分离 bloom 扩散高亮，暗角和 ACES 压住边缘及峰值。删除 bloom 保留 DOF 时画面仍有焦外层次，但暖色高光不再外溢；把两处 `/12` 改成 `/13` 会降低 bloom 能量而不改变模糊半径。

## 其他信息

### 可复用技巧

- 用噪声导数生成 displacement，同时辅助法线和材质粗糙感。
- 主 pass 输出 circle-of-confusion alpha，后处理 pass 可据此做景深。
- 体积云可以在主渲染阶段混合，也可以用开关控制性能成本。
- bloom 分成横向和纵向两层，结构简单且便于调整半径。
- ACES/filmic tone mapping 能让暖黄色岩壁和高光更稳定。

### 局限

- 复用受 CC BY-NC-SA 3.0 约束。
- 性能成本偏高，云层、云影、128 步 raymarch 和后处理叠加后不适合低端设备。
- 镜头固定，适合作为岩壁风格样本，不是完整开放地形系统。
- 如果关闭云层，画面构图和阴影气氛会明显变化。

### 二次复查记录

Paroi Jaune 应放在“电影感地貌特写 + 多 pass 镜头后期”的分支。它不是开放世界地形，也不是物理反馈模拟；它更像一个固定镜头下的岩壁摄影练习：主 pass 负责岩面、云影、AO 和材质，后续 pass 专门负责 bloom、景深和调色。

最值得学习的是导数噪声在岩石中的用法。Common 里的 `noised()` 能返回噪声和导数，Buffer A 的 `displacement` 反复累加导数噪声生成黄色岩壁起伏，`map` 近似为 `p.y * .5 + displacement(p*.1) * 10.3`。这让岩面不是高度图平铺，而是拥有方向性、粗糙度和可被法线/bump 继续利用的结构。

云层和后期共同决定画面气氛。`ENABLE_CLOUDS` 下，主 pass 会在 raymarch 命中和 sky 之间混合体积云，云影也参与光照；Buffer A 输出的 alpha 是 circle-of-confusion，Image pass 用 `farBlur` 做景深，并叠加 Buffer B/C 的双向 bloom。ACES/filmic tone mapping 让高亮的黄色岩面不容易炸白。

教学上可以把它拆成“形体、天气、镜头”三段：形体是导数 FBM 岩壁，天气是云和云影，镜头是 DOF/bloom/ACES。这样比只讲 raymarch 更接近这个 shader 的真实价值。

### 质量审计记录

- 分类确认：应放在自然地形/岩壁材质/多 pass 镜头后期章节。它不是开放地形系统，而是固定镜头黄色岩壁特写。
- 技术可信度：已有分析准确覆盖导数噪声 displacement、云层/云影、AO/soft shadow、bump、COC alpha、bloom/DOF/ACES 和 CC BY-NC-SA 授权。需保留性能成本提示。
- 学习价值：适合讲“形体、天气、镜头”三段式自然场景。读者能看到主渲染和后期如何共同塑造电影感地貌。
- 对照关系：可与 Terrian、Foggy Mountains、Sphere FBM Terrain、体积云和 postprocess bloom/DOF 对照；本例代表地貌特写与镜头包装。

### 原有教学拆解（归档）

#### 当前代码阅读

工程由 Common、Buffer A、Buffer B、Buffer C、Image 组成。源码头部标注作者 anatole duprat / XT95 2018，许可为 CC BY-NC-SA 3.0，并提示该 shader 很慢，必要时可以关闭 Buffer A 里的 clouds。

Common 提供 `noise()`/`noised()`、hash、半球随机方向、`tex3D()`、`bumpMapping()` 和 ACES/filmic tone mapping 等基础工具。这里的重点是 `noised()` 返回噪声及导数，让后续 displacement 可以更自然地影响岩面法线。

Buffer A 是主渲染层。`displacement(p)` 使用导数 FBM 生成大尺度岩壁起伏，`map(p)` 近似为 `p.y*.5 + displacement(p*.1)*10.3` 的地形/墙面距离。`ENABLE_CLOUDS` 和 `ENABLE_CLOUDS_SHADOWING` 控制体积云和云影。主相机固定在 `ro=vec3(-1,4.5,182)` 附近，raymarch 约 128 步，在命中后计算 AO、soft shadow、bump mapping、sky color 和云层混合，并把颜色和 circle-of-confusion alpha 写出。

Buffer B 和 Buffer C 分别做横向/纵向 bloom blur。Image pass 根据 Buffer A 的 alpha 做 `farBlur()` 景深，再叠加 Buffer C 的 bloom、vignette 和 ACES tone mapping。它的多 pass 并不是为了反馈模拟，而是为“主渲染 + 可控后处理”服务。

Pass 结构：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0: buffer `4dXGR8`<br>1: buffer `4sXGR8` | 0: `4dfGRr` |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 0: texture `1f7d...99db.jpg`<br>1: self buffer `4dXGR8` | 0: `4dXGR8` |
| Buffer B | buffer | `buffer_b.glsl` | 0: buffer `4dXGR8` | 0: `XsXGR8` |
| Buffer C | buffer | `buffer_c.glsl` | 0: buffer `XsXGR8` | 0: `4sXGR8` |

#### 教学拆解建议

- 二次深读时重点拆 `displacement()`、`clouds()`、`shade()` 和 Image pass 的 DOF/Bloom。
- 可作为“黄色岩壁/火星地貌/噪声导数岩石”的参考样本。
- 需要抽检不同分辨率下的 bloom 和景深，避免本地查看器缩放后过糊。
- 教学书中应和 `Sphere FBM Terrain`、`Terrian` 区分：本条重在固定镜头地貌特写和后期，而不是地形系统。

#### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景。辅助关联：Hash、随机、噪声与 fBM、云、雾、烟与体积积分、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：参考样本。

学习说明：

Paroi Jaune 是一个黄色岩壁/地貌特写 shader。主 pass 使用噪声导数和 displacement 塑造粗糙岩面，并叠加云层、云影、AO、软阴影和 bump mapping；后续 pass 做 bloom、景深、vignette 与 ACES 调色。适合作为“导数噪声岩石”“景深地貌”“多 pass 后处理”的参考。

学习要点：
- 用噪声导数生成 displacement，同时辅助法线和材质粗糙感。
- 主 pass 输出 circle-of-confusion alpha，后处理 pass 可据此做景深。
- 体积云可以在主渲染阶段混合，也可以用开关控制性能成本。
- bloom 分成横向和纵向两层，结构简单且便于调整半径。
- 这条适合按“形体、天气、镜头”三段学习：岩壁 displacement、云/云影、DOF/bloom/ACES。
- 固定镜头地貌特写和开放地形系统不同，很多参数服务的是构图和电影感，而不是自由漫游。

练习方向：
- 第一阶段只做岩壁 displacement。实现 `displacement()` 和 `map()`，用导数 fBM 生成黄色岩壁起伏，输出高度、法线、曲率、步数和命中距离。先关闭云、景深和 bloom，确认岩壁形体自身成立。
- 第二阶段拆粗糙度来源。分别加入导数法线、函数 bump、贴图 bump、AO 和 soft shadow，比较它们对岩壁粗糙度、裂缝、接触暗部和边缘层次的贡献。每层都保留白模和最终材质两张图。
- 第三阶段建立材质色彩。把黄色基色、暗部赭色、裂缝阴影、边缘高光和高频噪声分开控制，测试偏黄、偏橙、偏灰和偏白四种岩壁风格。这个案例的“Paroi Jaune”读感很依赖色彩统一。
- 第四阶段加入天气层。打开体积云和云影开关，分别观察无云、低采样云、高采样云、云遮挡和云影投射对构图的影响。记录云层是场景氛围层，不是岩壁形体本身。
- 第五阶段做 DOF 数据流。Buffer A alpha 写入 CoC，Image pass 用它做景深，对比无景深、适中景深、过强景深和分辨率变化后的模糊边界。把 CoC 单独输出，检查前景/远景焦点是否合理。
- 第六阶段串联后期。接横向 bloom、纵向 bloom、vignette 和 ACES tone mapping，记录暖黄色高光如何从刺眼变成电影感，以及 bloom 半径对岩壁边缘和云光的影响。
- 第七阶段做固定镜头构图测试。微调相机高度、焦距、岩壁占屏比例、云位置和景深焦点，观察它作为地貌特写而不是开放地形系统时，哪些参数服务镜头而不是通用漫游。
- 第八阶段写复用边界。把它定位为“形体、天气、镜头”三段式黄色岩壁特写，不是完整开放世界地形；复用或公开传播时保留 CC BY-NC-SA 提示，并明确性能成本来自多 pass 后期和云层。
