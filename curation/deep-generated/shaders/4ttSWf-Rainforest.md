# Rainforest

```yaml
id: 4ttSWf
name: Rainforest
author: iq
source_url: https://www.shadertoy.com/view/4ttSWf
local_folder: assets/love-top-1000/001336-4ttSWf-Rainforest
render_sample: artifacts/render-samples/4ttSWf-Rainforest.png
deep_status: reviewed_visual_and_code_restricted_rainforest_reprojection_quality
```

## 视觉判断

截图是完整的自然景观构图：前景绿色山脊，中景密集森林覆盖山谷，远处有陡峭山壁和云层，阳光从右上方照亮山体。画面最强的地方是“整体摄影感”：山谷层次、云影、暖色阳光和远景雾化配合得很好。

没有任何模型数据。树不是单棵模型，而是远景椭球体和噪声在分辨率下形成的森林错觉。

## 代码理解

它是 Buffer A 自反馈 + Image 后处理。Image pass 只采样 Buffer A 并加暗角；核心全部在 Buffer A。

Buffer A 分为几个明确模块：

- hash/noise/fbm，并且有 analytic derivative 版本。
- `terrainMap` / `terrainMapD` 生成高度场和解析法线。
- `treesMap` 用网格 hash 放置椭球树冠，再用噪声扭曲。
- `cloudsMap` / `renderClouds` 生成云体和云影。
- 主函数先 raymarch 地形和树 envelope，再根据命中对象分开着色。
- 末尾读取上一帧 camera matrix 和颜色，做 reprojection 平滑。

## 重写简介

一个程序化山地雨林渲染器。它用 fbm 高度场塑造山谷和崖壁，用椭球 SDF 加噪声伪装远景树冠，用解析导数计算地形和云的法线，再通过云影、雾、调色和上一帧重投影形成稳定的摄影感画面。它不是多 pass 分层画山和树，而是一个大 Buffer pass 中完成场景求交、着色和时间平滑。

## 可复用技巧

- 复杂自然场景可以靠“高度场 + 远景假植被 + 云层 + 调色”组合出来。
- 解析噪声导数能让地形和云法线更稳。
- 远处树木不必建模，用椭球体群和噪声就能读成森林。
- 自反馈 buffer 可以用来稳定昂贵场景。

## 局限

- 构图强绑定固定相机，移近后树会暴露为假椭球。
- 代码注释有严格用途限制；本地理解可以，后续训练/公开/商用要过滤。
- 本地截图需要等待几秒，单帧早期结果不够代表最终质量。

## 二次复查记录

这个条目是“程序自然场景如何组织层次”的重要范例。它不是先画山再贴树再叠云的平面合成，而是在 Buffer A 中把地形高度场、树冠 SDF、云体、云影、户外光照、雾和重投影放到同一个相机空间里解决。Image pass 只负责读取 Buffer A 并加暗角，说明画面主体质量来自场景求交和着色，而不是后期滤镜。

地形部分的核心是带解析导数的 fbm。`terrainMap` 给高度和陡坡标记，`terrainMapD` 用 `fbmd_9` 同时得到高度和导数，再通过链式法则处理悬崖 smoothstep，直接输出稳定法线。树木不是 mesh，而是每个 2x2 网格附近用 hash 放置椭球树冠，`treesMap` 根据地形基底、随机高度/宽度和噪声扰动返回距离；远景低分辨率下，成片椭球加噪声会被读成森林冠层。

云和树影把场景粘在一起。`renderClouds` 先裁剪到 600 到 1200 的云层包围体，积分时用 `cloudsMap(pos+kSunDir*70)` 做云内遮蔽；地面着色时又用 `cloudsShadowFlat` 调制太阳直射，让山谷有云影变化。树的 diffuse 还混入地形法线和透光式 shadow，避免树冠只是一层硬绿色噪声。

它的独特亮点在工程组合：解析导数减少噪声法线抖动，假树冠节省建模成本，云影增加大气尺度，fog 统一远近色调，上一帧重投影再稳定昂贵采样。学习迁移时可以把它拆成“高度场主形 + 远景植被代理 + 大气层 + 时间稳定”四个模块，而不是试图一次复刻整幅画。

## 质量审计记录

本条是完整自然场景组织的 capstone，而不是单纯 terrain shader。它把山谷高度场、椭球树冠代理、云体、云影、户外光照、雾、调色和上一帧重投影组合成一张摄影感画面。学习价值在“层次组织”，不在某一个函数。

教学书中应拆成四层：第一层是 `terrainMap/terrainMapD` 生成山体和解析法线；第二层是 `treesMap` 用网格 hash、ellipsoid 和噪声伪装远景森林；第三层是 `renderClouds/cloudsShadowFlat` 把云层和地表光影连接起来；第四层是 reproject，把上一帧颜色和相机矩阵写在 Buffer A 里做时间稳定。

它也适合提醒学习者“欺骗尺度感”的方法：树不是模型，近看会露馅，但在远景和低分辨率下足够读成森林；地形也不是真实生态数据，而是为固定镜头服务的高度场与调色。复刻时应先搭出山谷、植被代理、云影和雾的关系，再追逐细节。

权利边界和 `Clouds/Insect` 一样严格：源码声明不能用于项目或 AI 训练。本知识库保留方法摘要、结构拆解和链接，不把源码作为可复用片段发布。
