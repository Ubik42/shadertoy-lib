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

## 简介

一个高密度 3D Truchet 管道迷宫。它把空间切成随机旋转的立方体 tile，并混合两种连接块来生成看似无穷延伸的科幻管线，再用八边形管体、内发光管、装饰 band、假焦散、雾和 glow 做出机械隧道质感。

## 视觉理解

截图是一条复杂的 3D Truchet 管道迷宫，像金属机械管线或科幻隧道。画面里有大量八边形管子、带孔外壳、彩色内管、发光节点和紫蓝色洞口，空间非常密，靠雾化和高光把前后层级分开。

## 代码理解与教学拆解

### 当前代码阅读

这个 shader 的核心是 3D Truchet tile。`map` 先把空间切成单位立方体，然后用每个 cell 的随机值对局部坐标做轴向重排，使每块 tile 的朝向随机。它不只使用经典的“三个四分之一圆环连接六个面”的 Truchet 块，还混入了另一种“两个圆环加一根直管”的块，所以管线既有弯折也有直穿。

性能上的关键是先用 `torTubeTest`/`straightTubeTest` 找最近的主 tube，再只对最近 tube 调用带装饰的 `torTube` 或 `straightTube`。这样不用每次都计算所有管道外壳、内管、护套和孔洞。命中后再根据 `vObjID` 判断主外壳、内发光管还是彩色 band，使用三平面纹理、阴影、AO、边缘项、假 caustic 和全局 glow 做材质。

### 教学拆解建议

- 标签建议：3D Truchet 进阶、双拓扑 tile、decorated tube、距离筛选优化、对象 ID、glow、假焦散。
- 教学中应画出粗筛选与细装饰两阶段，否则很难理解性能取舍。
- 可与 `Truchet Tentacles` 配对成“最小实现 -> 工业级装饰实现”的学习路径。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：空间重复、镜像、折叠与分形距离估计、火焰、极光、闪电、等离子与能量线。难度 4，定位：进阶样本。

学习说明：

一个高密度 3D Truchet 管道迷宫。它把空间切成随机旋转的立方体 tile，并混合两种连接块来生成看似无穷延伸的科幻管线，再用八边形管体、内发光管、装饰 band、假焦散、雾和 glow 做出机械隧道质感。

学习要点：
- 3D Truchet 先把空间切成 cubic cell，再用随机轴重排改变每个 tile 的朝向，不需要真实网格数据。
- 这篇混合两种拓扑：标准三 torus tile，以及两段 torus 加一根 straight tube，让管网比单一 Truchet 更丰富。
- 高密度 decorated tube 先用 `torTubeTest/straightTubeTest` 粗筛最近主 tube，再只对最近分支计算外壳、band、内发光管和孔洞。
- `vObjID` 保存多个子对象距离，raymarch 后排序得到材质 ID，材质层再处理 triplanar 纹理、AO、阴影和 glow。
- 这是复杂 SDF 工程组织案例；部分距离公式为性能 shortcut，阴影和几何精确性需要接受取舍。

练习方向：
- 第一阶段实现标准 tile。先做单位 cell 内的三 torus 3D Truchet tile，只显示中心线或简单圆管，确认六个面之间的连接关系正确。
- 第二阶段随机化朝向。对每个 cubic cell 用 hash 选择轴向重排/翻转，让同一个 tile 公式在空间中出现不同朝向；做 cell id 调试色，确认边界连接不被破坏。
- 第三阶段加入第二拓扑。增加“两段 torus + 一根 straight tube”，并用 cell hash 在两种连接块之间切换；对比单拓扑和双拓扑在管网复杂度上的差异。
- 第四阶段建立粗筛选/细装饰。先用 `torTubeTest/straightTubeTest` 找最近主 tube，只有最近候选再计算外壳、band、内发光管和孔洞，记录关闭粗筛选后的性能压力。
- 第五阶段传递对象信息。把 `vObjID` 或类似结构传给材质层，分别给主外壳、彩色 band、内发光管做 triplanar 纹理、AO、阴影、glow 和假焦散。
- 第六阶段做精度取舍表。记录哪些距离公式是性能 shortcut，分别观察主 raymarch、soft shadow 和 AO 中 shortcut 会造成哪些伪影。
- 第七阶段写学习路径。把它作为复杂 SDF 工程组织案例，接在简单 Truchet/管道案例之后学习，不当作几何精确的 CAD 管线。
- 增加 tile topology debugger。分别显示标准三 torus tile、两 torus + straight tube tile，以及六个面端口的连接关系，让“dual”不是只停留在文字分类。
- 做随机 swizzle 连续性视图。用 cell 边界线和端口颜色检查轴向重排/翻转后相邻格是否仍然连通，定位 Truchet 管网最容易断裂的地方。
- 建粗筛/细算性能表。逐 tile 列出 `torTubeTest/straightTubeTest` 候选距离、最终选中的 tube、详细装饰调用次数和 raymarch 步数，量化优化收益。
- 补材质 ID 排序面板。显示 `vObjID` 中主外壳、彩色 band、内发光管三个距离如何排序成最终 `objID`，再进入 triplanar、AO、阴影、glow 和假焦散。
- 前端展示建议：按 simple tube、dual topology、decorated tube、coarse-to-detail、material pass、final 六层切换，把它作为复杂 SDF 工程组织案例展示。

## 其他信息

### 可复用技巧

- 3D Truchet 可以通过随机轴重排快速获得方向变化，不需要存储实际网格。
- 复杂装饰 tube 先做粗距离筛选，再只细算最近分支，是高密度 SDF 场景的重要优化。
- 同一距离场可同时返回多个对象距离，用外部排序获得材质 ID。

### 局限

- 视觉强依赖作者调好的 tube 装饰和相机路径，直接改参数容易变成噪乱管线。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### 二次复查记录

这条应作为“复杂 3D Truchet 系统 / SDF 优化与对象分层”的进阶案例。它和 `Truchet Tentacles` 的区别很大：这里不是只画三根弧管，而是混合两种 block，一种是标准三 torus tile，另一种是两 torus 加一根 straight tube。随机 cell 不只旋转朝向，还通过 `rnd2` 决定使用哪种连接拓扑，所以空间更像工业管网而不是单一蛇形流。

最重要的工程点是距离筛选优化。每个 tile 里本来有三个 decorated tubes，每根又包含主外壳、band、内发光 tube、孔洞等细节。源码先用 `torTubeTest/straightTubeTest` 只计算粗主 tube 的最近候选，再只对最近那根调用 `torTube` 或 `straightTube` 的详细装饰距离。这是高密度 SDF 场景能跑起来的关键。

材质层用 `vObjID` 保存主外壳、彩色 band、内管三类距离，raymarch 结束后再排序得到 `objID`。之后才做 triplanar 纹理、AO、阴影、边缘、假 caustic 和 glow。教学中应把它放在简单 Truchet 之后，重点讲“同一距离场如何管理多个子对象和优化计算顺序”。

### 质量审计记录

审计结论：这篇应归入 advanced 3D Truchet pipe system / coarse-to-detailed SDF optimization / multi-object decorated tube material。它是 `Truchet Tentacles` 之后的进阶案例，核心是双拓扑 tile、细节管件和性能筛选。

教学手册中建议把 `map` 画成两阶段流程：先对世界空间取 cubic cell，使用随机 swizzle 改变朝向，再用 `rnd2` 在“标准三 torus tile”和“两 torus 加一根 straight tube”之间切换；随后用 `torTubeTest/straightTubeTest` 只求粗主 tube 的平方距离，选出最近候选后才调用 `torTube` 或 `straightTube` 计算外壳、band、内发光管和孔洞。`vObjID` 保存三类对象距离，raymarch 结束后排序得到材质对象，再叠加 triplanar 纹理、AO、阴影、edge、glow 和假 caustic。

质量边界：源码未见明确许可证，依赖纹理资源。作者也说明一些距离场公式是为性能做的 shortcut，会影响阴影等细节；学习书中应把它定位为复杂 SDF 场景的工程组织案例，而不是几何精确管线建模。
