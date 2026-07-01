# prism liquid

```yaml
id: WtSBzh
name: prism liquid
author: louis_C
source_url: https://www.shadertoy.com/view/WtSBzh
local_folder: assets/love-top-1000/000241-WtSBzh-prism_liquid
render_sample: artifacts/render-samples/WtSBzh-prism_liquid.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是青绿色背景上的透明棱镜和液滴：中心有白色三棱锥/棱镜，周围漂浮着玻璃状液体团块，景深明显，边缘有折射和轻微彩色噪声。它像一个实验性的液态玻璃小品。

## 代码理解

Buffer A 是主渲染。`map(p)` 先用 `moda` 对 xz 做角向重复，生成棱镜/中心形体，再用 18 组随机胶囊和球体通过 `smin` 融合出漂浮液滴。`vt` 和 `t2` 这类全局值记录液体距离/纹理状态，后续用于透明度和折射。

主循环先与包围球相交，只在球内最多 marching 48 步。命中表面后根据当前在内侧还是外侧翻转 `side`，用法线和 `refract(r,n,1.+0.1*side)` 改变射线方向，模拟穿过透明液体/棱镜的多次折射。最终把反射天空、折射背景、overlay 混合和屏幕噪声合成。Sound pass 还用相似噪声函数生成同步的实验声音。

## 重写简介

一个透明棱镜与液滴的 raymarch 小品。它用角向重复、球/胶囊 smooth min 生成液态玻璃形体，再在命中时翻转内外侧并折射射线，配合天空反射、景深感和声音 pass，形成柔和的 prism liquid 画面。

## 可复用技巧

- 透明体 raymarch 可用 `side` 跟踪内外，命中后翻转并继续折射射线。
- `moda` 角向重复适合快速生成棱镜/放射结构。
- 多个随机胶囊和球用 `smin` 融合，是做液滴团块的轻量办法。
- 视觉噪声函数和 sound pass 共用节奏，能让小品更统一。

## 局限

- 代码变量名很短且实验性强，维护成本较高。
- 折射是艺术近似，不是精确多介质光线追踪。
- 未在源码中看到明确许可声明。
