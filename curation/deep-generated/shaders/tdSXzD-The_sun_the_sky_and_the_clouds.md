# The sun, the sky and the clouds

```yaml
id: tdSXzD
name: The sun, the sky and the clouds
author: stilltravelling
source_url: https://www.shadertoy.com/view/tdSXzD
local_folder: assets/love-top-1000/000229-tdSXzD-The_sun_the_sky_and_the_clouds
render_sample: artifacts/render-samples/tdSXzD-The_sun_the_sky_and_the_clouds.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是金黄色日落海天线。太阳低悬在云层中，水面有柔和倒影，天空从金橙过渡到浅灰蓝。整体更像可调太阳位置的天空实验，而不是有地形主体的场景。

## 代码理解

源码开头明确说是许多 shader 的 mash up，并列出 day/night sky、weather 等感谢来源。它把多套天空技术揉在一个 Image pass 里：`scatter`/`densities` 做球形大气和云密度积分，`getAtmosphericScattering` 是另一套基于屏幕空间的太阳/天空吸收模型，`aurora`、`stars` 和 `GetDrops` 分别处理夜间极光、星空和可选雨滴。

鼠标位置控制太阳。主函数根据视线是否看向地面决定是否反射/扰动方向，从而生成水面倒影。不同功能由宏和条件组合，白天时主要看到大气散射、云层和海面反射；夜晚或鼠标位置变化时会混入星空、极光等组件。

## 重写简介

一个天空现象混合实验 shader。它把大气散射、云层、太阳吸收、海面反射、星空、极光和雨滴效果放进同一套可鼠标调太阳位置的画面，用来探索一天中不同天空/云/水面光照状态。

## 可复用技巧

- 天空 shader 可以同时保留物理积分和屏幕空间近似，根据时段混合使用。
- 鼠标太阳位置能让天空颜色、云亮度和水面反射快速联动。
- 将星空、极光、雨滴做成可选模块，便于同一框架覆盖昼夜天气。
- 大量来源混合时，文档化出处比代码优雅更重要。

## 局限

- 源码中未看到统一明确许可声明，且作者说明它是多 shader mash up。
- 代码较杂，适合做效果集合参考，不适合作为单一干净架构模板。
- 分类时应标为 sky system / atmospheric scattering mashup / weather and reflection。
