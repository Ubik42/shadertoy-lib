# Alexander horned sphere zoom

```yaml
id: ttyGzW
name: Alexander horned sphere zoom
author: tmst
source_url: https://www.shadertoy.com/view/ttyGzW
local_folder: assets/love-top-1000/000159-ttyGzW-Alexander_horned_sphere_zoom
render_sample: artifacts/render-samples/ttyGzW-Alexander_horned_sphere_zoom.png
deep_status: reviewed_visual_and_code
```

## 简介

一个递归拓扑几何的无限缩放 shader。它用 bit stack 表示当前递归分支，在左右子球和父空间之间变换射线，命中局部管状 SDF 后按递归深度着色，并在后处理加入雾与边缘描线。

## 视觉理解

截图是递归缠绕的管状结构，像不断分叉、互相套入的角球体。主体表面有彩色渐变和高光，背景深色，边缘有雾化与描边，画面表达的是无限缩放的拓扑结构。

## 代码理解与教学拆解

### 当前代码阅读

两 pass 结构。Buffer A 负责追踪 Alexander horned sphere 的递归几何并输出颜色和深度 alpha；Image pass 用 alpha 深度做雾、边缘描线和 vignette。

Buffer A 把递归分支编码为整数 bit stack。`pushBranch`/`popBranch` 记录当前进入左/右子球的路径，`makeT` 根据分支 bits 累积当前子空间的正/逆变换、缩放和 origin。根球半径、子球缩放 `SUBSPHERE_ZOOM=2.75`、左右子球中心和变换矩阵定义了递归几何骨架。

`sdBaseUV(p)` 是局部几何 SDF。它用 `cpCirc` 求点到圆弧/管状链接的最近点，判断当前点属于左链接、右链接还是父级链接，并返回距离和 UV。父级链接会通过左子空间的逆变换回接，形成 Alexander horned sphere 的自相似套接关系。

`march(p,nv)` 不做普通固定步 raymarch，而是在递归球层级间穿梭。射线先裁到根球，循环中测试当前层的局部物体命中、左右子球入口和当前球出口。进入子球时 push branch 并把射线变换到缩放后的子空间；离开时 pop 回父空间。命中后再把位置/法线变回世界空间，并返回分支深度和 UV。

相机用 `camConfig` 做无限缩放路径，朝向一个极限点推进，缩放系数按 `1/SUBSPHERE_ZOOM` 的幂变化。材质颜色随递归深度平滑循环，并叠加黑色脉冲、Blinn 高光、天空反射和少量自发光。Image pass 读取 Buffer A，用 alpha 深度混雾，再比较邻域 alpha 做暗色 outline。

### 教学拆解建议

- 标签建议：recursive geometry、Alexander horned sphere、bit stack、subspace transform、infinite zoom、outline postprocess。
- 手册中建议画出 branch stack 进入左/右子球和返回父空间的状态机。
- 可与普通 fractal folding 区分：本条显式管理层级入口/出口，不只是重复折叠坐标。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：参考样本。

学习说明：

一个递归拓扑几何的无限缩放 shader。它用 bit stack 表示当前递归分支，在左右子球和父空间之间变换射线，命中局部管状 SDF 后按递归深度着色，并在后处理加入雾与边缘描线。

学习要点：
- 这篇是递归拓扑几何追踪，不是普通 fractal folding；射线需要显式管理进入/离开子空间的层级状态。
- `pushBranch/popBranch` 用整数 bit stack 表示当前左/右分支路径，不必展开所有递归实例。
- `makeT` 根据分支 bits 累积当前子空间的正/逆变换、缩放和 origin，是进入局部几何前的坐标桥。
- `march` 在根球、左右子球入口、当前球出口和局部管状 SDF 命中之间切换，像一个递归状态机。
- `sdBaseUV/cpCirc` 只描述局部管状连接；无限角球体来自层级入口/出口变换，而不是局部 SDF 复杂。
- Buffer A 把颜色和递归深度写出，Image pass 用 alpha depth 做雾、outline 和 vignette，pass 职责清晰。
- 分支深度必须截断，几何变换高度特化，复用到其他递归结构需要重新推导。

练习方向：
- 第一阶段先画二维状态图：根球、左子球、右子球、父空间出口，以及 push/pop 的 branch stack 变化。把分支 bit、当前深度、父空间 origin、进入点和退出点写清楚，作为读代码前的路线图。
- 第二阶段实现一个最小递归球层级，只检测进入/退出子球，不画复杂 horn tube。用颜色显示当前递归深度和左右分支，确认射线能在子空间和父空间之间正确往返。
- 第三阶段给 traversal 加事件日志调试：每次进入子球、返回父空间、命中局部结构或超过最大深度时输出不同颜色。Alexander horned sphere 的难点不是单个 SDF，而是显式层级状态。
- 第四阶段加入局部 tube/arc SDF，确认命中后如何把位置、法线和 UV 从子空间变回世界空间。这个阶段要把局部几何距离和层级 traversal 分开调试，避免一处错误污染全部分支。
- 第五阶段把递归深度、分支方向和局部参数写进 alpha 或单独通道，用后处理做 fog、outline 和深度暗化。对比 Buffer A 负责结构数据、Image pass 负责包装效果的职责划分。
- 第六阶段做深度截断实验：最大递归深度设为 2、4、8、12，并记录细节量、性能、闪烁和无限缩放错觉的变化。这个练习能解释自相似结构为什么必须截断。
- 第七阶段和 Mandelbulb、Menger sponge 等无状态坐标折叠对照。这里依赖显式入口/出口状态机和 branch stack，不能简单理解成“循环折叠坐标就行”。
- 第八阶段写可迁移总结：这种方法适合嵌套空间、门户式 traversal 和递归拓扑演示；不适合当作常规 fractal SDF 入门，因为认知负担主要在层级控制流。

## 其他信息

### 可复用技巧

- 递归几何可用分支 bit stack 表示路径，不必真的展开所有实例。
- 射线进入子空间时变换坐标，退出时回到父空间，是无限结构追踪的关键模式。
- 局部 SDF + 层级 sphere entry/exit，比全局暴力 raymarch 更适合自相似几何。
- 把 log/depth 写入 alpha，可让后处理直接做雾和轮廓。

### 局限

- 几何与变换关系高度特化，复用到其他递归结构需要重新推导。
- 分支深度有限，远处无限细节仍需截断。
- 交互鼠标路径只影响观察，不改变拓扑本身。

### 二次复查记录

这条应放进“递归几何追踪：分支 bit stack、子空间变换与后处理深度”章节。它不把 Alexander horned sphere 展开成大量实例，而是用 `pushBranch/popBranch` 维护左/右递归路径，用整数 bit stack 表示当前位于哪条子球分支。

`makeT` 根据分支路径累积正/逆变换和 origin；`march` 在根球、左右子球和父空间出口之间切换。进入子球时 push branch 并把射线变换到缩放后的子空间，离开时 pop 回父空间。局部几何由 `sdBaseUV` 和 `cpCirc` 描述管状连接，命中后再把位置、法线和 UV 变回世界空间。

Image pass 的职责也清楚：Buffer A 把颜色和递归深度写出，alpha 用作 depth/log 信息；Image pass 用 alpha 做 fog，邻域比较 alpha 做黑色 outline，再叠 vignette。手册中应把它列为“无限/自相似几何不能靠暴力展开，必须在射线追踪过程中管理层级状态”的高级案例。

### 质量审计记录

审计结论：这是一个高级递归几何追踪案例，源码没有明确统一许可证。它的核心价值在于用 bit stack 和子空间变换追踪 Alexander horned sphere，而不是暴力展开实例或单纯折叠坐标。

教学拆解应画状态机：射线在根球内测试局部管状 SDF、左右子球入口和当前球出口；进入子球时 `pushBranch` 并应用缩放/变换，离开时 `popBranch` 回到父空间。`sdBaseUV/cpCirc` 提供局部管状几何，Buffer A 的 alpha 深度再供 Image pass 做雾和 outline。

质量边界：层级深度必须截断，几何变换高度特化；它不是通用 fractal folding 模板。手册中应把它放在递归几何高级章节，并和 Escher 的 uv 递归区分。
