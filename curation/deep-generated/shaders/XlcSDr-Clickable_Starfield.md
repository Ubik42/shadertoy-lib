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

