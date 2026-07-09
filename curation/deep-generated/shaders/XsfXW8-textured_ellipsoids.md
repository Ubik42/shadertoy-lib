# textured ellipsoids

```yaml
id: XsfXW8
name: textured ellipsoids
author: FabriceNeyret2
source_url: https://www.shadertoy.com/view/XsfXW8
local_folder: assets/love-top-1000/000239-XsfXW8-textured_ellipsoids
render_sample: artifacts/render-samples/XsfXW8-textured_ellipsoids.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

当前截图是渐变天空中的一团柔软灰白椭球云状物。它看上去像一个低成本体积云/烟团，不是严格 raymarched 体积，而是用透明椭球伪装出来的 hypertexture。

## 代码理解

代码明确引用 Gardner 1985 的 textured ellipsoids 思路：先用 `intersect_ellipsoid` 求射线与椭球的交点、法线和穿透厚度 `l`。`draw_obj` 再取表面点 `P`、中点 `Pm`、法线 `N` 和视线方向，分别计算 silhouette 项 `As` 和 interior 项 `Ai`。

关键是透明度不是固定体密度，而由两个因素控制：一是 `nd = -dot(N,D)`，即轮廓处视线与表面法线夹角造成的 silhouette fade；二是穿透厚度和内部噪声 `ni` 造成的 interior opacity。二者组合后用 alpha 混合到天空背景。空格键可切换把 interior 和 silhouette 分开展示。

## 重写简介

一个 Gardner textured ellipsoid/hypertexture 演示 shader。它用解析椭球相交得到交点、法线和厚度，再用视角相关轮廓透明度、内部厚度和 fbm 噪声伪造体积云团，展示如何用简单椭球假装复杂半透明体。

## 可复用技巧

- 椭球交点的厚度 `l` 可直接近似体积吸收深度。
- 透明度在 silhouette 处按 `dot(N,Eye)` 衰减，能避免椭球边缘硬轮廓。
- 表面点和内部中点分别采噪声，可把外轮廓和内部云纹分开控制。
- 把 interior/silhouette 分屏展示是理解算法的好教学方式。

## 局限

- 源码包含 IQ 噪声片段，标注 CC BY-NC-SA 3.0。
- 这是假体积，不会产生真实多重散射或复杂遮挡。
- 当前截图只展示默认合成模式，未验证键盘切换模式。

## 二次复查记录

从教学角度看，textured ellipsoids 是“半透明材质近似”的非常清晰样本。它的目标不是做一个真正的体积云 raymarch，而是复现 Gardner textured ellipsoids 的思路：用解析椭球交点拿到射线穿过对象的厚度，再用厚度、轮廓角度和噪声组合出类似云团、烟雾或凝胶的透明体。

`intersect_ellipsoid` 的价值在于它一次返回了三个教学变量：表面命中点 `P`、表面法线 `N`、穿透厚度 `l`。真实体积渲染通常需要沿射线多次采样并积分密度；这里直接把 `l` 当成“在物体内部走了多长”，用它估计吸收。这样虽然物理不完整，但实现短、稳定、容易解释。

材质拆分也很适合教学。`As = pow(ks * nd, ps)` 处理 silhouette：视线越贴着表面，轮廓越像云边一样显现。`Ai = 1 - pow(.7, pi * l)` 处理 interior：射线穿得越厚，内部越不透明。作者还分别在表面点和椭球中点采 fbm，让外边缘噪声与内部纹理不是同一层东西。空格键的分屏/切换模式也说明这不是只追求最终画面，而是一个算法说明型 shader。

这条最适合教“便宜的假体积如何成立”。它的独特点不是效果最炫，而是把半透明对象拆成 silhouette opacity、interior opacity、noise perturbation 三个可调旋钮。学习者理解后，可以把椭球换成胶囊、云朵 impostor、烟团粒子或 stylized VFX billboard。

## 后续复查重点

- 教学书中应归入“透明/半透明近似”而不是“真实体积渲染”。
- 可补一个对比小节：textured ellipsoid、shell rendering、raymarched volume 三者成本与可信度差异。
- 后续本地预览应验证空格键切换的 interior/silhouette 分离显示。

## 质量审计记录

审计结论：这篇应归入 textured ellipsoid / fake hypertexture / cheap translucent volume。它没有沿射线积分体积密度，而是用一次解析椭球求交得到命中点、法线和穿透厚度，再用轮廓项与内部项伪造云团透明度。

教学手册中建议围绕三个变量讲：`intersect_ellipsoid` 返回表面点 `P`、法线 `N` 和厚度 `l`；`As = pow(ks*nd, ps)` 让 silhouette 随 `dot(N,Eye)` 淡入，避免硬椭球边；`Ai = 1-pow(.7, pi*l)` 用厚度近似内部吸收，表面点和中点的 fbm 再分别扰动轮廓与内部。空格键分解显示 interior/silhouette，是非常适合课堂演示的设计。

质量边界：源码引用 Gardner 1985 思路，并包含 IQ 噪声片段的 CC BY-NC-SA 3.0 声明。它适合做云团 impostor、烟团粒子或半透明 VFX 的低成本近似；不能替代真实体积多重散射、遮挡和自阴影。
