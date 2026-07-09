# Noise animation - Watery

```yaml
id: MssSRS
name: Noise animation - Watery
author: nimitz
source_url: https://www.shadertoy.com/view/MssSRS
local_folder: assets/love-top-1000/000126-MssSRS-Noise_animation_-_Watery
thumbnail: assets/love-top-1000/000126-MssSRS-Noise_animation_-_Watery/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_domain_rotated_ridged_fbm_deep
draft_source: manual_code_visual_review
```

## 视觉判断

缩略图是深蓝色的流体状抽象画面，中间有一条明亮的斜向白蓝色光带，周围像烟、云、液体或电浆一样翻卷。它不表现具体水面，也没有海浪几何，但运动和纹理会让人联想到水流、墨迹、能量雾。

这个 shader 的重点是噪声动画方式。作者描述里明确说：先用一次 fbm 得到每个点的旋转值，把域坐标旋转后，再用第二次 fbm 给屏幕着色。也就是说，它不是“直接采样噪声然后上色”，而是“先让坐标空间自己扭起来，再在扭曲后的空间里采样噪声”。

它适合放在“域扭曲与 ridged fbm”章节。对于学习者来说，这是理解很多液体、云雾、魔法能量、流光效果的关键案例：画面里的复杂流动感，往往来自采样坐标的变化，而不是颜色函数本身。

源码使用一张外部噪声纹理作为 `iChannel0`，并声明了 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported License。

## 代码理解

`noise` 函数非常短：

```glsl
float noise(in vec2 x){ return texture(iChannel0, x*.01).x; }
```

这里没有 hash，也没有插值噪声实现，所有基础随机性来自噪声纹理。`x*.01` 让纹理采样尺度很大，因此单次 noise 变化比较缓慢。

`fbm` 使用的是 turbulent / ridged 风格：

```glsl
rz += abs((noise(p)-0.5)*2.)/z;
z = z*2.;
p = p*2.;
p *= m2;
```

`abs((noise-0.5)*2.)` 会把噪声围绕 0.5 折叠成脊状结构，暗谷和亮峰的关系被翻转，纹理更像火焰、云隙、液体高光，而不是普通柔和噪声。每一层后坐标乘 2 增加频率，再乘固定旋转矩阵 `m2`，减少各 octave 方向完全重合造成的格状感。

主函数先得到居中坐标 `p`，并保存原始坐标 `bp` 用于后面的径向权重。默认情况下：

```glsl
p += 5.;
p *= 0.6;
```

这会把采样区域移到噪声纹理的另一个位置，避免图案中心刚好落在对称点。然后先计算一次低频 fbm：

```glsl
float rb = fbm(p*.5 + time*.17) * .1;
rb = sqrt(rb);
```

`rb` 不是最终颜色，而是域旋转的控制量。接下来：

```glsl
p *= makem2(rb*.2 + atan(p.y,p.x)*1.);
```

这里的旋转角由两部分组成：`rb*.2` 是局部噪声扰动，`atan(p.y,p.x)` 是基于极角的全局旋转。后者会让不同方向的坐标天然带有旋涡感，前者则破坏过于规则的圆形结构。坐标旋转以后，再做第二次 fbm：

```glsl
float rz = fbm(p*.9 - time*.7);
```

这次 `rz` 才用于着色。它继续被两个因子调制：`dot(bp*5.,bp)+.5` 让原始屏幕空间的半径参与亮度变化，`sin(p.x*.5+time*4.)*1.5` 加入一条随时间推进的波带。最后：

```glsl
vec3 col = vec3(.04,0.07,0.45)/(.1-rz);
fragColor = vec4(sqrt(abs(col)),1.0);
```

这是画面出现强烈白蓝光带的原因。分母 `.1-rz` 接近 0 时颜色会被急剧放大，形成高亮细丝；`sqrt(abs(col))` 把暗部提亮，同时避免负值导致直接崩坏。这个调色方式很激进，但很适合能量流、液态光、云雾裂缝。

## 重写简介

一个域旋转 ridged fbm 动画 shader。它用噪声纹理作为基础随机源，先通过 ridged fbm 计算局部旋转强度，再结合极角把坐标空间扭成旋涡状；随后在扭曲坐标中再次采样 ridged fbm，并用径向权重、正弦波带和 reciprocal 调色生成明亮的蓝色液态光纹。

在学习地图里，它是“坐标域比颜色更重要”的代表案例。画面看起来像复杂流体，其实关键不是粒子或流体模拟，而是两阶段噪声：第一次改坐标，第二次取颜色。

## 教学拆解

建议按六步读：

1. 先读 `noise`。确认它来自外部噪声纹理，效果和资源强绑定。
2. 再读 `fbm`。重点是 `abs` 造成 ridged/turbulent 结构。
3. 再读第一次 `rb = fbm(...)`。它不是颜色，而是坐标旋转控制图。
4. 再读 `atan(p.y,p.x)`。理解全局极角旋转怎样带来旋涡感。
5. 再读第二次 `rz = fbm(...)`。这是在扭曲后的域里采样出的最终纹理。
6. 最后读 `vec3(.04,0.07,0.45)/(.1-rz)`。这类 reciprocal 调色能制造高亮能量丝，但也最需要控制数值范围。

练习时可以先把 `p *= makem2(...)` 注释掉，观察普通 ridged fbm 的样子；再只保留 `atan` 或只保留 `rb*.2`，比较全局旋涡和局部扰动的差异；最后把 `.1-rz` 改成 `.2-rz` 或 `.05-rz`，体会高亮光带宽度的变化。

## 可复用技巧

- 先用一张低频噪声图改坐标，再采样另一层噪声，是液体/云雾/能量效果的通用套路。
- ridged fbm 适合做光带、裂纹、云隙和液体高光，比普通 fbm 更有脊线结构。
- `atan` 极角可以用极少代码给抽象纹理添加旋涡方向性。
- reciprocal 调色能快速产生发光丝，但要配合 tone map、clamp 或后处理控制爆亮。
- 保留原始坐标 `bp` 作为权重，可以在域扭曲后仍然按屏幕位置调节亮度。

## 局限

- 依赖噪声纹理，本地数据库和前端预览要保证 `iChannel0` 正确绑定。
- 它是抽象 watery/noise animation，不是具体水体、海面或流体求解。
- reciprocal 调色数值很激进，在不同色彩管线或 HDR 输出里需要重新校准。
- 许可为 CC BY-NC-SA 3.0 Unported，商用或再发布需要按许可处理。

## 二次复查记录

这个条目应放在“domain warping / 域变形”章节的早期。它最清楚地展示了两阶段噪声：第一次 fbm 不是拿来上色，而是产生局部旋转量；坐标被旋转后，第二次 fbm 才决定最终亮暗。很多液态、能量、魔法、云雾效果都可以从这个结构开始。

`atan(p.y,p.x)` 的加入让它不只是随机流动，而是带有全局旋涡方向。`rb*.2` 提供局部扰动，极角提供整体组织，两者叠加后画面才既有中心性又不死板。教学时可以让读者分别关闭这两项，对比“无旋涡、只有局部扰动”和“只有极角旋转”的差异。

它的调色也很典型：`vec3(.04,.07,.45)/(.1-rz)` 用接近奇异值的倒数制造高亮蓝白细丝。手册里要把它和 `Light Circles` 的倒数光环联系起来：一个是在圆边距离上制造发光峰，一个是在噪声强度上制造能量丝。不同输入，同一种“靠近零就爆亮”的视觉逻辑。

## 质量审计记录

审计结论：这是 CC BY-NC-SA 3.0 的 domain-rotated ridged fbm 动画案例，应放在 natural.water-ocean / domain-warp watery energy texture 节点。它不是真实水体，而是用两阶段噪声和倒数调色制造液态、云雾、能量丝的视觉。

教学拆解应强调“第一次噪声改坐标，第二次噪声上色”：`fbm()` 使用 `abs((noise-.5)*2.)` 得到 ridged/turbulent 结构；第一次 `rb=fbm(...)` 只作为旋转量，和 `atan(p.y,p.x)` 共同构造全局旋涡加局部扰动；坐标被旋转后，第二次 `rz=fbm(...)` 才决定亮暗和纹理。最后 `vec3(.04,.07,.45)/(.1-rz)` 在接近阈值处爆亮，形成蓝白细丝。

质量边界：依赖外部噪声纹理，reciprocal 调色在不同色彩管线下需要重新校准。手册中应把它作为 domain warping 早期案例，而不是海面/流体模拟。
