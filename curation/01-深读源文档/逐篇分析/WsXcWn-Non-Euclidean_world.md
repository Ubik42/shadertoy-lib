# Non-Euclidean world

```yaml
id: WsXcWn
name: Non-Euclidean world
author: tmst
source_url: https://www.shadertoy.com/view/WsXcWn
local_folder: assets/love-top-1000/000123-WsXcWn-Non-Euclidean_world
thumbnail: assets/love-top-1000/000123-WsXcWn-Non-Euclidean_world/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_non_euclidean_keyboard_feedback
```

## 简介

Non-Euclidean world 是一个以 face traversal 和 portal transition 构建的非欧几里得走廊场景。Buffer A 在多个 face 之间追踪射线和相机路径，生成柱体、拱门、地形、水面、激光和光照；Image pass 再加 SSAO、outline、glow 与键盘调试层。适合作为“非欧空间”“传送门拓扑”“SDF 建筑交互”的高价值样本。

## 视觉理解

这是一个非欧几里得空间走廊/遗迹场景。缩略图里能看到拱门、柱子、地面、水面或岩石材质，以及穿过空间的激光/发光路径。画面不是普通重复迷宫，而是通过“面之间的跳转”和曲率设定制造出不符合直觉的连接关系：高柱对应正曲率，拱柱对应负曲率，摄影机和激光沿闭合测地线运动。

它适合归入“非欧几里得空间”“portal/face traversal”“SDF 建筑”“键盘交互”“SSAO/outline 后处理”参考组。对 AI 检索尤其重要，因为用户问“空间弯曲、传送门、无限走廊、非欧式世界”时，它比普通 SDF 隧道更贴题。

原始标签：portal, laser, ssao, curvature, noneuclidean, geodesic。交互输入包括 Mouse、S、D、F。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::距离场几何与材质载荷同步合并
函数 f穿越当前面(面编号, 位置, 方向, 剩余距离, 导航模式):
    [1] 调用对应的 fTraverseFace0..3
    普通模式下最多做 50 次局部 SDF 步进，比较柱、拱、地形或水面
    若先碰到实体: 返回命中距离与材质编号
    若先碰到面边界: 变换位置和方向，返回下一面
    导航模式下只执行同一套边界变换
    返回 更新后的拓扑状态

函数 f拓扑射线追踪(起点, 方向):
    累计距离 = 0
    最多循环 100 次:
        状态 = f穿越当前面(当前面, 位置, 方向, 剩余距离, false)
        [2] 若命中实体或累计距离超过 25: 停止
        否则进入下一面并继续
    返回 命中距离、材质编号、面编号和命中点

函数 f沿拓扑导航(起点, 方向, 路程):
    最多循环 100 次:
        状态 = f穿越当前面(当前面, 位置, 方向, 剩余路程, true)
        若路程耗尽: 停止
    [3] 返回 与射线使用同一边界变换后的相机位置、方向和面编号

函数 f渲染BufferA(像素):
    沿长度 sqrt(2)*12.6 的闭合测地线计算相机；鼠标可改写行进位置
    主命中 = f拓扑射线追踪(相机, 视线)
    若命中地形或水面:
        最多 16 次 POM 细化纹理坐标
    再调用一次 f拓扑射线追踪 计算遮挡
    着色柱、拱、地形、水面、激光与天空
    [4] 用 RGB565 加 4x4 抖动打包颜色；B 存 glow，A 存 depth/25
    输出 打包结果

函数 f输出Image(像素):
    解包 Buffer A 的 RGB565、glow 和归一化深度
    [5] 采样 16 个深度邻点计算 SSAO，采样 8 个邻点计算轮廓
    响应 S/D/F 键盘调试开关
    加 glow、暗角并输出
```

### 逻辑梳理

1. `Common` 提供 SDF、面穿越辅助和 RGB565 打包；`Buffer A` 读取一张纹理与键盘，完成全部拓扑追踪和着色；`Image` 只读取 Buffer A 与键盘做屏幕空间后期。
2. 场景不是一个连续欧式距离场，而是 face 0..3 四套局部空间；每次 `traverseFaceN` 决定先命中局部实体还是先越过边界。
3. `castRay` 最多经历 100 次 face traversal；单个面内由 `_SDF_HIT` 宏限制为最多 50 次 SDF 步进，总追踪距离上限 `T_MAX=25`，命中阈值 `SDF_EPS=0.005`。
4. `navigate` 调用同一组 `traverseFace0..3`，但启用导航分支，因此相机和激光的闭合测地线与可见射线遵守同一拓扑。
5. 相机起点为 face 0 内的 `(0.5)`，沿归一化 `(1,0,-1)` 方向走；时间或鼠标把它放到长度 `sqrt(2)*12.6` 的闭合线路上。
6. 地形/水面命中后执行 16 次 POM；直接光遮挡会再发起一次完整 `castRay`，不是普通欧式阴影步进。
7. Buffer A 的 `.st` 保存抖动后的 RGB565，`.b` 保存 glow，`.a` 保存 `dHit/T_MAX`；Image 因而能在不知道三维场景的情况下做 SSAO 和轮廓。
8. Image 固定取 16 个深度样本做 SSAO、8 个邻点做 outline；S 显示灰度叠层，D/F 控制 glow/light 调试状态。

### 关键算法

**1. Face traversal 把非欧连接写成离散状态机。** 每个 face 查询局部实体与出口的最近事件；出口事件同时改写位置、方向和 face id，随后在新 face 继续。空间弯曲来自连接规则，而不是把整个场景嵌入一张连续曲面。

**2. 两级循环限制拓扑追踪成本。** 外层最多跨 100 个 face，内层局部距离场最多 50 步，并受 25 的总距离约束。只提高局部步数无法解决错误的边界变换，提高外层次数则会直接放大每像素成本。

**3. 导航和可见性共享同一穿越器。** `navigate` 与 `castRay` 都调用 `traverseFace0..3`，差别只在是否查询实体命中。这样相机、激光和画面中的门后空间不会使用互相矛盾的坐标规则。

**4. 几何命中与材质编号同步传播。** 局部查询通过 `updateHit` 同时比较距离并更新 id，最终材质不会脱离获胜几何，符合[距离场几何与材质载荷同步合并](../公共逻辑/距离场几何与材质载荷同步合并.md)。RGB565 只压缩最终颜色，不承担材质传递。

**5. 深度载荷驱动低成本屏幕空间后期。** Buffer A 把线性追踪距离归一化后交给 Image；16 点 SSAO 与 8 点轮廓都只重读这张 Buffer。它们无法看见屏幕外遮挡，也会在深度不连续处产生风格化而非物理精确的结果。

### 难点效果怎样形成

- **不可能空间层**：四个 face 的边界连接、方向变换和重复穿越构成闭合路径。关闭跨面变换后，场景会退化为普通柱廊，非欧感立即消失。
- **运动一致性层**：相机与激光沿同一拓扑导航。若相机只在欧式坐标中插值，门后结构会在穿越时跳变，闭合测地线也无法回到起点。
- **表面细节层**：局部 SDF 给柱拱轮廓，纹理高度与 16 次 POM 给地形、水面近景起伏。去掉 POM 不影响拓扑，但地面会明显变平。
- **空间读图层**：第二次拓扑追踪形成遮挡，glow 强调激光，深度 SSAO 和轮廓把复杂连接分层。禁用后期后几何仍正确，但面与面之间更难辨认。
- **工程折中层**：颜色以 RGB565 存入两通道并用 4x4 抖动抑制色带，同时保留 glow/depth 两个载荷；代价是颜色精度有限，放大暗部会看见量化纹理。

## 其他信息

### 可复用技巧

- 非欧几里得效果可以通过 face graph 和 portal transition 实现，不必真的构建三维曲面。
- `castRay()` 和 `navigate()` 共享空间跳转规则，保证渲染和相机路径一致。
- Buffer 中打包颜色、depth、glow，再在 Image pass 做 SSAO/outline，是复杂场景的实用拆法。
- 键盘输入可以作为调试开关，控制 glow、light、overlay 等可视化层。
- 闭合测地线适合生成循环镜头，方便展示空间拓扑。

### 局限

- 代码量大，几何、拓扑和后处理耦合较深，初学者不适合从这里入门 raymarch。
- 本地预览若没有键盘/鼠标输入，只能看到默认自动路径，不能完整验证所有交互状态。
- 非欧效果来自离散 face 跳转，和物理意义上的连续曲率空间不是同一层级。
- 依赖纹理输入生成地面材质，缺失时地面细节会变弱。

### 二次复查记录

这篇适合放在“离散拓扑空间 / portal traversal”的高级章节。它最值得学习的不是单个拱门或柱子的 SDF，而是把场景拆成多个 face，再让射线、相机和激光都遵守同一套 face transition 规则。视觉上的非欧几里得感来自连接关系，而不是某个扭曲后处理滤镜。

源码里 face 是核心抽象。`sdFace0()` 到 `sdFace3()` 定义不同面内的柱、拱、地形和水面；`traverseFace0()` 到 `traverseFace3()` 负责在当前 face 内推进，检测 SDF 命中、loop portal、side portal、inner/outer portal，并在穿越边界时改写位置、方向和 face 编号。`castRay()` 只是不断根据当前 face 调用对应 traversal。

`navigate()` 和 `castRay()` 共享这套规则非常关键。相机沿闭合测地线移动时也调用 traversal，所以“人眼位置”和“渲染光线”处在同一个离散空间里。如果只对图像做 portal 后处理，相机运动和射线命中会不一致，空间感就会崩。

渲染管线也有教学价值。`Buffer A` 把颜色压成 RGB565 风格的两通道数据，用额外通道保存 glow 和 depth；`Image` 再解包，做 SSAO、outline、overlay、vignette，并用键盘 S/D/F 控制调试层、glow 和 light 显示。复杂空间先输出可复用的 screen-space G-buffer，再统一后处理，是工程上可借鉴的拆法。

手册里应明确它的“非欧”是离散面图和 portal transform，不是连续黎曼几何模拟。这个客观边界反而有价值：游戏里很多“非欧空间”“不可能建筑”“门后空间”正是用这种拓扑拼接实现的，成本和可控性都比真实曲率空间更适合实时效果。

### 质量审计记录

审计结论：这是离散 face graph / portal transition 实现非欧空间的高级案例，应放在 composition.large-scene-organization / portal topology traversal 节点。它的“非欧”不是连续曲率物理模拟，而是多个 face 之间的连接关系改变了射线、相机和激光路径。

教学拆解应把 face 当核心抽象：`sdFace0..3` 定义每个面内的柱、拱、地形和水面；`traverseFace0..3` 在当前 face 中推进，检测 SDF 命中、loop/side/inner/outer portal，并在穿越边界时改写位置、方向和 face id；`castRay()` 按当前 face 调用 traversal；`navigate()` 与 `castRay()` 共享规则，因此相机和渲染射线在同一拓扑中运动。Buffer A 输出 packed color/depth/glow，Image pass 再做 SSAO、outline、overlay 和键盘调试层。

质量边界：代码量大且交互依赖键盘/鼠标；非欧效果来自离散拓扑拼接。手册中应画 face graph 和 state transition，而不是从单个 SDF primitive 入手。
