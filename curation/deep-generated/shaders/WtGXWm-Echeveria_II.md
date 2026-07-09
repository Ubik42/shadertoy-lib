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

## 二次复查记录

这条应归入“植物叶序 / phyllotaxis SDF 单元”的重点案例。它不是把很多叶片硬排成数组，而是把空间点映射到球面角度 cell：`atan(p.x,p.z)` 和 `atan(p.y,length(p.xz))` 形成局部叶序坐标，再用 `phyllotaxis` 矩阵把 cell 对齐到类似 Fibonacci/叶序的斜网格。`bloom` 只检查 3x3 邻域，从而避免对所有叶片逐一求距离。

`calcCellData` 的教学价值很高。它先把 cell snap 到中心，再按 growth area clamp，计算每片叶子的 `cellTime`。叶片不是一次性出现，而是按 cell 的位置拥有不同生长时间；`leaf` 再用这个时间控制长度、楔形裁剪、球面切片和尖端形态。这让静态莲座花看起来像有自然生长顺序。

材质上，`calcAlbedo` 用叶片 uv 做 Voronoi 斑点、深色脉络/边缘和粉色叶尖，AO 则通过采样近邻遮挡压出层叠深度。教学中它适合连接到花瓣、鳞片、松果、种子盘等“重复单元按自然序排列”的主题。

## 后续复查重点

- 标签建议：植物 SDF、phyllotaxis、叶序、邻域 cell 查询、Voronoi 叶面纹理、程序多肉。
- 教学中应把单片叶 SDF、叶序坐标、邻域查询、生长时间四层拆开。
- 可作为“重复实例不靠数组，而靠空间反查最近 cell”的代表案例。

## 质量审计记录

审计结论：这篇应归入 phyllotaxis SDF instancing / succulent leaf rosette / nearest-cell procedural plant。它不是通用植物生成器，而是一个非常适合讲“重复单元如何按自然叶序排布”的程序多肉案例。

教学手册中建议拆成四层：`leaf` 先把单片叶子做成有楔形裁剪、球面切片、厚度和尖端的 SDF；`calcPhyllotaxis` 用近似 5/8 的斜网格建立叶序矩阵；`bloom` 把空间点转成 `atan(p.x,p.z)` 与 `atan(p.y,length(p.xz))` 的球面 cell 坐标，只检查 3x3 邻域寻找最近叶片；`calcCellData` 再给每个 cell 算 `cellTime`，让叶片长度、曲率和出现顺序随位置变化。材质用 leaf uv 的 Voronoi 斑点、深色边脉、粉色叶尖和半球 AO 表现多肉层叠。

质量边界：源码未见明确许可证。作者说明 brute-force AO 可开关且较慢；学习书中应强调它是半球叶序和邻域反查案例，不应误读为任意树木、草丛或完整生态植物系统。
