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
draft_source: curation/generated/shaders/wsGSRz-Flying_into_digital_tunnel.md
```

## 视觉判断

画面是高速飞入的数字隧道：橙色和青蓝色线段沿镜头方向拉伸，中心有强烈透视收束和雾化 bloom，类似 stock motion graphic 的科技穿梭通道。

原始标签包括：sdf, digital, tunel, stockchallenge。描述说明它是 Shutterstock challenge，并给出 timelapse 和参考 stock video 链接。

## 代码理解

这是 Common + Image 的结构。Common 定义常量、hash 函数和 rotation helper；Image pass 完成重复盒体 SDF、圆柱边界和镜头飞行。

`repeatBoxSDF(point)` 先按 `LINE_SPACE` 和 `LINE_LENGTH` 找当前所在网格 cell，再遍历附近 3x3x3 个 cell。每个 cell 使用 `hash33()` 生成偏移、长度和颜色，创建一个非常细的 box 线段；函数返回最近线段的颜色和距离。

`objectSDF(point)` 先用 `spaceBounding(point)` 给通道中心线增加 z 方向弯曲，再把重复线段和外部圆柱 `BOUNDING_CYLINDER`、内部空洞 `INSIDE_CYLINDER` 做 `max()` 交集，形成中间空、外圈有线段的管道。

`rayMarch()` 不是只找一次命中，而是在 60 步内沿 SDF 步进时持续累加近场颜色：距离越接近线段、越靠近镜头雾范围，颜色贡献越强。`mainImage()` 根据当前时间构造沿隧道中心移动的相机，并用前后两个时间点的中心差值推导飞行方向，保证相机沿弯曲通道朝前。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |

## 重写简介

一个清楚的程序化数字隧道。它用重复细 box 作为光线段，再通过圆柱边界裁剪成管道，最后在 raymarch 过程中累积颜色和雾，制造高速飞行的运动图形效果。

## 可复用技巧

- 对无限隧道，重复空间 + 附近 cell 搜索比真正存储线段数组更适合 shader。
- 外圆柱和内圆柱可用 `max()` 与线段 SDF 相交，快速得到管道形状。
- 相机方向可以由“当前中心到未来中心”的差分得到，适合沿弯曲路径飞行。
- 在 march 过程中持续累积近场 glow，比只在命中点上色更适合线状光隧道。

## 局限

- 没有真实 motion blur，速度感主要来自线段透视和雾化 bloom。
- 颜色和线段密度完全由 hash 控制，艺术可控性有限。
- 授权为 CC BY 3.0，复用时需要署名。

## 后续复查重点

- 与其它 tunnel / warp speed 条目建立交叉引用。
- 前端索引加入 `digital tunnel`, `repeated boxes`, `cylindrical clipping`, `cc-by-3`。
- 可补动态图或多帧截图，静态图难以体现沿路径飞行。

## 二次复查记录

### 学习定位

这是“重复空间 + 圆柱裁剪 + 路径相机”的清晰教学样本。它适合用来解释数字隧道为什么不需要真实线段数组：只要在局部 cell 附近搜索少量重复 box，就能获得无限延展的光线阵列。

### 源码确认

`common.glsl` 定义 `LINE_LENGTH`、`LINE_SPACE`、`LINE_WIDTH`、`BOUNDING_CYLINDER` 和 `INSIDE_CYLINDER`。Image pass 的 `repeatBoxSDF` 在当前点附近 3x3x3 cell 内查找最近线段，并用 `hash33` 决定偏移、长度和颜色。`objectSDF` 把线段场与外圆柱/内圆柱做相交裁剪，`spaceBounding` 让隧道中心弯曲，`rayMarch` 在推进时累积 glow 和雾。相机方向由当前位置、上一点和未来点差分构建。

### 和相邻案例的区别

和 Neon Tunnel 相比，它的结构更“线框数据化”，重复 box 是主体，glow 是附加积累；Neon Tunnel 则更像能量管道，表面命中不是重点。和普通 warp-speed 后处理相比，它有真实 SDF 空间和圆柱边界，不只是屏幕空间放射线。

### 学习建议

读源码时先固定 `spaceBounding` 为零，理解直隧道里的重复 box；再恢复路径函数，观察相机如何沿弯曲中心飞行。扩展时优先暴露 `LINE_SPACE`、`LINE_WIDTH` 和颜色 hash 参数。授权为 CC BY 3.0，复用需要保留署名信息。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/wsGSRz-Flying_into_digital_tunnel.md`
- Local folder: `assets/love-top-1000/000123-wsGSRz-Flying_into_digital_tunnel`
- Thumbnail: `assets/love-top-1000/000123-wsGSRz-Flying_into_digital_tunnel/thumbnail.jpg`

## 质量审计记录

审计结论：这是 CC BY 3.0 的 repeated box 数字隧道案例，应放在 geometry.space-repetition-folding / repeated line tunnel 节点。它比纯屏幕 warp-speed 更有几何性：线段来自局部 cell 搜索的细 box SDF，再被圆柱边界裁剪成可飞行管道。

教学拆解应先固定直隧道：`repeatBoxSDF()` 在当前点附近 3x3x3 cell 搜索，用 `hash33` 给每个 cell 决定线段偏移、长度和颜色；`objectSDF()` 用外圆柱和内圆柱与线段场做相交，保留中空管道；`spaceBounding()` 让隧道中心弯曲。`rayMarch()` 不是只在命中点上色，而是在推进中按距离持续累积 glow 和雾；相机方向由当前路径点和未来路径点差分得到，保证沿弯曲通道飞行。

质量边界：没有真实 motion blur，线段艺术控制主要靠 hash 参数。手册中应把它作为“重复小几何 + 圆柱裁剪 + march 累积 glow”的清晰样本，并保留 CC BY 署名要求。
