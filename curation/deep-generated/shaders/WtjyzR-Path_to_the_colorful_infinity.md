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

## 二次复查记录

这条应放进“分形纹理、层叠切片与伪飞行”章节。它的核心不是 raymarch，而是 `tex(vec3 p)` 里的 4D 反演折叠：`o.xzyw = abs(o/dot(o,o)-dec)` 迭代 23 次，把一个输入点变成丰富的彩色分形信号。

飞行感来自层叠，而不是真实相机穿越体积。主函数按 `NUM_LAYERS=16` 取多层缩放切片，用 `fract(i+t)` 让层深循环推进，用 `smoothstep` 控制层的出现和淡出，再把不同 z 切片平均叠加。最终的平方根校正和偏紫色放大负责柔和的发光质感。

教学上它适合说明“空间感可以由时间循环的多层 2D/3D 切片制造”。它比体积 raymarch 便宜、代码短、节奏连续，但没有真实遮挡和几何命中点；学习者应把它归为抽象分形合成，而不是云、雾或隧道 SDF。

## 后续复查重点

- 标签建议：fractal inversion、4D fold、layer compositing、pseudo flight、abstract texture、non-raymarch depth。
- 手册中建议和 Mandelbox/体积分形 raymarch 区分，强调本条是层叠切片。
- 可补充参数实验：`NUM_LAYERS` 提高会更密，但成本和糊感也会增加。

## 质量审计记录

审计结论：这是 CC BY-NC-SA 3.0 授权的抽象分形层叠案例。它用 4D inversion/fold 函数生成颜色信号，再用多层缩放切片制造伪飞行，代码短但非常适合讲“非 raymarch 的空间感”。

教学拆解应把 `tex(vec3 p)` 和主函数分开：前者执行 `abs(o/dot(o,o)-dec)` 的 4D 折叠迭代，后者用 `NUM_LAYERS`、`fract(i+t)`、scale 和 fade 把多个 z 切片叠成前进感。`ITER` 决定纹理复杂度，`NUM_LAYERS` 决定空间密度和成本。

质量边界：没有真实遮挡、命中表面或体积积分，画面深度来自层级合成。它应与 Mandelbox、体积分形 raymarch 和云雾案例分开，作为抽象纹理/伪空间案例讲解。
