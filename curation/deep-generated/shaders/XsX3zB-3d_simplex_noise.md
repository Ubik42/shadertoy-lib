# 3d simplex noise

```yaml
id: XsX3zB
name: 3d simplex noise
author: nikat
source_url: https://www.shadertoy.com/view/XsX3zB
local_folder: assets/love-top-1000/000147-XsX3zB-3d_simplex_noise
thumbnail: assets/love-top-1000/000147-XsX3zB-3d_simplex_noise/thumbnail.jpg
render_sample: artifacts/render-samples/XsX3zB-3d_simplex_noise.png
deep_status: reviewed_visual_and_code_mit_noise_reference
draft_source: curation/generated/shaders/XsX3zB-3d_simplex_noise.md
```

## 视觉判断

本地截图是灰度噪声教学对照图：左侧约 60% 宽度显示高频 3D simplex noise 的颗粒纹理，右侧显示多 octave fractal simplex 的云雾状低频纹理，中间有一条黑色竖线分割。画面本身不追求艺术效果，而是把基础 simplex 与 fBM 版本并排展示。

源码顶部说明这是 3D Simplex Noise 的注释版实现，并列出多个相关噪声 shader 链接。它更适合作为“算法参考条目”，不是视觉成品条目。

## 代码理解

这是 single image pass 的 3D simplex noise reference，源码注释完整，已声明 MIT License。核心算法是把 3D 点 skew 到 simplex lattice，选择当前四面体的 4 个 surflet，计算梯度点积和衰减权重，最后求和。

关键路径：

- `random3(c)` 用 hash 生成落在 `[-0.5,+0.5]^3` 的伪随机梯度向量。
- 常量 `F3=1/3`、`G3=1/6` 是 3D simplex skew/unskew 参数。
- `simplex3d(p)` 先计算 skewed cell `s` 和局部坐标 `x`，再用 `step()` 决定四面体内的 `i1` / `i2` 顶点顺序。
- 四个 surflet 的相对坐标 `x/x1/x2/x3` 分别计算 `w=max(0.6-dot(x,x),0)`，再做四次方衰减。
- 每个 surflet 将 `random3(vertex)` 与局部向量 dot，乘以 `w^4` 后求和，最后乘 52 归一到可用范围。
- `simplex3d_fractal(m)` 叠加 4 个 octave，并对前三个 octave 使用不同旋转矩阵，降低方向性 artifact。
- `mainImage()` 左侧显示 `simplex3d(p3*32.0)`，右侧显示 `simplex3d_fractal(p3*8.0+8.0)`，`iTime` 作为 z 轴推进让纹理随时间流动。

这个样本适合学习“无纹理程序噪声函数”的可移植写法，尤其适合给地形、云、烟、材质扰动和 domain warp 当基础模块。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

MIT 许可的 3D simplex noise 教学 shader。它完整实现 `random3`、skew/unskew、四面体 surflet 权重和 4 octave fractal simplex，对比展示基础 simplex 与旋转 octave fBM，是程序噪声模块的基础参考。

## 可复用技巧

- 3D simplex 的关键是 skew 到 simplex lattice，再只评估 4 个 surflet，比规则网格梯度噪声更适合高维扩展。
- 每个 octave 使用不同旋转矩阵，可以降低 fBM 中的轴向条纹。
- 将时间作为第三维输入，比直接平移 2D noise 更容易获得连续动画。
- 教学/库函数类 shader 应保留注释和测试画面，方便在后续项目中直接验证移植是否正确。

## 局限

- 这是算法参考，不含 band-limiting、derivative 输出、tileable 版本或 4D 扩展。
- 原文说明该 vec4 surflet 写法不能直接扩到 4D，因为 4D simplex 需要 5 个 surflet。
- 右侧 fBM 只是 4 octave 示例；实际地形/云需要按频率、振幅和 domain warp 重新调参。
- 源码为 MIT License，复用时保留版权与许可说明。

## 后续复查重点

- 和 `Noise - value - 2D`、`Noise - gradient - 2D`、`Noise Lab (3D)` 一起整理为程序噪声索引页。
- 增加一份“simplex vs value vs gradient vs voronoi”中文对照表。
- 在知识库里标记为可复用算法模块，而不是只按视觉主题归类。

## 二次复查记录

这篇应放在“程序噪声算法模块”的核心位置。它不是展示某种材质，而是提供一个带注释的 3D simplex noise 实现：`random3` 生成梯度，`F3/G3` 做 skew/unskew，`simplex3d` 找到所在四面体，评估 4 个 surflet 的梯度点积与衰减权重。

与 2D value/gradient noise 相比，simplex 的教学重点是 lattice 结构变化。规则方格噪声在高维会采更多角点，而 3D simplex 只评估 4 个四面体顶点，结构更适合扩展到三维动画、体积和 domain warp。右侧 `simplex3d_fractal` 再展示了 octave 旋转如何降低方向性 artifact。

它还应该被前端标成“可复用算法参考”。很多 shader 的烟、云、墨迹、电弧都引用或改写 simplex noise；把这篇作为来源节点，有助于后续教学手册解释噪声函数如何流入各种视觉效果。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/XsX3zB-3d_simplex_noise.md`
- Local folder: `assets/love-top-1000/000147-XsX3zB-3d_simplex_noise`
- Thumbnail: `assets/love-top-1000/000147-XsX3zB-3d_simplex_noise/thumbnail.jpg`

## 质量审计记录

审计结论：这是 MIT 许可的 3D simplex noise 算法参考条目，应作为程序噪声索引中的基础模块，而不是按灰度纹理缩略图归类。它是后续烟、云、墨迹、电弧和 domain warp 的可复用来源节点。

教学拆解应从 lattice 结构讲：`F3/G3` 将 3D 点 skew/unskew 到 simplex 四面体格，`step` 决定当前四面体的四个 surflet，`random3` 给顶点梯度，局部向量与梯度点积后乘 `w^4` 衰减求和。右侧 `simplex3d_fractal` 再展示 octave 旋转和 fBM 组合。

质量边界：这是无导数、非 tileable、非 band-limited 的教学实现；右侧 fBM 只是示例参数。手册中应与 value noise、gradient noise、Voronoi、4D/simplex 扩展建立对照表。
