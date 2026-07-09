# Promethean

```yaml
id: 4tB3zV
name: Promethean
author: nimitz
source_url: https://www.shadertoy.com/view/4tB3zV
local_folder: assets/love-top-1000/000123-4tB3zV-Promethean
thumbnail: assets/love-top-1000/000123-4tB3zV-Promethean/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_inverted_volume_flame_particle_deep
draft_source: manual_code_visual_review
```

## 视觉判断

画面像一个向外爆开的火焰星云：中心较暗，四周喷出橙红、金黄、白热的细丝和团状火花，整体像无状态粒子系统、火焰花冠或能量爆裂。它没有明确的固体表面，主要依靠体积密度、噪声拉丝和前向 alpha 累积形成火焰体。

这个 shader 的亮点在于它不是传统粒子系统，也不是普通球体体积云。`map` 使用变形球面距离作为 inversion basis，把空间坐标多次反演、旋转，再用 fbm 取密度，形成向外放射的复杂火焰丝。`vmarch` 沿相机射线积累这些密度，得到发光体积。

它适合放在“体积火焰与无状态粒子感”章节。学习者可以把它理解成：用空间变换和噪声模拟粒子群的形态，再用体积积分让它发光。

依赖输入：`iChannel0` 是噪声纹理，用于 3D noise 的 LUT 采样。

## 代码理解

质量档由宏控制。高质量下：

```glsl
#define STEPS 90
#define ALPHA_WEIGHT 0.022
#define BASE_STEP 0.055
```

`vmarch` 会最多走 90 步，每步把 `map(pos)` 返回的颜色/alpha 前向合成。低质量版本减半步数、加大步长。

噪声函数 `noise(vec3 p)` 使用纹理 LUT 模拟 3D noise。它把 z slice 编进二维纹理坐标：

```glsl
vec2 tap = (ip.xy+vec2(37.0,17.0)*ip.z) + fp.xy;
vec2 rz = textureLod(iChannel0, (tap + 0.5)/256.0, 0.0).yx;
return mix(rz.x, rz.y, fp.z);
```

`fbm` 叠加 4 层 noise。特别的是每层 noise 先经过 `sin(n*4.3)-.45`，让普通平滑噪声变成更尖锐、更颗粒的密度变化：

```glsl
float n = noise(p + time*.5);
rz += (sin(n*4.3)*1.-.45)*z;
```

`dsph(vec3 p)` 是变形球面基底。它用 `dot(p,p)` 得到半径平方，再根据球面角度加入正弦扰动：

```glsl
float r = dot(p,p);
vec2 sph = vec2(acos(p.y/r), atan(p.x, p.z));
r += sin(sph.y*2.+sin(sph.x*2.)*5.)*0.8;
```

这个 `dtp` 后面不是直接作为 SDF，而是用于空间反演。`map` 的核心是：

```glsl
p = .7*p/(dtp + .1);
p.xz = rot(p.xz, p.y*2.);
p = 6.*p/(dtp - 5.4);
p = 7.*p/(dtp + 6.);
float r = clamp(fbm(p)*1.5-exp2(dtp*0.7-2.75), 0., 1.);
```

多次 `p/(dtp + c)` 或 `p/(dtp - c)` 会把空间折叠/反演到复杂区域，制造像粒子喷流和火焰细丝的结构。`exp2(dtp*0.7-2.75)` 则根据变形半径削弱外侧密度，控制火焰边界。

颜色和密度耦合。`r` 作为 alpha 和亮度基础，`grd` 用当前密度与偏移位置的 fbm 差值估计局部梯度：

```glsl
float grd = clamp((col.w - fbm(p+lv*.045))*4.5, 0.01, 2.);
col.rgb *= grd*vec3(.9, 1., .43) + vec3(.05,0.1,0.0);
```

这给火焰内部增加亮暗变化。`vmarch` 前向合成时根据密度自适应步长：

```glsl
t += BASE_STEP - den*BASE_STEP;
```

密度越高，步子越小，能多采样火焰内部细节；密度低处步子较大。最后 `rz.rgb += PALETTE*rz.w` 用累计 alpha 给整体加暖色或火花色调。

## 重写简介

一个无状态体积火焰/粒子感 shader。它用纹理 LUT 生成 3D fbm，再以变形球面距离为基础对空间做多次反演和旋转，得到放射状火焰丝密度；`vmarch` 从相机出发进行前向体积积分，按 alpha 累积颜色，并在高密度区域减小步长。最终呈现出像粒子爆裂但不依赖粒子状态的火焰能量体。

在学习地图里，它是“空间变换 + 噪声 + 体积合成”的代表案例。它比普通噪声球更复杂，也比真实流体更轻量，适合学习如何用静态函数制造动态粒子感。

## 教学拆解

建议按六步读：

1. 先读质量宏。理解步数、alpha 权重和步长如何影响体积质量。
2. 再读 LUT noise 和 fbm。火焰细节来自多层纹理噪声。
3. 再读 `dsph`。它不是普通球 SDF，而是反演基底。
4. 再读 `map` 的多次 `p/(dtp+c)`。这是放射火焰丝的关键。
5. 再读 `vmarch`。颜色通过前向 alpha 累积，不是表面命中。
6. 最后读相机和鼠标。`mo.y` 会改变 fbm 频率，影响火焰细节密度。

练习时可以注释掉某一次空间反演，观察结构从火焰丝退化成噪声团；把 `STEPS` 减半看质量变化；也可以开启 `SPARKS` 宏，比较火焰和蓝色火花风格的调色差异。

## 可复用技巧

- 无状态粒子感可以由空间反演噪声生成。
- 体积火焰不一定需要物理模拟，关键是密度场和颜色累积。
- 高密度区域减小步长，可以把采样集中在有效结构上。
- 用密度差估计局部梯度，能给体积内部增加高光变化。
- 通过宏切换 palette 和步数，是 shader demo 中常见的质量/风格控制。

## 局限

- 不是物理火焰或流体模拟，没有速度场和燃烧模型。
- 多次空间反演参数高度手调，可解释性弱于简单 SDF。
- 体积积分成本较高，高质量 90 步对低端设备压力明显。
- 噪声依赖外部纹理 LUT，资源变化会影响细节。

## 二次复查记录

这条应放在“空间变换噪声体积火焰”的进阶章节。它的体积密度不是简单球形噪声，而是先用 `dsph(p)` 得到变形球面基底，再在 `map()` 中多次执行 `p/(dtp+c)` 式空间反演和旋转，把普通 fbm 拉成向外喷发的火焰丝。学习重点是空间变换如何把无状态噪声组织成粒子爆裂感。

噪声来自纹理 LUT。`noise(p)` 把 3D lattice 的 z slice 编到 2D texture 坐标，再混合两个通道；`fbm()` 叠 4 层，并用 `sin(n*4.3)-.45` 把平滑噪声变成更尖锐的密度纹理。外侧用 `exp2(dtp*0.7-2.75)` 衰减，控制火焰边界，不让噪声无限铺满空间。

`vmarch()` 是前向体积合成：每步取 `map(pos)` 的 rgba，乘 `ALPHA_WEIGHT` 后按照剩余透明度累积；密度越高，`t += BASE_STEP-den*BASE_STEP` 越小，让采样集中在火焰内部。教学时可把它和 `Flame in the wind` 对照：后者是 2D 轮廓火苗，这条是 3D 体积密度场。

## 质量审计记录

- 分类确认：应归入自然现象/火焰能量的进阶核心案例，而不是简单噪声或粒子分类。它的主体是通过空间反演组织出来的发光体积密度。
- 技术可信度：现有分析已经区分了 LUT 3D noise、变形球面基底、多次 `p/(dtp+c)` 空间反演、前向体积合成和密度自适应步长。需要保留“不是物理火焰模拟”的边界。
- 学习价值：非常适合讲“无状态噪声如何被空间变换塑形成粒子爆裂感”。读者可以从普通 fbm 过渡到反演折叠，再理解为什么同样的噪声会呈现火焰丝。
- 对照关系：可与 2D 火苗、体积云、星云、粒子 feedback 案例并列。教学中应强调它依赖噪声纹理，移植时要处理资源和步数成本。
