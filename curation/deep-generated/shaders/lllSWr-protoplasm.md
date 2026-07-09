# protoplasm

```yaml
id: lllSWr
name: protoplasm
author: FabriceNeyret2
source_url: https://www.shadertoy.com/view/lllSWr
local_folder: assets/love-top-1000/000161-lllSWr-protoplasm
render_sample: artifacts/render-samples/lllSWr-protoplasm.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa
```

## 视觉判断

截图是绿色背景上的半透明白色原生质团，外轮廓像很多层线圈或薄膜包裹成椭球。中心更亮更密，边缘由多条扰动等值线组成。

## 代码理解

单 Image pass，基于 raymarch 和透明累积。噪声部分复用了 IQ 的 3D value noise/fbm，并扩展出 `sfbm` 与 `sfbm3`，后者用三个偏移噪声组成三维位移向量。

主函数把像素构造成简短 ray：`p=vec4(w,0,1)/iResolution.yyxy-.5`，`d=p`，再把起点 `p.z += 10.`。循环变量 `i` 从 1 递减到 0，既作为 march 进度，也参与颜色混合权重。

每一步先用 `floor(p/vec4(8,8,1,1)+3.5)` 生成分块旋转参数 `u`，再对局部点 `t` 进行 xy/xz 旋转。随后用 `sfbm3(t.xyz/2.+vec3(.5*T,0,0))` 大幅扭曲空间，扭曲强度随 `cos(T/16.)` 缓慢变化。

几何距离不是普通实体，而是壳层：`x = abs(mod(length(t.xyz),1.)-.5)` 生成一系列同心球壳，`x1=length(t.xyz)-7.` 作为外部裁剪，`x=max(x,x1)`。当 `x<.01` 时视为命中薄壳，颜色 `c=5.*texture(iChannel0,t.xy).rrrr` 参与前向 alpha 累积：`f += (1.-f)*.2*mix(bg,c,i*i)`。

## 重写简介

一个透明壳层原生质 shader。它把同心球壳用 3D 噪声大幅扭曲，再沿 ray 做多次半透明累积，形成像细胞膜或黏液团的多层白色结构。

## 可复用技巧

- `abs(mod(length(p),period)-period/2)` 是生成同心薄壳的紧凑写法。
- 三路 fbm 位移能把规则球壳变成有机膜状结构。
- 前向 alpha 累积 `f += (1-f)*density` 适合做半透明体，而不必求精确表面法线。

## 局限

- 授权继承了 CC BY-NC-SA 噪声来源约束，复用要留意许可证。
- 画面主要依赖纹理和透明累积，没有真实散射或光照。

## 二次复查记录

这条应放进“透明体积壳层：同心膜、噪声位移与前向 alpha 累积”章节。它的几何不是实体表面，而是一组薄壳：`abs(mod(length(t.xyz),1.)-.5)` 生成周期同心球壳，`length(t.xyz)-7.` 做外部裁剪，两者合并后只有壳层附近参与颜色累积。

有机感来自强烈的空间扭曲。每步先用 `floor(p/vec4(8,8,1,1)+3.5)` 得到分块旋转参数，再对局部点做 xy/xz 旋转，最后用 `sfbm3` 的三路 fbm 位移大幅扰动坐标，强度随 `cos(T/16.)` 缓慢变化。规则球壳因此变成像细胞膜、黏液或原生质一样的层状结构。

渲染方式是前向透明累积：当薄壳距离小于阈值时，用 `texture(iChannel0,t.xy).rrrr` 取颜色，并执行 `f += (1.-f)*.2*mix(bg,c,i*i)`。它适合讲“无需法线的半透明体积质感”，但要明确没有相位函数、真实吸收或散射模型。

## 后续复查重点

- 标签建议：transparent shell、protoplasm、fbm displacement、alpha accumulation、concentric layers、CC BY-NC-SA。
- 手册中建议把同心壳公式与 `sfbm3` 空间位移分两步展示。
- 前端可标注“依赖 iChannel0 纹理”，用于解释本地预览差异。

## 质量审计记录

审计结论：这是基于 CC BY-NC-SA 3.0 噪声来源的半透明壳层体积案例。它适合放在透明/半透明材质章节，作为“没有明确表面法线也能做体积质感”的例子。

教学拆解应先展示 `abs(mod(length(p), period)-period/2)` 如何产生同心薄壳，再讲分块旋转和 `sfbm3` 三路噪声位移如何把规则壳层扭成原生质膜。颜色累积采用前向 alpha：命中薄壳附近后用纹理颜色参与 `f += (1-f)*density`。

质量边界：它没有真实相位函数、折射、吸收散射模型或表面 shading；视觉依赖 `iChannel0` 纹理和透明累积。手册中应把它放在 stylized translucent volume，而不是物理 SSS。
