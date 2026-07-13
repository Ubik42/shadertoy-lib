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

## 简介

一个 Gardner textured ellipsoid/hypertexture 演示 shader。它用解析椭球相交得到交点、法线和厚度，再用视角相关轮廓透明度、内部厚度和 fbm 噪声伪造体积云团，展示如何用简单椭球假装复杂半透明体。

## 视觉理解

当前截图是渐变天空中的一团柔软灰白椭球云状物。它看上去像一个低成本体积云/烟团，不是严格 raymarched 体积，而是用透明椭球伪装出来的 hypertexture。

## 代码理解与教学拆解

### 当前代码阅读

代码明确引用 Gardner 1985 的 textured ellipsoids 思路：先用 `intersect_ellipsoid` 求射线与椭球的交点、法线和穿透厚度 `l`。`draw_obj` 再取表面点 `P`、中点 `Pm`、法线 `N` 和视线方向，分别计算 silhouette 项 `As` 和 interior 项 `Ai`。

关键是透明度不是固定体密度，而由两个因素控制：一是 `nd = -dot(N,D)`，即轮廓处视线与表面法线夹角造成的 silhouette fade；二是穿透厚度和内部噪声 `ni` 造成的 interior opacity。二者组合后用 alpha 混合到天空背景。空格键可切换把 interior 和 silhouette 分开展示。

### 教学拆解建议

- 教学书中应归入“透明/半透明近似”而不是“真实体积渲染”。
- 可补一个对比小节：textured ellipsoid、shell rendering、raymarched volume 三者成本与可信度差异。
- 后续本地预览应验证空格键切换的 interior/silhouette 分离显示。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：半透明、次表面散射与有机材质、相机射线与解析几何求交。难度 3，定位：教程样本。

学习说明：

一个 Gardner textured ellipsoid/hypertexture 演示 shader。它用解析椭球相交得到交点、法线和厚度，再用视角相关轮廓透明度、内部厚度和 fbm 噪声伪造体积云团，展示如何用简单椭球假装复杂半透明体。

学习要点：
- 这条是 Gardner textured ellipsoid / 假体积 hypertexture 案例，不是 raymarched 真实体积云。
- 解析椭球相交一次得到表面点 `P`、法线 `N` 和穿透厚度 `l`，用厚度近似吸收深度。
- silhouette opacity 由 `dot(N,Eye)` 控制，视线擦过边缘时透明度柔化，避免硬椭球轮廓。
- interior opacity 由厚度和内部噪声控制，表面点与内部中点分开采噪声可分别控制边缘和内部云纹。
- 空格分离 interior/silhouette 的调试模式说明该 shader 更像算法演示器，而不是只追求最终画面。

练习方向：
- 第一阶段实现 ray/ellipsoid 解析相交，输出命中点、法线和穿透厚度三张调试图。核心是一次解析求交同时拿到 `P`、`N` 和 `l`，为假体积透明度提供变量。
- 第二阶段只用厚度 `l` 做透明度，再加入 silhouette `dot(N,Eye)` 衰减对比边缘质量。只看厚度时椭球边缘容易硬；加入视角相关轮廓项后更像云、烟或凝胶柔边。
- 第三阶段分别在表面点和椭球中点采 fBM，观察外轮廓噪声与内部纹理的区别。表面噪声适合破坏 silhouette，内部中点噪声适合制造云团内部明暗层。
- 第四阶段做键盘/开关分屏：只看 silhouette、只看 interior、看最终合成。分屏是理解算法的关键，因为最终云团很容易掩盖它由两个独立透明度项组成。
- 第五阶段把椭球换成不同长宽比、多个重叠椭球或 billboard 烟团，观察厚度近似什么时候仍然可信。它适合少量柔软半透明体，不适合复杂自遮挡。
- 第六阶段与真正 raymarched volume 对比，记录一次椭球求交假体积的成本和可信度边界。椭球法便宜、稳定、好控，但没有真实密度积分、多重散射或自阴影。
- 第七阶段把它迁移成烟团粒子、云团 impostor 和凝胶气泡三版，记录哪些视觉线索来自厚度、哪些来自 silhouette、哪些来自噪声纹理。
- 第八阶段保留 Gardner hypertexture 和 IQ 噪声片段的来源说明；学习重点是低成本半透明近似，不是完整体积渲染替代。

## 其他信息

### 可复用技巧

- 椭球交点的厚度 `l` 可直接近似体积吸收深度。
- 透明度在 silhouette 处按 `dot(N,Eye)` 衰减，能避免椭球边缘硬轮廓。
- 表面点和内部中点分别采噪声，可把外轮廓和内部云纹分开控制。
- 把 interior/silhouette 分屏展示是理解算法的好教学方式。

### 局限

- 源码包含 IQ 噪声片段，标注 CC BY-NC-SA 3.0。
- 这是假体积，不会产生真实多重散射或复杂遮挡。
- 当前截图只展示默认合成模式，未验证键盘切换模式。

### 二次复查记录

从教学角度看，textured ellipsoids 是“半透明材质近似”的非常清晰样本。它的目标不是做一个真正的体积云 raymarch，而是复现 Gardner textured ellipsoids 的思路：用解析椭球交点拿到射线穿过对象的厚度，再用厚度、轮廓角度和噪声组合出类似云团、烟雾或凝胶的透明体。

`intersect_ellipsoid` 的价值在于它一次返回了三个教学变量：表面命中点 `P`、表面法线 `N`、穿透厚度 `l`。真实体积渲染通常需要沿射线多次采样并积分密度；这里直接把 `l` 当成“在物体内部走了多长”，用它估计吸收。这样虽然物理不完整，但实现短、稳定、容易解释。

材质拆分也很适合教学。`As = pow(ks * nd, ps)` 处理 silhouette：视线越贴着表面，轮廓越像云边一样显现。`Ai = 1 - pow(.7, pi * l)` 处理 interior：射线穿得越厚，内部越不透明。作者还分别在表面点和椭球中点采 fbm，让外边缘噪声与内部纹理不是同一层东西。空格键的分屏/切换模式也说明这不是只追求最终画面，而是一个算法说明型 shader。

这条最适合教“便宜的假体积如何成立”。它的独特点不是效果最炫，而是把半透明对象拆成 silhouette opacity、interior opacity、noise perturbation 三个可调旋钮。学习者理解后，可以把椭球换成胶囊、云朵 impostor、烟团粒子或 stylized VFX billboard。

### 质量审计记录

审计结论：这篇应归入 textured ellipsoid / fake hypertexture / cheap translucent volume。它没有沿射线积分体积密度，而是用一次解析椭球求交得到命中点、法线和穿透厚度，再用轮廓项与内部项伪造云团透明度。

教学手册中建议围绕三个变量讲：`intersect_ellipsoid` 返回表面点 `P`、法线 `N` 和厚度 `l`；`As = pow(ks*nd, ps)` 让 silhouette 随 `dot(N,Eye)` 淡入，避免硬椭球边；`Ai = 1-pow(.7, pi*l)` 用厚度近似内部吸收，表面点和中点的 fbm 再分别扰动轮廓与内部。空格键分解显示 interior/silhouette，是非常适合课堂演示的设计。

质量边界：源码引用 Gardner 1985 思路，并包含 IQ 噪声片段的 CC BY-NC-SA 3.0 声明。它适合做云团 impostor、烟团粒子或半透明 VFX 的低成本近似；不能替代真实体积多重散射、遮挡和自阴影。
