# Echeveria II

```yaml
id: WtGXWm
name: Echeveria II
author: tdhooper
source_url: https://www.shadertoy.com/view/WtGXWm
local_folder: assets/love-top-1000/000206-WtGXWm-Echeveria_II
render_sample: artifacts/render-samples/WtGXWm-Echeveria_II.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一朵柔和的多肉植物/莲座花，叶片按螺旋排列向外铺开。主色是粉、青、淡蓝和浅绿，叶尖偏粉，叶面有细小斑点，背景是淡蓝色并叠了规则圆点纹理。整体不是照片式植物，而是用几何和材质手感做出的干净程序化插画。

## 代码理解

这个 shader 的核心是把叶片作为 SDF 单元，再用类似 phyllotaxis 的螺旋分布铺在半球上。`calcCellData` 根据球面角度把空间点映射到螺旋 cell，并在邻近 cell 中寻找最近叶片；`bloom` 会检查 3x3 邻域，让每个 raymarch 位置都能落到正确叶片。叶片本身在 `leaf` 中由楔形裁剪、球面切片和长度参数构成，所以看起来像弯曲、有厚度、有尖端的肉质叶。

材质上，`calcAlbedo` 用叶片 uv 做 Voronoi 斑点、叶尖粉色过渡和暗色边/脉络。光照包含环境光、Fresnel 和可选的 brute-force AO，AO 通过半球方向采样最近遮挡来压出叶片层叠的深度。背景的圆点图案则用屏幕空间 pattern 独立生成。

## 重写简介

一个程序化多肉莲座花。它把每片叶子建模为带尖端、厚度和弯曲感的 SDF，再按螺旋植被排列贴到半球表面，通过 Voronoi 叶面纹理、粉色叶尖和环境遮蔽表现出层层叠叠的柔和植物形态。

## 可复用技巧

- 用球面坐标加 phyllotaxis cell，可以生成自然的花瓣、叶序、松果和种子盘结构。
- 单片叶子的 SDF 不必复杂，楔形裁剪加球面切片就能形成可信的肉质叶。
- 对大量重复单元，先把空间点映射到局部 cell，再只检查邻近 cell，能保持 raymarch 成本可控。

## 局限

- 这是定制植物模型，不是通用植物生成器；叶序、叶片形态和相机视角绑定得比较紧。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。
