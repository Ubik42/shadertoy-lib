# Wythoff explorer

```yaml
id: Md3yRB
name: Wythoff explorer
author: mattz
source_url: https://www.shadertoy.com/view/Md3yRB
local_folder: assets/love-top-1000/000345-Md3yRB-Wythoff_explorer
render_sample: artifacts/render-samples/Md3yRB-Wythoff_explorer.png
deep_status: reviewed_visual_and_code_wythoff_explorer_tool_cc_by_nc_sa
```

## 简介

一个 Wythoff 构造交互探索器。它用 p/q/r 球面三角和反射折叠生成对称多面体，把顶点、边、面和球杆/面片距离函数组合成可 raymarch 的模型，并用多 pass 状态纹理实现可点击 GUI、参数调节和球面图示。

## 视觉理解

截图是一个可交互几何探索器：左侧是按钮、数字和球面图示，右侧是彩色多面体/球杆结构。主体像半球状的 uniform polyhedron 或 Wythoff 构造结果，面片、边和顶点用不同颜色和材质区分。

## 代码理解与教学拆解

### 当前代码阅读

多 pass 交互工具。Common 定义球面三角、投影、GUI 布局和 Wythoff 构造基础。`setup_triangle` 根据 p/q/r 三个角参数构造球面三角的边平面、顶点和投影矩阵。`mirror` 和 `tile_sphere` 把任意球面点通过反射折叠进基本球面三角，这是对称群平铺的核心。

Buffer A 保存 GUI 状态和鼠标交互：p/q/r spinner、顶点位置、距离函数、装饰开关等都会写进状态纹理。Buffer B 做真正的距离场渲染：`construct` 先把采样点折叠到基本三角，再计算到 polyhedron 顶点、边、面和装饰元素的距离；`castRay` march；`shade` 根据材质和面 id 上色。Image pass 从 Buffer B 取渲染结果并叠加 GUI、球面 inset、文字和抗锯齿。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：空间重复、镜像、折叠与分形距离估计、SDF 基元、布尔组合与 Raymarching、多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：参考样本。

学习说明：

一个 Wythoff 构造交互探索器。它用 p/q/r 球面三角和反射折叠生成对称多面体，把顶点、边、面和球杆/面片距离函数组合成可 raymarch 的模型，并用多 pass 状态纹理实现可点击 GUI、参数调节和球面图示。

学习要点：
- 这条是交互式几何探索器，不是某一个静态多面体作品；截图只代表当前 p/q/r 状态。
- `setup_triangle()` 用 p/q/r 构造基本球面三角，这是 Wythoff 构造进入 shader 的参数入口。
- `mirror()` 和 `tile_sphere()` 把空间点反射折叠回基本三角，避免显式生成所有对称拷贝。
- Buffer A 用状态纹理保存 p/q/r spinner、顶点位置、装饰开关和鼠标交互，是完整工具的控制层。
- Buffer B 在折叠后的基本域里计算顶点、边、面、球杆和装饰元素距离，再 raymarch 着色。

练习方向：
- 先做一个 2D 球面三角参数面板，只保存 p/q/r 三个值并能跨帧修改，理解 Buffer A 状态纹理如何承担 GUI 数据层。这个 shader 是交互探索器，不是静态多面体；p/q/r spinner、装饰开关和鼠标状态都需要持久化。
- 实现一次平面/球面反射折叠可视化，把任意点映射回基本域并输出颜色分区，确认 `mirror/tile_sphere` 的数学入口。Wythoff 构造的关键是把空间通过反射折叠回基本三角，而不是显式生成所有对称拷贝。这个调试图应优先做。
- 用折叠后的点计算顶点、边、面三种距离，分别显示调试图，再合并成可 raymarch 的球杆/面片结构。顶点装饰、边杆和面片是不同距离函数，先分开读，再合并成最终模型，能避免把复杂几何误认为单个 SDF。
- 给几何结果加开关：只显示面片、只显示球杆、只显示顶点装饰、显示球面 inset，理解交互工具的参数空间和渲染层拆分。每个开关都对应一个学习视角，适合前端做多状态截图，而不是只保存默认图。
- 采样 5 组 p/q/r 预设生成缩略图，说明 interactive explorer 为什么不能只靠单张截图归类，并记录 CC BY-NC-SA 授权边界。它的知识价值在“可调几何系统 + shader 内 GUI”，单张截图只能代表某个参数状态。
- 做 GUI 状态表：spinner 当前值、按钮 hover/active、装饰开关、旋转状态、选中顶点位置分别对应哪些 texel。交互 explorer 的第一层知识是状态布局。
- 建立 Wythoff 构造流程图：p/q/r -> 基本球面三角 -> 反射折叠 -> 顶点/边/面距离 -> 材质/GUI 显示。教学手册应该按这个图读，而不是从渲染代码入口硬读。
- 前端展示要支持多 preset 对比：默认、纯面片、球杆、顶点装饰、球面 inset 说明图分别生成。这个条目适合作为“shader 内工具”而不是单图作品展示。

### 学习拆解与前端展示补充

- 这篇应作为 shader 内交互几何工具展示。前端不要只展示默认多面体截图，应按 p/q/r 参数、球面三角、反射折叠、距离函数和 GUI 状态五层组织。
- Buffer A 状态纹理需要专门可视化：spinner 当前值、按钮 hover/active、装饰开关、旋转状态、选中顶点位置分别对应哪些 texel。交互 explorer 的第一层知识是状态布局。
- Wythoff 流程图应放在页面上：p/q/r -> 基本球面三角 -> `mirror/tile_sphere` 反射折叠 -> 顶点/边/面距离 -> 材质/GUI 显示。用户按这个图读代码会比从 raymarch 入口读清楚得多。
- 预览必须有多状态：默认、纯面片、球杆、顶点装饰、球面 inset、几组 p/q/r preset。它的价值来自参数空间，不是一张默认图。
- 前端展示建议：做成“Wythoff Explorer 几何工具页”，包含状态纹理、p/q/r 控件、球面三角/折叠调试、顶点边面距离分层、preset 缩略图、GUI overlay 和 CC BY-NC-SA 授权提示。

## 其他信息

### 可复用技巧

- 球面反射折叠可以把对称几何的复杂重复压缩到一个基本三角里计算。
- Shadertoy 里可以用 buffer 像素保存 GUI 状态，形成小型交互应用。
- 几何工具类 shader 应单独分类为“interactive explorer/tool”，不要只按截图里的模型分类。

### 局限

- 源码标注 CC BY-NC-SA，公开复用或训练分发需要遵守授权。
- 代码是完整工具，文档后续应拆成球面折叠、距离函数、GUI 状态三份。
- 截图只展示一个默认构造，无法覆盖左侧所有可交互参数空间。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 Top 200 深读、交互几何工具、多 pass 反馈和预览能力缺口；需要明确它是 explorer/tool，不是单个多面体美术图。
- Pass / 状态结构：Common 定义球面三角、Wythoff 构造、GUI 布局和存取地址。Buffer A 读取 mouse/keyboard preset 与自身历史 buffer，处理 p/q/r spinner、顶点位置、装饰开关、颜色和旋转。Buffer B 读取状态 buffer 和字体/噪声资源，raymarch 多面体距离场。Image 读取状态和渲染 buffer，叠加 GUI、球面 inset、文字和抗锯齿。
- 核心算法：`setup_triangle()` 根据 p/q/r 构造基本球面三角；`mirror()` 与 `tile_sphere()` 把点通过反射折叠进基本域。Buffer B 的 `construct()` 在折叠后的基本三角里计算顶点、边、面、球杆和装饰元素距离，`castRay()`/`shade()` 负责距离场命中与材质上色。
- 资源判断：没有模型、视频、musicstream、sound 或 volume；几何完全由 Wythoff 参数和程序距离场生成。字体/噪声只是 GUI 辅助资源。
- 预览边界：静态截图只能展示默认 p/q/r 与默认装饰；左侧参数空间需要鼠标交互或预设状态采样才能被前端充分呈现。
- 知识库用途：适合作为“球面反射折叠”“Wythoff construction 到 SDF”“交互参数 explorer”“GUI 状态纹理”的几何工具案例。

### 质量审计记录

- 审计日期：2026-07-08
- 本地样张和源码一致：左侧是 p/q/r、距离函数、装饰和球面 inset 的自绘 GUI，右侧是由 Wythoff 构造生成的彩色多面体/球杆结构。它不是单张万花筒图案，而是 shader 内交互几何探索器。
- 分类结论：视觉主分类应是“UI/游戏/教学 / 交互演示”，学习主章节应是“Shader 内应用、小游戏、GUI 与文字系统”。几何技术可放在 SDF/raymarching、球面反射折叠和对称群构造的辅助路径。
- 源码证据：`setup_triangle()` 从 p/q/r 构造基本球面三角；`mirror()` 和 `tile_sphere()` 用反射把点折叠回基本域；Buffer B 的 `construct()`、`castRay()`、`shade()` 负责程序多面体距离场和材质；Image pass 叠加 GUI、字体图标、球面 inset 和 AA。
- 运行与授权：依赖 keyboard/mouse、反馈 buffer、字体/噪声纹理；许可证为 CC BY-NC-SA 3.0，适合学习分析与引用链接。完整价值需要采样多个 p/q/r 与装饰状态。
