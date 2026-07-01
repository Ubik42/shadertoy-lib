# Base warp fBM

```yaml
id: tdG3Rd
name: Base warp fBM
author: trinketMage
source_url: https://www.shadertoy.com/view/tdG3Rd
local_folder: assets/love-top-1000/000401-tdG3Rd-Base_warp_fBM
render_sample: artifacts/render-samples/tdG3Rd-Base_warp_fBM.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是粉紫色的软噪声纹理，大块亮粉和暗紫互相扭曲，边界像液体或云雾。它是一个纯纹理/噪声基础样本，没有具象场景。

## 代码理解

单 Image pass。前半段是 rose 风格 colormap，把 0..1 标量映射为粉紫色。`noise` 是普通 value noise，`fbm` 用旋转矩阵 `mtx` 叠加多层噪声，其中第一层和最后一层随时间变化。

核心 `pattern(p)` 是 IQ warp fBM 的基本形式：`fbm(p + fbm(p + fbm(p)))`，也就是用 fbm 的结果继续偏移下一层 fbm 的采样坐标。最终 shade 直接进 colormap。

## 重写简介

一个 domain-warped fBM 基础纹理。它用嵌套 fbm 反复扭曲采样坐标，让普通 value noise 变成流动的粉紫云雾/液体纹理，并用自定义 colormap 映射成高饱和色块。

## 可复用技巧

- `fbm(p + fbm(p + fbm(p)))` 是生成柔软有机纹理的经典结构。
- 噪声坐标每层旋转能减少轴向网格感。
- 先输出标量 shade，再独立套 colormap，便于复用到不同主题。

## 局限

- 只生成 2D 纹理，不含几何、光照或材质法线。
- 配色强烈，作为数据库样本应归到“warp noise texture”，不要误判为具体物体。
- 代码来自教学/基础模板，价值在技巧而非成品场景。

