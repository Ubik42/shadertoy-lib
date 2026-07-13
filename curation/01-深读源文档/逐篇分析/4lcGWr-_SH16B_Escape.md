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

## 简介

一个高速隧道逃离场景。核心是先用 raymarch 生成带深度的 SDF 通道，再在后处理里根据深度做径向拖影，模拟飞速前进的压迫感。

## 视觉理解

本地截图几乎是纯白画面，只能看到很弱的边缘变化，不能代表原作。源码显示这个作品依赖 Buffer A 输出走廊场景和 alpha 深度，Image pass 再用深度驱动径向 motion blur；当前预览更像是 Buffer 到 Image 的链路或深度值没有按原作稳定工作。

## 代码理解与教学拆解

### 当前代码阅读

Buffer A 是完整的 SDF 隧道场景。`path(z)` 用正弦横向摆动定义轨道中心线，`map` 在局部路径坐标里组合圆形隧道壁、两侧轨道/电缆、小圆柱、箱体和灯带，并用全局 `matid` 区分材质。`intersect` 做 128 步 raymarch，命中距离同时写入 alpha，供后处理使用。

着色阶段用三平面纹理 `texcube` 给隧道和道具贴噪声纹理，再叠加法线、AO、漫反射、镜面和灯光。相机沿路径以 `iTime*8` 前进，视线也沿路径前方取样，因此原作应该是高速逃离通道。

Image pass 不重新渲染几何，而是读取 `iChannel2` 的 Buffer A。它借鉴 mu6k 的 motion blur：先读当前像素的颜色和深度 `fb.w`，用 `1/fb.w*.1` 控制模糊幅度，再用噪声扰动后的 5 个径向缩放坐标采样，最后做 gamma 和混合。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：SDF 基元、布尔组合与 Raymarching、多 Pass 管线、反馈 Buffer 与时间累积、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 4，定位：核心样本。

学习说明：

一个高速隧道逃离场景。核心是先用 raymarch 生成带深度的 SDF 通道，再在后处理里根据深度做径向拖影，模拟飞速前进的压迫感。

学习要点：
- 这条是 SDF 通道场景 + alpha 深度径向 motion blur 的多 pass 案例，本地白屏主要服务于后处理链路诊断。
- Buffer A 用 `path(z)` 定义弯曲中心线，采样点减去路径偏移后，隧道、轨道和电缆自然沿轨道弯曲。
- `map` 通过全局 `matid` 在 distance function 中传递材质编号，适合小型 demoscene 压缩写法。
- Buffer A 把 raymarch 命中距离写入 alpha，Image pass 读取 `fb.w` 并用 `1/fb.w` 控制径向 blur 强度。
- 这类 shader 的前端调试应先看 Buffer A RGB/alpha，再看禁用 blur 的 Image，最后才看完整后处理。

练习方向：
- 第一阶段写弯曲隧道 SDF。定义 `path(z)`，把采样点减去路径中心线，再在局部路径坐标中摆放墙、轨道、电缆、箱体和灯带；单独输出局部坐标和路径偏移，确认通道几何随路径弯曲。
- 第二阶段建立材质调试。将材质 ID 写成调试色，验证全局 `matid` 是否和最近距离同步；逐个打开隧道壁、轨道、灯带、道具和背景，检查最近距离切换时材质不会错配。
- 第三阶段输出深度 alpha。把 raymarch 命中距离写入 alpha，并在最终 pass 单独显示 alpha 深度图；测试未命中、近处命中、远处命中三种情况，确保 `fb.w` 不会意外接近 0、全白或未初始化。
- 第四阶段实现径向速度 blur。用 alpha 深度控制 5 到 8 次径向缩放采样，分别比较固定 blur、按 `1/fb.w` blur、禁用 blur 和过强 blur 四版，理解深度驱动后处理如何增强高速逃离感。
- 第五阶段拆雾化和拖影。分别显示 Buffer A 原始 RGB、alpha depth、指数雾、Image blur 和最终 tone map，确认白屏或过曝来自哪一层。这个条目适合做多 pass 后处理链路排查。
- 第六阶段制造故障样本。故意让 alpha 接近 0、通道绑定错误、Buffer A 未写入或 blur 采样越界，观察白屏、过曝、过强 blur 和黑屏如何发生，整理排查流程。
- 第七阶段做 tunnel 对照。和普通 path tunnel、square tunnel、radial blur 后处理案例对照：本例重点是 SDF 通道场景与 alpha depth motion blur 的组合。
- 第八阶段写预览边界。当前本地白屏是预览链路问题，核心教学价值在 path(z) 通道、材质 id、alpha depth 和深度驱动径向拖影。
- 增加 Buffer A tunnel inspector。显示 `path(z)` 中心线、局部路径坐标、SDF 部件、材质 id、命中距离、alpha depth 和原始 RGB。
- 做 depth-motion-blur 面板。展示 `fb.w` 深度、`1/fb.w` blur 强度、径向采样坐标、噪声扰动、5 次采样颜色和最终拖影。
- 建白屏故障诊断。提供 Buffer A RGB、Buffer A alpha、Image 禁用 blur、Image 原始 blur、通道绑定和 alpha 接近 0 的对照页。
- 做高速通道分层。分别开启路径弯曲、隧道壁、轨道/电缆、灯带、纹理、雾、深度 blur 和 gamma，说明速度感来自几何运动与后处理组合。
- 前端展示建议：提供 BufferA RGB/alpha previews、path-tunnel SDF layer toggles、material-id debugger、depth-radial-blur graph、post-failure diagnosis panel 和“深度驱动高速通道非体积云/普通截图案例”提示。

## 其他信息

### 可复用技巧

- 多 pass 后处理可以把 raymarch 命中距离写进 alpha，后续按深度控制 blur、fog 或曝光。
- 隧道类场景适合先用 `path(z)` 定义中心线，再把采样点减去路径偏移，几何就能自然沿轨道弯曲。
- 小型 demoscene 场景可用全局 `matid` 在 distance function 中传递材质编号，减少结构体开销。

### 局限

- 当前本地预览是异常白屏，知识库保留源码判断，但视觉归纳不能按截图展开。
- 作品对 Buffer A 的 alpha 深度和 Image pass 输入顺序敏感，本地渲染器后续需要重点复查该类后处理链路。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括预览受限、多 pass 反馈、体积/高速通道主题和深度驱动后处理；需要明确白屏问题集中在 Buffer A 到 Image 的 alpha/depth 链路。
- Pass / 状态结构：Buffer A 用 `path(z)` 定义弯曲隧道中心线，`map` 在局部路径坐标里组合隧道壁、轨道、电缆、圆柱、箱体和灯带，并通过全局 `matid` 传材质；`intersect` 进行 128 步 raymarch，命中距离写入 alpha。`texcube`、AO、漫反射、镜面和灯带构成通道材质。Image pass 读取 Buffer A 的 `fb.w` 深度，用 `1./fb.w*.1` 控制径向 motion blur 幅度，并用噪声扰动的 5 个缩放坐标采样。
- 资源判断：没有模型资源；依赖两张纹理、Buffer A 颜色+alpha 深度和 Image pass 后处理。白屏更像 alpha/depth、buffer channel 或 post 输入顺序问题。
- 预览边界：需要先看 Buffer A 原始输出是否正常，再看 Image pass 的 `fb.w` 是否接近 0 造成过曝/过强 blur。
- 调试建议：导出 Buffer A RGB/alpha、Image 禁用 blur 版和原始 blur 版；知识库拆“curved path SDF tunnel”“depth alpha as motion-blur control”“post pass failure diagnosis for feedback buffers”三个条目。

### 质量审计记录

审计日期：2026-07-08

主分类保持“材质与物体 / 建筑_城市_室内”下的隧道/通道场景；学习地图更适合放在“后处理 / 深度驱动速度感”节点。它的价值不在复杂建筑建模，而在 Buffer A 的 SDF 通道与 Image pass 的深度径向拖影如何组合。

技术标签保留“SDF_Raymarching”“曲线_线段距离/路径中心线”“纹理采样”“Blur_Gaussian_Bokeh / motion blur”“色调映射”“法线_阴影_AO”“多 Pass 管线”“反馈 Buffer”“本地预览受限”。移除体积云/体积散射误判：源码只有按 `tdist` 做的指数雾化和后处理拖影，没有云层密度积分或参与介质光照。

教学定位：这条适合和普通 tunnel raymarch 分开讲。普通隧道案例重点是 `path(z)` 和局部坐标，这条的重点是把 raymarch 命中距离写入 alpha，再让后处理根据 `1/fb.w` 控制径向采样幅度。它也适合作为本地渲染器调试样本：白屏能直接暴露 buffer channel、alpha depth 和 pass 输入顺序问题。
