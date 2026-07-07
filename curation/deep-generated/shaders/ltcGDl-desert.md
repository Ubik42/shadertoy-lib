# desert

```yaml
id: ltcGDl
name: desert
author: wachel
source_url: https://www.shadertoy.com/view/ltcGDl
local_folder: assets/love-top-1000/000121-ltcGDl-desert
thumbnail: assets/love-top-1000/000121-ltcGDl-desert/thumbnail.png
render_sample:
deep_status: reviewed_visual_and_code_lightweight_dune_heightfield_deep
draft_source: curation/generated/shaders/ltcGDl-desert.md
```

## 视觉判断

画面是一片简洁的金色沙漠：远处是大尺度沙丘轮廓，中景有柔和的坡面和阴影，近景叠着细密的风纹。整体没有复杂天空、植被或体积效果，重点是“用很少的代码把高度场沙丘和沙面微结构做出来”。

它适合作为 Terrain Tubes 这种复杂地形 shader 之前的入门案例：同样是高度场求交，但它把问题压缩到沙丘轮廓、法线、软阴影和镜面颗粒四件事。

原始标签包括：noise, raytrace。

原始描述线索：change log 2016.8.29:modify curve function。

## 代码理解

这是 single image pass，没有外部媒体依赖。标题和标签里有 raytrace，但实际更准确地说是 height-field marching：沿射线迭代寻找 `pos.y - terrainH(pos.xz)` 接近 0 的位置。

- GLSL 行数：166
- GLSL 字节数：4471
- 主要函数名：`hash`, `noise`, `terrainH`, `interesct`, `calcNormal`, `softShadow`, `render`, `mainImage`
- 关键技术：2D gradient noise、沙丘高度场、ray height-field intersection、软阴影、程序法线扰动、沙粒高光

### 沙丘高度函数

`terrainH(p)` 用三层噪声构造高度：

- 小尺度 `valS`：采样频率较高，权重很小，用来产生细碎起伏。
- 中尺度 `valM`：决定中景坡面变化。
- 大尺度 `valB`：决定主要沙丘轮廓。

前两层都使用“折回到中心再平方”的处理，把普通噪声变成更像脊线/沙丘脊背的分布。最后三层按 0.01、0.19、0.8 混合，大尺度主导形体，小尺度只负责触感。

### 高度场求交

`interesct(ro, rd, tmin, tmax)` 不是传统三角网格 ray tracing，而是沿射线推进：

- 在当前位置计算 `h = pos.y - terrainH(pos.xz)`。
- 如果高度差小到与距离成比例，就认为命中地面。
- 否则沿射线前进 `0.5 * h`。
- 最多 128 步，超出 `tmax` 就认为看到天空。

这个方法简单、便宜，适合低频高度场。步长乘 0.5 可以降低穿透沙丘的概率。

### 沙面法线和风纹

`calcNormal` 用高度场中心差分估计法线。随后代码又往法线 x 方向加入一条由 `sin(pos.x * 100 + ...)` 组成的细扰动。缩略图近景的横向风纹并不是几何高度真的被建出来，而是在法线上伪造细线起伏。

这点很实用：大尺度形体用高度场，小尺度纹理用法线扰动，成本低很多。

### 光照、软阴影和颗粒高光

`softShadow` 沿太阳方向继续采样高度场，用高度差与距离的比例压暗被遮挡区域。渲染里使用：

- 漫反射：沙面主色乘以 Lambert。
- 环境光：保证背光面不全黑。
- 两层高光：一层普通 Blinn，高光较宽；另一层乘以超高频噪声，模拟沙粒闪烁。
- 天空：未命中时输出暖灰到蓝灰的简单渐变，并叠加太阳方向高光。

### 相机控制

主函数里先根据时间或鼠标得到 yaw/pitch，用它构造观察方向；实际渲染时 ray origin 以 `time` 在 x 方向缓慢移动，高度固定在沙面上方。这让画面像低空掠过沙丘，而不是围绕原点转圈。

## 重写简介

desert 是一个轻量沙丘高度场 shader。它的亮点不是复杂材质，而是把沙漠拆成清晰的层级：大尺度噪声形成沙丘，中尺度噪声形成坡面，小尺度扰动形成风纹，软阴影和颗粒高光负责把沙面读成真实材质。它是学习自然地形 shader 的很好起点。

## 教学拆解

1. 先写一个 2D noise，并用它构建高度函数。
2. 把噪声变形成 ridge/curve 分布，让高度更像沙丘而不是随机地形。
3. 沿射线用高度差推进，得到和地面的交点。
4. 用高度场差分算法线，再叠加小尺度法线扰动。
5. 用太阳方向做软阴影，让沙丘坡面有层次。
6. 用噪声控制细碎高光，表现沙粒闪烁。

## 可复用技巧

- 沙丘不需要复杂侵蚀模拟，几层处理过的噪声就能建立可信轮廓。
- 小尺度风纹可以放在法线里，而不是增加真实几何高度。
- 高度场 marching 适合地面、沙漠、雪地、浅丘等连续表面。
- 软阴影采样同一个高度函数即可，不必额外维护阴影几何。
- 对学习者来说，这类 shader 很适合先手动改权重，观察大/中/小尺度对画面的影响。

## 局限

- 没有雾、云、后期调色和复杂地表材质，画面空间感主要靠坡面和阴影。
- 高度函数只适合平滑沙丘，不适合峭壁、洞穴、悬挑结构。
- 法线扰动是视觉假象，不会影响实际轮廓和阴影。
- “raytrace”标签容易误导；这里更适合归入高度场 marching 教程。
