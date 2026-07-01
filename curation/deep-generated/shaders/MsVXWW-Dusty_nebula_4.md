# Dusty nebula 4

```yaml
id: MsVXWW
name: Dusty nebula 4
author: Duke
source_url: https://www.shadertoy.com/view/MsVXWW
local_folder: assets/love-top-1000/000265-MsVXWW-Dusty_nebula_4
render_sample: artifacts/render-samples/MsVXWW-Dusty_nebula_4.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一团橙黄色星云，中心亮得接近恒星爆发，周围有红褐色尘埃云和黑色裂隙状丝状结构，背景散布细小星点。整体像天文照片中的发光气体云，而不是普通烟雾。

## 代码理解

`SpiralNoiseC` 是主要噪声来源：它反复叠加旋转后的 sin/cos 波，并用 `abs` 做 ridged look，能产生丝状、螺旋状的尘埃纹理。`NebulaNoise` 把中尺度 spiral noise、大尺度扰动和 3D spiral noise 组合成密度场，`map` 返回当前点的云体密度。

主函数先用 `RaySphereIntersect` 限定星云体积，再沿射线做体积采样。`computeColor` 根据密度和半径混合中心高亮色与边缘暗尘埃色，背景星点和 filmic tonemap 负责宇宙环境与曝光控制。键盘 1/2/3 还能改变缩放距离。

## 重写简介

一个体积星云 shader。它用多层 spiral noise 和 ridged noise 生成尘埃丝状密度场，在球形体积内沿射线积分发光和吸收，并用橙红色调、中心高亮、黑色裂隙和星空背景模拟天文照片里的 dusty nebula。

## 可复用技巧

- 星云丝状结构可以由旋转 sin/cos 噪声叠加得到，不一定要昂贵 hash noise。
- 用球体相交限制体积采样范围，能减少无效步进。
- 密度和半径共同决定颜色，可以形成中心亮、边缘暗的宇宙云团。
- 背景星点很小，但能显著增强尺度感。

## 局限

- 源码标注 CC BY-NC-SA 3.0，后续公开使用需要遵守非商业/相同方式共享。
- 它是艺术化星云，不是物理天体模拟。
- 体积步进和高亮 tonemap 参数强相关，换色调容易过曝或变灰。

