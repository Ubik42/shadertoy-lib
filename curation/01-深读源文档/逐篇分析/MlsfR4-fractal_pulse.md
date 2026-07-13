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
```

## 简介

fractal pulse 是一个灰度 KIFS/Julia 风格分形 raymarch。它用 28 次 abs 折叠、缩放偏移和双平面动画旋转生成有机团块，再用六次范数塑造硬瓣状细节；渲染层几乎只靠 AO 和深度衰减读出孔洞结构。它的学习价值在于展示分形 shader 可以先把形体复杂度做到极高，再用极简灰度渲染保持视觉清晰。

## 视觉理解

画面是一个灰白色的有机分形团块，像珊瑚、化石或被侵蚀的石质结节。表面有大量卷曲孔洞、鳞片状纹理和细碎凹陷，背景纯黑，材质几乎只有灰度 AO，没有明显彩色光照。

这个案例适合放在 KIFS/Julia 风格分形距离估计章节。它不是普通 primitive 拼装，而是通过 28 次 `abs + scale + offset + rotation` 迭代生成复杂体积，再用 raymarch 和 AO 把结构读出来。

原始标签包括：1320, cineshader。

原始描述线索：0f9isdf

## 代码理解与教学拆解

### 当前代码阅读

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

### 教学拆解

1. 用 `abs(p)` 建立镜像折叠。
2. 每次迭代后缩放并加固定 offset，形成 Julia/KIFS 结构。
3. 在不同平面加入时间旋转，让分形内部产生 pulse。
4. 用 `length6` 改变局部形体范数，避免普通球形感。
5. 用 `scale^-iterations` 把迭代空间还原成距离估计。
6. 用 AO 而不是复杂材质突出孔洞和层级。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照。难度 3，定位：案例样本。

学习说明：

fractal pulse 是一个灰度 KIFS/Julia 风格分形 raymarch。它用 28 次 abs 折叠、缩放偏移和双平面动画旋转生成有机团块，再用六次范数塑造硬瓣状细节；渲染层几乎只靠 AO 和深度衰减读出孔洞结构。它的学习价值在于展示分形 shader 可以先把形体复杂度做到极高，再用极简灰度渲染保持视觉清晰。

学习要点：
- 28 次 `abs` 折叠、缩放偏移和双平面旋转构成 KIFS/Julia 风格有机团块，形体复杂度来自迭代本身。
- `length6` 这种高次范数会把局部等距面推向 superquadric，让分形从圆润变得更硬、更瓣状。
- 距离估计用 `l * pow(scale,-iterations) - .25` 把反复放大的空间缩回可 march 的距离量。
- `pulse` 作用在迭代内部的旋转相位和轻微 FOV 上，而不是简单整体缩放模型。
- 渲染几乎只靠法线和 5 步 AO，说明有机分形可先用灰度 AO 暴露孔洞结构，再考虑材质。

练习方向：
- 第一阶段写最小 KIFS。实现 `abs(p)`、统一缩放、Julia offset 和一次平面旋转，输出距离估计灰度，先调对迭代次数和 `pow(scale,-iterations)`。
- 第二阶段逐步增加迭代。比较 4、8、16、28 次迭代下的孔洞密度、步数、漏步和整体 silhouette，理解复杂度来自迭代本身。
- 第三阶段测试高次范数。把普通 `length` 依次换成 `length4`、`length6`，截图比较孔洞边缘、瓣状结构和硬表面感。
- 第四阶段注入 pulse。把时间注入每轮迭代旋转相位，再分别测试相机 FOV pulse、整体缩放 pulse 和迭代内部 pulse，观察哪种更像呼吸。
- 第五阶段做灰度 AO 渲染。只用法线和 5 步 AO，调 `pow(AO,k)` 压出洞穴层次；结构不清楚时回到距离估计，不急着加彩色灯光。
- 第六阶段输出调试切片。用平面切片或固定 ray 深度显示距离场内部结构，帮助区分真正孔洞和 AO 调色造成的暗部。
- 第七阶段扩展材质版本。给凸起、凹陷、边缘分别加冷暖色或弱发光，同时保留灰度 AO 对照图，防止调色掩盖 KIFS 形体。
- 第八阶段写学习边界。把它定位为先学分形形体、再学材质的灰度参考；距离估计近似，metadata buffer 输入对当前源码无实际作用。
- 做迭代参数面板：scale、juliaOffset、旋转相位、iterations、范数阶数分别调节，并保存形体变化截图。KIFS 形态学习必须把参数和 silhouette 绑定起来。
- 建立 DE 安全性测试：步长乘数、最大步数、epsilon 和近相机距离变化时，记录漏步、闪烁和表面粗糙度。分形距离估计通常不是完美 SDF。
- 输出 AO 采样线：沿法线的 5 个 AO 采样点、各点距离、遮蔽贡献和最终 `pow(AO,3.2)`。灰度渲染依赖 AO，不能只看最终明暗。
- 比较灰度 AO 与单光源 diffuse：同一分形分别用 AO-only、diffuse-only、AO+diffuse 渲染，判断哪种更能暴露孔洞和层级。这个案例的教材价值就是“复杂形体先用简单材质读清楚”。
- 前端学习页建议默认显示 AO-only 和 distance-slice 两种模式，再提供彩色材质扩展。这样能把注意力留在 KIFS 形态上。

### 学习拆解与前端展示补充

- 这篇应作为有机 KIFS/Julia 分形形体页。前端要默认显示 AO-only 和 distance-slice，而不是先展示彩色材质。
- 迭代参数要可调：scale、Julia offset、双平面旋转、iterations、范数阶数、`pow(scale,-iterations)` 距离缩放和 FOV pulse。
- `length6` 要单独对照：普通 `length`、`length4`、`length6` 下的 silhouette、孔洞边缘、硬瓣状结构和步进稳定性。
- AO 采样要可解释：沿法线 5 个采样点、各点距离、遮蔽贡献、`pow(AO,3.2)` 和最终灰度。
- 前端展示建议：做成“Fractal Pulse KIFS 形体实验台”，包含迭代参数面板、范数对照、distance slice、AO 采样线、DE 安全性测试和 metadata buffer 未使用提示。

## 其他信息

### 可复用技巧

- 有机分形不一定需要彩色材质，AO 本身就能展示结构。
- `lengthN` 范数是改变分形“软硬度”的有效旋钮。
- 分形动画可作用在迭代旋转相位，而不是只缩放最终模型。
- 低步数 raymarch 适合配合强 AO，省掉昂贵阴影和材质。
- FOV 轻微脉动能强化呼吸感，但不会破坏模型结构。

### 局限

- 距离估计是近似的，复杂折叠处可能有步进误差。
- 材质几乎只有 AO，缺少真实光向、阴影和颜色层。
- 参数缺少语义命名，改形体需要理解分形迭代而不是调 primitive。
- metadata 里的 buffer 输入对当前源码没有实际作用，复用时应以源码采样为准。

### 二次复查记录

这个条目可以和 `kaleidoscopic iterative function` 连起来讲，但它更偏“有机 KIFS/Julia 团块”。前者展示最小折叠骨架，本例则加入 28 次迭代、固定 Julia offset、双平面时间旋转和六次范数，把分形从硬折叠岩块推向珊瑚/骨质/化石般的有机形态。

`length6` 是手册里必须单独解释的旋钮。普通欧氏长度会让结构更圆，六次范数会让等距面向 superquadric 靠拢，局部更硬、更瓣状。很多分形 shader 的形态差异不是来自“更复杂的公式”，而是来自范数、offset、旋转平面这些小参数的组合。

它的渲染层极简，几乎只靠 AO 读结构，这反而是教学优势。复杂分形很容易被彩色灯光和反射盖住；本例用灰度 AO 把孔洞、凹陷和层级暴露出来，适合让读者先学习形体生成，再学习材质。`pulse` 也不是整体缩放，而是迭代旋转相位和轻微 FOV 同步呼吸，这一点能帮助读者理解“动画可以进入迭代内部”。

### 质量审计记录

审计结论：这是有机 KIFS/Julia 风格分形与灰度 AO 渲染案例，应放在 geometry.space-repetition-folding / kifs fractal morphology 节点。它的价值在形体生成而非材质炫技：28 次 abs fold、scale/offset、双平面旋转和六次范数制造珊瑚/骨质团块。

教学拆解应按迭代参数讲：`abs(p)` 建立镜像折叠，`p=p*scale+juliaOffset` 形成 Julia/KIFS 缩放偏移，`pR(p.xz/yz, phase)` 把动画注入迭代内部，`length6()` 改变范数让形体更硬、更瓣状；距离估计用 `l*pow(scale,-iterations)-.25` 把放大的空间缩回。渲染几乎只用法线和 5 步 AO，`pow(AO,3.2)` 把孔洞凹陷压出来，轻微 FOV pulse 增强呼吸感。

质量边界：距离估计近似且材质极简，metadata 中的 buffer 输入对当前源码无实际作用。手册中应把它作为“先学分形形体，再学材质”的灰度参考。
