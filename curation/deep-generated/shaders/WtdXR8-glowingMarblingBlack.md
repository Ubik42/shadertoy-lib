# glowingMarblingBlack

```yaml
id: WtdXR8
name: glowingMarblingBlack
author: nasana
source_url: https://www.shadertoy.com/view/WtdXR8
local_folder: assets/love-top-1000/000187-WtdXR8-glowingMarblingBlack
render_sample: artifacts/render-samples/WtdXR8-glowingMarblingBlack.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是高对比黑白流动纹理，黑色基底上有数条亮白色流线和椭圆涡旋，边缘带柔和灰阶过渡。它像黑色大理石、液态金属或油膜的极简版本。

画面没有真实光照或几何体，完全靠片元坐标迭代扰动形成 marbling。

## 代码理解

单 Image pass，源码只有 13 行。`mainImage` 将像素坐标归一化后，在 `for(float i=1.0; i<10.0; i++)` 中反复用三角函数和时间扰动坐标/颜色。最终颜色来自迭代后的标量对比，形成黑白流线。

这是典型短代码 shader：没有显式 noise 函数，但重复的 `sin/cos` 坐标反馈等价于廉价的 domain warp。

## 重写简介

一个极短的黑白 marbling 片元 shader。它用几轮正弦/余弦坐标扰动制造流动纹理，再以高对比灰阶输出发光大理石般的黑白涡线。

## 可复用技巧

- 短代码 marbling 可以不用噪声表，直接用三角函数反馈坐标。
- 高对比黑白输出适合先验证流线结构，再替换彩色调色。
- 用少量循环迭代能在低代码量下制造复杂感。
- 这种条目适合作为“trig warp 最小模板”收进知识库。

## 局限

- 结构控制弱，难以指定具体裂纹或流向。
- 没有抗锯齿和频率控制，细线在缩放时可能闪烁。
- 代码过短，教学时需要额外解释每个扰动项的视觉作用。

## 二次复查记录

这条应作为“极短 trig warp 纹理”小节。源码只有一个循环：每轮用当前 `uv.y` 推动 `uv.x`，再用更新后的 `uv.x` 推动 `uv.y`，幅度按 `0.6/i` 递减。它没有显式 hash/noise/fbm，但这种坐标反馈会形成类似低成本 domain warping 的流线。

最终颜色是 `0.1 / abs(sin(iTime - uv.y - uv.x))`，也就是把扰动后的坐标和时间送进一个高对比正弦分母。分母接近 0 的地方会形成亮白线，其余区域保持黑灰，因此画面看起来像黑色大理石上的发光裂纹或油膜流线。

教学时应把它定位成“13 行快速质感草图”，不是可控材质系统。它特别适合说明：如果目标只是寻找有机流动感，三角函数反馈也能代替完整噪声管线；但如果需要可控尺度、抗锯齿、裂纹层级或物理材质，就要升级到 Voronoi/FBM 等结构。

## 后续复查重点

- 标签建议：trig warp、短代码、黑白 marbling、坐标反馈、高对比发光线。
- 可与 `Warping - procedural 4` 对比：本条极短但不可控，IQ warping 更系统。
- 后续练习可让读者给亮线加 `smoothstep` 限幅，观察抗锯齿和曝光变化。

## 质量审计记录

审计结论：这篇应归入 minimal trig-feedback marbling / codegolf texture sketch / high-contrast line field。它的价值是展示极少代码如何制造有机流线，而不是提供可控材质管线。

教学手册中建议逐行拆：循环中 `uv.x` 由当前 `uv.y` 的 cos 推动，随后 `uv.y` 又由更新后的 `uv.x` 推动，幅度 `0.6/i` 递减，形成廉价 domain feedback。最终 `vec3(0.1)/abs(sin(iTime-uv.y-uv.x))` 用接近零的正弦分母产生高亮细线。和 FBM warping 相比，这种写法极短、直觉强，但没有频率分层、边界抗锯齿或局部可控性。

质量边界：源码未见明确许可证，也无外部资源。学习书中适合把它作为“草图级 trig warp”练习，并建议读者加曝光 clamp、`smoothstep` 和调色分离后再用于稳定素材。
