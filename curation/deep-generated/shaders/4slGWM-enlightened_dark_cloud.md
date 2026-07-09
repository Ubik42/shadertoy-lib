# enlightened dark cloud

```yaml
id: 4slGWM
name: enlightened dark cloud
author: FabriceNeyret2
source_url: https://www.shadertoy.com/view/4slGWM
local_folder: assets/love-top-1000/000184-4slGWM-enlightened_dark_cloud
render_sample: artifacts/render-samples/4slGWM-enlightened_dark_cloud.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个诊断式云/半透明球体实验：上半部分是浅蓝天空和黑灰色云状体，下半部分能看到金黄色光照穿过薄层后的发光区域，中间有一条明确的水平参考线。画面不像完整天空场景，更像在比较两种薄层散射近似的可视化。

光源方向由鼠标控制；当前自动截图停在默认方向，所以重点是“薄层受光/背光时的透射估计”，不是云团运动或天气系统。

## 代码理解

单 Image pass。代码先引入 iq 的 hash/noise/fbm，再用 `perturb3` 对观察射线做噪声扰动，让解析球面呈现烟云边界。`intersectSphere` 与全局 `Rz` 记录射线在球体薄层中的有效路径长度；`computeNormal` 得到被扰动后的球面法线；`computeTransmittance` 根据 `NDotL`、`NDotO` 和 `LDotO` 计算光从薄层穿出的透射量。

核心对比在 `constantDensityTransmittance` 和 `linearDensityTransmittance`。默认开启 `LINEAR_DENSITY`，用 `DENS`、`H`、球半径和入射/观察夹角估算薄 skin 内的密度积分。`mainImage` 再把透射量乘以高能量 `sunColor`，用 alpha 与 `skyColor` 混合，并画出当前光源方向的小标记。

## 重写简介

一个解析薄层散射实验。它用噪声扰动的球体近似云/烟的表面，用闭式公式估计薄层内的光透射，再把结果混合到天空色中，用来观察不同光照方向下的半透明云层亮边与暗部。

## 可复用技巧

- 对教学型散射 shader，先用球体和解析法线建立可控模型，再增加噪声扰动。
- 用 `Rz` 保存射线在介质中的路径长度，可以把几何相交和体密度估计拆开。
- 屏幕分区比较不同公式时，要在文档中标注诊断线，避免误认为是画面错误。
- 鼠标控制光向的 shader 做批量截图时，应记录默认鼠标状态。

## 局限

- 作者原描述已说明没有处理曲率影响，物理上只是薄层近似。
- 本地截图展示的是默认光向下的诊断画面，不覆盖交互光照的完整变化。
- 代码没有真正 raymarch 体积云，复用时不能当作通用 volumetric cloud 模板。

## 二次复查记录

这条应归入“解析薄层透射实验”，而不是普通体积云。`computeNormal` 先沿视线方向给 camera position 加 `perturb3` 噪声扰动，再与半径 `rad=.3` 的球做解析求交；命中后用归一化命中点作为法线。噪声只是在几何入口处扰动云边界，不是沿 ray 的体积密度场。

全局 `Rz` 是关键：`intersectSphere` 在求交时估算射线穿过薄层的半路径长度，并在 `LINEAR_DENSITY` 下根据 skin 厚度 `H` 修正。`computeTransmittance` 再根据 `NDotL`、`NDotO`、`LDotO` 调用 constant 或 linear density 的闭式近似。屏幕 y=0.42 位置的灰线用于区分两种线性密度测试区域。

教学时要把这条作为“为了理解半透明云边缘亮边而构造的诊断模型”。它解释的是薄壳云在观察方向和光方向变化时透射量如何变化，不解决真实云的多重散射、自阴影或复杂体积结构。鼠标光向和屏幕诊断线都是学习界面的一部分。

## 后续复查重点

- 标签建议：薄层散射、解析球求交、transmittance、扰动边界、诊断分屏、鼠标光向。
- 可与真正 volumetric cloud raymarch 对比：本条闭式便宜但表达范围窄。
- 手册中应解释 `Rz` 的几何意义，否则公式看起来像魔法常数。

## 质量审计记录

审计结论：这篇应归入 analytic thin-shell transmittance / perturbed sphere cloud boundary / scattering diagnostic shader。它是半透明薄层公式实验，不是完整体积云 raymarch。

教学手册中建议从可控几何讲起：`computeNormal` 先把 camera position 沿视线加入 `perturb3` 噪声扰动，再与半径 `rad=.3` 的球做解析相交，命中点法线就是扰动后的薄壳法线；`intersectSphere` 同时更新全局 `Rz`，近似射线在薄 skin 中的半路径长度。`computeTransmittance` 再根据 `NDotL/NDotO/LDotO` 在 constant 与 linear density 两类公式间切换，屏幕水平线用于比较诊断区域。

质量边界：源码使用 Mikael Lemercier 与 Fabrice Neyret 的 2013 实验代码，并包含 iq noise 的 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 标注。它不处理真实曲率积分、多重散射、自阴影或体积密度 raymarch；鼠标光向和默认截图状态会显著影响观感。
