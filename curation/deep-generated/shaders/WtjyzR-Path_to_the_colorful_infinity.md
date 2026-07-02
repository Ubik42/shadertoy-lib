# Path to the colorful infinity

```yaml
id: WtjyzR
name: Path to the colorful infinity
author: benoitM
source_url: https://www.shadertoy.com/view/WtjyzR
local_folder: assets/love-top-1000/000165-WtjyzR-Path_to_the_colorful_infinity
render_sample: artifacts/render-samples/WtjyzR-Path_to_the_colorful_infinity.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是柔和的粉紫、蓝色云状分形层，像穿过彩色雾状海绵结构。画面没有硬边几何，重点是层层推进和色彩渐变。

## 代码理解

单 Image pass，代码很短。`tex(vec3 p)` 把输入点扩展为 `vec4 o`，其中 w 受时间正弦影响；`dec` 是随时间轻微变化的 4D 偏移。循环 `ITER=23` 次执行 `o.xzyw = abs(o/dot(o,o)-dec)`，这是典型的反演/折叠分形迭代，输出 `o` 的 xyz 作为颜色信号。

主函数把屏幕坐标归一化后循环 `NUM_LAYERS=16` 层。每层的深度 `d=fract(i+t)` 随时间推进，scale 从 5 到 0.5 变化，fade 用 `d*smoothstep(1,.9,d)` 控制层出现/消失。每层调用 `tex(vec3(uv*s,i*4.))`，把不同 z 切片叠到同一画面，最后按层数平均、偏紫色放大、平方根 gamma。

## 重写简介

一个极简分形层叠飞行 shader。它用 4D 反演折叠函数生成彩色纹理，再把多个缩放层按时间推进叠加，形成通向无限的彩色路径。

## 可复用技巧

- 低成本飞行感可以由多层 2D/3D 切片缩放叠加实现，不一定需要真正 raymarch。
- `abs(p/dot(p,p)-offset)` 这种反演折叠能用很短代码产生丰富分形纹理。
- 分层时用 `fract(i+t)` 控制深度循环，可以自然实现首尾连续推进。

## 局限

- 没有明确几何深度和遮挡，画面更接近抽象分形贴片。
- 参数很少，风格调整主要靠迭代偏移和色彩缩放。
