# LIGHTNING

```yaml
id: WscyWB
name: LIGHTNING
author: alro
source_url: https://www.shadertoy.com/view/WscyWB
local_folder: assets/love-top-1000/000162-WscyWB-LIGHTNING
render_sample: artifacts/render-samples/WscyWB-LIGHTNING.png
deep_status: reviewed_code_local_preview_issue_lightning_cloud
```

## 视觉判断

本地截图接近白屏/过曝，没有稳定显示源码描述中的雷电和云层结构。结合代码看，它依赖 Buffer A 相机状态、噪声纹理、蓝噪声和雷击时间窗口；当前样本标记为本地预览异常，源码按完整逻辑整理。

## 代码理解

两 pass。Common 只放 MIT license。Buffer A 在前四个像素存鼠标方向、相机位置、分辨率变化和鼠标按下状态；默认相机距离 `CAMERA_DIST=65`，朝向云层中心 `(0,20,0)`。

Image pass 由两部分组成：雷电 SDF/glow 和体积云。雷电部分把闪电建模成随噪声弯曲的 capped cylinder。`getSDF(p)` 最多生成 3 条 bolt，每条按 hash 判断是否在当前 strike 周期中出现，再随机选择 xz 落点。`progress` 控制闪电从云层向下推进，半径在接触瞬间短暂变粗；x/z 偏移由沿 y 的 fbm 产生。

`distanceToScene` 对雷电 SDF raymarch 32 步。因为 cylinder 被噪声扭曲，步长用距离的一半保守推进，同时沿路累积 `getGlow(dist,.01,.8)*boltColour`。函数还把若干 bolt 的 xz 位置写到全局变量，供云内闪光使用。

云层用 AABB 限定在 y=20..40、横向约 20 的盒体内。`clouds(p)` 通过上下半球形密度、按高度 round 的 top/bottom、粗细 Perlin 噪声削减，形成 anvil cloud。`lightRay` 朝太阳方向采样 6 步，用 Beer-Lambert 和 powder term 估计入射光。

`mainRay` 沿视线采样 24 步体积云。如果密度大于 0，就叠加太阳散射、按高度变化的环境光，以及来自随机内部光源和 bolt exit point 的蓝白闪光。主函数先计算背景天空和太阳，再决定 lightning glow 在云前还是云后叠加，最后 ACES/gamma。

## 重写简介

一个雷暴体积云 shader。它用噪声扭曲的 capped cylinder 表示闪电主干，用 glow raymarch 累积电光，再在 anvil cloud 体积 raymarch 中加入雷击出口点和内部闪光照明。

## 可复用技巧

- 闪电可以用沿高度变化的 1D fbm 偏移 cylinder，比直接画折线更容易参与 SDF march。
- 体积云内部光源不必真实求全局照明，按 bolt 落点和随机源位置加入局部衰减即可产生闪光感。
- 蓝噪声加时间 golden-ratio offset 能降低低步数体积采样的条带。

## 局限

- 本地预览过曝/白屏，当前样本不能证明最终视觉。
- 雷击是强时间窗口事件，截图时刻和 buffer 初始化都会显著影响能否看到主体。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 preview issue、multi-pass feedback、volumetric cloud/lightning 主题和时间窗口事件；需要记录雷击触发、相机状态和体积云链路。
- Pass / 状态结构：Buffer A 在前四个像素保存 mouse、camera position、resolution changed 和 mouse-down，默认相机围绕 `(0,20,0)` 云层。Image 用 `getSDF` 生成最多 3 条噪声扭曲 capped-cylinder bolt，`progress` 控制从云层向下推进，`distanceToScene` 32 步保守 march 并累积 glow。云层用 AABB、anvil cloud density、Perlin noise、`lightRay`、Beer-Lambert、powder term 和 Henyey-Greenstein；`mainRay` 把太阳散射、内部随机闪光、bolt exit point 光源和背景天空合成。
- 资源判断：没有模型资源；依赖 Buffer A 相机状态和 blue-noise texture。没有外部媒体缺口。
- 当前预览问题：白屏/过曝可能来自雷击时间窗口、曝光、Buffer A 状态或 blue-noise 初始化；需要按固定时间点导出多帧。
- 后续排查动作：导出雷击前/推进中/接触瞬间三帧，另导出禁用 glow 和禁用云层对照；知识库拆“noise-warped cylinder lightning SDF”“volumetric cloud internal lightning lighting”“time-window event preview strategy”三个条目。

## 质量审计记录

审计日期：2026-07-08

主分类可以保留“宇宙与科幻 / 能量场_激光_等离子”，但教学主线应放在“火焰、闪电与能量线”并强关联“云、雾、烟与体积积分”。画面主体是从雷云中劈出的闪电：闪电 SDF/glow 和 anvil cloud 内部照明缺一不可。

技术标签保留“SDF_Raymarching”“体积渲染”“fBM_多层噪声”“Domain Warping”“Bloom_Glow”“蓝噪声/抗锯齿”“多 Pass 管线”“反馈 Buffer”“鼠标”。这里的多 pass 只是相机状态 Buffer A + Image，核心不是历史累积，而是让相机状态稳定地跨帧读取。

教学定位：这条应作为“事件型体积效果”的案例。普通云 shader 只需要稳定积分；这条还要处理雷击的时间窗口、bolt 位置记忆、云内局部光源和截图时刻。前端本地样张白屏时，应提示它是曝光/事件窗口/状态初始化问题，而不是把 shader 误判为纯白抽象图。
