# Math Zoo - Alien Orb

```yaml
id: tlcXWX
name: Math Zoo - Alien Orb
author: BigWIngs
source_url: https://www.shadertoy.com/view/tlcXWX
local_folder: assets/love-top-1000/000133-tlcXWX-Math_Zoo_-_Alien_Orb
thumbnail: assets/love-top-1000/000133-tlcXWX-Math_Zoo_-_Alien_Orb/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_alien_orb_cc_by_nc_sa
draft_source: curation/generated/shaders/tlcXWX-Math_Zoo_-_Alien_Orb.md
```

## 视觉判断

画面中心是一个黑白花纹的镂空球体，内部有红色发光核心，周围有径向光束和地面闪点。它像“外星生物/机械球”的数学雕塑展示，重点是 gyroid 结构、次表面红光和体积星芒。

原始标签包括：sss, volumetric, gyroid, artofcode, mathzoo。源码注释来自 Martijn Steinrucken / BigWings / The Art of Code，写明 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported License，并用故事化文字描述这个 alien plasma tumbler。

## 代码理解

这是单 Image pass，无外部输入。`Gyroid(p)` 是核心形体函数：对缩放后的 `p` 做旋转，然后用 `abs(dot(sin(p2), cos(p2.zxy)))` 生成周期性 gyroid 花纹。`GetDist(p)` 把薄球壳 `abs(length(p)-1.)-.03` 与 gyroid 通过 `smin()` 组合，并把地面平面加入同一距离场；球体运动方向后方还会用 wake 参数改变地面 gyroid 痕迹。

`RayMarch(ro, rd)` 返回两个值：射线距离 `dO` 和过程中遇到的最小距离 `dM`，后者用于阴影、发光和近似体积效果。相机从 `ro = vec3(0,1,-1)*2` 出发，随鼠标和时间绕中心旋转，`AA=2` 做 2x2 supersampling。

着色在 `mainImage()` 内完成。表面命中后用中心点光源、`GetNormal()`、阴影和 falloff 生成黑白结构；地面命中时叠加 `GlitterLayer()` 多尺度闪点。即使没有命中，中心 gyroid 光、`RayPlane()` 近似的 volumetric starburst，以及前侧的 SSS 红色 vein 都会继续累积，最终经 vignette 和 tone mapping 输出。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

一个高质量 gyroid 形体展示样本。它把薄壳球、gyroid 花纹、中心点光、地面闪点、近似体积星芒和红色 SSS 结合在一个单 pass 中，适合学习“数学形体如何包装成强视觉对象”。

## 可复用技巧

- Gyroid 可作为距离扰动，也可作为发光/星芒/vein mask 多处复用。
- Raymarch 过程中保留最小距离，能为阴影、体积近似和发光边缘提供额外信息。
- 地面闪点用多层 hash cell 和时间相位即可获得动态 glitter。
- 中心点光配合前侧 SSS mask，可以让镂空球体拥有内部生命感。

## 局限

- `MAX_STEPS=300` 且 `AA=2`，视觉质量高但成本偏重。
- 体积光和 SSS 是视觉近似，不是真实体积散射或材质传输。
- 源码为 CC BY-NC-SA 3.0，复用或改写时需要保留授权约束。

## 后续复查重点

- 与 gyroid、SSS、volumetric starburst 和 Art of Code 条目建立交叉引用。
- 前端主题补充 `gyroid`, `sss-approx`, `volumetric-starburst`, `cc-by-nc-sa`。
- 后续可对比同作者 Math Zoo 系列，整理 gyroid 的不同视觉用法。

## 二次复查记录

### 学习定位

这个案例适合放在“数学形体如何变成主视觉对象”的章节。它不是单纯展示 gyroid 公式，而是把 gyroid 同时用作壳体纹理、距离扰动、内部发光 mask 和星芒组织方式，让一个抽象数学表面获得接近生物/晶体装置的完整观感。

### 源码确认

源码中 `AA=2`、`MAX_STEPS=300`，说明作者优先保证镂空细节和星芒稳定性。`GetDist` 把薄壳球与 `Gyroid` 组合，`RayMarch` 不只返回命中距离，也保留沿途最小距离，用来支持近似体积光、边缘 glow 和遮挡感。`GlitterLayer` 通过地面 hash cell 生成动态闪点，中心红光与前侧 mask 构成近似 SSS，而不是物理材质传输。

### 和相邻案例的区别

它与普通 fractal/gyroid 例子的区别在于“包装层”更完整：地面、星芒、内部红芯、薄壳厚度和前后景深关系都服务于同一个球体主体。和真实透明材质案例相比，它没有折射路径追踪，视觉说服力主要来自 mask、glow、SSS 近似和构图。

### 学习建议

学习时先把发光、地面和 glitter 注释掉，只看 `GetDist` 中薄壳和 gyroid 的关系；然后恢复 `RayMarch` 的最小距离输出，观察它如何驱动 glow；最后再加回地面和中心红光。复用时优先迁移“同一个数学场多用途复用”的思路，授权上按 CC BY-NC-SA 3.0 处理。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/tlcXWX-Math_Zoo_-_Alien_Orb.md`
- Local folder: `assets/love-top-1000/000133-tlcXWX-Math_Zoo_-_Alien_Orb`
- Thumbnail: `assets/love-top-1000/000133-tlcXWX-Math_Zoo_-_Alien_Orb/thumbnail.jpg`

## 质量审计记录

审计结论：这是 gyroid 薄壳、内部红光、近似 SSS、星芒和地面 glitter 共同包装出的数学主视觉案例，源码标注 CC BY-NC-SA 3.0。它应放在 geometry.space-repetition-folding / gyroid hero object 节点，并与 material.transparency-sss 交叉引用。

教学拆解应强调同一个数学场的多用途复用：`Gyroid` 不只定义镂空壳体，还参与发光、vein mask 和星芒组织；`GetDist` 把薄球壳、gyroid 与地面合并；`RayMarch` 返回沿途最小距离，为 glow、阴影和体积近似提供信号；中心红芯、前侧 SSS mask、地面 `GlitterLayer` 和 vignette 把抽象公式包装成有生命感的外星球体。

质量边界：SSS 和体积光都是视觉近似，不是真实材质传输；`MAX_STEPS=300` 与 AA 成本较高。手册中应先展示裸 gyroid 壳，再逐步加 glow、红芯、glitter 和后期。
