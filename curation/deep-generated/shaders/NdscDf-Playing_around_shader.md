# Playing around shader

```yaml
id: NdscDf
name: Playing around shader
author: MinimilisticBits
source_url: https://www.shadertoy.com/view/NdscDf
local_folder: assets/love-top-1000/000183-NdscDf-Playing_around_shader
render_sample: artifacts/render-samples/NdscDf-Playing_around_shader.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑底上的高亮粒子、射线、圆环和强烈 RGB 色散，中心白色爆点向四周放射，左右还有类似眼睛或分形环的结构。它更像实验性 feedback/postprocess 作品，而不是命名清晰的单一几何场景。

## 代码理解

两 pass：Buffer A 生成原始图案，Image pass 对 Buffer A 做强后处理。Buffer A 里包含大量分形距离估计函数和折叠函数，如 `jb`、`DEmine`、`sphere_fold`、`de22`、`DEeerr`、`fractal`、`fractal_de46`，但主路径主要通过 `lens` 函数把 ring、box、`jb3` 分形项和 Voronoi 点亮叠加。`mainImage` 对 15 个随机 offset 做旋转和 lens 叠加，形成放射状粒子/光斑。

Image pass 先用 `blur2` 做 150 点黄金角散布的能量加权模糊，再沿屏幕中心方向做 20 次 RGB 分离采样，制造径向色散。最后经过指数曝光、smoothstep、sigmoid、ACESFilm 和 gamma，把 Buffer A 的亮斑压成高对比图像。

## 重写简介

一个实验性 buffer 光斑/分形后处理 shader。Buffer A 混合随机 lens、ring、Voronoi 和分形距离项生成高能图案；Image pass 再用大半径 bokeh blur、径向 RGB 分离和 ACES tonemap 做成彩色爆发效果。

## 可复用技巧

- 复杂抽象图可以把“图案发生器”和“镜头后期”拆成两个 pass。
- 黄金角螺旋采样适合做高质量散布 blur/bokeh。
- 径向 RGB 偏移采样能快速做强烈 chromatic aberration。
- 保留多个未使用 DE 函数时，文档要标出当前主路径，避免误判代码重点。

## 局限

- 原始描述和标签几乎无信息，语义分类只能依赖源码和截图。
- Buffer A 里大量函数是实验残留，可读性和可复用性较弱。
- 后处理非常重，150 次 blur 加 20 次径向采样成本高。
