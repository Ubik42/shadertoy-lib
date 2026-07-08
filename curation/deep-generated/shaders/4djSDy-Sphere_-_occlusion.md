# Sphere - occlusion

```yaml
id: 4djSDy
name: Sphere - occlusion
author: iq
source_url: https://www.shadertoy.com/view/4djSDy
local_folder: assets/love-top-1000/000129-4djSDy-Sphere_-_occlusion
thumbnail: assets/love-top-1000/000129-4djSDy-Sphere_-_occlusion/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_analytic_sphere_ambient_occlusion_deep
draft_source: manual_code_visual_review
```

## 视觉判断

画面是一个非常克制的算法对照实验：白色地面上有一个白色球体，球体附近出现灰色接触阴影。屏幕中间有一条竖直分界线，左侧阴影带有采样噪点，右侧阴影更平滑。这个对照正是 shader 的主题：左边用随机半球采样估计球体环境遮蔽，右边用解析公式直接计算同一个球体对平面点的遮蔽量。

它不是为了炫技画复杂场景，而是把“ambient occlusion 到底在算什么”讲清楚。平面上每个点沿法线朝上的半球看出去，球体挡住了多少方向，那个比例就是遮蔽量。离球越近、球在法线半球里占据的立体角越大，平面越暗。

这个 shader 适合放在“光照基础：环境遮蔽与解析几何”章节。它的学习价值很高：同一画面同时展示蒙特卡洛采样 AO 和解析 AO，能帮助学习者理解为什么实时渲染里常用近似、采样、闭式解和混合策略。

依赖输入：`iChannel0` 是一张纹理，只在随机采样分支里作为随机种子来源使用，不承担材质贴图职责。

## 代码理解

几何只有两个对象：平面和球。平面交点来自：

```glsl
float iPlane(in vec3 ro, in vec3 rd)
{
    return (-1.0 - ro.y) / rd.y;
}
```

球体交点来自解析射线球求交 `sphIntersect`。它把二次方程的判别式写成 `h=b*b-c`，如果 `h<0` 就没有交点，否则返回最近的正向距离：

```glsl
vec3 oc = ro - sph.xyz;
float b = dot(oc, rd);
float c = dot(oc, oc) - sph.w*sph.w;
float h = b*b - c;
return -b - sqrt(h);
```

AO 的核心是 `sphOcclusion(pos,nor,sph)`。输入是平面点、平面法线和球体位置半径。函数先求点到球心方向 `di`、距离 `l`、法线方向投影 `nl`，以及归一化距离 `h=l/r`：

```glsl
vec3  di = sph.xyz - pos;
float l  = length(di);
float nl = dot(nor, di/l);
float h  = l/sph.w;
```

如果球完全处在法线可见半球里，遮蔽近似为 `max(0,nl)/h2`。当球体跨过地平线时，代码进入更完整的解析公式，使用 `acos`、`sqrt`、`atan` 计算被球截出的可见球冠面积比例。返回值 `res` 是遮蔽强度，平面颜色直接乘 `1.0-occ`。

屏幕分界由鼠标控制：

```glsl
float s = (2.0*iMouse.x-iResolution.x) / iResolution.y;
if(iMouse.z < 0.001) s = 0.0;
```

当 `p.x > s` 时走解析 AO；否则走随机采样 AO。随机分支构造以平面法线为 z 轴的半球坐标系，然后循环 256 次，在半球里撒方向：

```glsl
float ra = sqrt(aa.y);
float rx = ra*cos(6.2831*aa.x);
float ry = ra*sin(6.2831*aa.x);
float rz = sqrt(1.0-aa.y);
vec3 dir = vec3(rx*ru + ry*rv + rz*nor);
float res = sphIntersect(pos, dir, sph);
occ += step(0.0,res);
```

只要采样方向与球相交，就认为该方向被遮挡。256 次平均后得到噪声版 AO。这个分支和解析分支产生同一物理量，只是一个靠采样统计，一个靠公式闭式求解。

## 重写简介

一个解析球体环境遮蔽教学 shader。它在同一场景中渲染白色球体和平面，屏幕左侧用 256 条随机半球射线估计 AO，右侧用球体立体角解析公式直接计算 AO。分界线可以用鼠标移动，帮助比较采样噪声和解析平滑结果。

在学习地图里，它是“把 AO 从黑盒拆开”的案例。读懂它以后，学习者会知道：环境遮蔽不是神秘阴影贴图，而是半球可见性问题；如果遮挡物足够简单，就可以不用射线采样，直接算出遮蔽比例。

## 教学拆解

建议按六步读：

1. 先读 `iPlane` 和 `sphIntersect`。确认场景只有解析平面和解析球。
2. 再读平面着色。命中平面后先把颜色设为白，再乘 `1.0-occ`。
3. 再读随机 AO 分支。256 条半球方向与球求交，统计遮挡比例。
4. 再读 `sphOcclusion`。理解球心方向、半径、法线夹角和立体角的关系。
5. 再读 `p.x>s` 的分屏逻辑。它把两种算法放在同一画面比较。
6. 最后读球体本身的简单着色。球不是重点，重点是它投到平面上的可见性。

练习时可以把随机采样从 256 改成 8、32、1024，观察噪点和性能；再把球半径改大，观察解析 AO 如何扩大接触阴影；最后把平面法线换成倾斜面，验证公式对任意法线仍然成立。

## 可复用技巧

- AO 可以理解为半球方向中被遮挡的比例。
- 简单几何体的遮蔽可以用解析公式替代随机射线。
- 同屏对照是解释渲染算法差异的有效方式。
- 纹理可以只作为随机种子，不一定作为可见材质。
- 对接触阴影而言，距离、半径和法线夹角比复杂材质更关键。

## 局限

- 解析公式只针对球体遮挡，不能直接推广到任意复杂模型。
- 随机采样分支没有时域累积或降噪，因此左侧会有明显颗粒。
- 场景光照极简，没有 PBR、阴影贴图或多光源。
- 这是 AO 教学实验，不是完整全局光照解。

## 二次复查记录

这条是“AO 是半球可见性”的标准教学案例。场景故意只保留球和平面，让问题变成：平面点沿法线朝上的半球里，有多少方向被球挡住。左侧 256 条随机半球射线给出统计估计，右侧 `sphOcclusion()` 用球体立体角公式给出解析结果；分屏对照让噪声、成本和闭式解的差异非常直观。

`sphOcclusion(pos,nor,sph)` 的输入变量很值得逐项解释。`di` 是点到球心，`l` 是距离，`nl` 是球心方向和法线的夹角投影，`h=l/r` 是归一化距离。球越近、半径越大、越靠近法线方向，遮蔽越强；当球体跨过地平线时，公式使用 `acos`、`sqrt`、`atan` 计算可见球冠比例。

教学时可以先关闭解析分支，只看随机 AO 随采样数变化；再关闭随机分支，只看解析阴影如何随球半径和高度改变。它适合放在全局光照基础章节的前面，因为它把 AO 从“黑色接触阴影效果”还原成了半球方向积分问题。源码为 MIT，可作为本地手册里的公式参考案例。
