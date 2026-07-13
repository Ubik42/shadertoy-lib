# Extruded Video Image

```yaml
id: tsdXDB
name: Extruded Video Image
author: Shane
source_url: https://www.shadertoy.com/view/tsdXDB
local_folder: assets/love-top-1000/000159-tsdXDB-Extruded_Video_Image
render_sample: artifacts/render-samples/tsdXDB-Extruded_Video_Image.png
deep_status: reviewed_code_local_preview_issue
```

## 简介

一个把视频亮度转成 3D 挤出像素柱的 raymarch shader。它按网格采样输入视频，将亮度量化为高度，并在高对比区域自动细分小块，再用法线、阴影、AO 和 sparkle 做浮雕式视频画面。

## 视觉理解

历史本地截图几乎全黑，未能得到原本应有的 extruded video/image 画面。源码明确依赖 `iChannel0` 视频/图像输入；旧截图更像是输入资源缺失或视频帧不可用时的输出。读者应从“视频亮度如何变成 SDF 挤出高度”学习它，而不是按旧黑屏样张评价。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，但逻辑并不简单。注释说明它受 flockaroo 的 voxel video 启发，用 raymarched extrusion 做单 pass 版视频图像浮雕。源码默认开启 `SUBDIVIDE`、`SPARKLES` 和 `GRAYSCALE`，目标是把视频亮度变成立体方块高度。

`getTex(p)` 从 `iChannel0` 采样视频纹理，并做宽高适配和颜色平方；`hm(p)` 把采样色转成灰度高度。`blocks(q3)` 是核心建模函数：屏幕平面按 1/16 尺度分块，每个格子的高度来自对应视频像素。高度先量化到 15 级左右，再通过 IQ 风格 box SDF 和 `opExtrusion` 生成从地板向上的方形柱。

如果开启 `SUBDIVIDE`，函数还会采样当前大格四个角的高度。当高度差超过阈值时，把大格拆成四个小块，各自用对应高度挤出。这样平坦区域保持大像素块，高对比边缘自动细分，减少视频轮廓过糊。

`map(p)` 把地面和 blocks 合并，并记录 `gID`/`objID`。`trace` 用最多 64 步 raymarch，步长乘 0.7 稳定前进。命中后计算法线、软阴影、AO、灯光和相机光；物体颜色来自视频采样或灰度，高度块上还可用 hash 加闪烁 sparkles。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体。辅助关联：SDF 基元、布尔组合与 Raymarching、高度场追踪：海面、地形与单值表面。难度 4，定位：核心样本。

学习说明：

一个把视频亮度转成 3D 挤出像素柱的 raymarch shader。它按网格采样输入视频，将亮度量化为高度，并在高对比区域自动细分小块，再用法线、阴影、AO 和 sparkle 做浮雕式视频画面。

学习要点：
- 视频/图像的灰度可直接作为高度场或柱体 extrusion 数据。
- 大格按局部高度差自适应细分，能在成本固定时增强边缘细节。
- 对 box extrusion 使用 SDF raymarch，可把 2D 像素图变成立体建筑/浮雕。
- 用原图颜色回填物体表面，能保留视频内容识别度。
- 这是 media-driven geometry：视频帧先变成高度数据，再参与 SDF 建模，而不是普通视频滤镜。

练习方向：
- 第一阶段先做输入诊断。确认 `iChannel0` 视频帧非黑，输出原视频、画幅适配后 UV、采样边界和灰度值四联 debug；这类 shader 的黑屏往往来自视频帧上传或画幅适配，而不是 SDF 挤出算法本身。
- 第二阶段把视频变成 height map。将颜色转灰度，分别显示原始灰度、对比度拉伸后高度、暗部截断区域和边缘采样状态；学习重点是视频内容先被解释成数据，暗色但语义重要的区域会天然被压低。
- 第三阶段做最小柱体 extrusion。把高度量化成约 15 级，用 box SDF 按网格生成像素柱，暂时关闭 sparkle、AO、软阴影和复杂材质，只观察柱体高度是否跟随视频内容变化。
- 第四阶段实现自适应细分。比较大格四角高度差，当局部对比度超过阈值时把格子拆成四个小格；分别记录边缘清晰度、柱体数量、map 成本和 raymarch 步数，理解 `SUBDIVIDE` 是在固定视觉预算内优先照顾高频边界。
- 第五阶段恢复原图回填。用原视频颜色、灰度、伪彩高度三种方式给柱体表面着色，比较内容识别度和立体感；这一步能说明 media-driven geometry 不是简单把图像贴回去，而是用图像同时控制形体和材质。
- 第六阶段逐项加入空间读感。依次添加法线、AO、软阴影、sparkle 和镜头角度变化，观察每个项如何把“二维高度图”变成“可读的浮雕建筑/像素雕塑”。
- 第七阶段测试输入类型。用人脸、城市、黑白图标、低对比视频、高噪声视频各跑一次，记录哪些内容适合挤出、哪些会变成碎柱或低矮暗块；前端展示应同时放有效视频帧与挤出结果对照。
- 最后把该案例标为 media-driven geometry：视频帧先转成高度数据，再进入 SDF 建模和光照；它不是普通视频滤镜，也不是通用模型生成管线。

## 其他信息

### 可复用技巧

- 视频/图像的灰度可直接作为高度场或柱体 extrusion 数据。
- 大格按局部高度差自适应细分，能在成本固定时增强边缘细节。
- 对 box extrusion 使用 SDF raymarch，可把 2D 像素图变成立体建筑/浮雕。
- 用原图颜色回填物体表面，能保留视频内容识别度。

### 局限

- 历史本地自动预览未拿到有效视频输入，当前记录以源码阅读为主；前端展示应提供有效输入帧和挤出后结果。
- 单 pass raymarch 大量柱体，复杂输入下性能压力较高。
- 高度来自亮度，暗色但重要的图像区域会被压低。

### 二次复查记录

- 复查日期：2026-07-02
- 学习定位：这是 texture/media-driven geometry 案例，不是普通视频滤镜；视频帧必须先变成高度，再进入 SDF box extrusion。
- Pass / 输入：单 Image pass；`iChannel0` 是 `.webm` video。没有 texture 辅助、sound、volume 或 mesh/model 资源。
- 源码确认：`getTex()` 从 video 采样并做画面适配，`hm()` 转灰度高度；`blocks()` 以 1/16 网格生成 box extrusion，`SUBDIVIDE` 分支检查四角高度差并拆成四个小块；`map()` 合并地面和柱体，`trace()` 64 步 raymarch；表面再用 soft shadow、AO、sparkles 和灰度/原色模式着色。
- 预览判断：黑屏优先检查 video frame；如果 frame 有效但仍黑，下一步看相机和 `fract(p/2.-.5)` 的采样范围是否在本地视频纹理尺寸下取到黑边。
- 教学拆分：视频输入稳定后可拆“video brightness extrusion”“adaptive block subdivision”“single-pass raymarched image relief”。

### 质量审计记录

审计结论：这是一个视频亮度挤出成 3D 浮雕的单 pass raymarch 案例，源码没有明确统一许可证。当前本地黑屏主要是 video input/帧上传问题，不代表算法失效。

教学拆解应按数据转换讲：`getTex` 获取视频帧并适配画幅，`hm` 把颜色转灰度高度，`blocks` 把 1/16 网格的像素亮度量化成 box extrusion；`SUBDIVIDE` 根据四角高度差自适应拆成小块，提高图像边缘细节。`map/trace` 再把这些柱体作为 SDF 浮雕渲染，并用视频原色或灰度回填材质。

质量边界：暗色重要内容会被压低，复杂视频性能压力高；预览必须先确认 video frame 非黑。手册中应把它归入 texture/media-driven geometry，而不是普通高度场地形。
