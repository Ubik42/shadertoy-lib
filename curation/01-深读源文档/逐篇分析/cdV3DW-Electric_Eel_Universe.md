# Electric Eel Universe

```yaml
id: cdV3DW
name: Electric Eel Universe
author: mrange
source_url: https://www.shadertoy.com/view/cdV3DW
local_folder: assets/love-top-1000/000141-cdV3DW-Electric_Eel_Universe
thumbnail: assets/love-top-1000/000141-cdV3DW-Electric_Eel_Universe/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_cylindrical_electric_light_trails_deep
```

## 简介

一个圆柱坐标电弧光轨 shader。它让相机沿 z 方向飞行，对每条射线和多层随机半径圆柱求交；把交点展开成 `(z, angle)` 坐标后，用角度重复和周期 cosine 距离场画出细长电弧；距离电弧越近亮度越高，并用随机 hue、断续门控、距离衰减和 tone mapping 叠加成高速电光宇宙。

在学习地图里，它是“程序线光源/电弧”的案例。它说明许多 sci-fi 光轨效果不一定要粒子或后处理拖尾，可以在解析几何表面上直接画距离场线条。

## 视觉理解

画面像穿越一片电鳗宇宙：右侧有明亮蓝色核心，许多白、蓝、紫、橙色电弧从核心向外延伸，形成高速光轨或等离子束。整体是黑底高亮线条，不是体积云，也不是粒子系统；视觉主要来自圆柱面交点、角度重复和周期曲线距离场。

它的技术亮点是“在圆柱壳上画电弧”。shader 从相机射线与不同半径的无限圆柱求交，把交点转换成 `(z, angle)` 坐标，再在这个 2D 坐标里用周期 cosine distance field 画细长电线。多层圆柱半径、角度切片、随机颜色和距离衰减叠加后，就形成向远处核心汇聚的电光宇宙。

它适合放在“程序光轨与圆柱坐标图案”章节。它不是噪声火焰，但属于能量/发光体视觉，可以作为光线、电弧、sci-fi tunnel 的学习案例。

它没有外部媒体依赖。

## 代码理解与教学拆解

### 当前代码阅读

相机在 `effect` 中沿 z 前进：

```glsl
float tm = 1.5*TIME+12.3;
vec3 ro = vec3(0.0, 0.0, tm);
vec3 dro = normalize(vec3(1.0, 0.0, 3.0));
```

`dro` 再做缓慢旋转，形成偏斜飞行方向。`ww/uu/vv` 构成相机坐标系，`color` 根据屏幕点生成射线。

背景 `skyColor` 是一个朝向 `-z` 的深色渐变：

```glsl
return baseCol/(1.00001+dot(rd, l));
```

真正的电弧在 `color` 的循环里。循环 `mm=4` 层，每层使用不同的角度重复数量：

```glsl
float sz = rep + i*6.0;
float slices = TAU/sz;
float na = mod1(ma, slices);
```

`mod1` 把角度折叠到一个切片内，同时返回切片编号。切片编号进入 `hash`，得到每条电弧的半径、颜色、速度等随机参数。

每层先与一个以相机位置为底、沿 z 轴的圆柱求交：

```glsl
float tr = mix(0.5, 3.0, h1);
vec2 tc = rayCylinder(ro, rd, ro, vec3(0.0, 0.0, 1.0), tr);
vec3 tcp = ro + tc.y*rd;
vec2 tcp2 = vec2(tcp.z, atan(tcp.y, tcp.x));
```

`tcp2.x` 是沿圆柱的 z 坐标，`tcp2.y` 是角度。之后再次对角度做切片重复，并按半径缩放：

```glsl
tcp2.x += -h2*TIME;
tcp2.y *= tr*PI/3.0;
tcp2 /= zz;
```

这把圆柱表面展开成一个二维纹理空间。

电弧形状来自 `dfcos(vec2 p,float freq)`。它是一个周期 cosine 风格的距离场，会在展开坐标里生成上下摆动的曲线。主循环里：

```glsl
float d = dfcos(tcp2, 2.0*zz);
d = abs(d);
d *= zz;
```

`d` 越小，说明射线靠近某条电弧线。颜色强度使用反平方：

```glsl
vec3 bcol = (1.0+cos(vec3(0.0, 1.0, 2.0)+TAU*h3+0.5*h2*h2*tcp.z))*0.00005;
bcol /= max(d*d, 0.000+5E-7*tc.y*tc.y);
bcol *= exp(-0.04*tc.y*tc.y);
```

离电弧越近越亮，离相机交点越远越暗。`smoothstep` 和 `sin(...)` 控制电弧沿 z 方向的断续出现，`fo` 控制切片边缘淡出。四层循环叠加后，形成多半径、多颜色、多速度的电光轨迹。

最后经过 ACES tone mapping 和 sRGB 转换：

```glsl
col = aces_approx(col);
col = sRGB(col);
```

这让极高亮电线不会直接爆白，保留蓝紫橙等颜色。

### 教学拆解

建议按六步读：

1. 先读相机。`ro.z` 随时间前进，决定穿越感。
2. 再读 `rayCylinder`。电弧其实画在多个圆柱壳上。
3. 再读 `mod1`。角度重复把圆柱表面切成许多电弧槽。
4. 再读 `dfcos`。周期曲线距离场负责电线弯曲形状。
5. 再读亮度公式。`1/d^2` 和远距衰减制造强光轨。
6. 最后读 ACES 和 sRGB。高动态范围线条需要 tone mapping 才有颜色。

练习时可以把 `mm` 改成 1，只看单层圆柱；把 `rep` 改小，观察电弧数量减少；也可以把 `dfcos` 换成直线距离场，比较直线光束和电鳗式曲线的差异。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：Hash、随机、噪声与 fBM、Bloom、景深、运动模糊、色调映射与风格化后期。难度 2，定位：案例样本。

学习说明：

一个圆柱坐标电弧光轨 shader。它让相机沿 z 方向飞行，对每条射线和多层随机半径圆柱求交；把交点展开成 `(z, angle)` 坐标后，用角度重复和周期 cosine 距离场画出细长电弧；距离电弧越近亮度越高，并用随机 hue、断续门控、距离衰减和 tone mapping 叠加成高速电光宇宙。

在学习地图里，它是“程序线光源/电弧”的案例。它说明许多 sci-fi 光轨效果不一定要粒子或后处理拖尾，可以在解析几何表面上直接画距离场线条。

学习要点：
- 这篇把光轨画在解析圆柱表面上，不用粒子列表，也不用后处理拖尾。
- `rayCylinder` 求射线与多层圆柱壳交点，交点展开为 `(z, atan(y,x))` 后就能当二维纹理空间使用。
- `mod1` 对角度做切片重复，让少量曲线距离场扩展成大量环绕电弧槽。
- `dfcos` 负责曲线摆动形状，反平方距离亮度负责细线强光，远距衰减和断续门控负责空间层次。
- ACES/sRGB tone mapping 对高亮电弧很关键；没有 tone mapping 时蓝紫橙色会很容易爆成纯白。

练习方向：
- 第一阶段只做单层圆柱求交。用 `rayCylinder` 求射线与一个圆柱壳交点，把交点展开成 `(z, angle)`，分别用灰度显示 z 坐标、角度坐标、交点距离和是否命中；先建立“圆柱表面就是二维画布”的直觉。
- 第二阶段扩展到多层圆柱壳。给不同半径的圆柱分配 layer id、深度衰减和速度，输出层编号和交点深度；观察相机沿 z 方向飞行时，多层壳如何制造空间纵深。
- 第三阶段在展开空间画线。先画一条直线光轨，再替换成 `dfcos` 周期曲线，比较直线光束、正弦光束和电鳗式弯曲电弧的差异；重点是线条距离场仍发生在 2D 展开坐标里。
- 第四阶段加入角度重复和随机化。用 `mod1` 对 angle 做切片重复，再用切片编号 hash 控制 hue、相位、断续门控和亮度；检查相邻切片是否连续、闪烁或出现重复感。
- 第五阶段设计亮度模型。比较 `1/d`、`1/d^2`、smoothstep 线宽、远距衰减、z 向断续门控、切片边缘淡出和层间排序；理解高亮细线的速度感来自距离奇异值与衰减层次。
- 第六阶段做 HDR/tone mapping 对照。分别输出线性过曝、普通 clamp、ACES、sRGB gamma 四组图，记录蓝紫橙电弧如何在 tone mapping 后保留颜色层次而不是爆成纯白。
- 第七阶段迁移到其他表面。把圆柱展开换成球面、平面隧道或螺旋管道，保持 “surface intersection -> 2D unwrap -> line distance -> HDR glow” 管线，观察哪些坐标最适合高速 sci-fi 光轨。
- 最后在教学中明确：它是解析圆柱表面光轨，不是真实等离子、放电模拟、粒子拖尾或体积散射；核心可复用点是 cylinder unwrap + line distance。

### 学习拆解与前端展示补充

- 增加 cylindrical-light-surface viewer。显示 `rayCylinder` 命中、多层圆柱半径、交点距离、`(z, atan(y,x))` 展开坐标和 layer id。
- 做 angle-repeat arc inspector。展示 `mod1` 角度切片、切片 hash、曲线相位、hue、断续门控、边缘淡出和重复槽之间的连续性。
- 建 `dfcos` line-distance panel。对比直线光轨、正弦光轨、周期 cosine 电弧、`1/d`/`1/d^2` 亮度和远距衰减。
- 做 HDR-tone mapping lab。比较线性过曝、clamp、ACES、sRGB 后的蓝紫橙高亮保色能力，并记录无真实 bloom/遮挡的边界。
- 前端展示建议：提供 cylinder unwrap debug、arc slice overlay、line-distance brightness controls、multi-layer radius toggles、tone-mapping comparison、surface-migration experiments、license-unknown badge 和“解析圆柱表面电弧光轨非粒子/真实放电模拟”提示。

## 其他信息

### 可复用技巧

- 光轨可以画在解析圆柱表面，而不必用粒子。
- `atan` 展开圆柱角度后，可以像 2D 纹理一样画曲线。
- `mod1` 角度重复适合生成大量径向/环绕结构。
- 反平方距离亮度能快速得到细线强光。
- Tone mapping 对高亮霓虹和电弧非常关键。

### 局限

- 电弧是解析距离场线条，不是真实等离子或放电模拟。
- 没有遮挡、体积散射或真实 bloom，只靠高亮和 tone mapping。
- 圆柱几何以相机为参照，结构更像视觉特效空间而不是世界物体。
- 使用多次 `atan` 和圆柱交点，成本低于体积但仍需注意移动端性能。

### 二次复查记录

这条应归入“解析表面上的程序光轨”。它的关键不是粒子，而是多层圆柱壳：`rayCylinder` 求出视线与某个半径圆柱的交点，再把交点展开成 `(z, angle)` 空间。随后 `mod1` 按角度切片，`dfcos` 在展开空间里生成周期弯曲线，距离线越近亮度越高。多个半径、速度和 hue 层叠后，就像穿过电弧宇宙。

高亮处理也值得学。细线强度使用接近 `1/d^2` 的反平方项，再乘远距衰减和 z 向断续门控；最后用 ACES 和 sRGB 输出保留蓝紫橙色，而不是让高亮全部爆白。这个结构说明 sci-fi 光束可以从“解析几何表面 + 2D 距离线条 + HDR tone mapping”搭出来，不一定需要粒子系统或真实体积散射。

教学时可以先只保留一层圆柱和一条 `dfcos` 曲线，再逐步增加角度重复、随机颜色和距离衰减。边界是它没有遮挡、没有真实 bloom，也不是电磁放电模拟；它是高效视觉特效空间，适合前端背景、电弧隧道、能量束等需求。

### 质量审计记录

审计结论：这是“解析圆柱表面 + 2D 距离线条 + HDR 调色”的程序电弧光轨案例，源码没有明确统一许可证。它应放在 natural.fire-energy / sci-fi light trails 分支，并与坐标展开、角度重复和 tone mapping 章节交叉引用。

教学拆解应先建立圆柱表面思路：`rayCylinder` 求射线与多层圆柱壳的交点，交点被展开成 `(z, angle)` 纹理空间；`mod1` 对 angle 做切片重复，`dfcos` 在展开空间生成弯曲电线距离，亮度用近似 `1/d^2` 放大细线，再叠加随机 hue、速度、断续门控和远距衰减。最后 ACES 和 sRGB 让高亮电弧保留颜色层次。

质量边界：它不是真实放电、没有遮挡和体积散射，圆柱空间也更多是随相机组织的视觉特效坐标。手册中应把它作为“如何不用粒子画高速电弧隧道”的案例。
