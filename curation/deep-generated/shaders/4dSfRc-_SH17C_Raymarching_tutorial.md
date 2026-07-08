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

## 视觉判断

截图显示教学幻灯片首页：棋盘地面上有几个球体，标题是 raymarching distance fields，并提示按空格继续。它不是单个美术 shader，而是在 Shadertoy 内部实现的交互式 raymarch 教程。

## 代码理解

多 pass 结构很像小型课件引擎。Buffer A 保存 slide 状态、相机、当前页和用户交互；`createSlideData` 定义每张幻灯片的标题、正文、代码范围、相机和场景模式。Buffer B 渲染三维场景和教程示意：`map_0` 到 `map_6` 逐步加入 ray origin、screen、intersection、march steps、normal 等教学元素，`softshadow`、`calcAO`、`render` 组成最终示例。

Buffer D 用字体纹理手写 drawStr 渲染标题、正文和代码，Image pass 将上一页、当前三维图和字体层按 slide fade 混合。

## 重写简介

一个完全用 Shadertoy 实现的 raymarching 交互教程。它用 buffer 保存幻灯片状态和相机，用多个 scene mode 分阶段展示 SDF、ray、march step、交点、法线和光照，再用字体 pass 叠加说明文字和代码片段。

## 可复用技巧

- Shader 也可以做课件：状态 buffer + 字体 pass + 场景 pass。
- 教学可视化最好把同一个场景拆成多个 mode，逐步暴露概念。
- 交互幻灯片的状态可以存在几个 texel 寄存器里。

## 局限

- 批量截图只能停留在第一页，无法代表完整教程内容。
- 需要键盘输入翻页；后续自动分析可考虑模拟按键录制多个页。
- 许可证为 CC BY-NC-SA 4.0，后续复用要注意。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P1 来自 top-200 audit、交互教程、multi-pass feedback 和 preview-capability-gap；需要把 slide 引擎、场景演示和字体 pass 分开记录。
- Pass / 状态结构：Buffer A 读取 keyboard、字体纹理和自身历史 buffer，保存当前 slide、可见 step、scene mode、distance mode、相机和文字显示状态。Buffer B 读取 Buffer A，渲染三维 raymarch 教学场景。Buffer C 在当前/上一帧教学画面之间做切换。Buffer D 读取字体纹理、状态和画面 buffer，绘制标题、正文和代码片段。Image 读取 A/B/C/D 做最终 slide fade 合成。
- 核心算法：`createSlideData()` 定义二十多步教学流程，控制标题、正文、代码范围、相机和 scene mode。Buffer B 的 `map_0` 到 `map_6` 分阶段展示基础场景、ray origin、screen、ray direction、intersection、march steps 和 normal；同一套 render/normal/AO/shadow 逻辑被不同 slide mode 复用。
- 资源判断：没有模型、视频、musicstream、sound 或 volume；依赖 keyboard、字体纹理和多 buffer 反馈。授权为 CC BY-NC-SA 4.0，应作为学习分析资料处理。
- 当前预览问题：本地截图停在首页，只能证明课件框架可显示；完整分析需要模拟空格/方向键翻页并采样多张 slide。
- 知识库用途：适合作为“Shadertoy 交互课件架构”“SDF raymarching 可视化教学”“字体 pass 渲染代码片段”“状态 buffer 管理 slide”的基准案例。

## 质量审计记录

- 审计日期：2026-07-08
- 本地样张和源码一致：默认帧是 raymarching distance fields 教程首页，画面主体是三维球体场景、标题文字和“Press space to continue”的交互提示。
- 分类结论：视觉主分类应是“UI/游戏/教学 / 教程_技法图鉴”。学习主章节当前放在“读 ShaderToy 工程、拆函数与调试”是合理的，因为它本身就是一个 slide 引擎 + 场景演示 + 字体 pass 的完整课程应用；辅助章节覆盖 SDF/raymarching 和 shader 内 UI。
- 源码证据：`createSlideData()` 定义二十多步课程流程；Buffer A 保存 slide、可见 step、scene mode、distance mode、相机和文字状态；Buffer B 的 `map_0` 到 `map_6` 分阶段展示 ray origin、screen、ray direction、intersection、march steps、normal；Buffer D 负责标题、正文和代码片段文本。
- 运行与授权：依赖 keyboard、字体纹理和多个反馈 buffer；许可证为 CC BY-NC-SA 4.0，适合学习分析与引用链接，不适合作为商业可直接复用素材。
