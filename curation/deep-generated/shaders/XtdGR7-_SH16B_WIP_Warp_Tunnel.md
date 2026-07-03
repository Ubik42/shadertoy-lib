# [SH16B] WIP: Warp Tunnel

```yaml
id: XtdGR7
name: [SH16B] WIP: Warp Tunnel
author: stubbe
source_url: https://www.shadertoy.com/view/XtdGR7
local_folder: assets/love-top-1000/000259-XtdGR7-_SH16B_WIP_Warp_Tunnel
render_sample: artifacts/render-samples/XtdGR7-_SH16B_WIP_Warp_Tunnel.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是紫色、金色和深蓝色的 warp tunnel。隧道壁像液态金属或星云膜，边缘有亮斑，中心区域偏暗，整体有强烈音乐可视化和太空穿梭感。

## 代码理解

`TunnelCenter(z)` 用正弦函数让隧道中心随 z 摆动，`GetAngle` 把角度、z、时间和 arm 数组合成旋转纹理坐标。`Map` 先减去 `z_offset`，再把坐标移动到隧道中心，读取音频 FFT，并用 `Map5`、`sin(angle*ARMS)` 和音频强度调制隧道半径，返回到管壁的距离。

渲染还包含行星/背景：`IntersectPlanets`、`EarthHeight`、`BackgroundInner` 和 `Background` 生成宇宙背景、星云、太阳和反射环境。`LensFlare` 加太阳辉光。主函数用 `SPEED` 推进 z offset，intro fade 逐步增加 shake 和缩放，因此画面像从静止进入高速隧道。

## 重写简介

一个音乐驱动的太空 warp tunnel shader。它用随 z 摆动的隧道中心和音频 FFT 调制半径，把三臂角向波纹渲染成紫金色液态管壁，并叠加星云背景、行星反射和镜头 flare。

## 可复用技巧

- 隧道中心线可用 `TunnelCenter(z)` 单独控制，再在局部坐标里求管壁距离。
- FFT 能直接调制半径、粗糙度或发光强度，形成音乐响应。
- 背景和隧道材质共享反射方向，可增强太空玻璃感。
- intro fade 能让强烈运动效果更自然进入。

## 局限

- 作品强依赖音频通道，本地静态截图无法表现节奏响应。
- 代码是 SH16B WIP，部分结构偏实验性。
- 隧道形态是固定公式，不是可编辑关卡或路径。

## 二次复查记录

- 复查日期：2026-07-03
- 队列原因：P1 来自 complex-technique、media-runtime-audit、missing-media 和 preview-capability-gap；需要把 SoundCloud musicstream 缺口与视觉主体分开记录。
- Pass / 状态结构：单 Image pass，输入三张 texture 和 SoundCloud musicstream `https://soundcloud.com/rrlewis2/ott-hello-my-name-is`。没有 buffer、模型、视频、sound pass 或 volume。
- 核心算法：`TunnelCenter(z)` 控制隧道中心线摆动，`GetAngle()` 把角度、z 和时间变成三臂纹理坐标；`Map()` 减去 `z_offset` 后按中心线局部坐标求管壁距离，并用 `iChannel3` FFT、`Map5()` 噪声和 `sin(angle*ARMS)` 调半径。`BackgroundInner()`、`IntersectPlanets()`、`Background()` 和 `LensFlare()` 负责行星、星云、太阳和反射背景。
- 资源判断：缺口是 SoundCloud musicstream；视觉主体仍可通过 texture 和程序公式渲染，但音频驱动半径/亮度无法被静态截图完整验证。
- 当前预览问题：本地截图只能表示一个默认频谱/时间点，不能还原音乐节奏和 intro fade 的完整体验；作品标注 WIP，结构以演示效果为主。
- 知识库用途：适合作为“musicstream-driven tunnel”“centerline tunnel SDF”“FFT 调制半径/材质”“行星背景与 lens flare 组合”的案例。
