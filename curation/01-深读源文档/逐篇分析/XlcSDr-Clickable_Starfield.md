# Clickable Starfield

```yaml
id: XlcSDr
name: Clickable Starfield
author: iapafoto
source_url: https://www.shadertoy.com/view/XlcSDr
local_folder: assets/love-top-1000/000264-XlcSDr-Clickable_Starfield
thumbnail: assets/love-top-1000/000264-XlcSDr-Clickable_Starfield/thumbnail.jpg
render_sample: artifacts/render-samples/XlcSDr-Clickable_Starfield.png
deep_status: reviewed_visual_and_code_clickable_starfield_navigation
```

## 简介

一个可点击的程序化星场/宇宙浏览 shader。它用 Buffer A 的低 texel 状态表保存相机、目标、坐标系和飞行插值，支持从宇宙星系场点击进入星系，再点击恒星、云团或行星靠近；渲染端用分层坐标系和 voxel traversal 生成 galaxy field、star field、intergalactic cloud、supernova remnant 与可选行星。学习价值在于“如何把交互导航、尺度切换和程序宇宙渲染放进 Shadertoy”。

## 视觉理解

缩略图是一张亮核星系：中央是白黄过曝星系核，外侧有橙色尘埃环、蓝紫色盘面、黑色尘埃带和零散恒星，周围深色宇宙背景里还有小星点。它不是静态星系壁纸，而是一个可点击宇宙浏览器：可以从宇宙尺度点击星系靠近，进入星系后再点击恒星、云团或行星继续缩放。

本地截图几乎是暗紫色空画面，只能看到非常弱的背景色。这不代表作品没有内容。它依赖 Buffer A 保存导航状态、鼠标点击或空格触发目标选择、`TRAVEL_DELAY` 飞行动画，以及 universe/galaxy/solar-system 多尺度坐标切换；自动截图没有交互时很容易停在暗的初始视角。

## 代码理解与教学拆解

### 当前代码阅读

这是一个大型交互宇宙浏览器。Buffer A 保存相机和目标状态：`saveConfig` 把移动模式、目标类型、坐标系、当前时间、相机位置/方向、目标位置、galaxy position、起止位置和起止方向写进缓冲前几个 texel。初始化时相机处在 universe 坐标；之后如果点击命中 galaxy/star/planet，就更新 `ro_from`、`ro_to`、`rd_from`、`rd_to`，让相机在 `TRAVEL_DELAY=4` 秒内飞向目标。

Image pass 负责真正绘制。它先读取配置，判断当前是在 universe、galaxy 还是 solar system 坐标系；`renderGalaxyField` 用 3D voxel traversal 在宇宙网格里找星系，`renderStarField` 在星系内部找恒星，`renderPlanetField` 可选地渲染行星。还包含 galaxy、supernova remnant、intergalactic cloud、black body star color、star ray、planet 等多个程序函数。

坐标系切换是核心。Universe 网格用大步长组织星系，Galaxy 网格用小得多的步长组织恒星，`kU2G` / `kG2U` 在两个尺度之间转换。当相机飞入某个星系范围，Buffer A 会把 Config 从 universe 转到 galaxy 坐标，以保留精度；飞出星系时再转回 universe。这个处理比单纯把世界坐标越做越大更可靠。

### 教学拆解

### 1. Buffer A 是导航状态机

这不是无状态星空。Buffer A 的前几个 texel 保存 `movingMode`、`targetType`、`coordSystem`、`ro_cam`、`rd_cam`、`target_pos`、`galaxy_pos`、`ro_from`、`ro_to`、`rd_from`、`rd_to`。每次点击都会写入新的起点/终点和目标类型，后续几秒根据时间插值。读这个 shader 时，应先看 Buffer A，而不是先看星系渲染。

### 2. 点击命中复用渲染 traversal

点击不是在屏幕上查一个 UI 列表，而是沿当前鼠标 ray 做与渲染相近的 traversal。`renderGalaxyField`、`renderStarField`、`renderPlanetField` 既能返回颜色，也能返回目标位置和 ID。这样点击到的就是实际渲染出来的星系/恒星/行星，交互和视觉保持一致。

### 3. 多尺度坐标避免数值崩坏

宇宙尺度和星系尺度差异巨大。源码定义 universe -> galaxy 和 galaxy -> universe 的转换函数，进入星系后把相机坐标换到 galaxy local 空间。这个设计比把所有对象放进一个巨大坐标系更稳，也更适合 shader 中的 hash 网格生成。

### 4. Voxel traversal 用来找稀疏天体

星系和恒星都是稀疏分布的。如果每一步都小步 raymarch 会浪费大量空空间。这里用网格 traversal 沿 ray 穿过 cell，在每个 cell 里用 hash 决定是否有星系/恒星以及偏移位置。这个方法适合程序宇宙、粒子星场、城市窗口、体素洞穴等稀疏结构。

### 5. 星系视觉由多层程序效果叠加

缩略图中的亮核、盘面、尘埃和蓝紫外缘不是贴图。源码里有 spiral noise、intergalactic cloud、supernova remnant、black body star color、star ray effect 等函数。它们共同提供星系核高亮、盘面雾化、尘埃遮挡和恒星闪烁。

### 6. 为什么自动预览应该注入状态

初始状态未必正对亮星系，点击导航才是作品的主要体验。前端若只抓首帧，会把它误判成暗屏。更合理的预览方案是向 Buffer A 写入一个固定 Config：例如直接设置目标星系位置，或模拟一次点击后等待 `TRAVEL_DELAY`，再分别截 universe、galaxy、star/planet 三层。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：星空、星云、行星与宇宙尺度、体素、网格遍历与离散空间、多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：参考样本。

学习说明：

一个可点击的程序化星场/宇宙浏览 shader。它用 Buffer A 的低 texel 状态表保存相机、目标、坐标系和飞行插值，支持从宇宙星系场点击进入星系，再点击恒星、云团或行星靠近；渲染端用分层坐标系和 voxel traversal 生成 galaxy field、star field、intergalactic cloud、supernova remnant 与可选行星。学习价值在于“如何把交互导航、尺度切换和程序宇宙渲染放进 Shadertoy”。

学习要点：
- 交互式 shader 可以把 UI/相机状态存到低分辨率缓冲前几格。
- 大尺度宇宙场景适合用 universe/galaxy 两套坐标系切换，避免数值范围过大。
- 点击检测可以复用渲染 traversal，只是返回目标位置和 ID。
- 稀疏程序场景适合用 voxel traversal 跳过空空间。
- Buffer A 保存相机起点、终点、目标类型和坐标系，点击后用 `TRAVEL_DELAY` 插值飞向目标。
- 自动预览暗屏主要暴露“缺少导航状态”，学习时要把 universe、galaxy、star/planet 三层状态分别记录。

练习方向：
- 第一阶段实现低 texel Config 表，保存 `coordSystem`、`ro_from`、`ro_to`、`rd_from`、`rd_to`、`targetType` 和插值时间；用放大调试视图显示每个状态槽。
- 第二阶段写 universe 网格 traversal，用 hash 在稀疏 cell 中生成星系，并返回可点击目标位置、目标 id 和距离；记录 voxel traversal 如何跳过空空间。
- 第三阶段增加 galaxy/local 坐标切换，进入星系后把相机位置转换到局部空间，避免大坐标精度问题；对比不切换坐标时星系近景的抖动和精度损失。
- 第四阶段让鼠标射线复用渲染 traversal 做命中检测，点击后写入新的飞行起点/终点；验证用户点到的目标与实际渲染对象一致，而不是另写一套近似选择逻辑。
- 第五阶段实现 `TRAVEL_DELAY` 飞行插值，单独显示插值进度、起点、终点和目标类型。交互导航的体验来自状态变化，而不是静态星空本身。
- 第六阶段为前端准备三个固定 Config：宇宙远景、星系近景、恒星/行星层级，避免只看到暗初始帧；每个 Config 都应记录推荐运行帧数和是否需要鼠标注入。
- 第七阶段做暗屏排查清单：检查 Config 初始化、坐标系、相机目标、点击注入、等待帧数和曝光。自动截图不应直接代表完整交互体验。
- 第八阶段教学中标为“交互式宇宙浏览器 + 状态 buffer + 多尺度坐标”，同时保留 CC BY-NC-SA 3.0 限制；静态截图不能代表完整交互能力。

## 其他信息

### 可复用技巧

- 交互式 shader 可以把 UI/相机状态存到低分辨率缓冲前几格。
- 大尺度宇宙场景适合用 universe/galaxy 两套坐标系切换，避免数值范围过大。
- 点击检测可以复用渲染 traversal，只是返回目标位置和 ID。
- 稀疏程序场景适合用 voxel traversal 跳过空空间。
- 单帧黑屏或暗屏的交互 shader，要结合代码判断是否缺少输入状态。

### 局限

- 当前本地预览未显示主要星系内容，需要真实点击流程或特定初始 Config 重新截图。
- 源码标注 CC BY-NC-SA 3.0，后续公开使用需要保留许可和非商业限制。
- 代码量大且状态机复杂，作为学习样本应拆成“状态缓冲”“星系渲染”“点击导航”几类单独笔记。
- 坐标切换和 hash 网格高度耦合，直接改尺度参数容易破坏导航。
- 交互体验依赖 mouse/keyboard 和多帧 feedback，静态知识库必须额外记录推荐状态。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：交互审计、多 pass feedback、暗屏预览和复杂宇宙浏览器样本；需要记录状态机和点击导航，而不是只按截图判断。
- Pass / 状态结构：Buffer A 是低分辨率状态内存，`saveConfig` 在前几个 texel 保存移动模式、目标类型、坐标系、相机起止位置/方向、目标位置和 galaxy position；点击时复用 `renderGalaxyField`、`renderStarField`、`renderPlanetField` 做命中检测，并在 `TRAVEL_DELAY=4` 秒内插值飞向目标。Image 读取 config 后按 universe/galaxy/solar system 坐标系渲染星系、恒星、行星、超新星和云。
- 资源判断：没有模型资源；星系/恒星/行星都是程序场。ch1 纹理是噪声/随机辅助，keyboard 和 buffer 只服务交互状态。
- 预览边界：无点击的自动截图可能停在暗的 universe 初始视角；需要注入点击或设置初始目标才能看到亮星系/恒星层级。
- 教学定位：放入“交互式宇宙浏览 / 状态 Buffer / 多尺度坐标系 / 点击命中 traversal”章节；预览器应增加初始 Config 注入或 scripted click，导出 universe、galaxy、star/planet 三个层级。

### 质量审计记录

审计结论：这篇应归入交互式 shader app / 状态缓冲导航系统，而不是静态星空。当前本地预览暗屏，是因为自动截图没有注入点击/导航状态；源码显示主体体验依赖 Buffer A 的 `Config`、鼠标或空格触发、`TRAVEL_DELAY=4` 的飞行插值和 universe/galaxy/solar-system 坐标切换。

学习价值主要有三点：低 texel 状态表保存相机、目标、坐标系和起止插值；点击命中复用 galaxy/star/planet traversal，保证用户点到的是实际渲染对象；`kU2G`/`kG2U` 的多尺度转换避免宇宙尺度坐标精度崩坏。它非常适合前端展示“shader 也能做可导航应用”。

质量边界：CC BY-NC-SA 3.0，代码量大且状态机强耦合。前端预览应准备固定 Config 或 scripted click/wait，至少导出 universe、galaxy、star/planet 三层截图，否则暗屏会误导学习判断。
