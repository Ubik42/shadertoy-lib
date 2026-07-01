# Alien Core

```yaml
id: 4tcXRr
name: Alien Core
author: glkt
source_url: https://www.shadertoy.com/view/4tcXRr
local_folder: assets/love-top-1000/000246-4tcXRr-Alien_Core
render_sample: artifacts/render-samples/4tcXRr-Alien_Core.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是蓝紫色发光异形核心：中心像被挖空的深洞，周围有厚重的放射状/瓣状结构，边缘带明亮体积光。整体是 raymarch 出来的有机科幻形体。

## 代码理解

`map(p)` 先用噪声扰动两个球壳距离，再用多条 `max(abs(...)-s, abs(...)-thin)` 的条带结构通过 `smin` 平滑并入主体，形成连接/触须状 ribs。鼠标可以控制整体旋转；即使不点击，物体也会按时间旋转和摆动。

主循环从屏幕 uv 发射射线，最多步进 99 次。它不是只在命中时着色，而是在接近表面时不断累计蓝青色光，密度由 `noise(p)`、距离和 mask 控制；真正接近表面后再加颜色函数和高光。因此画面有“内部发光的云状实体”而不是单纯硬壳。

## 重写简介

一个小而有效的异形核心 raymarch shader。它用噪声球壳和多条平滑连接 ribs 构造有机中心体，并在步进过程中持续累积蓝紫色发光，形成像外星能量核心或生物结构的体积感。

## 可复用技巧

- 有机结构可以用噪声球壳加多条平滑长条 SDF 拼成。
- Raymarch 循环中按距离累积颜色，能得到半体积发光感。
- `smin` 适合把球体、管状连接和条带揉成软连接。
- 鼠标旋转对这类中心对称物体很有展示价值。

## 局限

- 只有单 pass，小巧但可控性有限。
- 形体参数写死，想得到不同生物结构需要重新设计条带组合。
- 未在源码中看到明确许可声明，公开复用前需要确认原页面。
