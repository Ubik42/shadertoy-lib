# Oceanic

```yaml
id: 4sXGRM
name: Oceanic
author: frankenburgh
source_url: https://www.shadertoy.com/view/4sXGRM
local_folder: assets/love-top-1000/000324-4sXGRM-Oceanic
render_sample: artifacts/render-samples/4sXGRM-Oceanic.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一片强阳光下的海面和云层。水面有远近尺度不同的波纹、银白色反光和透视压缩，地平线附近有淡蓝雾气，上方云层厚而亮，整体是早期但完整的程序海洋/天空渲染。

## 代码理解

单 Image pass。`water` 是海面高度函数：从 `waterlevel` 开始，叠加几组方向不同的正弦大浪，再用 fbm/noise 和多层扰动生成小波。`trace_fog` 做高度云的多层切片采样，沿光线在多个高度层用 fbm 估计云密度，并返回云遮挡/透过率。

`trace` 同时处理两件事：一边沿视线寻找与海面高度场的交点，一边在远距离、朝太阳方向的射线段里累计 god rays。主函数用移动相机穿越海面，若没有打到水就渲染天空、太阳和云；打到水后估算法线，反射天空/太阳/云层颜色，并把水体颜色、雾、云阴影和太阳高光混合起来。

## 重写简介

一个早期 Shadertoy 程序海洋场景。它用多组正弦波和 fbm 生成可反射的海面高度场，用多层高度云切片估计云密度和 god rays，再把天空、太阳、云遮挡、水面反射和远雾合成成广阔海景。

## 可复用技巧

- 海面可用“大尺度正弦交叉波 + 小尺度 fbm 扰动”快速建立层次。
- 高度云不一定要完整体积 raymarch，多层 slice 就能给天空和 sun rays 足够信息。
- 寻水面交点时顺手累积 god rays，可以让单 pass 海景更丰富。
- 水面反射不必采样真实环境贴图，程序天空和云函数就能闭环。

## 局限

- 代码声明 CC BY-NC-SA 3.0，不适合直接进入可训练/商用语料；可作为本地学习笔记。
- 海面高度场不是物理波谱，近景波形和真实海浪仍有差距。
- 所有效果压在单 pass 里，后续复用时应拆成 water、cloud、trace、lighting 模块。

