# liquid warp

```yaml
id: wtXXD2
name: liquid warp
author: whoadrian
source_url: https://www.shadertoy.com/view/wtXXD2
local_folder: assets/love-top-1000/000125-wtXXD2-liquid_warp
thumbnail: assets/love-top-1000/000125-wtXXD2-liquid_warp/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_domain_warp_fbm_liquid_deep
```

## 简介

一个基于多层 domain warping 的液态抽象纹理 shader。它用纹理 value noise 构造 fbm，再用 q、r、g 三层 fbm 向量场逐级扭曲输入坐标，最终生成卷曲的主噪声；颜色由主噪声和中间 warp 场共同控制，并在特定噪声阈值处压出暗线，最后叠加对比和暗角。结果像油墨、烟雾和流体混合的动态纹理。

在学习地图里，它是 domain warping 的基础范例。它能帮助学习者理解：自然的流动感不是来自单次噪声，而是来自“用噪声移动采样位置，再采样噪声”的递归结构。

## 视觉理解

画面是一整张流动的抽象液体彩云：黄绿、红、橙、深紫和蓝绿色互相卷曲，边界像墨水、烟雾或油膜在慢慢搅动。它没有明确物体，也不是流体模拟；视觉主要来自多层噪声坐标扭曲和颜色映射。

这个 shader 的价值在于它是 domain warping 的清晰实例。普通 fbm 会得到比较均匀的云状噪声，而这里用 fbm 结果反过来扭曲下一层 fbm 的输入坐标，连续多次后产生卷曲、拉丝、液态边缘和局部湍流。它适合拿来解释为什么“噪声加噪声”会比单层噪声更像自然/液体图案。

它适合放在“Domain Warping 与液态抽象纹理”章节。它的结构短但层次明显：基础噪声、fbm、q/r/g 三层 warp、颜色混合、暗线和暗角。

依赖输入：`iChannel0` 是噪声纹理，代码用纹理采样实现 value noise。

## 代码理解与教学拆解

### 当前代码阅读

`noise(vec2 x)` 是 value noise。它把坐标拆成整数格 `p` 和小数 `f`，用 `f*f*(3-2f)` 做平滑插值，再从 `iChannel0` 的四个邻点取值：

```glsl
float a = textureLod(iChannel0,(p+vec2(0.5,0.5))/256.0,0.0).x;
float b = textureLod(iChannel0,(p+vec2(1.5,0.5))/256.0,0.0).x;
float c = textureLod(iChannel0,(p+vec2(0.5,1.5))/256.0,0.0).x;
float d = textureLod(iChannel0,(p+vec2(1.5,1.5))/256.0,0.0).x;
return mix(mix(a,b,f.x), mix(c,d,f.x), f.y);
```

`fbm` 叠加 6 层 noise，每层用矩阵 `mtx` 旋转/缩放坐标，权重从 0.5 递减到 0.015625。旋转矩阵让噪声 octave 不都沿同一方向排列，避免网格感。

核心在 `pattern`：

```glsl
q = vec2(fbm(p), fbm(p + vec2(10, 1.3)));
r = vec2(fbm(p + 4.0*q + vec2(t) + vec2(1.7, 9.2)),
         fbm(p + 4.0*q + vec2(t) + vec2(8.3, 2.8)));
g = vec2(fbm(p + 2.0*r + vec2(t * 20.0) + vec2(2, 6)),
         fbm(p + 2.0*r + vec2(t * 10.0) + vec2(5, 3)));
return fbm(p + 5.5*g + vec2(-t * 7.0));
```

这是一条三层域扭曲链：

| 层 | 含义 | 作用 |
|---|---|---|
| `q` | 第一层 fbm 向量场 | 提供大尺度流向 |
| `r` | 用 `q` 扭曲后的 fbm | 形成二级卷曲 |
| `g` | 用 `r` 扭曲后的 fbm | 生成更细的液态拉丝 |
| return | 用 `g` 扭曲最终 fbm | 得到主图案标量 |

时间 `t` 以不同倍率加入 r/g/最终层，因此不同尺度的纹理以不同速度流动。`fragCoord * .004` 让噪声工作在像素坐标的低频空间。

颜色不是单一渐变，而是利用 `noise`、`q`、`r`、`g` 多个中间量混色。主 noise 在青绿和黄绿之间插值；`dot(q,q)` 引入暗红；`g.y` 加蓝；`r.g` 加深红；`g.x` 加绿色。这样颜色和不同尺度的扭曲场绑定，画面会有多层色彩结构。

暗线来自两个窄 smoothstep 区间：

```glsl
col = mix(col, vec3(0), smoothstep(0.3,0.5,noise) * smoothstep(0.5,0.3,noise));
col = mix(col, vec3(0), smoothstep(0.7,0.8,noise) * smoothstep(0.8,0.7,noise));
```

这些表达式只在 noise 接近某些阈值时变强，像等值线一样压出深色边界。最后 `col *= noise*2.0` 提升对比度，暗角用 `uv.x*uv.y*(1-uv.x)*(1-uv.y)` 的经典 vignette 公式完成。

### 教学拆解

建议按六步读：

1. 先读 `noise`。它是纹理 value noise，不是纯 hash noise。
2. 再读 `fbm`。多 octave 和旋转矩阵决定基础云纹质量。
3. 再读 `pattern` 的 q/r/g。每一层都是用上一层扭曲下一层坐标。
4. 再读时间项。不同倍率让大尺度和小尺度不同步流动。
5. 再读颜色混合。中间 warp 场也参与配色，不只是主 noise。
6. 最后读暗线和 vignette。阈值线让液体边界更有形。

练习时可以先让 `pattern` 只返回 `fbm(p)`，观察未扭曲噪声；再逐层恢复 q、r、g，看卷曲如何增加；最后调整 `5.5*g` 的系数，体会扭曲强度对“液态”和“破碎”的影响。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体。难度 2，定位：核心样本。

学习说明：

一个基于多层 domain warping 的液态抽象纹理 shader。它用纹理 value noise 构造 fbm，再用 q、r、g 三层 fbm 向量场逐级扭曲输入坐标，最终生成卷曲的主噪声；颜色由主噪声和中间 warp 场共同控制，并在特定噪声阈值处压出暗线，最后叠加对比和暗角。结果像油墨、烟雾和流体混合的动态纹理。

在学习地图里，它是 domain warping 的基础范例。它能帮助学习者理解：自然的流动感不是来自单次噪声，而是来自“用噪声移动采样位置，再采样噪声”的递归结构。

学习要点：
- 这条是多层 domain warping 液态抽象纹理，不是物理流体或反馈模拟。
- 基础 `noise` 来自 `iChannel0` 纹理 value noise，`fbm` 通过旋转矩阵和多 octave 降低格子感。
- `q`、`r`、`g` 三层 fBM 向量场逐级改写下一层采样坐标，分别提供大尺度流向、中尺度卷曲和小尺度拉丝。
- 中间 warp 场不仅驱动坐标，也参与红、绿、蓝混色，让颜色结构和流动结构绑定。
- 窄区间 `smoothstep` 在特定噪声阈值处压出暗线，配合 vignette 收束满屏抽象纹理。

练习方向：
- 第一阶段输出基础噪声。先显示未扭曲的 `fbm(p)`，再显示基础 value noise、各 octave 贡献和旋转矩阵前后的图案。让学习者先看清楚原始噪声质量和格子感。
- 第二阶段逐层打开 warp。依次输出 `q`、`r`、`g` 三层中间场，每层都保存标量图、x/y 通道图、向量场方向图和当前被扭曲后的采样坐标。domain warping 的核心是“噪声移动采样位置”，需要可视化坐标变化。
- 第三阶段扫描扭曲强度。将 `4*q`、`2*r`、`5.5*g` 等强度从 0 到高值扫描，记录柔和云纹、液态流动、油墨卷曲、拉丝纹理和破碎噪声的边界。过强的 warp 会失去流动感，变成脏噪声。
- 第四阶段拆中间场配色。单独显示 `q`、`r`、`g` 的 x/y 通道，并尝试把它们映射到红、绿、蓝颜色，再和只用最终主 noise 调色对比。中间场参与颜色能让色彩结构和流动结构绑定。
- 第五阶段调暗线阈值。调整 `smoothstep` 区间，比较没有边界、少量墨线、过多黑线和闪烁边界四种观感；暗线太锐时加入导数、分辨率或时间平滑软化。暗线是风格化边界，不是物理液体边缘。
- 第六阶段替换噪声源。替换 `iChannel0` 噪声资源、改成纯 hash noise、value noise 和 gradient noise，观察颗粒、重复性、插值方式和动画稳定性对液态纹理的影响。
- 第七阶段做应用变体。用同一套 warp 生成油墨背景、烟雾纹理、液态 UI 底图、遮罩扰动、转场扭曲和材质 albedo，记录不同用途下需要收敛的速度、对比度和暗线强度。
- 第八阶段写物理边界。明确它是多层 domain warping 纹理，不是速度场守恒、压力求解、反馈粒子或真实流体模拟；优势是便宜、可控、适合背景和材质扰动。

## 其他信息

### 可复用技巧

- domain warping 的核心是用噪声结果偏移下一次噪声采样坐标。
- 多层 warp 场可以分别控制大尺度流向、中尺度卷曲和小尺度细节。
- 中间场 q/r/g 不只可用于坐标，也可用于颜色。
- 阈值 smoothstep 能把连续噪声变成类似墨线的边界。
- 简单暗角能把满屏抽象纹理收束成更完整的画面。

### 局限

- 这不是物理流体模拟，没有速度场守恒或压力求解。
- 纹理噪声依赖 `iChannel0`，资源不同会影响基础颗粒。
- 颜色参数偏手调，换主题需要重新设计混色逻辑。
- 没有抗锯齿导数处理，高对比暗线在极端缩放下可能闪烁。

### 二次复查记录

### 学习定位

这个案例适合放在“domain warping 抽象纹理”。它常被误看成液体模拟，但实际重点是噪声场递归扭曲：用上一层 fbm 的结果改写下一层采样坐标，从而制造卷曲、流动和墨线边界。

### 源码确认

`noise` 依赖 `textureLod(iChannel0, ...)` 做纹理 value noise，`fbm` 用旋转矩阵 `mtx` 叠 6 个 octave。`pattern` 依次生成 `q`、`r`、`g`：`q = fbm(p)`，`r = fbm(p + 4*q + time)`，`g = fbm(p + 2*r + time)`，最终返回 `fbm(p + 5.5*g - time)`。颜色层不仅使用主 noise，也用 `r.g` 等中间场参与红色和暗线混合，最后加 vignette。

### 和相邻案例的区别

和 Gradient Flow 相比，它的 warp 是递归噪声驱动，纹理复杂度高很多；和真正流体 shader 相比，它没有速度场、压力投影或反馈 buffer。它适合做液态、烟墨、能量纹理的视觉生成，不适合解释物理流体。

### 学习建议

建议把 `pattern` 分阶段可视化：先输出 `q`，再输出 `r`、`g`，最后输出主 noise。这样能直观看到每层 warp 增加了什么结构。迁移到前端背景或材质时，把 `5.5*g` 的强度、暗线阈值和配色暴露成参数，并确认 `iChannel0` 噪声资源稳定。

### 质量审计记录

审计结论：这是纹理 value noise 驱动的多层 domain warping 液态抽象纹理案例，应放在 material.postprocess-color / recursive domain warp texture 节点。它不是物理流体，复杂流动感来自 q/r/g 三层 fbm 向量场逐级改写采样坐标。

教学拆解应把 `pattern()` 作为主线：基础 `noise()` 从 `iChannel0` 做 value noise，`fbm()` 用旋转矩阵叠 6 个 octave；`q=fbm(p)` 提供大尺度流向，`r=fbm(p+4q+time)` 形成二级卷曲，`g=fbm(p+2r+time)` 生成细节拉丝，最终 `fbm(p+5.5g-time)` 得到主标量。颜色不仅用主 noise，也用 `q/r/g` 中间场参与混色，阈值 `smoothstep` 压出暗线。

质量边界：资源噪声、配色和暗线阈值强手调，缺少导数 AA。手册中应作为 domain warping 基础范例，并要求逐层可视化 q/r/g。
