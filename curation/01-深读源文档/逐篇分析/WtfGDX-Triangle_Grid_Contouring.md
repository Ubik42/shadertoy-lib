# Triangle Grid Contouring

```yaml
id: WtfGDX
name: Triangle Grid Contouring
author: Shane
source_url: https://www.shadertoy.com/view/WtfGDX
local_folder: assets/love-top-1000/000362-WtfGDX-Triangle_Grid_Contouring
render_sample: artifacts/render-samples/WtfGDX-Triangle_Grid_Contouring.png
deep_status: reviewed_visual_and_code_simplex_triangle_contour_algorithm_quality
```

## 简介

一个三角网格等值线绘制实验。它在 simplex 三角格上采样噪声函数，用 marching-triangles 方式按 isovalue 插值轮廓线，再给每个区域填充地形色、三角纹理、黑色边界和白色控制点，形成地图式等高线图案。

## 视觉理解

截图是一张三角形网格地图。蓝色、绿色和浅褐色区域像等高线或地形分区，边界是黑色轮廓并带一串白色节点，整个画面带手绘制图质感。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，是 marching squares 的三角网格变体。`isoFunction` 是被取等值线的噪声场，`simplexContour` 把平面点映射到 2D simplex/三角格，找到当前三角形三个顶点及其函数值。

`isoLine` 根据三个顶点是否高于 isovalue 得到一个 3-bit case，然后在对应边上用 `inter` 插值出轮廓线端点。由于每个三角形最多只画一段线，轮廓比方格 marching squares 更自然。代码还叠加了三角单元内部的同心三角纹理、草地/干地/水体配色、边界描边和白色节点，用于解释和美化等值线构造。

### 教学拆解建议

- 教学书中应与 marching squares、heightfield contour、Voronoi partition 放在同一算法专题里。
- 可补一张 case 表，展示 3-bit 顶点状态如何决定线段端点。
- 前端标签建议增加 marching-triangles、simplex contour、algorithm visualization。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：Hash、随机、噪声与 fBM、风格化插画、海报、笔触与非真实感渲染。难度 3，定位：案例样本。

学习说明：

一个三角网格等值线绘制实验。它在 simplex 三角格上采样噪声函数，用 marching-triangles 方式按 isovalue 插值轮廓线，再给每个区域填充地形色、三角纹理、黑色边界和白色控制点，形成地图式等高线图案。

学习要点：
- 这是 marching triangles 的教学型实现：每个三角 cell 只看 3 个顶点，因此 case 更少，线段也更直接。
- simplex/三角网格比方格 marching squares 更不容易暴露横竖网格感，适合生成自然地图式等高线。
- 顶点阈值 case + 边插值是 contour 的核心；改变阈值可以同时得到海岸、水域、沙地和陆地分界。
- 白色控制点、黑色轮廓和地图填色属于表现层，算法层仍然是标量场采样、三角定位和插值线段。

练习方向：
- 第一阶段实现 simplex/三角网格定位，显示当前像素所在三角形、三个顶点、局部 barycentric 坐标和边界距离。先把格子定位调准，避免 contour case 出错时无从判断。
- 第二阶段在 3 个顶点采样同一个标量场，写出 3-bit case 判断，并把 1/6、2/5、3/4 三类线段连接情况画成调试表。让读者能直接看到顶点状态如何决定等值线端点。
- 第三阶段只对一条阈值绘制边插值等值线，单独显示插值端点、线段距离场和阈值滑条。确认 contour 的几何层正确后，再进入地图配色。
- 第四阶段加入第二、第三条阈值，生成水域、沙滩、陆地和高地分区。记录阈值移动时海岸线如何变化，理解一个标量场可以切出多层地貌语义。
- 第五阶段把三角 marching 与方格 marching squares 并排比较，观察网格感、线段数量、角点伪影和自然地图感差异。三角格的价值在于弱化横竖方向性。
- 第六阶段加入表现层：区域填色、黑色描边、白色节点、三角纹理和轻微纸质/手绘扰动。所有美术层都保留开关，方便随时回到纯算法视图。
- 第七阶段做噪声源替换实验：梯度噪声、fBM、径向高度场和手绘函数各跑一版，观察同一 marching triangles 算法如何服务不同标量场。
- 第八阶段在教学手册中和 marching squares、heightfield contour、Voronoi partition 并排，突出它是 marching triangles 算法可视化，不是实际 GIS 数据处理。

## 其他信息

### 可复用技巧

- 三角格 contour 每个 cell 的线段更少，适合生成平滑且不太方格化的等值线。
- 顶点阈值 case + 边插值是 contour 生成的核心，可迁移到矢量线输出。
- 把算法可视化成地图风格，有助于理解 marching 类算法。

### 局限

- 这是 2D 算法演示，不是实际 GIS 或地形高度数据。
- 白色节点和三角填充是解释/美术层，不属于必要 contour 计算。
- 代码注释很多，后续可拆成“simplex 定位”和“triangle isoline case”两个教学文档。

### 二次复查记录

Triangle Grid Contouring 是非常适合作为“算法可视化变成美术图案”的教学样本。它的核心不是生成地形，而是在三角/simplex 网格上做等值线插值；水、沙滩、草地、黑线、白点和铅笔纹只是让算法结果更容易被人阅读。手册里应把它作为 marching squares 的三角网格变体来讲。

`simplexContour` 先把平面点 skew 到 simplex 网格，判断当前像素落在哪个三角形，并得到三个顶点 `ip0/ip1/ip2`。`isoFunction` 在三个顶点采样噪声值，`isoLine` 把三个顶点是否高于阈值编码成 3-bit case：1/6、2/5、3/4 分别对应不同的两条边。随后 `inter` 在边上按 isovalue 插值，得到当前三角形内那一段等值线。

它比普通方格 marching squares 更适合讲“每个 cell 内线段的唯一性”。三角形只有三个顶点，大多数 case 只产生一段线，局部拓扑更直接；如果要生成矢量 contour 点列，边插值结果也很容易收集。第二个 isovalue `-.15` 让同一套逻辑同时分出水/沙滩/陆地，这对教学“多个阈值分层”很直观。

美术层同样值得保留。三角格线、白色控制点、同心三角纹理和 pencil sketch overlay 把抽象算法变成地图/手绘制图。复用时可把算法层和表现层分离：算法只输出区域与线段，表现层决定是地图、拓扑图、热力图还是游戏 UI。

### 质量审计记录

这篇应归到“simplex 三角网格 / marching-triangles 等值线 / 算法可视化”。本地样张像手绘地图：蓝色水体、浅色沙滩、绿色陆地、黑色等值线、白色端点和三角网格纹理都在服务等值线算法展示。

源码先用 simplex skew 定位当前三角形，`isoFunction()` 在三个顶点采样梯度噪声，`isoLine()` 把三个顶点是否超过 `isovalue` 编成 3-bit case，再用 `inter()` 在相应边上插值线段端点。它连续运行两个阈值，分别分出陆地/沙滩和沙滩/水体；`distLine()`、`distEdge()`、三角 pattern、白点和 pencil overlay 是表现层。

教学价值在于把 marching squares 的核心思想迁移到三角 cell：顶点阈值、case 表、边插值和区域填充。源码未见明确标准许可证；适合算法章节和教学图示，不应误归为真实 GIS、地图数据或地形模拟。
