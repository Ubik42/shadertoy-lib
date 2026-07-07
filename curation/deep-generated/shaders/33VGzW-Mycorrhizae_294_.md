# Mycorrhizae [294]

```yaml
id: 33VGzW
name: Mycorrhizae [294]
author: diatribes
source_url: https://www.shadertoy.com/view/33VGzW
local_folder: assets/love-top-1000/000119-33VGzW-Mycorrhizae_294_
thumbnail: assets/love-top-1000/000119-33VGzW-Mycorrhizae_294_/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_codegolf_fungal_tunnel_density_deep
draft_source: manual_code_visual_review
```

## 视觉判断

画面像进入一团菌丝、根网或烟雾状的有机隧道：中心有强白光，四周是大量灰白细丝旋转聚拢，边缘逐渐没入黑暗。它不是明确的实体表面 raymarch，而更像沿射线对“离菌丝结构有多近”进行亮度累积。

这个案例的价值在于极短代码里同时做了相机推进、扭曲、伪噪声细丝和中心发光。它没有函数拆分，变量名也被压缩，但核心其实清楚：每一步沿 z 方向前进，把 xy 随 z 旋转成螺旋空间，用 `sin(p.y+p.x)` 定义基础条纹，再用多 octave 的 cosine 扰动把条纹撕成菌丝，最后用 `1/s` 累积亮度。

它适合放在“code-golf 体积/隧道密度累积”章节。学习重点是把压缩写法还原成正常 shader 思路。

它没有外部媒体依赖。

## 代码理解

主循环只有一个 `for`，但里面嵌套了一个噪声循环：

```glsl
for(o*=i; i++<1e2; d += s = .01 + abs(s)*.8, o += 1./s)
    for (p = vec3(u * d, d+t+t),
         p.xy *= mat2(cos(p.z*.2+vec4(0,33,11,0))),
         s = sin(p.y+p.x),
         n = 1.; n < 32.; n += n )
             s -= abs(dot(cos(.3*t+p*n), vec3(.3))) / n;
```

外层循环可以理解为 100 步 raymarch。`d` 是沿射线的总距离，`p = vec3(u*d, d+t+t)` 相当于从原点朝屏幕方向走到当前采样点，并让 z 随时间推进。`u*d` 让远处采样覆盖更大的 xy 范围，形成透视。

`p.xy *= mat2(cos(p.z*.2+vec4(0,33,11,0)))` 是压缩版旋转矩阵。正常写法近似于 `p.xy *= rot(p.z*.2)`，让 xy 平面随深度旋转，于是细丝被卷成隧道。

基础距离/密度来自：

```glsl
s = sin(p.y+p.x);
```

这是一组斜向周期条纹。内层循环 `n=1,2,4,8,16` 叠加多尺度扰动：

```glsl
s -= abs(dot(cos(.3*t+p*n), vec3(.3))) / n;
```

`cos(p*n)` 产生三维周期场，`/n` 让高频权重递减。它不是严格 noise，但效果类似 fBM，把直条纹扭成丝状、毛状结构。

步长和亮度都由 `s` 控制：

```glsl
d += s = .01 + abs(s)*.8;
o += 1./s;
```

离结构越近，`abs(s)` 越小，步长越短，同时 `1/s` 亮度越高。最后：

```glsl
o = tanh(o/2e4/length(u));
```

`tanh` 压缩高亮，`/length(u)` 让中心更亮，形成隧道中央的白光。

## 重写简介

一个 code-golf 风格的菌丝隧道密度 shader。它沿视线做 100 次采样，把采样点随 z 旋转成螺旋空间，用 `sin(x+y)` 定义基础条纹，再叠加多尺度 cosine 扰动形成细丝；采样点越接近条纹，步长越短且亮度按 `1/s` 累积，最后用 tanh 和中心距离压出白色菌丝洞。

在学习地图里，它是“短代码体积感”的案例。它说明隧道、烟丝、菌丝不一定要显式 SDF 表面，也可以用接近度和亮度累积制造。

## 教学拆解

建议按五步读：

1. 先把 `p = vec3(u*d,d+t+t)` 还原成 ray position。
2. 再把 `mat2(cos(...))` 还原成 z 相关旋转。
3. 再看 `sin(p.y+p.x)`，理解基础斜向条纹。
4. 再看 `n*=2` 的 cosine 扰动，理解伪 fBM 细丝。
5. 最后看 `d += .01+abs(s)*.8` 和 `o += 1/s`，理解步长和亮度为什么共用一个量。

练习时可以删掉内层 noise，只保留 `sin(p.y+p.x)`；再逐步打开 `n=1,2,4...`，观察直条纹如何变成菌丝。

## 可复用技巧

- code-golf shader 要先还原变量职责，再谈视觉。
- 旋转隧道可由 z 相关的 xy 旋转快速得到。
- `1/distance` 式亮度累积很适合发光细丝。
- 多尺度 cosine 可以当作廉价噪声使用。
- `tanh` 是压缩强累积亮度的好工具。

## 局限

- 这不是严格 SDF，不能得到可靠法线、阴影或实体表面。
- 细节来自周期 cosine，某些角度会显得规则。
- 代码高度压缩，可读性差，移植时应先展开成命名函数。
- 亮度依赖 `length(u)` 中心增强，画面构图比较固定。
