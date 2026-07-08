# [SH16B]Escape

```yaml
id: 4lcGWr
name: "[SH16B]Escape"
author: EvilRyu
source_url: https://www.shadertoy.com/view/4lcGWr
local_folder: assets/love-top-1000/000168-4lcGWr-_SH16B_Escape
render_sample: artifacts/render-samples/4lcGWr-_SH16B_Escape.png
deep_status: reviewed_code_local_preview_issue_depth_blur
```

## 视觉判断

本地截图几乎是纯白画面，只能看到很弱的边缘变化，不能代表原作。源码显示这个作品依赖 Buffer A 输出走廊场景和 alpha 深度，Image pass 再用深度驱动径向 motion blur；当前预览更像是 Buffer 到 Image 的链路或深度值没有按原作稳定工作。

## 代码理解

Buffer A 是完整的 SDF 隧道场景。`path(z)` 用正弦横向摆动定义轨道中心线，`map` 在局部路径坐标里组合圆形隧道壁、两侧轨道/电缆、小圆柱、箱体和灯带，并用全局 `matid` 区分材质。`intersect` 做 128 步 raymarch，命中距离同时写入 alpha，供后处理使用。

着色阶段用三平面纹理 `texcube` 给隧道和道具贴噪声纹理，再叠加法线、AO、漫反射、镜面和灯光。相机沿路径以 `iTime*8` 前进，视线也沿路径前方取样，因此原作应该是高速逃离通道。

Image pass 不重新渲染几何，而是读取 `iChannel2` 的 Buffer A。它借鉴 mu6k 的 motion blur：先读当前像素的颜色和深度 `fb.w`，用 `1/fb.w*.1` 控制模糊幅度，再用噪声扰动后的 5 个径向缩放坐标采样，最后做 gamma 和混合。

## 重写简介

一个高速隧道逃离场景。核心是先用 raymarch 生成带深度的 SDF 通道，再在后处理里根据深度做径向拖影，模拟飞速前进的压迫感。

## 可复用技巧

- 多 pass 后处理可以把 raymarch 命中距离写进 alpha，后续按深度控制 blur、fog 或曝光。
- 隧道类场景适合先用 `path(z)` 定义中心线，再把采样点减去路径偏移，几何就能自然沿轨道弯曲。
- 小型 demoscene 场景可用全局 `matid` 在 distance function 中传递材质编号，减少结构体开销。

## 局限

- 当前本地预览是异常白屏，知识库保留源码判断，但视觉归纳不能按截图展开。
- 作品对 Buffer A 的 alpha 深度和 Image pass 输入顺序敏感，本地渲染器后续需要重点复查该类后处理链路。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 preview issue、multi-pass feedback、体积/高速通道主题和深度驱动后处理；需要明确白屏问题集中在 Buffer A 到 Image 的 alpha/depth 链路。
- Pass / 状态结构：Buffer A 用 `path(z)` 定义弯曲隧道中心线，`map` 在局部路径坐标里组合隧道壁、轨道、电缆、圆柱、箱体和灯带，并通过全局 `matid` 传材质；`intersect` 进行 128 步 raymarch，命中距离写入 alpha。`texcube`、AO、漫反射、镜面和灯带构成通道材质。Image pass 读取 Buffer A 的 `fb.w` 深度，用 `1./fb.w*.1` 控制径向 motion blur 幅度，并用噪声扰动的 5 个缩放坐标采样。
- 资源判断：没有模型资源；依赖两张纹理、Buffer A 颜色+alpha 深度和 Image pass 后处理。白屏更像 alpha/depth、buffer channel 或 post 输入顺序问题。
- 当前预览问题：需要先看 Buffer A 原始输出是否正常，再看 Image pass 的 `fb.w` 是否接近 0 造成过曝/过强 blur。
- 后续排查动作：导出 Buffer A RGB/alpha、Image 禁用 blur 版和原始 blur 版；知识库拆“curved path SDF tunnel”“depth alpha as motion-blur control”“post pass failure diagnosis for feedback buffers”三个条目。

## 质量审计记录

审计日期：2026-07-08

主分类保持“材质与物体 / 建筑_城市_室内”下的隧道/通道场景；学习地图更适合放在“后处理 / 深度驱动速度感”节点。它的价值不在复杂建筑建模，而在 Buffer A 的 SDF 通道与 Image pass 的深度径向拖影如何组合。

技术标签保留“SDF_Raymarching”“曲线_线段距离/路径中心线”“纹理采样”“Blur_Gaussian_Bokeh / motion blur”“色调映射”“法线_阴影_AO”“多 Pass 管线”“反馈 Buffer”“预览异常待排查”。移除体积云/体积散射误判：源码只有按 `tdist` 做的指数雾化和后处理拖影，没有云层密度积分或参与介质光照。

教学定位：这条适合和普通 tunnel raymarch 分开讲。普通隧道案例重点是 `path(z)` 和局部坐标，这条的重点是把 raymarch 命中距离写入 alpha，再让后处理根据 `1/fb.w` 控制径向采样幅度。它也适合作为本地渲染器调试样本：白屏能直接暴露 buffer channel、alpha depth 和 pass 输入顺序问题。
