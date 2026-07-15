# Canyon

```yaml
id: MdBGzG
name: Canyon
author: iq
source_url: https://www.shadertoy.com/view/MdBGzG
local_folder: assets/love-top-1000/000308-MdBGzG-Canyon
render_sample: artifacts/render-samples/MdBGzG-Canyon.png
deep_status: reviewed_visual_and_code_restricted_heightfield_canyon_filtering_quality
```

## 简介

一个 IQ 的程序峡谷地形 shader。它用多张噪声纹理塑造 canyon 高度和岩层 displacement，通过 heightfield raymarch 找到地表，再用法线、软阴影、过滤过的纹理采样、夕阳色和雾化生成雪覆盖的岩石峡谷景观。

## 视觉理解

截图是一片有雪的峡谷/高原地形，夕阳从右侧打过来，岩壁有强烈的层次和阴影，远处山脊和天空有雾化。它和 Elevated 一脉相承，但地形形状更像干燥 canyon 加雪线。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::多频信号叠加
引用 公共逻辑::无UV表面的三向纹理投影与差分凹凸

函数 f地形距离近似(空间点):
    [1] 主山形 = f采样低频纹理ch0(空间点.xz)
    脊线 = f采样纹理ch1(空间点.xz)
    位移 = f三层纹理三维噪声ch2(空间点 * (0.25, 1, 0.25))
    返回 0.25 * (3 * 位移 + 空间点.y - f地形高度(主山形, 脊线))

函数 f追踪峡谷(射线, 最大距离):
    [2] 距离 = 0.1
    最多循环 256 次:
        距离近似 = f地形距离近似(射线点)
        距离 += 距离近似
        如果 距离近似 < 0.001 * 距离 或 距离 > 最大距离: 结束循环
    返回 距离

函数 f命中几何微分(射线, 相邻横向射线, 相邻纵向射线, 距离):
    [3] 法线间距 = 0.005 * 距离
    法线 = f六次中心差分距离查询(命中点, 法线间距)
    [4] 横向足迹 = 距离 * (相邻横向射线 * f点积(射线, 法线) / f点积(相邻横向射线, 法线) - 射线)
    纵向足迹 = 距离 * (相邻纵向射线 * f点积(射线, 法线) / f点积(相邻纵向射线, 法线) - 射线)
    返回 法线, 横向足迹, 纵向足迹

函数 f三向过滤材质(命中点, 法线, 横向足迹, 纵向足迹):
    [5] 凹凸梯度 = 三个轴向中心差分的 f三向textureGrad(ch0)
    法线 = f把凹凸梯度投影到切平面并归一化(法线)
    岩色 = f三向textureGrad(ch0, 多个尺度)
    脊色 = f三向textureGrad(ch1)
    微纹理 = f三向textureGrad(ch3)
    雪掩码 = f按法线坡度与岩色混合()
    返回 法线, 岩色与雪色

函数 f峡谷光照(命中点, 法线, 材质, 视线):
    [6] 如果 主光漫反射 > 0.001:
        阴影 = f最多五十步软阴影(命中点, 太阳方向)
    天空光 = 五个方向的 fOrenNayar漫反射()
    返回 f主光天空光背光高光与雾(材质, 阴影)

函数 f最终图像(像素):
    [7] 相机位置 = f峡谷路径(时间)
    相机高度 = f过滤地形高度ch0(相机位置.xz) - 0.5
    射线及相邻射线 = f构造相机与射线微分(像素)
    最大距离 = f地面边界限制(120)
    距离 = f追踪峡谷(射线, 最大距离)
    如果 距离 < 最大距离:
        法线与足迹 = f命中几何微分(射线及相邻射线, 距离)
        材质 = f三向过滤材质(命中点, 法线与足迹)
        颜色 = f峡谷光照(命中点, 法线, 材质, 射线)
    否则:
        颜色 = f天空太阳与高空云()
    返回 f雾化调色暗角与淡入(颜色)
```

### 逻辑梳理

1. 这是单 Image pass，四个真实输入依次为 ch0/ch1 两张 mipmap repeat 地形纹理、ch2 线性 repeat 噪声纹理、ch3 mipmap repeat 微材质纹理；默认 AA=1、LOWDETAIL 开启、HIGH_QUALITY 关闭。
2. terrain() 从 ch0 取主山形、ch1 取脊线，displacement() 通过 ch2 模拟三维纹理噪声，map() 把它们与 p.y 合成缩放 0.25 的 distance-like 值。
3. 相机沿 cpath() 前进，ro.y 用只读 ch0 的 terrain2() 贴着地表设置；主射线先受 y=0 边界平面限制，再最多 256 步追踪到 120。
4. 命中后 calcNormal() 做 6 次 map 中心差分；calcDpDxy() 用相邻像素射线与命中法线求屏幕足迹，给后续 textureGrad 显式梯度。
5. 材质以三向投影读取 ch0/ch1/ch3，先用六次三向差分制造微法线，再组合岩色、脊色和雪盖。
6. 光照含五方向天空 Oren-Nayar、主光、背光、高光和最多 50 步软阴影；距离雾把地表融回夕阳天空。
7. 后处理做 gamma、通道偏色、去饱和、对比、暗角和前 2.5 秒淡入；AA 宏若提高到 2/3 才会启用多样本与样本时间偏移。

### 关键算法

**1. 纹理驱动的高度场距离近似。** LOWDETAIL 默认下，terrain() 每次读取 ch0 主高度和 ch1 脊线，返回负高度；displacement() 固定叠加 3 层 noise1()，每层从 ch2 做一次纹理采样。map() 因而每次约含 5 次纹理读取，并返回 (distance,p.x,0,height)。三层位移符合[多频信号叠加](../公共逻辑/多频信号叠加.md)，但整个 map 乘 0.25 只是经验安全缩放，不会让高度场成为严格 SDF。

**2. 相对误差停止的近似推进。** raycast() 从 t=0.1 开始，默认最多 256 次；每轮先计算 tmp=map(ro+rd*t)，再执行 t+=tmp.x，最后以 tmp.x<0.001*t 或 t>tmax 停止。返回值是已经前进一步的 t，没有二分或回退。HIGH_QUALITY 才把上限升到 512，并把步长乘 0.7。掠射角或高频位移可能漏交，tmat.x<tmax 只是外围命中判据。

**3. 距离相关中心差分法线。** calcNormal() 以 eps=0.005*t 沿 XYZ 正负方向各查一次 map，共 6 次；LOWDETAIL 下仅此项最坏约 30 次纹理读取。eps 随距离增长可过滤远景细节，但近距离若 t 太小会放大纹理与浮点误差。法线查询继续包含三维 displacement，几何细节与光照方向保持一致。

**4. 射线微分到表面足迹。** calcDpDxy() 输入主射线、相邻像素射线、命中距离和法线，输出命中平面上相邻点差。分母 dot(rdx,nor) 或 dot(rdy,nor) 在掠射角接近零时会放大足迹，正是纹理需要更强过滤的区域，也存在数值爆大的边界。随后所有 textureGrad 显式使用该足迹，避免动态 raymarch 控制流中的隐式导数不可靠。

**5. 三向过滤与差分凹凸。** texcubeGrad() 对 YZ/ZX/XY 各采一次并按 abs(normal) 归一化混合。凹凸部分沿 X/Y/Z 正负偏移各调用一次三向查询，共 18 次 textureGrad；岩色、低频高度色、ch1 脊色和 ch3 微纹理再各一次三向查询，总计再 12 次。其输入输出骨架对应[无UV表面的三向纹理投影与差分凹凸](../公共逻辑/无UV表面的三向纹理投影与差分凹凸.md)，本例使用中心差分并把 bnor 去除法线分量后加入几何法线。

**6. 软阴影与粗糙漫反射。** softshadow() 最多 50 次 map，步长 clamp(h,0.5,1)，h<0.001 退出；只在主光 diffuse>0.001 时调用。单次阴影最坏约 250 次纹理读取，是材质之外的主要成本。diffuse() 是 Oren-Nayar 近似，天空五方向、主光和背光分别调用，配合 displacement 派生的 occ 和距离雾塑造岩壁层次。

**7. 路径、天空与过滤协议。** cpath() 在 z 前进基础上叠两组渐入余弦偏移；相机目标提前 10 个时间单位，鼠标只在按下时偏移目标。天空云是在 y=1000 平面采 ch0，不是体积云。terrain2() 使用 textureGood() 手动四采样 ch0，却不包含 ch1 脊线和 displacement，因此相机高度只跟随低频主地形，避免追随高频岩面抖动。

### 难点效果怎样形成

- **峡谷大形**来自 ch0 的低频主高度、ch1 的脊线和三层 ch2 位移。去掉 displacement 后路径与山体轮廓仍在，但岩壁体块会更平滑，calcNormal/阴影成本也大幅下降。
- **远景不闪**主要来自射线足迹和 textureGrad，而不是更多噪声。把 texcubeGrad() 换成普通 texture()，静帧颜色近似，但相机移动时远处和斜坡的高频纹理会明显闪烁。
- **岩雪材质**由多尺度 ch0 岩色、ch1 岩脊、ch3 微纹理和法线坡度共同形成。删除 ch3 只损失细碎乘色；删除坡度雪掩码则会让雪均匀糊在陡壁上。
- **夕阳纵深**来自暖主光、冷天空光、红色背光、软阴影和指数雾。关闭 softshadow() 仍保留峡谷几何与色层，但岩层遮挡关系显著变平。
- **具体删层验证**：保留 raycast/calcNormal，只把所有 texcubeGrad() 结果设为常量，峡谷轮廓和软阴影仍成立，但岩层、雪盖、微凹凸与过滤价值全部消失；这验证高度场负责形，三向材质负责地质读感。

## 其他信息

### 可复用技巧

- terrain heightfield 可以用 distance-like map 做 raymarch，不必是真正闭合 SDF。
- `calcDpDxy` 这类 footprint 估计对地形纹理抗闪烁很关键。
- 低频地形高度和高频 displacement 分离，可以兼顾大形和岩壁细节。
- 相机路径函数 `cpath` 让 terrain shader 具备 demo flythrough 能力。

### 局限

- 源码头部有 IQ 的严格限制，包括不能训练 AI 模型；本报告只作为本地理解笔记。
- 依赖外部噪声/纹理通道，不能视为完全自包含地形。
- `LOWDETAIL` 默认开启，截图不是最高质量路径。

### 二次复查记录

这篇适合放在“heightfield terrain raymarch + filtering”的章节。它不是闭合 SDF，而是把地形高度场转成 distance-like map：`map(p)` 返回 `p.y - terrain(p.xz)` 加上三维 displacement 的距离近似。对于大尺度地貌，严格 SDF 不一定必要，稳定的高度查询、步进和纹理过滤更重要。

`terrain(q)` 使用多张纹理噪声控制大形：`th` 决定主山体/雪线趋势，`rr` 提供岩石脊线和 canyon 细节；`map()` 再把高度、局部三维噪声和材质辅助值组合起来。`raycast()` 沿相机 ray 最多 256/512 步推进，用 map 的近似距离寻找地表。`cpath()` 提供沿峡谷飞行的相机路径，让 demo 能持续展示地貌。

`calcDpDxy()` 是这篇非常值得学的部分。它通过相邻 ray 的差分估计命中点在屏幕上的 footprint，从而给三平面纹理、岩石细节和高频采样提供过滤尺度。没有这个处理，地形远处和斜视角会容易闪烁。着色再用 Oren-Nayar 风格 diffuse、软阴影、天空雾、雪/岩石混合塑造干燥峡谷和雪线。

手册中应把它和 `Tiny Planet Clouds` 区分：`Canyon` 是平面/路径式高度地形，重点在纹理过滤和岩层 shading；`Tiny Planet Clouds` 是球面地形和体积云壳。复用时要注意许可限制和外部纹理依赖。

### 质量审计记录

这篇应放在“heightfield terrain raymarch + footprint filtering”。它不是闭合 SDF 山体，也不是导入地形模型；`map(p)` 把高度场、三维 displacement 和当前位置高度组合成 distance-like 值，用近似步进追踪大尺度峡谷地形。

`terrain(q)` 和 `terrain2(q)` 通过纹理噪声控制主山体、峡谷形态和雪线趋势，`displacement()` 提供岩石高频细节。`raycast()` 沿相机 ray 最多 256/512 步推进，`cpath()` 提供峡谷穿行镜头。命中后，法线、软阴影、Oren-Nayar 风格 diffuse、雪/岩石材质混合和远雾一起塑造地貌。

最值得单独讲的是 `calcDpDxy()`。它用相邻 ray 差分估计命中点在屏幕上的 footprint，再配合 `textureGrad` 给三平面纹理和岩石细节提供过滤尺度。对于地形 shader，过滤质量往往比堆更多噪声层更关键。

源码头部为 IQ 严格教育用途声明，明确禁止托管、分发、商用、非商用项目使用和 AI 训练。知识库只应保留本地学习分析和链接式引用，不应把代码作为可复用样本。
