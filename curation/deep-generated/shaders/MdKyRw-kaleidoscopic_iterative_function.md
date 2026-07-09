# kaleidoscopic iterative function

```yaml
id: MdKyRw
name: kaleidoscopic iterative function
author: wyatt
source_url: https://www.shadertoy.com/view/MdKyRw
local_folder: assets/love-top-1000/000122-MdKyRw-kaleidoscopic_iterative_function
thumbnail: assets/love-top-1000/000122-MdKyRw-kaleidoscopic_iterative_function/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_kifs_axis_rotation_fold_deep
draft_source: manual_code_visual_review
```

## 视觉判断

画面像一块黑色矿物或骨质地形的近景，边缘有白色轮廓光，表面布满颗粒状细节和洞口。虽然名字是 kaleidoscopic iterative function，视觉不是彩色万花筒，而是由 KIFS 折叠得到的粗糙分形岩块。

这个 shader 的亮点是极短的 KIFS 结构。`map` 对点做 13 次三轴旋转和 `abs` 折叠，每次缩小偏移尺度 `t`，最后用一个球形距离截出分形表面；再放入一个移动小球光源，用二次 `dive` 判断阴影。

它适合放在“KIFS/空间折叠距离估计”章节。学习重点是如何从 `p.xz = abs(p.xz)-t` 这种简单折叠得到复杂边界。

它没有外部媒体依赖。

## 代码理解

`map(vec3 p)` 先加入一个发光球和远处平面/边界：

```glsl
float d = length(p-light.xyz)-light.w;
d = min(d,max(10.-p.z,0.));
```

`light` 既是可见小球，也参与后续照明。随后是 KIFS 循环：

```glsl
float t = 2.5;
for (int i = 0; i < 13; i++) {
    t = t * 0.66;
    p.xy = m * p.xy;
    p.yz = n * p.yz;
    p.zx = nn * p.zx;
    p.xz = abs(p.xz) - t;
}
d = min(d, length(p) - 1.4 * t);
```

`m/n/nn` 是三个随时间变化的 2D 旋转矩阵，分别作用在 xy、yz、zx 平面。每轮旋转后对 `xz` 做镜像折叠并减去尺度 `t`，空间被不断折回、收缩和复制。最终的 `length(p)-1.4*t` 是折叠空间中的球距离，映回原空间后就成为复杂分形表面。

`dive(vec3 p, vec3 d)` 是非常短的 sphere tracing：

```glsl
for (int i = 0; i < 20; i++) {
    p += d * map(p);
}
return p;
```

它没有显式命中判断，而是固定 20 步后返回位置。主函数先从相机 `r` 沿视线 dive 到表面，再从表面朝光源 dive 一次：

```glsl
vec3 p = dive(r,d);
d = normalize(light.xyz-p);
vec3 bounce = dive(p+0.01*d,d);
```

如果 `bounce` 最后没有进入光球附近，就认为被遮挡：

```glsl
if (length(bounce-light.xyz) > light.w+0.1) col *= 0.2;
```

法线 `norm` 是三轴中心差分。颜色很简单：基础蓝灰色，根据法线和光方向做一次明暗，再用上面的二次 dive 做硬阴影。

## 重写简介

一个极简 KIFS 分形 raymarch shader。它对空间点做 13 次时间变化的三轴旋转和 xz 镜像折叠，逐步缩小折叠尺度，再用折叠空间中的球距离生成黑色岩块状分形；固定步数 `dive` 找主命中和光线遮挡，中心差分求法线，最终用蓝灰色和硬阴影表现表面。

在学习地图里，它是“KIFS 最小骨架”的案例。它说明复杂分形表面可以由重复的 rotate、abs、translate、scale 组合得到。

## 教学拆解

建议按五步读：

1. 先读三组旋转矩阵 `m/n/nn`，理解时间如何改变折叠方向。
2. 再读 `t*=0.66`，理解每轮结构尺度在缩小。
3. 再读 `p.xz=abs(p.xz)-t`，这是 KIFS 镜像复制的核心。
4. 再读 `length(p)-1.4*t`，理解最终仍然是一个球距离。
5. 最后读第二次 `dive`，理解它如何近似光线遮挡。

练习时可以把循环次数改成 1、3、6、13，对比分形层级；也可以固定 `m/n/nn` 不随时间动，观察结构稳定后的形状。

## 可复用技巧

- KIFS 可从“旋转 + abs 折叠 + 平移 + 缩放”四步理解。
- 折叠空间中的简单球体会映射成复杂原空间形体。
- 固定步数 march 可用于短代码 demo，但要知道它牺牲了精确命中控制。
- 二次 march 到光源是一种低成本阴影判断。
- 时间改变折叠矩阵能让分形形体缓慢呼吸。

## 局限

- `dive` 没有命中阈值和 max distance，准确性不如标准 raymarch。
- 材质非常简单，缺少 AO、反射、纹理或 tone mapping。
- KIFS 参数高度耦合，小改动可能导致形体消失或过密。
- 视觉更像分形岩块，不适合当作通用表面材质。

## 二次复查记录

这个条目应放在 KIFS 入门之后、复杂 Mandelbox/Menger 之前。它的价值不是材质完整度，而是把“空间折叠如何凭空长出结构”压到非常小的骨架里：每一轮只有旋转、镜像、减去尺度、继续缩小，最后仍然用一个球距离收束。教学时可以把它当成 KIFS 的最小实验台。

它和普通 raymarched rock/noise shader 的差别在于，表面粗糙度不是噪声贴出来的，而是坐标空间被反复折叠以后，简单球面在原空间里形成了高频边界。读者如果只看最终画面会以为是矿物材质，读源码时要明确“复杂来自坐标变换，不来自材质层”。

独特亮点是第二次 `dive`。第一次 `dive` 找表面，第二次从表面朝可见光球走，用是否到达光源附近近似硬阴影。这种写法很粗糙，但很适合讲 demo shader 的思想：同一个距离估计器既服务主可见性，也服务遮挡判断。手册中可以配一个练习：关闭第二次 `dive` 看形体变平，再把循环次数从 20 增到 40 看阴影稳定性如何变化。

## 质量审计记录

- 分类确认：应归入几何/空间重复折叠/KIFS 的核心案例。它的视觉像岩块，但结构复杂度来自坐标折叠，而不是噪声材质。
- 技术可信度：现有分析准确覆盖三轴旋转、`abs` 镜像折叠、尺度递减、折叠空间球距离和二次 `dive` 阴影。需保留 fixed-step march 的粗糙性说明。
- 学习价值：适合作为 KIFS 最小实验台。学习者可以通过调循环次数、折叠轴和尺度衰减直观看到复杂分形如何从简单操作累积出来。
- 对照关系：可与 Mandelbox、Menger、Kleinian fractal 和普通噪声岩石对照；本例负责说明“形体来自空间变换”的基础概念。
