# Malmousque

```yaml
id: fldSRB
name: Malmousque
author: XT95
source_url: https://www.shadertoy.com/view/fldSRB
local_folder: assets/love-top-1000/000154-fldSRB-Malmousque
render_sample: artifacts/render-samples/fldSRB-Malmousque.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是近景岩岸与海浪。左侧有被阳光打亮的岩壁和火焰感泡沫，右侧是低角度海面与暖色天空，画面整体有景深、暗角和轻微色差。

## 代码理解

这是四 pass 结构。Common 放 hash、fbm、三平面纹理、bump mapping、等距贴图和基础 SDF 工具。Buffer A 只计算天空：对大气球做 Rayleigh/Mie 光学深度积分，然后把天空以 equirect/cube 映射关系缓存成可采样贴图。

Buffer B 是主 raytracing pass。`terrain` 用球体、capsule 和平面 smooth union 建出岩岸，再叠加多层 triangle/noise 细节；`water` 是 y=0 附近的噪声波面。`calcPixel` 先 march 命中地形或水面，地形走三平面纹理、bump、AO、软阴影和湿润区域调色；水面走反射、折射、Beer 吸收和 Fresnel 混合，并额外用双 fbm 生成泡沫。

Buffer B 还做随机 aperture 的景深采样和 temporal accumulation。它把上一帧 `iChannel0` 与当前帧按 `taaFactor` 混合，且失焦区域累积更多，减少景深噪点。最终 Image pass 从 Buffer B 读取颜色，做轻微 chromatic aberration、vignette、色彩分级和 gamma。

## 重写简介

一个多 pass 海岸 raymarch shader：预计算物理感天空，在主 pass 中渲染岩石、水面、泡沫、反射折射和景深累积，最后用简单后处理把它调成暖色电影感海岸画面。

## 可复用技巧

- 天空可单独放入低频 Buffer，主 pass 只按方向采样，节省重复积分。
- 近表面才增加岩石和水波细节，可以避免远处 SDF 过慢。
- 水面可用同一命中点拆成反射、折射、Beer 吸收、Fresnel 和泡沫层。
- 景深噪声可以按失焦程度提高 temporal accumulation 权重。

## 局限

- 水面和岩石距离函数都不是严格 SDF，步进参数与场景尺度绑定。
- Buffer B 依赖前帧累积，单帧截图不会完全体现收敛质量。
- 材质纹理、天空缓存和后处理 pass 绑定较紧，拆成通用模块需要重新梳理通道约定。
