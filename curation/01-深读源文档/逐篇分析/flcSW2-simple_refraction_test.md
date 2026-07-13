# simple refraction test

```yaml
id: flcSW2
name: simple refraction test
author: drschizzo
source_url: https://www.shadertoy.com/view/flcSW2
local_folder: assets/love-top-1000/000119-flcSW2-simple_refraction_test
thumbnail: assets/love-top-1000/000119-flcSW2-simple_refraction_test/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_sdf_refraction_internal_march_deep
```

## 简介

一个 SDF 透明折射路径测试。它先 raymarch 到圆角盒外表面，用 `refract` 进入物体；进入后通过反向距离步进找到出口，再折射或全反射出去；路径还可能继续命中内部彩色结构、反射球/地面或 cubemap 环境。固定 6 段路径让画面呈现玻璃、镜面和内部折射混合的效果。

在学习地图里，它是“玻璃不是只算一个法线高光”的案例。它展示了 SDF 透明材质最基本的路径组织：外部 march、内部 march、出口法线、IOR、全反射、环境采样。

## 视觉理解

缩略图是一个灰色环境中的透明/镜面 SDF 物体：中心是倾斜的圆角立方体，表面反射和折射出蓝紫色环境色，周围有若干玻璃球和反射地面。画面重点是透明材质内部的折射路径，而不是单纯表面高光。

这个 shader 的核心是“raymarch 物体外表面后，再沿折射方向进入物体内部继续 march，找到出口，再折射出去”。很多入门 SDF 玻璃只做一次 `refract` 采样 cubemap，看起来像透明壳；这个案例尝试让射线真正穿过 SDF 体积，因此可以看到更复杂的扭曲、反射和内部彩色结构。

它适合放在“SDF 折射与多次路径追踪近似”章节。学习价值在于理解透明材质不是一个 shading 项，而是一条路径：入射、内行进、出射、全反射 fallback、继续命中其他物体或环境。

源码开头包含 The Art of Code / BigWings 的 raymarch 起点代码和 MIT License 说明；本条目还依赖 `iChannel0` cubemap 六面资源。

## 代码理解与教学拆解

### 当前代码阅读

基础 SDF 包括圆角盒 `sdRoundBox`、普通盒 `sdBox` 和 `opSmoothUnion`。`GetDist` 返回一个 `Hit` 结构：

```glsl
struct Hit{
    float d;
    float obj;
    vec3 id;
};
```

`d` 是距离，`obj` 是对象类型，`id` 是重复单元标识。对象 id 的使用很重要：`obj==0` 代表主透明圆角盒壳体，`obj==1` 代表盒体内部/附近的彩色重复小结构，`obj==3` 代表反射球、边界和地面一类环境几何。

主圆角盒会随时间在 xz、xy、yz 三个平面旋转。随后代码在盒体附近构造 repeated cell：

```glsl
vec3 q = mod(boxpos, rep) - rep/2.;
vec3 ids = floor(boxpos-q);
```

这些重复单元生成球/盒之间 morph 的小结构，并通过 `max(d+.01, s2)`、`d=max(d,-s2+.08)` 等布尔操作在透明盒和内部结构之间制造孔洞、切割和壳层感。`id` 后面用于给内部物体上动态颜色。

`RayMarch` 有一个很特别的参数 `direction`：

```glsl
float dS = h.d * direction;
dO += dS;
```

普通外部 raymarch 用 `direction=1.`；当射线进入透明体内部后，代码用 `direction=-1.`，相当于沿负距离场方向 march，寻找从内部走到另一侧表面的出口。这个技巧是本 shader 最值得学习的部分。

主循环最多允许 6 次路径段：

```glsl
for(; i < bo; i++){
    h = RayMarch(ro, rd, 1.);
    ...
}
```

命中 `obj==0` 时，代码执行折射进入透明体：

```glsl
vec3 rIn = refract(rd, n, 1./IOR);
Hit hIn = RayMarch(p-n*.003, rIn, -1.);
vec3 pIn = p + rIn*dIn;
vec3 nIn = -GetNormal(pIn);
vec3 rOut = refract(rIn, nIn, IOR);
if(dot(rOut,rOut)==0.) rOut = reflect(-rIn,nIn);
ro = pIn - nIn*.03;
rd = rOut;
```

这段完整表达了透明 SDF 的基本路径：表面法线 `n` 折射入射线；从稍微向内偏移的位置开始，在体内反向 march 到出口；出口法线取反；再按 IOR 折射出去；如果发生全内反射，`refract` 返回零向量，就用 `reflect` 兜底。

命中 `obj==1` 时，代码给内部小结构上色并结束路径。颜色由 `sin((vec3(.54,.3,.7)+h.id)*T)` 和 `fresnel` 变化，带有蓝紫动态色。命中 `obj==3` 时，射线被反射，首次反射还会设置一个近似 Fresnel 权重。射线最终没命中时，会采样 cubemap：

```glsl
texture(iChannel0, rd.xyz).xyz
```

并和灰色背景按距离与 fresnel 混合。最后做 gamma correction。

### 教学拆解

建议按六步读：

1. 先读 `Hit` 和 `GetDist`。对象 id 决定透明、彩色内部结构和反射环境的不同处理。
2. 再读 `RayMarch(direction)`。理解为什么内部折射需要 `direction=-1.`。
3. 再读 `GetNormal`。透明入射和出射都依赖正确法线方向。
4. 再读 `obj==0` 分支。它是入射、内部 march、出射、全反射 fallback 的完整路径。
5. 再读 `obj==3` 分支。反射物体会改变路径方向和 Fresnel 权重。
6. 最后读 miss 分支和 cubemap 采样。环境贴图决定玻璃最终反射/折射出的内容。

练习时可以把 `IOR` 从 1.35 改到 1.0、1.1、1.5，对比折射强度；再把 `bo` 从 6 改到 1、2、4，观察多段路径对画面复杂度的贡献；最后注释全内反射 fallback，看边界情况下会发生什么。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、Bloom、景深、运动模糊、色调映射与风格化后期。难度 3，定位：教程样本。

学习说明：

一个 SDF 透明折射路径测试。它先 raymarch 到圆角盒外表面，用 `refract` 进入物体；进入后通过反向距离步进找到出口，再折射或全反射出去；路径还可能继续命中内部彩色结构、反射球/地面或 cubemap 环境。固定 6 段路径让画面呈现玻璃、镜面和内部折射混合的效果。

在学习地图里，它是“玻璃不是只算一个法线高光”的案例。它展示了 SDF 透明材质最基本的路径组织：外部 march、内部 march、出口法线、IOR、全反射、环境采样。

学习要点：
- SDF 透明体可以通过“外部 march + 内部反向 march”找到出射点。
- refract 返回零向量时需要全反射 fallback，否则路径会断掉。
- 对透明物体，入口和出口法线方向必须分别处理，出口通常要取反。
- 固定小次数路径循环可以在实时 shader 里近似多次反射/折射。

练习方向：
- 第一阶段画透明路径流程图。调试输出入口点、入口法线、入射折射 ray、内部 march 轨迹、出口点、出口法线和当前路径段编号，单独观察透明主体 `obj==0` 分支。
- 第二阶段单独测试 `RayMarch(direction)`。外部 `direction=1` 与内部 `direction=-1` 分别画步进轨迹、每步距离和命中状态，确认反向 march 能从负距离区域找到出射点。
- 第三阶段做入口/出口法线对照。入口用外表面法线，出口通常需要反向处理；把出口法线方向画错一次，观察折射方向、全反射和内部路径如何立刻变坏。
- 第四阶段扫描 IOR。将 `IOR` 设为 1.0、1.1、1.35、1.5、2.0，观察折射强度、全反射概率、内部结构可见性、边缘畸变和数值瑕疵。
- 第五阶段控制路径段数。把路径段数 `bo` 设为 1、2、4、6，记录多段反射/折射对画面复杂度、成本、内部反射和路径断裂的影响。
- 第六阶段做贡献消融。关闭全反射 fallback、关闭 cubemap、关闭内部 `map2`、关闭反射球/地面，逐项确认透明路径、环境采样和内部结构各自贡献。
- 第七阶段加入简单吸收实验。沿内部路径长度乘一个 Beer-Lambert 近似色衰减，对比原作无吸收版本，理解为什么透明体不只需要折射方向，也需要路径长度语义。
- 第八阶段写物理边界。明确它演示的是透明 SDF 内部路径结构：入口、出口、IOR、全反射；不包含色散、能量守恒、随机多样本或完整物理路径追踪。

### 学习拆解与前端展示补充

- 增加 transparent-path state table。按路径段显示 object id、entry point、entry normal、refracted-in ray、internal march distance、exit point、exit normal、refracted-out ray 和 fallback branch。
- 做 `RayMarch(direction)` visualizer。对比外部 `direction=1` 与内部 `direction=-1` 的步进轨迹、每步距离、负距离区域和出射面命中。
- 建 IOR-and-bounce lab。扫描 IOR 1.0/1.1/1.35/1.5/2.0 与路径段数 1/2/4/6，观察折射扭曲、全反射概率、内部结构可见性和成本。
- 做 contribution ablation。开关 cubemap、内部彩色结构、反射球/地面、全反射 fallback、Beer-like 吸收实验和 Fresnel 权重。
- 前端展示建议：提供 path-segment scrubber、entry/exit normal overlay、internal march debug、IOR/bounce controls、cubemap dependency badge、ablation toggles 和“透明 SDF 内部路径教程非完整物理 path tracer”提示。

## 其他信息

### 可复用技巧

- SDF 透明体可以通过“外部 march + 内部反向 march”找到出射点。
- `refract` 返回零向量时需要全反射 fallback，否则路径会断掉。
- 对透明物体，入口和出口法线方向必须分别处理，出口通常要取反。
- 固定小次数路径循环可以在实时 shader 里近似多次反射/折射。
- Cubemap 是透明材质最直接的环境来源，资源绑定质量会显著影响观感。

### 局限

- 这不是物理路径追踪；没有 Beer-Lambert 吸收、色散、真实能量守恒或随机采样。
- 对象 id 和布尔结构较实验化，可读性不如教学最小例子。
- 固定 6 次路径可能仍然漏掉复杂内部反射，也可能在某些角度出现数值瑕疵。
- 依赖 cubemap 六面资源，本地预览必须正确加载 `iChannel0`。

### 二次复查记录

### 学习定位

这个 shader 应该放在“SDF 透明折射路径 / 内部反向 marching”这一类。它比常见玻璃 shader 更值得学的地方是：透明物体不是表面上采一次 cubemap，而是显式组织入口、内部行进、出口、二次折射和全反射兜底。

### 源码确认

源码里 `Hit` 同时携带距离、对象类型和重复 cell id。`GetDist` 用对象 id 区分透明圆角盒壳体、内部彩色重复结构、反射球/地面等环境几何。`RayMarch(ro, rd, direction)` 的特殊点是 `dS = h.d * direction`：外部追踪用 `direction = 1.`，进入透明体内部后用 `direction = -1.`，让射线从负距离区域 march 到另一侧出口。

主路径循环最多 6 段。命中透明体 `obj==0` 时，先用 `refract(rd,n,1./IOR)` 得到入射折射方向，再从 `p-n*.003` 开始内部反向 march；出口点法线取 `-GetNormal(pIn)`，再用 `refract(rIn,nIn,IOR)` 折射出射。如果出射折射为零向量，就用 `reflect(-rIn,nIn)` 表示全内反射 fallback。

### 和相邻案例的区别

它和只做 Fresnel 反射的玻璃球、或者只用屏幕偏移模拟折射的后处理不同。这个案例在 SDF 体内寻找出口点，因此可以表达厚度、内部结构遮挡和多段路径。它仍不是物理路径追踪，没有吸收、色散和随机多样本，但路径结构比表面近似完整得多。

### 学习建议

读它时把 `obj==0` 分支单独抄成流程图：入口法线、入射折射、内部 march、出口法线、出射折射、全反射。改参数时先调 `IOR` 和路径次数 `bo`，再考虑内部结构颜色。这个案例适合做透明 SDF 章节的核心样本。

### 质量审计记录

- 分类确认：应放在透明/折射/SDF 内部路径教程。它不是表面 Fresnel 玻璃，而是显式进入 SDF 内部并寻找出口的路径结构。
- 技术可信度：现有分析准确覆盖 `Hit` 对象分类、`RayMarch(direction)`、内部 `direction=-1`、入口/出口法线、IOR、全反射 fallback、反射物体和 cubemap 环境。需说明没有吸收/色散/能量守恒。
- 学习价值：适合作为透明 SDF 的核心样本。读者能建立“透明是一条路径”而不是一个 shading 参数的概念。
- 对照关系：可与 A Lonely Diamond、Ray Marching Experiment 43、Creation Stone 和普通 cubemap 玻璃球对照；本例负责内部反向 marching 的基础结构。
