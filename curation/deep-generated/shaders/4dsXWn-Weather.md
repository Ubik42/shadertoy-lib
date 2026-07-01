# Weather

```yaml
id: 4dsXWn
name: Weather
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/4dsXWn
local_folder: assets/love-top-1000/000204-4dsXWn-Weather
render_sample: artifacts/render-samples/4dsXWn-Weather.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa_3
```

## 视觉判断

截图是阴云密布的海面天气场景：上方大面积灰蓝云层，远处有暖色日光和海面反射，近处海水偏暗并带细小波纹。画面看起来像暴雨前后的海上航行，有雾化、雨线、闪电和镜头 flare 的条件逻辑。

## 代码理解

这是单 pass 天气系统，声明了 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。作者没有做严格物理模拟，而是先用 `CameraPath` 生成移动相机，再根据射线方向决定渲染天空或海面。

天空部分 `GetSky` 会计算射线与云层底部/顶部的交点，在 `CLOUD_LOWER` 到 `CLOUD_UPPER` 之间固定走 55 步。每步通过 3D FBM 得到云密度，再用沿太阳方向的二次采样 `GetLighting` 估计云的受光。海面部分 `SeaFBM` 用多层正弦和噪声生成浪高，`SeaNormal` 按距离调整采样尺度，`GetSea` 用反射方向再次调用 `GetSky`，所以海面反射会带出真实的天空和云层颜色。

天气强度由 `cloudy` 控制，云多时会出现 lightning/flash 和雨线；晴一点时会出现更强的太阳 glare。最后用距离雾、雨线混合、gamma 和 vignette 做整体气氛。

## 重写简介

一个快速海上天气 shader。它用固定步数穿过云层体积生成大片云和太阳散射，用多层波函数生成海面法线，再把天空采样作为海面反射；云量参数同时驱动雨、闪电、远雾和镜头光斑，形成从阴雨到透光海面的动态天气。

## 可复用技巧

- 云层可用上下高度平面限定，然后固定步数采样，远处步长大也能保持可接受效果。
- 海面反射天空时直接复用 `GetSky`，比手写天空反射颜色更统一。
- 同一个天气参数可以同步控制云密度、雨线、闪电和太阳 flare，让场景状态一致。

## 局限

- 许可证是 CC BY-NC-SA 3.0，不能当作自由商用素材。
- 云层采样方式不能真正穿入云内部视角，更适合从云下看大范围天气。
