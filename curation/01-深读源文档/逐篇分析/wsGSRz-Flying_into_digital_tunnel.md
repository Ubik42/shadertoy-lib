# Flying into digital tunnel

```yaml
id: wsGSRz
name: Flying into digital tunnel
author: jaszunio15
source_url: https://www.shadertoy.com/view/wsGSRz
local_folder: assets/love-top-1000/000123-wsGSRz-Flying_into_digital_tunnel
thumbnail: assets/love-top-1000/000123-wsGSRz-Flying_into_digital_tunnel/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_digital_tunnel_cc_by_3
```

## 简介

一个清楚的程序化数字隧道。它用重复细 box 作为光线段，再通过圆柱边界裁剪成管道，最后在 raymarch 过程中累积颜色和雾，制造高速飞行的运动图形效果。

## 视觉理解

画面是高速飞入的数字隧道：橙色和青蓝色线段沿镜头方向拉伸，中心有强烈透视收束和雾化 bloom，类似 stock motion graphic 的科技穿梭通道。

原始标签包括：sdf, digital, tunel, stockchallenge。描述说明它是 Shutterstock challenge，并给出 timelapse 和参考 stock video 链接。

## 代码理解与教学拆解

### 当前代码阅读

这是 Common + Image 的结构。Common 定义常量、hash 函数和 rotation helper；Image pass 完成重复盒体 SDF、圆柱边界和镜头飞行。

`repeatBoxSDF(point)` 先按 `LINE_SPACE` 和 `LINE_LENGTH` 找当前所在网格 cell，再遍历附近 3x3x3 个 cell。每个 cell 使用 `hash33()` 生成偏移、长度和颜色，创建一个非常细的 box 线段；函数返回最近线段的颜色和距离。

`objectSDF(point)` 先用 `spaceBounding(point)` 给通道中心线增加 z 方向弯曲，再把重复线段和外部圆柱 `BOUNDING_CYLINDER`、内部空洞 `INSIDE_CYLINDER` 做 `max()` 交集，形成中间空、外圈有线段的管道。

`rayMarch()` 不是只找一次命中，而是在 60 步内沿 SDF 步进时持续累加近场颜色：距离越接近线段、越靠近镜头雾范围，颜色贡献越强。`mainImage()` 根据当前时间构造沿隧道中心移动的相机，并用前后两个时间点的中心差值推导飞行方向，保证相机沿弯曲通道朝前。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |

### 教学拆解建议

- 与其它 tunnel / warp speed 条目建立交叉引用。
- 前端索引加入 `digital tunnel`, `repeated boxes`, `cylindrical clipping`, `cc-by-3`。
- 可补动态图或多帧截图，静态图难以体现沿路径飞行。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：火焰、极光、闪电、等离子与能量线、SDF 基元、布尔组合与 Raymarching。难度 4，定位：核心样本。

学习说明：

一个清楚的程序化数字隧道。它用重复细 box 作为光线段，再通过圆柱边界裁剪成管道，最后在 raymarch 过程中累积颜色和雾，制造高速飞行的运动图形效果。

学习要点：
- 这篇是 repeated box digital tunnel：无限线段不是数组资源，而是由当前点附近 3x3x3 cell 的 hash 候选生成。
- `repeatBoxSDF` 用 `LINE_SPACE/LINE_LENGTH/LINE_WIDTH` 定义细 box 光线段，hash 决定偏移、长度和颜色。
- `objectSDF` 用外圆柱和内圆柱与线段场做相交裁剪，形成中间空、外圈有线段的可飞行管道。
- `spaceBounding` 给通道中心线加弯曲；先关闭它能得到最小直隧道，再恢复路径弯曲。
- `rayMarch` 在推进过程中持续累积近场 glow 和雾，而不是只等待最终表面命中。
- 相机朝向来自当前路径点和未来路径点差分，保证镜头沿弯曲通道向前飞。
- 它和屏幕空间 warp-speed 不同：这里存在真实 SDF 空间、圆柱边界和可调线段几何。

练习方向：
- 固定 `spaceBounding=0`，先做直圆柱隧道，单独显示外圆柱、内圆柱和两者相交后的中空管道 mask。这个练习用于确认通道形体本身成立，再添加线段。
- 在直隧道中实现 `repeatBoxSDF`，只搜索当前点附近 3x3x3 cell，并输出最近线段距离、cell id 和 hash 颜色。先把线段宽度放大，验证局部重复逻辑，再缩回细线。
- 加入 march 过程中的 glow 累积，对比“只在命中点上色”和“沿程按距离持续累积”的速度感。记录线段很细时，为什么后者更容易形成数字隧道的雾化光带。
- 恢复弯曲路径，并用当前点/未来点差分构建相机朝向，检查镜头是否贴合通道中心。额外输出相机当前位置、未来中心和 look direction，避免镜头在弯道处穿出管道。
- 暴露 `LINE_SPACE`、`LINE_WIDTH`、`LINE_LENGTH`、颜色 hash、雾强度和 glow 衰减参数，做三套数字隧道风格变体：稀疏数据线、密集光纤、强雾穿梭。
- 做速度感对照。保持几何不变，只改变相机推进速度、fog 衰减、glow trail 和远处亮度，记录哪些参数真的增加飞行感。几何隧道不是靠屏幕拉伸，而是靠沿路径穿过重复小几何。
- 做一个与屏幕空间 warp-speed 的对照：保留同样相机速度，一版使用真实 SDF 线段管道，一版只做屏幕放射线。总结几何隧道在遮挡、弯曲路径和空间感上的优势。
- 文档中保留 CC BY 3.0 署名要求；分类应是 repeated box digital tunnel / march glow accumulation，不是普通屏幕空间速度线。

## 其他信息

### 可复用技巧

- 对无限隧道，重复空间 + 附近 cell 搜索比真正存储线段数组更适合 shader。
- 外圆柱和内圆柱可用 `max()` 与线段 SDF 相交，快速得到管道形状。
- 相机方向可以由“当前中心到未来中心”的差分得到，适合沿弯曲路径飞行。
- 在 march 过程中持续累积近场 glow，比只在命中点上色更适合线状光隧道。

### 局限

- 没有真实 motion blur，速度感主要来自线段透视和雾化 bloom。
- 颜色和线段密度完全由 hash 控制，艺术可控性有限。
- 授权为 CC BY 3.0，复用时需要署名。

### 二次复查记录

### 学习定位

这是“重复空间 + 圆柱裁剪 + 路径相机”的清晰教学样本。它适合用来解释数字隧道为什么不需要真实线段数组：只要在局部 cell 附近搜索少量重复 box，就能获得无限延展的光线阵列。

### 源码确认

`common.glsl` 定义 `LINE_LENGTH`、`LINE_SPACE`、`LINE_WIDTH`、`BOUNDING_CYLINDER` 和 `INSIDE_CYLINDER`。Image pass 的 `repeatBoxSDF` 在当前点附近 3x3x3 cell 内查找最近线段，并用 `hash33` 决定偏移、长度和颜色。`objectSDF` 把线段场与外圆柱/内圆柱做相交裁剪，`spaceBounding` 让隧道中心弯曲，`rayMarch` 在推进时累积 glow 和雾。相机方向由当前位置、上一点和未来点差分构建。

### 和相邻案例的区别

和 Neon Tunnel 相比，它的结构更“线框数据化”，重复 box 是主体，glow 是附加积累；Neon Tunnel 则更像能量管道，表面命中不是重点。和普通 warp-speed 后处理相比，它有真实 SDF 空间和圆柱边界，不只是屏幕空间放射线。

### 学习建议

读源码时先固定 `spaceBounding` 为零，理解直隧道里的重复 box；再恢复路径函数，观察相机如何沿弯曲中心飞行。扩展时优先暴露 `LINE_SPACE`、`LINE_WIDTH` 和颜色 hash 参数。授权为 CC BY 3.0，复用需要保留署名信息。

### 质量审计记录

审计结论：这是 CC BY 3.0 的 repeated box 数字隧道案例，应放在 geometry.space-repetition-folding / repeated line tunnel 节点。它比纯屏幕 warp-speed 更有几何性：线段来自局部 cell 搜索的细 box SDF，再被圆柱边界裁剪成可飞行管道。

教学拆解应先固定直隧道：`repeatBoxSDF()` 在当前点附近 3x3x3 cell 搜索，用 `hash33` 给每个 cell 决定线段偏移、长度和颜色；`objectSDF()` 用外圆柱和内圆柱与线段场做相交，保留中空管道；`spaceBounding()` 让隧道中心弯曲。`rayMarch()` 不是只在命中点上色，而是在推进中按距离持续累积 glow 和雾；相机方向由当前路径点和未来路径点差分得到，保证沿弯曲通道飞行。

质量边界：没有真实 motion blur，线段艺术控制主要靠 hash 参数。手册中应把它作为“重复小几何 + 圆柱裁剪 + march 累积 glow”的清晰样本，并保留 CC BY 署名要求。
