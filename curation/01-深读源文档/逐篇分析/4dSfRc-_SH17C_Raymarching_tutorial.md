# [SH17C] Raymarching tutorial

```yaml
id: 4dSfRc
name: "[SH17C] Raymarching tutorial"
author: reinder
source_url: https://www.shadertoy.com/view/4dSfRc
local_folder: assets/love-top-1000/000403-4dSfRc-_SH17C_Raymarching_tutorial
render_sample: artifacts/render-samples/4dSfRc-_SH17C_Raymarching_tutorial.png
deep_status: reviewed_visual_and_code_raymarching_courseware_cc_by_nc_sa
```

## 简介

一个完全用 Shadertoy 实现的 raymarching 交互教程。它用 buffer 保存幻灯片状态和相机，用多个 scene mode 分阶段展示 SDF、ray、march step、交点、法线和光照，再用字体 pass 叠加说明文字和代码片段。

## 视觉理解

截图显示教学幻灯片首页：棋盘地面上有几个球体，标题是 raymarching distance fields，并提示按空格继续。它不是单个美术 shader，而是在 Shadertoy 内部实现的交互式 raymarch 教程。

## 代码理解与教学拆解

### 当前代码阅读

多 pass 结构很像小型课件引擎。Buffer A 保存 slide 状态、相机、当前页和用户交互；`createSlideData` 定义每张幻灯片的标题、正文、代码范围、相机和场景模式。Buffer B 渲染三维场景和教程示意：`map_0` 到 `map_6` 逐步加入 ray origin、screen、intersection、march steps、normal 等教学元素，`softshadow`、`calcAO`、`render` 组成最终示例。

Buffer D 用字体纹理手写 drawStr 渲染标题、正文和代码，Image pass 将上一页、当前三维图和字体层按 slide fade 混合。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 读 ShaderToy 工程、拆函数与调试。辅助关联：SDF 基元、布尔组合与 Raymarching、Shader 内应用、小游戏、GUI 与文字系统、多 Pass 管线、反馈 Buffer 与时间累积。难度 3，定位：教程样本。

学习说明：

一个完全用 Shadertoy 实现的 raymarching 交互教程。它用 buffer 保存幻灯片状态和相机，用多个 scene mode 分阶段展示 SDF、ray、march step、交点、法线和光照，再用字体 pass 叠加说明文字和代码片段。

学习要点：
- 这篇本身是一个 Shadertoy 课件引擎：Buffer A 管 slide 状态，Buffer B 渲染教学场景，Buffer D 画标题、正文和代码片段。
- `createSlideData` 把标题、正文、代码范围、相机和 scene mode 绑定到每一页，说明大型 shader 也可以数据驱动组织。
- `map_0` 到 `map_6` 逐步展示 ray origin、screen、ray direction、intersection、march steps 和 normal，是 SDF 教学可视化的核心。
- 交互状态可以存在少数 texel 中，键盘输入只改变页码、可见 step、相机和显示模式，不需要外部 UI 框架。
- 批量截图只停在第一页会严重低估它的价值；完整学习应翻页采样多个 mode，理解同一场景如何逐步暴露概念。

练习方向：
- 做一个最小两页 shader 课件：第一页只显示标题，第二页显示一个 ray 与球体交点示意，先验证 slide 切换和画面合成。这个案例本身就是 Shadertoy 内的课程引擎，学习重点不只是 raymarching，而是如何用 shader 组织交互式教学内容。
- 用一个状态 texel 存当前页码、过渡时间和可见 step，再让键盘或鼠标切换 slide，理解 Shadertoy 里如何用 buffer 保存 UI 状态。状态不在外部网页里，而是写进 feedback buffer 的少数 texel；这也是很多 shader 内 GUI、小游戏和课件系统的基础。
- 把同一个 SDF 场景拆成多个显示 mode：只看 ray origin、只看屏幕平面、只看步进点、显示法线、显示最终光照。同一个场景逐步暴露概念，比一次性展示最终结果更适合教学。读源码时要关注 `scene mode` 如何控制这些可视化层。
- 写一个字体/符号 pass 或简化文字层，把标题、代码片段和示意箭头叠到 3D 场景上；文字层要独立，避免和场景 pass 混在一起。文字、代码和箭头属于教学 UI，3D 场景属于概念演示，分离后更容易维护和替换内容。
- 最后录制或采样多页截图，建立“同一概念逐页暴露”的教学节奏，而不是只停留在第一页封面。批量预览如果只抓默认帧，会严重低估这个 shader 的价值；知识库应把它标为课件引擎/交互教程，而不是普通封面图。
- 增加 slide manifest 导出。把 `createSlideData()` 中每页标题、scene mode、代码范围、相机和可见 step 抽成表，前端直接展示课程目录。
- 做 pass 职责图。Buffer A 状态、Buffer B 场景演示、Buffer C 转场缓存、Buffer D 字体层、Image 合成之间的读写关系要用图呈现，方便学习 shader 内应用架构。
- 建自动翻页采样流程。模拟 space/方向键抓取每页缩略图，并把封面、ray origin、screen、steps、normal、lighting 等关键页固定为教学书插图。
- 做概念层开关。ray、screen plane、distance circle、march point、hit point、normal、AO/shadow 逐项开关，让读者能把教程中的 scene mode 转成可交互实验。
- 前端展示建议：提供 slide navigator、pass graph、auto-captured pages、font layer preview、keyboard state badge 和 CC BY-NC-SA 授权提示。

## 其他信息

### 可复用技巧

- Shader 也可以做课件：状态 buffer + 字体 pass + 场景 pass。
- 教学可视化最好把同一个场景拆成多个 mode，逐步暴露概念。
- 交互幻灯片的状态可以存在几个 texel 寄存器里。

### 局限

- 批量截图只能停留在第一页，无法代表完整教程内容。
- 需要键盘输入翻页；后续自动分析可考虑模拟按键录制多个页。
- 许可证为 CC BY-NC-SA 4.0，后续复用要注意。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 Top 200 深读、交互教程、多 pass 反馈和预览能力缺口；需要把 slide 引擎、场景演示和字体 pass 分开记录。
- Pass / 状态结构：Buffer A 读取 keyboard、字体纹理和自身历史 buffer，保存当前 slide、可见 step、scene mode、distance mode、相机和文字显示状态。Buffer B 读取 Buffer A，渲染三维 raymarch 教学场景。Buffer C 在当前/上一帧教学画面之间做切换。Buffer D 读取字体纹理、状态和画面 buffer，绘制标题、正文和代码片段。Image 读取 A/B/C/D 做最终 slide fade 合成。
- 核心算法：`createSlideData()` 定义二十多步教学流程，控制标题、正文、代码范围、相机和 scene mode。Buffer B 的 `map_0` 到 `map_6` 分阶段展示基础场景、ray origin、screen、ray direction、intersection、march steps 和 normal；同一套 render/normal/AO/shadow 逻辑被不同 slide mode 复用。
- 资源判断：没有模型、视频、musicstream、sound 或 volume；依赖 keyboard、字体纹理和多 buffer 反馈。授权为 CC BY-NC-SA 4.0，应作为学习分析资料处理。
- 预览边界：本地截图停在首页，只能证明课件框架可显示；完整分析需要模拟空格/方向键翻页并采样多张 slide。
- 知识库用途：适合作为“Shadertoy 交互课件架构”“SDF raymarching 可视化教学”“字体 pass 渲染代码片段”“状态 buffer 管理 slide”的基准案例。

### 质量审计记录

- 审计日期：2026-07-08
- 本地样张和源码一致：默认帧是 raymarching distance fields 教程首页，画面主体是三维球体场景、标题文字和“Press space to continue”的交互提示。
- 分类结论：视觉主分类应是“UI/游戏/教学 / 教程_技法图鉴”。学习主章节当前放在“读 ShaderToy 工程、拆函数与调试”是合理的，因为它本身就是一个 slide 引擎 + 场景演示 + 字体 pass 的完整课程应用；辅助章节覆盖 SDF/raymarching 和 shader 内 UI。
- 源码证据：`createSlideData()` 定义二十多步课程流程；Buffer A 保存 slide、可见 step、scene mode、distance mode、相机和文字状态；Buffer B 的 `map_0` 到 `map_6` 分阶段展示 ray origin、screen、ray direction、intersection、march steps、normal；Buffer D 负责标题、正文和代码片段文本。
- 运行与授权：依赖 keyboard、字体纹理和多个反馈 buffer；许可证为 CC BY-NC-SA 4.0，适合学习分析与引用链接，不适合作为商业可直接复用素材。
