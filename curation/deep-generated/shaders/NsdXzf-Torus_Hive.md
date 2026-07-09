# Torus Hive

```yaml
id: NsdXzf
name: Torus Hive
author: Flopine
source_url: https://www.shadertoy.com/view/NsdXzf
local_folder: assets/love-top-1000/000115-NsdXzf-Torus_Hive
thumbnail: assets/love-top-1000/000115-NsdXzf-Torus_Hive/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_hex_torus_hive_glow_deep
draft_source: manual_code_visual_review
```

## 视觉判断

画面是一个蓝紫色的环形蜂巢/扭结结构，中心有白色发光球，外壳由层层六边形轮廓组成，像被挤出的 hexagonal torus。它不是真实蜂巢网格，也不是标准圆形 torus，而是用 hex distance 替换圆形距离后得到的硬边环形体。

这个案例的亮点是短代码里把“torus/knot + hex metric + glow sphere”结合起来。`hexa` 定义六边形度量，`torus` 用这个度量代替圆环截面距离，再通过旋转和 abs 折叠做层叠槽；`SDF` 把 torus hive 和一个随时间上下移动的球做 union，同时用全局 `g1` 累积球体光晕。

它适合放在“非欧式/多边形度量 SDF”章节。学习重点是：改变距离度量会显著改变几何风格。

它没有外部媒体依赖。

## 代码理解

`hexa(vec2 p)` 是关键基础：

```glsl
p = abs(p);
return max(p.x, dot(p, normalize(vec2(1.,sqrt(3.)))));
```

它不是 `length(p)`，而是六边形范数。用它做距离时，圆会变成六边形/蜂巢状轮廓。

`torus(vec3 p, vec2 rs)` 先在 xy 平面计算 hex 半径：

```glsl
vec2 q = vec2(hexa(p.xy)-rs.x, p.z);
float a = atan(p.y, p.x);
q *= rot(a+iTime);
```

普通 torus 通常用 `length(p.xy)-R`，这里改成 `hexa(p.xy)-R`，所以环的主轮廓有六边形截面感。之后它把局部截面旋转、折叠成层状槽：

```glsl
q = abs(abs(q)-.6)-0.3;
return hexa(q)-rs.y;
```

两层 `abs` 把截面折出重复嵌套边，最终再用 `hexa(q)-rs.y` 得到六边形管壁。

`SDF(vec3 p)` 先对视角/场景做固定旋转：

```glsl
p.yz *= rot(-atan(1./sqrt(2.)));
p.xz *= rot(PI/4.);
```

这让画面呈现等轴测角度。随后计算 torus hive：

```glsl
float t = torus(p.xzy, vec2(3.,0.3));
```

注意这里使用 `p.xzy` 调整轴向。球体随时间在 y 方向上下移动：

```glsl
p.y -= sin(dt(0.1)*TAU)*.5 + .5;
float s = length(p)-0.8;
g1 += 0.01/(0.01+s*s);
float d = min(t,s);
```

`min(t,s)` 是 torus 和球的并集。`g1` 是全局光晕累积，每次 SDF 被采样都会根据到球的距离加一点亮度。严格来说这不是纯函数式 SDF，因为它有副作用；但在短 shader 中用来快速得到中心发光。

主函数是正交风格 raymarch：相机 origin 根据屏幕 uv 平铺在 z=-50 平面，方向固定向 +z：

```glsl
vec3 ro = vec3(uv*3.8,-50.);
vec3 rd = normalize(vec3(0.,0.0,1.));
```

命中后用差分法线、三次 AO 采样、半角 specular 和蓝紫/青色混合着色。最后 `col += g1*0.5` 加上中心球的 glow。

## 重写简介

一个 hex metric torus hive shader。它用六边形范数 `hexa` 替代普通长度，构造出硬边蜂巢感的 torus/knot 截面；截面经过旋转和双层 abs 折叠形成多层沟槽；再与一个上下移动的发光球做并集，通过全局 glow 累积、AO、specular 和蓝紫配色形成等轴测发光装置。

在学习地图里，它是“改变距离度量改变造型语言”的案例。普通 torus 一旦从 Euclidean length 换成 hex norm，就会从圆润甜甜圈变成蜂巢/折纸/硬表面结构。

## 教学拆解

建议按五步读：

1. 先对比 `hexa(p)` 和 `length(p)`，理解六边形度量。
2. 再读 `torus` 的 `hexa(p.xy)-rs.x`，理解主环形轮廓。
3. 再读 `abs(abs(q)-.6)-.3`，理解层叠槽如何产生。
4. 再读 `SDF` 中 torus 与 sphere 的 union 和 `g1` glow。
5. 最后读正交 ray setup，理解为什么画面像等轴测雕塑。

练习时把 `hexa` 临时换成 `length`，观察蜂巢硬边如何消失；再把 `g1` 关闭，观察中心发光对构图的作用。

## 可复用技巧

- 用多边形范数替换欧氏长度，可以快速改变 SDF 风格。
- 双层 `abs` 折叠适合做嵌套台阶、槽线和蜂巢边。
- 正交 raymarch 适合展示雕塑式几何。
- 小发光体可以用距离反比在 SDF 采样时累积 glow。
- 多个 AO 半径叠加能给简单几何增加层次。

## 局限

- `g1` 是全局副作用，SDF 不再是纯函数；复杂化后容易导致调试困难。
- 没有真实阴影或反射，材质主要靠 AO/specular 和配色。
- hexa 度量带来硬边美感，但不适合需要真实圆形截面的 torus。
- 相机是固定正交风格，不展示完整三维绕行。

## 二次复查记录

这个条目应放在“距离度量改变几何语言”章节。它和普通 torus 最大的差别不是多了多少 primitive，而是把 `length` 换成了 `hexa`。同一个环形逻辑，一旦半径和截面都用六边形范数计算，视觉就从圆润甜甜圈变成硬边蜂巢装置。

`abs(abs(q)-.6)-.3` 是第二个教学点。它在截面空间里做双层折叠，把一个管截面分裂成层叠槽线，配合 hex norm 后产生类似蜂巢/折纸/硬表面边框的结构。这个公式可以和 KIFS 章节的 abs 折叠互相引用：这里折叠的不是整个空间，而是 torus 的局部截面。

`g1` glow 要作为短代码技巧讲清楚。它在 SDF 采样过程中按到中心球距离累积亮度，效果直接，但会让 SDF 带副作用。手册里可以把它定位为小 demo 的发光捷径；如果扩展成复杂 renderer，应改成独立体积/后处理累积，避免 normal/AO 多次调用 SDF 时污染 glow。

## 质量审计记录

- 分类确认：保持在 `geometry.sdf-primitives-composition` 下合理，教学书里应细分到“非欧式/多边形距离度量 SDF”。它的关键不是 torus primitive 本身，而是 hex norm 改写造型语言。
- 技术可信度：现有分析准确识别 `hexa`、局部截面折叠、正交 raymarch、球体 union 和 `g1` glow 副作用。需要明确 `g1` 是短 demo 发光技巧，不适合直接放入可维护的通用 SDF 函数。
- 学习价值：适合在读者已经理解普通 sphere/box/torus SDF 后出现。通过把 `length` 换成六边形度量，读者能直观看到距离函数中的度量选择如何改变风格。
- 对照关系：可和普通 torus、KIFS abs 折叠、蜂巢/Voronoi 图案对照。它补充的是“局部截面度量 + 折叠”这条造型路线。
