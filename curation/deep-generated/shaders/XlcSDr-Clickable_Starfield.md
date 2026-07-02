# Clickable Starfield

```yaml
id: XlcSDr
name: Clickable Starfield
author: iapafoto
source_url: https://www.shadertoy.com/view/XlcSDr
local_folder: assets/love-top-1000/000264-XlcSDr-Clickable_Starfield
render_sample: artifacts/render-samples/XlcSDr-Clickable_Starfield.png
deep_status: reviewed_code_preview_limited
```

## 视觉判断

本地截图几乎是暗紫色空画面，只能看到非常弱的背景色。这不代表作品没有内容：描述和代码都表明它依赖点击星系/恒星进入不同尺度，当前预览大概率停在初始宇宙视角，没有命中明亮星系或没有交互输入。

## 代码理解

这是一个大型交互宇宙浏览器。Buffer A 保存相机和目标状态：`saveConfig` 把移动模式、目标类型、坐标系、相机位置、方向、目标位置等写进缓冲前几格。初始化时相机处在 universe 坐标；之后如果点击命中 galaxy/star/planet，就更新 `ro_from`、`ro_to`、`rd_from`、`rd_to`，让相机在 `TRAVEL_DELAY` 内飞向目标。

Image pass 负责真正绘制。它先读取配置，判断当前是在 universe 还是 galaxy 坐标系；`renderGalaxyField` 用 3D voxel traversal 在宇宙网格里找星系，`renderStarField` 在星系内部找恒星，`renderPlanetField` 可选地渲染行星。还包含 galaxy、supernova、intergalactic cloud 等体积/盘面函数。它的复杂度主要在尺度切换和点击导航，而不是单帧截图。

## 重写简介

一个可点击的程序化星场/宇宙浏览 shader。它用缓冲保存相机状态和目标类型，支持从宇宙星系场点击进入星系，再点击恒星、云团或行星靠近；渲染端用分层坐标系和 voxel traversal 生成 galaxy field、star field 与可选行星。

## 可复用技巧

- 交互式 shader 可以把 UI/相机状态存到低分辨率缓冲前几格。
- 大尺度宇宙场景适合用 universe/galaxy 两套坐标系切换，避免数值范围过大。
- 点击检测可以复用渲染 traversal，只是返回目标位置和 ID。
- 单帧黑屏或暗屏的交互 shader，要结合代码判断是否缺少输入状态。

## 局限

- 当前本地预览未显示主要星系内容，需要真实点击流程或特定初始帧重新截图。
- 源码标注 CC BY-NC-SA 3.0，后续公开使用需要保留许可和非商业限制。
- 代码量大且状态机复杂，作为训练/学习样本应拆成“状态缓冲”“星系渲染”“点击导航”几类单独笔记。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自交互审计、多 pass feedback、暗屏预览和 Top 复杂宇宙浏览器样本；需要记录状态机和点击导航，而不是只按截图判断。
- Pass / 状态结构：Buffer A 是低分辨率状态内存，`saveConfig` 在前几个 texel 保存移动模式、目标类型、坐标系、相机起止位置/方向、目标位置和 galaxy position；点击时复用 `renderGalaxyField`、`renderStarField`、`renderPlanetField` 做命中检测，并在 `TRAVEL_DELAY=4` 秒内插值飞向目标。Image 读取 config 后按 universe/galaxy/solar system 坐标系渲染星系、恒星、行星、超新星和云。
- 资源判断：没有模型资源；星系/恒星/行星都是程序场。ch1 纹理是噪声/随机辅助，keyboard 和 buffer 只服务交互状态。
- 当前预览问题：无点击的自动截图可能停在暗的 universe 初始视角；需要注入点击或设置初始目标才能看到亮星系/恒星层级。
- 后续排查动作：为预览器增加初始 Config 注入或 scripted click，导出 universe、galaxy、star/planet 三个层级；知识库拆“低 texel 状态机”“坐标系缩放切换”“点击复用 traversal 命中”条目。
