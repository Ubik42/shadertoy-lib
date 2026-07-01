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

