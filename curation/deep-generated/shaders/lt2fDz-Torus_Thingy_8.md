# Torus_Thingy_8

```yaml
id: lt2fDz
name: Torus_Thingy_8
author: balkhan
source_url: https://www.shadertoy.com/view/lt2fDz
local_folder: assets/love-top-1000/000191-lt2fDz-Torus_Thingy_8
render_sample: artifacts/render-samples/lt2fDz-Torus_Thingy_8.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一组从左侧橙黄高亮过渡到右侧青绿色的扭曲环状轨迹。画面像在贴近观察一个发光 torus/knot 的内部，明亮边缘叠加拖影状线束，中心留出暗洞。

它不是干净实体 torus，而是把 torus 距离场和周期扰动做成能量通道，色彩由黑体/温度函数和累积亮度控制。

## 代码理解

单 Image pass，无外部资源。`scene` 先旋转三维点，再用 `vec2 q = vec2(length(p.xy)-6., p.z)` 得到 torus 截面坐标；随后对 `q` 做多次旋转和 `fract` 周期扰动，得到扭曲的 knot/stripe 距离。`march` 沿相机射线推进并累积命中信息。

`blackbody` 函数把温度映射到暖色发光，`camera` 构造视线，最终颜色由 march 过程中的距离接近程度和 `ret_col` 累积出来。代码规模不大，但通过旋转截面坐标制造了复杂曲线感。

## 重写简介

一个 raymarched 发光 torus/knot 小品。它从标准 torus 截面距离出发，通过时间旋转和周期坐标扰动制造多条缠绕亮带，再用黑体色函数给近距离区域上色。

## 可复用技巧

- `vec2(length(p.xy)-R, p.z)` 是 torus 类 SDF 的核心截面变换。
- 对截面坐标做旋转和 `fract`，可以把普通环面变成缠绕线束。
- 黑体色函数适合给能量、火焰、热金属类距离场做自然暖色。
- 近距离累积比硬命中更适合表现 glow/volumetric trail。

## 局限

- 几何语义不清，参数调节更像探索式试错。
- 过曝区域较大，换背景或分辨率时需要重新调曝光。
- 单 pass 没有后处理 bloom，亮边主要靠内部累积模拟。
