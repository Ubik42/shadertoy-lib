# BlackHole

```yaml
id: XdjXDy
name: BlackHole
author: bloodnok
source_url: https://www.shadertoy.com/view/XdjXDy
local_folder: assets/love-top-1000/000119-XdjXDy-BlackHole
thumbnail: assets/love-top-1000/000119-XdjXDy-BlackHole/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_naive_gravity_bent_blackhole_deep
draft_source: manual_code_visual_review
```

## 视觉判断

缩略图是一个接近 Interstellar 风格的黑洞：中央是黑色事件视界，上下被明亮吸积盘穿过，盘面在黑洞引力透镜作用下绕到上方形成光环。整体是金黄色高光，周围有柔和辉光和盘面纹理。

这个 shader 明确不是广义相对论精确渲染。作者描述里写了 naive raymarch, gravity bending the ray, 不考虑 GR、frame dragging 或 redshift。它的学习价值正在这里：用非常简单的牛顿式方向弯曲，也能抓住黑洞渲染最重要的视觉线索：光线被中心质量偏转、吸积盘被扭曲、中央球体吞掉射线、盘面在边缘强烈发光。

它适合放在“引力透镜与路径积分近似”章节。对学习者来说，它比完整物理黑洞更易读，可以作为理解路径弯曲和吸积盘纹理采样的入门。

它依赖两张纹理：`iChannel0` 原本用于背景但当前代码注释掉了，`iChannel1` 用于吸积盘纹理调制。

## 代码理解

相机围绕原点旋转，鼠标控制角度。`ro` 是摄像机位置，`rd` 是看向 `lookAt` 的射线方向。黑洞位置 `bh=vec3(0)`，半径 `bhr=0.3`，质量参数 `bhmass=5.0*0.001`。

核心路径积分在一个固定循环里：

```glsl
for(float t=0.0; t<1.0; t+=0.005)
{
    p += pv * dt * noncaptured;
    vec3 bhv = bh - p;
    float r = dot(bhv,bhv);
    pv += normalize(bhv) * (bhmass / r);
    noncaptured = smoothstep(0.0,0.01,sdSphere(p-bh,bhr));
    ...
}
```

`p` 是光线当前位置，`pv` 是当前方向。每一步先沿当前方向前进，再根据到黑洞中心的方向 `normalize(bhv)` 和 `1/r` 强度改变方向。这就是朴素的引力弯曲：越靠近中心，方向改变越强。`noncaptured` 根据到黑洞球体的距离变成 0，射线进入事件视界后就不再继续贡献。

吸积盘不是通过真实几何求交，而是在每一步检查当前点是否落入一个被压扁的 torus：

```glsl
step(0.0, -sdTorus((p*vec3(1.0,50.0,1.0))-bh, vec2(0.8,0.99)))
```

把 y 方向乘 50，相当于把 torus 压成非常薄的盘。只要路径点穿过这个盘，就累积盘面颜色。由于射线路径会被黑洞弯曲，盘面采样自然会在图像上弯折到黑洞上下。

盘面纹理使用 xz 平面的极坐标：

```glsl
float dr = length(bhv.xz);
float da = atan(bhv.x,bhv.z);
vec2 ra = vec2(dr, da*(0.01+(dr-bhr)*0.002)+2*pi+iTime*0.02);
ra *= vec2(10.0,20.0);
```

`dr` 是半径，`da` 是角度。角度被半径调制并随时间推进，形成旋转盘面纹理。`texture(iChannel1, ra*vec2(0.1,0.5)).r` 控制局部亮度。

盘面颜色：

```glsl
vec3 dcol = mix(c2,c1,pow(length(bhv)-bhr,2.0))
          * max(0.0, texture(...).r + 0.05)
          * (4.0 / (0.001 + (length(bhv)-bhr)*50.0));
```

越靠近黑洞半径，亮度越强；颜色从白黄到棕金渐变。循环中还不断加一层 glow：

```glsl
col += vec3(1.0,0.9,0.7) * (1.0/dot(bhv,bhv)) * 0.003 * noncaptured;
```

这给黑洞边缘和盘面附近增加金色辉光。背景采样代码被注释掉，因此当前主要画面来自吸积盘和 glow。

## 重写简介

一个朴素黑洞引力弯曲 shader。它把每条屏幕射线当作粒子路径，固定步长积分位置，并用指向黑洞中心的 `1/r` 项不断改变射线方向；当路径穿过被压扁的 torus 吸积盘时，根据极坐标纹理和半径衰减累积金色光，进入黑洞球体后停止贡献。结果形成中央暗盘、弯曲吸积盘和强烈引力透镜错觉。

在学习地图里，它是“用简单路径弯曲理解黑洞视觉”的案例。它不追求物理正确，而是帮助学习者把黑洞画面拆成：弯曲路径、吸积盘、事件视界、半径衰减光晕。

## 教学拆解

建议按六步读：

1. 先读相机。鼠标控制观察角度，决定吸积盘上下结构。
2. 再读路径循环。`p` 是位置，`pv` 是方向，方向每步被黑洞吸引。
3. 再读 `noncaptured`。进入黑洞球体后贡献被压到 0。
4. 再读压扁 torus。吸积盘来自 y 方向放大后的 torus SDF。
5. 再读盘面极坐标纹理。半径和角度决定旋转云纹。
6. 最后读 glow。`1/dot(bhv,bhv)` 是强烈边缘辉光的来源。

练习时可以把 `bhmass` 改小或改大，观察盘面弯曲程度；再把 y 方向压缩系数 50 改成 10，看到吸积盘变厚；最后取消背景纹理注释，测试环境在弯曲路径中的作用。

## 可复用技巧

- 黑洞视觉可以先用简单方向积分近似，不必一开始实现完整 GR。
- 把射线方向按 `1/r` 拉向中心，会产生直观的引力透镜弯曲。
- 吸积盘可用压扁 torus 的命中测试实现。
- 极坐标纹理适合盘面旋转和环状细节。
- 中心附近的反平方辉光能快速增强高能天体感。

## 局限

- 不是物理准确黑洞：没有 GR geodesic、红移、Doppler beaming、frame dragging。
- 固定步长欧拉积分数值粗糙，近事件视界容易依赖参数。
- 背景弯曲采样当前被注释，画面主要靠吸积盘和 glow。
- 依赖 `iChannel1` 纹理调制盘面，资源缺失会显著改变效果。

## 二次复查记录

这个条目应放在“路径弯曲/引力透镜近似”章节。它的教学价值恰好在“不物理正确但足够直观”：每一步把射线方向 `pv` 朝黑洞中心按 `1/r` 拉一点，固定积分后就能看到吸积盘弯曲和中心吞噬。对初学者来说，这比直接上 GR geodesic 更容易建立视觉因果。

吸积盘的实现也值得拆开讲。它不是几何求交一个真实薄盘，而是在路径积分的每个采样点测试压扁 torus，路径经过盘体时就累积纹理颜色。因为路径本身已经被弯曲，所以盘面自然绕到黑洞上下。这个结构非常适合说明“先改 ray path，再在 path 上采样发光介质”。

手册中要把它和屏幕空间黑洞后处理区分开。本例确实在三维路径上更新位置和方向，但公式仍是朴素欧拉积分；背景弯曲采样还被注释掉，主视觉来自吸积盘、半径衰减和 glow。它适合作为黑洞视觉入门，不适合作为物理准确渲染参考。
