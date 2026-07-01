# [SH17C] Raymarching tutorial

```yaml
id: 4dSfRc
name: "[SH17C] Raymarching tutorial"
author: reinder
source_url: https://www.shadertoy.com/view/4dSfRc
local_folder: assets/love-top-1000/000403-4dSfRc-_SH17C_Raymarching_tutorial
render_sample: artifacts/render-samples/4dSfRc-_SH17C_Raymarching_tutorial.png
deep_status: reviewed_visual_and_code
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

