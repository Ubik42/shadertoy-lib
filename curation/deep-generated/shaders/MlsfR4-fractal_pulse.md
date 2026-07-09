# fractal pulse

```yaml
id: MlsfR4
name: fractal pulse
author: macbooktall
source_url: https://www.shadertoy.com/view/MlsfR4
local_folder: assets/love-top-1000/000123-MlsfR4-fractal_pulse
thumbnail: assets/love-top-1000/000123-MlsfR4-fractal_pulse/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_kifs_fractal_pulse_ao_deep
draft_source: curation/generated/shaders/MlsfR4-fractal_pulse.md
```

## 视觉判断

画面是一个灰白色的有机分形团块，像珊瑚、化石或被侵蚀的石质结节。表面有大量卷曲孔洞、鳞片状纹理和细碎凹陷，背景纯黑，材质几乎只有灰度 AO，没有明显彩色光照。

这个案例适合放在 KIFS/Julia 风格分形距离估计章节。它不是普通 primitive 拼装，而是通过 28 次 `abs + scale + offset + rotation` 迭代生成复杂体积，再用 raymarch 和 AO 把结构读出来。

原始标签包括：1320, cineshader。

原始描述线索：0f9isdf

## 代码理解

这是 single image pass。pass metadata 里有一个 previz buffer 输入，但源码没有采样纹理；实际画面由纯 GLSL 分形距离场生成。

- GLSL 行数：159
- GLSL 字节数：3655
- 主要函数名：`calcAO`, `calcNormal`, `camera`, `fractal`, `length6`, `mainImage`, `map`, `march`, `pR`, `render`
- 关键技术：raymarching、KIFS/Julia-style folding、animated rotations、sixth-power norm、ambient occlusion grayscale shading、FOV pulse

### 分形迭代

`fractal(p)` 是核心。它先保存 `len = length(p)`，再交换坐标 `p = p.yxz`，然后进入 28 次循环：

- `p = abs(p)`：把空间折到正象限，制造镜像对称。
- `p = p*scale + juliaOffset`：做 Julia/KIFS 风格缩放和平移。
- `pR(p.xz, ...)` 和 `pR(p.yz, ...)`：在两个平面中旋转。
- `l = length6(p)`：用六次范数估计当前形体尺度。

最终返回：

- `l * pow(scale, -iterations) - .25`

这是一种距离估计近似，把反复放大的空间重新按 `scale^-iterations` 缩回可 march 的距离量。

### length6 的作用

`length6` 先把 p 连续乘方到六次，再开六次方。它不是普通欧氏长度，结果更接近 superquadric 范数，会让分形局部出现更方、更硬的瓣状/管状结构。缩略图里那些介于岩石和生物组织之间的孔洞，和这种 norm 有很大关系。

### pulse 动画

时间主要影响旋转相位：

- `rotationPhase` 由 `sin(iTime*4. + len*...)` 和 `cos(...)` 控制。
- 初始 `p.xy` 也会随时间轻微旋转。
- 相机 ray 的 z 分量用 `1. + sin(iTime*4.)*0.05` 做轻微 FOV pulse。

所以“pulse”不是整个模型简单缩放，而是分形内部折叠方向和镜头透视一起呼吸。

### march 和灰度 AO

`march` 只有 30 步，命中阈值 0.001，最大距离 20。命中后不做复杂灯光，只计算 normal 和 `calcAO`：

- AO 采样 5 次，沿 normal 向外探测距离场。
- `col = vec3(pow(calcAO(p, normal), 3.2))*0.5`

AO 被高次方压暗，能突出分形孔洞和缝隙。最终颜色再做 `pow(col, vec3(0.6))`，把灰度稍微提亮。

## 重写简介

fractal pulse 是一个灰度 KIFS/Julia 风格分形 raymarch。它用 28 次 abs 折叠、缩放偏移和双平面动画旋转生成有机团块，再用六次范数塑造硬瓣状细节；渲染层几乎只靠 AO 和深度衰减读出孔洞结构。它的学习价值在于展示分形 shader 可以先把形体复杂度做到极高，再用极简灰度渲染保持视觉清晰。

## 教学拆解

1. 用 `abs(p)` 建立镜像折叠。
2. 每次迭代后缩放并加固定 offset，形成 Julia/KIFS 结构。
3. 在不同平面加入时间旋转，让分形内部产生 pulse。
4. 用 `length6` 改变局部形体范数，避免普通球形感。
5. 用 `scale^-iterations` 把迭代空间还原成距离估计。
6. 用 AO 而不是复杂材质突出孔洞和层级。

## 可复用技巧

- 有机分形不一定需要彩色材质，AO 本身就能展示结构。
- `lengthN` 范数是改变分形“软硬度”的有效旋钮。
- 分形动画可作用在迭代旋转相位，而不是只缩放最终模型。
- 低步数 raymarch 适合配合强 AO，省掉昂贵阴影和材质。
- FOV 轻微脉动能强化呼吸感，但不会破坏模型结构。

## 局限

- 距离估计是近似的，复杂折叠处可能有步进误差。
- 材质几乎只有 AO，缺少真实光向、阴影和颜色层。
- 参数缺少语义命名，改形体需要理解分形迭代而不是调 primitive。
- metadata 里的 buffer 输入对当前源码没有实际作用，复用时应以源码采样为准。

## 二次复查记录

这个条目可以和 `kaleidoscopic iterative function` 连起来讲，但它更偏“有机 KIFS/Julia 团块”。前者展示最小折叠骨架，本例则加入 28 次迭代、固定 Julia offset、双平面时间旋转和六次范数，把分形从硬折叠岩块推向珊瑚/骨质/化石般的有机形态。

`length6` 是手册里必须单独解释的旋钮。普通欧氏长度会让结构更圆，六次范数会让等距面向 superquadric 靠拢，局部更硬、更瓣状。很多分形 shader 的形态差异不是来自“更复杂的公式”，而是来自范数、offset、旋转平面这些小参数的组合。

它的渲染层极简，几乎只靠 AO 读结构，这反而是教学优势。复杂分形很容易被彩色灯光和反射盖住；本例用灰度 AO 把孔洞、凹陷和层级暴露出来，适合让读者先学习形体生成，再学习材质。`pulse` 也不是整体缩放，而是迭代旋转相位和轻微 FOV 同步呼吸，这一点能帮助读者理解“动画可以进入迭代内部”。

## 质量审计记录

审计结论：这是有机 KIFS/Julia 风格分形与灰度 AO 渲染案例，应放在 geometry.space-repetition-folding / kifs fractal morphology 节点。它的价值在形体生成而非材质炫技：28 次 abs fold、scale/offset、双平面旋转和六次范数制造珊瑚/骨质团块。

教学拆解应按迭代参数讲：`abs(p)` 建立镜像折叠，`p=p*scale+juliaOffset` 形成 Julia/KIFS 缩放偏移，`pR(p.xz/yz, phase)` 把动画注入迭代内部，`length6()` 改变范数让形体更硬、更瓣状；距离估计用 `l*pow(scale,-iterations)-.25` 把放大的空间缩回。渲染几乎只用法线和 5 步 AO，`pow(AO,3.2)` 把孔洞凹陷压出来，轻微 FOV pulse 增强呼吸感。

质量边界：距离估计近似且材质极简，metadata 中的 buffer 输入对当前源码无实际作用。手册中应把它作为“先学分形形体，再学材质”的灰度参考。
