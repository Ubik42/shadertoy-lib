# A river

```yaml
id: MsSGWK
name: A river
author: Pierco
source_url: https://www.shadertoy.com/view/MsSGWK
local_folder: assets/love-top-1000/000126-MsSGWK-A_river
thumbnail: assets/love-top-1000/000126-MsSGWK-A_river/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_heightfield_raymarch_river_reflection_deep
draft_source: manual_code_visual_review
```

## 视觉判断

画面是低机位看向浅水河床：前景有大量石子和水底纹理，水面因为波动产生折射扭曲，远处亮部接近过曝，整体像阳光强烈的浅河。它不是传统“海面 horizon”效果，也不是完整地形场景；它专注于一层可交的动态水面如何把反射、折射和河床纹理合在一起。

这个 shader 的亮点是用很短的 raymarch 流程表达水面。它没有显式 mesh，而是把水面写成一个随时间变化的高度场：`water(p)` 从噪声/纹理里采样三次，组合成高度扰动；`map(p)` 返回点到水面的近似距离；射线从相机出发步进到水面后，再用有限差分求法线，采样天空 cubemap 和河床纹理合成颜色。

它适合放在“高度场水面与反射折射”章节。和 `Water` 的 2D filter 相比，这个案例多了相机射线、水面交点和环境反射，因此更接近 3D 水材质学习。

依赖输入：`iChannel0` 是 cubemap 环境反射，`iChannel1` 是河床或地表纹理，`iChannel2` 是水面高度扰动纹理。

## 代码理解

水面高度来自 `water(vec3 p)`：

```glsl
float t = iTime / 3.;
p.z += t * 2.; p.x += t * 2.;
vec3 c1 = texture(iChannel2, p.xz / 30.).xyz;
p.z += t * 3.; p.x += t * 0.52;
vec3 c2 = texture(iChannel2, p.xz / 30.).xyz;
p.z += t * 4.; p.x += t * 0.8;
vec3 c3 = texture(iChannel2, p.xz / 30.).xyz;
c1 += c2 - c3;
float z = (c1.x + c1.y + c1.z) / 3.;
return p.y + z / 4.;
```

它把同一张纹理按三个不同时间偏移采样，做加减组合，得到不断漂移的高度扰动。返回值 `p.y + z/4` 表示当前位置相对水面的高度，接近 0 时认为射线碰到水面。

`map` 目前只返回水面：

```glsl
float map(vec3 p) {
    return water(p);
}
```

`intersect` 是简化 sphere tracing 或高度场步进：

```glsl
float d = 0.0;
for (int i = 0; i <= 100; i++) {
    float h = map(ro + rd * d);
    if (h < 0.1) return d;
    d += h;
}
return 0.0;
```

这里 `map` 不是严格 SDF，只是高度差，所以步长 `d += h` 是近似。相机在 `ro = vec3(-3,7,-5)`，看向原点，构造 `ww/uu/vv` 相机基后生成射线：

```glsl
vec3 ww = normalize(rc - ro);
vec3 uu = normalize(cross(vec3(0,1,0), ww));
vec3 vv = normalize(cross(rc - ro, uu));
vec3 rd = normalize(uu * uv.x + vv * uv.y + ww);
```

命中后用中心差分求法线：

```glsl
vec3 n = norm(p);
```

`norm` 分别测试 x/y/z 三个方向的 `map` 差值，得到水面梯度。颜色合成有三部分：

```glsl
float spc = pow(max(0.0, dot(reflect(l1, n), rd)), 30.0);
vec4 ref = texture(iChannel0, normalize(reflect(rd, n)));
vec3 rfa = texture(iChannel1, (p+n).xz / 6.0).xyz * (8./d);
c = rfa.xyz + (ref.xyz * 0.5) + spc;
```

`ref` 用反射方向采样 cubemap，给水面环境亮度；`rfa` 用 `(p+n).xz` 采样河床纹理，`n` 参与坐标让河床受水面法线扰动，形成折射感；`8/d` 让近处河床更亮，远处衰减。`spc` 是一个简单高光项。

最后 `(c - 0.5) * 1.1 + 0.5` 做轻微对比度提升。

## 重写简介

一个短小的 3D 高度场河流 shader。它通过纹理采样构造动态水面高度场，用近似 raymarch 找到相机射线与水面的交点，再用有限差分法线采样 cubemap 反射和河床纹理折射，叠加一个简单 specular 高光，得到浅水河床在波动水面下闪烁扭曲的效果。

在学习地图里，它是从 2D 水波 filter 过渡到 3D 水面材质的桥梁：代码不长，但包含相机射线、交点、法线、反射、折射五个关键概念。

## 教学拆解

建议按七步读：

1. 先读 `water(p)`，确认水面是由三次时间偏移纹理采样组成的高度场。
2. 再读 `map(p)`，理解当前场景只有一个水面距离函数。
3. 再读 `intersect`，理解射线如何沿高度差前进到水面。
4. 再读相机基 `ww/uu/vv`，确认画面为什么是低机位斜看水面。
5. 再读 `norm(p)`，理解水面法线来自高度场差分。
6. 再读 `texture(iChannel0, reflect(...))`，理解 cubemap 环境反射。
7. 最后读 `texture(iChannel1, (p+n).xz/6.0)`，理解河床折射其实是水面交点附近的扰动采样。

练习时可以先把 `c = ref.xyz`，只看反射；再改成 `c = rfa.xyz`，只看河床折射；最后调 `z/4` 的系数，观察水面起伏强度如何影响法线和扭曲。

## 可复用技巧

- 动态水面可以先用纹理高度场实现，不必从解析波或 FFT 开始。
- 对高度场做 raymarch 能得到真实屏幕透视和视角变化。
- 有限差分法线是高度场水面的核心，可同时服务反射和折射。
- cubemap 反射加底部纹理折射，是浅水视觉的最小可用组合。
- 用不同时间偏移采样同一噪声纹理，可以快速得到流动但不完全循环的波形。

## 局限

- `map` 不是严格 SDF，`d += h` 只是近似步进，极端视角或大波高可能漏交。
- 河床不是实际二次求交，只是在水面交点附近扰动采样一张纹理。
- 没有 Fresnel、吸收、焦散、阴影或真实水深。
- 亮度里有 `8./d` 的经验项，近距离容易过曝，远距离细节快速丢失。

## 二次复查记录

这个条目应放在 `Xor - Cool Lake` 之后，作为“水面高度场进入 3D 视角”的进阶样本。它同样不做完整物理水体，但比纯背景反射/折射多了 cubemap 环境、河床纹理和三层纹理高度扰动，视觉更接近浅水河床。

最值得讲的是水面和河床的关系。`intersect` 只求一次水面交点，随后用 `(p+n).xz` 去扰动采样河床纹理；这不是真正的折射光线二次求交，却足以让前景石子随水波扭曲。手册中可以把它作为“视觉折射近似”的案例：先建立水面法线，再用法线扰动底部采样。

它也适合讲高度场步进的风险。`water(p)` 返回的是相对高度而不是严格距离，`d += h` 在低角度和高波幅下可能不稳定。教学时要把它定位为短代码水面 demo，而不是通用水体交点算法；后续可以接 Fresnel、吸收、caustics 和真实深度层。

## 质量审计记录

审计结论：这是动态高度场水面与 cubemap 反射、河床扰动采样结合的浅水案例，应放在 natural.water-ocean / heightfield water intersection 节点。它是从 2D 水波滤镜过渡到 3D 水材质的桥梁，包含相机射线、水面交点、差分法线、反射和视觉折射五个基本概念。

教学拆解应先看 `water(p)`：同一张高度纹理用三个不同时间偏移采样，加减组合成流动水面高度；`intersect()` 用高度差近似推进到水面；命中点 `p` 通过有限差分 `norm(p)` 得到水面法线。颜色层由三部分组成：`reflect(rd,n)` 采 cubemap 得到环境反射，`(p+n).xz` 扰动采样河床纹理形成折射感，`pow(dot(reflect(l,n),rd),30)` 叠简单高光。

质量边界：`map` 不是严格 SDF，河床也没有二次折射求交，`8./d` 亮度项偏经验。手册中应把它标成短代码浅水近似，并在后续接 Fresnel、吸收、焦散和真实深度。
