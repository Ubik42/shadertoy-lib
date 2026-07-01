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
