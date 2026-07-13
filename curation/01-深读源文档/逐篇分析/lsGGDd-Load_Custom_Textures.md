# Load Custom Textures

```yaml
id: lsGGDd
name: Load Custom Textures
author: AntoineC
source_url: https://www.shadertoy.com/view/lsGGDd
local_folder: assets/love-top-1000/000168-lsGGDd-Load_Custom_Textures
render_sample: artifacts/render-samples/lsGGDd-Load_Custom_Textures.png
deep_status: reviewed_code_local_preview_issue
```

## 简介

一个自定义纹理加载示例和地球渲染 demo。它展示了如何在 Shadertoy 里手动挂载外部 Earth、cloud、night-light 贴图，并用球面 UV、云阴影、夜光、海面高光和大气边缘散射组合出地球。

## 视觉理解

本地截图只有一个暗蓝色球体和小高光，缺少地表、云层和夜光细节。源码注释说明这个 shader 的重点是通过浏览器 console 调用 `gShaderToy.SetTexture` 加载自定义 Earth/cloud/light 贴图；当前本地元数据没有这些输入，因此预览不能代表原作完整效果。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，理论上需要 3 个自定义纹理：地表、云层和夜间灯光。注释给了 2048 和 1024 两套 Dropbox 图片的 `SetTexture` 命令，并说明 CORS 要求。`Render` 先计算旋转太阳方向 `LightDir` 和屏幕空间太阳 halo；若当前 uv 没有命中球体，则只返回太阳光晕。

命中球体后，`Normal=vec3(uv,sqrt(z))`，球面 UV 由 `atan(Normal.z,Normal.x)` 和 `atan(length(Normal.xz),Normal.y)` 得到。`Ground` 采地表贴图，`Cloud/Cloud2` 采云层贴图，`Night` 采夜光贴图，`KsMap` 从云贴图某一行取一个简化 specular mask。着色包括 diffuse、云阴影 `Shadow=1-pow(Cloud2.x,.2)`、海洋 mask、云层混白、specular、夜侧灯光、大气散射 `Scatter` 和太阳 halo。最后 `pow(Render(1.05*uv), vec3(0.45))` 做 gamma。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体。辅助关联：星空、星云、行星与宇宙尺度、相机射线与解析几何求交、法线、阴影、AO 与基础光照。难度 3，定位：教程样本。

学习说明：

一个自定义纹理加载示例和地球渲染 demo。它展示了如何在 Shadertoy 里手动挂载外部 Earth、cloud、night-light 贴图，并用球面 UV、云阴影、夜光、海面高光和大气边缘散射组合出地球。

学习要点：
- 球面地球可以用解析屏幕圆盘和 sqrt(1-dot(uv,uv)) 得到法线，避免 raymarch。
- 云层双采样可作为简化阴影，让地表受云遮挡。
- 夜光贴图只在背光侧按 dot(Normal,-LightDir) 增强，能快速做昼夜交界。
- 自定义贴图实验要把加载方式和 CORS 条件写进文档，否则复现成本很高。
- 这篇的重点是外部资产注入流程：地表、云层和夜光三张贴图必须被正确归档，预览才有教学意义。

练习方向：
- 第一阶段归档输入贴图。整理 Earth ground、cloud map、night lights 三张图，记录来源、尺寸、授权、CORS/本地加载方式和 metadata 绑定路径，先解决资产可复现问题。
- 第二阶段建立缺资源 fallback。做一个无贴图蓝球、棋盘球和错误提示三种 fallback，方便本地资源缺失时判断 shader 是否跑通。
- 第三阶段生成解析球体 normal。用屏幕圆盘和 `sqrt(1-dot(uv,uv))` 得到法线，输出 normal、地表命中和背景三张图。
- 第四阶段采样三张贴图。用经纬度球面 UV 分别采样 ground、cloud、night 通道，做三张单独 debug 视图，确认贴图方向、经度 seam 和昼夜分界。
- 第五阶段实现云影。给云层做双采样偏移，生成简化云阴影，对比无云影、单采样云影和双采样云影，并检查云影只影响向光面的地表。
- 第六阶段分离地表材质。用云贴图或海洋 mask 控制 specular，单独调试海面高光、陆地漫反射和云层高光，不让云/陆/海共享同一套材质参数。
- 第七阶段加入夜光和大气。背光侧叠加 night lights，再加大气边缘散射、太阳 halo 和曝光控制，输出昼侧、夜侧、边缘三组截图。
- 第八阶段写资产流程边界。放入外部贴图注入与地球材质组合章节；重点是资源归档、通道绑定、云影、夜光和大气层组合，而不是几何复杂度。
- 增加资产绑定清单。列出 ground/cloud/night 三张贴图的来源、尺寸、授权、通道用途、CORS 要求、本地 assets 路径和 metadata 绑定状态，作为此条的核心教学资料。
- 做缺资源诊断页。无输入蓝球、只地表、地表+云、地表+云+夜光四种预览并排，解释当前本地截图为什么不是完整原作。
- 建球面 UV 检查器。显示经纬度 UV、seam、极区拉伸、贴图方向和昼夜分界，避免自定义贴图加载后方向错误。
- 做云影/夜光/大气分层。Ground、Cloud、Cloud Shadow、Ocean Specular、Night Lights、Scatter、Sun Halo 分别开关，说明地球质感来自资源通道协作。
- 前端展示建议：提供 asset checklist、missing-texture warning、texture channel previews、sphere UV debug、earth layer toggles 和替代 NASA 图源备注。

## 其他信息

### 可复用技巧

- 球面地球可以用解析屏幕圆盘和 `sqrt(1-dot(uv,uv))` 得到法线，避免 raymarch。
- 云层双采样可作为简化阴影，让地表受云遮挡。
- 夜光贴图只在背光侧按 `dot(Normal,-LightDir)` 增强，能快速做昼夜交界。
- 自定义贴图实验要把加载方式和 CORS 条件写进文档，否则复现成本很高。

### 局限

- 当前本地数据没有记录三张自定义贴图输入，预览缺失地球表面细节。
- 原注释中的 Dropbox 链接可能随时间失效，长期归档应把贴图落到本地 assets。
- 代码里的 `d2r(a)` 名称实际是角度/弧度换算方向混乱，但当前常量用法已经手调可用。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括旧本地预览受限和“自定义贴图未入 metadata”的复现问题；静态能力为 `complete`，但 capability 只能说明 pass 类型可跑，不代表手动贴图已归档。
- Pass / 输入：单 Image pass；`shader.json` 没有正式 inputs。源码注释要求通过 `gShaderToy.SetTexture(0/1/2, ...)` 手动加载 Earth、cloud、night-light 三张 texture。没有 video、volume、sound 或 mesh/model 资源。
- 源码确认：`Render()` 做解析地球圆盘，`iChannel0` 采 `Ground`，`iChannel1` 采 `Cloud/Cloud2/KsMap` 和太阳扰动，`iChannel2` 采 `Night`；再组合云阴影、海面高光、夜侧灯光、大气 `Scatter` 和太阳 halo。
- 预览判断：本地只有暗蓝球体是符合“缺自定义贴图”的失败形态，不是 shader 几何或光照逻辑坏了。
- 教学补充：把三张外部贴图下载/归档到 `assets` 并写入标准 metadata；若 Dropbox 链接失效，用 NASA Visible Earth 替代源重新标注来源。

### 质量审计记录

审计结论：这是 CC BY-SA 4.0 授权的自定义纹理加载演示，同时包含一个地球渲染示例。它的核心学习点是 `SetTexture` 式外部资产注入、通道语义管理和 CORS 限制，而不是当前本地库中已完整归档的地球材质案例。

教学拆解应先讲源码注释中的三张外部纹理：地表、云层/高光/太阳光、夜景灯光，再说明 shader 如何用这些通道合成地球、云层、镜面和暗面城市光。这样读者能理解为什么 metadata 没有标准 inputs 时，本地预览会显著缺材质。

质量边界：当前元数据没有把 Dropbox 自定义贴图纳入标准资产，局部预览不完整是数据归档问题。入库时应保留 NASA Visible Earth 图源说明，并把它标为“外部贴图归档待补”的资产流程案例。
