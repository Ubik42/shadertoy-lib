# Postcard

```yaml
id: XdBSWd
name: Postcard
author: nimitz
source_url: https://www.shadertoy.com/view/XdBSWd
local_folder: assets/love-top-1000/000152-XdBSWd-Postcard
render_sample: artifacts/render-samples/XdBSWd-Postcard.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa
```

## 视觉判断

截图是日落湖景明信片：左侧低太阳照亮云层，远处山脉剪影，水面反射橙粉色天空，边缘有暗角。

## 代码理解

单 Image pass，依赖一张噪声纹理。代码实现了 IQ dynamic clouds 的 2D 云层思路，并加上 raymarched mountains 与 normal mapped water。`terrain` 用多层噪声和 sin 生成山脉高度，`tmarch` 从远处开始 march 高度场，同时记录最小高度误差用于 cheap AA。

`clouds(ro, rd, wtr)` 是天空主体。它先根据太阳方向做基础天空色和 sun glare，再与云层平面 y=90 相交。云密度来自 `fbm(bpos.xz*cls, dist)`，而 fbm 会根据距离改变采样尺度，让云不显得完全平面。函数还沿光方向采几次云密度，用 `tot` 近似云的遮挡/散射，再根据到太阳的距离给云边上暖色。

主函数先算水平水面交点，如果击中水面，就用 `bump` 通过噪声扰动法线并反射视线，再调用 `clouds` 得到水面反射色。之后用原始视线 march 山脉，若山体在水面前方则用高度场法线着色，并通过 `rz.y/(px*rz.z)` 做抗锯齿混合。最后做水边平滑、gamma、绿色衰减和暗角。

## 重写简介

一个动态云层明信片风景。它把 2D 云平面、噪声水面反射和 raymarched 山脉组合起来，用太阳散射与雾化调色生成日落湖景。

## 可复用技巧

- 对云层平面根据距离调整 fbm 频率，可以减少“贴在平面上”的感觉。
- 水面只需平面交点和 normal bump，再反射天空即可得到有效湖面。
- 高度场 march 记录最小误差，可用于边缘 cheap AA。
- 山体雾化和云层暖边共同服务日落氛围。

## 局限

- 云是 2D 平面密度，不是真实体积云。
- 水面反射没有遮挡/折射，只反射扰动后的天空。
- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，复用需遵守授权限制。

## 二次复查记录

这篇适合放在“风景合成：云、山、水、太阳”的综合入门案例。它不是体积云大工程，而是把 2D 云平面、raymarched 高度场山脉和平面水面反射拼成一个可读的日落湖景。学习价值在于层次组织：远处天空和云先定义氛围，中景山脉提供轮廓，前景水面用扰动法线反射天空完成构图闭环。

`clouds(ro, rd, wtr)` 是最重要的模块。它先根据太阳方向给天空和 glare 打底，再和 y=90 云平面相交，用距离相关的 fbm 计算密度，并沿光方向额外采几次近似云的遮挡和暖边。虽然不是体积云，但它足够说明云层的三个关键量：密度、光照方向、太阳附近的暖色散射。

山和水分别是低成本补强。`tmarch` 对高度场只走 15 步，并记录最小误差做 cheap AA；水面只是平面交点加 `bump` 法线扰动，然后反射 `clouds`。这篇适合教学“风景可信度来自多层近似的配合”，而不是每一层都做完整物理。

## 后续复查重点

- 拆成天空云层、山脉高度场、水面反射三张中间图。
- 和真正体积云、真实水体案例对比，说明 2D 云平面和水面平面反射的限制。
- 在自然场景章节中作为 Seascape/Malmousque 之前的“组合式风景”过渡案例。

## 质量审计记录

审计结论：这是 2D 云平面、raymarched 山脉和平面水反射组成的风景合成案例，源码标注 CC BY-NC-SA 3.0。它适合作为自然场景章节的过渡样本，讲多层低成本近似如何共同形成完整日落湖景。

教学拆解应分三层：`clouds` 用云平面密度、太阳 glare 和沿光方向采样近似暖边；`tmarch` 用少量步数渲染山脉高度场并记录误差做 cheap AA；水面只做平面交点、bump 法线和天空反射。三层合成后再用雾、gamma 和暗角统一画面。

质量边界：云不是体积云，水没有真实遮挡/折射，外观依赖噪声纹理。手册中应把它放在 Seascape/Malmousque 前面，作为组合式风景入门。
