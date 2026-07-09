# Dual 3D Truchet Tiles

```yaml
id: 4l2cD3
name: Dual 3D Truchet Tiles
author: Shane
source_url: https://www.shadertoy.com/view/4l2cD3
local_folder: assets/love-top-1000/000205-4l2cD3-Dual_3D_Truchet_Tiles
render_sample: artifacts/render-samples/4l2cD3-Dual_3D_Truchet_Tiles.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一条复杂的 3D Truchet 管道迷宫，像金属机械管线或科幻隧道。画面里有大量八边形管子、带孔外壳、彩色内管、发光节点和紫蓝色洞口，空间非常密，靠雾化和高光把前后层级分开。

## 代码理解

这个 shader 的核心是 3D Truchet tile。`map` 先把空间切成单位立方体，然后用每个 cell 的随机值对局部坐标做轴向重排，使每块 tile 的朝向随机。它不只使用经典的“三个四分之一圆环连接六个面”的 Truchet 块，还混入了另一种“两个圆环加一根直管”的块，所以管线既有弯折也有直穿。

性能上的关键是先用 `torTubeTest`/`straightTubeTest` 找最近的主 tube，再只对最近 tube 调用带装饰的 `torTube` 或 `straightTube`。这样不用每次都计算所有管道外壳、内管、护套和孔洞。命中后再根据 `vObjID` 判断主外壳、内发光管还是彩色 band，使用三平面纹理、阴影、AO、边缘项、假 caustic 和全局 glow 做材质。

## 重写简介

一个高密度 3D Truchet 管道迷宫。它把空间切成随机旋转的立方体 tile，并混合两种连接块来生成看似无穷延伸的科幻管线，再用八边形管体、内发光管、装饰 band、假焦散、雾和 glow 做出机械隧道质感。

## 可复用技巧

- 3D Truchet 可以通过随机轴重排快速获得方向变化，不需要存储实际网格。
- 复杂装饰 tube 先做粗距离筛选，再只细算最近分支，是高密度 SDF 场景的重要优化。
- 同一距离场可同时返回多个对象距离，用外部排序获得材质 ID。

## 局限

- 视觉强依赖作者调好的 tube 装饰和相机路径，直接改参数容易变成噪乱管线。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

## 二次复查记录

这条应作为“复杂 3D Truchet 系统 / SDF 优化与对象分层”的进阶案例。它和 `Truchet Tentacles` 的区别很大：这里不是只画三根弧管，而是混合两种 block，一种是标准三 torus tile，另一种是两 torus 加一根 straight tube。随机 cell 不只旋转朝向，还通过 `rnd2` 决定使用哪种连接拓扑，所以空间更像工业管网而不是单一蛇形流。

最重要的工程点是距离筛选优化。每个 tile 里本来有三个 decorated tubes，每根又包含主外壳、band、内发光 tube、孔洞等细节。源码先用 `torTubeTest/straightTubeTest` 只计算粗主 tube 的最近候选，再只对最近那根调用 `torTube` 或 `straightTube` 的详细装饰距离。这是高密度 SDF 场景能跑起来的关键。

材质层用 `vObjID` 保存主外壳、彩色 band、内管三类距离，raymarch 结束后再排序得到 `objID`。之后才做 triplanar 纹理、AO、阴影、边缘、假 caustic 和 glow。教学中应把它放在简单 Truchet 之后，重点讲“同一距离场如何管理多个子对象和优化计算顺序”。

## 后续复查重点

- 标签建议：3D Truchet 进阶、双拓扑 tile、decorated tube、距离筛选优化、对象 ID、glow、假焦散。
- 教学中应画出粗筛选与细装饰两阶段，否则很难理解性能取舍。
- 可与 `Truchet Tentacles` 配对成“最小实现 -> 工业级装饰实现”的学习路径。

## 质量审计记录

审计结论：这篇应归入 advanced 3D Truchet pipe system / coarse-to-detailed SDF optimization / multi-object decorated tube material。它是 `Truchet Tentacles` 之后的进阶案例，核心是双拓扑 tile、细节管件和性能筛选。

教学手册中建议把 `map` 画成两阶段流程：先对世界空间取 cubic cell，使用随机 swizzle 改变朝向，再用 `rnd2` 在“标准三 torus tile”和“两 torus 加一根 straight tube”之间切换；随后用 `torTubeTest/straightTubeTest` 只求粗主 tube 的平方距离，选出最近候选后才调用 `torTube` 或 `straightTube` 计算外壳、band、内发光管和孔洞。`vObjID` 保存三类对象距离，raymarch 结束后排序得到材质对象，再叠加 triplanar 纹理、AO、阴影、edge、glow 和假 caustic。

质量边界：源码未见明确许可证，依赖纹理资源。作者也说明一些距离场公式是为性能做的 shortcut，会影响阴影等细节；学习书中应把它定位为复杂 SDF 场景的工程组织案例，而不是几何精确管线建模。
