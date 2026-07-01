# Tissue

```yaml
id: XdBSzd
name: Tissue
author: iq
source_url: https://www.shadertoy.com/view/XdBSzd
local_folder: assets/love-top-1000/000257-XdBSzd-Tissue
render_sample: artifacts/render-samples/XdBSzd-Tissue.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图像进入一条粉色生物组织隧道，周围是柔软、半透明、层层堆叠的肉粉色褶皱，中心是深色通道。它不是医学准确器官，而是利用纹理堆叠和圆柱变形制造的组织感空间。

## 代码理解

这是 2D 平面变形和层叠纹理实验。主函数先做 per-pixel 随机和 8 次时间/空间 supersampling，再把屏幕坐标 `q` 转成圆柱坐标 `r = vec2(length(q), angle)`，相当于把平面图案卷进一个管道。

每个样本内部有 `HSAMPLES=128` 层深度扫描：`uv.z` 表示层深，`uv.xy` 根据半径和深度变换后去采样纹理；当纹理高度小于当前层深时停止，相当于在纹理高度场里找表面。后面用相邻纹理差分估计 diffuse，并混合多次纹理颜色、深度衰减和中心雾化，得到柔软组织隧道。

## 重写简介

一个把二维纹理堆叠成组织隧道的 shader。它将屏幕坐标卷成圆柱，再沿深度扫描 128 层纹理高度场，结合时间/空间采样、纹理差分光照和粉色调色，形成穿行在柔软 tissue 管道中的画面。

## 可复用技巧

- 2D 纹理高度场可以通过多层扫描伪装成体积隧道。
- `length + atan` 的圆柱映射适合把平面纹理卷成管腔。
- 深度层 `uv.z` 可同时控制遮挡、颜色和雾化。
- 少量随机采样能减少层叠纹理的规则 banding。

## 局限

- 源码头部明确禁止再分发和 AI 训练；这里只能作为本地理解资料。
- 它是艺术化组织质感，不是解剖或医学模拟。
- 层扫描成本高，且依赖输入纹理质量。

