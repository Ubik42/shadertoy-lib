# Noise animation - Electric

```yaml
id: ldlXRS
name: Noise animation - Electric
author: nimitz
source_url: https://www.shadertoy.com/view/ldlXRS
local_folder: assets/love-top-1000/000466-ldlXRS-Noise_animation_-_Electric
render_sample: artifacts/render-samples/ldlXRS-Noise_animation_-_Electric.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是紫色电场云，黑暗背景里分布着发亮的裂纹网络，中心有一圈明亮的圆形电弧。视觉上像等离子、电磁场、魔法阵或能量屏障。

它不是物理电流模拟，而是把噪声场扭曲后再用环形函数强调亮边。

## 代码理解

单 Image pass，输入一张噪声纹理。`fbm` 用纹理噪声做 ridged/turbulent 累加。`dualfbm` 先用两个随时间相反移动的 fbm 结果作为二维偏移，扭曲原始坐标，再对扭曲后的坐标再做 fbm。

`circ` 对半径取 `log(sqrt(r))` 后做周期环形函数。主函数先计算 `rz = dualfbm(p)`，再把坐标按时间指数缩放，使用 `pow(abs(0.1 - circ(p)), .9)` 把噪声压成环形电弧。最终颜色是紫色基色除以 `rz`，距离场越接近亮线越爆亮。

## 重写简介

一个二维电场噪声动画。它用双重 fbm 做 domain warp，让噪声纹理形成流动裂纹，再用对数半径环函数制造向中心收缩/扩散的电弧，最终通过高对比紫色倒数调色得到发亮的电网效果。

## 可复用技巧

- 双 fbm 位移是生成电流、云纹、能量场的高性价比方法。
- 对半径取 log 再周期化，可以做无限靠近中心的环形重复。
- 用 `color / field` 的倒数式调色能快速制造亮裂缝。

## 局限

- 依赖噪声纹理输入，不是纯程序无纹理版本。
- 没有真实几何或光照，适合屏幕特效和背景。
- 高对比亮线容易在低分辨率下闪烁。

