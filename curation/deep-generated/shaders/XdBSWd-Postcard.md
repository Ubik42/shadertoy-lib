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
